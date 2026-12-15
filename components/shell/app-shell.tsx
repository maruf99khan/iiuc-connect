import Image from "next/image";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";

import { UnreadCount } from "@/app/(app)/unread-count";
import { Ambient } from "@/components/motion/ambient";
import { Icon } from "@/components/ui/icons";
import { getCurrentUser } from "@/lib/auth/session";

import { GlassBar } from "./glass-bar";
import { IconLink, PhoneMenu, TabBar, TopNav } from "./nav-links";
import { OneMemberPerTab } from "./one-member-per-tab";
import { PushGuard } from "./push-guard";
import { SignOutButton } from "./sign-out-button";
import { SkipLink } from "./skip-link";

const iconLink =
  "press relative inline-flex size-11 items-center justify-center rounded-full text-foreground no-underline transition-colors duration-300 hover:bg-white/10";

/**
 * The frame of every signed-in page: sticky glass bar (`GlassBar`), bottom tab bar on phones, one
 * wide content column that each page narrows with <Page>. Pages still check the session themselves; nothing here reads member data
 * except the unread count, which sits in its own Suspense boundary.
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell page-glow relative isolate flex min-h-full flex-1 flex-col overflow-x-clip bg-background">
      <Ambient />
      <SkipLink />
      <PushGuard />

      {/* Above the tab bar, or the phone menu runs under it with large text. */}
      {/* A fixed height, so the content does not move as the bar inside it gathers. */}
      <header className="pointer-events-none sticky top-0 z-40 h-20">
        <GlassBar className="glass-app @container relative gap-2">
          <Link href="/dashboard" className="wordmark flex min-h-11 shrink-0 items-center gap-2.5">
            <Image
              src="/brand/logos/logo-compact-horizontal.png"
              alt="IIUC Connect"
              width={1200}
              height={400}
              sizes="120px"
              priority
              className="h-10 w-auto md:max-lg:hidden @max-[15rem]:hidden"
            />
            <Image
              src="/brand/logos/logo-symbol-master.png"
              alt="IIUC Connect"
              width={1024}
              height={1024}
              sizes="32px"
              priority
              className="hidden size-8 md:max-lg:block @max-[15rem]:block"
            />
          </Link>
          {/* usePathname() is request-time data, so the active highlight streams in. */}
          <Suspense fallback={<div className="ml-2 hidden h-11 md:block lg:ml-6" />}>
            <TopNav className="ml-2 hidden md:block lg:ml-6" />
          </Suspense>

          <div className="ml-auto flex items-center gap-1">
            <Suspense fallback={<span className="size-11 md:hidden" />}>
              <PhoneMenu />
            </Suspense>
            {/* Which page is open is request-time data, like the highlight in the top navigation. */}
            {/* Until then the same links stand there unmarked, so the header never waits to be usable. */}
            <Suspense
              fallback={
                <Link href="/chat" className={`${iconLink} @max-[15rem]:hidden`}>
                  <Icon name="chat" className="size-6" />
                  <span className="tip">Chat</span>
                </Link>
              }
            >
              <IconLink href="/chat" className={`${iconLink} @max-[15rem]:hidden`}>
                <Icon name="chat" className="size-6" />
                <span className="tip">Chat</span>
              </IconLink>
            </Suspense>
            <Suspense
              fallback={
                <Link href="/notifications" className={`${iconLink} bell`}>
                  <Icon name="bell" className="size-6" />
                  <span className="tip">Notifications</span>
                </Link>
              }
            >
              <IconLink href="/notifications" className={`${iconLink} bell`}>
                <Icon name="bell" className="size-6" />
                <span className="tip">Notifications</span>
                <Suspense fallback={null}>
                  <UnreadCount />
                </Suspense>
              </IconLink>
            </Suspense>
            <Suspense
              fallback={
                <Link href="/profile" className={`${iconLink} max-md:hidden`}>
                  <Icon name="user" className="size-6" />
                  <span className="tip">Profile</span>
                </Link>
              }
            >
              <IconLink href="/profile" className={`${iconLink} max-md:hidden`}>
                <Icon name="user" className="size-6" />
                <span className="tip">Profile</span>
              </IconLink>
            </Suspense>
            {/* On a phone it is the last row of the menu, so the header holds two buttons. */}
            <div className="max-md:hidden">
              <SignOutButton />
            </div>
            <Suspense fallback={null}>
              <Member />
            </Suspense>
          </div>
        </GlassBar>
      </header>

      <main
        id="main"
        className="mx-auto flex w-full max-w-[75rem] flex-1 flex-col gap-8 px-4 pt-4 pb-28 sm:px-6 sm:pt-8 md:pb-12"
      >
        {children}
      </main>

      <Suspense fallback={<div className="fixed inset-x-0 bottom-0 z-30 h-16 border-t border-border bg-surface md:hidden" />}>
        <TabBar />
      </Suspense>
    </div>
  );
}

async function Member() {
  const user = await getCurrentUser();
  return user ? <OneMemberPerTab id={user.id} /> : null;
}
