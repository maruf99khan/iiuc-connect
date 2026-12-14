"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { cn } from "@/lib/ui/cn";

/**
 * The bar of every top navigation. Over the top of a page it is invisible and only its links show;
 * on scroll it gathers into a rounded glass bar (`.glass-nav`, driven by --glass from 0 to 1).
 */
export function GlassBar({ className, children }: { className?: string; children: ReactNode }) {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frameId = 0;
    let shown: number | null = null;
    const step = () => {
      const goal = Math.min(1, window.scrollY / 340);
      shown = shown === null ? goal : shown + (goal - shown) * 0.12;
      if (Math.abs(goal - shown) < 0.002) shown = goal;
      bar.current?.style.setProperty("--glass", shown.toFixed(3));
      frameId = shown === goal ? 0 : requestAnimationFrame(step);
    };
    const wake = () => {
      if (!frameId) frameId = requestAnimationFrame(step);
    };
    wake();
    window.addEventListener("scroll", wake, { passive: true });
    return () => {
      window.removeEventListener("scroll", wake);
      cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <div ref={bar} className={cn("glass-nav pointer-events-auto mx-auto flex items-center", className)}>
      {children}
    </div>
  );
}
