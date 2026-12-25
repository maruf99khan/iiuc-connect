"use client";

import { useEffect, useLayoutEffect, useRef, type HTMLAttributes, type ReactNode } from "react";

/**
 * The parts of the motion language that need script (D-081): which way a page arrives, a card growing
 * into its page, rows moving or leaving, and the one highlight that slides between tabs. Only
 * transform, opacity and clip-path move, and each new move cancels the one before it.
 */

import { reducedNow, useReducedMotion } from "./primitives";

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
const LAYOUT_MS = 350;
const EXIT_MS = 200;

/** The card last pressed, so its page can grow out of it even if the data arrives later. */
let pressed: { path: string; box: DOMRect; at: number } | null = null;
// Stored only in this tab's memory. On Back, let Next restore scroll and restore the
// keyboard target only if the authorized list still contains that profile.
let directoryReturn: { from: string; target: string; returning: boolean } | undefined;
const DETAIL = /^\/(jobs|events|members)\/[0-9a-f-]{36}$/;
/** Past this the person has moved on, and growing from the old place would only puzzle. */
const GROW_WITHIN_MS = 10_000;

/**
 * Says which way the next page comes in (`html[data-nav]`, read by the `.page-enter` styles):
 * forward from the right, back from the left, anything else rises as before. The browser's own back
 * button carries no direction, so it rises too.
 */
export function NavDirection() {
  useEffect(() => {
    const root = document.documentElement;
    const click = (event: MouseEvent) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const link = (event.target as Element | null)?.closest("a");
      if (!link) return;
      const card = DETAIL.test(link.pathname) ? link.closest("li") : null;
      if (card?.classList.contains("network-card") && location.pathname === "/directory") {
        directoryReturn = { from: location.href, target: link.pathname, returning: false };
      }
      pressed = card ? { path: link.pathname, box: card.getBoundingClientRect(), at: Date.now() } : null;
      const way = link.classList.contains("back-link") ? "back" : (link.dataset.nav ?? (card ? "forward" : ""));
      if (way) root.dataset.nav = way;
      else delete root.dataset.nav;
    };
    const back = () => {
      pressed = null;
      delete root.dataset.nav;
    };
    // A form's answer (deleted, saved) is not "forward" or "back", whatever was clicked before it.
    document.addEventListener("submit", back, true);
    document.addEventListener("click", click, true);
    const historyChange = () => {
      back();
      if (directoryReturn) directoryReturn.returning = directoryReturn.from === location.href;
    };
    window.addEventListener("popstate", historyChange);
    return () => {
      document.removeEventListener("submit", back, true);
      document.removeEventListener("click", click, true);
      window.removeEventListener("popstate", historyChange);
    };
  }, []);
  return null;
}

/**
 * The head of a detail page, or of its placeholder (no `path`): when it was opened from a card, it
 * starts where the card was. It happens once, on whichever shows first, so data arriving later swaps
 * in without moving.
 */
