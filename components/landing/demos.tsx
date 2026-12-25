"use client";

import { useEffect, useMemo, useState } from "react";

import { Tilt, useInView, useReducedMotion } from "@/components/motion/primitives";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icons";
import { cn } from "@/lib/ui/cn";

/*
 * Landing page lively working models (L4): each one plays its real interaction when scrolled into
 * view, then hands over control to the visitor. Shares one consistent graduate (Farhana Rahman)
 * across search, mentoring, notifications, and privacy.
 */

type Person = {
  name: string;
  role: string;
  dept: string;
  batch: string;
  tags: readonly string[];
};

const PEOPLE: readonly Person[] = [
  {
    name: "Farhana Rahman",
    role: "Machine learning engineer · Dhaka",
    dept: "cse",
    batch: "CSE '36",
    tags: ["python", "pytorch", "research"],
  },
  {
    name: "Rahim Chowdhury",
    role: "Backend software engineer · Chattogram",
    dept: "cse",
    batch: "CSE '35",
    tags: ["node.js", "postgresql", "backend"],
  },
  {
    name: "Nusrat Jahan",
    role: "Data analyst · Remote",
    dept: "cse",
    batch: "CSE '38",
    tags: ["python", "sql", "analytics"],
  },
  {
    name: "Tanvir Hasan",
    role: "Product engineer · Dhaka",
    dept: "cse",
    batch: "CSE '34",
    tags: ["typescript", "next.js", "mentoring"],
  },
];

const SUGGESTIONS = ["python", "pytorch", "postgresql"] as const;
const QUERY = "pythn";

/** Edit distance, enough to forgive one slip in a word. */
function distance(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]!;
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const keep = row[j]!;
      row[j] = Math.min(row[j]! + 1, row[j - 1]! + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = keep;
    }
  }
  return row[b.length]!;
}

/** Every word must match: exactly, as a prefix, or within one slip. Best matches first. */
function search(query: string): {
  people: Array<{ person: Person; matchedTag: string | null }>;
  forgiven: boolean;
} {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return { people: [], forgiven: false };
  let forgiven = false;
  const scored = PEOPLE.map((person) => {
    const haystack = [
      ...person.name.toLowerCase().split(" "),
      ...person.role.toLowerCase().split(" "),
      person.dept,
      ...person.tags,
    ];
    let total = 0;
    let matchedTag: string | null = null;
    for (const word of words) {
      let best = 0;
      for (const h of haystack) {
        if (h === word) best = Math.max(best, 3);
        else if (h.startsWith(word)) best = Math.max(best, 2);
        else if (word.length >= 4 && distance(h, word) <= 1) best = Math.max(best, 1.5);
      }
      for (const tag of person.tags) {
        if (tag === word || tag.startsWith(word) || (word.length >= 4 && distance(tag, word) <= 1)) {
          matchedTag = tag;
          break;
        }
      }
      if (best === 0) return { person, score: 0, slip: false, matchedTag: null };
      total += best;
    }
    return { person, score: total, slip: total % 1 !== 0, matchedTag };
  }).filter((s) => s.score > 0);
  scored.sort((a, b) => b.score - a.score);
  forgiven = scored.some((s) => s.slip);
  return {
    people: scored.map((s) => ({ person: s.person, matchedTag: s.matchedTag })),
    forgiven,
  };
}

