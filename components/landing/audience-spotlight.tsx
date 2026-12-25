"use client";

import { useState } from "react";

import { Icon } from "@/components/ui/icons";
import { cn } from "@/lib/ui/cn";

type RoleKey = "student" | "graduate";

const ROLES: Record<
  RoleKey,
  {
    label: string;
    title: string;
    lead: string;
    points: readonly string[];
    previewTitle: string;
    previewBadge: string;
    previewRows: readonly { title: string; meta: string; status: string }[];
  }
> = {
  student: {
    label: "For students",
    title: "Ask about your first interview.",
    lead: "Reach verified IIUC CSE graduates by skill or company instead of sending cold messages to strangers.",
    points: [
      "Search verified graduates by skill, role, or company",
      "Send a focused written question or request a 15–30 minute mentoring slot",
      "Apply to alumni-posted openings with an optional PDF CV",
      "Join your verified batch and section group chats",
    ],
    previewTitle: "Student Home · Example",
    previewBadge: "CSE Batch 44",
    previewRows: [
      { title: "Request to Farhana Rahman", meta: "Thu 8:00 PM · ML interview prep", status: "Pending" },
      { title: "Written answer from Rahim Chowdhury", meta: "Backend portfolio feedback", status: "Answered" },
      { title: "Junior Backend Engineer · Orbit Labs", meta: "Closes 18 Jan · Dhaka", status: "Open" },
    ],
  },
  graduate: {
    label: "For graduates",
    title: "Offer one time that works for you.",
    lead: "Support IIUC CSE students on your own schedule with strict weekly limits and full privacy control.",
    points: [
      "Choose who can find your profile: verified IIUC members or only you",
      "Publish weekly mentoring windows or cap written questions per month",
      "Post jobs and review verified applicants with optional CVs",
      "Verify once with a certificate or transcript — no university email required",
    ],
    previewTitle: "Graduate Home · Example",
    previewBadge: "CSE Alumni",
    previewRows: [
      { title: "1 pending mentoring request", meta: "Nabil Hasan · Thu 8:00 PM (20 min)", status: "Review" },
      { title: "Weekly availability cap", meta: "1 of 2 weekly slots requested", status: "Active" },
      { title: "Junior Backend Engineer", meta: "Verified applicants waiting", status: "Manage" },
    ],
  },
};

export function AudienceSpotlight() {
  const [role, setRole] = useState<RoleKey>("student");
  const data = ROLES[role];

  return (
    <section
      aria-labelledby="who-heading"
      className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-32"
    >
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold tracking-[0.06em] text-brand">Built for both sides</p>
          <h2 id="who-heading" className="mt-2 max-w-2xl text-3xl font-extrabold text-foreground sm:text-4xl">
            Students and graduates, on clear terms
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Member perspective"
          className="relative inline-grid grid-cols-2 self-start rounded-full border border-border bg-surface p-1"
        >
          <span
            aria-hidden="true"
            style={{ transform: `translate3d(${role === "graduate" ? "100%" : "0%"}, 0, 0)` }}
            className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/2)] rounded-full bg-brand transition-transform duration-300 [transition-timing-function:var(--ease-out)]"
          />
          {(["student", "graduate"] as const).map((key) => {
            const active = role === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setRole(key)}
                className={cn(
                  "relative z-10 min-h-11 cursor-pointer rounded-full px-5 text-sm font-semibold transition-colors duration-200",
                  active ? "text-on-brand" : "text-muted hover:text-foreground",
                )}
              >
                {ROLES[key].label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        data-glow=""
        className="glow-card relative mt-8 overflow-hidden rounded-3xl border border-border bg-surface/75 p-6 shadow-card sm:p-10"
      >
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute -top-24 size-72 rounded-full bg-brand/12 blur-3xl transition-all duration-700 [transition-timing-function:var(--ease-out)]",
            role === "student" ? "-left-16" : "right-0",
          )}
        />
        <div
          key={role}
          className="relative z-10 grid items-center gap-8 [animation:rise-in_380ms_var(--ease-out)] lg:grid-cols-12 lg:gap-12"
        >
          <div className="min-w-0 lg:col-span-6">
            <h3 className="text-2xl font-extrabold text-foreground sm:text-3xl">{data.title}</h3>
            <p className="mt-3 text-base leading-relaxed text-muted sm:text-lg">{data.lead}</p>
            <ul className="mt-6 flex flex-col gap-3">
              {data.points.map((point) => (
                <li key={point} className="flex items-start gap-3 text-base text-foreground">
                  <Icon name="check" className="mt-1 size-4 shrink-0 text-brand" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0 rounded-2xl border border-border bg-background p-5 sm:p-6 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3.5">
              <p className="text-sm font-bold text-foreground">{data.previewTitle}</p>
              <span className="rounded-full border border-brand/30 bg-brand/10 px-2.5 py-0.5 text-xs font-semibold text-brand">
                {data.previewBadge}
              </span>
            </div>
            <div className="mt-4 flex flex-col gap-2.5">
              {data.previewRows.map((row, i) => (
                <div
                  key={row.title}
                  style={{ animationDelay: `${i * 75}ms` }}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface/80 px-4 py-3 [animation:rise-in_380ms_var(--ease-out)_backwards]"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-foreground">{row.title}</p>
                    <p className="text-xs text-muted">{row.meta}</p>
                  </div>
                  <span className="shrink-0 rounded-full border border-border bg-background px-2.5 py-1 text-xs font-semibold text-brand">
                    {row.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
