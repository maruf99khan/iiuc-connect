import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { Alert } from "@/components/ui/feedback";
import { Page } from "@/components/ui/page";
import { PageHeader } from "@/components/ui/page-header";
import { FormPageSkeleton } from "@/components/ui/page-skeletons";
import { getCurrentUser } from "@/lib/auth/session";
import { HELP_KIND_LABEL, idSchema } from "@/lib/help/schemas";
import { effectiveStatus, graduateStatus } from "@/lib/help/status";
import { bookableAfter } from "@/lib/mentorship/time";
import { createClient } from "@/lib/supabase/server";
import { formatDay } from "@/lib/ui/format";
import { isVerified } from "@/lib/verification/status";

import { ReportLink } from "../../../report/report-link";
import { HELP_COLUMNS, HelpOutcome, HelpQuestions, type HelpRow } from "../../help-sections";

import { AnswerForm, type Candidate } from "./answer-form";

export const metadata: Metadata = { title: "Written question" };

export default function HelpRequestPage({ params }: PageProps<"/sessions/help/[id]">) {
  return (
    <Suspense fallback={<FormPageSkeleton width="form" sections={2} />}>
      <HelpRequest params={params} />
    </Suspense>
  );
}

async function HelpRequest({ params }: Pick<PageProps<"/sessions/help/[id]">, "params">) {
  const [{ id }, user] = await Promise.all([params, getCurrentUser()]);
  if (!user) redirect(`/sign-in?next=/sessions/help/${encodeURIComponent(id)}`);
  if (!idSchema.safeParse(id).success) notFound();

  const supabase = await createClient();
  // Row Level Security lets only the two people read it.
  const { data, error } = await supabase.from("help_requests").select(HELP_COLUMNS).eq("id", id).maybeSingle();
  if (error) {
    console.error("help request page failed:", error.code);
    return <Alert tone="danger">We could not load this. Reload the page.</Alert>;
  }
  if (!data) notFound();
  const r = data as HelpRow;
  if (r.graduate_id !== user.id) redirect("/sessions#help-sent");

  const nowMs = new Date().getTime();
  const status = effectiveStatus(r, nowMs);
  const name = r.student?.full_name || "a verified member";

  // Only what the four answers need, and only while there is something to answer.
  // null: it could not be checked, which is not the same as "no".
  let canOfferTime: boolean | null = false;
  let candidates: Candidate[] | null = [];
  if (status === "open") {
    const [sessions, slots, others] = await Promise.all([
      supabase.from("mentor_profiles").select("accepting_requests").eq("id", user.id).maybeSingle(),
      supabase
        .from("mentor_slots")
        .select("id", { count: "exact", head: true })
        .eq("mentor_id", user.id)
        .eq("status", "open")
        .gt("starts_at", bookableAfter()),
      supabase
        .from("help_settings")
        .select("id, profile:profiles!help_settings_id_fkey!inner(full_name, headline, affiliation, verification_status, visibility)")
        .eq("accepting", true)
        .not("id", "in", `(${user.id},${r.student_id})`)
        .limit(50),
    ]);
    const timeError = sessions.error ?? slots.error;
    if (timeError) console.error("help times failed:", timeError.code);
    canOfferTime = timeError ? null : (sessions.data?.accepting_requests ?? false) && (slots.count ?? 0) > 0;
    // An admin reads private profiles, so they are left out here; the database refuses them too.
    const eligible = (others.data ?? []).filter(
      (o) => o.profile.affiliation === "alumni" && isVerified(o.profile.verification_status) && o.profile.visibility !== "private",
    );
    // One call for all of them; the database answers with those who can be asked now.
    const open = eligible.length
      ? await supabase.rpc("help_open", { p_graduates: eligible.map((o) => o.id) })
      : { data: [], error: null };
    const peopleError = others.error ?? open.error;
    if (peopleError) console.error("help suggestions failed:", peopleError.code);
    const canBeAsked = new Set(open.data ?? []);
    candidates = peopleError ? null : eligible
      .filter((o) => canBeAsked.has(o.id))
      .map((o) => ({ id: o.id, name: o.profile.full_name || "Name not given", headline: o.profile.headline }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  return (
    <Page width="form">
      <PageHeader motif="meet" title={HELP_KIND_LABEL[r.kind]} description={`From ${name}. Only the two of you can read this.`} />
      <section aria-label="Their question" className="flex flex-col items-start gap-3 rounded-2xl border border-border bg-surface p-5 sm:p-7">
        <HelpQuestions r={r} />
        {r.student ? (
          <Link href={`/members/${r.student_id}`} className="inline-flex min-h-11 items-center text-sm">
            See their profile
          </Link>
        ) : null}
        <ReportLink kind="member" id={r.student_id} label="Report this person" about={name} />
      </section>

      {status === "open" ? (
        <>
          <p className="text-muted">Answer by {formatDay(r.expires_at)}. You answer once.</p>
          <AnswerForm requestId={r.id} canOfferTime={canOfferTime} candidates={candidates} />
        </>
      ) : (
        <div className="flex flex-col items-start gap-3 rounded-2xl border border-border bg-surface p-5 sm:p-7">
          <p className="font-bold">{graduateStatus[status]}</p>
          <HelpOutcome r={r} mine={false} now={nowMs} />
          {r.useful !== null ? <p className="text-sm text-muted">They said it was {r.useful ? "useful" : "not useful"}.</p> : null}
        </div>
      )}
      <Link href="/sessions#help-received">Back to Mentoring</Link>
    </Page>
  );
}
