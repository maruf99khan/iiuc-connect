"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from "react";

import { Icon, type IconName } from "@/components/ui/icons";
import { cn } from "@/lib/ui/cn";

import { reducedNow } from "@/components/motion/primitives";
import { SignOutButton } from "./sign-out-button";

type NavItem = {
  href: string;
  label: string;
  icon: IconName;
  match: string[];
};

const VERIFIED_ITEMS: readonly NavItem[] = [
  { href: "/dashboard", label: "Home", icon: "home", match: ["/dashboard"] },
  { href: "/directory", label: "Network", icon: "users", match: ["/directory", "/members"] },
  { href: "/sessions", label: "Mentoring", icon: "clock", match: ["/sessions"] },
  { href: "/chat", label: "Chat", icon: "chat", match: ["/chat"] },
  { href: "/jobs", label: "Jobs", icon: "briefcase", match: ["/jobs"] },
  { href: "/events", label: "Events", icon: "calendar", match: ["/events"] },
  { href: "/announcements", label: "Announcements", icon: "bell", match: ["/announcements"] },
];

const UNVERIFIED_ITEMS: readonly NavItem[] = [
  { href: "/dashboard", label: "Home", icon: "home", match: ["/dashboard"] },
  { href: "/profile", label: "Profile", icon: "user", match: ["/profile"] },
];

function isActive(pathname: string, item: NavItem) {
  return item.match.some((m) => pathname === m || pathname.startsWith(`${m}/`));
}

const MIN_BASE_W = 84;
const EXPANDED_W = 256;
const MAX_BULGE = 132;
const WAVE_SPREAD = 112;

function buildLiquidPath(height: number, baseW: number, waveY: number, bulge: number): string {
  const h = Math.max(220, height);
  const r = 28;
  const topRightX = Math.max(r, baseW - r);

  let d = `M ${r} 0 L ${topRightX} 0 C ${baseW - r * 0.45} 0 ${baseW} ${r * 0.45} ${baseW} ${r}`;

  const cy = Math.max(r + 24, Math.min(h - r - 24, waveY));
  const y1 = Math.max(r, cy - WAVE_SPREAD);
  const y2 = Math.min(h - r, cy + WAVE_SPREAD);
  const peakX = baseW + Math.max(0, bulge);
  const dyTop = cy - y1;
  const dyBot = y2 - cy;
  d += ` L ${baseW} ${y1}`;
  // Smooth, broad rounded wave crest (symmetric rounded nose even near top/bottom)
  d += ` C ${baseW} ${y1 + dyTop * 0.5} ${peakX} ${cy - Math.max(14, dyTop * 0.42)} ${peakX} ${cy}`;
  d += ` C ${peakX} ${cy + Math.max(14, dyBot * 0.42)} ${baseW} ${y2 - dyBot * 0.5} ${baseW} ${y2}`;
  d += ` L ${baseW} ${h - r}`;

  d += ` C ${baseW} ${h - r * 0.45} ${baseW - r * 0.45} ${h} ${topRightX} ${h}`;
  d += ` L ${r} ${h}`;
  d += ` C ${r * 0.45} ${h} 0 ${h - r * 0.45} 0 ${h - r}`;
  d += ` L 0 ${r}`;
  d += ` C 0 ${r * 0.45} ${r * 0.45} 0 ${r} 0 Z`;
  return d;
}

