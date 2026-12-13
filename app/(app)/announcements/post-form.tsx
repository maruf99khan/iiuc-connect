"use client";

import { useActionState, useId } from "react";

import { Alert } from "@/components/ui/feedback";
import type { AnnouncementFormState } from "@/lib/announcements/schema";

import { Field, aria } from "../field";

import { postAnnouncement } from "./actions";

const idle: AnnouncementFormState = { status: "idle" };

export function PostForm() {
  const [state, action, pending] = useActionState(postAnnouncement, idle);
  const id = useId();
  const titleError = state.fieldErrors?.title;
  const bodyError = state.fieldErrors?.body;

  return (
    <form action={action} className="flex flex-col gap-5">
      {state.status === "sent" ? <Alert tone="success">Posted.</Alert> : null}
      {state.message ? <Alert tone="danger">{state.message}</Alert> : null}
      <Field id={`${id}-title`} label="Title" hint="3 to 120 characters." error={titleError}>
        <input
          id={`${id}-title`}
          name="title"
          required
          minLength={3}
          maxLength={120}
          defaultValue={state.values?.title}
          {...aria(`${id}-title`, titleError, true)}
          className="field"
        />
      </Field>
      <Field id={`${id}-body`} label="Announcement" hint="Up to 2,000 characters. Every verified member can read it." error={bodyError}>
        <textarea
          id={`${id}-body`}
          name="body"
          required
          rows={4}
          maxLength={2000}
          defaultValue={state.values?.body}
          {...aria(`${id}-body`, bodyError, true)}
          className="field py-3"
        />
      </Field>
      <button type="submit" disabled={pending} className="button button-primary self-start">
        {pending ? "Posting…" : "Post"}
      </button>
    </form>
  );
}
