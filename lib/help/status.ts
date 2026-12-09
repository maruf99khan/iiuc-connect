import { isOver } from "@/lib/help/schemas";
import type { Enums } from "@/types/database.types";

export type HelpStatus = Enums<"help_status">;

/** What the screens show: the job that ends requests runs once an hour. */
export const effectiveStatus = (r: { status: HelpStatus; expires_at: string }, now: number): HelpStatus =>
  r.status === "open" && isOver(r.expires_at, now) ? "expired" : r.status;

/** The student's side. */
export const askerStatus: Record<HelpStatus, string> = {
  open: "Waiting for an answer",
  answered: "Answered",
  time_offered: "A time is offered",
  suggested: "Someone is suggested",
  declined: "Not this time",
  expired: "Ended with no answer",
  withdrawn: "Withdrawn",
};

/** The graduate's side. */
export const graduateStatus: Record<HelpStatus, string> = {
  open: "Waiting for your answer",
  answered: "You answered",
  time_offered: "You offered a time",
  suggested: "You suggested someone",
  declined: "You said not now",
  expired: "Ended with no answer",
  withdrawn: "Withdrawn",
};

/** What a student reads after "not now". One fixed sentence, so no graduate has to word it. */
export const NOT_NOW =
  "They cannot take this one now. That says nothing about your question, and another graduate may be able to help.";

/** "Was this useful?" is asked once, after help was given. */
export const canRate = (status: HelpStatus, useful: boolean | null) =>
  useful === null && (status === "answered" || status === "time_offered" || status === "suggested");

const DHAKA = 6 * 60 * 60 * 1000; // Bangladesh has no summer time.

/** The first moment of the current month in Bangladesh, as the database counts requests. */
export function dhakaMonthStart(now: number): string {
  const there = new Date(now + DHAKA);
  return new Date(Date.UTC(there.getUTCFullYear(), there.getUTCMonth(), 1) - DHAKA).toISOString();
}
