import type { ReactNode } from "react";

/**
 * Results with an always-visible panel beside them (your applications, manage this job). From lg
 * the panel is a sticky column on the right; below that it stacks under the results, or above them
 * with `panelFirst`, for a panel that holds the page's main action. Nothing is hidden behind a
 * disclosure, so a control inside it is always reachable.
 */
export function SidePanelLayout({
  panel,
  panelLabel,
  panelFirst = false,
  children,
}: {
  panel: ReactNode;
  panelLabel: string;
  panelFirst?: boolean;
  children: ReactNode;
}) {
  // Written in the order a phone and a screen reader meet them; from lg the grid puts the panel right.
  const side = (
    <aside
      aria-label={panelLabel}
      className="lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1 lg:self-start"
    >
      <div className="flex flex-col gap-6 rounded-2xl rounded-tr-[2.75rem] border border-border bg-surface p-5 shadow-card sm:p-6">
        {panel}
      </div>
    </aside>
  );
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-10">
      {panelFirst ? side : null}
      <div className="flex min-w-0 flex-col gap-8 lg:col-start-1 lg:row-start-1">{children}</div>
      {panelFirst ? null : side}
    </div>
  );
}
