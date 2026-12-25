"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Icon, type IconName } from "@/components/ui/icons";
import { cn } from "@/lib/ui/cn";

type NavItem = {
  href: string;
  label: string;
  icon: IconName;
  match: string[];
};

const WORKSPACE: readonly NavItem[] = [
  { href: "/dashboard", label: "Home", icon: "home", match: ["/dashboard"] },
  { href: "/directory", label: "Network", icon: "users", match: ["/directory", "/members"] },
  { href: "/sessions", label: "Mentoring", icon: "clock", match: ["/sessions"] },
  { href: "/chat", label: "Chat", icon: "chat", match: ["/chat"] },
  { href: "/jobs", label: "Jobs", icon: "briefcase", match: ["/jobs"] },
  { href: "/events", label: "Events", icon: "calendar", match: ["/events"] },
  { href: "/announcements", label: "Announcements", icon: "bell", match: ["/announcements"] },
];

const PERSONAL: readonly NavItem[] = [
  { href: "/profile", label: "My Profile", icon: "user", match: ["/profile"] },
  { href: "/notifications", label: "Notifications", icon: "bell", match: ["/notifications"] },
  { href: "/verify", label: "Verification", icon: "shield-check", match: ["/verify"] },
];

function isActive(pathname: string, item: NavItem) {
  return item.match.some((m) => pathname === m || pathname.startsWith(`${m}/`));
}

export function SidebarNav({ isAdmin }: { isAdmin?: boolean }) {
  const pathname = usePathname();

  const renderGroup = (title: string, list: readonly NavItem[]) => (
    <div className="flex flex-col gap-1">
      <p className="px-3 pb-1 text-[11px] font-bold tracking-[0.1em] text-muted/80 uppercase">{title}</p>
      {list.map((item) => {
        const active = isActive(pathname, item);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium no-underline transition-colors duration-150",
              active
                ? "bg-brand/12 font-semibold text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
                : "text-muted hover:bg-white/[0.05] hover:text-foreground",
            )}
          >
            {active ? (
              <span aria-hidden="true" className="absolute top-2 bottom-2 left-0 w-0.5 rounded-full bg-brand" />
            ) : null}
            <Icon name={item.icon} className={cn("size-4 shrink-0", active ? "text-brand" : "text-muted")} />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </div>
  );

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-border/75 bg-surface/85 px-3 py-4 backdrop-blur-xl md:sticky md:top-0 md:flex md:h-dvh">
      <Link href="/dashboard" className="mb-6 flex min-h-11 items-center gap-2.5 px-2 no-underline">
        <Image
          src="/brand/logos/logo-compact-horizontal.png"
          alt="IIUC Connect"
          width={1200}
          height={400}
          sizes="140px"
          priority
          className="h-9 w-auto"
        />
      </Link>

      <nav aria-label="Main navigation" className="flex flex-1 flex-col gap-6 overflow-y-auto pr-1">
        {renderGroup("Workspace", WORKSPACE)}
        {renderGroup("Personal", PERSONAL)}
      </nav>

      {isAdmin ? (
        <div className="mt-4 border-t border-border/75 pt-3">
          <Link
            href="/admin"
            className="flex min-h-11 items-center gap-2.5 rounded-xl border border-brand/30 bg-brand/10 px-3 text-sm font-semibold text-foreground no-underline transition-colors hover:bg-brand/20"
          >
            <Icon name="shield-check" className="size-4 shrink-0 text-brand" />
            <span>Admin Console</span>
          </Link>
        </div>
      ) : null}
    </aside>
  );
}
