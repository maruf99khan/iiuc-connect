import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { MovingList } from "@/components/motion/flow";
import { Portrait } from "@/components/ui/avatar";
import { Badge, type Tone } from "@/components/ui/badge";
import { Reveal } from "@/components/motion/primitives";
import { SidePanelLayout } from "@/components/ui/browse";
import { LinkButton } from "@/components/ui/button";
import { Alert, EmptyState, Skeleton } from "@/components/ui/feedback";
import { Icon } from "@/components/ui/icons";
import { Segmented } from "@/components/ui/nav";
import { PageHeader } from "@/components/ui/page-header";
import { HeaderCardSkeleton } from "@/components/ui/page-skeletons";
import { getCurrentUser } from "@/lib/auth/session";
import { dhakaToday, notPastClosing, takesApplications } from "@/lib/jobs/closing";
import { JOB_TYPE_LABEL } from "@/lib/jobs/schemas";
import { createClient } from "@/lib/supabase/server";
import { formatDay, relativeTime } from "@/lib/ui/format";
import { isVerified } from "@/lib/verification/status";

import { VerifyFirst } from "../verify-first";

import { withdrawApplication } from "./actions";

export const metadata: Metadata = { title: "Jobs" };

// Fixed messages looked up by code, so nothing from the URL is shown as text.
const NOTICES = {
  deleted: "Job deleted.",
  withdrawn: "Application withdrawn.",
} as const;

const LOAD_ERROR = "We could not load this. Reload the page.";

const APPLICATION: Record<string, { text: string; tone: Tone }> = {
  submitted: { text: "Sent", tone: "neutral" },
  shortlisted: { text: "Shortlisted", tone: "brand" },
  rejected: { text: "Not taken forward", tone: "danger" },
  withdrawn: { text: "Withdrawn", tone: "neutral" },
};

const DESCRIPTION =
  "Jobs and internships posted by verified IIUC graduates. Verified members can apply, and the graduate who posted it sees your name and message.";

export default function JobsPage({ searchParams }: PageProps<"/jobs">) {
  return (
    <Suspense fallback={<JobsSkeleton />}>
      <Jobs searchParams={searchParams} />
    </Suspense>
  );
}

