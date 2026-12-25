import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { Ambient } from "@/components/motion/ambient";
import { RisingWords } from "@/components/ui/rising";

import { DisplayControls } from "./display-controls";
import { GlassBar } from "./glass-bar";
import { SkipLink } from "./skip-link";
import { PushGuard } from "./push-guard";

/**
 * Sign-in, sign-up and password pages. From lg the campus photo takes the left half; below that
 * the form has the whole screen. The page supplies its own h1 and form.
 */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-full flex-1 lg:grid-cols-2">
      <SkipLink />
      <PushGuard />
      <aside className="relative hidden overflow-hidden bg-[#061713] lg:sticky lg:top-0 lg:block lg:h-svh">
        <Image
          src="/brand/campus-aerial.webp"
          alt=""
          fill
          // Lazy, so a phone, where this half is not shown, does not download the photo.
          fetchPriority="high"
          sizes="50vw"
          className="ken-burns object-cover object-[56%_52%] opacity-85"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(6_23_19/0.72)_0%,rgb(6_23_19/0.34)_40%,rgb(6_23_19/0.88)_78%,rgb(6_23_19/0.96)_100%)]" />
        <div className="relative z-10 flex h-full flex-col justify-between p-12 text-[#f5fbf6]">
          <Link href="/" className="flex items-center gap-3 self-start text-[#f5fbf6] no-underline hover:no-underline">
            <Image
              src="/brand/logos/logo-compact-horizontal.png"
              alt="IIUC Connect"
              width={1200}
              height={400}
              sizes="144px"
              className="h-12 w-auto"
            />
          </Link>
          <div className="max-w-md">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#9bf6bd] uppercase">
              IIUC · CSE community
            </p>
            <p className="mt-3 text-3xl leading-tight font-extrabold">
              <RisingWords text="Students and graduates of IIUC," />{" "}
              <span className="display-script">
                <RisingWords text="in one verified place." />
              </span>
            </p>
            <p className="mt-3 text-base leading-7 text-[#e4f0ea]">
              Every member sends proof of their IIUC affiliation, and an admin checks it, before other members can find them.
            </p>
            <ul className="cascade mt-6 flex flex-col gap-3 text-sm text-[#e4f0ea]">
              {[
                "Find verified graduates by skill, company or role",
                "Ask a written question or book a 15–30 minute mentoring slot",
                "Apply to alumni-posted jobs with an optional CV",
              ].map((line) => (
                <li key={line} className="flex items-center gap-3">
                  <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-[#9bf6bd]" />
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>

      <div className="page-glow relative isolate flex flex-col overflow-hidden bg-background px-4 pt-24 pb-10 sm:px-10 lg:pt-8">
        <Ambient contained />
        <div className="hidden justify-end lg:flex"><DisplayControls /></div>
        <header className="pointer-events-none fixed inset-x-0 top-0 z-30 lg:hidden">
          <GlassBar className="justify-between text-white">
            <Link href="/" className="wordmark flex min-h-11 items-center gap-2.5">
              <Image
                src="/brand/logos/logo-compact-horizontal.png"
                alt="IIUC Connect"
                width={1200}
                height={400}
                sizes="144px"
                className="h-11 w-auto"
              />
            </Link>
            <DisplayControls />
          </GlassBar>
        </header>
        <main
          id="main"
          className="m-auto my-6 flex w-full max-w-[27.5rem] flex-col gap-6 rounded-3xl border border-border bg-surface/90 p-6 shadow-card sm:p-9 lg:my-auto"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
