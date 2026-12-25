import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { CountUp } from "@/components/motion/primitives";
import { Alert, Skeleton } from "@/components/ui/feedback";
import { Icon, type IconName } from "@/components/ui/icons";
import { Page } from "@/components/ui/page";
import { PageHeader } from "@/components/ui/page-header";
import { HeaderCardSkeleton } from "@/components/ui/page-skeletons";
import { getCurrentAdmin } from "@/lib/auth/admin";
import { getCurrentUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

import { loadRecord } from "./record";
import { RecordList } from "./record-list";

export const metadata: Metadata = { title: "Admin Console" };

const LATEST = 6;

function AdminOverviewSkeleton() {
  return (
    <Page width="wide">
      <HeaderCardSkeleton withAction />
      <div aria-hidden="true" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-32 rounded-2xl" />
        ))}
      </div>
      <div aria-hidden="true" className="grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <Skeleton className="h-80 rounded-2xl" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    </Page>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminOverviewSkeleton />}>
      <Overview />
    </Suspense>
  );
}

async function Overview() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in?next=/admin");

  const admin = await getCurrentAdmin();
  if (!admin) redirect("/dashboard");

  const supabase = await createClient();
  const [claims, events, reports, suspended, verifiedMembers, latest] = await Promise.all([
    supabase.from("verification_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase
      .from("events")
      .select("id", { count: "exact", head: true })
      .eq("status", "waiting")
      .gt("starts_at", new Date().toISOString()),
    supabase.from("reports").select("id", { count: "exact", head: true }).is("closed_at", null),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("verification_status", "suspended"),
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .in("verification_status", ["verified_student", "verified_alumni", "trusted_member"]),
    loadRecord(supabase, "decisions", LATEST),
  ]);

  const number = ({ count, error, status }: { count: number | null; error: object | null; status: number }) => {
    if (error) console.error("admin overview count failed with status", status);
    return error ? null : count;
  };

  const claimsCount = number(claims);
  const eventsCount = number(events);
  const reportsCount = number(reports);
  const suspendedCount = number(suspended);
  const verifiedCount = number(verifiedMembers);

  return (
    <Page width="wide">
      <PageHeader
        motif="check"
        title="Operations Console"
        description="Live queues, member verification status, and append-only audit decisions."
        actions={
          <Link
            href="/admin/verifications"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-brand/40 bg-brand/15 px-4 text-sm font-semibold text-foreground no-underline transition-colors hover:bg-brand/25"
          >
            <Icon name="check" className="size-4 text-brand" />
            <span>Review verifications</span>
          </Link>
        }
      />

      {/* 4-Tile Dense KPI Strip */}
      <section aria-labelledby="kpi-heading">
        <h2 id="kpi-heading" className="sr-only">
          Platform KPIs
        </h2>
        <ul className="cascade grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiTile
            href="/admin/verifications"
            label="Pending Verifications"
            count={claimsCount}
            dotClass={claimsCount && claimsCount > 0 ? "bg-warn" : "bg-brand"}
            hint="Awaiting ID check"
          />
          <KpiTile
            href="/admin/events"
            label="Events to Approve"
            count={eventsCount}
            dotClass={eventsCount && eventsCount > 0 ? "bg-warn" : "bg-brand"}
            hint="Upcoming submissions"
          />
          <KpiTile
            href="/admin/reports"
            label="Open Reports"
            count={reportsCount}
            dotClass={reportsCount && reportsCount > 0 ? "bg-danger" : "bg-brand"}
            hint="Moderation queue"
          />
          <KpiTile
            href="/admin/directory"
            label="Verified Members"
            count={verifiedCount}
            dotClass="bg-brand"
            hint="Active in directory"
          />
        </ul>
      </section>

      {/* Priority Queue + Quick Operations */}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <section
          aria-labelledby="latest-heading"
          className="flex flex-col gap-4 rounded-2xl border border-border bg-surface/90 p-5 shadow-card sm:p-6"
        >
          <div className="flex items-center justify-between gap-2 border-b border-border/70 pb-3">
            <div>
              <h2 id="latest-heading" className="text-base font-bold text-foreground">
                Latest Verification Decisions
              </h2>
              <p className="text-xs text-muted">Recent immutable entries from the audit log</p>
            </div>
            <Link href="/admin/audit" className="text-xs font-semibold text-brand no-underline hover:underline">
              Full audit trail →
            </Link>
          </div>
          {latest === null ? (
            <Alert tone="danger">We could not load the decisions. Refresh the page to try again.</Alert>
          ) : latest.lines.length === 0 ? (
            <p className="py-4 text-sm text-muted">No claim has been decided yet.</p>
          ) : (
            <RecordList lines={latest.lines} level="h3" />
          )}
        </section>

        <section
          aria-labelledby="queues-heading"
          className="flex flex-col gap-4 rounded-2xl border border-border bg-surface/90 p-5 shadow-card sm:p-6"
        >
          <div className="border-b border-border/70 pb-3">
            <h2 id="queues-heading" className="text-base font-bold text-foreground">
              Operations &amp; Directory
            </h2>
            <p className="text-xs text-muted">Direct access to admin tools</p>
          </div>
          <ul className="cascade flex flex-col gap-2.5">
            <QueueRow
              href="/admin/verifications"
              icon="check"
              title="Verification Queue"
              detail="Compare student IDs and approve or reject claims"
              count={claimsCount}
            />
            <QueueRow
              href="/admin/directory"
              icon="users"
              title="Official Student Directory"
              detail="Upload or manage CSE batch and section CSV records"
            />
            <QueueRow
              href="/admin/events"
              icon="calendar"
              title="Event Approvals"
              detail="Review member-submitted workshops and gatherings"
              count={eventsCount}
            />
            <QueueRow
              href="/admin/reports"
              icon="alert"
              title="Safety Reports"
              detail="Resolve flagged messages, profiles, jobs, or events"
              count={reportsCount}
            />
            <QueueRow
              href="/admin/suspended"
              icon="x"
              title="Suspended Accounts"
              detail="Review or lift active member suspensions"
              count={suspendedCount}
            />
          </ul>
        </section>
      </div>
    </Page>
  );
}

