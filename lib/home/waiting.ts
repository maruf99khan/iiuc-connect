import { HELP_KIND_LABEL, type HelpKind } from "@/lib/help/schemas";
import { formatDhaka } from "@/lib/mentorship/time";
import { formatDay } from "@/lib/ui/format";

/** The rows Home reads for this list. Every one is already the viewer's own. */
export type WaitingSources = {
  /** Session requests to the viewer, still pending. */
  requests: { id: string; expires_at: string; from: string | null }[];
  /** Written questions to the viewer, still open. */
  questions: { id: string; kind: HelpKind; expires_at: string; from: string | null }[];
  /** The viewer's sessions still marked as scheduled. */
  sessions: { id: string; starts_at: string; duration_minutes: number; with: string | null }[];
  /** The viewer's own questions that got help and no "was this useful?" yet. */
  answered: { id: string; status: "answered" | "time_offered" | "suggested"; by: string | null }[];
  /** Applications nobody has looked at, on the viewer's jobs. One row each. */
  applications: { job_id: string; title: string }[];
  /** Events the viewer organises or has a seat in. */
  events: { id: string; title: string; starts_at: string }[];
};

export type Waiting = {
  key: string;
  icon: "clock" | "calendar" | "check" | "briefcase";
  title: string;
  detail: string;
  href: string;
  /** When it can no longer be done, or starts. */
  due?: number;
};

const SOON = 48 * 60 * 60 * 1000;
const GOT = { answered: "answered", time_offered: "offered a time for", suggested: "suggested someone for" } as const;

/** What waits for this member, the nearest deadline first. */
export function waitingForYou(s: WaitingSources, now: number): Waiting[] {
  const items: Waiting[] = [];

  for (const r of s.requests) {
    const due = Date.parse(r.expires_at);
    if (due <= now) continue;
    items.push({
      key: `request-${r.id}`,
      icon: "clock",
      title: `${r.from || "A verified member"} asks for a session`,
      detail: `Accept or decline by ${formatDhaka(r.expires_at)}.`,
      href: "/sessions#incoming-heading",
      due,
    });
  }
  for (const q of s.questions) {
    const due = Date.parse(q.expires_at);
    if (due <= now) continue;
    items.push({
      key: `question-${q.id}`,
      icon: "clock",
      title: `A written question from ${q.from || "a verified member"}`,
      detail: `${HELP_KIND_LABEL[q.kind]}. Answer by ${formatDay(q.expires_at)}.`,
      href: `/sessions/help/${q.id}`,
      due,
    });
  }
  for (const x of s.sessions) {
    const ended = Date.parse(x.starts_at) + x.duration_minutes * 60000;
    if (ended > now) continue;
    items.push({
      key: `session-${x.id}`,
      icon: "check",
      title: `Say how your session with ${x.with || "a member"} went`,
      detail: `${formatDhaka(x.starts_at)}. With no answer it closes by itself.`,
      href: "/sessions#sessions-heading",
      // It closes 3 days after it ended.
      due: ended + 3 * 24 * 60 * 60 * 1000,
    });
  }
  for (const e of s.events) {
    const due = Date.parse(e.starts_at);
    if (due <= now || due > now + SOON) continue;
    items.push({
      key: `event-${e.id}`,
      icon: "calendar",
      title: `${e.title} starts soon`,
      detail: formatDhaka(e.starts_at),
      href: `/events/${e.id}`,
      due,
    });
  }
  for (const a of s.answered) {
    items.push({
      key: `answered-${a.id}`,
      icon: "check",
      title: `${a.by || "A graduate"} ${GOT[a.status]} your question`,
      detail: "Read it, then say whether it was useful.",
      href: "/sessions#help-sent",
    });
  }
  const jobs = new Map<string, { title: string; count: number }>();
  for (const a of s.applications) {
    jobs.set(a.job_id, { title: a.title, count: (jobs.get(a.job_id)?.count ?? 0) + 1 });
  }
  for (const [id, { title, count }] of jobs) {
    items.push({
      key: `job-${id}`,
      icon: "briefcase",
      title: count === 1 ? `A new application for ${title}` : `${count} new applications for ${title}`,
      detail: "Shortlist or decline.",
      href: `/jobs/${id}`,
    });
  }

  return items.sort((a, b) => (a.due ?? Infinity) - (b.due ?? Infinity));
}
