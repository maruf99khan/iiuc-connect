import Link from "next/link";

import { Skeleton } from "@/components/ui/feedback";
import { Icon } from "@/components/ui/icons";
import { waitingForYou } from "@/lib/home/waiting";
import { createClient } from "@/lib/supabase/server";

const SHOWN = 6;

export function WaitingSkeleton() {
  return <Skeleton className="h-14 rounded-2xl" />;
}

/**
 * The top of Home: what waits for this member's answer, from mentoring, written help, jobs and
 * events. Row Level Security lets an admin read other people's rows, so each query names the viewer.
 */
export async function WaitingForYou({ userId, graduate }: { userId: string; graduate: boolean }) {
  const supabase = await createClient();
  const now = new Date();
  const at = now.toISOString();
  const ago = (days: number) => new Date(now.getTime() - days * 86400000).toISOString();
  const ahead = new Date(now.getTime() + 2 * 86400000).toISOString();

  const [requests, questions, sessions, answered, applications, events, seats] = await Promise.all([
    supabase
      .from("mentorship_requests")
      .select("id, expires_at, mentee:profiles!mentorship_requests_mentee_id_fkey(full_name)")
      .eq("mentor_id", userId)
      .eq("status", "pending")
      .gt("expires_at", at)
      .order("expires_at")
      .limit(20),
    supabase
      .from("help_requests")
      .select("id, kind, expires_at, student:profiles!help_requests_student_id_fkey(full_name)")
      .eq("graduate_id", userId)
      .eq("status", "open")
      .gt("expires_at", at)
      .order("expires_at")
      .limit(20),
    supabase
      .from("sessions")
      .select(
        "id, starts_at, duration_minutes, mentor_id, mentor:profiles!sessions_mentor_id_fkey(full_name), mentee:profiles!sessions_mentee_id_fkey(full_name)",
      )
      .or(`mentor_id.eq.${userId},mentee_id.eq.${userId}`)
      .eq("status", "scheduled")
      .lt("starts_at", at)
      .order("starts_at", { ascending: false })
      .limit(20),
    supabase
      .from("help_requests")
      .select("id, status, graduate:profiles!help_requests_graduate_id_fkey(full_name)")
      .eq("student_id", userId)
      .in("status", ["answered", "time_offered", "suggested"])
      .is("useful", null)
      // Asked for two weeks, then left alone.
      .gt("closed_at", ago(14))
      .order("closed_at", { ascending: false })
      .limit(5),
    supabase
      .from("job_applications")
      .select("job_id, job:jobs!inner(title, poster_id)")
      .eq("job.poster_id", userId)
      .eq("status", "submitted")
      .limit(100),
    supabase
      .from("events")
      .select("id, title, starts_at, organiser_id")
      .eq("status", "approved")
      .gt("starts_at", at)
      .lt("starts_at", ahead)
      .order("starts_at")
      .limit(50),
    supabase.from("event_attendees").select("event_id").eq("user_id", userId).eq("state", "going"),
  ]);

  const results = { requests, questions, sessions, answered, applications, events, seats };
  const failed = Object.entries(results).filter(([, r]) => r.error);
  for (const [name, r] of failed) console.error(`home waiting: ${name} failed:`, r.error?.code);

  const going = new Set((seats.data ?? []).map((s) => s.event_id));
  const items = waitingForYou(
    {
      requests: (requests.data ?? []).map((r) => ({ id: r.id, expires_at: r.expires_at, from: r.mentee?.full_name ?? null })),
      questions: (questions.data ?? []).map((q) => ({
        id: q.id,
        kind: q.kind,
        expires_at: q.expires_at,
        from: q.student?.full_name ?? null,
      })),
      sessions: (sessions.data ?? []).map((s) => ({
        id: s.id,
        starts_at: s.starts_at,
        duration_minutes: s.duration_minutes,
        with: (s.mentor_id === userId ? s.mentee?.full_name : s.mentor?.full_name) ?? null,
      })),
      // A time offered by someone whose page is gone leads nowhere.
      answered: (answered.data ?? []).filter((a) => a.status !== "time_offered" || a.graduate).map((a) => ({
        id: a.id,
        status: a.status as "answered" | "time_offered" | "suggested",
        by: a.graduate?.full_name ?? null,
      })),
      applications: (applications.data ?? []).map((a) => ({ job_id: a.job_id, title: a.job.title })),
      events: (events.data ?? []).filter((e) => e.organiser_id === userId || going.has(e.id)),
    },
    now.getTime(),
  );

  if (items.length === 0 && failed.length === 0) {
    return (
      <div
        role="status"
        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-surface/60 px-4 py-3 text-sm text-muted"
      >
        <span className="inline-flex items-center gap-2">
          <Icon name="check" className="size-4 shrink-0 text-brand" />
          <span>Nothing waits for your answer right now.</span>
        </span>
        {graduate ? (
          <Link href="/sessions#help-switch" className="font-semibold text-brand no-underline hover:underline">
            Manage mentoring &amp; help →
          </Link>
        ) : (
          <Link href="/directory" className="font-semibold text-brand no-underline hover:underline">
            Find a graduate →
          </Link>
        )}
      </div>
    );
  }

  return (
    <section aria-labelledby="waiting-heading" className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="waiting-heading" className="text-xl font-extrabold sm:text-2xl">
          Waiting for you
        </h2>
        {items.length > 0 ? (
          <span className="inline-flex min-w-7 items-center justify-center rounded-full bg-accent px-2.5 py-0.5 text-xs font-bold text-on-brand tabular-nums">
            {items.length} waiting
          </span>
        ) : null}
      </div>
      {failed.length > 0 ? (
        <p role="alert" className="text-danger">
          Part of this list could not be loaded. <Link href="/dashboard?retry=1">Try again</Link>
        </p>
      ) : null}
      {items.length > 0 ? (
        <>
          <ul className="flex flex-col gap-2">
            {items.slice(0, SHOWN).map((item, index) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  className="group flex min-h-14 items-center gap-4 rounded-xl border border-border bg-background/70 p-4 text-foreground no-underline transition-colors duration-200 hover:border-brand/60 hover:bg-surface-2"
                >
                  <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-accent text-on-brand">
                    <Icon name={item.icon} className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    {index === 0 && item.due !== undefined && (
                      <span className="mb-1 block text-xs font-bold tracking-wider text-brand uppercase">Up next</span>
                    )}
                    <span className="block font-bold break-words">{item.title}</span>
                    <span className="block text-sm break-words text-muted">{item.detail}</span>
                  </span>
                  <Icon
                    name="arrow-right"
                    className="size-5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand max-sm:hidden"
                  />
                </Link>
              </li>
            ))}
          </ul>
          {items.length > SHOWN ? (
            <p className="text-sm text-muted">
              And {items.length - SHOWN} more, on <Link href="/sessions">Mentoring</Link> and <Link href="/jobs">Jobs</Link>.
            </p>
          ) : null}
        </>
      ) : null}
    </section>
  );
}
