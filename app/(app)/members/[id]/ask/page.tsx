import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { LinkButton } from "@/components/ui/button";
import { Alert, EmptyState } from "@/components/ui/feedback";
import { Page } from "@/components/ui/page";
import { PageHeader } from "@/components/ui/page-header";
import { FormPageSkeleton } from "@/components/ui/page-skeletons";
import { getCurrentUser } from "@/lib/auth/session";
import { idSchema } from "@/lib/help/schemas";
import { dhakaMonthStart } from "@/lib/help/status";
import { createClient } from "@/lib/supabase/server";
import { isVerified } from "@/lib/verification/status";

import { AskForm } from "./ask-form";

export const metadata: Metadata = { title: "Ask for help" };

export default function AskPage({ params }: PageProps<"/members/[id]/ask">) {
  return (
    <Suspense fallback={<FormPageSkeleton width="form" sections={2} />}>
      <Ask params={params} />
    </Suspense>
  );
}

async function Ask({ params }: Pick<PageProps<"/members/[id]/ask">, "params">) {
  const [{ id }, user] = await Promise.all([params, getCurrentUser()]);
  if (!user) redirect(`/sign-in?next=/members/${encodeURIComponent(id)}/ask`);
  if (!idSchema.safeParse(id).success) notFound();
  if (id === user.id) redirect("/sessions");

  const supabase = await createClient();
  const now = new Date().getTime();
  const [me, graduate, state, mine, month] = await Promise.all([
    supabase.from("profiles").select("verification_status, visibility").eq("id", user.id).maybeSingle(),
    supabase.from("profiles").select("full_name").eq("id", id).maybeSingle(),
    supabase.rpc("help_state", { p_graduate: id }),
    // Row Level Security lets only the two people read a request, so this is your own.
    supabase.from("help_requests").select("graduate_id").eq("student_id", user.id).eq("status", "open")
      .gt("expires_at", new Date(now).toISOString()),
    supabase
      .from("help_requests")
      .select("id", { count: "exact", head: true })
      .eq("student_id", user.id)
      .eq("graduate_id", id)
      .gte("created_at", dhakaMonthStart(now)),
  ]);
  // A failed read is not a reason to send a verified member to verify.
  if (me.error) {
    console.error("ask page: own profile failed:", me.error.code);
    return <Alert tone="danger">We could not load this. Reload the page.</Alert>;
  }
  if (!me.data || !isVerified(me.data.verification_status)) redirect("/verify");
  if (!graduate.data) notFound();
  const name = graduate.data.full_name || "this graduate";
  const failed = state.error ?? mine.error ?? month.error;
  if (failed) console.error("ask page failed:", failed.code);

  const open = mine.data ?? [];
  const hidden = me.data.visibility === "private";
  const blocked = hidden
    ? { title: "Graduates need to see who is asking.", description: "Your profile is set to Only me. Change who can see it, then ask." }
    : open.some((r) => r.graduate_id === id)
    ? { title: "You already have an open request to them.", description: "You can ask again once it is answered or you withdraw it." }
    : (month.count ?? 0) >= 2
    ? { title: "You asked them twice this month.", description: "That is the most for one graduate. Try someone else, or come back next month." }
    : open.length >= 3
      ? { title: "You have 3 open requests.", description: "That is the most at one time. Wait for an answer, or withdraw one." }
      : state.data === "full"
        ? { title: "Full this month.", description: `${name} has as many requests as they take in a month. Try someone else, or come back next month.` }
        : state.data !== "open"
          ? { title: "Not taking written requests.", description: "Other graduates may be able to help." }
          : null;

  return (
    <Page width="form">
      <PageHeader
        motif="meet"
        title="Ask for help"
        description={`One question to ${name}, and one answer. Only the two of you can read it. It ends if there is no answer in 7 days.`}
      />
      {failed ? (
        <Alert tone="danger">We could not load this. Reload the page.</Alert>
      ) : blocked ? (
        <EmptyState
          icon="clock"
          title={blocked.title}
          description={blocked.description}
          action={
            <span className="flex flex-wrap justify-center gap-3">
              {hidden ? (
                <LinkButton href="/profile?edit=1">Edit your profile</LinkButton>
              ) : (
                <LinkButton href="/sessions#help-sent">Your requests</LinkButton>
              )}
              <LinkButton href="/directory" variant="quiet">Find someone else</LinkButton>
            </span>
          }
        />
      ) : (
        <AskForm graduateId={id} />
      )}
      <Link href={`/members/${id}`}>Back to their page</Link>
    </Page>
  );
}
