import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import {
  EventsAndJobsCarousel,
  type DashboardEventCardItem,
  type DashboardJobCardItem,
} from "@/components/dashboard/events-and-jobs-carousel";
import { CountUp, Reveal } from "@/components/motion/primitives";
import { SignOutButton } from "@/components/shell/sign-out-button";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { Alert, Skeleton } from "@/components/ui/feedback";
import { Icon } from "@/components/ui/icons";
import { Page } from "@/components/ui/page";
import { PageHeader } from "@/components/ui/page-header";
import { getCurrentUser } from "@/lib/auth/session";
import { chatHref } from "@/lib/chat/chat";
import { audienceFilter } from "@/lib/events/audience";
import { EVENT_TYPE_LABEL, eventWhen, seatsLabel } from "@/lib/events/format";
import { dhakaToday, notPastClosing } from "@/lib/jobs/closing";
import { JOB_TYPE_LABEL } from "@/lib/jobs/schemas";
import { bookableAfter, formatDhaka } from "@/lib/mentorship/time";
import { notificationText } from "@/lib/notifications/text";
import { profileStrength } from "@/lib/profile/strength";
import { createClient } from "@/lib/supabase/server";
import { formatDay, relativeTime } from "@/lib/ui/format";
import {
  VERIFICATION_COPY,
  VERIFICATION_STEPS,
  isVerified,
} from "@/lib/verification/status";

import { MemberCard, type Member } from "../directory/member-card";
import { EVENT_COLUMNS } from "../events/event-card";

import { WaitingForYou, WaitingSkeleton } from "./waiting";

export const metadata: Metadata = { title: "Home" };

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <AccountStatus />
    </Suspense>
  );
}

