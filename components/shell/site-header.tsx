import Image from "next/image";
import Link from "next/link";

import { SignInLink } from "./account-link";
import { DisplayControls } from "./display-controls";
import { GlassBar } from "./glass-bar";

/**
 * Top bar of the public pages (`GlassBar`). It offers only "Sign in", or
 * "Home" to a signed-in member: the landing page's one "Create an account" is in the hero.
 */
export function SiteHeader({ landing = false }: { landing?: boolean }) {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30">
      <GlassBar className="justify-between gap-4 [&_:focus-visible]:outline-white">
        <Link
          href="/"
          className="flex min-h-11 items-center gap-2.5 text-lg font-extrabold tracking-tight text-white no-underline hover:no-underline"
        >
          <Image
            src="/brand/logos/logo-compact-horizontal.png"
            alt="IIUC Connect"
            width={1200}
            height={400}
            sizes="144px"
            priority
            className="h-12 w-auto"
          />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1.5 text-white">
          <DisplayControls showTheme={!landing} />
          <SignInLink className="inline-flex min-h-11 items-center rounded-full border border-white/60 px-4 font-semibold text-white no-underline hover:bg-white/15 hover:no-underline sm:px-5" />
        </nav>
      </GlassBar>
    </header>
  );
}
