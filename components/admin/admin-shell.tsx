"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import { DisplayControls } from "@/components/shell/display-controls";
import { SignOutButton } from "@/components/shell/sign-out-button";
import { Icon, type IconName } from "@/components/ui/icons";
import { cn } from "@/lib/ui/cn";

export type AdminCounts = {
  verifications?: number | null;
  events?: number | null;
  reports?: number | null;
  suspended?: number | null;
};

type NavItem = {
  href: string;
  label: string;
  icon: IconName;
  exact?: boolean;
  countKey?: keyof AdminCounts;
};

const NAV_ITEMS: NavItem[] = [
  { href: "/admin", label: "Overview", icon: "shield-check", exact: true },
  { href: "/admin/verifications", label: "Verifications", icon: "check", countKey: "verifications" },
  { href: "/admin/directory", label: "Student Directory", icon: "users" },
  { href: "/admin/events", label: "Events", icon: "calendar", countKey: "events" },
  { href: "/admin/reports", label: "Reports", icon: "alert", countKey: "reports" },
  { href: "/admin/suspended", label: "Suspended", icon: "x", countKey: "suspended" },
  { href: "/admin/audit", label: "Audit Trail", icon: "clock" },
];

export function AdminShell({ children, counts }: { children: ReactNode; counts?: AdminCounts }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  const closeMobile = useCallback((restoreFocus = false) => {
    setMobileOpen(false);
    if (restoreFocus) menuButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    drawerRef.current?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
    const media = window.matchMedia("(min-width: 768px)");
    const onResize = () => { if (media.matches) closeMobile(); };
    media.addEventListener("change", onResize);
    return () => media.removeEventListener("change", onResize);
  }, [mobileOpen, closeMobile]);

  const isActive = (item: NavItem) =>
    item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);

  const navLinks = (onSelect?: () => void) => (
    <nav aria-label="Admin navigation" className="flex flex-1 flex-col gap-1">
      {NAV_ITEMS.map((item) => {
        const active = isActive(item);
        const count = item.countKey ? counts?.[item.countKey] : undefined;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onSelect}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-11 items-center gap-3 rounded-[12px] px-3 text-sm font-medium no-underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60",
              active
                ? "bg-brand/15 font-semibold text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                : "text-muted hover:bg-surface-2 hover:text-foreground",
            )}
          >
            <Icon name={item.icon} className={cn("size-4 shrink-0", active ? "text-brand" : "text-muted")} />
            <span className="min-w-0 flex-1 truncate">{item.label}</span>
            {typeof count === "number" && count > 0 ? (
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-brand/20 px-1.5 py-0.5 font-mono text-[11px] font-bold text-brand tabular-nums">
                {count}
              </span>
            ) : count === null ? (
              <span
                title="Count unavailable"
                className="inline-flex min-w-5 shrink-0 items-center justify-center rounded-full bg-danger/15 px-1.5 py-0.5 font-mono text-[11px] font-bold text-danger"
              >
                <span aria-hidden="true">?</span>
                <span className="sr-only">Count unavailable</span>
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col overflow-y-auto border-r border-border bg-surface/80 p-4 md:sticky md:top-0 md:flex md:h-dvh">
        <div className="mb-6 flex items-center gap-2.5 px-2 pt-1">
          <Image src="/brand/logos/logo-symbol-master.png" alt="" width={32} height={32} className="logo-dark size-8 shrink-0" />
          <Image src="/brand/logos/logo-symbol-light.png" alt="" width={32} height={32} className="logo-light size-8 shrink-0" />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-foreground">IIUC Connect</p>
            <p className="text-[11px] font-semibold tracking-wide text-brand uppercase">Admin Panel</p>
          </div>
        </div>

        {navLinks()}

        <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
          <Link
            href="/dashboard"
            className="flex min-h-11 items-center gap-2.5 rounded-xl px-3 text-sm font-medium text-muted no-underline transition-colors hover:bg-surface-2 hover:text-foreground"
          >
            <Icon name="arrow-left" className="size-4 shrink-0" />
            <span>Back to Member App</span>
          </Link>
          <div className="flex items-center justify-between px-2">
            <div className="flex"><DisplayControls /></div>
            <SignOutButton />
          </div>
        </div>
      </aside>

      {/* Mobile Header + Anchored Drawer */}
      <div
        className="sticky top-0 z-30 md:hidden"
        onKeyDown={(event) => {
          if (mobileOpen && event.key === "Escape") closeMobile(true);
        }}
        onBlur={(event) => {
          if (mobileOpen && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) closeMobile();
        }}
      >
        <header className="relative z-20 flex items-center justify-between border-b border-border bg-surface/95 px-4 py-2.5 backdrop-blur">
          <Link href="/admin" className="flex items-center gap-2 no-underline">
            <Image src="/brand/logos/logo-symbol-master.png" alt="" width={26} height={26} className="logo-dark size-6.5 shrink-0" />
            <Image src="/brand/logos/logo-symbol-light.png" alt="" width={26} height={26} className="logo-light size-6.5 shrink-0" />
            <span className="text-sm font-bold text-foreground">Admin Panel</span>
          </Link>
          <div className="flex items-center gap-1">
            <Link
              href="/dashboard"
              className="inline-flex min-h-11 items-center rounded-lg px-2.5 text-xs font-medium text-muted no-underline hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
            >
              Member App
            </Link>
            <button
              ref={menuButtonRef}
              type="button"
              aria-expanded={mobileOpen}
              aria-controls={mobileOpen ? "admin-mobile-drawer" : undefined}
              aria-label={mobileOpen ? "Close admin menu" : "Open admin menu"}
              onClick={() => setMobileOpen((open) => !open)}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border bg-background text-sm font-semibold text-foreground transition-colors hover:border-brand/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
            >
              {mobileOpen ? (
                <Icon name="x" className="size-4" />
              ) : (
                <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </button>
          </div>
        </header>

        {mobileOpen ? (
          <>
            <div
              aria-hidden="true"
              onClick={() => closeMobile(true)}
              className="fixed inset-0 z-10 animate-[fade-in_160ms_ease-out] bg-black/50"
            />
            <div
              id="admin-mobile-drawer"
              ref={drawerRef}
              className="absolute inset-x-0 top-full z-20 max-h-[calc(100dvh-100%)] animate-[rise-in_180ms_ease-out] overflow-y-auto overscroll-contain border-b border-border bg-surface p-4 shadow-2xl"
            >
              {navLinks(() => setMobileOpen(false))}
              <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                <div className="flex"><DisplayControls /></div>
                <SignOutButton />
              </div>
            </div>
          </>
        ) : null}
      </div>

      {/* Main Workspace */}
      <main id="main" className="mx-auto flex w-full min-w-0 max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-8 sm:py-8">
        {children}
      </main>
    </div>
  );
}
