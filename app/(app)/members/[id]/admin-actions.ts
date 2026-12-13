"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import type { NoteFormState } from "@/lib/moderation/note";
import { runNote } from "@/lib/moderation/run-note";
import { createClient } from "@/lib/supabase/server";

export async function suspendMember(_previous: NoteFormState, formData: FormData) {
  return runNote(
    formData,
    "suspend member",
    (supabase, id, reason) => supabase.rpc("suspend_member", { p_user: id, p_reason: reason }),
    (id) => `/members/${id}?done=suspend`,
  );
}

export async function liftSuspension(_previous: NoteFormState, formData: FormData) {
  return runNote(
    formData,
    "lift suspension",
    (supabase, id, reason) => supabase.rpc("restore_member", { p_user: id, p_note: reason }),
    (id) => `/members/${id}?done=lift`,
  );
}

/** Row Level Security lets only an admin change who may post, and only for a verified graduate. */
export async function setPoster(formData: FormData) {
  const userId = z.uuid().safeParse(formData.get("userId"));
  if (!userId.success) return;
  const supabase = await createClient();
  const { error } =
    formData.get("allow") === "1"
      ? await supabase.from("announcement_posters").insert({ user_id: userId.data })
      : await supabase.from("announcement_posters").delete().eq("user_id", userId.data);
  if (error) console.error("set poster failed:", error.code);
  revalidatePath(`/members/${userId.data}`);
}
