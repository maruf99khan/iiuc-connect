"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";

import { useSlider } from "@/components/motion/flow";
import { Icon, type IconName } from "@/components/ui/icons";
import { cn } from "@/lib/ui/cn";

import { SignOutButton } from "./sign-out-button";

type Item = { href: string; label: string; tab: string; icon: IconName; match: string[] };

const items: Item[] = [
  { href: "/dashboard", label: "Home", tab: "Home", icon: "home", match: ["/dashboard"] },
  { href: "/directory", label: "Network", tab: "Network", icon: "users", match: ["/directory", "/members"] },
  { href: "/sessions", label: "Mentoring", tab: "Mentoring", icon: "calendar", match: ["/sessions"] },
  { href: "/events", label: "Events", tab: "Events", icon: "calendar", match: ["/events"] },
  { href: "/jobs", label: "Jobs", tab: "Jobs", icon: "briefcase", match: ["/jobs"] },
];

const profile: Item = { href: "/profile", label: "Profile", tab: "Profile", icon: "user", match: ["/profile", "/verify"] };

const isActive = (pathname: string, item: Item) =>
  item.match.some((m) => pathname === m || pathname.startsWith(`${m}/`));

/**
 * Features shown in the Explore menu, sorted by importance.
 * Excludes Home (top nav), Notifications (header bell icon), and Profile (header user icon / mobile tab)
 * so nothing already on the navbar is duplicated inside Explore.
 */
const explore: { href: string; label: string; icon: IconName; text: string; match: string[]; fullRow?: boolean }[] = [
  { href: "/directory", label: "Network", icon: "users", text: "Find verified students and graduates", match: ["/directory", "/members"] },
  { href: "/sessions", label: "Mentoring", icon: "clock", text: "Book or offer short sessions", match: ["/sessions"] },
  { href: "/jobs", label: "Jobs", icon: "briefcase", text: "Jobs posted by graduates", match: ["/jobs"] },
  { href: "/events", label: "Events", icon: "calendar", text: "Workshops and meetings for your batch", match: ["/events"] },
  { href: "/chat", label: "Chat", icon: "chat", text: "Your section and batch, men and women apart", match: ["/chat"] },
  { href: "/announcements", label: "Announcements", icon: "bell", text: "News from admins and chosen graduates", match: ["/announcements"] },
  { href: "/verify", label: "Verification", icon: "check", text: "Send proof of your IIUC affiliation", match: ["/verify"], fullRow: true },
];

const linkClass = (active: boolean) =>
  cn(
    "inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold no-underline transition-colors duration-200 lg:px-4",
    active
      ? "bg-accent text-on-brand group-data-[ready=true]/nav:bg-transparent"
      : "text-foreground hover:bg-white/10",
  );

/** Open state of a menu button: closed by Escape, a press outside, or moving to another page. */
function useMenu(menu: RefObject<HTMLElement | null>) {
  const pathname = usePathname();
  // Remembers the page the menu was opened on, so moving to another page closes it.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;

  useEffect(() => {
    if (!open) return;
    const away = (event: PointerEvent) => {
      if (!menu.current?.contains(event.target as Node)) setOpenAt(null);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpenAt(null);
      menu.current?.querySelector<HTMLElement>("button")?.focus();
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", escape);
    };
  }, [open, menu]);

  return {
    open,
    openMenu: () => setOpenAt(pathname),
    toggle: () => setOpenAt(open ? null : pathname),
    close: () => setOpenAt(null),
  };
}

function ExploreList({
  id,
  className,
  columns = 1,
  onFollow,
  children,
}: {
  id: string;
  className: string;
  columns?: 1 | 2;
  onFollow: () => void;
  /** A last row that is not a link: Sign out, in the phone menu. */
  children?: ReactNode;
}) {
  const pathname = usePathname();
  return (
    <ul
      id={id}
      className={cn(
        "grid max-h-[calc(100dvh-11rem)] gap-1 overflow-y-auto rounded-2xl border border-white/20 bg-surface p-2 shadow-lift",
        columns === 2 ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1",
        className,
      )}
    >
      {explore.map((item) => {
        const active = item.match.some((m) => pathname === m || pathname.startsWith(`${m}/`));
        return (
          <li
            key={item.href}
            className={cn(columns === 2 && item.fullRow && "md:col-span-2 md:border-t md:border-border md:pt-1")}
          >
            <Link
              href={item.href}
              // Followed: shut, so it is not found open on the way back to this page.
              onClick={onFollow}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-11 min-w-0 items-start gap-3 rounded-xl p-3 no-underline hover:bg-white/10 @max-[15rem]:px-2",
                active && "bg-white/10 ring-1 ring-brand ring-inset",
              )}
            >
              {/* With large text on a phone the words need the room the icon takes. */}
              <Icon name={item.icon} className="mt-0.5 size-5 shrink-0 text-brand @max-[15rem]:hidden" />
              <span className="flex min-w-0 flex-col break-words">
                <span className="font-semibold text-foreground">{item.label}</span>
                <span className="text-sm text-muted max-md:sr-only">{item.text}</span>
              </span>
            </Link>
          </li>
        );
      })}
      {children ? <li className="border-t border-border pt-2">{children}</li> : null}
    </ul>
  );
}

