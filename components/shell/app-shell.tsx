import Image from "next/image";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";

import { UnreadCount } from "@/app/(app)/unread-count";
import { DisplayControls } from "./display-controls";
import { Icon } from "@/components/ui/icons";
import { getCurrentUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { isVerified } from "@/lib/verification/status";

import { CommandPalette } from "./command-palette";
import { AccountMenu, IconLink } from "./nav-links";
import { OneMemberPerTab } from "./one-member-per-tab";
import { PushGuard } from "./push-guard";
import { SkipLink } from "./skip-link";
import { NavigationMode } from "./navigation-mode";
import "./member-shell.css";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell relative isolate flex min-h-dvh flex-1 flex-col overflow-x-clip bg-background">
      <SkipLink />
      <PushGuard />
      <header className="member-header">
        <Link href="/dashboard" className="studio-brand">
          <Image src="/brand/logos/logo-symbol-master.png" alt="" width={44} height={44} priority className="logo-dark" />
          <Image src="/brand/logos/logo-symbol-light.png" alt="" width={44} height={44} priority className="logo-light" />
          <span>IIUC <b>Connect</b></span>
        </Link>
        <Suspense fallback={<div className="flex-1" />}>
          <Navigation />
        </Suspense>
      </header>
      <Suspense fallback={null}>
        <Member />
      </Suspense>
      <main id="main" className="member-main flex flex-1 flex-col gap-7 sm:gap-8">{children}</main>
    </div>
  );
}

async function Navigation() {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { data: profile, error } = user
    ? await supabase.from("profiles").select("full_name, verification_status, role").eq("id", user.id).maybeSingle()
    : { data: null, error: null };
  if (error) console.error("Member navigation failed:", error.code);
  const name = profile?.full_name ?? undefined;
  const unread = <Suspense fallback={null}><UnreadCount /></Suspense>;
  return (
    <>
      <NavigationMode verified={!!profile && isVerified(profile.verification_status)} name={name} unread={unread} />
      <div className="member-tools">
        <DisplayControls />
        <CommandPalette iconOnly />
        <IconLink href="/notifications" className="display-control relative text-muted no-underline">
          <Icon name="bell" className="size-5" />
          <span className="sr-only">Notifications</span>
          {unread}
        </IconLink>
        <AccountMenu name={name} admin={profile?.role === "admin"} />
      </div>
    </>
  );
}

async function Member() {
  const user = await getCurrentUser();
  return user ? <OneMemberPerTab id={user.id} /> : null;
}
