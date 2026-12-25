import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { MovingList } from "@/components/motion/flow";
import { Badge, type Tone } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { Alert, EmptyState, Skeleton } from "@/components/ui/feedback";
import { Icon } from "@/components/ui/icons";
import { Segmented } from "@/components/ui/nav";
import { Page } from "@/components/ui/page";
import { PageHeader } from "@/components/ui/page-header";
import { HeaderCardSkeleton } from "@/components/ui/page-skeletons";
import { getCurrentUser } from "@/lib/auth/session";
import { WEEKDAYS } from "@/lib/mentorship/schemas";
import { formatDhaka } from "@/lib/mentorship/time";
import { createClient } from "@/lib/supabase/server";
import { isVerified } from "@/lib/verification/status";

import { ReportLink } from "../report/report-link";

import { cancelRequest, markOutcome, removeRule } from "./actions";
import { FeedbackForm } from "./feedback-form";
import { HELP_COLUMNS, HelpReceived, HelpSent, type HelpRow } from "./help-sections";
import { HelpSettingsForm } from "./help-settings-form";
import { MentorProfileForm } from "./mentor-profile-form";
import { RespondForm } from "./respond-form";
import { RuleForm } from "./rule-form";

export const metadata: Metadata = { title: "Mentoring" };

// Fixed messages looked up by code, so nothing from the URL is shown as text.
const NOTICES = {
  requested: "Request sent. The mentor has 72 hours to answer.",
  accepted: "Request accepted.",
  declined: "Request declined.",
  cancelled: "Cancelled.",
  closed: "Saved. Thank you for saying how it went.",
  already: "This session was already closed, so that answer stands.",
  rated: "Thank you. Your rating is saved.",
  saved: "Mentor profile saved.",
  rule: "Window added. Slots will appear in a moment.",
  ruleRemoved: "Window removed.",
  asked: "Request sent. The graduate has 7 days to answer.",
  helped: "Your answer was sent.",
  withdrawn: "Request withdrawn.",
  thanked: "Thank you for saying.",
  helpSaved: "Written help saved.",
} as const;

const LOAD_ERROR = "We could not load this. Reload the page.";

const STATUS_TEXT: Record<string, string> = {
  pending: "Waiting for an answer",
  accepted: "Accepted",
  declined: "Declined",
  expired: "Expired",
  cancelled: "Cancelled",
  scheduled: "Scheduled",
  completed: "Completed",
  no_show: "Did not take place",
};

const STATUS_TONE: Record<string, Tone> = {
  pending: "warn",
  accepted: "brand",
  scheduled: "brand",
  completed: "brand",
  declined: "danger",
  no_show: "danger",
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span className="self-start">
      <Badge tone={STATUS_TONE[status] ?? "neutral"}>{STATUS_TEXT[status] ?? status}</Badge>
    </span>
  );
}

function CancelButton({ requestId, label }: { requestId: string; label: string }) {
  return (
    <form action={cancelRequest}>
      <input type="hidden" name="requestId" value={requestId} />
      <button type="submit" className="button button-quiet min-h-11 px-4 text-sm">
        {label}
      </button>
    </form>
  );
}

function MeetingLink({ url }: { url: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer nofollow"
      className="button button-primary self-start"
    >
      Join the meeting (opens in a new tab)
    </a>
  );
}

function SessionsSkeleton() {
  return (
    <Page width="wide">
      <HeaderCardSkeleton />
      <div aria-hidden="true" className="flex flex-wrap items-center justify-between gap-4">
        <Skeleton className="h-11 w-44 rounded-full" />
        <div className="flex gap-2.5">
          <Skeleton className="h-9 w-44 rounded-full" />
          <Skeleton className="h-9 w-44 rounded-full" />
        </div>
      </div>
      <Skeleton className="h-48 rounded-2xl" />
      <div aria-hidden="true" className="grid items-start gap-8 border-t border-border/65 pt-8 lg:grid-cols-2">
        <div className="flex flex-col gap-3">
          <Skeleton className="h-6 w-36 rounded-md" />
          <Skeleton className="h-80 rounded-3xl" />
        </div>
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <Skeleton className="h-6 w-40 rounded-md" />
            <Skeleton className="h-64 rounded-3xl" />
          </div>
          <div className="flex flex-col gap-3">
            <Skeleton className="h-6 w-44 rounded-md" />
            <Skeleton className="h-44 rounded-3xl" />
          </div>
        </div>
      </div>
    </Page>
  );
}

