import { describe, expect, it } from "vitest";

import {
  HELP_KINDS,
  askSchema,
  helpAnswerSchema,
  helpSettingsSchema,
  isOver,
  usefulSchema,
} from "@/lib/help/schemas";
import { Constants } from "@/types/database.types";

const GRAD = "a1200000-0000-4000-8000-000000000001";
const ask = {
  graduateId: GRAD,
  kind: "cv",
  question1: "  Which job should this CV aim at?  ",
  question2: "",
  link: "",
  talk: "write",
};
const errorsOf = (result: { success: boolean; error?: { issues: { path: PropertyKey[] }[] } }) =>
  result.error?.issues.map((i) => String(i.path[0])) ?? [];

describe("HELP_KINDS", () => {
  it("covers exactly the kinds the database knows, each with its two questions", () => {
    expect(HELP_KINDS.map((k) => k.value)).toEqual([...Constants.public.Enums.help_kind]);
    for (const k of HELP_KINDS) {
      expect(k.question1.endsWith("?")).toBe(true);
      expect(k.question2.endsWith("?")).toBe(true);
    }
  });
});

describe("askSchema", () => {
  it("trims, and leaves out what was left empty", () => {
    expect(askSchema.parse(ask)).toEqual({
      graduate_id: GRAD,
      kind: "cv",
      question_1: "Which job should this CV aim at?",
      question_2: null,
      link: null,
      wants_talk: false,
    });
  });

  it("keeps a second question, a link and the wish to talk", () => {
    const parsed = askSchema.parse({
      ...ask,
      question2: "Is two pages too long?",
      link: "https://example.com/cv",
      talk: "talk",
    });
    expect(parsed.question_2).toBe("Is two pages too long?");
    expect(parsed.link).toBe("https://example.com/cv");
    expect(parsed.wants_talk).toBe(true);
  });

  it("asks for 10 to 500 characters, counted without the spaces around them", () => {
    expect(errorsOf(askSchema.safeParse({ ...ask, question1: "  short    " }))).toEqual(["question1"]);
    expect(errorsOf(askSchema.safeParse({ ...ask, question1: "a".repeat(501) }))).toEqual(["question1"]);
    expect(errorsOf(askSchema.safeParse({ ...ask, question2: "short" }))).toEqual(["question2"]);
  });

  it("takes only an https link", () => {
    expect(errorsOf(askSchema.safeParse({ ...ask, link: "http://example.com" }))).toEqual(["link"]);
    expect(errorsOf(askSchema.safeParse({ ...ask, link: "my cv" }))).toEqual(["link"]);
  });

  it("refuses an unknown kind and a missing choice", () => {
    expect(errorsOf(askSchema.safeParse({ ...ask, kind: "money" }))).toEqual(["kind"]);
    expect(errorsOf(askSchema.safeParse({ ...ask, talk: null }))).toEqual(["talk"]);
  });
});

describe("helpAnswerSchema", () => {
  const base = { requestId: GRAD, decision: "answer", answer: "", suggestedId: "" };

  it("saves a written answer", () => {
    expect(helpAnswerSchema.parse({ ...base, answer: " Start with one page. " })).toEqual({
      id: GRAD,
      change: { status: "answered", answer: "Start with one page." },
    });
  });

  it("needs the words for a written answer", () => {
    expect(errorsOf(helpAnswerSchema.safeParse(base))).toEqual(["answer"]);
    expect(errorsOf(helpAnswerSchema.safeParse({ ...base, answer: "a".repeat(2001) }))).toEqual(["answer"]);
  });

  it("ignores words typed under another choice", () => {
    expect(helpAnswerSchema.parse({ ...base, decision: "time", answer: "typed and left" }).change).toEqual({
      status: "time_offered",
    });
    expect(helpAnswerSchema.parse({ ...base, decision: "no" }).change).toEqual({ status: "declined" });
  });

  it("needs a name to suggest someone", () => {
    expect(errorsOf(helpAnswerSchema.safeParse({ ...base, decision: "suggest" }))).toEqual(["suggestedId"]);
    expect(helpAnswerSchema.parse({ ...base, decision: "suggest", suggestedId: GRAD }).change).toEqual({
      status: "suggested",
      suggested_id: GRAD,
    });
  });

  it("needs a choice", () => {
    expect(errorsOf(helpAnswerSchema.safeParse({ ...base, decision: null }))).toEqual(["decision"]);
  });
});

describe("helpSettingsSchema", () => {
  it("reads the switch and the number", () => {
    expect(helpSettingsSchema.parse({ accepting: "on", perMonth: "20" })).toEqual({
      accepting: true,
      per_month: 20,
    });
    expect(helpSettingsSchema.parse({ accepting: null, perMonth: "1" }).accepting).toBe(false);
  });

  it("keeps the number between 1 and 20", () => {
    for (const perMonth of ["0", "21", "4.5", ""]) {
      expect(helpSettingsSchema.safeParse({ accepting: "on", perMonth }).success).toBe(false);
    }
  });
});

describe("usefulSchema", () => {
  it("takes yes or no", () => {
    expect(usefulSchema.parse({ requestId: GRAD, useful: "no" })).toEqual({ id: GRAD, useful: false });
    expect(usefulSchema.safeParse({ requestId: GRAD, useful: "maybe" }).success).toBe(false);
  });
});

describe("isOver", () => {
  const now = Date.parse("2026-12-10T12:00:00Z");

  it("is true from the end of the seven days, before the hourly job has run", () => {
    expect(isOver("2026-12-10T12:00:00Z", now)).toBe(true);
    expect(isOver("2026-12-10T12:00:01Z", now)).toBe(false);
  });
});
