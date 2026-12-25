"use client";

import { useEffect, useRef, useState } from "react";

import { useReducedMotion } from "@/components/motion/primitives";
import { Avatar } from "@/components/ui/avatar";
import { Icon } from "@/components/ui/icons";
import { cn } from "@/lib/ui/cn";

type Step = {
  readonly number: string;
  readonly title: string;
  readonly body: string;
  readonly tag: string;
  readonly domain: string;
};

const STEPS: readonly [Step, Step, Step] = [
  {
    number: "01",
    title: "Verify your IIUC details",
    body: "Sign up, confirm your email, then submit your IIUC details and a student ID, certificate, or transcript. A human admin reviews it before other members can find you.",
    tag: "Human review",
    domain: "verify · example",
  },
  {
    number: "02",
    title: "Find a graduate",
    body: "Search verified CSE members by skill, company, or role. Best matches rank first, and small typos still find the right person.",
    tag: "Ranked search",
    domain: "network · example",
  },
  {
    number: "03",
    title: "Request a time",
    body: "Choose an open Dhaka time slot and share what you want to discuss. Your request stays pending until the graduate accepts with a meeting link.",
    tag: "Pending until accepted",
    domain: "mentoring · example",
  },
];

function StepPreview({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand/30 bg-surface p-4">
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand/15 text-brand">
              <Icon name="shield-check" className="size-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-foreground">Nabil Hasan · Student ID checked</p>
              <p className="text-xs text-muted">CSE · Batch 44 · Section 4DM</p>
            </div>
          </div>
          <span className="rounded-full border border-brand/35 bg-brand/15 px-3 py-1 text-xs font-semibold text-brand">
            Verified by admin
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-surface/80 p-4">
            <p className="text-xs font-semibold text-muted">Proof handling</p>
            <p className="mt-1 text-sm font-semibold text-foreground">
              Private to reviewers · purged nightly
            </p>
          </div>
          <div className="rounded-xl border border-border bg-surface/80 p-4">
            <p className="text-xs font-semibold text-muted">Review timing</p>
            <p className="mt-1 text-sm font-semibold text-foreground">
              Checked by a person, never automated
            </p>
          </div>
        </div>

        <p className="text-xs text-muted">
          Fictional verification example. Your student ID card or transcript is never shown to other members.
        </p>
      </div>
    );
  }

  if (index === 1) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand/40 bg-background px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <Icon name="search" className="size-4 shrink-0 text-brand" />
            <span className="font-mono text-sm text-foreground">pythn</span>
          </div>
          <span className="rounded-full border border-brand/30 bg-brand/10 px-2.5 py-0.5 text-xs font-semibold text-brand">
            Skill match: Python
          </span>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <Avatar id="Farhana Rahman" name="Farhana Rahman" size={40} />
              <div>
                <p className="text-base font-bold text-foreground">Farhana Rahman</p>
                <p className="text-xs text-muted">Machine Learning Engineer · Dhaka · CSE Batch 36</p>
              </div>
            </div>
            <span className="rounded-full border border-brand/35 bg-brand/10 px-2.5 py-1 text-xs font-semibold text-brand">
              Open to mentor
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-full border border-brand/40 bg-brand/15 px-3 py-1 text-xs font-semibold text-brand">
              Python
            </span>
            <span className="rounded-full border border-border bg-surface-2/80 px-3 py-1 text-xs font-medium text-foreground">
              PyTorch
            </span>
            <span className="rounded-full border border-border bg-surface-2/80 px-3 py-1 text-xs font-medium text-foreground">
              Written help on
            </span>
          </div>
        </div>

        <p className="text-xs text-muted">
          Fictional directory match. Real searches run across verified IIUC CSE profiles only.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-2xl border border-border bg-surface p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-muted">Proposed Dhaka time (BST)</p>
          <span className="text-xs font-medium text-muted">With Farhana Rahman</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="rounded-full border border-brand bg-brand/15 px-3.5 py-1.5 text-xs font-bold text-foreground">
            Thu · 8:00 PM (20 min)
          </span>
          <span className="rounded-full border border-border bg-background px-3.5 py-1.5 text-xs text-muted">
            Fri · 4:30 PM
          </span>
          <span className="rounded-full border border-border bg-background px-3.5 py-1.5 text-xs text-muted">
            Sat · 11:00 AM
          </span>
        </div>
        <p className="mt-3 rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-xs text-muted">
          Topic: “Preparing for my first ML internship interview”
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-warn/35 bg-warn/10 p-4">
        <div className="flex items-center gap-3">
          <Icon name="clock" className="size-5 shrink-0 text-warn" />
          <div>
            <p className="text-sm font-bold text-foreground">Request pending graduate reply</p>
            <p className="text-xs text-muted">Meeting link is shared only if Farhana accepts</p>
          </div>
        </div>
        <span className="rounded-full border border-warn/40 bg-background/70 px-3 py-1 text-xs font-semibold text-warn">
          Pending
        </span>
      </div>

      <p className="text-xs text-muted">
        Fictional request example. Unanswered requests expire automatically after 72 hours.
      </p>
    </div>
  );
}