/** A real search box over illustrative CSE graduates. Types a typo letter-by-letter on arrival. */
export function SearchDemo() {
  const [ref, inView] = useInView<HTMLDivElement>({ once: true, threshold: 0.35 });
  const reduced = useReducedMotion();
  const [typed, setTyped] = useState(0);
  const [found, setFound] = useState(false);
  const [mine, setMine] = useState<string | null>(null);
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (!inView || reduced || mine !== null) return;
    const timers: number[] = [];
    for (let i = 1; i <= QUERY.length; i++) {
      timers.push(window.setTimeout(() => setTyped(i), 250 + i * 130));
    }
    timers.push(window.setTimeout(() => setFound(true), 250 + QUERY.length * 130 + 380));
    return () => timers.forEach(window.clearTimeout);
  }, [inView, reduced, mine, run]);

  const value = mine ?? QUERY.slice(0, reduced ? QUERY.length : typed);
  const showResults = mine !== null || reduced || found;
  const { people, forgiven } = useMemo(() => search(value), [value]);
  const shown = showResults ? people.slice(0, 2) : [];

  return (
    <Tilt>
      <div
        ref={ref}
        data-glow=""
        className="glow-card flex flex-col gap-4 rounded-2xl border border-border bg-surface/85 p-5 shadow-card sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-muted">Interactive example · Fictional graduates</p>
          <span className="rounded-full border border-border bg-background px-2.5 py-0.5 text-xs font-medium text-brand">
            Try a skill
          </span>
        </div>

        <form role="search" onSubmit={(event) => event.preventDefault()} className="flex flex-col gap-3">
          <label htmlFor="landing-search" className="sr-only">
            Search the example graduates by name, skill or role
          </label>
          <div className="flex min-h-12 items-center gap-3 rounded-xl border border-border bg-background px-4 transition-colors duration-300 focus-within:border-brand">
            <Icon name="search" className="shrink-0 text-brand" />
            <input
              id="landing-search"
              type="search"
              autoComplete="off"
              spellCheck={false}
              placeholder="Search by name or skill"
              value={value}
              onChange={(event) => setMine(event.target.value)}
              className="min-h-11 w-full min-w-0 bg-transparent text-base text-foreground outline-none placeholder:text-muted"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {SUGGESTIONS.map((word) => {
              const active = value.trim().toLowerCase() === word;
              return (
                <button
                  key={word}
                  type="button"
                  onClick={() => setMine(word)}
                  className={cn(
                    "pill inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold transition-colors duration-200",
                    active
                      ? "border-brand bg-brand/15 text-brand"
                      : "border-border bg-background text-foreground hover:border-brand/50",
                  )}
                >
                  {word}
                </button>
              );
            })}
            {mine !== null ? (
              <button
                type="button"
                onClick={() => {
                  setMine(null);
                  setTyped(0);
                  setFound(false);
                  setRun((n) => n + 1);
                }}
                className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-brand underline-offset-4 hover:underline"
              >
                Replay the typo
              </button>
            ) : null}
          </div>
        </form>

        <p
          role="status"
          className={cn(
            "flex min-h-5 items-center gap-2 text-sm font-semibold transition-[opacity,transform] duration-500 [transition-timing-function:var(--ease-out)]",
            showResults && value.trim() ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0",
            shown.length === 0 ? "text-muted" : "text-brand",
          )}
        >
          {shown.length > 0 ? <Icon name="check" className="size-4 shrink-0" /> : null}
          {!showResults || !value.trim()
            ? ""
            : shown.length === 0
              ? "No match. Try python, pytorch, or postgresql."
              : forgiven
                ? "Small typo forgiven — matched on Python."
                : "Ranked by verified skill match."}
        </p>

        <ul className="flex min-h-[12rem] flex-col gap-3">
          {shown.map(({ person, matchedTag }, i) => (
            <li
              key={person.name}
              style={{ animationDelay: `${i * 95}ms` }}
              className="[animation:rise-in_440ms_var(--ease-out)_backwards]"
            >
              <Card className="flex flex-wrap items-center gap-4 border-border bg-background p-4">
                <Avatar id={person.name} name={person.name} size={56} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold text-foreground">{person.name}</p>
                    <span className="text-xs font-medium text-muted">{person.batch}</span>
                  </div>
                  <p className="text-sm text-muted">{person.role}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Badge tone="brand" icon="shield-check">
                      Verified
                    </Badge>
                    {matchedTag ? (
                      <span className="rounded-full border border-brand/40 bg-brand/15 px-2.5 py-0.5 text-xs font-semibold text-brand">
                        Matched: {matchedTag}
                      </span>
                    ) : null}
                  </div>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </Tilt>
  );
}

const SLOTS = ["Thu · 8:00 PM", "Fri · 4:30 PM", "Sat · 11:00 AM"] as const;

/** Picking a free Dhaka time slot and playing the pending request sequence with Farhana Rahman. */
export function RequestDemo() {
  const [ref, inView] = useInView<HTMLDivElement>({ once: true, threshold: 0.45 });
  const reduced = useReducedMotion();
  const [auto, setAuto] = useState({ chosen: -1, sent: false });
  const [mine, setMine] = useState<{ chosen: number; sent: boolean } | null>(null);
  const [hint, setHint] = useState(false);

  useEffect(() => {
    if (!inView || reduced || mine !== null) return;
    const timers = [
      window.setTimeout(() => setAuto({ chosen: 0, sent: false }), 500),
      window.setTimeout(() => setAuto({ chosen: 1, sent: false }), 1300),
      window.setTimeout(() => setAuto({ chosen: 1, sent: true }), 2200),
    ];
    return () => timers.forEach(window.clearTimeout);
  }, [inView, reduced, mine]);

  const state = mine ?? (reduced ? { chosen: 1, sent: true } : auto);

  return (
    <Tilt>
      <div
        ref={ref}
        data-glow=""
        className="glow-card flex flex-col gap-4 rounded-2xl border border-border bg-surface/85 p-5 shadow-card sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-muted">Interactive example · Dhaka time (BST)</p>
          <span className="rounded-full border border-warn/35 bg-warn/10 px-2.5 py-0.5 text-xs font-semibold text-warn">
            {state.sent ? "Pending reply" : "Pick a time"}
          </span>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-border bg-background p-3.5">
          <Avatar id="Farhana Rahman" name="Farhana Rahman" size={40} />
          <div className="min-w-0">
            <p className="font-bold text-foreground">Farhana Rahman</p>
            <p className="text-xs text-muted">Machine learning engineer · CSE &apos;36 · 20-minute session</p>
          </div>
        </div>

        <div role="group" aria-label="Available Dhaka times" className="flex flex-wrap gap-2">
          {SLOTS.map((slot, i) => {
            const active = state.chosen === i;
            return (
              <button
                key={slot}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setHint(false);
                  setMine({ chosen: i, sent: false });
                }}
                className={cn(
                  "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-[background-color,color,border-color,transform] duration-300 [transition-timing-function:var(--ease-out)] active:scale-95",
                  active
                    ? "scale-105 border-brand bg-brand font-bold text-on-brand"
                    : "border-border bg-background text-foreground hover:border-brand/50",
                )}
              >
                <Icon name="clock" className="size-4 shrink-0" />
                {slot}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            if (state.sent) return setMine({ chosen: state.chosen, sent: false });
            if (state.chosen < 0) return setHint(true);
            setHint(false);
            setMine({ chosen: state.chosen, sent: true });
          }}
          className={cn(
            "relative grid min-h-12 cursor-pointer place-items-center overflow-hidden rounded-full px-5 font-bold transition-[background-color,color,transform] duration-300 [transition-timing-function:var(--ease-out)] active:scale-[0.97]",
            state.sent ? "bg-brand text-on-brand" : "bg-white text-forest hover:bg-white/90",
          )}
        >
          <span
            aria-hidden={state.sent}
            className={cn(
              "col-start-1 row-start-1 transition-[opacity,transform] duration-300",
              state.sent ? "-translate-y-3 opacity-0" : "opacity-100",
            )}
          >
            Request this session
          </span>
          <span
            aria-hidden={!state.sent}
            className={cn(
              "col-start-1 row-start-1 flex items-center gap-2 transition-[opacity,transform] duration-300",
              state.sent ? "opacity-100" : "translate-y-3 opacity-0",
            )}
          >
            <Icon name="check" className="size-5" />
            Request pending · Press to undo
          </span>
        </button>

        <p role="status" className="min-h-5 text-sm text-muted">
          {hint
            ? "Choose a time first."
            : state.sent
              ? "Waits up to 72 hours for Farhana to accept with a meeting link."
              : "Click a slot or press request to preview the pending queue."}
        </p>
      </div>
    </Tilt>
  );
}

const VISIBILITY = [
  {
    label: "IIUC members",
    summary: "Verified CSE students and graduates can find Farhana in Network search.",
    cardState: "Listed in verified directory",
    hiddenNote: "Student ID card and verification files remain private to admins.",
  },
  {
    label: "Only me",
    summary: "Farhana is hidden from directory search and public member listings.",
    cardState: "Hidden from member search",
    hiddenNote: "Only you can view your profile until you turn visibility back on.",
  },
] as const;

/** Profile visibility choice: cycles smoothly while in view until the visitor picks one. */
export function PrivacyDemo() {
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.3 });
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!inView || reduced || touched) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % VISIBILITY.length), 2800);
    return () => window.clearInterval(timer);
  }, [inView, reduced, touched]);

  const active = VISIBILITY[index] ?? VISIBILITY[0];

  return (
    <div ref={ref} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <p className="text-xs font-semibold text-muted">Example visibility control · Farhana Rahman</p>
        <div
          role="radiogroup"
          aria-label="Who can see my profile"
          className="relative grid grid-cols-2 rounded-full border border-border bg-background p-1"
        >
          <span
            aria-hidden="true"
            style={{ transform: `translate3d(${index * 100}%, 0, 0)` }}
            className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/2)] rounded-full bg-brand transition-transform duration-500 [transition-timing-function:var(--ease-out)]"
          />
          {VISIBILITY.map((option, i) => (
            <button
              key={option.label}
              type="button"
              role="radio"
              aria-checked={index === i}
              onClick={() => {
                setTouched(true);
                setIndex(i);
              }}
              className={cn(
                "relative z-10 grid min-h-11 cursor-pointer place-items-center rounded-full px-3 text-center text-xs font-bold transition-colors duration-300 sm:text-sm",
                index === i ? "text-on-brand" : "text-foreground/85 hover:text-foreground",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-background p-4 transition-colors duration-300">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold text-foreground">{active.cardState}</span>
          <span className="rounded-full border border-brand/30 bg-brand/10 px-2.5 py-0.5 text-xs font-semibold text-brand">
            {active.label}
          </span>
        </div>
        <p role="status" className="mt-2 text-sm text-muted">
          {active.summary}
        </p>
        <p className="mt-1.5 text-xs text-muted">{active.hiddenNote}</p>
      </div>
    </div>
  );
}

const EXAMPLE_JOBS = [
  {
    title: "Junior Backend Engineer",
    employer: "Orbit Labs · Dhaka",
    deadline: "Closes 18 Jan",
    status: "Applied",
    swaps: true,
  },
  {
    title: "ML Research Intern",
    employer: "Chittagong AI Lab",
    deadline: "Closes 24 Jan",
    status: "Applied",
    swaps: false,
  },
  {
    title: "QA Automation Engineer",
    employer: "Greenline Tech",
    deadline: "Closed 10 Dec",
    status: "Closed",
    swaps: false,
  },
] as const;

/** Alumni-posted job rows where the first application animates Applied -> Shortlisted while on screen. */
export function JobsDemo() {
  return (
    <ul aria-hidden="true" className="flex flex-col gap-2.5">
      {EXAMPLE_JOBS.map((job) => (
        <li
          key={job.title}
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background px-4 py-3 transition-[border-color,background-color] duration-200 hover:border-brand/40"
        >
          <div className="min-w-0">
            <p className="font-semibold text-foreground">{job.title}</p>
            <p className="text-xs text-muted">
              {job.employer} · {job.deadline}
            </p>
          </div>
          {job.swaps ? (
            <span className="relative grid shrink-0 whitespace-nowrap">
              <span className="loop swap-a col-start-1 row-start-1 rounded-full border border-border bg-surface-2 px-3 py-1 text-xs font-bold text-foreground">
                Applied
              </span>
              <span className="loop swap-b col-start-1 row-start-1 rounded-full bg-brand px-3 py-1 text-xs font-bold text-on-brand">
                Shortlisted
              </span>
            </span>
          ) : (
            <span
              className={cn(
                "shrink-0 rounded-full border px-3 py-1 text-xs font-semibold whitespace-nowrap",
                job.status === "Applied"
                  ? "border-border bg-surface-2 text-foreground"
                  : "border-border bg-surface text-muted",
              )}
            >
              {job.status}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

const EXAMPLE_NOTICES = [
  {
    source: "Mentoring",
    text: "Farhana Rahman replied to your Fri 4:30 PM request.",
  },
  {
    source: "Jobs",
    text: "Shortlisted for Junior Backend Engineer at Orbit Labs.",
  },
] as const;

/** A live bell with badge pop and notifications arriving in turn while on screen. */
export function NotifyDemo() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-3">
      <div className="relative inline-flex size-12 items-center justify-center self-start rounded-full border border-border bg-background">
        <Icon name="bell" className="size-5 text-brand" />
        <span className="loop badge-pop absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-brand text-xs font-extrabold text-on-brand tabular-nums">
          2
        </span>
      </div>
      <ul className="flex flex-col gap-2">
        {EXAMPLE_NOTICES.map((item, i) => (
          <li
            key={item.text}
            style={{ animationDelay: `${i * 1.6}s` }}
            className="loop notice rounded-xl border border-border bg-background px-4 py-3 text-sm"
          >
            <span className="block text-xs font-semibold text-brand">{item.source}</span>
            <span className="mt-0.5 block text-foreground">{item.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
