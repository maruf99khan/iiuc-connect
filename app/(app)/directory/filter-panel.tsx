"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";

import { SlidersHorizontal, X } from "lucide-react";
import {
  NO_FILTERS,
  dbFilters,
  directoryHref,
  FILTER_FIELDS,
  FILTER_LABELS,
  type FilterField,
  type Filters,
  type Who,
} from "@/lib/directory/query";

export function FilterPanel({
  available,
  q,
  who,
  filters,
  choices,
}: {
  available: boolean;
  q: string;
  who: Who | null;
  filters: Filters;
  choices: Record<FilterField, string[]>;
}) {
  const router = useRouter();
  const [value, setValue] = useState(filters);
  const [pending, startTransition] = useTransition();
  const [type, setType] = useState(who);
  const sheet = useRef<HTMLDialogElement>(null);
  const count = Object.keys(dbFilters(filters) ?? {}).length + Number(!!who);
  // Reset drafts on URL changes without remounting the focused radio or checkbox.
  const applied = directoryHref({ q, who, filters });
  const [source, setSource] = useState(applied);
  if (source !== applied) {
    setSource(applied);
    setValue(filters);
    setType(who);
  }

  function apply(next = value, nextType = type) {
    sheet.current?.close();
    startTransition(() => router.push(directoryHref({ q, who: nextType, filters: next }), { scroll: false }));
  }

  const form = (
    <form action="/directory" method="get" aria-label="Filters" className="network-filters"
      onSubmit={(event) => { event.preventDefault(); apply(); }}>
      <div className="flex flex-wrap items-center justify-between gap-1">
        <h2 className="flex items-center gap-2 text-lg font-bold"><SlidersHorizontal size={18} /> Filters</h2>
        <button type="button" className="min-h-11 cursor-pointer font-semibold text-muted hover:text-brand"
          onClick={() => { setType(null); setValue(NO_FILTERS); apply(NO_FILTERS, null); }}>
          Reset
        </button>
      </div>
      {q && <input type="hidden" name="q" value={q} />}
      <fieldset>
        <legend>Member type</legend>
        {([["Everyone", null], ["Graduates", "alumni"], ["Students", "student"]] as const).map(([label, key]) => (
          <label key={label}>
            <input type="radio" name="who" value={key ?? ""} checked={type === key}
              onChange={() => { setType(key); if (!sheet.current?.open) apply(value, key); }} />
            {label}
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Availability</legend>
        <label>
          <input type="checkbox" name="mentoring" value="1" checked={value.mentoring}
            onChange={(event) => {
              const next = { ...value, mentoring: event.target.checked };
              setValue(next);
              if (!sheet.current?.open) apply(next);
            }} />
          Open to mentor
        </label>
      </fieldset>
      {available ? (
        <div className="grid gap-4">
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
      ) : <p className="text-muted">More filters are unavailable right now. Search still works.</p>}
      <button type="submit" className="button button-primary" aria-busy={pending} disabled={pending}>
        {pending ? "Applying…" : "Apply filters"}
      </button>
    </form>
  );

  return (
    <>
      <aside className="network-rail">{form}</aside>
      <button type="button" aria-haspopup="dialog" className="network-trigger button button-quiet"
        onClick={() => sheet.current?.showModal()}>
        <SlidersHorizontal size={16} /> Filters {count || ""}
      </button>
      <dialog className="network-sheet" ref={sheet} aria-label="Member filters"
        onClose={() => { setType(who); setValue(filters); }}>
        <button className="display-control float-right ml-3" aria-label="Close filters" onClick={() => sheet.current?.close()}>
          <X size={18} />
        </button>
        {form}
      </dialog>
    </>
  );
}