export function Grow({ path, className, children }: { path?: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const from = pressed;
    if (reducedNow() || !el || !from || (path && from.path !== path) || Date.now() - from.at > GROW_WITHIN_MS) return;
    // Later, not now: a second run of this effect (development) must still find it.
    const used = setTimeout(() => (pressed = null));
    // Its own entrance would move it while it is being measured.
    el.style.animation = "none";
    const to = el.getBoundingClientRect();
    const right = Math.max(0, to.width - from.box.width);
    const bottom = Math.max(0, to.height - from.box.height);
    const animation = el.animate(
      [
        {
          transform: `translate(${from.box.left - to.left}px, ${from.box.top - to.top}px)`,
          clipPath: `inset(0px ${right}px ${bottom}px 0px round 1.5rem)`,
          opacity: 0.4,
        },
        { transform: "none", clipPath: "inset(0px 0px 0px 0px round 0px)", opacity: 1 },
      ],
      { duration: LAYOUT_MS + 50, easing: EASE },
    );
    return () => {
      clearTimeout(used);
      animation.cancel();
    };
  }, [path]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

type Spot = { left: number; top: number; width: number; height: number };

/**
 * A list whose rows are seen to move. When the server sends the list again, rows that changed place
 * travel there, and a row that is gone fades out where it was (a copy of it: React has already taken
 * the row itself away). When the whole list goes, for the empty state, there is nothing to animate.
 */
export function MovingList({ className, children, ...rest }: HTMLAttributes<HTMLUListElement>) {
  const ref = useRef<HTMLUListElement>(null);
  const spots = useRef(new Map<HTMLElement, Spot>());
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!directoryReturn?.returning || !ref.current?.classList.contains("network-grid")) return;
    const frame = requestAnimationFrame(() => {
      if (directoryReturn?.from !== location.href) return;
      ref.current?.querySelector<HTMLAnchorElement>(`a[href="${directoryReturn.target}"]`)?.focus({ preventScroll: true });
      directoryReturn = undefined;
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const measure = () => {
    const next = new Map<HTMLElement, Spot>();
    for (const el of ref.current?.children ?? []) {
      if (!(el instanceof HTMLElement) || el.dataset.ghost !== undefined) continue;
      next.set(el, { left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight });
    }
    return next;
  };

  useLayoutEffect(() => {
    const list = ref.current;
    if (!list) return;
    const next = measure();
    if (reduced) {
      spots.current = next;
      return;
    }
    // Rows wait for a leaving one to fade, so the two are not read on top of each other.
    const leaving = [...spots.current.keys()].some((el) => !el.isConnected);
    for (const [el, at] of next) {
      const was = spots.current.get(el);
      if (!was || (was.left === at.left && was.top === at.top)) continue;
      // Where it is drawn now, so a second change halfway carries on from there.
      const now = new DOMMatrix(getComputedStyle(el).transform);
      for (const running of el.getAnimations()) if (running.id === "move") running.cancel();
      el.animate(
        [
          { transform: `translate(${was.left - at.left + now.m41}px, ${was.top - at.top + now.m42}px)` },
          { transform: "none" },
        ],
        { duration: LAYOUT_MS, delay: leaving ? EXIT_MS : 0, fill: "backwards", easing: EASE, id: "move" },
      );
    }
    for (const [el, was] of spots.current) {
      if (el.isConnected) continue;
      const ghost = el.cloneNode(true) as HTMLElement;
      ghost.dataset.ghost = "";
      ghost.inert = true;
      ghost.setAttribute("aria-hidden", "true");
      Object.assign(ghost.style, {
        position: "absolute",
        left: `${was.left}px`,
        top: `${was.top}px`,
        width: `${was.width}px`,
        height: `${was.height}px`,
        margin: "0",
        animation: "none",
      });
      list.appendChild(ghost);
      ghost
        .animate([{ opacity: 1 }, { opacity: 0, transform: "translateX(-24px) scale(0.97)" }], {
          duration: EXIT_MS,
          easing: "ease-in",
          fill: "forwards",
        })
        .finished.finally(() => ghost.remove());
    }
    spots.current = next;
  });

  // A turned phone or an opened panel moves rows too; remember the new places without animating.
  useEffect(() => {
    const list = ref.current;
    if (!list || reduced) return;
    const observer = new ResizeObserver(() => {
      const next = measure();
      if ([...spots.current.keys()].every((el) => el.isConnected)) spots.current = next;
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, [reduced]);

  return (
    <ul ref={ref} className={`relative ${className ?? ""}`} {...rest}>
      {children}
    </ul>
  );
}

/**
 * Keeps `--pill-x/y/w/h` on a container at the box of its current item, so one `.slider` can travel
 * between tabs. The first placing does not travel. Until then the item keeps its own marking
 * (`data-ready`), so nothing is ever unmarked.
 */
export function useSlider(ref: { current: HTMLElement | null }, selector: string) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const place = (still: boolean) => {
      const item = el.querySelector<HTMLElement>(selector);
      const slider = el.querySelector<HTMLElement>(":scope > .slider");
      if (!item || !slider) {
        el.dataset.ready = "false";
        return;
      }
      const box = el.getBoundingClientRect();
      const at = item.getBoundingClientRect();
      if (still) slider.style.transition = "none";
      // From the middle, so a press that is still springing back does not shift the measurement.
      el.style.setProperty("--pill-x", `${at.left + (at.width - item.offsetWidth) / 2 - box.left}px`);
      el.style.setProperty("--pill-y", `${at.top + (at.height - item.offsetHeight) / 2 - box.top}px`);
      el.style.setProperty("--pill-w", `${item.offsetWidth}px`);
      el.style.setProperty("--pill-h", `${item.offsetHeight}px`);
      el.dataset.ready = "true";
      if (still) {
        void slider.offsetWidth;
        slider.style.transition = "";
      }
    };
    place(el.dataset.ready !== "true");
    const onResize = () => place(true);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  });
}
