import { LinkButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";

/** What an unverified member sees where a feature is for verified members: why, and the way there. */
export function VerifyFirst({ title, description }: { title: string; description: string }) {
  return (
    <EmptyState
      icon="shield-check"
      title={title}
      description={description}
      action={<LinkButton href="/verify">Verify your affiliation</LinkButton>}
    />
  );
}
