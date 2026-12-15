"use client";

import { useActionState } from "react";

import { Alert } from "@/components/ui/feedback";

import { setPoster, type PosterFormState } from "./admin-actions";

const initialState: PosterFormState = { status: "idle" };

/** Interactive toggle with inline error feedback for granting or revoking graduate announcement rights. */
export function PosterSwitchForm({ userId, allowed }: { userId: string; allowed: boolean }) {
  const [state, action, pending] = useActionState(setPoster, initialState);

  return (
    <form
      action={action}
      className="flex flex-col items-start gap-3 rounded-2xl border border-border bg-surface p-6 lg:col-start-2"
    >
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="allow" value={allowed ? "0" : "1"} />
      <p>{allowed ? "This graduate may post announcements." : "This graduate may not post announcements."}</p>
      {state.status === "error" && state.message ? <Alert tone="danger">{state.message}</Alert> : null}
      <button type="submit" disabled={pending} aria-busy={pending} className="button button-quiet min-h-11">
        {pending ? "Saving…" : allowed ? "Stop them posting" : "Let them post announcements"}
      </button>
    </form>
  );
}
