"use client";

import Link from "next/link";
import { type CSSProperties, type ReactNode, useCallback, useEffect, useRef, useState } from "react";

import { useSlider } from "@/components/motion/flow";
import { useInView, useReducedMotion } from "@/components/motion/primitives";
import { Icon } from "@/components/ui/icons";

export interface DashboardEventCardItem {
  id: string;
  badge: string;
  statusBadge?: string;
  title: string;
  subtitle: string;
  meta: string;
  when?: string;
  where?: string;
  seats?: string;
  dateMonth?: string;
  dateDay?: string;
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
  postedAgo?: string;
  href: string;
  badgeRight?: string;
}

const AUTO_INTERVAL_MS = 4800;

/** Deterministic subtle accent tint per card (matches Network card palette, works in dark & light). */
const CARD_TINTS = ["#9bf6bd", "#90d5ff", "#c6a3ff", "#ffad78", "#ffdc81", "#ff9cad"] as const;

function tintFor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  return CARD_TINTS[Math.abs(hash) % CARD_TINTS.length] ?? "#9bf6bd";
}

/**
 * Signed shortest circular offset from `active` to `index` in a ring of `total` items.
 * Positive = to the right, Negative = to the left, 0 = front center.
 */
function ringOffset(index: number, active: number, total: number): number {
  if (total <= 1) return 0;
  let diff = (index - active + total) % total;
  if (diff > total / 2) diff -= total;
  return diff;
}

/**
 * Real CSS `transform` 3D coverflow geometry (with inline `perspective(1200px)` so 2D z-index
 * hit-testing stays 100% accurate on exposed side cards and never gets intercepted by the stage).
 */
function cardMotionStyle(offset: number, tint: string): CSSProperties {
  if (offset === 0) {
    return {
      "--tint": tint,
      transform: "perspective(1200px) translate3d(0%, 0px, 0px) scale(1) rotateY(0deg)",
      opacity: 1,
      zIndex: 30,
      filter: "brightness(1)",
    } as CSSProperties;
  }
  if (offset === -1) {
    return {
      "--tint": tint,
      transform: "perspective(1200px) translate3d(-44%, 8px, 0px) scale(0.87) rotateY(10deg)",
      opacity: 0.68,
      zIndex: 20,
      filter: "brightness(0.86)",
    } as CSSProperties;
  }
  if (offset === 1) {
    return {
      "--tint": tint,
      transform: "perspective(1200px) translate3d(44%, 8px, 0px) scale(0.87) rotateY(-10deg)",
      opacity: 0.68,
      zIndex: 20,
      filter: "brightness(0.86)",
    } as CSSProperties;
  }
  const dir = offset < 0 ? -1 : 1;
  return {
    "--tint": tint,
    transform: `perspective(1200px) translate3d(${dir * 76}%, 16px, 0px) scale(0.74) rotateY(${dir * -16}deg)`,
    opacity: 0,
    zIndex: 5,
    filter: "brightness(0.7)",
    pointerEvents: "none",
  } as CSSProperties;
}

