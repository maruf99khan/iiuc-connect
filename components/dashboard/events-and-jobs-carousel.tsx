"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { useReducedMotion } from "@/components/motion/primitives";
import { Icon } from "@/components/ui/icons";

export interface DashboardEventCardItem {
  id: string;
  badge: string;
  statusBadge?: string;
  title: string;
  subtitle: string;
  meta: string;
  href: string;
}

export interface DashboardJobCardItem {
  id: string;
  initials: string;
  company: string;
  location: string;
  type: string;
  title: string;
  postedBy: string;
  href: string;
  badgeRight?: string;
}

function positionClass(index: number, activeIndex: number, total: number) {
  if (total <= 1 || index === activeIndex) {
    return "translate-x-0 scale-100 opacity-100 z-20 pointer-events-auto";
  }
  if (total === 2) {
    return "translate-x-[16%] md:translate-x-[54%] scale-90 md:scale-[0.88] opacity-35 md:opacity-65 z-10 cursor-pointer";
  }
  const leftIndex = (activeIndex - 1 + total) % total;
  const rightIndex = (activeIndex + 1) % total;
  if (index === leftIndex) {
    return "-translate-x-[16%] md:-translate-x-[56%] scale-90 md:scale-[0.88] opacity-35 md:opacity-65 z-10 cursor-pointer";
  }
  if (index === rightIndex) {
    return "translate-x-[16%] md:translate-x-[56%] scale-90 md:scale-[0.88] opacity-35 md:opacity-65 z-10 cursor-pointer";
  }
  return "translate-x-0 scale-75 opacity-0 z-0 pointer-events-none";
}

