import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { Card } from "@/components/ui/card";
import { Alert, EmptyState } from "@/components/ui/feedback";
import { Page } from "@/components/ui/page";
import { PageHeader } from "@/components/ui/page-header";
import { ReadingFeedSkeleton } from "@/components/ui/page-skeletons";
import { getCurrentUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { formatDay } from "@/lib/ui/format";
import { isVerified } from "@/lib/verification/status";

import { ReportLink } from "../report/report-link";

import { deleteAnnouncement } from "./actions";
import { PostForm } from "./post-form";

export const metadata: Metadata = { title: "Announcements" };

export default function AnnouncementsPage({ searchParams }: PageProps<"/announcements">) {
  return (
    <Suspense fallback={<ReadingFeedSkeleton rows={3} />}>
      <Announcements searchParams={searchParams} />
    </Suspense>
  );
}

async function Announcements({ searchParams }: Pick<PageProps<"/announcements">, "searchParams">) {
  const [params, user] = await Promise.all([searchParams, getCurrentUser()]);
  if (!user) redirect("/sign-in?next=/announcements");

  const supabase = await createClient();
  const [{ data: me }, poster, list] = await Promise.all([
    supabase.from("profiles").select("verification_status, role, affiliation").eq("id", user.id).maybeSingle(),
    supabase.from("announcement_posters").select("user_id").eq("user_id", user.id).maybeSingle(),
    supabase
      .from("announcements")
      .select("id, title, body, created_at, author_id, author:profiles!announcements_author_id_fkey(full_name)")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);
  const admin = me?.role === "admin";
  if (!me || (!admin && !isVerified(me.verification_status))) redirect("/verify");
  // Only decides whether the form is shown; the database decides whether a post is taken.
  const mayPost = admin || (me.affiliation === "alumni" && !!poster.data);
  if (list.error) console.error("announcements failed:", list.error.code);

  return (
    <Page width="reading">
      <PageHeader
        motif="ripple"
        title="Announcements"
        description="News from the admins and from graduates they have chosen. There are no comments."
      />
      {params.deleted !== undefined ? <Alert tone="success">Deleted.</Alert> : null}
      {params.problem !== undefined ? <Alert tone="danger">That did not work. Reload the page and try again.</Alert> : null}

      {mayPost ? (
        <Card as="section" className="flex flex-col gap-4">
          <h2 className="text-xl font-extrabold">New announcement</h2>
          <PostForm />
        </Card>
      ) : null}

      {list.error ? (
        <Alert tone="danger">We could not load the announcements. Refresh the page to try again.</Alert>
      ) : list.data.length === 0 ? (
        <EmptyState icon="bell" title="Nothing has been announced yet." />
      ) : (
        <ul className="cascade flex flex-col gap-5">
          {list.data.map((a) => (
            <Card as="li" key={a.id} className="listing-card flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-semibold text-brand">{a.author?.full_name || "A member"}</span>
                <time dateTime={a.created_at} className="text-muted">{formatDay(a.created_at)}</time>
              </div>
              <h2 className="text-lg font-bold break-words">{a.title}</h2>
              <p className="break-words whitespace-pre-line">{a.body}</p>
              <div className="flex flex-wrap items-start gap-x-6 gap-y-2">
                {a.author_id !== user.id && isVerified(me.verification_status) ? (
                  <ReportLink kind="announcement" id={a.id} about={a.title} />
                ) : null}
                {admin || a.author_id === user.id ? (
                  <details>
                    <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm text-muted">
                      Delete<span className="sr-only">: {a.title}</span>
                    </summary>
                    <form action={deleteAnnouncement} className="mt-2 flex flex-col items-start gap-2">
                      <input type="hidden" name="id" value={a.id} />
                      <p className="text-sm text-muted">It cannot be brought back.</p>
                      <button type="submit" className="button button-quiet min-h-11 px-4 text-sm">
                        Delete it
                      </button>
                    </form>
                  </details>
                ) : null}
              </div>
            </Card>
          ))}
        </ul>
      )}
    </Page>
  );
}