function SlideDots({
  count,
  active,
  label,
  running,
  onSelect,
  onStep,
}: {
  count: number;
  active: number;
  label: string;
  running: boolean;
  onSelect: (index: number) => void;
  onStep: (delta: number) => void;
}) {
  if (count <= 1) return null;
  return (
    <div
      className="mt-4 flex flex-wrap items-center justify-center"
      role="group"
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          onStep(-1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          onStep(1);
        }
      }}
    >
      {Array.from({ length: count }, (_, i) => {
        const current = i === active;
        return (
          <button
            key={i}
            type="button"
            onClick={() => onSelect(i)}
            aria-label={`Show item ${i + 1} of ${count}`}
            aria-current={current ? "true" : undefined}
            className="inline-flex size-[44px] cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-foreground/10"
          >
            <span
              className={`relative h-2 overflow-hidden rounded-full transition-[width,background-color] duration-500 ${
                current ? "w-[30px] bg-border" : "w-[8px] bg-muted/60"
              }`}
            >
              {current ? (
                <span
                  key={`${active}-${running ? "run" : "hold"}`}
                  className={
                    running
                      ? "coverflow-dot-fill block h-full origin-left rounded-full bg-brand"
                      : "block h-full w-full rounded-full bg-brand"
                  }
                />
              ) : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}

interface CoverflowPanelProps<T extends { id: string; href: string }> {
  id: string;
  tabId: string;
  headingId: string;
  title: string;
  subtitle: string;
  noun: string;
  allHref: string;
  allLabel: string;
  active: boolean;
  inView: boolean;
  reduced: boolean;
  items: T[];
  error: boolean;
  errorText: string;
  emptyState: ReactNode;
  stageHeightClass: string;
  cardHeightClass: string;
  tintSeed: (item: T) => string;
  renderCard: (item: T, isCenter: boolean) => ReactNode;
}

const canRotate = () => !document.hidden && !document.querySelector("dialog[open], [role=dialog]");

function CoverflowPanel<T extends { id: string; href: string }>({
  id,
  tabId,
  headingId,
  title,
  subtitle,
  noun,
  allHref,
  allLabel,
  active,
  inView,
  reduced,
  items,
  error,
  errorText,
  emptyState,
  stageHeightClass,
  cardHeightClass,
  tintSeed,
  renderCard,
}: CoverflowPanelProps<T>) {
  const [index, setIndex] = useState(items.length > 2 ? 1 : 0);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  const paused = reduced || !inView || hover || focus || userPaused || !active;
  const step = useCallback(
    (delta: number) => {
      if (items.length <= 1) return;
      setIndex((prev) => (prev + delta + items.length) % items.length);
    },
    [items.length],
  );

  useEffect(() => {
    if (paused || items.length <= 1) return;
    const timer = setInterval(() => {
      if (canRotate()) step(1);
    }, AUTO_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [paused, items.length, step]);

  return (
    <section
      id={id}
      role="tabpanel"
      aria-labelledby={tabId}
      hidden={!active}
      className={active ? "flex flex-col gap-5" : "hidden"}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pr-1">
        <div>
          <h2 id={headingId} className="text-2xl font-extrabold">
            {title}
          </h2>
          <p className="mt-0.5 text-sm text-muted">{subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {items.length > 1 ? (
            <div className="flex items-center gap-1" aria-label={`${noun} carousel controls`}>
              {!reduced ? (
                <button
                  type="button"
                  onClick={() => setUserPaused((v) => !v)}
                  aria-pressed={userPaused}
                  aria-label={userPaused ? `Resume ${noun.toLowerCase()} rotation` : `Pause ${noun.toLowerCase()} rotation`}
                  className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-foreground transition-colors hover:border-brand/50 hover:bg-surface-2"
                >
                  <Icon name={userPaused ? "play" : "pause"} className="size-4" />
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label={`Previous ${noun.toLowerCase()}`}
                className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-foreground transition-colors hover:border-brand/50 hover:bg-surface-2"
              >
                <Icon name="arrow-left" className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label={`Next ${noun.toLowerCase()}`}
                className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-foreground transition-colors hover:border-brand/50 hover:bg-surface-2"
              >
                <Icon name="arrow-right" className="size-4" />
              </button>
            </div>
          ) : null}
          <Link
            href={allHref}
            className="inline-flex min-h-11 items-center gap-1 px-1 text-sm font-semibold text-brand no-underline hover:underline"
          >
            {allLabel} <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>

      {error ? (
        <p className="text-muted">{errorText}</p>
      ) : items.length === 0 ? (
        <p className="text-muted">{emptyState}</p>
      ) : (
        <div
          className="relative flex flex-col items-center overflow-x-clip py-2"
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          onFocusCapture={() => setFocus(true)}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false);
          }}
        >
          <div className={`coverflow-stage relative flex ${stageHeightClass} w-full items-center justify-center`}>
            {items.map((item, i) => {
              const offset = ringOffset(i, index, items.length);
              const isCenter = offset === 0;
              return (
                <article
                  key={item.id}
                  data-glow=""
                  onClick={() => {
                    if (!isCenter) setIndex(i);
                  }}
                  style={cardMotionStyle(offset, tintFor(tintSeed(item)))}
                  className={`coverflow-card absolute flex ${cardHeightClass} w-[min(21rem,calc(100vw-3rem))] flex-col justify-between overflow-hidden rounded-[1.5rem] border bg-surface p-6 shadow-lift sm:w-[23.5rem] sm:p-7 xl:w-[26rem] ${
                    isCenter
                      ? "border-brand/55 ring-1 ring-brand/20"
                      : "cursor-pointer border-border hover:border-brand/40"
                  }`}
                >
                  {renderCard(item, isCenter)}
                </article>
              );
            })}
          </div>
          <SlideDots
            count={items.length}
            active={index}
            label={`Choose ${noun.toLowerCase()}`}
            running={!paused}
            onSelect={setIndex}
            onStep={step}
          />
        </div>
      )}
    </section>
  );
}

/**
 * Elevated 3D coverflow carousels for real Events and real Jobs on Home.
 * Smooth 920ms swipe-to-front transitions, 4.8s auto-advance with hover/focus/Pause support,
 * structured editorial card surfaces (no campus photo background), and full dark/light theme craft.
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
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.05 });
  const [activeFeed, setActiveFeed] = useState<"events" | "jobs">(() =>
    events.length > 0 || jobs.length === 0 ? "events" : "jobs",
  );
  const tabRef = useRef<HTMLDivElement>(null);
  useSlider(tabRef, '[aria-selected="true"]');

  return (
    <div ref={ref} className="relative z-0 flex flex-col gap-7">
      <div
        ref={tabRef}
        role="tablist"
        aria-label="Curated feed"
        className="pills relative isolate flex w-fit max-w-full flex-wrap gap-1 rounded-full border border-border bg-surface p-1 shadow-card"
      >
        <span aria-hidden="true" className="slider bg-brand/20" />
        {(
          [
            ["events", "Events"],
            ["jobs", "Jobs"],
          ] as const
        ).map(([tab, label]) => (
          <button
            key={tab}
            id={`${tab}-tab`}
            type="button"
            role="tab"
            tabIndex={activeFeed === tab ? 0 : -1}
            aria-selected={activeFeed === tab}
            aria-controls={`${tab}-panel`}
            onClick={() => setActiveFeed(tab)}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                e.preventDefault();
                const next = tab === "events" ? "jobs" : "events";
                setActiveFeed(next);
                document.getElementById(`${next}-tab`)?.focus();
              }
            }}
            className={`relative z-10 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full px-5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
              activeFeed === tab ? "text-brand-strong" : "text-muted hover:text-foreground"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <CoverflowPanel
        id="events-panel"
        tabId="events-tab"
        headingId="events-heading"
        title="Events"
        subtitle="Upcoming workshops and gatherings across IIUC CSE"
        noun="Event"
        allHref="/events"
        allLabel="All events"
        active={activeFeed === "events"}
        inView={inView}
        reduced={reduced}
        items={events}
        error={eventsError}
        errorText="We could not load the events."
        emptyState={
          <>
            No events yet. <Link href="/events/new">Create the first one</Link>
          </>
        }
        stageHeightClass="h-[22.5rem]"
        cardHeightClass="h-[20.75rem]"
        tintSeed={(item) => item.id + item.badge}
        renderCard={(item, isCenter) => (
          <>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                {item.dateMonth && item.dateDay ? (
                  <div className="flex h-13 w-13 shrink-0 flex-col items-center justify-center rounded-2xl border border-brand/30 bg-brand/12 text-center">
                    <span className="text-[10px] leading-none font-bold tracking-wider text-brand uppercase">
                      {item.dateMonth}
                    </span>
                    <span className="mt-0.5 text-lg leading-none font-extrabold text-foreground tabular-nums">
                      {item.dateDay}
                    </span>
                  </div>
                ) : (
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-brand/30 bg-brand/12 text-brand">
                    <Icon name="calendar" className="size-5" />
                  </span>
                )}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center rounded-full border border-brand/30 bg-brand/15 px-3 py-1 text-xs font-semibold text-brand-strong">
                    {item.badge}
                  </span>
                  {item.statusBadge ? (
                    <span className="inline-flex items-center rounded-full border border-border bg-background/80 px-2.5 py-1 text-xs font-semibold text-foreground">
                      {item.statusBadge}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="min-w-0 space-y-2.5">
              <div>
                <h3 className="line-clamp-2 text-xl leading-snug font-extrabold text-foreground">{item.title}</h3>
                <p className="mt-1 line-clamp-1 text-sm text-muted">{item.subtitle}</p>
              </div>
              <div className="flex flex-col gap-1.5 rounded-xl border border-border/70 bg-background/55 px-3.5 py-2.5 text-xs text-muted">
                <p className="flex items-center gap-2 font-semibold text-brand">
                  <Icon name="clock" className="size-3.5 shrink-0" />
                  <span className="truncate">{item.when ?? item.meta}</span>
                </p>
                {item.where ? (
                  <p className="flex items-center gap-2">
                    <Icon name="map-pin" className="size-3.5 shrink-0" />
                    <span className="truncate">{item.where}</span>
                  </p>
                ) : null}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-3.5">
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
              {item.seats ? (
                <span className="flex items-center gap-1.5 truncate text-xs font-medium text-muted tabular-nums">
                  <Icon name="users" className="size-3.5 shrink-0 text-brand" />
                  <span className="truncate">{item.seats}</span>
                </span>
              ) : null}
            </div>
          </>
        )}
      />

      <CoverflowPanel
        id="jobs-panel"
        tabId="jobs-tab"
        headingId="latest-jobs-heading"
        title="Latest jobs"
        subtitle="Verified openings shared directly by IIUC graduates"
        noun="Job"
        allHref="/jobs"
        allLabel="All jobs"
        active={activeFeed === "jobs"}
        inView={inView}
        reduced={reduced}
        items={jobs}
        error={jobsError}
        errorText="We could not load jobs. Refresh the page to try again."
        emptyState="No open jobs yet."
        stageHeightClass="h-[22rem]"
        cardHeightClass="h-[20.25rem]"
        tintSeed={(job) => job.company}
        renderCard={(job, isCenter) => (
          <>
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3.5">
                <div className="coverflow-monogram flex size-13 shrink-0 items-center justify-center rounded-2xl border border-brand/30 text-base font-extrabold tracking-tight text-foreground">
                  {job.initials}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-foreground">{job.company}</p>
                  <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted">
                    <Icon name="map-pin" className="size-3.5 shrink-0 text-brand" />
                    <span className="truncate">{job.location}</span>
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-full border border-brand/30 bg-brand/15 px-3 py-1 text-xs font-semibold text-brand-strong">
                {job.type}
              </span>
            </div>

            <div className="min-w-0 space-y-3">
              <h3 className="line-clamp-2 text-xl leading-snug font-extrabold text-foreground">{job.title}</h3>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-background/55 px-3.5 py-2.5 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-brand">
                  <Icon name="calendar" className="size-3.5 shrink-0" />
                  {job.postedBy}
                </span>
                {job.postedAgo && job.postedAgo !== job.postedBy ? (
                  <span className="inline-flex items-center gap-1 text-muted">
                    <Icon name="clock" className="size-3.5 shrink-0" />
                    {job.postedAgo}
                  </span>
                ) : null}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-3.5">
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
              <span className="inline-flex items-center gap-1.5 truncate text-xs font-medium text-muted">
                <Icon name="shield-check" className="size-3.5 shrink-0 text-brand" />
                <span className="truncate">{job.badgeRight ?? "Graduate posted"}</span>
              </span>
            </div>
          </>
        )}
      />
    </div>
  );
}
