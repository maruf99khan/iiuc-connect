"use client";

import { signOut } from "@/app/(auth)/actions";
import { Icon } from "@/components/ui/icons";
import { stopPush } from "@/lib/push/client";

/**
 * Signs out and loads a new document. A redirect inside the app would leave the pages already
 * loaded, chat messages among them, in this tab for whoever uses a shared computer next.
 */
/** `labelled` keeps the word beside the icon at every width, for a menu. */
export function SignOutButton({ labelled = false }: { labelled?: boolean }) {
  return (
    <form
      action={async () => {
        // The next person on a shared computer must not get this member's alerts.
        await stopPush().catch(() => {});
        await signOut();
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- the new document is the point
        window.location.assign("/");
      }}
    >
      <button type="submit" className={`button button-quiet min-h-11 px-3 text-sm md:px-4 ${labelled ? "w-full" : ""}`}>
        <Icon name="logout" />
        <span className={labelled ? undefined : "sr-only md:not-sr-only"}>Sign out</span>
      </button>
    </form>
  );
}
