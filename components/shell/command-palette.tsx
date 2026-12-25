"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { Icon, type IconName } from "@/components/ui/icons";
import { cn } from "@/lib/ui/cn";

type Command = {
  id: string;
  label: string;
  hint: string;
  href: string;
  icon: IconName;
  group: "Navigate" | "Quick Actions";
  keywords?: string;
};

const COMMANDS: readonly Command[] = [
  { id: "home", label: "Home", hint: "Command center & waiting list", href: "/dashboard", icon: "home", group: "Navigate", keywords: "dashboard overview" },
  { id: "network", label: "Network / Directory", hint: "Search verified students & alumni", href: "/directory", icon: "users", group: "Navigate", keywords: "alumni people search mentors" },
  { id: "mentoring", label: "Mentoring & Written Help", hint: "Sessions, requests, Q&A", href: "/sessions", icon: "clock", group: "Navigate", keywords: "sessions booking slots questions" },
  { id: "chat", label: "Group Chat", hint: "Section & batch conversations", href: "/chat", icon: "chat", group: "Navigate", keywords: "messages section batch" },
  { id: "jobs", label: "Jobs Board", hint: "Alumni-posted openings & CVs", href: "/jobs", icon: "briefcase", group: "Navigate", keywords: "careers internships hiring" },
  { id: "events", label: "Events & Workshops", hint: "Upcoming CSE talks & RSVPs", href: "/events", icon: "calendar", group: "Navigate", keywords: "workshops talks rsvp" },
  { id: "announcements", label: "Announcements", hint: "Official notices & updates", href: "/announcements", icon: "bell", group: "Navigate", keywords: "news notices" },
  { id: "profile", label: "My Profile", hint: "Edit bio, skills, privacy", href: "/profile", icon: "user", group: "Navigate", keywords: "settings account privacy" },
  { id: "notifications", label: "Notifications", hint: "Unread alerts & activity", href: "/notifications", icon: "bell", group: "Navigate", keywords: "alerts unread" },
  { id: "post-job", label: "Post a Job", hint: "Share an opening with IIUC CSE", href: "/jobs/new", icon: "briefcase", group: "Quick Actions", keywords: "create hiring" },
  { id: "new-event", label: "Create an Event", hint: "Propose a workshop or meetup", href: "/events/new", icon: "calendar", group: "Quick Actions", keywords: "host workshop" },
  { id: "verify", label: "Verification Status", hint: "Check or submit IIUC ID", href: "/verify", icon: "shield-check", group: "Quick Actions", keywords: "id card status" },
];

