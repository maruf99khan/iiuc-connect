"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { getCurrentUser } from "@/lib/auth/session";
import type { HelpField, HelpFormState } from "@/lib/help/form-state";
import { askSchema, helpAnswerSchema, helpSettingsSchema, idSchema, usefulSchema } from "@/lib/help/schemas";
import { createClient } from "@/lib/supabase/server";

async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in?next=/sessions");
  return user;
}

function read(formData: FormData, fields: readonly HelpField[]) {
  const raw: Record<string, FormDataEntryValue | null> = {};
  // What the member typed, cut to a safe length, so a failed form keeps its text.
  const values: Partial<Record<HelpField, string>> = {};
  for (const field of fields) {
    const value = formData.get(field);
    raw[field] = value;
    if (typeof value === "string") values[field] = value.slice(0, 2100);
  }
  return { raw, values };
}

function invalid(error: z.ZodError, values: HelpFormState["values"]): HelpFormState {
  return {
    status: "error",
    message: "Some details need fixing. Check the fields marked below.",
    fieldErrors: z.flattenError(error).fieldErrors as HelpFormState["fieldErrors"],
    values,
  };
}

/** The database's refusals in plain words. Raw errors are never shown. */
function refused(action: string, code: string, messages: Record<string, string>, values: HelpFormState["values"]): HelpFormState {
  const message = messages[code];
  if (!message) console.error(`${action} failed:`, code);
  return { status: "error", message: message ?? "That did not work. Nothing changed. Try again.", values };
}

const ASK_FIELDS = ["graduateId", "kind", "question1", "question2", "link", "talk"] as const;

/** A student sends one request for written help to a graduate. */
export async function sendHelpRequest(_previous: HelpFormState, formData: FormData): Promise<HelpFormState> {
  await requireUser();
  const { raw, values } = read(formData, ASK_FIELDS);
  const parsed = askSchema.safeParse(raw);
  if (!parsed.success) return invalid(parsed.error, values);

  const supabase = await createClient();
  const { error } = await supabase.from("help_requests").insert(parsed.data);
  if (error) {
    return refused(
      "send help request",
      error.code,
      {
        "54000": "You have reached a limit: 3 open requests at a time, and 2 to the same graduate in a month.",
        "53400": "This graduate is full this month. Try someone else, or come back next month.",
        "23505": "You already have an open request to this graduate.",
        "22023": "This graduate is not taking written requests now.",
        "42501": "Written help is for verified members.",
        "55000": "Your profile is set to Only me. Graduates need to see who is asking: change that on your profile.",
      },
      values,
    );
  }
  redirect("/sessions?asked=1#help-sent");
}

const ANSWER_FIELDS = ["requestId", "decision", "answer", "suggestedId"] as const;
const GONE = "That is no longer possible. The request may have ended. Reload the page and check.";

/** The graduate's one answer. */
export async function answerHelpRequest(_previous: HelpFormState, formData: FormData): Promise<HelpFormState> {
  await requireUser();
  const { raw, values } = read(formData, ANSWER_FIELDS);
  const parsed = helpAnswerSchema.safeParse(raw);
  if (!parsed.success) return invalid(parsed.error, values);

  const { id, change } = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.from("help_requests").update(change).eq("id", id).select("id");
  if (error || data.length === 0) {
    const messages: Record<string, string> = {
      "22023":
        change.status === "time_offered"
          ? "To offer a time, first switch on “I am taking requests” under mentor settings. Or the request may have ended."
          : change.status === "suggested"
            ? "That graduate cannot be suggested now, or the request has ended. Reload the page and check."
            : GONE,
      "42501": "You are not allowed to do that.",
      PGRST116: GONE,
    };
    return refused("answer help request", error?.code ?? "PGRST116", messages, values);
  }
  redirect("/sessions?helped=1#help-received");
}

/** The student takes back a request nobody has answered. */
export async function withdrawHelpRequest(formData: FormData) {
  await requireUser();
  const id = idSchema.safeParse(formData.get("requestId"));
  if (!id.success) redirect("/sessions?problem=1");
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("help_requests")
    .update({ status: "withdrawn" })
    .eq("id", id.data)
    .eq("status", "open")
    .select("id");
  if (error) console.error("withdraw help request failed:", error.code);
  redirect(error || data.length === 0 ? "/sessions?problem=1" : "/sessions?withdrawn=1#help-sent");
}

/** The student says once whether it was useful. */
export async function sayUseful(formData: FormData) {
  await requireUser();
  const parsed = usefulSchema.safeParse({ requestId: formData.get("requestId"), useful: formData.get("useful") });
  if (!parsed.success) redirect("/sessions?problem=1");
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("help_requests")
    .update({ useful: parsed.data.useful })
    .eq("id", parsed.data.id)
    .is("useful", null)
    .select("id");
  if (error) console.error("say useful failed:", error.code);
  redirect(error || data.length === 0 ? "/sessions?problem=1" : "/sessions?thanked=1#help-sent");
}

const SETTING_FIELDS = ["accepting", "perMonth"] as const;

/** A verified graduate switches written help on or off and sets the monthly number. */
export async function saveHelpSettings(_previous: HelpFormState, formData: FormData): Promise<HelpFormState> {
  const user = await requireUser();
  const { raw, values } = read(formData, SETTING_FIELDS);
  const parsed = helpSettingsSchema.safeParse(raw);
  if (!parsed.success) return invalid(parsed.error, values);

  const supabase = await createClient();
  const { data, error } = await supabase.from("help_settings").update(parsed.data).eq("id", user.id).select("id");
  let code = error?.code;
  if (!error && data.length === 0) code = (await supabase.from("help_settings").insert(parsed.data)).error?.code;
  if (code) return refused("save help settings", code, { "42501": "Only verified graduates can offer written help." }, values);
  redirect("/sessions?helpSaved=1#help-switch");
}
