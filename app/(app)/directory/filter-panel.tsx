"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Icon } from "@/components/ui/icons";
import {
  dbFilters,
  directoryHref,
  FILTER_FIELDS,
  FILTER_LABELS,
  type FilterField,
  type Filters,
  type Who,
} from "@/lib/directory/query";

/**
 * The filters under the search box (D-055). A plain GET form whose values live in the address;
 * with script it navigates inside a transition and leaves out what was not chosen. The page body
 * is streamed, so with JavaScript off it is not shown at all (app-wide, not only here).
 */
export function FilterPanel({
  q,
  who,
  filters,
  choices,
}: {
  q: string;
  who: Who | null;
  filters: Filters;
  choices: Record<FilterField, string[]>;
}) {
  const router = useRouter();
  const [value, setValue] = useState(filters);
  const [pending, startTransition] = useTransition();
  const count = Object.keys(dbFilters(filters) ?? {}).length;

  return (
    <details className="group max-w-5xl rounded-2xl border border-border bg-surface shadow-card">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-2 text-sm font-semibold marker:hidden hover:text-brand [&::-webkit-details-marker]:hidden">
        <span className="inline-flex items-center gap-2">
          <span>Filters</span>
          {count > 0 ? (
            <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-on-brand tabular-nums">
              {count}
            </span>
          ) : null}
        </span>
        <Icon name="chevron-down" className="size-4 text-muted transition-transform duration-300 group-open:rotate-180" />
      </summary>
      <form
        action="/directory"
        method="get"
        aria-label="Filters"
        className="faq-answer flex flex-col gap-5 border-t border-border/60 px-4 pt-4 pb-5"
        onSubmit={(event) => {
          event.preventDefault();
          startTransition(() => router.push(directoryHref({ q, who, filters: value })));
        }}
      >
        {q.trim() ? <input type="hidden" name="q" value={q.trim()} /> : null}
        {who ? <input type="hidden" name="who" value={who} /> : null}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FILTER_FIELDS.map((field) => {
            const current = value[field];
            const listed = choices[field].find((c) => c.toLowerCase() === current.toLowerCase());
            // A value typed into the address that nobody has still shows, so it can be undone.
            const options = current && !listed ? [current, ...choices[field]] : choices[field];
            return (
              <label key={field} className="flex min-w-0 flex-col gap-1.5 text-sm font-medium text-foreground">
                <span>{FILTER_LABELS[field]}</span>
                <select
                  name={field}
                  value={listed ?? current}
                  onChange={(event) => setValue({ ...value, [field]: event.target.value })}
                  className="field w-full bg-surface-2"
                >
                  <option value="">Any</option>
                  {options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border/60 pt-4">
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium">
            <input
              type="checkbox"
              name="mentoring"
              value="1"
              checked={value.mentoring}
              onChange={(event) => setValue({ ...value, mentoring: event.target.checked })}
              className="size-5"
            />
            Open to mentor
          </label>
          <div className="flex flex-wrap items-center gap-2">
            {count > 0 ? (
              <button
                type="button"
                onClick={() => {
                  const cleared = { department: "", batch: "", year: "", location: "", industry: "", mentoring: false };
                  setValue(cleared);
                  startTransition(() => router.push(directoryHref({ q, who, filters: cleared })));
                }}
                className="button button-quiet min-h-11"
              >
                Reset
              </button>
            ) : null}
            <button type="submit" className="button button-primary min-h-11" aria-busy={pending}>
              {pending ? "Applying…" : "Apply filters"}
            </button>
          </div>
        </div>
      </form>
    </details>
  );
}