export function CommandPalette({ compact = false, iconOnly = false }: { compact?: boolean; iconOnly?: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const openPalette = () => {
    setQuery("");
    setActiveIndex(0);
    setOpen(true);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        if (document.querySelector("dialog[open]") && !open) return;
        e.preventDefault();
        setOpen((v) => {
          if (!v) {
            setQuery("");
            setActiveIndex(0);
          }
          return !v;
        });
      } else if (e.key === "Escape" && open) {
        e.preventDefault();
        setOpen(false);
      }
    };
    const onOpenEvent = () => openPalette();
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("iiuc:open-command-palette", onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("iiuc:open-command-palette", onOpenEvent);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      const dialog = inputRef.current?.closest("dialog");
      dialog?.showModal();
      inputRef.current?.focus();
      return () => dialog?.close();
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COMMANDS;
    const matched = COMMANDS.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.hint.toLowerCase().includes(q) ||
        (c.keywords?.toLowerCase().includes(q) ?? false),
    );
    return [
      ...matched,
      {
        id: "search-dir",
        label: `Search Network for "${query.trim()}"`,
        hint: "Run hybrid keyword + semantic search",
        href: `/directory?q=${encodeURIComponent(query.trim())}`,
        icon: "search" as IconName,
        group: "Quick Actions" as const,
      },
    ];
  }, [query]);

  const safeIndex = Math.min(activeIndex, Math.max(0, filtered.length - 1));

  function go(href: string) {
    setOpen(false);
    router.push(href);
  }

  return (
    <>
      {iconOnly ? (
        <button
          type="button"
          onClick={openPalette}
          aria-label="Search (Ctrl+K)"
          title="Search (Ctrl+K)"
          className="display-control inline-flex items-center justify-center rounded-[14px] border border-border bg-surface/70 text-muted transition-colors hover:border-brand/40 hover:bg-brand/15 hover:text-foreground"
        >
          <Icon name="search" className="size-5" />
        </button>
      ) : (
        <button
          type="button"
          onClick={openPalette}
          aria-label="Open command palette (Ctrl+K)"
          className={cn(
            "flex w-full items-center gap-2 text-left text-sm text-muted transition-colors hover:border-brand/40 hover:text-foreground",
            compact
              ? "min-h-10 rounded-[12px] border border-border bg-background/60 px-3"
              : "min-h-11 max-w-sm rounded-full border border-border bg-background/55 px-4 backdrop-blur-xl",
          )}
        >
          <Icon name="search" className="size-4 shrink-0 text-muted" />
          <span className="truncate">{compact ? "Find" : "Search pages, alumni, jobs…"}</span>
          <kbd className="ml-auto hidden rounded-md border border-border bg-surface/80 px-1.5 py-0.5 font-mono text-[11px] font-medium text-muted sm:inline-block">
            {compact ? "⌘K" : "Ctrl K"}
          </kbd>
        </button>
      )}

      {open && typeof document !== "undefined"
        ? createPortal(
            <dialog
              onCancel={() => setOpen(false)}
              aria-modal="true"
              aria-label="Command palette"
              className="fixed inset-0 z-50 m-0 flex h-dvh max-h-none w-full max-w-none items-start justify-center bg-[#04100b]/35 px-4 pt-[12vh] backdrop-blur-[2px]"
              onPointerMove={(e) => e.stopPropagation()}
              onClick={(e) => {
                if (e.target === e.currentTarget) setOpen(false);
              }}
            >
              <div className="w-full max-w-2xl overflow-hidden rounded-[26px] border border-border bg-surface text-foreground shadow-lift backdrop-blur-2xl backdrop-saturate-150">
                <div className="flex items-center gap-3.5 border-b border-border/80 px-5 py-4">
                  <Icon name="search" className="size-5 shrink-0 text-brand/80" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setActiveIndex(0);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowDown") {
                        e.preventDefault();
                        setActiveIndex((i) => Math.min(filtered.length - 1, i + 1));
                      } else if (e.key === "ArrowUp") {
                        e.preventDefault();
                        setActiveIndex((i) => Math.max(0, i - 1));
                      } else if (e.key === "Enter" && filtered[safeIndex]) {
                        e.preventDefault();
                        go(filtered[safeIndex].href);
                      }
                    }}
                    placeholder="Jump to a page or search alumni by skill…"
                    style={{ outline: "none", boxShadow: "none" }}
                    className="min-w-0 flex-1 border-0 bg-transparent text-base text-foreground placeholder:text-muted/80"
                  />
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="rounded-[10px] border border-border bg-background/70 px-2.5 py-1 font-mono text-[11px] text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
                  >
                    ESC
                  </button>
                </div>

                <ul className="max-h-[min(24rem,58dvh)] overflow-y-auto p-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="listbox">
                  {filtered.map((item, idx) => {
                    const selected = idx === safeIndex;
                    return (
                      <li key={item.id} role="option" aria-selected={selected}>
                        <button
                          type="button"
                          onClick={() => go(item.href)}
                          onMouseEnter={() => setActiveIndex(idx)}
                          className={cn(
                            "flex min-h-12 w-full items-center gap-3.5 rounded-[16px] px-3.5 py-2.5 text-left transition-colors",
                            selected
                              ? "bg-surface-2 text-foreground"
                              : "text-muted hover:bg-surface-2/60 hover:text-foreground",
                          )}
                        >
                          <Icon name={item.icon} className={cn("size-4 shrink-0", selected ? "text-brand" : "text-muted")} />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-foreground">{item.label}</p>
                            <p className="truncate text-xs text-muted">{item.hint}</p>
                          </div>
                          <span className="shrink-0 text-[11px] text-muted">{item.group}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </dialog>,
            document.body,
          )
        : null}
    </>
  );
}
