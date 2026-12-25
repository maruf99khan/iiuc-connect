"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { ArrowRight, Search } from "lucide-react";
import { directoryHref, FILTER_FIELDS, type Filters, type Who } from "@/lib/directory/query";

export function SearchForm({
  q,
  who,
  filters,
}: {
  q: string;
  who: Who | null;
  filters: Filters;
}) {
  const router = useRouter();
  const [value, setValue] = useState(q);
  const [pending, startTransition] = useTransition();

  return (
      <form
        action="/directory"
        method="get"
        role="search"
        className="network-search"
        onSubmit={(event) => {
          event.preventDefault();
          startTransition(() => router.push(directoryHref({ q: value, who, filters })));
        }}
      >
        {who ? <input type="hidden" name="who" value={who} /> : null}
        {FILTER_FIELDS.map((field) =>
          filters[field] ? <input key={field} type="hidden" name={field} value={filters[field]} /> : null,
        )}
        {filters.mentoring ? <input type="hidden" name="mentoring" value="1" /> : null}

        <div className="relative flex min-w-0 flex-1 items-center gap-3 px-2 md:px-0">
          <Search size={20} className="shrink-0 max-sm:hidden" />
          <label htmlFor="directory-q" className="sr-only">
            Search members by name, skill, company or batch
          </label>
          <input
            id="directory-q"
            name="q"
            type="search"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            maxLength={200}
            autoComplete="off"
            placeholder="Search people or skills"
            className="min-h-11 w-full min-w-0 bg-transparent text-base placeholder:text-[#51685e]"
          />
          <span aria-hidden="true" className="network-short-prompt">Search</span>
        </div>

        <button type="submit" aria-busy={pending} disabled={pending}>
          <span className="max-sm:sr-only">{pending ? "Searching…" : "Search"}</span>
          <ArrowRight size={18} />
        </button>
      </form>
  );
}
