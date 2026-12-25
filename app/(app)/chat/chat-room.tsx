"use client";

import { Send } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";

import { reducedNow } from "@/components/motion/primitives";
import { Alert, EmptyState } from "@/components/ui/feedback";
import { MAX_LENGTH, chatMessage, linkParts, type ChatGroup, type ChatKind } from "@/lib/chat/chat";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/ui/cn";
import { formatClock, formatDay } from "@/lib/ui/format";

import { Field, aria } from "../field";
import { ReportLink } from "../report/report-link";

import { PAGE, loadMessages, type Message } from "./messages";

const EVERY_MS = 10_000;

/**
 * One group's messages and the box to write in. The browser asks the database itself, so an open
 * page costs our server nothing, and it stops asking while the page is in the background.
 */
export function ChatRoom({
  kind,
  group,
  me,
  canWrite,
  initial,
}: {
  kind: ChatKind;
  group: ChatGroup;
  me: string;
  canWrite: boolean;
  initial: { messages: Message[]; earlier: boolean };
}) {
  const [supabase] = useState(createClient);
  const [{ messages, earlier }, setShown] = useState(initial);
  const [offline, setOffline] = useState(false);
  const [loadingEarlier, setLoadingEarlier] = useState(false);
  const [showJump, setShowJump] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  // How many to ask for, the latest question asked, and whether the reader is at the bottom.
  const count = useRef(PAGE);
  const asked = useRef(0);
  const atBottom = useRef(true);
  const heightBefore = useRef<number | null>(null);
  const waiting = useRef(false);
  const marked = useRef<string | undefined>(undefined);
  const deletedIds = useRef(new Map<string, string>());
  const root = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // A section can be corrected while the page is open. Then the page has to start again, before a
  // message goes to a group other than the one it names.
  const moved = useCallback(async () => {
    const { data, error } = await supabase.rpc("my_groups").maybeSingle();
    if (error || !data) return false;
    const same =
      data.department === group.department &&
      data.batch === group.batch &&
      data.section_letter === group.section_letter &&
      data.section_gender === group.section_gender;
    if (!same) router.refresh();
    return !same;
  }, [supabase, group, router]);

  // Home calls a message new until the reader has had it in front of them.
  const markSeen = useCallback(
    (id: string | undefined) => {
      if (!id || id === marked.current || !atBottom.current || document.visibilityState !== "visible") return;
      marked.current = id;
      void supabase.rpc("mark_chat_seen", { p_kind: kind }).then(({ error }) => {
        if (error) console.error("mark chat seen failed:", error.code);
      });
    },
    [supabase, kind],
  );

  const refresh = useCallback(async () => {
    const turn = ++asked.current;
    waiting.current = true;
    try {
      const [next, gone] = await Promise.all([loadMessages(supabase, kind, group, count.current), moved()]);
      // A slow answer must not undo a newer one.
      if (turn !== asked.current) return false;
      if (gone) return false;
      setOffline(!!next.error);
      if (next.error) return false;
      const messages = next.messages.map((m) => {
        const deleted = deletedIds.current.get(m.id);
        if (m.deleted_at || m.removed_at) deletedIds.current.delete(m.id);
        return deleted && !m.deleted_at && !m.removed_at ? { ...m, deleted_at: deleted, body: "" } : m;
      });
      setShown({ messages, earlier: next.earlier });
      markSeen(messages.at(-1)?.id);
      return true;
    } catch {
      if (turn === asked.current) setOffline(true);
      return false;
    } finally {
      if (turn === asked.current) waiting.current = false;
    }
  }, [supabase, kind, group, moved, markSeen]);

  useEffect(() => {
    const ask = () => {
      // Not while the last question is unanswered: on a slow line no answer would ever be the latest.
      if (document.visibilityState === "visible" && !waiting.current) void refresh();
    };
    // Also at once: a page that is come back to still holds what it showed before.
    ask();
    const timer = setInterval(ask, EVERY_MS);
    document.addEventListener("visibilitychange", ask);

    const channel = supabase
      .channel(`chat-${kind}-${group.department}-${group.batch}-${group.section_gender}-${group.section_letter}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "chat_messages",
          filter: `batch=eq.${group.batch}`,
        },
        () => {
          ask();
        },
      )
      .subscribe();

    return () => {
      asked.current += 1;
      waiting.current = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", ask);
      void supabase.removeChannel(channel);
    };
  }, [refresh, supabase, kind, group.department, group.batch, group.section_gender, group.section_letter]);

  const newest = messages.at(-1)?.id;

  // New messages keep a reader at the bottom there; earlier ones appear above without moving the text.
  useLayoutEffect(() => {
    const el = list.current;
    if (!el) return;
    if (heightBefore.current !== null) {
      el.scrollTop += el.scrollHeight - heightBefore.current;
      heightBefore.current = null;
    } else if (atBottom.current) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages]);

  async function showEarlier() {
    setLoadingEarlier(true);
    // shortcut: earlier messages are asked for again each time too, up to the API's 1,000 rows; page by time if a group outgrows that.
    const prevCount = count.current;
    count.current += PAGE;
    heightBefore.current = list.current?.scrollHeight ?? null;
    const ok = await refresh();
    if (!ok) {
      count.current = prevCount;
      heightBefore.current = null;
    }
    setLoadingEarlier(false);
  }

  const onSent = async () => {
    atBottom.current = true;
    await refresh();
  };

  const onDeleted = async (id: string) => {
    const deleted = new Date().toISOString();
    deletedIds.current.set(id, deleted);
    setShown((prev) => ({
      ...prev,
      messages: prev.messages.map((m) =>
        m.id === id ? { ...m, deleted_at: m.deleted_at ?? deleted, body: "" } : m,
      ),
    }));
    // The button that was pressed is gone, so the keyboard goes on from the list, or from the top of
    // the page's part when that was the last message.
    requestAnimationFrame(() => (list.current ?? root.current)?.focus());
    await refresh();
  };

  return (
    <div ref={root} tabIndex={-1} className="flex flex-col gap-3">
      {offline ? (
        <Alert tone="warn">New messages cannot be loaded right now. We keep trying; if this stays, reload the page.</Alert>
      ) : null}
      <div className="flex h-[calc(100dvh-20rem)] min-h-[19rem] max-h-[54rem] flex-col overflow-hidden rounded-[24px] border border-border bg-surface shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl">
        {messages.length === 0 ? (
          <div className="flex flex-1 items-center justify-center p-6">
            <EmptyState icon="chat" title="No messages yet" description={canWrite ? "Write the first one." : undefined} />
          </div>
        ) : (
          <div
            ref={list}
            role="group"
            aria-label="Messages"
            tabIndex={0}
            onScroll={(e) => {
              const el = e.currentTarget;
              const bottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
              atBottom.current = bottom;
              setShowJump(!bottom);
              markSeen(newest);
            }}
            className="relative flex-1 overflow-x-hidden overflow-y-auto overscroll-contain p-4 sm:p-5"
          >
            {earlier ? (
              <div className="mb-4 flex justify-center">
                <button type="button" onClick={showEarlier} disabled={loadingEarlier} className="button button-quiet text-sm">
                  {loadingEarlier ? "Loading…" : "Show earlier"}
                </button>
              </div>
            ) : null}
            {/* Only the list is a log, so the button and what it says are not read out as messages. */}
            <div role="log">
              <ul className="flex flex-col">
                {messages.map((m, i) => {
                  const day = formatDay(m.created_at);
                  const before = messages[i - 1];
                  const after = messages[i + 1];
                  const newDay = !before || formatDay(before.created_at) !== day;
                  const sameSenderBefore =
                    !newDay &&
                    before &&
                    before.sender_id === m.sender_id &&
                    new Date(m.created_at).getTime() - new Date(before.created_at).getTime() < 5 * 60 * 1000;
                  const sameSenderAfter =
                    after &&
                    formatDay(after.created_at) === day &&
                    after.sender_id === m.sender_id &&
                    new Date(after.created_at).getTime() - new Date(m.created_at).getTime() < 5 * 60 * 1000;
                  return (
                    <li key={m.id} className={cn("flex flex-col", sameSenderBefore ? "mt-1" : "mt-3 first:mt-0")}>
                      {newDay ? (
                        <div className="my-2 flex justify-center">
                          <span className="rounded-full border border-border/60 bg-background/80 px-3 py-0.5 text-xs font-medium text-muted">
                            {day}
                          </span>
                        </div>
                      ) : null}
                      <Bubble
                        message={m}
                        mine={m.sender_id === me}
                        firstInGroup={!sameSenderBefore}
                        lastInGroup={!sameSenderAfter}
                        onDeleted={onDeleted}
                      />
                    </li>
                  );
                })}
              </ul>
            </div>
            {showJump ? (
              <div className="sticky bottom-2 mt-2 flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    const el = list.current;
                    if (!el) return;
                    const reduced = reducedNow();
                    el.scrollTo({ top: el.scrollHeight, behavior: reduced ? "auto" : "smooth" });
                    atBottom.current = true;
                    setShowJump(false);
                  }}
                  className="inline-flex min-h-11 items-center rounded-full border border-border bg-surface/95 px-4 text-xs font-semibold text-foreground shadow-md backdrop-blur transition-colors duration-150 motion-reduce:transition-none hover:bg-background"
                >
                  ↓ Jump to latest
                </button>
              </div>
            ) : null}
          </div>
        )}
        {canWrite ? (
          <div className="border-t border-border bg-background/60 p-3 sm:px-4 sm:py-3">
            <Composer kind={kind} onSent={onSent} moved={moved} />
          </div>
        ) : (
          <div className="border-t border-border bg-background/60 p-3 sm:px-4">
            <Alert tone="info" title="You can read, but not write">
              Your profile is set to &quot;Only me&quot;, and others have to see who writes.{" "}
              <Link href="/profile?edit=1">Change who can see it</Link>
            </Alert>
          </div>
        )}
      </div>
    </div>
  );
}

function Bubble({
  message: m,
  mine,
  firstInGroup,
  lastInGroup,
  onDeleted,
}: {
  message: Message;
  mine: boolean;
  firstInGroup: boolean;
  lastInGroup: boolean;
  onDeleted: (id: string) => Promise<void>;
}) {
  const [supabase] = useState(createClient);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const actionsId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const name = mine ? "You" : m.sender?.full_name || "A member";
  const time = formatClock(m.created_at);
  const active = !m.removed_at && !m.deleted_at;

  const closeMenu = useCallback((restoreFocus = false) => {
    setMenuOpen(false);
    setConfirming(false);
    setFailed(false);
    if (restoreFocus) requestAnimationFrame(() => triggerRef.current?.focus());
  }, []);

  useEffect(() => {
    if (confirming) cancelRef.current?.focus();
  }, [confirming]);

  async function remove() {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    try {
      const { error } = await supabase.rpc("delete_chat_message", { p_id: m.id });
      if (error) {
        console.error("delete message failed:", error.code);
        setFailed(true);
        setBusy(false);
        return;
      }
    } catch {
      setFailed(true);
      setBusy(false);
      return;
    }
    setBusy(false);
    setConfirming(false);
    setMenuOpen(false);
    await onDeleted(m.id);
  }

  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => Array.from(p)[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <div className="group flex w-full min-w-0 flex-col">
      <div className={cn("flex w-full min-w-0 items-end gap-2", mine ? "flex-row-reverse" : "")}>
        {!mine ? (
          lastInGroup ? (
            <div
              aria-hidden="true"
              className="flex size-7 shrink-0 items-center justify-center rounded-full border border-border bg-background text-[11px] font-bold text-muted"
            >
              {initials || "?"}
            </div>
          ) : (
            <div aria-hidden="true" className="w-7 shrink-0" />
          )
        ) : null}
        <div
          className={cn(
            "w-fit min-w-0 rounded-2xl px-3.5 py-2 sm:max-w-[72%]",
            active
              ? mine
                ? "max-w-[calc(100%-3.5rem)]"
                : "max-w-[calc(100%-5.75rem)]"
              : "max-w-[85%]",
            mine
              ? "rounded-ee-sm bg-[#0f5132] text-white"
              : "rounded-es-sm border border-border bg-background text-foreground",
          )}
        >
          {!mine && firstInGroup ? (
            <p className="mb-0.5 flex flex-wrap items-baseline gap-x-2 text-xs">
              <span dir="auto" className="font-semibold break-words">
                {name}
              </span>
              <time dateTime={m.created_at} dir="ltr" className="text-[11px] text-muted">
                {time}
              </time>
            </p>
          ) : null}
          {m.removed_at ? (
            <p className={cn("py-1 text-sm italic", mine ? "text-white/80" : "text-muted")}>Removed by an admin</p>
          ) : m.deleted_at ? (
            <p className={cn("py-0.5 text-sm italic", mine ? "text-white/80" : "text-muted")}>
              This message was deleted
            </p>
          ) : (
            <>
              <p dir="auto" className="text-sm leading-relaxed break-words whitespace-pre-wrap">
                {linkParts(m.body).map((part, i) =>
                  part.link ? (
                    <a
                      key={i}
                      href={part.text}
                      dir="ltr"
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className={cn("break-all underline", mine ? "text-white" : "")}
                    >
                      {part.text}
                    </a>
                  ) : (
                    part.text
                  ),
                )}
              </p>
              {mine ? (
                <p className="mt-0.5 text-end text-[10px] text-white/75">
                  <time dateTime={m.created_at} dir="ltr">
                    {time}
                  </time>
                </p>
              ) : null}
            </>
          )}
        </div>

        {active ? (
          <div
            className={cn(
              "flex shrink-0 items-center transition-opacity duration-150 ease-out motion-reduce:transition-none",
              menuOpen
                ? "opacity-100"
                : "pointer-fine:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100",
            )}
          >
            <button
              ref={triggerRef}
              type="button"
              aria-label={`Message actions, ${name}, ${time}`}
              aria-expanded={menuOpen}
              aria-controls={menuOpen ? actionsId : undefined}
              disabled={busy}
              onKeyDown={(event) => {
                if (event.key === "Escape" && menuOpen) closeMenu();
              }}
              onClick={() => (menuOpen ? closeMenu() : setMenuOpen(true))}
              className={cn(
                "inline-flex size-11 items-center justify-center rounded-full text-muted transition-[background-color,color,scale] duration-150 ease-out motion-reduce:transition-none hover:bg-background/80 hover:text-foreground active:scale-95 motion-reduce:active:scale-100",
                menuOpen ? "bg-background/90 text-foreground ring-1 ring-border/70" : "",
              )}
            >
              <svg aria-hidden="true" focusable="false" viewBox="0 0 16 16" className="size-4 fill-current">
                <circle cx="3" cy="8" r="1.4" />
                <circle cx="8" cy="8" r="1.4" />
                <circle cx="13" cy="8" r="1.4" />
              </svg>
            </button>
          </div>
        ) : null}
      </div>

      {active && menuOpen ? (
        <div
          id={actionsId}
          role="group"
          aria-label={confirming ? `Confirm delete for your message, ${time}` : `Actions for message from ${name}, ${time}`}
          onKeyDown={(e) => {
            if (e.key === "Escape" && !busy) closeMenu(true);
          }}
          className={cn(
            "mt-1.5 flex max-w-full animate-[rise-in_160ms_ease-out] flex-wrap items-center gap-1 rounded-2xl border border-border bg-surface px-2 py-0.5 shadow-sm",
            mine ? "self-end justify-end" : "ms-9 self-start",
          )}
        >
          {confirming ? (
            <>
              <span className="px-2 text-xs text-muted">Delete this message?</span>
              <button
                type="button"
                onClick={remove}
                disabled={busy}
                className="inline-flex min-h-11 items-center rounded-full border border-danger/40 bg-background px-3.5 text-xs font-semibold text-danger transition-[background-color,border-color,color,scale] duration-150 ease-out motion-reduce:transition-none hover:border-danger hover:bg-surface active:scale-[0.98] motion-reduce:active:scale-100 disabled:opacity-60"
              >
                {busy ? "Deleting…" : "Yes, delete"}
              </button>
              <button
                ref={cancelRef}
                type="button"
                disabled={busy}
                onClick={() => closeMenu(true)}
                className="inline-flex min-h-11 items-center rounded-full px-3 text-xs font-medium text-muted transition-[background-color,color,scale] duration-150 ease-out motion-reduce:transition-none hover:bg-background/80 hover:text-foreground active:scale-[0.98] motion-reduce:active:scale-100 disabled:opacity-60"
              >
                Cancel
              </button>
              {failed ? (
                <p role="alert" className="w-full px-2 pb-1 text-end text-xs font-medium text-danger">
                  Could not delete. Try again.
                </p>
              ) : null}
            </>
          ) : (
            <>
              {!mine ? (
                <ReportLink kind="message" id={m.id} label="Report" about={`message from ${name}, ${time}`} />
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setFailed(false);
                    setConfirming(true);
                  }}
                  className="inline-flex min-h-11 items-center rounded-full px-3 text-xs font-medium text-danger transition-[background-color,color,scale] duration-150 ease-out motion-reduce:transition-none hover:bg-background/80 active:scale-[0.98] motion-reduce:active:scale-100"
                >
                  Delete
                  <span className="sr-only">: your message, {time}</span>
                </button>
              )}
              <button
                type="button"
                aria-label="Close message actions"
                onClick={() => closeMenu(true)}
                className="inline-flex size-11 items-center justify-center rounded-full text-muted transition-[background-color,color,scale] duration-150 ease-out motion-reduce:transition-none hover:bg-background/80 hover:text-foreground active:scale-95 motion-reduce:active:scale-100"
              >
                <svg aria-hidden="true" focusable="false" viewBox="0 0 16 16" className="size-3.5 stroke-current" fill="none" strokeWidth="2" strokeLinecap="round">
                  <path d="M4 4l8 8M12 4l-8 8" />
                </svg>
              </button>
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}

function Composer({
  kind,
  onSent,
  moved,
}: {
  kind: ChatKind;
  onSent: () => Promise<void>;
  moved: () => Promise<boolean>;
}) {
  const [supabase] = useState(createClient);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [justSent, setJustSent] = useState(false);
  const [sentPulse, setSentPulse] = useState(0);
  const [error, setError] = useState<string>();
  const id = useId();
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!justSent) return;
    const timer = window.setTimeout(() => setJustSent(false), 500);
    return () => window.clearTimeout(timer);
  }, [justSent, sentPulse]);

  async function send(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    if (!body.trim()) {
      setError("Write something first.");
      return;
    }
    setSending(true);
    setError(undefined);
    setJustSent(false);
    let sent = false;
    try {
      if (await moved()) return;
      const { error: refused } = await supabase.rpc("send_chat_message", { p_kind: kind, p_body: body });
      if (refused) {
        const known = chatMessage(refused.message);
        if (!known) console.error("send message failed:", refused.code);
        setError(
          known ??
            (refused.code === "42501"
              ? "It was not sent. Sign in again, then send it."
              : "It was not sent. Check your connection and try again."),
        );
        return;
      }
      sent = true;
      setBody("");
      setJustSent(true);
      setSentPulse((n) => n + 1);
      await onSent();
    } catch {
      setError(sent ? "Message sent. Refresh to see it." : "Check your connection before trying again.");
    } finally {
      setSending(false);
    }
  }

  // Enter sends where there is a real keyboard; on a phone it starts a new line.
  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    event.preventDefault();
    form.current?.requestSubmit();
  }

  return (
    <form ref={form} onSubmit={send} className="flex flex-col gap-2">
      <Field
        id={id}
        label="Your message"
        error={error}
        aside={
          body.length > MAX_LENGTH - 200 ? (
            <span className="text-xs text-muted tabular-nums">{MAX_LENGTH - body.length} left</span>
          ) : undefined
        }
      >
        {/* Beside the box, so both are above the tab bar on a phone. */}
        <div className="flex items-end gap-2">
          <textarea
            id={id}
            rows={1}
            dir="auto"
            maxLength={MAX_LENGTH}
            value={body}
            placeholder="Write a message…"
            readOnly={sending}
            onChange={(e) => setBody(e.target.value)}
            onKeyDown={onKeyDown}
            {...aria(id, error, false)}
            className="field min-h-11 min-w-0 flex-1 resize-none py-2.5"
          />
          <button
            type="submit"
            disabled={sending}
            aria-busy={sending || undefined}
            aria-label={sending ? "Sending message" : undefined}
            data-sending={sending ? "true" : undefined}
            data-sent={justSent ? "true" : undefined}
            className="button button-primary chat-send shrink-0"
          >
            Send
            <span key={sentPulse} aria-hidden="true" className="chat-send-plane">
              <Send size={15} strokeWidth={2} />
            </span>
          </button>
        </div>
      </Field>
      <p role="status" aria-live="polite" className="sr-only">
        {justSent ? "Message sent." : ""}
      </p>
      {error ? (
        <p role="alert" className="sr-only">
          {error}
        </p>
      ) : null}
    </form>
  );
}
