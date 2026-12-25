"use client";

import { useActionState, useId } from "react";

import { ErrorSummary } from "@/components/form/error-summary";
import type { HelpField, HelpFormState } from "@/lib/help/form-state";

import { Field, aria } from "../field";

import { saveHelpSettings } from "./help-actions";

const initialState: HelpFormState = { status: "idle" };

/** A graduate's switch for written help and how many requests a month. It starts off. */
export function HelpSettingsForm({ settings }: { settings: { accepting: boolean; per_month: number } | null }) {
  const [state, formAction, pending] = useActionState(saveHelpSettings, initialState);
  const id = useId();
  const err = (f: HelpField) => state.fieldErrors?.[f]?.[0];
  const failed = state.status === "error";

  return (
    <form action={formAction} className="form-card">
      <ErrorSummary message={state.message} errors={state.fieldErrors} fields={[["perMonth", `${id}-per`, "Most requests in a month"]]} />
      <div className="form-pad">
        <div className="grid items-end gap-4 @[26rem]:grid-cols-2">
          <label className="choice justify-between">
            <span className="min-w-0 leading-snug">I answer written questions</span>
            <input
              type="checkbox"
              name="accepting"
              defaultChecked={failed ? state.values?.accepting === "on" : (settings?.accepting ?? false)}
            />
          </label>
          <Field id={`${id}-per`} label="Most requests in a month" error={err("perMonth")}>
            <select
              id={`${id}-per`}
              name="perMonth"
              defaultValue={state.values?.perMonth ?? String(settings?.per_month ?? 4)}
              {...aria(`${id}-per`, err("perMonth"), false)}
              className="field"
            >
              {Array.from({ length: 20 }, (_, i) => String(i + 1)).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </div>
      <div className="form-footer">
        <button type="submit" disabled={pending} className="button button-primary">
          {pending ? "Saving…" : "Save written help"}
        </button>
      </div>
    </form>
  );
}