function JobsSkeleton() {
  return (
    <>
      <HeaderCardSkeleton withAction />
      <div aria-hidden="true" className="flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <Skeleton className="h-7 w-32 rounded-lg" />
          <Skeleton className="h-4 w-16 rounded-md" />
        </div>
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-10 w-20 rounded-full" />
          <Skeleton className="h-10 w-28 rounded-full" />
          <Skeleton className="h-10 w-28 rounded-full" />
          <Skeleton className="h-10 w-28 rounded-full" />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="flex gap-5 rounded-2xl border border-border bg-surface p-5">
              <Skeleton className="h-24 w-20 shrink-0 rounded-xl rounded-tr-3xl sm:w-24" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-6 w-3/4 rounded-md" />
                <Skeleton className="h-4 w-1/2 rounded-md" />
                <div className="mt-1 flex flex-wrap gap-2">
                  <Skeleton className="h-6 w-20 rounded-full" />
                  <Skeleton className="h-5 w-24 rounded-md" />
                  <Skeleton className="h-5 w-28 rounded-md" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

async function Jobs({ searchParams }: Pick<PageProps<"/jobs">, "searchParams">) {
  const [params, user] = await Promise.all([searchParams, getCurrentUser()]);
  if (!user) redirect("/sign-in?next=/jobs");

  const supabase = await createClient();
  const today = dhakaToday();
  const [me, open, mine, applications] = await Promise.all([
    supabase
      .from("profiles")
      .select("affiliation, verification_status")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("jobs")
      .select("id, title, company, location, job_type, closes_on, created_at")
      .eq("status", "active")
      .or(notPastClosing(today))
      .neq("poster_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("jobs")
      .select("id, title, status, closes_on")
      .eq("poster_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("job_applications")
      .select("id, status, job:jobs(id, title, company)")
      .eq("applicant_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  for (const [name, result] of Object.entries({ me, open, mine, applications })) {
    if (result.error) console.error(`jobs page: ${name} failed:`, result.error.code);
  }

  if (me.data?.verification_status === "suspended") redirect("/verify");
  const verified = !!me.data && isVerified(me.data.verification_status);
  const canPost =
    me.data?.affiliation === "alumni" &&
    (me.data.verification_status === "verified_alumni" ||
      me.data.verification_status === "trusted_member");

  const noticeKey = (Object.keys(NOTICES) as (keyof typeof NOTICES)[]).find(
    (key) => params[key] !== undefined,
  );

  const jobs = open.data ?? [];
  // A job-type filter: a plain link per type, so it needs no script and survives a reload.
  const kind = typeof params.type === "string" && params.type in JOB_TYPE_LABEL ? params.type : null;
  const shown = kind ? jobs.filter((j) => j.job_type === kind) : jobs;
  const kinds = (Object.keys(JOB_TYPE_LABEL) as (keyof typeof JOB_TYPE_LABEL)[])
    .map((key) => ({ key, count: jobs.filter((j) => j.job_type === key).length }))
    .filter((k) => k.count > 0);
  const mineJobs = mine.data ?? [];
  const applied = applications.data ?? [];

  const hasPanel = applied.length > 0 || mineJobs.length > 0 || Boolean(applications.error);

  const howPopover = verified ? (
    <details className="group relative max-md:open:w-full">
      <summary
        aria-label="How applying works"
        title="How applying works"
        className="inline-flex size-11 cursor-pointer list-none items-center justify-center rounded-full border border-border bg-surface text-muted transition-colors marker:hidden hover:text-foreground [&::-webkit-details-marker]:hidden"
      >
        <Icon name="info" className="size-4" />
      </summary>
      <div className="mt-2 w-80 max-w-full rounded-2xl border border-border bg-surface p-4 text-sm shadow-lift md:absolute md:left-0 md:z-30 md:w-80 md:max-w-[45vw]">
        <p className="font-bold text-foreground">How applying works</p>
        <ol className="mt-2.5 flex list-decimal flex-col gap-1.5 pl-4 text-xs leading-relaxed text-muted">
          <li>Open a job and read it through.</li>
          <li>Add a short message and a PDF CV (both optional, up to 2 MB).</li>
          <li>Only the graduate who posted it sees your message and CV.</li>
          <li>You are told in Notifications when shortlisted or not taken forward.</li>
        </ol>
      </div>
    </details>
  ) : null;

  const panel = hasPanel ? (
    <>
      {applications.error || applied.length > 0 ? (
        <section aria-labelledby="applied-heading">
          <h2 id="applied-heading" className="text-lg font-bold">
            Your applications
          </h2>
          {applications.error ? (
            <div className="mt-3">
              <Alert tone="danger">{LOAD_ERROR}</Alert>
            </div>
          ) : (
            <ul className="mt-3 flex flex-col gap-3">
              {applied.map((a) => {
                const state = APPLICATION[a.status] ?? { text: a.status, tone: "neutral" as Tone };
                return (
                  <li key={a.id} className="flex flex-col gap-2 rounded-xl bg-background p-3">
                    {a.job ? (
                      <Link
                        href={`/jobs/${a.job.id}`}
                        className="text-sm font-semibold break-words text-foreground"
                      >
                        {a.job.title} at {a.job.company}
                      </Link>
                    ) : (
                      <p className="text-sm font-semibold">A job that is no longer open</p>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge tone={state.tone}>{state.text}</Badge>
                      {a.status === "submitted" || a.status === "shortlisted" ? (
                        <form action={withdrawApplication}>
                          <input type="hidden" name="applicationId" value={a.id} />
                          <button type="submit" className="button button-quiet min-h-11 px-4 text-sm">
                            Withdraw
                          </button>
                        </form>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      ) : null}

      {mineJobs.length > 0 ? (
        <section
          aria-labelledby="posted-heading"
          className={applied.length > 0 || applications.error ? "border-t border-border pt-6" : ""}
        >
          <h2 id="posted-heading" className="text-lg font-bold">
            Jobs you posted
          </h2>
          <ul className="mt-3 flex flex-col gap-3">
            {mineJobs.map((job) => (
              <li
                key={job.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-background p-3"
              >
                <Link href={`/jobs/${job.id}`} className="text-sm font-semibold break-words text-foreground">
                  {job.title}
                </Link>
                <Badge tone={takesApplications(job, today) ? "brand" : "neutral"}>
                  {takesApplications(job, today) ? "Open" : "Closed"}
                </Badge>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  ) : null;

  return (
    <>
      <PageHeader
        motif="stairs"
        title="Jobs"
        description={DESCRIPTION}
        info={howPopover}
        actions={
          canPost ? (
            <LinkButton href="/jobs/new" icon="plus">
              Post a job
            </LinkButton>
          ) : undefined
        }
      />

      {noticeKey ? <Alert tone="success">{NOTICES[noticeKey]}</Alert> : null}
      {params.problem !== undefined ? (
        <Alert tone="danger">That did not work. Reload the page and try again.</Alert>
      ) : null}

      {(() => {
        const openSection = (
          <section aria-labelledby="open-heading" className="flex flex-col gap-6">
            <div className="flex items-baseline justify-between gap-3">
              <h2 id="open-heading" className="text-xl font-bold">
                Open jobs
              </h2>
              {verified && !open.error ? (
                <p className="text-sm font-semibold text-muted tabular-nums">{shown.length} open</p>
              ) : null}
            </div>
            {verified && !open.error && kinds.length > 1 ? (
              <Segmented
                label="Job type"
                options={[
                  { label: "All", href: "/jobs", active: kind === null, count: jobs.length },
                  ...kinds.map((k) => ({
                    label: JOB_TYPE_LABEL[k.key],
                    href: `/jobs?type=${k.key}`,
                    active: kind === k.key,
                    count: k.count,
                  })),
                ]}
              />
            ) : null}
            {open.error ? (
              <Alert tone="danger">{LOAD_ERROR}</Alert>
            ) : !verified ? (
              <VerifyFirst title="Jobs are for verified members" description="Verify your IIUC affiliation to see and apply to jobs." />
            ) : shown.length === 0 ? (
              <EmptyState
                icon="briefcase"
                title={kind ? "No jobs of this type" : "No open jobs yet"}
                description={kind ? "Try another type, or see all jobs." : "Graduates post jobs as they hear of them. Check again soon."}
                action={kind ? <LinkButton href="/jobs" variant="quiet">See all jobs</LinkButton> : undefined}
              />
            ) : (
              <MovingList className={hasPanel ? "flex flex-col gap-3" : "grid gap-4 md:grid-cols-2"}>
                {shown.map((job) => (
                  <Reveal as="li" from="rise" key={job.id}>
                  <div
                    data-glow=""
                    className="listing-card glow-card group relative flex h-full gap-5 rounded-2xl border border-border bg-surface p-4 transition-[border-color,box-shadow] duration-300 hover:border-brand/50 hover:shadow-lift has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand sm:p-5"
                  >
                    {/* Portrait fills its box, so the box sets the size. */}
                    <div className="w-20 shrink-0 self-start sm:w-24">
                      <Portrait
                        id={job.company}
                        name={job.company}
                        className="rounded-tr-3xl [&_span]:text-2xl"
                      />
                    </div>
                    <div className="flex min-w-0 flex-col gap-1">
                      <h3 className="text-xl leading-snug font-extrabold break-words">
                        <Link
                          href={`/jobs/${job.id}`}
                          className="font-extrabold text-foreground no-underline after:absolute after:inset-0 group-hover:underline"
                        >
                          {job.title}
                        </Link>
                      </h3>
                      <p className="break-words text-muted">{job.company}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
                        <Badge tone="ink">{JOB_TYPE_LABEL[job.job_type]}</Badge>
                        {job.location ? (
                          <span className="inline-flex items-center gap-1">
                            <Icon name="map-pin" className="size-4" />
                            {job.location}
                          </span>
                        ) : null}
                        <span className="inline-flex items-center gap-1">
                          <Icon name="clock" className="size-4" />
                          Posted {relativeTime(job.created_at)}
                        </span>
                        {job.closes_on ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-brand">
                            <Icon name="calendar" className="size-4" />
                            Apply by {formatDay(job.closes_on)}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                  </Reveal>
                ))}
              </MovingList>
            )}
          </section>
        );
        return panel ? (
          <SidePanelLayout panel={panel} panelLabel="Your activity">
            {openSection}
          </SidePanelLayout>
        ) : (
          openSection
        );
      })()}
    </>
  );
}
