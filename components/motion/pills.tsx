"use client";

import { useRef, type ReactNode } from "react";

import { cn } from "@/lib/ui/cn";

import { useSlider } from "./flow";

/** A row of filter links whose highlight slides to the one chosen. Mark it with `aria-current`. */
export function Pills({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useSlider(ref, "[aria-current]");
  return (
    <nav ref={ref} aria-label={label} className={cn("pills relative isolate", className)}>
      <span aria-hidden="true" className="slider" />
      {children}
    </nav>
  );
}
