"use server";

import type { NoteFormState } from "@/lib/moderation/note";
import { runNote } from "@/lib/moderation/run-note";

export async function closeReport(_previous: NoteFormState, formData: FormData) {
  return runNote(
    formData,
    "close report",
    (supabase, id, reason) => supabase.rpc("close_report", { p_report: id, p_note: reason }),
    () => "/admin/reports?done=1",
  );
}

/** Wipes the message, leaves its copy in the report, and closes the report, all in one step. */
export async function removeMessage(_previous: NoteFormState, formData: FormData) {
  return runNote(
    formData,
    "remove message",
    (supabase, id, reason) => supabase.rpc("remove_reported_message", { p_report: id, p_note: reason }),
    () => "/admin/reports?done=1",
  );
}