function SlideDots({
  count,
  active,
  label,
  onSelect,
}: {
  count: number;
  active: number;
  label: string;
  onSelect: (index: number) => void;
}) {
  if (count <= 1) return null;
  return (
    <div className="mt-4 flex items-center justify-center gap-1" role="group" aria-label={label}>
      {Array.from({ length: count }, (_, i) => {
        const current = i === active;
        return (
          <button
            key={i}
            type="button"
            onClick={() => onSelect(i)}
            aria-label={`Show item ${i + 1} of ${count}`}
            aria-current={current ? "true" : undefined}
            className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-white/10"
          >
            <span
              className={`h-2 rounded-full transition-[width,background-color] duration-300 ${
                current ? "w-6 bg-accent" : "w-2 bg-white/30"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}

/**
 * Elevated coverflow carousels for real Events and real Jobs on Home.
 * Uses semantic theme tokens, 44px touch targets, explicit Pause/Play, dot indicators, and respects reduced motion.
 */
export function EventsAndJobsCarousel({
  events,
  jobs,
  eventsError = false,
  jobsError = false,
}: {
  events: DashboardEventCardItem[];
  jobs: DashboardJobCardItem[];
  eventsError?: boolean;
  jobsError?: boolean;
}) {
  const reduced = useReducedMotion();

  const [eventIdx, setEventIdx] = useState(events.length > 2 ? 1 : 0);
  const [eventHover, setEventHover] = useState(false);
  const [eventUserPaused, setEventUserPaused] = useState(false);

  const [jobIdx, setJobIdx] = useState(jobs.length > 2 ? 1 : 0);
  const [jobHover, setJobHover] = useState(false);
  const [jobUserPaused, setJobUserPaused] = useState(false);

  const eventPaused = reduced || eventHover || eventUserPaused;
  const jobPaused = reduced || jobHover || jobUserPaused;

  const stepEvent = useCallback(
    (delta: number) => {
      if (events.length <= 1) return;
      setEventIdx((prev) => (prev + delta + events.length) % events.length);
    },
    [events.length],
  );

  const stepJob = useCallback(
    (delta: number) => {
      if (jobs.length <= 1) return;
      setJobIdx((prev) => (prev + delta + jobs.length) % jobs.length);
    },
    [jobs.length],
  );

  useEffect(() => {
    if (eventPaused || events.length <= 1) return;
    const timer = setInterval(() => stepEvent(1), 4500);
    return () => clearInterval(timer);
  }, [eventPaused, events.length, stepEvent]);

  useEffect(() => {
    if (jobPaused || jobs.length <= 1) return;
    const timer = setInterval(() => stepJob(1), 5000);
    return () => clearInterval(timer);
  }, [jobPaused, jobs.length, stepJob]);

  return (
    <div className="relative z-0 flex flex-col gap-14 overflow-x-clip">
      <section aria-labelledby="events-heading" className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="events-heading" className="text-2xl font-extrabold">
            Events
          </h2>
          <div className="flex items-center gap-2">
            {events.length > 1 ? (
              <div className="flex items-center gap-1" aria-label="Event carousel controls">
                {!reduced ? (
                  <button
                    type="button"
                    onClick={() => setEventUserPaused((v) => !v)}
                    aria-pressed={eventUserPaused}
                    aria-label={eventUserPaused ? "Resume event rotation" : "Pause event rotation"}
                    className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-foreground transition-colors hover:bg-white/10"
                  >
                    <Icon name={eventUserPaused ? "play" : "pause"} className="size-4" />
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => stepEvent(-1)}
                  aria-label="Previous event"
                  className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-foreground transition-colors hover:bg-white/10"
                >
                  <Icon name="arrow-left" className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepEvent(1)}
                  aria-label="Next event"
                  className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-foreground transition-colors hover:bg-white/10"
                >
                  <Icon name="arrow-right" className="size-4" />
                </button>
              </div>
            ) : null}
            <Link
              href="/events"
              className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-brand no-underline hover:underline"
            >
              All events <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>

        {eventsError ? (
          <p className="text-muted">We could not load the events.</p>
        ) : events.length === 0 ? (
          <p className="text-muted">
            No events yet. <Link href="/events/new">Create the first one</Link>
          </p>
        ) : (
          <div
            className="relative flex flex-col items-center"
            onMouseEnter={() => setEventHover(true)}
            onMouseLeave={() => setEventHover(false)}
            onFocusCapture={() => setEventHover(true)}
            onBlurCapture={() => setEventHover(false)}
          >
            <div className="relative flex h-[21rem] w-full items-center justify-center">
              {events.map((item, index) => {
                const isCenter = index === eventIdx;
                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      if (!isCenter) setEventIdx(index);
                    }}
                    className={`absolute flex h-[19.5rem] w-[min(20rem,calc(100vw-2.5rem))] flex-col justify-between overflow-hidden rounded-2xl border border-brand/35 bg-surface p-6 shadow-lift transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:w-[26rem] sm:p-7 ${positionClass(
                      index,
                      eventIdx,
                      events.length,
                    )}`}
                    style={{
                      backgroundImage:
                        "linear-gradient(180deg, rgb(7 24 18 / 0.45) 0%, rgb(13 43 30 / 0.92) 60%, rgb(7 24 18 / 0.98) 100%), url('/brand/campus-aerial.webp')",
                      backgroundPosition: "center",
                      backgroundSize: "cover",
                    }}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded-full border border-brand/35 bg-brand/15 px-3 py-1 text-xs font-semibold text-brand-strong">
                        {item.badge}
                      </span>
                      {item.statusBadge ? (
                        <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-foreground">
                          {item.statusBadge}
                        </span>
                      ) : null}
                    </div>

                    <div className="min-w-0">
                      <h3 className="line-clamp-2 text-xl leading-snug font-extrabold text-foreground">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-1 text-sm text-muted">{item.subtitle}</p>
                      <p className="mt-1 line-clamp-1 text-xs text-muted">{item.meta}</p>
                    </div>

                    <div>
                      <Link
                        href={item.href}
                        tabIndex={isCenter ? 0 : -1}
                        aria-hidden={!isCenter}
                        onClick={(e) => {
                          if (!isCenter) e.preventDefault();
                        }}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-accent px-5 text-sm font-bold text-on-brand no-underline shadow-card transition-colors hover:bg-brand"
                      >
                        Explore <span aria-hidden="true">↗</span>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
            <SlideDots count={events.length} active={eventIdx} label="Choose event" onSelect={setEventIdx} />
          </div>
        )}
      </section>

      <section aria-labelledby="latest-jobs-heading" className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="latest-jobs-heading" className="text-2xl font-extrabold">
            Latest jobs
          </h2>
          <div className="flex items-center gap-2">
            {jobs.length > 1 ? (
              <div className="flex items-center gap-1" aria-label="Job carousel controls">
                {!reduced ? (
                  <button
                    type="button"
                    onClick={() => setJobUserPaused((v) => !v)}
                    aria-pressed={jobUserPaused}
                    aria-label={jobUserPaused ? "Resume job rotation" : "Pause job rotation"}
                    className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-foreground transition-colors hover:bg-white/10"
                  >
                    <Icon name={jobUserPaused ? "play" : "pause"} className="size-4" />
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => stepJob(-1)}
                  aria-label="Previous job"
                  className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-foreground transition-colors hover:bg-white/10"
                >
                  <Icon name="arrow-left" className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepJob(1)}
                  aria-label="Next job"
                  className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-foreground transition-colors hover:bg-white/10"
                >
                  <Icon name="arrow-right" className="size-4" />
                </button>
              </div>
            ) : null}
            <Link
              href="/jobs"
              className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-brand no-underline hover:underline"
            >
              All jobs <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>

        {jobsError ? (
          <p className="text-muted">We could not load jobs. Refresh the page to try again.</p>
        ) : jobs.length === 0 ? (
          <p className="text-muted">No open jobs yet.</p>
        ) : (
          <div
            className="relative flex flex-col items-center"
            onMouseEnter={() => setJobHover(true)}
            onMouseLeave={() => setJobHover(false)}
            onFocusCapture={() => setJobHover(true)}
            onBlurCapture={() => setJobHover(false)}
          >
            <div className="relative flex h-[19rem] w-full items-center justify-center">
              {jobs.map((job, index) => {
                const isCenter = index === jobIdx;
                return (
                  <div
                    key={job.id}
                    onClick={() => {
                      if (!isCenter) setJobIdx(index);
                    }}
                    className={`absolute flex h-[17.5rem] w-[min(20rem,calc(100vw-2.5rem))] flex-col justify-between rounded-2xl border border-brand/35 bg-linear-to-b from-surface-2 to-background p-6 shadow-lift transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:w-[26rem] sm:p-7 ${positionClass(
                      index,
                      jobIdx,
                      jobs.length,
                    )}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-brand/30 bg-brand/15 text-sm font-bold text-brand-strong">
                          {job.initials}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-brand">{job.company}</p>
                          <p className="truncate text-xs text-muted">{job.location}</p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full border border-brand/25 bg-brand/15 px-3 py-1 text-xs font-semibold text-brand-strong">
                        {job.type}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <h3 className="line-clamp-2 text-lg leading-snug font-bold text-foreground">{job.title}</h3>
                      <p className="mt-1.5 truncate text-xs text-muted">{job.postedBy}</p>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <Link
                        href={job.href}
                        tabIndex={isCenter ? 0 : -1}
                        aria-hidden={!isCenter}
                        onClick={(e) => {
                          if (!isCenter) e.preventDefault();
                        }}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-accent px-5 text-sm font-bold text-on-brand no-underline shadow-card transition-colors hover:bg-brand"
                      >
                        Explore <span aria-hidden="true">↗</span>
                      </Link>
                      <span className="truncate text-xs font-medium text-muted">
                        {job.badgeRight ?? "Graduate posted"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
            <SlideDots count={jobs.length} active={jobIdx} label="Choose job" onSelect={setJobIdx} />
          </div>
        )}
      </section>
    </div>
  );
}
