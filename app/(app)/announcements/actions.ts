"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { announcementSchema, type AnnouncementFormState } from "@/lib/announcements/schema";
import { getCurrentUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

async function requireUser() {
  if (!(await getCurrentUser())) redirect("/sign-in?next=/announcements");
}

/** Row Level Security decides who may post; a trigger limits how often. */
export async function postAnnouncement(_previous: AnnouncementFormState, formData: FormData): Promise<AnnouncementFormState> {
  await requireUser();
  const values = {
    title: String(formData.get("title") ?? "").slice(0, 200),
    body: String(formData.get("body") ?? "").slice(0, 2100),
  };
  const parsed = announcementSchema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors: NonNullable<AnnouncementFormState["fieldErrors"]> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (field === "title" || field === "body") fieldErrors[field] ??= issue.message;
    }
    return { status: "error", message: "Check the fields below.", fieldErrors, values };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("announcements").insert(parsed.data);
  if (error) {
    const message =
      error.code === "54000"
        ? "You have posted 5 announcements in the last 24 hours. Try again tomorrow."
        : error.code === "42501"
          ? "You may not post announcements."
          : "We could not post this. Nothing was saved. Try again.";
    if (error.code !== "54000") console.error("post announcement failed:", error.code);
    return { status: "error", message, values };
  }
  revalidatePath("/announcements");
  return { status: "sent" };
}

export async function deleteAnnouncement(formData: FormData) {
  await requireUser();
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) redirect("/announcements?problem=1");
  const supabase = await createClient();
  const { data, error } = await supabase.from("announcements").delete().eq("id", id.data).select("id");
  if (error || data.length === 0) {
    if (error) console.error("delete announcement failed:", error.code);
    redirect("/announcements?problem=1");
  }
  redirect("/announcements?deleted=1");
}
