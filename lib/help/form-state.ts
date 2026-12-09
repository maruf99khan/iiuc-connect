/** Shared by the written-help forms and the server actions behind them. */
export type HelpField =
  | "graduateId"
  | "kind"
  | "question1"
  | "question2"
  | "link"
  | "talk"
  | "requestId"
  | "decision"
  | "answer"
  | "suggestedId"
  | "accepting"
  | "perMonth";

export type HelpFormState = {
  status: "idle" | "error";
  message?: string;
  fieldErrors?: Partial<Record<HelpField, string[]>>;
  /** What the member typed, so a failed attempt does not wipe the form. */
  values?: Partial<Record<HelpField, string>>;
};
