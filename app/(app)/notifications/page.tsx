import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { MovingList } from "@/components/motion/flow";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { Alert, EmptyState, Skeleton } from "@/components/ui/feedback";
import { Icon, type IconName } from "@/components/ui/icons";
import { Segmented } from "@/components/ui/nav";
import { Page } from "@/components/ui/page";
import { PageHeader } from "@/components/ui/page-header";
import { getCurrentUser } from "@/lib/auth/session";
import { formatDhaka } from "@/lib/mentorship/time";
import { notificationText } from "@/lib/notifications/text";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/ui/cn";

import { deleteNotification, markAllRead, openNotification } from "./actions";
import { AlertsSwitch } from "./alerts-switch";

export const metadata: Metadata = { title: "Notifications" };

// Fixed messages looked up by code, so nothing from the URL is shown as text.
const NOTICES = {
  allread: "Everything is marked as read.",
  deleted: "Notification deleted.",
} as const;

const DESCRIPTION = "What changed on your verification, mentoring, written help, jobs, events and chats. All times are Bangladesh time.";

export default function NotificationsPage({ searchParams }: PageProps<"/notifications">) {
  return (
    <Suspense fallback={<NotificationsSkeleton />}>
      <Notifications searchParams={searchParams} />
    </Suspense>
  );
}

function NotificationsSkeleton() {
  return (
    <Page width="reading">
      <PageHeader motif="ripple" title="Notifications" description={DESCRIPTION} />
      {Array.from({ length: 4 }, (_, i) => (
        <Skeleton key={i} className="h-24 rounded-2xl" />
      ))}
    </Page>
  );
}

function categoryOf(kind: string): { icon: IconName; label: string } {
  if (kind.startsWith("application") || kind.startsWith("job_")) return { icon: "briefcase", label: "Jobs" };
  if (kind.startsWith("verification")) return { icon: "shield-check", label: "Verification" };
  if (kind.startsWith("help_")) return { icon: "chat", label: "Written help" };
  if (kind.startsWith("report_") || kind.startsWith("account_")) return { icon: "alert", label: "Safety" };
  if (kind.startsWith("event_")) return { icon: "calendar", label: "Events" };
  return { icon: "clock", label: "Mentoring" };
}

async function Notifications({
  searchParams,
}: Pick<PageProps<"/notifications">, "searchParams">) {
  const [params, user] = await Promise.all([searchParams, getCurrentUser()]);
  if (!user) redirect("/sign-in?next=/notifications");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("notifications")
    .select("id, kind, read_at, created_at")
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) console.error("notifications page failed:", error.code);

  const rows = data ?? [];
  const unread = rows.filter((n) => n.read_at === null).length;
  const unreadOnly = params.show === "unread";
  const shown = unreadOnly ? rows.filter((n) => n.read_at === null) : rows;
  const noticeKey = (Object.keys(NOTICES) as (keyof typeof NOTICES)[]).find(
    (key) => params[key] !== undefined,
  );

  return (
    <Page width="reading">
      <PageHeader motif="ripple"
        title="Notifications"
        description={DESCRIPTION}
        actions={
          unread > 0 ? (
            <form action={markAllRead}>
              <button type="submit" className="button button-quiet">
                <Icon name="check" />
                Mark all as read
              </button>
            </form>
          ) : undefined
        }
      />

      <AlertsSwitch />

      {noticeKey ? <Alert tone="success">{NOTICES[noticeKey]}</Alert> : null}
      {params.problem !== undefined ? (
        <Alert tone="danger">That did not work. Reload the page and try again.</Alert>
      ) : null}

      {error ? (
        <Alert tone="danger">We could not load this. Reload the page.</Alert>
      ) : rows.length === 0 ? (
        <>
          <EmptyState
            icon="bell"
            title="Nothing yet."
            description="You will see your verification, session requests, job applications and events here."
            action={
              <LinkButton href="/directory" variant="quiet" icon="arrow-right">
                Find a mentor
              </LinkButton>
            }
          />
          <div className="cascade grid gap-4 sm:grid-cols-2">
            {(
              [
                ["Mentoring", "calendar", ["request_received", "request_accepted", "request_declined", "request_expired"]],
                ["Jobs", "briefcase", ["application_received", "application_shortlisted", "application_rejected"]],
              ] as const
            ).map(([title, icon, kinds]) => (
              <section key={title} className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5">
                <h2 className="flex items-center gap-2 text-lg font-bold">
                  <Icon name={icon} className="size-5 text-brand" />
                  {title}
                </h2>
                <ul className="flex flex-col gap-2 text-sm text-muted">
                  {kinds.map((kind) => (
                    <li key={kind} className="rounded-lg bg-background px-3 py-2">
                      {notificationText(kind)}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </>
      ) : (
        <>
          <Segmented
            label="Filter notifications"
            options={[
              { label: `All (${rows.length})`, href: "/notifications", active: !unreadOnly },
              { label: `Unread (${unread})`, href: "/notifications?show=unread", active: unreadOnly },
            ]}
          />
          {shown.length === 0 ? (
            <EmptyState
              icon="check"
              title="You are all caught up."
              description="No unread notifications left."
              action={
                <LinkButton href="/notifications" variant="quiet">
                  Show all notifications
                </LinkButton>
              }
            />
          ) : (
            <MovingList className="flex flex-col gap-3">
              {shown.map((n) => {
                const isUnread = n.read_at === null;
                const { icon, label } = categoryOf(n.kind);
                return (
                  <li
                    key={n.id}
                    className={cn(
                      "flex flex-col gap-4 rounded-2xl border p-4 transition-colors sm:flex-row sm:items-center sm:p-5",
                      isUnread ? "border-brand/40 bg-surface-2" : "border-border bg-surface",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-11 shrink-0 items-center justify-center rounded-full",
                        isUnread ? "beacon bg-accent text-on-brand" : "bg-surface-2 text-muted",
                      )}
                    >
                      <Icon name={icon} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <Badge tone={isUnread ? "brand" : "neutral"}>{label}</Badge>
                        <time dateTime={n.created_at} className="text-xs text-muted tabular-nums">
                          {formatDhaka(n.created_at)}
                        </time>
                      </div>
                      <p className={isUnread ? "font-bold" : undefined}>
                        {isUnread ? <span className="sr-only">Unread: </span> : null}
                        {notificationText(n.kind)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <form action={openNotification}>
                        <input type="hidden" name="notificationId" value={n.id} />
                        <button type="submit" className="button button-primary min-h-11 px-4 text-sm">
                          Open
                        </button>
                      </form>
                      <form action={deleteNotification}>
                        <input type="hidden" name="notificationId" value={n.id} />
                        <button type="submit" className="button button-quiet min-h-11 px-4 text-sm">
                          Delete
                        </button>
                      </form>
                    </div>
                  </li>
                );
              })}
            </MovingList>
          )}
        </>
      )}
    </Page>
  );
}