/** Below md: every part of the site, for the pages the tab bar has no place for. */
export function PhoneMenu() {
  const menu = useRef<HTMLDivElement>(null);
  const { open, toggle, close } = useMenu(menu);
  const pathname = usePathname();
  // Pages with no tab and no header icon: the menu button stands for them, as Explore does above md.
  const here = ["/events", "/chat", "/announcements"].some((m) => pathname === m || pathname.startsWith(`${m}/`));
  return (
    <div ref={menu} className="md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="all-menu"
        onClick={toggle}
        data-current={here ? "true" : undefined}
        className={cn(
          "press inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-foreground hover:bg-white/10",
          here && "bg-white/15 ring-2 ring-brand ring-inset",
        )}
      >
        <Icon name={open ? "x" : "menu"} className="size-6" />
        <span className="sr-only">Menu</span>
      </button>
      {open ? (
        <nav aria-label="All pages">
          {/* Placed against the header bar, so it has the whole width of a small phone. */}
          <ExploreList id="all-menu" onFollow={close} className="absolute top-full right-0 left-0 z-40 mt-2">
            <SignOutButton labelled />
          </ExploreList>
        </nav>
      ) : null}
    </div>
  );
}

/**
 * Top navigation from md up: Home, an Explore menu that opens on hover (and click/keyboard)
 * in two columns sorted by importance, and the essentials (About, Help).
 */
export function TopNav({ className }: { className?: string }) {
  const pathname = usePathname();
  const nav = useRef<HTMLElement>(null);
  const menu = useRef<HTMLLIElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverOpened = useRef(false);
  const { open, openMenu, toggle, close } = useMenu(menu);
  const exploreActive = explore.some((item) => item.match.some((m) => pathname === m || pathname.startsWith(`${m}/`)));
  const homeActive = pathname === "/dashboard" || pathname.startsWith("/dashboard/");

  const clearCloseTimer = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  useEffect(() => clearCloseTimer, []);

  const handleMouseEnter = () => {
    clearCloseTimer();
    if (!open) {
      hoverOpened.current = true;
      openMenu();
    }
  };

  const handleMouseLeave = () => {
    clearCloseTimer();
    closeTimer.current = setTimeout(() => {
      hoverOpened.current = false;
      close();
    }, 150);
  };

  const handleClick = () => {
    clearCloseTimer();
    // Clicking right after a pointer hover pins the menu open instead of immediately closing it.
    if (open && hoverOpened.current) {
      hoverOpened.current = false;
      return;
    }
    hoverOpened.current = false;
    toggle();
  };

  const handleFollow = () => {
    clearCloseTimer();
    hoverOpened.current = false;
    close();
  };

  // The pill under the active link slides to the new link instead of the highlight jumping.
  useSlider(nav, '[data-current="true"]');

  return (
    <nav ref={nav} aria-label="Main" className={cn("group/nav relative isolate", className)}>
      <span aria-hidden="true" className="slider" />
      <ul className="relative flex items-center gap-1">
        <li>
          <Link
            href="/dashboard"
            aria-current={homeActive ? "page" : undefined}
            data-current={homeActive ? "true" : undefined}
            className={linkClass(homeActive)}
          >
            Home
          </Link>
        </li>
        <li
          ref={menu}
          className="relative"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          <button
            type="button"
            aria-expanded={open}
            aria-controls="explore-menu"
            data-current={exploreActive ? "true" : undefined}
            onClick={handleClick}
            className={cn(linkClass(exploreActive), "cursor-pointer")}
          >
            Explore
            <Icon name="chevron-down" className={cn("size-4 transition-transform duration-200", open && "rotate-180")} />
          </button>
          {/* Always mounted so CSS smoothly animates both open and close; inert/invisible hides it when closed. */}
          <div
            inert={!open}
            aria-hidden={!open}
            className={cn(
              "absolute top-full left-0 z-40 origin-top-left pt-3 transition-[opacity,transform,visibility] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]",
              open
                ? "pointer-events-auto visible translate-y-0 scale-100 opacity-100"
                : "pointer-events-none invisible -translate-y-1.5 scale-[0.97] opacity-0",
            )}
          >
            <ExploreList
              id="explore-menu"
              columns={2}
              onFollow={handleFollow}
              className="w-[min(34rem,calc(100vw-14rem))]"
            />
          </div>
        </li>
        {[
          { href: "/about", label: "About" },
          { href: "/help", label: "Help" },
        ].map((item) => (
          <li key={item.href}>
            <Link href={item.href} className={linkClass(false)}>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** An icon in the header that shows when its own page is the one open: a ring, not colour alone. */
export function IconLink({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  const current = usePathname() === href;
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={cn(className, "press", current && "bg-white/15 ring-2 ring-brand ring-inset")}
    >
      {children}
    </Link>
  );
}

/** Fixed bottom tab bar below md: five places, thumb height, labelled. Phones reach Events from Home. */
export function TabBar() {
  const pathname = usePathname();
  const bar = useRef<HTMLElement>(null);
  useSlider(bar, '[aria-current="page"]');
  return (
    <nav
      ref={bar}
      aria-label="Main"
      className="@container fixed inset-x-0 bottom-0 z-30 border-t border-white/15 bg-surface/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
    >
      <span aria-hidden="true" className="slider slider-line @max-[19rem]:[translate:0_calc(var(--pill-h)-2px)]" />
      {/* With large text the five labels cannot share a row: two rows, words without icons. */}
      <ul className="mx-auto grid max-w-lg grid-cols-5 @max-[19rem]:grid-cols-3">
        {[...items.filter((item) => item.href !== "/events"), profile].map((item) => {
          const active = isActive(pathname, item);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "press relative flex min-h-16 @max-[19rem]:min-h-14 flex-col items-center justify-center gap-1 text-xs font-semibold no-underline",
                  active ? "text-brand" : "text-muted",
                )}
              >
                <Icon
                  name={item.icon}
                  className={cn(
                    "size-6 transition-transform duration-300 [transition-timing-function:var(--ease-out)] @max-[19rem]:hidden",
                    active && "-translate-y-0.5 scale-110 stroke-[2.25]",
                  )}
                />
                {item.tab}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