export function WaveDock({
  verified = true,
  memberName,
  unreadSlot,
}: {
  verified?: boolean;
  memberName?: string;
  unreadSlot?: ReactNode;
}) {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [dockHeight, setDockHeight] = useState(560);

  const dockRef = useRef<HTMLDivElement>(null);
  const glassRef = useRef<HTMLDivElement>(null);
  const svgPathRef = useRef<SVGPathElement>(null);
  // Unified slots: [0 = Search, 1..N = allItems, N+1 = Notifications, N+2 = Profile]
  const slotRefs = useRef<(HTMLElement | null)[]>([]);

  const anim = useRef({
    targetBulge: 0,
    currentBulge: 0,
    targetY: 280,
    currentY: 280,
    lastTime: 0,
    rafId: 0,
  });

  const allItems = useMemo<readonly NavItem[]>(
    () => (verified ? VERIFIED_ITEMS : UNVERIFIED_ITEMS),
    [verified],
  );

  const slotLabels = useMemo(
    () => ["Search", ...allItems.map((i) => i.label), "Notifications"],
    [allItems],
  );

  const baseW = expanded ? EXPANDED_W : MIN_BASE_W;
  const maxSvgW = Math.max(EXPANDED_W, MIN_BASE_W + MAX_BULGE) + 4;

  const paintPath = useCallback((h: number, w: number, y: number, b: number) => {
    const p = buildLiquidPath(h, w, y, b);
    if (glassRef.current) glassRef.current.style.clipPath = `path('${p}')`;
    if (svgPathRef.current) svgPathRef.current.setAttribute("d", p);
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty("--dock-w", expanded ? "17.5rem" : "6.25rem");
    return () => {
      document.documentElement.style.removeProperty("--dock-w");
    };
  }, [expanded]);

  useEffect(() => {
    const el = dockRef.current;
    if (!el) return;
    // Cancel any in-flight minimized hover spring so stale closures never overwrite expanded width
    if (anim.current.rafId) {
      cancelAnimationFrame(anim.current.rafId);
      anim.current.rafId = 0;
    }
    anim.current.targetBulge = 0;
    anim.current.currentBulge = 0;

    const syncHeight = () => {
      const h = Math.round(el.getBoundingClientRect().height);
      if (h > 100) {
        setDockHeight(h);
        paintPath(h, baseW, anim.current.currentY, 0);
      }
    };
    syncHeight();
    const ro = new ResizeObserver(syncHeight);
    ro.observe(el);
    return () => ro.disconnect();
  }, [baseW, expanded, paintPath]);

  const startSpring = useCallback(() => {
    if (anim.current.rafId) return;
    anim.current.lastTime = performance.now();
    const tick = (now: number) => {
      const s = anim.current;
      const dt = Math.min(0.05, Math.max(0.001, (now - s.lastTime) / 1000));
      s.lastTime = now;
      const factor = 1 - Math.exp(-9.5 * dt);

      s.currentBulge += (s.targetBulge - s.currentBulge) * factor;
      s.currentY += (s.targetY - s.currentY) * factor;

      const h = dockRef.current ? Math.round(dockRef.current.getBoundingClientRect().height) : dockHeight;
      paintPath(h, expanded ? EXPANDED_W : MIN_BASE_W, s.currentY, expanded ? 0 : s.currentBulge);

      const done =
        Math.abs(s.targetBulge - s.currentBulge) < 0.25 &&
        Math.abs(s.targetY - s.currentY) < 0.25;

      if (done) {
        s.currentBulge = s.targetBulge;
        s.currentY = s.targetY;
        paintPath(h, expanded ? EXPANDED_W : MIN_BASE_W, s.currentY, expanded ? 0 : s.currentBulge);
        s.rafId = 0;
      } else {
        s.rafId = requestAnimationFrame(tick);
      }
    };
    anim.current.rafId = requestAnimationFrame(tick);
  }, [dockHeight, expanded, paintPath]);

  useEffect(() => {
    const ref = anim.current;
    return () => {
      if (ref.rafId) cancelAnimationFrame(ref.rafId);
    };
  }, []);

  const handlePointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (expanded || reducedNow()) return;
      const dockEl = dockRef.current;
      if (!dockEl) return;
      const dockRect = dockEl.getBoundingClientRect();
      const pointerY = e.clientY - dockRect.top;

      let closestIdx: number | null = null;
      let minDist = Infinity;
      let closestCenterY = pointerY;

      slotRefs.current.forEach((el, idx) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const centerY = r.top - dockRect.top + r.height / 2;
        const dist = Math.abs(pointerY - centerY);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
          closestCenterY = centerY;
        }
      });

      if (closestIdx !== null && minDist < 42) {
        const label = slotLabels[closestIdx] ?? "";
        const dynamicBulge = Math.min(MAX_BULGE, Math.max(58, Math.round(label.length * 7.4 + 32)));
        setHoveredIdx(closestIdx);
        anim.current.targetY = closestCenterY;
        anim.current.targetBulge = dynamicBulge;
        startSpring();
      } else {
        setHoveredIdx(null);
        anim.current.targetBulge = 0;
        startSpring();
      }
    },
    [expanded, slotLabels, startSpring],
  );

  const handlePointerLeave = useCallback(() => {
    setHoveredIdx(null);
    anim.current.targetBulge = 0;
    startSpring();
  }, [startSpring]);

  const waveFor = (slotIdx: number) => {
    const isCrest = !expanded && hoveredIdx === slotIdx;
    let scale = 1;
    let shiftX = 0;
    if (!expanded && hoveredIdx !== null) {
      const dist = Math.abs(hoveredIdx - slotIdx);
      if (dist === 0) {
        scale = 1.35;
        shiftX = 20;
      } else if (dist === 1) {
        scale = 1.2;
        shiftX = 11;
      } else if (dist === 2) {
        scale = 1.09;
        shiftX = 4.5;
      } else if (dist === 3) {
        scale = 1.03;
        shiftX = 1.5;
      }
    }
    return { isCrest, scale, shiftX };
  };

  const searchWave = waveFor(0);
  // 1) Keep identical row heights in minimized & expanded states so dock height NEVER shifts
  const rowClass =
    "group relative flex h-10 items-center gap-3.5 rounded-[14px] px-3.5 text-sm font-medium no-underline transition-[transform,color,background-color] duration-500 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] will-change-transform";
  const notifIdx = allItems.length + 1;
  const notifWave = waveFor(notifIdx);

  return (
    <aside
      aria-label="Primary navigation dock"
      className="dark-art pointer-events-none fixed top-1/2 left-4 z-40 hidden -translate-y-1/2 pt-6 md:block"
      style={{ width: `${expanded ? EXPANDED_W + 4 : maxSvgW}px` }}
    >
      <div
        ref={dockRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="pointer-events-auto relative flex max-h-[calc(100dvh-5rem)] flex-col py-9"
        style={{ width: `${expanded ? EXPANDED_W : MIN_BASE_W + (hoveredIdx !== null ? MAX_BULGE : 0)}px` }}
      >
        {/* Frosted-glass liquid backdrop */}
        <div
          ref={glassRef}
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 backdrop-blur-xl backdrop-saturate-150 will-change-[clip-path,transform]",
            expanded ? "bg-[#0a2218]/94 shadow-[0_24px_60px_rgba(0,0,0,0.55)]" : "bg-[#0a2218]/80",
          )}
          style={{ width: `${maxSvgW}px`, transform: "translateZ(0)" }}
        />

        {/* Crisp specular glass rim */}
        <svg
          aria-hidden="true"
          width={maxSvgW}
          height={dockHeight}
          viewBox={`0 0 ${maxSvgW} ${dockHeight}`}
          className="pointer-events-none absolute top-0 left-0 overflow-visible"
        >
          <path
            ref={svgPathRef}
            fill="none"
            stroke="rgba(255, 255, 255, 0.16)"
            strokeWidth="1.25"
          />
        </svg>

        {/* Top Controls: Sidebar Toggle (Antigravity panel icon) + Search (wave-enabled) */}
        <div className="relative z-10 flex shrink-0 flex-col gap-1.5 px-3 pb-2">
          <div className="flex items-center gap-3.5 pl-1.5" style={{ width: `${baseW - 24}px` }}>
            <button
              type="button"
              onClick={() => {
                setExpanded((v) => !v);
                setHoveredIdx(null);
                anim.current.targetBulge = 0;
                anim.current.currentBulge = 0;
              }}
              aria-label={expanded ? "Close sidebar" : "Open sidebar"}
              title={expanded ? "Close sidebar" : "Open sidebar"}
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-[14px] border border-white/12 bg-white/[0.05] text-muted transition-colors hover:border-brand/40 hover:bg-brand/15 hover:text-foreground"
            >
              <Icon name={expanded ? "sidebarClose" : "sidebarOpen"} className="size-5" />
            </button>
            {expanded ? (
              <span className="truncate text-xs font-bold tracking-[0.14em] text-muted uppercase">Menu</span>
            ) : null}
          </div>

          {expanded ? (
            <div className="pl-1.5" style={{ width: `${baseW - 24}px` }}>
              <button type="button" className="button button-quiet w-full" onClick={() => window.dispatchEvent(new CustomEvent("iiuc:open-command-palette"))}>
                <Icon name="search" /> Search
              </button>
            </div>
          ) : (
            <div className="relative">
              <button
                ref={(el) => {
                  slotRefs.current[0] = el;
                }}
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent("iiuc:open-command-palette"))}
                aria-label="Search (Ctrl+K)"
                style={{
                  width: searchWave.isCrest ? "fit-content" : "56px",
                  transform: `translate3d(${searchWave.shiftX}px, 0, 0)`,
                }}
                className="group relative flex min-h-10 items-center gap-3.5 rounded-[14px] px-3.5 text-sm font-medium text-muted transition-[transform,color] duration-500 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] will-change-transform hover:text-foreground"
              >
                <span
                  style={{ transform: `scale(${searchWave.scale}) translateZ(0)` }}
                  className={cn(
                    "inline-flex size-7 shrink-0 items-center justify-center transition-transform duration-500 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] will-change-transform",
                    searchWave.isCrest ? "text-brand" : "text-muted group-hover:text-foreground",
                  )}
                >
                  <Icon name="search" className="size-6" />
                </span>
                {searchWave.isCrest ? (
                  <span className="whitespace-nowrap text-sm font-semibold text-foreground [animation:fade-in_220ms_ease-out_110ms_both]">
                    Search
                  </span>
                ) : null}
              </button>
            </div>
          )}
        </div>

        {/* Workspace Navigation Options */}
        <nav
          aria-label="Main navigation"
          className={cn(
            "relative z-10 flex min-h-0 flex-1 flex-col gap-0.5 px-3",
            expanded
              ? "overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              : "overflow-visible",
          )}
        >
          {allItems.map((item, idx) => {
            const slotIdx = idx + 1;
            const active = isActive(pathname, item);
            const { isCrest, scale, shiftX } = waveFor(slotIdx);

            return (
              <div key={item.href} className="shrink-0">
                <Link
                  ref={(el) => {
                    slotRefs.current[slotIdx] = el;
                  }}
                  href={item.href}
                  onClick={() => {
                    if (!expanded) {
                      setExpanded(true);
                      setHoveredIdx(null);
                      anim.current.targetBulge = 0;
                      anim.current.currentBulge = 0;
                    }
                  }}
                  onFocus={() => {
                    if (!expanded) setHoveredIdx(slotIdx);
                  }}
                  aria-current={active ? "page" : undefined}
                  style={{
                    width: expanded ? `${baseW - 24}px` : isCrest ? "fit-content" : "56px",
                    transform: expanded ? undefined : `translate3d(${shiftX}px, 0, 0)`,
                  }}
                  className={cn(
                    rowClass,
                    active && (expanded || !isCrest)
                      ? "bg-white/[0.10] font-semibold text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
                      : "text-muted hover:text-foreground",
                    expanded && !active && "hover:bg-white/[0.06]",
                  )}
                >
                  <span
                    style={{ transform: `scale(${scale}) translateZ(0)` }}
                    className={cn(
                      "inline-flex size-7 shrink-0 items-center justify-center transition-transform duration-500 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] will-change-transform",
                      active || isCrest ? "text-brand" : "text-muted group-hover:text-foreground",
                    )}
                  >
                    <Icon name={item.icon} className="size-6" />
                  </span>

                  {expanded ? (
                    <span className="min-w-0 flex-1 truncate text-foreground/90">{item.label}</span>
                  ) : isCrest ? (
                    <span className="whitespace-nowrap text-sm font-semibold text-foreground [animation:fade-in_220ms_ease-out_110ms_both]">
                      {item.label}
                    </span>
                  ) : (
                    <span className="sr-only">{item.label}</span>
                  )}
                </Link>
              </div>
            );
          })}
        </nav>

        {/* Pinned Personal Strip: Notifications + Profile (both wave-enabled!) */}
        <div className="relative z-20 mt-2 flex shrink-0 flex-col gap-1 px-3 pt-2.5">
          <div
            aria-hidden="true"
            className="mb-1.5 h-px bg-white/10"
            style={{ width: expanded ? `${baseW - 24}px` : "52px", marginLeft: "4px" }}
          />
          <Link
            ref={(el) => {
              slotRefs.current[notifIdx] = el;
            }}
            href="/notifications"
            aria-label="Notifications"
            style={{
              width: expanded ? `${baseW - 24}px` : notifWave.isCrest ? "fit-content" : "56px",
              transform: expanded ? undefined : `translate3d(${notifWave.shiftX}px, 0, 0)`,
            }}
            className={cn(
              "group relative flex min-h-10 items-center gap-3.5 rounded-[14px] px-3.5 text-sm font-medium text-muted no-underline transition-[transform,color,background-color] duration-500 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] will-change-transform hover:text-foreground",
              expanded && "hover:bg-white/[0.06]",
            )}
          >
            <span
              style={{ transform: `scale(${notifWave.scale}) translateZ(0)` }}
              className={cn(
                "relative inline-flex size-7 shrink-0 items-center justify-center transition-transform duration-500 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] will-change-transform",
                notifWave.isCrest ? "text-brand" : "text-muted group-hover:text-foreground",
              )}
            >
              <Icon name="bell" className="size-6" />
              {unreadSlot}
            </span>
            {expanded ? (
              <span className="min-w-0 flex-1 truncate text-foreground/90">Notifications</span>
            ) : notifWave.isCrest ? (
              <span className="whitespace-nowrap text-sm font-semibold text-foreground [animation:fade-in_220ms_ease-out_110ms_both]">
                Notifications
              </span>
            ) : null}
          </Link>

          <div
            className="flex h-10 items-center justify-between gap-2"
            style={{ width: expanded ? `${baseW - 24}px` : undefined }}
          >
            <Link
              href="/profile"
              aria-label="Profile"
              title={memberName || "Profile"}
              className="group flex h-10 min-w-0 flex-1 items-center gap-3.5 rounded-[14px] px-3 text-sm font-semibold text-foreground no-underline transition-colors hover:text-brand"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-brand/30 bg-brand/15 text-xs font-bold text-brand transition-colors group-hover:bg-brand/25">
                {(memberName?.trim()?.[0] ?? "M").toUpperCase()}
              </span>
              {expanded ? <span className="truncate">{memberName || "Profile"}</span> : null}
            </Link>
            {expanded ? (
              <div className="flex h-10 shrink-0 items-center">
                <SignOutButton />
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </aside>
  );
}
