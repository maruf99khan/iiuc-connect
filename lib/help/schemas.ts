import { z } from "zod";

import { isHttpsLink } from "@/lib/mentorship/time";
import type { Enums, TablesUpdate } from "@/types/database.types";

export type HelpKind = Enums<"help_kind">;

/** The kinds of written request, each with the two questions that belong to it. */
export const HELP_KINDS: readonly { value: HelpKind; label: string; question1: string; question2: string }[] = [
  { value: "cv", label: "Look at my CV", question1: "What job or study is this CV for?", question2: "What worries you about it?" },
  { value: "interview", label: "Practise an interview", question1: "What interview are you preparing for?", question2: "What do you find hardest?" },
  { value: "career", label: "Career advice", question1: "What are you trying to decide?", question2: "What have you tried or read already?" },
  { value: "higher_study", label: "Higher study", question1: "What do you hope to study, and where?", question2: "What do you need to know first?" },
  { value: "project", label: "Project or thesis", question1: "What is your project or thesis about?", question2: "Where are you stuck?" },
  { value: "other", label: "Something else", question1: "What do you need help with?", question2: "What else should they know?" },
];

export const HELP_KIND_LABEL = Object.fromEntries(HELP_KINDS.map((k) => [k.value, k.label])) as Record<HelpKind, string>;

export const kindOf = (value: string | undefined) => HELP_KINDS.find((k) => k.value === value) ?? HELP_KINDS[0]!;

export const QUESTION_MAX = 500;
export const ANSWER_MAX = 2000;
export const LINK_MAX = 300;

/** An open request past its seven days has ended, even before the hourly job says so. */
export const isOver = (expiresAt: string, now: number) => Date.parse(expiresAt) <= now;

export const idSchema = z.uuid();

const idField = z.uuid({ error: "Something went wrong. Reload the page and try again." });

/** Text that may be left empty. */
const left = z
  .string()
  .nullish()
  .transform((value) => value?.trim() || null);

const question = z
  .string({ error: "Write your question." })
  .trim()
  .min(10, { error: "Use at least 10 characters." })
  .max(QUESTION_MAX, { error: `Use ${QUESTION_MAX} characters or fewer.` });

/** A student's request. */
export const askSchema = z
  .object({
    graduateId: idField,
    kind: z.enum(HELP_KINDS.map((k) => k.value) as [HelpKind, ...HelpKind[]], { error: "Choose what it is about." }),
    question1: question,
    question2: left.pipe(question.nullable()),
    link: left.refine((value) => value === null || (value.length <= LINK_MAX && isHttpsLink(value)), {
      error: "Use one link that starts with https://, or leave it empty.",
    }),
    talk: z.enum(["write", "talk"], { error: "Choose one." }),
  })
  .transform((r) => ({
    graduate_id: r.graduateId,
    kind: r.kind,
    question_1: r.question1,
    question_2: r.question2,
    link: r.link,
    wants_talk: r.talk === "talk",
  }));

/** The graduate's answer, one of four. Only what the choice needs is saved. */
export const helpAnswerSchema = z
  .object({
    requestId: idField,
    decision: z.enum(["answer", "time", "suggest", "no"], { error: "Choose how to answer." }),
    answer: left,
    suggestedId: left,
  })
  .transform((a, ctx): { id: string; change: TablesUpdate<"help_requests"> } => {
    const fail = (path: string, message: string) => {
      ctx.addIssue({ code: "custom", path: [path], message });
      return z.NEVER;
    };
    const done = (change: TablesUpdate<"help_requests">) => ({ id: a.requestId, change });
    switch (a.decision) {
      case "answer":
        if (!a.answer || a.answer.length < 10) return fail("answer", "Write at least 10 characters.");
        if (a.answer.length > ANSWER_MAX) return fail("answer", `Use ${ANSWER_MAX} characters or fewer.`);
        return done({ status: "answered", answer: a.answer });
      case "suggest":
        if (!z.uuid().safeParse(a.suggestedId).success) return fail("suggestedId", "Choose a graduate.");
        return done({ status: "suggested", suggested_id: a.suggestedId });
      case "time":
        return done({ status: "time_offered" });
      case "no":
        return done({ status: "declined" });
    }
  });

/** A graduate's switch for written help. */
export const helpSettingsSchema = z
  .object({
    accepting: z
      .string()
      .nullish()
      .transform((value) => value === "on"),
    perMonth: z
      .string({ error: "Choose a number from 1 to 20." })
      .regex(/^(20|1\d|[1-9])$/, { error: "Choose a number from 1 to 20." })
      .transform(Number),
  })
  .transform((s) => ({ accepting: s.accepting, per_month: s.perMonth }));

/** "Was this useful?", asked of the student once. */
export const usefulSchema = z
  .object({ requestId: idField, useful: z.enum(["yes", "no"]) })
  .transform((u) => ({ id: u.requestId, useful: u.useful === "yes" }));
