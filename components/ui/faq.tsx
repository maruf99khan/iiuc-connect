import type { ReactNode } from "react";

import { Icon } from "./icons";

export type FaqItem = { q: string; a: ReactNode };

/**
 * Questions and answers as native <details>: keyboard and screen-reader support come free, nothing
 * needs script, and each answer is in the page for search engines and for people who print it.
 */
export function FaqList({ items }: { items: readonly FaqItem[] }) {
  return (
    <div className="flex flex-col gap-3">
      {items.map(({ q, a }) => (
        <details
          key={q}
          data-glow=""
          className="group glow-card rounded-2xl border border-border bg-surface/80 transition-[border-color,background-color,box-shadow] duration-300 [transition-timing-function:var(--ease-out)] hover:border-brand/45 open:border-brand/55 open:bg-surface open:shadow-card"
        >
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-3.5 font-bold text-foreground marker:hidden [&::-webkit-details-marker]:hidden">
            <span>{q}</span>
            <Icon
              name="chevron-down"
              className="size-5 shrink-0 text-muted transition-transform duration-300 [transition-timing-function:var(--ease-out)] group-open:rotate-180 group-open:text-brand"
            />
          </summary>
          <div className="faq-answer flex max-w-prose flex-col gap-3 px-5 pb-5 leading-7 text-muted">{a}</div>
        </details>
      ))}
    </div>
  );
}
