"use client";

import Link from "next/link";
import { useActionState, useId, useState } from "react";

import { ErrorSummary } from "@/components/form/error-summary";
import type { HelpField, HelpFormState } from "@/lib/help/form-state";
import { ANSWER_MAX } from "@/lib/help/schemas";

import { Field, aria } from "../../../field";
import { answerHelpRequest } from "../../help-actions";

const initialState: HelpFormState = { status: "idle" };

export type Candidate = { id: string; name: string; headline: string | null };

const CHOICES = [
  ["answer", "Answer in writing"],
  ["time", "Offer a time"],
  ["suggest", "Suggest someone else"],
  ["no", "Not now"],
] as const;

const SEND = { answer: "Send the answer", time: "Offer a time", suggest: "Send the suggestion", no: "Say not now" } as const;

/** The graduate's one answer: four choices, and only the fields the choice needs. */
export function AnswerForm({
  requestId,
  canOfferTime,
  candidates,
}: {
  requestId: string;
  /** null when it could not be checked; the same for candidates. */
  canOfferTime: boolean | null;
  candidates: Candidate[] | null;
}) {
  const [state, formAction, pending] = useActionState(answerHelpRequest, initialState);
  const id = useId();
  const err = (f: HelpField) => state.fieldErrors?.[f]?.[0];
  const [choice, setChoice] = useState<keyof typeof SEND>("answer");
  // What cannot be sent says why instead of failing after the press.
  const unknown = (choice === "time" && canOfferTime === null) || (choice === "suggest" && candidates === null);
  const stuck = (choice === "time" && !canOfferTime) || (choice === "suggest" && !candidates?.length);

  return (
    <form action={formAction} className="form-card">
      <input type="hidden" name="requestId" value={requestId} />
      <ErrorSummary
        message={state.message}
        errors={state.fieldErrors}
        fields={[
          ["decision", `${id}-decision`, "How do you want to answer?"],
          ["answer", `${id}-answer`, "Your answer"],
          ["suggestedId", `${id}-who`, "Who could help?"],
        ]}
      />
      <div className="form-pad">
        <fieldset>
          <legend className="mb-2 text-sm font-bold">How do you want to answer?</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {CHOICES.map(([value, label], index) => (
              <label key={value} className="choice">
                <input
                  id={index === 0 ? `${id}-decision` : undefined}
                  type="radio"
                  name="decision"
                  value={value}
                  defaultChecked={choice === value}
                  onChange={() => setChoice(value)}
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        {choice === "answer" ? (
          <Field id={`${id}-answer`} label="Your answer" hint={`10 to ${ANSWER_MAX} characters. A few lines are enough.`} error={err("answer")}>
            <textarea
              id={`${id}-answer`}
              name="answer"
              rows={7}
              maxLength={ANSWER_MAX}
              defaultValue={state.values?.answer}
              {...aria(`${id}-answer`, err("answer"), true)}
              className="field py-3"
            />
          </Field>
        ) : null}

        {unknown ? (
          <p role="alert" className="text-danger">
            We could not check this. Reload the page.
          </p>
        ) : null}

        {choice === "time" && !unknown ? (
          canOfferTime ? (
            <p className="text-muted">They are asked to book one of your open times. You still accept or decline it.</p>
          ) : (
            <p className="text-muted">
              You have no open times to offer. Under <Link href="/sessions#mentor-heading">mentor settings</Link>, take requests and
              add a weekly window.
            </p>
          )
        ) : null}

        {choice === "suggest" && !unknown ? (
          candidates && candidates.length > 0 ? (
            <Field
              id={`${id}-who`}
              label="Who could help?"
              hint="Graduates who take written questions. The student decides whether to ask."
              error={err("suggestedId")}
            >
              <select
                id={`${id}-who`}
                name="suggestedId"
                defaultValue={state.values?.suggestedId ?? ""}
                {...aria(`${id}-who`, err("suggestedId"), true)}
                className="field"
              >
                <option value="">Choose a graduate</option>
                {candidates.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                    {c.headline ? ` · ${c.headline.slice(0, 40)}` : ""}
                  </option>
                ))}
              </select>
            </Field>
          ) : (
            <p className="text-muted">No other graduate is taking written questions right now.</p>
          )
        ) : null}

        {choice === "no" ? (
          <p className="text-muted">No reason is asked. They read a short, kind sentence and a link to other graduates.</p>
        ) : null}
      </div>
      <div className="form-footer">
        <button type="submit" disabled={pending || stuck} className="button button-primary">
          {pending ? "Sending…" : SEND[choice]}
        </button>
      </div>
    </form>
  );
}
