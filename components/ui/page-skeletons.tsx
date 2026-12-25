import { Skeleton } from "./feedback";
import { Page, type PageWidth } from "./page";

/** Matches Option B framed `PageHeader` card so headers never jump on resolve. */
export function HeaderCardSkeleton({ withAction = false }: { withAction?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col gap-4 rounded-2xl border border-border bg-surface/85 px-5 py-4 shadow-card sm:px-7 sm:py-5 md:flex-row md:items-center md:justify-between md:gap-8"
    >
      <div className="flex min-w-0 max-w-2xl flex-1 flex-col gap-2.5">
        <Skeleton className="h-8 w-44 rounded-lg sm:h-9 sm:w-56" />
        <Skeleton className="h-4 w-full max-w-md rounded-md" />
      </div>
      {withAction ? <Skeleton className="h-11 w-36 shrink-0 rounded-full" /> : <Skeleton className="h-9 w-28 shrink-0 rounded-xl max-sm:hidden" />}
    </div>
  );
}

/** Matches `FormSection`-based `.form-card` pages (Post job, Create event, Ask, Verify, Admin forms). */
export function FormPageSkeleton({ width = "form", sections = 2 }: { width?: PageWidth; sections?: number }) {
  return (
    <Page width={width}>
      <HeaderCardSkeleton />
      <div aria-hidden="true" className="form-card overflow-hidden">
        {Array.from({ length: sections }, (_, i) => (
          <div
            key={i}
            className="grid gap-5 border-t border-border p-5 first:border-t-0 sm:p-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10"
          >
            <div className="flex flex-col gap-2">
              <Skeleton className="h-5 w-28 rounded-md" />
              <Skeleton className="h-3.5 w-40 rounded-md" />
            </div>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Skeleton className="h-4 w-24 rounded-md" />
                <Skeleton className="h-12 w-full rounded-xl" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Skeleton className="h-12 w-full rounded-xl" />
                <Skeleton className="h-12 w-full rounded-xl" />
              </div>
            </div>
          </div>
        ))}
        <div className="flex justify-end gap-3 border-t border-border bg-background px-5 py-4 sm:px-8">
          <Skeleton className="h-11 w-24 rounded-full" />
          <Skeleton className="h-11 w-36 rounded-full" />
        </div>
      </div>
    </Page>
  );
}

/** Matches reading-width feeds & admin queues (Announcements, Notifications, Admin queues/audit). */
export function ReadingFeedSkeleton({
  width = "reading",
  withTabs = false,
  rows = 3,
}: {
  width?: PageWidth;
  withTabs?: boolean;
  rows?: number;
}) {
  return (
    <Page width={width}>
      <HeaderCardSkeleton />
      {withTabs ? <Skeleton className="h-11 w-56 rounded-full" /> : null}
      <div aria-hidden="true" className="flex flex-col gap-4">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 shadow-card">
            <div className="flex items-center justify-between gap-4">
              <Skeleton className="h-4 w-32 rounded-md" />
              <Skeleton className="h-4 w-20 rounded-md" />
            </div>
            <Skeleton className="h-5 w-3/4 rounded-md" />
            <Skeleton className="h-4 w-full rounded-md" />
          </div>
        ))}
      </div>
    </Page>
  );
}

/** Matches narrow focused tasks (Delete account, Report). */
export function NarrowTaskSkeleton() {
  return (
    <Page width="narrow">
      <HeaderCardSkeleton />
      <div aria-hidden="true" className="flex flex-col gap-3">
        <Skeleton className="h-6 w-36 rounded-md" />
        <Skeleton className="h-4 w-full rounded-md" />
        <Skeleton className="h-4 w-5/6 rounded-md" />
        <Skeleton className="h-4 w-4/6 rounded-md" />
      </div>
      <div aria-hidden="true" className="flex flex-col gap-3 border-t border-border pt-6">
        <Skeleton className="h-4 w-32 rounded-md" />
        <Skeleton className="h-12 w-full rounded-xl" />
        <Skeleton className="mt-1 h-11 w-40 rounded-full" />
      </div>
    </Page>
  );
}

/** Matches `/chat` (header + group switcher + privacy note + bounded message log & composer). */
export function ChatSkeleton() {
  return (
    <Page width="reading">
      <div aria-hidden="true" className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <HeaderCardSkeleton />
        <Skeleton className="h-11 w-60 shrink-0 rounded-full" />
      </div>
      <Skeleton aria-hidden="true" className="-mt-1 h-3.5 w-72 max-w-full rounded-md" />
      <div
        aria-hidden="true"
        className="flex h-[calc(100dvh-20rem)] min-h-[19rem] max-h-[54rem] flex-col overflow-hidden rounded-[24px] border border-border bg-surface shadow-card"
      >
        <div className="flex flex-1 flex-col justify-end gap-4 p-4 sm:p-5">
          <div className="mx-auto">
            <Skeleton className="h-5 w-24 rounded-full" />
          </div>
          <div className="flex items-end gap-2">
            <Skeleton className="size-7 shrink-0 rounded-full" />
            <Skeleton className="h-14 w-64 max-w-[72%] rounded-2xl rounded-es-sm" />
          </div>
          <div className="flex justify-end">
            <Skeleton className="h-12 w-56 max-w-[72%] rounded-2xl rounded-ee-sm" />
          </div>
          <div className="flex items-end gap-2">
            <Skeleton className="size-7 shrink-0 rounded-full" />
            <Skeleton className="h-16 w-72 max-w-[72%] rounded-2xl rounded-es-sm" />
          </div>
        </div>
        <div className="flex items-center gap-2 border-t border-border bg-background/60 p-3 sm:px-4">
          <Skeleton className="h-11 flex-1 rounded-xl" />
          <Skeleton className="h-11 w-24 shrink-0 rounded-full" />
        </div>
      </div>
    </Page>
  );
}
