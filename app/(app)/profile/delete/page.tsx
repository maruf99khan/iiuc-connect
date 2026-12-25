import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { Alert } from "@/components/ui/feedback";
import { Page } from "@/components/ui/page";
import { PageHeader } from "@/components/ui/page-header";
import { NarrowTaskSkeleton } from "@/components/ui/page-skeletons";
import { getCurrentUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

import { DeleteForm } from "./delete-form";

export const metadata: Metadata = { title: "Delete your account" };

const GOES = [
  "Your profile, your verification requests and your section.",
  "Your mentoring times, requests, sessions and feedback. They go for the other person too.",
  "Written help you asked for or answered. It goes for the other person too.",
  "Jobs you posted, with the applications to them, and applications you sent.",
  "Everything you wrote in chats, and your announcements.",
  "Phone alerts on your devices.",
  "Your places in events. Coming events you organise are cancelled.",
  "Your ID documents and CVs. The files go within two days.",
];

const STAYS = [
  "The logs of verification decisions and of batch and section changes, without your name.",
  "Events you organised, without you as organiser. What you wrote in them stays.",
  "Reports you sent about others, without your name.",
  "The university's student list, which is not ours to change.",
];

export default function DeleteAccountPage() {
  return (
    <Suspense fallback={<NarrowTaskSkeleton />}>
      <DeleteAccount />
    </Suspense>
  );
}

async function DeleteAccount() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in?next=/profile/delete");

  const supabase = await createClient();
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("verification_status")
    .eq("id", user.id)
    .maybeSingle();
  if (error || !profile) {
    return <Alert tone="danger">We could not load this. Refresh the page to try again.</Alert>;
  }
  // The database refuses them too: signing up again would undo the suspension.
  if (profile.verification_status === "suspended") redirect("/verify");

  return (
    <Page width="narrow">
      <PageHeader
        title="Delete your account"
        description="It happens at once and cannot be undone. People with a coming session or event of yours are told that it is cancelled."
      />
      <List title="What goes" items={GOES} />
      <List title="What stays" items={STAYS} />
      <section aria-label="Confirm" className="border-t border-border pt-8">
        <DeleteForm email={user.email} />
      </section>
    </Page>
  );
}

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <section>
      <h2 className="text-xl font-extrabold">{title}</h2>
      <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 text-muted">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
