import type { SupabaseClient } from "@supabase/supabase-js";

import type { ChatGroup, ChatKind } from "@/lib/chat/chat";
import type { Database } from "@/types/database.types";

export const PAGE = 50;

/**
 * The newest messages of one group, oldest first. Row Level Security decides who may read them; the
 * group is named as well so the index is used. Always the newest ones again, not only those after the
 * last seen, so a deleted, a removed and a late message all come out right.
 */
export async function loadMessages(supabase: SupabaseClient<Database>, kind: ChatKind, g: ChatGroup, count: number) {
  const query = supabase
    .from("chat_messages")
    .select("id, body, created_at, removed_at, deleted_at, sender_id, sender:profiles!chat_messages_sender_id_fkey(full_name)")
    .eq("department", g.department)
    .eq("batch", g.batch)
    .eq("section_gender", g.section_gender)
    .order("created_at", { ascending: false })
    .order("id")
    .limit(count + 1);
  const { data, error } = await (kind === "section"
    ? query.eq("section_letter", g.section_letter)
    : query.is("section_letter", null));
  const messages = (data ?? [])
    .slice(0, count)
    .reverse()
    .map((m) => (m.deleted_at || m.removed_at ? { ...m, body: "" } : m));
  return { error, earlier: (data?.length ?? 0) > count, messages };
}

export type Message = Awaited<ReturnType<typeof loadMessages>>["messages"][number];
