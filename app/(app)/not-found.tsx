import { LinkButton } from "@/components/ui/button";
import { Page } from "@/components/ui/page";
import { PageHeader } from "@/components/ui/page-header";

/** A job, event or member that is gone, or not for this person. The same words for both. */
export default function NotFound() {
  return (
    <Page width="narrow">
      <PageHeader
        motif="broken"
        title="That page is not here"
        description="It may have been removed or closed, or the address may have a typo."
      />
      <div className="flex flex-wrap gap-3">
        <LinkButton href="/dashboard">Back to Home</LinkButton>
        <LinkButton href="/help" variant="quiet">
          Help and questions
        </LinkButton>
      </div>
    </Page>
  );
}
