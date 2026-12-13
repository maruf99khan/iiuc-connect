import { z } from "zod";

/** The same limits as the announcements table. */
export const announcementSchema = z.object({
  title: z.string().trim().min(3, { error: "Use at least 3 characters." }).max(120, { error: "Use 120 characters or fewer." }),
  body: z.string().trim().min(1, { error: "Write the announcement." }).max(2000, { error: "Use 2,000 characters or fewer." }),
});

export type AnnouncementFormState = {
  status: "idle" | "error" | "sent";
  message?: string;
  fieldErrors?: { title?: string; body?: string };
  /** What was typed, so a refusal does not lose it. */
  values?: { title: string; body: string };
};
