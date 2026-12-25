import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";

import { Alert } from "@/components/ui/feedback";
import { Page } from "@/components/ui/page";
import { PageHeader } from "@/components/ui/page-header";
import { NarrowTaskSkeleton } from "@/components/ui/page-skeletons";
import { getCurrentUser } from "@/lib/auth/session";
import { chatHref } from "@/lib/chat/chat";
import type { ReportKind } from "@/lib/moderation/report";
import { createClient } from "@/lib/supabase/server";
import { Constants } from "@/types/database.types";
import { isVerified } from "@/lib/verification/status";

import { ReportForm } from "../../report-form";

export const metadata: Metadata = { title: "Report" };

const paramsSchema = z.object({ kind: z.enum(Constants.public.Enums.report_kind), id: z.uuid() });

export default function ReportPage({ params }: PageProps<"/report/[kind]/[id]">) {
  return (
    <Suspense fallback={<NarrowTaskSkeleton />}>
      <Report params={params} />
    </Suspense>
  );
}

async function Report({ params }: Pick<PageProps<"/report/[kind]/[id]">, "params">) {
  const [raw, user] = await Promise.all([params, getCurrentUser()]);
  const parsed = paramsSchema.safeParse(raw);
  if (!parsed.success) notFound();
  const { kind, id } = parsed.data;
  if (!user) redirect(`/sign-in?next=/report/${kind}/${id}`);

  const supabase = await createClient();
  const [{ data: me }, thing] = await Promise.all([
    supabase.from("profiles").select("verification_status").eq("id", user.id).maybeSingle(),
    find(supabase, kind, id),
  ]);
  if (!me || !isVerified(me.verification_status)) redirect("/verify");
  if (thing.error) {
    console.error("report page failed:", thing.error.code);
    return <Alert tone="danger">We could not load this. Refresh the page to try again.</Alert>;
  }
  // A member seen by nobody can still be reported by someone they have a session or an application
  // with. Their name is not shown then, and the database refuses everybody else.
  if (!thing.name && kind !== "member") notFound();
  if (thing.owner === user.id) notFound();

  const back = !thing.name
    ? { href: "/dashboard", text: "Back to Home" }
    : kind === "member"
      ? { href: `/members/${id}`, text: "Back to the member" }
      : kind === "message"
        ? { href: chatHref(thing.batchChat ? "batch" : "section"), text: "Back to the chat" }
        : kind === "announcement"
          ? { href: "/announcements", text: "Back to the announcements" }
          : { href: `/${kind}s/${id}`, text: `Back to the ${kind}` };

  return (
    <Page width="narrow">
      <PageHeader
        motif="underline"
        title={`Report this ${kind}`}
        description={
          kind === "message"
            ? "An admin reads this message and who wrote it, not the rest of the chat. The admin may be a man or a woman. The person is not told that you reported them."
            : "Only admins read it. The person is not told that you reported them."
        }
      />
      <section className="rounded-2xl border border-border bg-surface p-5">
        <h2 className="text-sm font-semibold text-muted">What you’re reporting</h2>
        {thing.name && <p className="mt-2 text-lg font-bold">{thing.name}</p>}
        {thing.text && <blockquote className="mt-3 max-h-64 overflow-auto border-l-2 border-brand pl-4 whitespace-pre-wrap [overflow-wrap:anywhere]">{thing.text}</blockquote>}
      </section>
      <ReportForm kind={kind} targetId={id} back={back} />
    </Page>
  );
}

/** What it is called and whose it is, if this member can see it. */
async function find(
  supabase: Awaited<ReturnType<typeof createClient>>,
  kind: ReportKind,
  id: string,
): Promise<{ name?: string; owner?: string | null; text?: string; batchChat?: boolean; error: { code: string } | null }> {
  if (kind === "message") {
    const { data, error } = await supabase
      .from("chat_messages")
      .select("body, sender_id, section_letter, sender:profiles!chat_messages_sender_id_fkey(full_name)")
      .eq("id", id)
      .is("removed_at", null)
      .is("deleted_at", null)
      .maybeSingle();
    return {
      name: data ? data.sender?.full_name || "A member" : undefined,
      owner: data?.sender_id,
      text: data?.body,
      batchChat: data?.section_letter === null,
      error,
    };
  }
  if (kind === "announcement") {
    const { data, error } = await supabase.from("announcements").select("title, body, author_id").eq("id", id).maybeSingle();
    return { name: data?.title, owner: data?.author_id, text: data?.body, error };
  }
  if (kind === "member") {
    const { data, error } = await supabase.from("profiles").select("id, full_name").eq("id", id).maybeSingle();
    return { name: data ? data.full_name || "Name not given" : undefined, owner: data?.id, error };
  }
  if (kind === "job") {
    const { data, error } = await supabase.from("jobs").select("title, poster_id").eq("id", id).maybeSingle();
    return { name: data?.title, owner: data?.poster_id, error };
  }
  const { data, error } = await supabase.from("events").select("title, organiser_id").eq("id", id).maybeSingle();
  return { name: data?.title, owner: data?.organiser_id, error };
}
