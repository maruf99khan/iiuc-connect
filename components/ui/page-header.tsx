import type { ReactNode } from "react";

import { cn } from "@/lib/ui/cn";

import { Motif, type MotifName } from "./motif";
import { RisingWords } from "./rising";

/**
 * Unified editorial page header (Option B):
 * - Default (framed): compact tonal card with left Title + optional info trigger + left-aligned
 *   description directly below, and right crisp animated Motif + primary action(s).
 * - `bare`: unframed variant for headers already sitting inside a card (Dashboard welcome) or
 *   beside a portrait (Profile).
 */
export function PageHeader({
  title,
  description,
  actions,
  info,
  motif,
  bare = false,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  info?: ReactNode;
  motif?: MotifName;
  bare?: boolean;
}) {
  return (
    <header
      className={cn(
        "studio-title relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-8",
        bare
          ? "border-b border-border/65 pb-4"
          : "studio-header-card rounded-2xl border border-border bg-surface/85 px-5 py-4 shadow-card sm:px-7 sm:py-5",
      )}
    >
      <div className="flex min-w-0 max-w-2xl flex-1 flex-col gap-1.5">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
          <h1 className="text-[length:min(1.65rem,7.8vw)] leading-[1.12] font-extrabold text-ink sm:text-[2rem]">
            <RisingWords text={title} />
          </h1>
          {info ? <div className="flex items-center max-md:has-[details[open]]:w-full">{info}</div> : null}
        </div>
        {description ? (
          <p className="max-w-xl text-sm leading-relaxed text-muted sm:text-[0.95rem]">
            {description}
          </p>
        ) : null}
        {bare && actions ? (
          <div className="mt-2 flex min-w-0 flex-wrap items-center gap-2.5 max-md:has-[details[open]]:w-full">
            {actions}
          </div>
        ) : null}
      </div>

      {motif || (!bare && actions) ? (
        <div className="flex shrink-0 flex-wrap items-center gap-3 md:flex-col md:items-end md:justify-center md:gap-3">
          {motif ? (
            <div className="flex shrink-0 items-center justify-end max-sm:hidden">
              <Motif name={motif} className="origin-right scale-[0.88]" />
            </div>
          ) : null}
          {!bare && actions ? (
            <div className="flex min-w-0 flex-wrap items-center gap-2.5 max-md:has-[details[open]]:w-full">
              {actions}
            </div>
          ) : null}
        </div>
      ) : null}
    </header>
  );
}
