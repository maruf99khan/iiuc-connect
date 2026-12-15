"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Icon } from "@/components/ui/icons";
import { directoryHref, FILTER_FIELDS, type Filters, type Who } from "@/lib/directory/query";

/**
 * Unified pill search bar with inline Batch and Location selectors (populated from real database
 * values) plus a quick "Open to mentor" toggle and collapsible search guide.
 */
export function SearchForm({
  q,
  who,
  filters,
  batchChoices = [],
  locationChoices = [],
}: {
  q: string;
  who: Who | null;
  filters: Filters;
  batchChoices?: string[];
  locationChoices?: string[];
}) {
  const router = useRouter();
  const [value, setValue] = useState(q);
  const [pending, startTransition] = useTransition();

  const navigate = (next: { q?: string; who?: Who | null; filters?: Filters }) => {
    const nextQ = next.q ?? value;
    const nextWho = next.who === undefined ? who : next.who;
    const nextFilters = next.filters ?? filters;
    startTransition(() => router.push(directoryHref({ q: nextQ, who: nextWho, filters: nextFilters })));
  };

  const currentBatch =
    batchChoices.find((b) => b.toLowerCase() === filters.batch.toLowerCase()) ?? filters.batch;
  const resolvedBatches =
    filters.batch && !batchChoices.some((b) => b.toLowerCase() === filters.batch.toLowerCase())
      ? [filters.batch, ...batchChoices]
      : batchChoices;

  const currentLocation =
    locationChoices.find((l) => l.toLowerCase() === filters.location.toLowerCase()) ?? filters.location;
  const resolvedLocations =
    filters.location && !locationChoices.some((l) => l.toLowerCase() === filters.location.toLowerCase())
      ? [filters.location, ...locationChoices]
      : locationChoices;

  return (
    <div className="flex flex-col gap-3">
      <form
        action="/directory"
        method="get"
        role="search"
        className="flex flex-col gap-2 rounded-2xl border border-border bg-surface p-2 shadow-card transition-colors focus-within:border-brand/70 md:flex-row md:items-center md:rounded-full md:pl-5 md:pr-2"
        onSubmit={(event) => {
          event.preventDefault();
          navigate({ q: value });
        }}
      >
        {who ? <input type="hidden" name="who" value={who} /> : null}
        {FILTER_FIELDS.filter((f) => f !== "batch" && f !== "location").map((field) =>
          filters[field] ? <input key={field} type="hidden" name={field} value={filters[field]} /> : null,
        )}
        {filters.mentoring ? <input type="hidden" name="mentoring" value="1" /> : null}

        <div className="flex min-w-0 flex-1 items-center gap-3 px-2 md:px-0">
          <Icon name="search" className="size-4 shrink-0 text-accent" />
          <label htmlFor="directory-q" className="sr-only">
            Search members
          </label>
          <input
            id="directory-q"
            name="q"
            type="search"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            maxLength={200}
            autoComplete="off"
            placeholder="Search members by name, skill, company or batch"
            className="min-h-11 w-full min-w-0 bg-transparent text-sm text-foreground placeholder:text-muted/80"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 md:shrink-0">
          {resolvedBatches.length > 0 ? (
            <>
              <label htmlFor="directory-batch" className="sr-only">
                Filter by batch
              </label>
              <select
                id="directory-batch"
                name="batch"
                value={currentBatch}
                onChange={(event) => navigate({ filters: { ...filters, batch: event.target.value } })}
                className="h-11 cursor-pointer rounded-full border border-border bg-surface-2 px-3.5 py-0 text-xs font-semibold text-foreground transition-colors hover:border-brand/60 focus:border-brand"
              >
                <option value="">All Batches</option>
                {resolvedBatches.map((batch) => (
                  <option key={batch} value={batch}>
                    Batch {batch}
                  </option>
                ))}
              </select>
            </>
          ) : null}

          {resolvedLocations.length > 0 ? (
            <>
              <label htmlFor="directory-location" className="sr-only">
                Filter by location
              </label>
              <select
                id="directory-location"
                name="location"
                value={currentLocation}
                onChange={(event) => navigate({ filters: { ...filters, location: event.target.value } })}
                className="h-11 max-w-[11rem] cursor-pointer rounded-full border border-border bg-surface-2 px-3.5 py-0 text-xs font-semibold text-foreground transition-colors hover:border-brand/60 focus:border-brand"
              >
                <option value="">All Locations</option>
                {resolvedLocations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </>
          ) : null}

          <button type="submit" className="button button-primary min-h-11" aria-busy={pending}>
            {pending ? "Searching…" : "Search"}
          </button>
        </div>
      </form>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => navigate({ filters: { ...filters, mentoring: !filters.mentoring } })}
          aria-pressed={filters.mentoring}
          className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors ${
            filters.mentoring
              ? "border-accent bg-accent text-on-brand"
              : "border-white/20 bg-surface text-foreground hover:bg-white/10"
          }`}
        >
          <Icon name="calendar" className="size-4" />
          Open to mentor
        </button>

        <details className="group">
          <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-full border border-white/15 px-4 text-sm font-semibold text-muted transition-colors marker:hidden hover:text-foreground [&::-webkit-details-marker]:hidden">
            <Icon name="info" className="size-4" />
            How search works
          </summary>
          <p className="mt-2 max-w-2xl rounded-xl border border-border bg-surface p-4 text-sm text-muted">
            Search ranks verified members by name, role, skills, company and bio, tolerates small spelling mistakes, and matches related terms. Only verified members who have not set their profile to Only me appear here.
          </p>
        </details>
      </div>
    </div>
  );
}
