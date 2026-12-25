import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { Alert, EmptyState } from "@/components/ui/feedback";
import { Segmented } from "@/components/ui/nav";
import { Page } from "@/components/ui/page";
import { PageHeader } from "@/components/ui/page-header";
import { ChatSkeleton } from "@/components/ui/page-skeletons";
import { getCurrentUser } from "@/lib/auth/session";
import { chatHref, parseKind, readers } from "@/lib/chat/chat";
import { createClient } from "@/lib/supabase/server";
import { isVerified } from "@/lib/verification/status";

import { ChatRoom } from "./chat-room";
import { PAGE, loadMessages } from "./messages";

export const metadata: Metadata = { title: "Chat" };

export default function ChatPage({ searchParams }: PageProps<"/chat">) {
  return (
    <Suspense fallback={<ChatSkeleton />}>
      <Chat searchParams={searchParams} />
    </Suspense>
  );
}

async function Chat({ searchParams }: Pick<PageProps<"/chat">, "searchParams">) {
  const [params, user] = await Promise.all([searchParams, getCurrentUser()]);
  const kind = parseKind(params.group);
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(chatHref(kind))}`);

  const supabase = await createClient();
  const [me, groups] = await Promise.all([
    supabase.from("profiles").select("verification_status, visibility").eq("id", user.id).maybeSingle(),
    supabase.rpc("my_groups").maybeSingle(),
  ]);
  if (me.data && !isVerified(me.data.verification_status)) redirect("/verify");
  if (me.error || !me.data || groups.error || !groups.data) {
    console.error("chat page failed:", (me.error ?? groups.error)?.code);
    return <Alert tone="danger">We could not load the chat. Refresh the page to try again.</Alert>;
  }

  const { department, batch, section_letter, section_gender } = groups.data;
  if (!department || !batch || !section_letter || !section_gender) {
    return (
      <Page width="reading">
        <PageHeader title="Chat" />
        <EmptyState
          icon="clock"
          title="Chat opens when your section is confirmed"
          description={
            groups.data.section_waiting
              ? "The official student list confirms it. You do not have to do anything, and you cannot choose a section yourself."
              : "Men and women have separate chats, and only the official student list says which section someone is in. You are not on that list yet."
          }
          action={<Link href="/profile">See your groups</Link>}
        />
      </Page>
    );
  }

  const group = { department, batch, section_letter, section_gender };
  const first = await loadMessages(supabase, kind, group, PAGE);
  if (first.error) console.error("chat messages failed:", first.error.code);

  return (
    <Page width="reading">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <PageHeader title="Chat" />
        <Segmented
          label="Your groups"
          options={[
            { label: `Section ${section_letter}`, href: chatHref("section"), active: kind === "section" },
            {
              label: `Batch ${batch}, ${section_gender === "F" ? "women" : "men"}`,
              href: chatHref("batch"),
              active: kind === "batch",
            },
          ]}
        />
      </div>
      <p className="-mt-2 text-xs text-muted">
        Only {readers(kind, group)} can read this. An admin reads a message only when someone reports it.
      </p>
      {first.error ? (
        <Alert tone="danger">We could not load the messages. Refresh the page to try again.</Alert>
      ) : (
        <ChatRoom
          key={`${user.id}-${kind}-${batch}-${section_letter}-${section_gender}`}
          kind={kind}
          group={group}
          me={user.id}
          canWrite={me.data.visibility !== "private"}
          initial={{ messages: first.messages, earlier: first.earlier }}
        />
      )}
    </Page>
  );
}
