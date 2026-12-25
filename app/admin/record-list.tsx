import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import type { Line } from "@/lib/admin/trail";
import { formatMoment } from "@/lib/ui/format";

/** Structured, scannable audit log rows. `level` keeps the heading order of the page they sit on. */
export function RecordList({ lines, level }: { lines: Line[]; level: "h2" | "h3" }) {
  const Heading = level;
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
      {lines.map((line) => (
        <li
          key={line.id}
          className="grid gap-3 p-4 transition-colors hover:bg-white/[0.02] sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start sm:gap-x-6 sm:p-5"
        >
          <div className="flex min-w-0 flex-col gap-2">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <Heading className="text-base font-bold break-words text-foreground">{line.title}</Heading>
              <time dateTime={line.at} className="shrink-0 text-xs font-medium text-muted tabular-nums">
                {formatMoment(line.at)}
              </time>
            </div>
            {line.details.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {line.details.map((detail) => (
                  <Badge key={detail} tone="neutral">
                    {detail}
                  </Badge>
                ))}
              </div>
            ) : null}
            {line.note ? (
              <p className="rounded-xl bg-background/60 px-3 py-2 text-sm break-words whitespace-pre-line text-foreground/90">
                {line.note}
              </p>
            ) : null}
          </div>

          {line.memberId || line.eventId ? (
            <div className="flex shrink-0 items-center sm:justify-end">
              <Link
                href={line.memberId ? `/members/${line.memberId}` : `/events/${line.eventId}`}
                aria-label={`Open the ${line.memberId ? "member" : "event"}: ${line.title}, ${formatMoment(line.at)}`}
                className="inline-flex min-h-11 items-center rounded-full border border-border bg-surface-2 px-4 text-sm font-semibold text-foreground no-underline transition-colors hover:border-brand/50 hover:bg-white/10"
              >
                Open the {line.memberId ? "member" : "event"}
              </Link>
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