export function HowItWorksStage() {
  const [active, setActive] = useState(0);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.stepIndex);
            if (!Number.isNaN(idx)) setActive(idx);
          }
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0.1 },
    );

    for (const el of stepRefs.current) {
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [reduced]);

  const currentStep = STEPS[active] ?? STEPS[0];

  return (
    <section
      aria-labelledby="how-heading"
      className="relative border-y border-border bg-surface/55 py-24 sm:py-36"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold tracking-[0.06em] text-brand">How it works</p>
          <h2 id="how-heading" className="mt-3 text-3xl font-extrabold text-foreground sm:text-4xl">
            From verification to a real conversation
          </h2>
          <p className="mt-3 text-base text-muted sm:text-lg">
            One student&apos;s path from joining IIUC Connect to asking a graduate for guidance.
          </p>
        </div>

        {/* Desktop (lg+): interactive 5/7 split in normal motion; 3 balanced 5/7 rows in reduced motion */}
        {reduced ? (
          <ol className="mt-10 flex flex-col gap-6 lg:mt-12 lg:gap-8">
            {STEPS.map((step, i) => {
              const isCurrent = active === i;
              return (
                <li
                  key={step.number}
                  data-step-index={i}
                  className="grid items-start gap-4 lg:grid-cols-12 lg:gap-8"
                >
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    aria-pressed={isCurrent}
                    className={cn(
                      "group relative flex w-full gap-4 rounded-2xl border p-4 text-left transition-[border-color,background-color,box-shadow,opacity] duration-300 [transition-timing-function:var(--ease-out)] sm:p-5 lg:col-span-5",
                      isCurrent
                        ? "border-brand/60 bg-background shadow-card"
                        : "border-border bg-surface/60 hover:border-brand/35",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-full border text-xs font-extrabold tabular-nums transition-colors duration-300",
                        isCurrent
                          ? "border-brand bg-brand text-on-brand"
                          : "border-border bg-surface-2 text-muted group-hover:border-brand/50 group-hover:text-foreground",
                      )}
                    >
                      {step.number}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold text-foreground">{step.title}</h3>
                        <span className="rounded-full border border-border bg-surface-2/80 px-2.5 py-0.5 text-xs font-medium text-brand">
                          {step.tag}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
                    </div>
                  </button>

                  <div className="rounded-2xl border border-border bg-background/95 p-5 shadow-card sm:p-6 lg:col-span-7">
                    <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
                      <span className="font-mono text-xs text-muted">{step.domain}</span>
                      <span className="text-xs font-semibold text-brand">Illustrative example</span>
                    </div>
                    <StepPreview index={i} />
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          <div className="mt-10 grid items-start gap-8 lg:mt-12 lg:grid-cols-12 lg:gap-10">
            <ol className="relative flex flex-col gap-4 lg:col-span-5">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-7 bottom-7 left-[2.1rem] hidden w-px bg-border sm:block"
              >
                <div
                  className="w-full bg-brand transition-[height] duration-500 [transition-timing-function:var(--ease-out)]"
                  style={{ height: `${((active + 1) / STEPS.length) * 100}%` }}
                />
              </div>
              {STEPS.map((step, i) => {
                const isCurrent = active === i;
                return (
                  <li
                    key={step.number}
                    ref={(el) => {
                      stepRefs.current[i] = el;
                    }}
                    data-step-index={i}
                    className="flex flex-col gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => setActive(i)}
                      aria-pressed={isCurrent}
                      className={cn(
                        "group relative flex w-full gap-4 rounded-2xl border p-4 text-left transition-[border-color,background-color,box-shadow,opacity] duration-300 [transition-timing-function:var(--ease-out)] sm:p-5",
                        isCurrent
                          ? "border-brand/60 bg-background shadow-card"
                          : "border-border bg-surface/60 opacity-85 hover:border-brand/35 hover:opacity-100",
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-9 shrink-0 items-center justify-center rounded-full border text-xs font-extrabold tabular-nums transition-colors duration-300",
                          isCurrent
                            ? "border-brand bg-brand text-on-brand"
                            : "border-border bg-surface-2 text-muted group-hover:border-brand/50 group-hover:text-foreground",
                        )}
                      >
                        {step.number}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-bold text-foreground">{step.title}</h3>
                          <span className="rounded-full border border-border bg-surface-2/80 px-2.5 py-0.5 text-xs font-medium text-brand">
                            {step.tag}
                          </span>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
                      </div>
                    </button>

                    {/* Phone/tablet: show each step's example directly below it in natural reading order */}
                    <div className="rounded-2xl border border-border bg-background/90 p-4 sm:p-5 lg:hidden">
                      <div className="mb-3 flex items-center justify-between border-b border-border pb-2.5">
                        <span className="font-mono text-xs text-muted">{step.domain}</span>
                        <span className="text-xs font-semibold text-brand">Example</span>
                      </div>
                      <StepPreview index={i} />
                    </div>
                  </li>
                );
              })}
            </ol>

            {/* Desktop interactive preview stage */}
            <div className="hidden lg:sticky lg:top-28 lg:col-span-7 lg:block">
              <div
                data-glow=""
                className="glow-card relative overflow-hidden rounded-3xl border border-border bg-background p-6 shadow-card sm:p-8"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full bg-brand/12 blur-3xl transition-transform duration-700 [transition-timing-function:var(--ease-out)]"
                  style={{ transform: `translate3d(${active * -28}px, ${active * 20}px, 0)` }}
                />
                <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
                  <div className="flex items-center gap-2.5">
                    <span aria-hidden="true" className="size-2 rounded-full bg-brand" />
                    <span className="font-mono text-xs text-muted">{currentStep.domain}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 text-xs font-medium text-muted">
                      Illustrative example
                    </span>
                    <span className="font-mono text-xs font-semibold text-brand tabular-nums">
                      {active + 1} / {STEPS.length}
                    </span>
                  </div>
                </div>

                <div key={active} className="min-h-[17rem] [animation:rise-in_300ms_var(--ease-out)]">
                  <StepPreview index={active} />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
