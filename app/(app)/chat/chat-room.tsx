"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";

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
  const list = useRef<HTMLDivElement>(null);
  // How many to ask for, the latest question asked, and whether the reader is at the bottom.
  const count = useRef(PAGE);
  const asked = useRef(0);
  const atBottom = useRef(true);
  const heightBefore = useRef<number | null>(null);
  const waiting = useRef(false);
  const marked = useRef<string | undefined>(undefined);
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
    const [next, gone] = await Promise.all([loadMessages(supabase, kind, group, count.current), moved()]);
    // A slow answer must not undo a newer one.
    if (turn !== asked.current) return;
    waiting.current = false;
    if (gone) return;
    setOffline(!!next.error);
    if (next.error) return;
    setShown({ messages: next.messages, earlier: next.earlier });
    markSeen(next.messages.at(-1)?.id);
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
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", ask);
    };
  }, [refresh]);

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
    count.current += PAGE;
    heightBefore.current = list.current?.scrollHeight ?? null;
    await refresh();
    setLoadingEarlier(false);
  }

  const onSent = async () => {
    atBottom.current = true;
    await refresh();
  };

  const onDeleted = async () => {
    await refresh();
    // The button that was pressed is gone, so the keyboard goes on from the list, or from the top of
    // the page's part when that was the last message.
    requestAnimationFrame(() => (list.current ?? root.current)?.focus());
  };

  return (
    <div ref={root} tabIndex={-1} className="flex flex-col gap-4">
      {offline ? (
        <Alert tone="warn">New messages cannot be loaded right now. We keep trying; if this stays, reload the page.</Alert>
      ) : null}
      {messages.length === 0 ? (
        <EmptyState icon="chat" title="No messages yet" description={canWrite ? "Write the first one." : undefined} />
      ) : (
        <div
          ref={list}
          role="group"
          aria-label="Messages"
          tabIndex={0}
          onScroll={(e) => {
            const el = e.currentTarget;
            atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
            markSeen(newest);
          }}
          className="max-h-[38dvh] min-h-48 sm:max-h-[56dvh] overflow-y-auto overscroll-contain rounded-2xl border border-border bg-surface p-3 sm:p-5"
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
            <ul className="flex flex-col gap-3">
              {messages.map((m, i) => {
                const day = formatDay(m.created_at);
                const before = messages[i - 1];
                const newDay = !before || formatDay(before.created_at) !== day;
                return (
                  <li key={m.id} className="flex flex-col gap-3">
                    {newDay ? <p className="text-center text-sm font-semibold text-muted">{day}</p> : null}
                    <Bubble message={m} mine={m.sender_id === me} onDeleted={onDeleted} />
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
      {canWrite ? (
        <Composer kind={kind} onSent={onSent} moved={moved} />
      ) : (
        <Alert tone="info" title="You can read, but not write">
          Your profile is set to &quot;Only me&quot;, and others have to see who writes.{" "}
          <Link href="/profile?edit=1">Change who can see it</Link>
        </Alert>
      )}
    </div>
  );
}

function Bubble({ message: m, mine, onDeleted }: { message: Message; mine: boolean; onDeleted: () => Promise<void> }) {
  const [supabase] = useState(createClient);
  const [asking, setAsking] = useState(false);
  const [kept, setKept] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const name = mine ? "You" : m.sender?.full_name || "A member";
  const time = formatClock(m.created_at);
  const small = "inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4";

  async function remove() {
    setBusy(true);
    setFailed(false);
    const { error } = await supabase.from("chat_messages").delete().eq("id", m.id);
    if (error) {
      console.error("delete message failed:", error.code);
      setFailed(true);
      setBusy(false);
      return;
    }
    await onDeleted();
    // Still here only when the list could not be loaded again.
    setBusy(false);
    setAsking(false);
  }

  return (
    <div
      className={cn(
        "w-fit max-w-[88%] min-w-0 rounded-2xl border px-4 pt-3 pb-1 sm:max-w-[75%]",
        mine ? "self-end rounded-br-md border-brand/40 bg-brand/10" : "rounded-bl-md border-border bg-background",
      )}
    >
      <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
        <span className="font-bold break-words">{name}</span>
        <time dateTime={m.created_at} className="text-muted">
          {time}
        </time>
      </p>
      {m.removed_at ? (
        <p className="py-2 text-muted italic">Removed by an admin</p>
      ) : (
        <>
          <p className="mt-1 break-words whitespace-pre-wrap">
            {linkParts(m.body).map((part, i) =>
              part.link ? (
                <a key={i} href={part.text} target="_blank" rel="noopener noreferrer nofollow" className="break-all">
                  {part.text}
                </a>
              ) : (
                part.text
              ),
            )}
          </p>
          {!mine ? (
            <ReportLink kind="message" id={m.id} label="Report" about={`message from ${name}, ${time}`} />
          ) : asking ? (
            <div role="group" aria-label="Delete this message?" className="flex flex-wrap items-center gap-x-5">
              <span className="text-sm">Delete it for everyone?</span>
              <button type="button" autoFocus onClick={remove} disabled={busy} className={cn(small, "text-danger")}>
                {busy ? "Deleting…" : "Yes, delete"}
              </button>
              <button type="button" onClick={() => { setKept(true); setAsking(false); }} disabled={busy} className={small}>
                Keep it
              </button>
              {failed ? (
                <p role="alert" className="pb-2 text-sm font-semibold text-danger">
                  It was not deleted. Try again.
                </p>
              ) : null}
            </div>
          ) : (
            <button type="button" autoFocus={kept} onClick={() => setAsking(true)} className="inline-flex min-h-11 items-center text-sm text-muted underline underline-offset-4">
              Delete<span className="sr-only">: your message, {time}</span>
            </button>
          )}
        </>
      )}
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
  const [error, setError] = useState<string>();
  const id = useId();
  const form = useRef<HTMLFormElement>(null);

  async function send(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    if (!body.trim()) {
      setError("Write something first.");
      return;
    }
    setSending(true);
    setError(undefined);
    if (await moved()) {
      setSending(false);
      return;
    }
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
    } else {
      setBody("");
      await onSent();
    }
    setSending(false);
  }

  // Enter sends where there is a real keyboard; on a phone it starts a new line.
  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    event.preventDefault();
    form.current?.requestSubmit();
  }

  return (
    <form ref={form} onSubmit={send} className="flex flex-col gap-3">
      <Field
        id={id}
        label="Your message"
        error={error}
        aside={
          body.length > MAX_LENGTH - 200 ? (
            <span className="text-sm text-muted tabular-nums">{MAX_LENGTH - body.length} left</span>
          ) : undefined
        }
      >
        {/* Beside the box, so both are above the tab bar on a phone. */}
        <div className="flex items-end gap-2">
          <textarea
            id={id}
            rows={2}
            maxLength={MAX_LENGTH}
            value={body}
            readOnly={sending}
            onChange={(e) => setBody(e.target.value)}
            onKeyDown={onKeyDown}
            {...aria(id, error, false)}
            className="field min-w-0 flex-1 py-3"
          />
          <button type="submit" disabled={sending} className="button button-primary shrink-0">
            {sending ? "Sending…" : "Send"}
          </button>
        </div>
      </Field>
      {error ? (
        <p role="alert" className="sr-only">
          {error}
        </p>
      ) : null}
    </form>
  );
}