function DashboardSkeleton() {
  return (
    <>
      <div aria-hidden="true" className="rounded-2xl border border-border bg-surface p-4 shadow-card sm:px-6 sm:py-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-2.5">
            <Skeleton className="h-8 w-56 rounded-lg" />
            <Skeleton className="h-4 w-80 max-w-full rounded-md" />
            <div className="mt-1 flex gap-2.5">
              <Skeleton className="h-11 w-32 rounded-full" />
              <Skeleton className="h-11 w-32 rounded-full" />
            </div>
          </div>
          <Skeleton className="h-14 w-44 rounded-xl max-sm:hidden" />
        </div>
      </div>
      <Skeleton className="h-14 rounded-2xl" />
      <div aria-hidden="true" className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-10">
        <div className="flex flex-col gap-10">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <Skeleton className="h-7 w-52 rounded-lg" />
              <Skeleton className="h-4 w-24 rounded-md" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="flex gap-4 rounded-2xl border border-border bg-surface p-4">
                  <Skeleton className="h-24 w-20 shrink-0 rounded-xl rounded-tr-3xl sm:w-24" />
                  <div className="flex flex-1 flex-col gap-2">
                    <Skeleton className="h-5 w-3/4 rounded-md" />
                    <Skeleton className="h-3.5 w-full rounded-md" />
                    <Skeleton className="h-3.5 w-2/3 rounded-md" />
                    <div className="mt-1 flex gap-2">
                      <Skeleton className="h-6 w-20 rounded-full" />
                      <Skeleton className="h-6 w-24 rounded-full" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-5 border-t border-border/65 pt-10">
            <Skeleton className="h-12 w-44 rounded-full" />
            <Skeleton className="mx-auto h-72 w-full max-w-xl rounded-3xl" />
          </div>
        </div>
        <aside className="flex flex-col gap-6">
          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5">
            <Skeleton className="h-5 w-28 rounded-md" />
            <div className="grid grid-cols-2 gap-2">
              {Array.from({ length: 4 }, (_, i) => (
                <Skeleton key={i} className="h-20 rounded-xl" />
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5">
            <Skeleton className="h-5 w-24 rounded-md" />
            <Skeleton className="h-2 w-full rounded-full" />
            <Skeleton className="h-8 w-full rounded-lg" />
            <Skeleton className="h-8 w-4/5 rounded-lg" />
          </div>
        </aside>
      </div>
    </>
  );
}

async function AccountStatus() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/sign-in?next=/dashboard");
  }

  // Row Level Security lets a member read their own row, so this needs no
  // privileged key.
  const supabase = await createClient();
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("verification_status, role, full_name")
    .eq("id", user.id)
    .maybeSingle();

  if (error || !profile) {
    return (
      <Page width="narrow">
        <Alert tone="danger">
          We could not load your account. Refresh the page, or sign out and sign in again if this keeps happening.
        </Alert>
        <div className="self-start">
          <SignOutButton labelled />
        </div>
      </Page>
    );
  }

  if (profile.verification_status === "suspended") redirect("/verify");

  const copy = VERIFICATION_COPY[profile.verification_status];
  const firstName = profile.full_name?.trim().split(/\s+/)[0] ?? "";
  const signedIn = user.email ? `Signed in as ${user.email}` : undefined;
  const [waitingClaims, waitingEvents, reports] =
    profile.role === "admin"
      ? await Promise.all([
          supabase.from("verification_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
          supabase
            .from("events")
            .select("id", { count: "exact", head: true })
            .eq("status", "waiting")
            .gt("starts_at", new Date().toISOString()),
          supabase.from("reports").select("id", { count: "exact", head: true }).is("closed_at", null),
        ])
      : [null, null, null];
  const pendingReviews = waitingClaims?.count != null && waitingEvents?.count != null && reports?.count != null
    ? waitingClaims.count + waitingEvents.count + reports.count
    : null;
  const adminLink =
    profile.role === "admin" ? (
      <span className="flex flex-wrap gap-x-5 [&>a]:inline-flex [&>a]:min-h-11 [&>a]:items-center">
        <Link href="/admin">Admin overview</Link>
        <Link href="/admin/verifications">Members to verify ({waitingClaims?.count ?? "unavailable"})</Link>
        <Link href="/admin/directory">Student directory</Link>
        <Link href="/admin/events">Events to check ({waitingEvents?.count ?? "unavailable"})</Link>
        <Link href="/admin/reports">Reports ({reports?.count ?? "unavailable"})</Link>
      </span>
    ) : null;

  if (!isVerified(profile.verification_status)) {
    return (
      <Page width="narrow">
        <PageHeader motif="arc" title={copy.headline} description={signedIn} />
        <section aria-labelledby="steps-heading" className="flex flex-col gap-6 border-t border-border pt-6">
          <h2 id="steps-heading" className="text-2xl font-extrabold">
            Your verification
          </h2>
          <ol className="flex flex-col">
            {VERIFICATION_STEPS.map((title, index) => {
              const done = index < copy.stepsDone;
              const current = index === copy.stepsDone;
              const last = index === VERIFICATION_STEPS.length - 1;

              return (
                <li key={title} aria-current={current ? "step" : undefined} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <StepMarker done={done} current={current} />
                    {last ? null : (
                      <span aria-hidden="true" className={`w-0.5 flex-1 ${done ? "bg-brand" : "bg-border"}`} />
                    )}
                  </div>
                  <div className={`flex flex-col gap-1 ${last ? "" : "pb-8"}`}>
                    <p className={`text-lg leading-8 font-semibold ${done || current ? "" : "text-muted"}`}>
                      <span className="sr-only">
                        {done ? "Done: " : current ? "Current step: " : "Later: "}
                      </span>
                      {title}
                    </p>
                    {current && copy.detail ? <p className="max-w-prose text-muted">{copy.detail}</p> : null}
                  </div>
                </li>
              );
            })}
          </ol>
          <div className="flex flex-wrap items-center gap-4">
            {copy.action ? (
              <LinkButton href={copy.action.href} icon="arrow-right">
                {copy.action.label}
              </LinkButton>
            ) : null}
            <Link href="/profile">Edit your profile</Link>
            {adminLink}
          </div>
        </section>
      </Page>
    );
  }

  // A verified member's home: who can be asked for time, and what is new. Every query runs as
  // the member, so Row Level Security decides what comes back.
  const [people, alumniCount, jobs, mentors, slots, mine, upcoming, recent, groups, places, unread] = await Promise.all([
    supabase.rpc("search_members", { p_query: "", p_limit: 4, p_offset: 0 }),
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("affiliation", "alumni")
      .in("verification_status", ["verified_alumni", "trusted_member"]),
    supabase
      .from("jobs")
      .select("id, title, company, location, job_type, closes_on, created_at", { count: "exact" })
      .eq("status", "active")
      .or(notPastClosing(dhakaToday()))
      .neq("poster_id", user.id)
      .order("closes_on", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: false })
      .limit(6),
    supabase
      .from("mentor_profiles")
      .select("id", { count: "exact" })
      .eq("accepting_requests", true)
      .neq("id", user.id),
    supabase
      .from("mentor_slots")
      .select("mentor_id")
      .eq("status", "open")
      .neq("mentor_id", user.id)
      .gt("starts_at", bookableAfter())
      .order("starts_at")
      .limit(200),
    supabase
      .from("profiles")
      .select(
        "headline, bio, skills, job_title, company, location, industry, linkedin_url, github_url, portfolio_url, affiliation",
      )
      .eq("id", user.id)
      .maybeSingle(),
    // Row Level Security lets an admin read every session, so ask for the viewer's own (D-052).
    supabase
      .from("sessions")
      .select("id, starts_at, duration_minutes, mentor_id, mentee_id")
      .or(`mentor_id.eq.${user.id},mentee_id.eq.${user.id}`)
      .eq("status", "scheduled")
      .gt("starts_at", new Date().toISOString())
      .order("starts_at")
      .limit(3),
    supabase
      .from("notifications")
      .select("id, kind, created_at, read_at")
      .order("created_at", { ascending: false })
      .limit(3),
    supabase.rpc("my_groups").maybeSingle(),
    supabase.from("event_attendees").select("event_id, state").eq("user_id", user.id),
    supabase.rpc("chat_unread").maybeSingle(),
  ]);
  if (unread.error) console.error("home chat failed:", unread.error.code);
  const eventNow = new Date().toISOString();
  const [communityEvents, myUpcomingEvents] = await Promise.all([
    supabase
      .from("events")
      .select(EVENT_COLUMNS)
      .or(audienceFilter(groups.data))
      .eq("status", "approved")
      .gt("ends_at", eventNow)
      .order("starts_at")
      .limit(6),
    // Organisers also see their own upcoming events awaiting admin review.
    supabase
      .from("events")
      .select(EVENT_COLUMNS)
      .eq("organiser_id", user.id)
      .in("status", ["waiting", "approved"])
      .gt("ends_at", eventNow)
      .order("starts_at")
      .limit(6),
  ]);
  const eventsError = Boolean(communityEvents.error ?? myUpcomingEvents.error);
  if (communityEvents.error) console.error("home events failed:", communityEvents.error.code);
  if (myUpcomingEvents.error) console.error("home organiser events failed:", myUpcomingEvents.error.code);
  const mergedEvents = [
    ...new Map(
      [...(communityEvents.data ?? []), ...(myUpcomingEvents.data ?? [])].map((e) => [e.id, e] as const),
    ).values(),
  ]
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at))
    .slice(0, 6);
  const going = new Map((places.data ?? []).map((p) => [p.event_id, p.state] as const));

  const dhakaMonth = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Dhaka", month: "short" });
  const dhakaDay = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Dhaka", day: "numeric" });

  const eventCards: DashboardEventCardItem[] = mergedEvents.map((event) => {
    const state = going.get(event.id);
    const statusBadge =
      event.status === "waiting"
        ? "Waiting for approval"
        : state === "going"
          ? "Going"
          : state === "waiting"
            ? "On waiting list"
            : undefined;
    const start = new Date(event.starts_at);
    return {
      id: event.id,
      badge: EVENT_TYPE_LABEL[event.type],
      statusBadge,
      title: event.title,
      subtitle: event.topic
        ? event.speaker
          ? `${event.topic} · ${event.speaker}`
          : event.topic
        : "IIUC CSE community event",
      meta: `${eventWhen(event.starts_at, event.ends_at)} · ${event.place || "Online"}`,
      when: eventWhen(event.starts_at, event.ends_at),
      where: event.place ? (event.online ? `${event.place}, and online` : event.place) : "Online",
      seats: seatsLabel(event.going_count, event.seats),
      dateMonth: dhakaMonth.format(start).toUpperCase(),
      dateDay: dhakaDay.format(start),
      href: `/events/${event.id}`,
    };
  });

  const companyInitials = (company: string) =>
    company
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0]?.toUpperCase() ?? "")
      .join("") || "II";

  const jobCards: DashboardJobCardItem[] = (jobs.data ?? []).map((job) => ({
    id: job.id,
    initials: companyInitials(job.company),
    company: job.company,
    location: job.location || "IIUC alumni opportunity",
    type: JOB_TYPE_LABEL[job.job_type],
    title: job.title,
    postedBy: job.closes_on ? `Apply by ${formatDay(job.closes_on)}` : `Posted ${relativeTime(job.created_at)}`,
    postedAgo: `Posted ${relativeTime(job.created_at)}`,
    href: `/jobs/${job.id}`,
    badgeRight: "Graduate posted",
  }));

  const otherIds = [
    ...new Set((upcoming.data ?? []).map((s) => (s.mentor_id === user.id ? s.mentee_id : s.mentor_id))),
  ];
  const { data: others } = otherIds.length
    ? await supabase.from("profiles").select("id, full_name").in("id", otherIds)
    : { data: null };
  const nameOf = new Map((others ?? []).map((o) => [o.id, o.full_name]));
  const graduate = mine.data?.affiliation === "alumni";

  // The same ten things the profile page counts; the three nearest to add are suggested.
  const strength = mine.data ? profileStrength(mine.data) : [];
  const todo = strength.filter((item) => !item.value);
  const filledCount = strength.length - todo.length;
  const upcomingSessions = upcoming.data ?? [];
  const unreadUpdates = (recent.data ?? []).filter((n) => !n.read_at);
  const counts = [
    // The search leaves out the viewer, hence "other".
    { value: people.data?.[0]?.total, label: "other members" },
    { value: alumniCount.count, label: "alumni in network" },
    { value: mentors.count, label: "mentors taking requests" },
    { value: jobs.count, label: "open jobs" },
  ].filter((c) => c.value !== undefined && c.value !== null);
  const hasRightRail =
    counts.length > 0 ||
    Boolean(groups.data?.section_letter) ||
    upcomingSessions.length > 0 ||
    todo.length > 0 ||
    unreadUpdates.length > 0;

  // A slot can outlive its mentor's "accepting requests" switch, and the database refuses a
  // request then, so only mentors who are accepting are offered.
  const accepting = new Set((mentors.data ?? []).map((m) => m.id));
  const soonest = [...new Set((slots.data ?? []).map((s) => s.mentor_id))]
    .filter((id) => accepting.has(id))
    .slice(0, 4);
  const { data: free } = soonest.length
    ? await supabase
        .from("profiles")
        .select(
          "id, full_name, headline, job_title, company, location, department, batch, affiliation, skills, visibility, verification_status",
        )
        .in("id", soonest)
    : { data: null };
  // An admin can read private rows, so they are excluded here as on the member page.
  const available = (free ?? []).filter(
    (m) => m.visibility !== "private" && isVerified(m.verification_status),
  );
  const shown: Member[] = available.length > 0 ? (available as Member[]) : (people.data ?? []);

  return (
    <>
      <section className="studio-welcome relative overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
        <div className="p-4 sm:px-6 sm:py-5">
          {profile.role === "admin" ? (
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1 space-y-2">
                <Badge tone="accent" icon="shield-check">
                  Platform Admin
                </Badge>
                <PageHeader
                  bare
                  title={`Welcome back${firstName ? `, ${firstName}` : ""}`}
                  description="Manage verifications, events, reports, and the audit trail."
                />
              </div>
              <Link
                href="/admin"
                className="inline-flex min-h-11 shrink-0 items-center gap-2.5 self-start rounded-full border border-brand/40 bg-brand/15 px-5 text-sm font-semibold text-foreground no-underline transition-colors hover:bg-brand/25 sm:self-center"
              >
                <Icon name="shield-check" className="size-4 text-brand" />
                <span>Open Admin Console</span>
                {pendingReviews !== null && pendingReviews > 0 ? (
                  <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-xs font-bold text-on-brand tabular-nums">
                    {pendingReviews}
                  </span>
                ) : null}
              </Link>
            </div>
          ) : (
            <PageHeader
              bare
              motif="arc"
              title={`Welcome back${firstName ? `, ${firstName}` : ""}`}
              description={
                graduate
                  ? "Students are looking for someone who has been where they are going."
                  : "Ask a graduate who has been where you are going. A short session is enough to start."
              }
              actions={
                graduate ? (
                  <>
                    <LinkButton href="/sessions">Set mentoring times</LinkButton>
                    <LinkButton href="/jobs/new" variant="quiet">
                      Post a job
                    </LinkButton>
                  </>
                ) : (
                  <>
                    <LinkButton href="/directory">Find people</LinkButton>
                    <LinkButton href="/jobs" variant="quiet">
                      See open jobs
                    </LinkButton>
                  </>
                )
              }
            />
          )}
        </div>

      </section>

      {people.error || alumniCount.error || mentors.error || jobs.error ? (
        <Alert tone="warn">
          Some network counts are unavailable. <Link href="/dashboard?retry=1">Try again</Link>
        </Alert>
      ) : null}
      {/* Keep direct links to the member's group and announcements on small screens. */}
      <div className="grid gap-3 sm:grid-cols-2 md:hidden">
        {groups.data?.section_letter ? (
          <Link
            href={chatHref(unread.data?.batch_new && !unread.data.section_new ? "batch" : "section")}
            className="flex min-h-11 items-center justify-between rounded-2xl border border-border bg-surface px-4 py-3 text-sm font-semibold text-foreground no-underline"
          >
            <span className="flex items-center gap-2.5">
              <Icon name="chat" className="size-4 text-brand" />
              <span>Group Chat</span>
            </span>
            {unread.data?.section_new || unread.data?.batch_new ? <Badge tone="brand">New</Badge> : null}
          </Link>
        ) : null}
        <Link
          href="/announcements"
          className="flex min-h-11 items-center justify-between rounded-2xl border border-border bg-surface px-4 py-3 text-sm font-semibold text-foreground no-underline"
        >
          <span className="flex items-center gap-2.5">
            <Icon name="bell" className="size-4 text-brand" />
            <span>Announcements</span>
          </span>
        </Link>
      </div>

      <Suspense fallback={<WaitingSkeleton />}>
        <WaitingForYou userId={user.id} graduate={graduate} />
      </Suspense>

      {/* 8 + 4 Command Center Grid (collapses to full width when right rail has no actionable items) */}
      <div className={hasRightRail ? "grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-10" : "grid items-start gap-8"}>
        {/* Left Main Column */}
        <div className="flex min-w-0 flex-col gap-12 sm:gap-14">
          <section aria-labelledby="people-heading" className="flex flex-col gap-5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <h2 id="people-heading" className="text-xl font-extrabold sm:text-2xl">
                {available.length > 0 ? "Mentors with open times" : "People you could meet"}
              </h2>
              <Link href="/directory" className="text-sm font-semibold text-brand no-underline hover:underline">
                See everyone&nbsp;→
              </Link>
            </div>
            {shown.length === 0 ? (
              <p className="text-sm text-muted">No members to show yet.</p>
            ) : (
              <ul className="cascade grid gap-4 sm:grid-cols-2">
                {shown.map((member) => (
                  <MemberCard key={member.id} member={member} mentoring={accepting.has(member.id)} row />
                ))}
              </ul>
            )}
          </section>

          <Reveal as="div" className="border-t border-border/65 pt-10">
            <EventsAndJobsCarousel
              events={eventCards}
              jobs={jobCards}
              eventsError={eventsError}
              jobsError={Boolean(jobs.error)}
            />
          </Reveal>
        </div>

        {/* Right Sticky Rail (only rendered when there are upcoming sessions, incomplete profile items, or unread updates) */}
        {hasRightRail ? (
          <aside className="flex min-w-0 flex-col gap-6 lg:sticky lg:top-8">
            {groups.data?.section_letter ? (
              <section aria-labelledby="groups-heading" data-glow="" className="glow-card flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 shadow-card">
                <h2 id="groups-heading" className="text-base font-bold text-foreground">
                  Your groups
                </h2>
                <Link
                  href={chatHref("section")}
                  className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-border bg-background/60 px-3 py-2 text-sm font-semibold text-foreground no-underline transition-colors hover:border-brand/50 hover:bg-surface-2"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon name="users" className="size-4 shrink-0 text-brand" />
                    <span className="truncate">Section {groups.data.section_letter}</span>
                  </span>
                  <Icon name="arrow-right" className="size-4 shrink-0 text-muted" />
                </Link>
                <Link
                  href={chatHref("batch")}
                  className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-border bg-background/60 px-3 py-2 text-sm font-semibold text-foreground no-underline transition-colors hover:border-brand/50 hover:bg-surface-2"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon name="users" className="size-4 shrink-0 text-brand" />
                    <span className="truncate">
                      Batch {groups.data.batch}, {groups.data.section_gender === "F" ? "women" : "men"}
                    </span>
                  </span>
                  <Icon name="arrow-right" className="size-4 shrink-0 text-muted" />
                </Link>
              </section>
            ) : null}

            {counts.length > 0 ? (
              <section aria-labelledby="network-pulse-heading" data-glow="" className="glow-card flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 shadow-card">
                <div className="flex items-center justify-between gap-2">
                  <h2 id="network-pulse-heading" className="text-base font-bold text-foreground">
                    Network pulse
                  </h2>
                </div>
                <ul className="grid grid-cols-2 gap-2">
                  {counts.map((count) => (
                    <li key={count.label} className="flex min-h-20 flex-col justify-between rounded-xl border border-border bg-background/60 p-3">
                      <span className="font-mono text-2xl font-extrabold text-brand tabular-nums">
                        <CountUp value={count.value ?? 0} />
                      </span>
                      <span className="text-xs leading-snug text-muted">{count.label}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {/* Upcoming Sessions */}
            {upcomingSessions.length > 0 ? (
              <section
                aria-labelledby="week-heading"
                data-glow=""
                className="glow-card flex flex-col gap-3.5 rounded-2xl border border-border bg-surface p-5 shadow-card"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 id="week-heading" className="text-base font-bold text-foreground">
                    Coming up
                  </h2>
                  <Link href="/sessions" className="text-xs font-semibold text-brand no-underline hover:underline">
                    All sessions
                  </Link>
                </div>
                <ul className="flex flex-col gap-2">
                  {upcomingSessions.map((s) => (
                    <li key={s.id}>
                      <Link
                        href="/sessions"
                        className="group flex min-h-11 items-center gap-3 rounded-xl border border-border bg-background/60 p-3 text-foreground no-underline transition-colors hover:border-brand/50 hover:bg-surface-2"
                      >
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand/15 text-brand">
                          <Icon name="calendar" className="size-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-foreground">{formatDhaka(s.starts_at)}</p>
                          <p className="truncate text-xs text-muted">
                            With {nameOf.get(s.mentor_id === user.id ? s.mentee_id : s.mentor_id) || "a member"} ·{" "}
                            {s.duration_minutes}m
                          </p>
                        </div>
                        <Icon
                          name="arrow-right"
                          className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {/* Profile Strength (hidden once 10/10 is complete) */}
            {todo.length > 0 ? (
              <section
                aria-label="Profile strength"
                data-glow=""
                className="glow-card flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 shadow-card"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-base font-bold text-foreground">Your profile</h2>
                  <p className="font-mono text-xs font-semibold text-muted tabular-nums">
                    <CountUp value={filledCount} fromZero={false} /> / {strength.length}
                  </p>
                </div>
                <div
                  role="progressbar"
                  aria-label="Profile strength"
                  aria-valuemin={0}
                  aria-valuemax={strength.length}
                  aria-valuenow={filledCount}
                  className="h-2 overflow-hidden rounded-full bg-background"
                >
                  <div
                    style={{ transform: `scaleX(${strength.length ? filledCount / strength.length : 0})` }}
                    className="h-full origin-left rounded-full bg-accent [animation:meter-in_900ms_var(--ease-out)_backwards]"
                  />
                </div>
                <ul className="flex flex-col gap-1">
                  {todo.slice(0, 3).map((item) => (
                    <li key={item.label}>
                      <Link
                        href="/profile?edit=1"
                        className="flex min-h-9 items-center gap-2.5 rounded-xl px-2 text-xs font-medium text-foreground no-underline transition-colors hover:bg-surface-2"
                      >
                        <Icon name="plus" className="size-3.5 shrink-0 text-brand" />
                        <span className="truncate">{item.add}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {/* Latest Unread Updates */}
            {unreadUpdates.length > 0 ? (
              <section
                aria-labelledby="recent-heading"
                data-glow=""
                className="glow-card flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 shadow-card"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h2 id="recent-heading" className="text-base font-bold text-foreground">
                    Latest updates
                  </h2>
                  <Link href="/notifications" className="text-xs font-semibold text-brand no-underline hover:underline">
                    All
                  </Link>
                </div>
                <ul className="flex flex-col gap-2">
                  {unreadUpdates.map((n) => (
                    <li key={n.id}>
                      <Link
                        href="/notifications"
                        className="group flex min-h-11 items-start gap-2.5 rounded-xl border border-border bg-background/60 px-3 py-2.5 text-foreground no-underline transition-colors hover:border-brand/50 hover:bg-surface-2"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-1.5 size-2 shrink-0 rounded-full bg-accent"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs leading-snug text-foreground">
                            <span className="sr-only">Unread: </span>
                            {notificationText(n.kind)}
                          </p>
                          <p className="mt-0.5 text-xs text-muted">{relativeTime(n.created_at)}</p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </aside>
        ) : null}
      </div>
    </>
  );
}

function StepMarker({ done, current }: { done: boolean; current: boolean }) {
  if (done) {
    return (
      <span
        aria-hidden="true"
        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand text-on-brand"
      >
        <Icon name="check" className="size-5 stroke-[2.5]" />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`flex size-8 shrink-0 items-center justify-center rounded-full border-2 ${current ? "border-brand" : "border-border"}`}
    >
      {current ? <span className="size-3 rounded-full bg-brand" /> : null}
    </span>
  );
}
