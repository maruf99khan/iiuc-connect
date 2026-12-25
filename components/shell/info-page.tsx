import type { ReactNode } from "react";

import { Ambient } from "@/components/motion/ambient";
import { Motif, type MotifName } from "@/components/ui/motif";

import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { SkipLink } from "./skip-link";

/**
 * Frame for the public reading pages (about, help, privacy, not found). Same glass bar and footer
 * as the landing page; the content sits in a wide column so each page can lay itself out.
 */
export function InfoPage({
  title,
  intro,
  motif,
  children,
}: {
  title: string;
  intro?: ReactNode;
  motif?: MotifName;
  children: ReactNode;
}) {
  return (
    <div className="relative isolate flex flex-1 flex-col bg-background">
      <SkipLink />
      <Ambient />
      <SiteHeader />
      <main id="main" className="page-glow flex-1 overflow-x-clip">
        <div className="mx-auto w-full max-w-6xl px-4 pt-24 pb-16 sm:px-6 sm:pt-28 sm:pb-24">
          <header className="page-enter max-w-3xl">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <h1 className="text-3xl leading-[1.08] font-extrabold text-ink sm:text-5xl">
                <span className="wipe-title">{title}</span>
              </h1>
              {motif ? <Motif name={motif} className="origin-left scale-[0.72]" /> : null}
            </div>
            {intro ? <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{intro}</p> : null}
          </header>
          {children}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
