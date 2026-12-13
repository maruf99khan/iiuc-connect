import Link from "next/link";

import { Card } from "@/components/ui/card";
import { Alert } from "@/components/ui/feedback";
import { formatDhaka } from "@/lib/mentorship/time";
import { createClient } from "@/lib/supabase/server";

/** The member's own coming sessions and events, so the profile answers "what have I signed up to". */
export async function YourSessionsAndEvents({ userId }: { userId: string }) {
  const supabase = await createClient();
  const now = new Date().toISOString();
  const [sessions, events] = await Promise.all([
    // Row Level Security lets an admin read every session, so ask for the viewer's own (D-052).
    supabase
      .from("sessions")
      .select("id, starts_at, duration_minutes, mentor_id, mentee_id")
      .or(`mentor_id.eq.${userId},mentee_id.eq.${userId}`)
      .eq("status", "scheduled")
      .gt("starts_at", now)
      .order("starts_at")
      .limit(5),
    // Events the member has a place or a place in line for.
    supabase
      .from("events")
      .select("id, title, starts_at, event_attendees!inner(state)")
      .eq("event_attendees.user_id", userId)
      .eq("status", "approved")
      .gt("ends_at", now)
      .order("starts_at")
      .limit(5),
  ]);
  if (sessions.error) console.error("profile sessions failed:", sessions.error.code);
  if (events.error) console.error("profile events failed:", events.error.code);

  const otherOf = (s: { mentor_id: string; mentee_id: string }) => (s.mentor_id === userId ? s.mentee_id : s.mentor_id);
  const ids = [...new Set((sessions.data ?? []).map(otherOf))];
  const { data: others } = ids.length ? await supabase.from("profiles").select("id, full_name").in("id", ids) : { data: null };
  const nameOf = new Map((others ?? []).map((o) => [o.id, o.full_name]));

  return (
    <Card as="section" className="flex flex-col gap-5">
      <h2 className="text-xl font-extrabold">Your sessions and events</h2>

      <div className="flex flex-col gap-2">
        <h3 className="font-bold">Sessions</h3>
        {sessions.error ? (
          <Alert tone="danger">We could not load your sessions. Refresh the page to try again.</Alert>
        ) : sessions.data.length === 0 ? (
          <p className="text-sm text-muted">No session is coming up.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {sessions.data.map((s) => (
              <li key={s.id}>
                <p className="font-semibold">{formatDhaka(s.starts_at)}</p>
                <p className="text-sm text-muted">
                  With {nameOf.get(otherOf(s)) || "a member"} · {s.duration_minutes} minutes
                </p>
              </li>
            ))}
          </ul>
        )}
        <Link href="/sessions" className="self-start text-sm">
          Open Mentoring
        </Link>
      </div>

      <div className="flex flex-col gap-2 border-t border-border pt-4">
        <h3 className="font-bold">Events</h3>
        {events.error ? (
          <Alert tone="danger">We could not load your events. Refresh the page to try again.</Alert>
        ) : events.data.length === 0 ? (
          <p className="text-sm text-muted">You have not joined a coming event.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {events.data.map((e) => (
              <li key={e.id}>
                <Link href={`/events/${e.id}`} className="font-semibold">
                  {e.title}
                </Link>
                <p className="text-sm text-muted">
                  {formatDhaka(e.starts_at)}
                  {e.event_attendees[0]?.state === "waiting" ? " · in line for a place" : ""}
                </p>
              </li>
            ))}
          </ul>
        )}
        <Link href="/events" className="self-start text-sm">
          See all events
        </Link>
      </div>
    </Card>
  );
}
