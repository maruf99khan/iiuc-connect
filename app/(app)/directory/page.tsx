import "./network.css";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { Suspense } from "react";

import { MovingList } from "@/components/motion/flow";
import { LinkButton } from "@/components/ui/button";
import { Alert, EmptyState, Skeleton } from "@/components/ui/feedback";
import { Pagination } from "@/components/ui/nav";
import { PageHeader } from "@/components/ui/page-header";
import { getCurrentUser } from "@/lib/auth/session";
import {
  dbFilters,
  directoryHref,
  FILTER_FIELDS,
  FILTER_LABELS,
  type FilterField,
  NO_FILTERS,
  PAGE_SIZE,
  parseFilters,
  parsePage,
  parseWho,
} from "@/lib/directory/query";
import { publicEnv } from "@/lib/env";
import { searchDirectory } from "@/lib/search/directory";
import { onlyRelated } from "@/lib/search/related";
import { healStaleEmbeddings } from "@/lib/search/heal";
import { createClient } from "@/lib/supabase/server";
import { isVerified } from "@/lib/verification/status";

import { VerifyFirst } from "../verify-first";

import { Network, Info } from "lucide-react";
import { CampusPath } from "./campus-path";
import { FilterPanel } from "./filter-panel";
import { MemberCard } from "./member-card";
import { SearchForm } from "./search-form";

export const metadata: Metadata = { title: "Network" };

const DESCRIPTION = "Verified IIUC students and graduates who have chosen to be listed.";

export default function DirectoryPage({
  searchParams,
}: PageProps<"/directory">) {
  return (
    <Suspense fallback={<DirectorySkeleton />}>
      <Directory searchParams={searchParams} />
    </Suspense>
  );
}

