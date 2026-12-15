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
      <button
        type="submit"
        className={
          labelled
            ? "button button-quiet min-h-11 w-full px-4 text-sm"
            : "group press inline-flex h-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-transparent px-3 text-sm font-semibold text-foreground transition-[background-color,border-color,padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white/30 hover:bg-white/10 hover:px-4 focus-visible:border-white/30 focus-visible:bg-white/10 focus-visible:px-4"
        }
      >
        <Icon name="logout" className="size-5 shrink-0" />
        <span
          className={
            labelled
              ? undefined
              : "max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-[max-width,opacity,margin] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:ml-2 group-hover:max-w-20 group-hover:opacity-100 group-focus-visible:ml-2 group-focus-visible:max-w-20 group-focus-visible:opacity-100"
          }
        >
          Sign out
        </span>
      </button>
    </form>
  );
}
