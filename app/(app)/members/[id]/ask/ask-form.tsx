"use client";

import Link from "next/link";
import { useActionState, useId, useState } from "react";

import { ErrorSummary } from "@/components/form/error-summary";
import { FormSection } from "@/components/form/section";
import type { HelpField, HelpFormState } from "@/lib/help/form-state";
import { HELP_KINDS, LINK_MAX, QUESTION_MAX, kindOf } from "@/lib/help/schemas";

import { Field, aria } from "../../../field";
import { sendHelpRequest } from "../../../sessions/help-actions";

const initialState: HelpFormState = { status: "idle" };

/** A student's request: what it is about, one or two questions, and how to answer. */
export function AskForm({ graduateId }: { graduateId: string }) {
  const [state, formAction, pending] = useActionState(sendHelpRequest, initialState);
  const id = useId();
  const err = (f: HelpField) => state.fieldErrors?.[f]?.[0];
  const [picked, setPicked] = useState(state.values?.kind ?? HELP_KINDS[0]!.value);
  const kind = kindOf(picked);
  const talk = state.values?.talk ?? "write";

  return (
    <form action={formAction} className="form-card">
      <input type="hidden" name="graduateId" value={graduateId} />
      <ErrorSummary
        message={state.message}
        errors={state.fieldErrors}
        fields={[
          ["kind", `${id}-kind`, "What is it about?"],
          ["question1", `${id}-q1`, kind.question1],
          ["question2", `${id}-q2`, kind.question2],
          ["link", `${id}-link`, "A link"],
          ["talk", `${id}-talk`, "How should they answer?"],
        ]}
      />

      <FormSection title="What is it about?" note="The two questions change with your choice." group>
        <div className="grid gap-3 sm:grid-cols-2">
          {HELP_KINDS.map((k, index) => (
            <label key={k.value} className="choice">
              <input
                id={index === 0 ? `${id}-kind` : undefined}
                type="radio"
                name="kind"
                value={k.value}
                defaultChecked={picked === k.value}
                onChange={() => setPicked(k.value)}
              />
              {k.label}
            </label>
          ))}
        </div>
        {err("kind") ? <p className="text-sm font-semibold text-danger">{err("kind")}</p> : null}
      </FormSection>

      <FormSection title="Your questions" note="Say enough that it can be answered in one go.">
        <Field id={`${id}-q1`} label={kind.question1} hint={`10 to ${QUESTION_MAX} characters.`} error={err("question1")}>
          <textarea
            id={`${id}-q1`}
            name="question1"
            rows={4}
            maxLength={QUESTION_MAX}
            defaultValue={state.values?.question1}
            {...aria(`${id}-q1`, err("question1"), true)}
            className="field py-3"
          />
        </Field>
        <Field id={`${id}-q2`} label={kind.question2} optional error={err("question2")}>
          <textarea
            id={`${id}-q2`}
            name="question2"
            rows={3}
            maxLength={QUESTION_MAX}
            defaultValue={state.values?.question2}
            {...aria(`${id}-q2`, err("question2"), false)}
            className="field py-3"
          />
        </Field>
        <Field id={`${id}-link`} label="A link" optional hint="One https link, such as your CV. Check that they can open it." error={err("link")}>
          <input
            id={`${id}-link`}
            name="link"
            type="url"
            inputMode="url"
            maxLength={LINK_MAX}
            placeholder="https://"
            defaultValue={state.values?.link}
            {...aria(`${id}-link`, err("link"), true)}
            className="field"
          />
        </Field>
      </FormSection>

      <FormSection title="How should they answer?" note="They may still answer another way." group>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="choice">
            <input id={`${id}-talk`} type="radio" name="talk" value="write" defaultChecked={talk === "write"} />
            An answer in writing is enough
          </label>
          <label className="choice">
            <input type="radio" name="talk" value="talk" defaultChecked={talk === "talk"} />
            I would like to talk
          </label>
        </div>
        {err("talk") ? <p className="text-sm font-semibold text-danger">{err("talk")}</p> : null}
      </FormSection>

      <div className="form-footer form-pin">
        <Link href={`/members/${graduateId}`} className="button button-quiet">
          Cancel
        </Link>
        <button type="submit" disabled={pending} className="button button-primary">
          {pending ? "Sending…" : "Send the request"}
        </button>
      </div>
    </form>
  );
}