function KpiTile({
  href,
  label,
  count,
  dotClass,
  hint,
}: {
  href: string;
  label: string;
  count: number | null;
  dotClass: string;
  hint: string;
}) {
  const countLabel = count === null ? "Unavailable" : String(count);
  return (
    <li
      data-glow=""
      className="glow-card group relative flex flex-col justify-between gap-2 rounded-2xl border border-border bg-surface/90 p-5 shadow-card transition-[translate,background-color,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-brand/50 hover:bg-surface-2 hover:shadow-lift focus-within:-translate-y-0.5 focus-within:border-brand/50 focus-within:bg-surface-2 focus-within:ring-2 focus-within:ring-brand/50"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-muted">{label}</span>
        <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${count === null ? "bg-muted" : dotClass}`} />
      </div>
      {count === null ? (
        <p className="text-sm font-semibold text-danger">Unavailable</p>
      ) : (
        <p className="font-mono text-3xl font-extrabold text-foreground tabular-nums">
          <CountUp value={count} />
        </p>
      )}
      <Link
        href={href}
        aria-label={`${label}: ${countLabel}. ${hint}`}
        className="inline-flex items-center gap-1 text-xs font-medium text-brand no-underline outline-none after:absolute after:inset-0 after:rounded-2xl"
      >
        <span>{hint}</span>
        <span
          aria-hidden="true"
          className="inline-block transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-focus-within:translate-x-0.5"
        >
          →
        </span>
      </Link>
    </li>
  );
}

function QueueRow({
  href,
  icon,
  title,
  detail,
  count,
}: {
  href: string;
  icon: IconName;
  title: string;
  detail: string;
  count?: number | null;
}) {
  return (
    <li className="group relative flex items-center gap-3 rounded-xl border border-border/75 bg-background/60 px-3.5 py-2.5 transition-colors hover:border-brand/45 hover:bg-surface-2 focus-within:border-brand/50 focus-within:bg-surface-2 focus-within:ring-2 focus-within:ring-brand/50">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-brand/15 text-brand">
        <Icon name={icon} className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <Link
          href={href}
          className="text-sm font-semibold text-foreground no-underline outline-none after:absolute after:inset-0 after:rounded-xl"
        >
          {title}
        </Link>
        <p className="truncate text-xs text-muted">{detail}</p>
      </div>
      {typeof count === "number" ? (
        <span className="shrink-0 rounded-full border border-border bg-surface px-2.5 py-0.5 font-mono text-xs font-bold text-foreground tabular-nums">
          {count}
        </span>
      ) : count === null ? (
        <span className="shrink-0 rounded-full border border-danger/30 bg-danger/10 px-2 py-0.5 text-xs font-semibold text-danger">
          Unavailable
        </span>
      ) : (
        <span
          aria-hidden="true"
          className="inline-block text-sm text-muted transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:text-brand group-focus-within:translate-x-0.5 group-focus-within:text-brand"
        >
          ›
        </span>
      )}
    </li>
  );
}