export default function SessionsPage({ searchParams }: PageProps<"/sessions">) {
  return (
    <Suspense fallback={<SessionsSkeleton />}>
      <Sessions searchParams={searchParams} />
    </Suspense>
  );
}

async function Sessions({
  searchParams,
}: Pick<PageProps<"/sessions">, "searchParams">) {
  const [params, user] = await Promise.all([searchParams, getCurrentUser()]);
  if (!user) redirect("/sign-in?next=/sessions");

  const supabase = await createClient();
  const nowMs = new Date().getTime();
  // Row Level Security lets an admin read every row, so "yours" has to be asked for (D-052).
  const myRequestsOrSessions = `mentor_id.eq.${user.id},mentee_id.eq.${user.id}`;

  const [mentor, rules, requests, sessions, feedback, me, help, helpSettings] = await Promise.all([
    supabase
      .from("mentor_profiles")
      .select("expertise_areas, bio, max_sessions_per_week, accepting_requests")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("mentor_availability_rules")
      .select("id, weekday, start_time, end_time")
      .eq("mentor_id", user.id)
      .order("weekday")
      .order("start_time"),
    supabase
      .from("mentorship_requests")
      .select(
        "id, status, mentee_id, mentor_id, duration_minutes, goal, question_1, question_2, meeting_url, expires_at, slot:mentor_slots(starts_at), mentee:profiles!mentorship_requests_mentee_id_fkey(full_name), mentor:profiles!mentorship_requests_mentor_id_fkey(full_name)",
      )
      .or(myRequestsOrSessions)
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("sessions")
      .select(
        "id, status, mentor_id, mentee_id, starts_at, duration_minutes, meeting_url, outcome_at, closed_by, request_id",
      )
      .or(myRequestsOrSessions)
      .order("starts_at", { ascending: false })
      .limit(50),
    supabase
      .from("session_feedback")
      .select("session_id, reviewer_id, reviewee_id, rating, comment")
      .or(`reviewer_id.eq.${user.id},reviewee_id.eq.${user.id}`),
    supabase
      .from("profiles")
      .select("affiliation, verification_status")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("help_requests")
      .select(HELP_COLUMNS)
      .or(`student_id.eq.${user.id},graduate_id.eq.${user.id}`)
      .order("created_at", { ascending: false })
      .limit(100),
    supabase.from("help_settings").select("accepting, per_month").eq("id", user.id).maybeSingle(),
  ]);

  for (const [name, result] of Object.entries({
    mentor,
    rules,
    requests,
    sessions,
    feedback,
    me,
    help,
    helpSettings,
  })) {
    if (result.error) console.error(`sessions page: ${name} failed:`, result.error.code);
  }

  if (me.data?.verification_status === "suspended") redirect("/verify");
  const verified = !!me.data && isVerified(me.data.verification_status);
  const isMentor = verified && me.data?.affiliation === "alumni";
  const view = params.view === "history" ? "history" : "active";

  const allRequests = requests.data ?? [];
  const asMentee = allRequests.filter((r) => r.mentee_id === user.id);
  const asMentor = allRequests.filter((r) => r.mentor_id === user.id);
  const byId = new Map(allRequests.map((r) => [r.id, r]));
  // Once its session has ended, a request has nothing left to join or cancel.
  const scheduled = new Set(
    (sessions.data ?? [])
      .filter((s) => s.status === "scheduled" && nowMs < new Date(s.starts_at).getTime() + s.duration_minutes * 60000)
      .map((s) => s.request_id),
  );
  const live = asMentor.filter((r) => r.status === "pending" || scheduled.has(r.id));
  const allFeedback = feedback.data ?? [];
  const allSessions = sessions.data ?? [];
  const activeSessions = allSessions.filter((s) => {
    const mine = allFeedback.some((f) => f.session_id === s.id && f.reviewer_id === user.id);
    return s.status === "scheduled" || (s.status === "completed" && !mine);
  });
  const historySessions = allSessions.filter((s) => !activeSessions.includes(s));
  const activeMenteeRequests = asMentee.filter((r) => r.status === "pending" || (r.status === "accepted" && scheduled.has(r.id)));
  const historyMenteeRequests = asMentee.filter((r) => !activeMenteeRequests.includes(r));

  const helpRows = (help.data ?? []) as HelpRow[];
  const helpSent = helpRows.filter((r) => r.student_id === user.id);
  const helpReceived = helpRows.filter((r) => r.graduate_id === user.id);

  const noticeKey = (Object.keys(NOTICES) as (keyof typeof NOTICES)[]).find(
    (key) => params[key] !== undefined,
  );
  const notice = noticeKey ? NOTICES[noticeKey] : undefined;
  const problem = params.problem !== undefined;

  const howPopover = (
    <details className="group relative max-md:open:w-full">
      <summary
        aria-label="How mentoring works"
        title="How mentoring works"
        className="inline-flex size-11 cursor-pointer list-none items-center justify-center rounded-full border border-border bg-surface text-muted transition-colors marker:hidden hover:text-foreground [&::-webkit-details-marker]:hidden"
      >
        <Icon name="info" className="size-4" />
      </summary>
      <div className="mt-2 w-80 max-w-full rounded-2xl border border-border bg-surface p-4 text-sm shadow-lift md:absolute md:left-0 md:z-30 md:w-80 md:max-w-[45vw]">
        <p className="font-bold text-foreground">How 1:1 sessions work</p>
        <ol className="mt-2.5 flex flex-col gap-2 text-xs leading-relaxed text-muted">
          {(isMentor
            ? [
                "1. A student picks one of your free times and shares their goal.",
                "2. You have 72 hours to accept (with a meeting link) or decline.",
                "3. Meet for 15, 20 or 30 minutes, then leave short feedback.",
              ]
            : [
                "1. Pick a graduate's free time, length, and share what you want to discuss.",
                "2. They have 72 hours to accept (with a meeting link) or decline.",
                "3. Meet for 15, 20 or 30 minutes, then leave short feedback.",
              ]
          ).map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>
    </details>
  );

  const mentorProfileSection = isMentor ? (
    <section aria-labelledby="mentor-heading" className="flex flex-col gap-3">
      <div>
        <h2 id="mentor-heading" className="scroll-mt-28 text-lg font-bold">
          Mentor settings
        </h2>
        <p className="mt-0.5 text-sm text-muted">
          Choose your topics, short mentor bio, and weekly session cap.
        </p>
      </div>
      {mentor.error ? (
        <p role="alert" className="text-danger">
          {LOAD_ERROR}
        </p>
      ) : (
        <MentorProfileForm profile={mentor.data} />
      )}
    </section>
  ) : null;

  const availabilitySection = isMentor ? (
    <section aria-labelledby="availability-heading" className="flex flex-col gap-3">
      <div>
        <h2 id="availability-heading" className="text-lg font-bold">
          Weekly availability
        </h2>
        <p className="mt-0.5 text-sm text-muted">
          Add repeating weekly windows so students can book open 1:1 slots.
        </p>
      </div>
      <div className="flex flex-col gap-4 rounded-3xl border border-border bg-surface p-5 shadow-card sm:p-6">
        {rules.error ? (
          <p role="alert" className="text-danger">
            {LOAD_ERROR}
          </p>
        ) : (rules.data ?? []).length === 0 ? (
          <p className="rounded-xl border border-dashed border-border bg-background/60 px-4 py-3 text-sm text-muted">
            You have no weekly windows yet. Add one below so students can request you.
          </p>
        ) : (
          <MovingList className="flex flex-col gap-2.5">
            {(rules.data ?? []).map((rule) => (
              <li
                key={rule.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-background px-3.5 py-2.5 text-sm font-medium"
              >
                <span>
                  {WEEKDAYS[rule.weekday]} {rule.start_time.slice(0, 5)}–{rule.end_time.slice(0, 5)}
                </span>
                <form action={removeRule}>
                  <input type="hidden" name="ruleId" value={rule.id} />
                  <button type="submit" className="button button-quiet min-h-11 px-3 text-xs">
                    Remove
                  </button>
                </form>
              </li>
            ))}
          </MovingList>
        )}
        <div className="border-t border-border/70 pt-4">
          <h3 className="mb-3 text-sm font-bold text-foreground">Add a window</h3>
          <RuleForm />
        </div>
      </div>
    </section>
  ) : null;

  const writtenHelpSection = isMentor ? (
    <section
      id="help-switch"
      aria-labelledby="help-switch-heading"
      className="flex scroll-mt-28 flex-col gap-3"
    >
      <div>
        <h2 id="help-switch-heading" className="text-lg font-bold">
          Written help settings
        </h2>
        <p className="mt-0.5 text-sm text-muted">
          Let students send one written question to answer when it suits you.
        </p>
      </div>
      {helpSettings.error ? (
        <p role="alert" className="text-danger">
          {LOAD_ERROR}
        </p>
      ) : (
        <HelpSettingsForm
          key={`${helpSettings.data?.accepting}-${helpSettings.data?.per_month}`}
          settings={helpSettings.data}
        />
      )}
    </section>
  ) : null;

  const shownSessions = view === "active" ? activeSessions : historySessions;
  const shownMenteeRequests = view === "active" ? activeMenteeRequests : historyMenteeRequests;
  const openHelpReceived = helpReceived.filter((r) => r.status === "open");
  const openHelpSent = helpSent.filter((r) => r.status === "open");
  const shownHelpReceived = view === "active" ? openHelpReceived : helpReceived.filter((r) => r.status !== "open");
  const shownHelpSent = view === "active" ? openHelpSent : helpSent.filter((r) => r.status !== "open");

  const hasAnythingInView =
    (view === "active" && live.length > 0) ||
    shownSessions.length > 0 ||
    shownMenteeRequests.length > 0 ||
    shownHelpReceived.length > 0 ||
    shownHelpSent.length > 0;

  const mainContent = (
    <>
      {view === "active" && live.length > 0 ? (
        <section aria-labelledby="incoming-heading" className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
          <h2 id="incoming-heading" className="scroll-mt-28 text-xl font-semibold">
            Requests to you
          </h2>
          <ul className="flex flex-col gap-3">
            {live.map((r) => (
              <li key={r.id} className="flex flex-col gap-2 rounded-2xl bg-background p-4 sm:p-5">
                <p className="font-semibold">
                  {r.slot ? formatDhaka(r.slot.starts_at) : "Time no longer available"}
                </p>
                <p className="break-words">
                  From {r.mentee?.full_name || "a verified member"} · {r.duration_minutes} minutes
                </p>
                <StatusBadge status={r.status} />
                <p className="text-sm break-words whitespace-pre-line">
                  <span className="font-medium">Goal:</span> {r.goal}
                </p>
                <p className="text-sm break-words">
                  <span className="font-medium">Question 1:</span> {r.question_1}
                </p>
                {r.question_2 ? (
                  <p className="text-sm break-words">
                    <span className="font-medium">Question 2:</span> {r.question_2}
                  </p>
                ) : null}
                {r.status === "pending" ? (
                  <RespondForm requestId={r.id} />
                ) : (
                  <CancelButton requestId={r.id} label="Cancel session" />
                )}
                <ReportLink
                  kind="member"
                  id={r.mentee_id}
                  label="Report this person"
                  about={r.mentee?.full_name || "a verified member"}
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {help.error ? <Alert tone="danger">{LOAD_ERROR}</Alert> : null}

      {shownHelpReceived.length > 0 ? (
        <HelpReceived rows={shownHelpReceived} failed={false} accepting={helpSettings.data?.accepting ?? false} now={nowMs} />
      ) : null}

      {sessions.error ? (
        <Alert tone="danger">{LOAD_ERROR}</Alert>
      ) : shownSessions.length > 0 ? (
        <section aria-labelledby="sessions-heading" className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
          <h2 id="sessions-heading" className="scroll-mt-28 text-xl font-semibold">
            Your sessions
          </h2>
          <ul className="flex flex-col gap-3">
            {shownSessions.map((s) => {
              const request = byId.get(s.request_id);
              const iAmMentor = s.mentor_id === user.id;
              const other = iAmMentor
                ? request?.mentee?.full_name || "a verified member"
                : request?.mentor?.full_name || "a graduate";
              const ended =
                nowMs >= new Date(s.starts_at).getTime() + s.duration_minutes * 60000;
              const mine = allFeedback.find(
                (f) => f.session_id === s.id && f.reviewer_id === user.id,
              );
              const theirs = allFeedback.find(
                (f) => f.session_id === s.id && f.reviewee_id === user.id,
              );
              return (
                <li key={s.id} className="flex flex-col gap-2 rounded-2xl bg-background p-4 sm:p-5">
                  <p className="font-semibold">{formatDhaka(s.starts_at)}</p>
                  <p className="break-words">
                    With {other} · {s.duration_minutes} minutes
                  </p>
                  <StatusBadge status={s.status} />
                  {s.status === "scheduled" && !ended ? <MeetingLink url={s.meeting_url} /> : null}
                  {s.status === "scheduled" && ended ? (
                    <div className="flex flex-wrap gap-3">
                      {(["completed", "no_show"] as const).map((outcome) => (
                        <form action={markOutcome} key={outcome}>
                          <input type="hidden" name="sessionId" value={s.id} />
                          <input type="hidden" name="outcome" value={outcome} />
                          <button
                            type="submit"
                            className="button button-quiet min-h-11 px-4 text-sm"
                          >
                            {outcome === "completed" ? "It took place" : "It did not take place"}
                          </button>
                        </form>
                      ))}
                    </div>
                  ) : null}
                  {s.status === "scheduled" && ended ? (
                    <p className="text-sm text-muted">
                      Either of you can answer. With no answer it closes 3 days after it ended.
                    </p>
                  ) : null}
                  {s.status === "no_show" ? (
                    <p className="text-sm text-muted">
                      {s.closed_by === user.id ? "You" : other} said it did not take place.
                    </p>
                  ) : null}
                  {s.status === "completed" && !s.closed_by ? (
                    <p className="text-sm text-muted">Nobody said how it went, so it closed by itself.</p>
                  ) : null}
                  {s.status === "completed" && !mine ? <FeedbackForm sessionId={s.id} /> : null}
                  {mine ? (
                    <p className="text-sm break-words">
                      Your rating: {mine.rating} of 5{mine.comment ? ` · ${mine.comment}` : ""}
                    </p>
                  ) : null}
                  {theirs ? (
                    <p className="text-sm break-words">
                      Their rating: {theirs.rating} of 5
                      {theirs.comment ? ` · ${theirs.comment}` : ""}
                    </p>
                  ) : s.status === "completed" && mine ? (
                    <p className="text-sm text-muted">
                      Their rating appears once both of you have rated, or after 7 days.
                    </p>
                  ) : null}
                  <ReportLink
                    kind="member"
                    id={iAmMentor ? s.mentee_id : s.mentor_id}
                    label="Report this person"
                    about={other}
                  />
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {requests.error ? (
        <Alert tone="danger">{LOAD_ERROR}</Alert>
      ) : shownMenteeRequests.length > 0 ? (
        <section aria-labelledby="mine-heading" className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
          <h2 id="mine-heading" className="text-xl font-semibold">
            Your requests
          </h2>
          <ul className="flex flex-col gap-3">
            {shownMenteeRequests.map((r) => (
              <li key={r.id} className="flex flex-col gap-2 rounded-2xl bg-background p-4 sm:p-5">
                <p className="font-semibold">
                  {r.slot ? formatDhaka(r.slot.starts_at) : "Time no longer available"}
                </p>
                <p className="break-words">
                  With {r.mentor?.full_name || "a graduate"} · {r.duration_minutes} minutes
                </p>
                <StatusBadge status={r.status} />
                {r.status === "pending" ? (
                  <>
                    <p className="text-sm text-muted">Expires {formatDhaka(r.expires_at)}</p>
                    <CancelButton requestId={r.id} label="Cancel request" />
                  </>
                ) : null}
                {r.status === "accepted" && scheduled.has(r.id) ? (
                  <>
                    {r.meeting_url ? <MeetingLink url={r.meeting_url} /> : null}
                    <CancelButton requestId={r.id} label="Cancel session" />
                  </>
                ) : null}
                {r.status === "declined" ? (
                  <p className="text-sm text-muted">
                    The graduate could not take this one. Try another time.
                  </p>
                ) : null}
                {r.status === "expired" ? (
                  <p className="text-sm text-muted">
                    There was no answer within 72 hours, so the time was released.
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {shownHelpSent.length > 0 ? (
        <HelpSent rows={shownHelpSent} failed={false} verified={verified} now={nowMs} />
      ) : null}

      {!hasAnythingInView && !sessions.error && !requests.error && !help.error ? (
        <EmptyState
          icon="clock"
          title={view === "active" ? "No active mentoring yet" : "No past mentoring yet"}
          description={
            view === "active"
              ? isMentor
                ? "Set your weekly availability in Mentor settings so students can request a 1:1 session."
                : "Find a graduate in Network to request a 1:1 session or ask a written question."
              : "Completed sessions, declined requests, and answered questions will appear here."
          }
          action={
            view === "active" && !isMentor ? (
              <LinkButton href={verified ? "/directory" : "/verify"}>
                {verified ? "Find a mentor" : "Verify your affiliation"}
              </LinkButton>
            ) : undefined
          }
        />
      ) : null}
    </>
  );

  return (
    <Page width="wide">
      <PageHeader
        motif="meet"
        title="Mentoring"
        description={
          isMentor
            ? "1:1 mentoring requests, sessions, and written help. All times are Bangladesh time."
            : "Meet a verified IIUC graduate 1:1 or ask a written question. All times are Bangladesh time."
        }
        info={howPopover}
      />

      {notice ? <Alert tone="success">{notice}</Alert> : null}
      {problem ? <Alert tone="danger">That did not work. Reload the page and try again.</Alert> : null}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <Segmented
          label="View"
          options={[
            { label: "Active", href: "/sessions", active: view === "active" },
            { label: "History", href: "/sessions?view=history", active: view === "history" },
          ]}
        />
        {isMentor ? (
          <div className="flex flex-wrap gap-2.5 text-xs font-semibold sm:text-sm">
            {!mentor.error && (
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2">
                <span aria-hidden="true" className={`size-2 rounded-full ${mentor.data?.accepting_requests ? "bg-brand" : "bg-muted"}`} />
                1:1 sessions · {mentor.data?.accepting_requests ? "Taking requests" : mentor.data ? "Paused" : "Not set up"}
              </span>
            )}
            {!helpSettings.error && (
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2">
                <span aria-hidden="true" className={`size-2 rounded-full ${helpSettings.data?.accepting ? "bg-brand" : "bg-muted"}`} />
                Written help · {helpSettings.data?.accepting ? "Taking questions" : helpSettings.data ? "Paused" : "Not set up"}
              </span>
            )}
          </div>
        ) : null}
      </div>

      {isMentor ? (
        hasAnythingInView ? (
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(24rem,0.85fr)] xl:gap-10">
            <div className="flex min-w-0 flex-col gap-8">{mainContent}</div>
            <aside aria-label="Mentor and written help settings" className="flex min-w-0 flex-col gap-8">
              {mentorProfileSection}
              {availabilitySection}
              {writtenHelpSection}
            </aside>
          </div>
        ) : (
          <div className="flex flex-col gap-10">
            <div className="flex flex-col gap-6">{mainContent}</div>
            <aside
              aria-label="Mentor and written help settings"
              className="grid items-start gap-8 border-t border-border/65 pt-8 lg:grid-cols-2"
            >
              <div className="flex min-w-0 flex-col gap-8">{mentorProfileSection}</div>
              <div className="flex min-w-0 flex-col gap-8">
                {availabilitySection}
                {writtenHelpSection}
              </div>
            </aside>
          </div>
        )
      ) : (
        <div className="flex flex-col gap-8">{mainContent}</div>
      )}
    </Page>
  );
}