function DirectorySkeleton() {
  return (
    <div aria-hidden="true" className="network">
      <div className="py-5 sm:py-7">
        <Skeleton className="h-4 w-44 rounded-md" />
        <Skeleton className="mt-3 h-11 w-72 max-w-full rounded-xl sm:h-13 sm:w-96" />
        <Skeleton className="mt-4 h-14 w-full max-w-[38rem] rounded-2xl" />
      </div>
      <div className="network-layout">
        <div className="network-rail flex flex-col gap-5">
          <Skeleton className="h-6 w-24 rounded-md" />
          <div className="flex flex-col gap-2.5 border-b border-border pb-4">
            <Skeleton className="h-4 w-28 rounded-md" />
            <Skeleton className="h-8 w-3/4 rounded-md" />
            <Skeleton className="h-8 w-2/3 rounded-md" />
            <Skeleton className="h-8 w-2/3 rounded-md" />
          </div>
          <div className="flex flex-col gap-2.5">
            <Skeleton className="h-4 w-24 rounded-md" />
            <Skeleton className="h-11 w-full rounded-xl" />
            <Skeleton className="h-11 w-full rounded-xl" />
          </div>
        </div>
        <Skeleton className="network-heading h-8 w-44 rounded-lg" />
        <Skeleton className="h-8 w-28 rounded-lg" />
        <div className="network-results">
          <div className="network-grid">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="flex flex-col gap-3.5 rounded-[1.35rem] border border-border bg-surface p-5">
                <Skeleton className="size-18 rounded-full" />
                <div className="flex flex-col gap-2">
                  <Skeleton className="h-6 w-2/3 rounded-md" />
                  <Skeleton className="h-4 w-full rounded-md" />
                  <Skeleton className="h-3.5 w-1/2 rounded-md" />
                </div>
                <div className="flex gap-2">
                  <Skeleton className="h-6 w-20 rounded-md" />
                  <Skeleton className="h-6 w-16 rounded-md" />
                </div>
                <div className="mt-auto flex justify-between border-t border-border pt-3">
                  <Skeleton className="h-4 w-16 rounded-md" />
                  <Skeleton className="h-4 w-24 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

async function Directory({
  searchParams,
}: Pick<PageProps<"/directory">, "searchParams">) {
  const [params, user] = await Promise.all([searchParams, getCurrentUser()]);
  if (!user) redirect("/sign-in?next=/directory");

  const supabase = await createClient();
  const { data: me } = await supabase
    .from("profiles")
    .select("verification_status")
    .eq("id", user.id)
    .maybeSingle();

  if (me?.verification_status === "suspended") redirect("/verify");
  if (!me || !isVerified(me.verification_status)) {
    return (
      <>
        <PageHeader motif="network" title="Network" description={DESCRIPTION} />
        <VerifyFirst
          title="Verification comes first"
          description="Only members whose IIUC affiliation is verified can use this page, so everyone on it can trust who they find."
        />
      </>
    );
  }

  const q = typeof params.q === "string" ? params.q.slice(0, 200) : "";
  const who = parseWho(params.who);
  const filters = parseFilters(params);
  const chosen = dbFilters(filters);
  const page = parsePage(params.page);
  const from = (page - 1) * PAGE_SIZE;

  // searchDirectory ranks by weight, tolerates typos and also finds members by meaning (D-045);
  // it falls back to words only if the meaning step is unavailable. It runs as the viewer,
  // so Row Level Security applies, and it hides private and unverified
  // profiles and the viewer themselves (an admin can read private ones).
  const [{ rows: members, error, degraded }, options] = await Promise.all([
    searchDirectory(supabase, { q, who, filters: chosen, limit: PAGE_SIZE, offset: from }),
    // The values the filters offer. A failure only hides the panel; the search still works.
    supabase.rpc("directory_filter_options"),
  ]);
  if (options.error) console.error("directory filter options failed:", options.error.code);

  // Embed a few profiles that changed or were just verified, after the page is sent. The token
  // is read now because request cookies cannot be read inside after().
  const { data: auth } = await supabase.auth.getSession();
  const token = auth.session?.access_token ?? null;
  after(() =>
    healStaleEmbeddings({
      url: publicEnv.NEXT_PUBLIC_SUPABASE_URL,
      key: publicEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      token,
    }),
  );

  // A page past the end is an empty result, not a failure.
  const pastTheEnd = !error && page > 1 && members.length === 0;
  if (error) {
    return <Alert tone="danger">We could not load people. Refresh the page to try again.</Alert>;
  }

  const total = members[0]?.total ?? 0;
  const related = onlyRelated(q, page, members);
  const last = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const href = (target: number, filter: typeof who = who) =>
    directoryHref({ q, who: filter, filters, page: target });

  const choices = Object.fromEntries(
    FILTER_FIELDS.map((field) => [
      field,
      (options.data ?? []).filter((o) => o.field === field).map((o) => o.value),
    ]),
  ) as Record<FilterField, string[]>;
  const chips = [
    ...FILTER_FIELDS.filter((field) => filters[field]).map((field) => ({
      label: `${FILTER_LABELS[field]}: ${filters[field]}`,
      without: { ...filters, [field]: "" },
    })),
    ...(filters.mentoring ? [{ label: "Open to mentor", without: { ...filters, mentoring: false } }] : []),
  ];
  const unfiltered = directoryHref({ q, who, filters: NO_FILTERS });

  // Who on this page takes mentoring requests, for the marker on their tile. Row Level
  // Security hides settings the viewer may not read; a failure only drops the marker.
  const { data: mentors } = members.length
    ? await supabase
        .from("mentor_profiles")
        .select("id")
        .eq("accepting_requests", true)
        .in(
          "id",
          members.map((m) => m.id),
        )
    : { data: null };
  const mentoring = new Set((mentors ?? []).map((m) => m.id));

  const heading = q.trim() ? "Search results" : who === "student" ? "Students" : who === "alumni" ? "Graduates" : chosen ? "Matching members" : "All members";

  return (
    <div className="network">
      <header className="network-hero">
        <CampusPath />
        <p className="flex items-center gap-2 text-xs font-semibold tracking-[.15em] text-brand uppercase">
          <Network size={17} /> IIUC member directory
        </p>
        <h1>Find your <em className="display-script">people.</em></h1>
        <SearchForm key={href(1)} q={q} who={who} filters={filters} />
      </header>
      <div className="network-layout">
        <FilterPanel available={!options.error} q={q} who={who} filters={filters} choices={choices} />
        <h2 className="network-heading">{heading} {!pastTheEnd && <span>{total}</span>}</h2>
        <details className="network-info">
          <summary aria-label="How search works" title="How search works">
            <Info size={18} /> <span className="max-sm:sr-only">How search works</span>
          </summary>
          <p>
            {DESCRIPTION} Search uses names, roles, skills, companies and bios. It allows small spelling mistakes and can suggest related terms. Use the filters to narrow the list.
          </p>
        </details>
        <div className="network-results">
        {chips.length > 0 ? (
          <ul aria-label="Chosen filters" className="flex flex-wrap items-center gap-2">
            {chips.map((chip) => (
              <li key={chip.label}>
                <Link
                  href={directoryHref({ q, who, filters: chip.without })}
                  aria-label={`Remove filter ${chip.label}`}
                  className="pill inline-flex min-h-11 max-w-full items-center gap-2 rounded-full border border-brand/60 bg-surface px-4 text-sm font-semibold break-all text-foreground no-underline hover:bg-white/10"
                >
                  {chip.label}
                  <span aria-hidden="true">×</span>
                </Link>
              </li>
            ))}
            <li>
              <Link href={unfiltered} className="inline-flex min-h-11 items-center px-2 text-sm font-semibold">
                Clear filters
              </Link>
            </li>
          </ul>
        ) : null}
        {degraded ? <Alert tone="info">Showing word matches only for now.</Alert> : null}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" className={related || pastTheEnd || page > 1 ? "text-sm font-semibold text-muted" : "sr-only"}>
            {pastTheEnd
              ? "There is no page " + page + " of these results."
              : total === 0
                ? "0 members"
                : related
                ? `No exact match. ${total} related by meaning`
                : `${total} ${total === 1 ? "member" : "members"}${
                    last > 1 ? `, page ${page} of ${last}` : ""
                  }`}
          </p>
          {pastTheEnd ? <Link href={href(1)}>Go to the first page</Link> : null}
        </div>

        {related ? (
          <Alert tone="info" title="No member matches those words">
            These are only the closest by meaning, and may have nothing to do with what you typed.
          </Alert>
        ) : null}

        {/* A new page slides in (`key`); on the same page, a change of filters moves the people. */}
        {members && members.length > 0 ? (
          <MovingList key={page} className="page-turn network-grid">
            {members.map((member) => (
              <MemberCard key={member.id} member={member} query={q} mentoring={mentoring.has(member.id)} />
            ))}
          </MovingList>
        ) : pastTheEnd ? null : (
          <EmptyState
            icon="users"
            title="Nobody found"
            description={
              chosen
                ? "Nobody matches all of these filters. Remove one and look again."
                : "Try fewer words, or a skill or company instead of a name."
            }
            action={
              <LinkButton href={chosen ? unfiltered : "/directory"} variant="quiet">
                {chosen ? "Clear filters" : "Clear the search"}
              </LinkButton>
            }
          />
        )}

        <Pagination
          page={page}
          pageCount={last}
          hrefFor={href}
          previousLabel="Previous page"
          nextLabel="Next page"
        />
        </div>
      </div>
    </div>
  );
}
