import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { MovingList } from "@/components/motion/flow";
import { LinkButton } from "@/components/ui/button";
import { Alert, EmptyState, Skeleton } from "@/components/ui/feedback";
import { Segmented } from "@/components/ui/nav";
import { PageHeader } from "@/components/ui/page-header";
import { HeaderCardSkeleton } from "@/components/ui/page-skeletons";
import { getCurrentUser } from "@/lib/auth/session";
import { audienceFilter } from "@/lib/events/audience";
import { createClient } from "@/lib/supabase/server";
import { isVerified } from "@/lib/verification/status";

import { VerifyFirst } from "../verify-first";

import { EVENT_COLUMNS, EventCard } from "./event-card";

export const metadata: Metadata = { title: "Events" };

const DESCRIPTION =
  "Get-togethers and workshops by verified CSE members. An admin checks each one first. All times are Bangladesh time.";

const VIEWS = {
  all: { label: "All", title: "No events yet", hint: "Be the first to organise one." },
  workshops: { label: "Workshops", title: "No workshops yet", hint: "Know a topic well? Run a workshop on it." },
  going: { label: "Going", title: "You have not joined an event", hint: "Events you join appear here." },
  mine: { label: "Mine", title: "You have not created an event", hint: "Events you create appear here." },
  past: { label: "Past", title: "No past events", hint: "Events appear here when they are over." },
} as const;
type View = keyof typeof VIEWS;

export default function EventsPage({ searchParams }: PageProps<"/events">) {
  return (
    <Suspense fallback={<EventsSkeleton />}>
      <Events searchParams={searchParams} />
    </Suspense>
  );
}

function EventsSkeleton() {
  return (
    <>
      <HeaderCardSkeleton withAction />
      <div aria-hidden="true" className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-10 w-16 rounded-full" />
          <Skeleton className="h-10 w-28 rounded-full" />
          <Skeleton className="h-10 w-20 rounded-full" />
          <Skeleton className="h-10 w-18 rounded-full" />
          <Skeleton className="h-10 w-18 rounded-full" />
        </div>
        <Skeleton className="h-4 w-20 rounded-md" />
      </div>
      <div aria-hidden="true" className="grid gap-5 md:grid-cols-2">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-6">
            <div className="flex gap-2">
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="h-6 w-24 rounded-full" />
            </div>
            <Skeleton className="h-5 w-52 rounded-md" />
            <Skeleton className="h-6 w-3/4 rounded-md" />
            <Skeleton className="h-4 w-2/3 rounded-md" />
            <Skeleton className="h-4 w-1/2 rounded-md" />
          </div>
        ))}
      </div>
    </>
  );
}

async function Events({ searchParams }: Pick<PageProps<"/events">, "searchParams">) {
  const [params, user] = await Promise.all([searchParams, getCurrentUser()]);
  if (!user) redirect("/sign-in?next=/events");
  const view: View = typeof params.show === "string" && params.show in VIEWS ? (params.show as View) : "all";

  const supabase = await createClient();
  const [me, groups, places] = await Promise.all([
    supabase.from("profiles").select("verification_status").eq("id", user.id).maybeSingle(),
    supabase.rpc("my_groups").maybeSingle(),
    supabase.from("event_attendees").select("event_id, state").eq("user_id", user.id),
  ]);
  if (me.data?.verification_status === "suspended") redirect("/verify");
  const verified = !!me.data && isVerified(me.data.verification_status);
  const state = new Map((places.data ?? []).map((p) => [p.event_id, p.state] as const));

  const now = new Date().toISOString();
  const list = supabase.from("events").select(EVENT_COLUMNS);
  const forMe = audienceFilter(groups.data);
  const { data, error } =
    view === "mine"
      ? await list.eq("organiser_id", user.id).order("created_at", { ascending: false }).limit(50)
      : view === "going"
        ? await list.in("id", [...state.keys()]).neq("status", "cancelled").gt("ends_at", now).order("starts_at").limit(50)
        : view === "past"
          ? await list.or(forMe).eq("status", "approved").lte("ends_at", now).order("starts_at", { ascending: false }).limit(20)
          : view === "workshops"
            ? await list.or(forMe).eq("status", "approved").eq("type", "workshop").gt("ends_at", now).order("starts_at").limit(50)
            : await list.or(forMe).eq("status", "approved").gt("ends_at", now).order("starts_at").limit(50);

  const failed = error ?? me.error ?? groups.error ?? places.error;
  if (failed) console.error("events page failed:", failed.code);

  const create = (
    <LinkButton href="/events/new" icon="plus">
      Create an event
    </LinkButton>
  );

  return (
    <>
      <PageHeader motif="orbit" title="Events" description={DESCRIPTION} actions={verified ? create : undefined} />

      {failed ? (
        <Alert tone="danger">We could not load the events. Refresh the page to try again.</Alert>
      ) : !verified ? (
        <VerifyFirst title="Events are for verified members" description="Verify your IIUC affiliation to see, join and create events." />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Segmented
              label="Which events"
              options={(Object.keys(VIEWS) as View[]).map((key) => ({
                label: VIEWS[key].label,
                href: key === "all" ? "/events" : `/events?show=${key}`,
                active: view === key,
              }))}
            />
            {data ? (
              <p className="text-sm font-semibold text-muted tabular-nums">
                {data.length} {data.length === 1 ? "event" : "events"}
              </p>
            ) : null}
          </div>
          {!data || data.length === 0 ? (
            <EmptyState
              icon="calendar"
              title={VIEWS[view].title}
              description={VIEWS[view].hint}
              action={
                view === "going" ? (
                  <LinkButton href="/events" variant="quiet">
                    See all events
                  </LinkButton>
                ) : view === "past" ? undefined : (
                  create
                )
              }
            />
          ) : (
            <section aria-label={VIEWS[view].label}>
              <h2 className="sr-only">{VIEWS[view].label}</h2>
              <MovingList className="cascade grid gap-5 md:grid-cols-2">
                {data.map((event) => (
                  <EventCard key={event.id} event={event} mine={state.get(event.id)} />
                ))}
              </MovingList>
            </section>
          )}
        </>
      )}
    </>
  );
}
