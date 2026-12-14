import type { ReactNode } from "react";

import { cn } from "@/lib/ui/cn";

import { Motif, type MotifName } from "./motif";
import { RisingWords } from "./rising";

/** Where each page's drawing sits against its title, so pages do not share one layout either. */
const PLACE: Partial<Record<MotifName, "beside" | "before" | "behind">> = {
  arc: "behind",
  network: "beside",
  check: "beside",
  ripple: "before",
  ring: "before",
};

/** The one h1 of a page, with an optional description, drawing and main actions. */
export function PageHeader({
  title,
  description,
  actions,
  motif,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  motif?: MotifName;
}) {
  const place = motif ? (PLACE[motif] ?? "below") : undefined;
  const heading = (
    <h1 className="text-[length:min(1.875rem,9vw)] leading-[1.1] font-extrabold break-words text-ink sm:text-4xl">
      <RisingWords text={title} />
    </h1>
  );

  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className={cn("min-w-0", place === "behind" && "relative isolate")}>
        {motif && place === "behind" ? (
          <Motif name={motif} className="pointer-events-none absolute -top-9 left-0 -z-10 opacity-60 max-sm:hidden" />
        ) : null}
        {motif && (place === "beside" || place === "before") ? (
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {place === "before" ? <Motif name={motif} className="max-sm:hidden" /> : null}
            {heading}
            {place === "beside" ? <Motif name={motif} className="max-sm:hidden" /> : null}
          </div>
        ) : (
          heading
        )}
        {motif && place === "below" ? <Motif name={motif} className="mt-3 max-sm:hidden" /> : null}
        {description ? <p className="mt-2 max-w-prose text-muted sm:text-lg">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-3">{actions}</div> : null}
    </header>
  );
}
