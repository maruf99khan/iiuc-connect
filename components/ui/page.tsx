import type { ReactNode } from "react";

import { cn } from "@/lib/ui/cn";

/**
 * The widths a signed-in page may have. `wide` is the whole frame (lists, records with a side
 * panel, dashboards), `form` a form with its titles beside the fields, `reading` a feed or a
 * queue read top to bottom, `narrow` one short task.
 */
const WIDTH = {
  wide: "max-w-none",
  form: "max-w-4xl",
  reading: "max-w-3xl",
  narrow: "max-w-2xl",
} as const;

export type PageWidth = keyof typeof WIDTH;

/** The column a page sits in. Use it for the page's skeleton too, so nothing jumps when data lands. */
export function Page({ width, className, children }: { width: PageWidth; className?: string; children: ReactNode }) {
  return <div className={cn("mx-auto flex w-full min-w-0 flex-col gap-6 sm:gap-8", WIDTH[width], className)}>{children}</div>;
}
