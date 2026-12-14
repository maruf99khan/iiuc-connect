"use client";

import { useEffect } from "react";

import { LinkButton } from "@/components/ui/button";
import { Page } from "@/components/ui/page";
import { PageHeader } from "@/components/ui/page-header";

/** A signed-in page that fails keeps the bars around it, so there is a way on. */
export default function AppError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Page width="narrow">
      <PageHeader title="Something went wrong" description="That was a problem on our side, not yours. Trying again often fixes it." />
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => retry()} className="button button-primary">
          Try again
        </button>
        <LinkButton href="/dashboard" variant="quiet">
          Back to Home
        </LinkButton>
      </div>
      {error.digest ? <p className="text-sm text-muted">Reference: {error.digest}</p> : null}
    </Page>
  );
}
