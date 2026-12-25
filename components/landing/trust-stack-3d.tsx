"use client";

import { useEffect, useRef, useState } from "react";

import { useReducedMotion } from "@/components/motion/primitives";
import { LinkButton } from "@/components/ui/button";
import { Icon, type IconName } from "@/components/ui/icons";
import { cn } from "@/lib/ui/cn";

type Layer = {
  readonly id: string;
  readonly index: string;
  readonly icon: IconName;
  readonly title: string;
  readonly short: string;
  readonly body: string;
  readonly proof: string;
};

const LAYERS: readonly [Layer, Layer, Layer] = [
  {
    id: "ui",
    index: "LAYER 01",
    icon: "shield-check",
    title: "Checked by a person",
    short: "Human ID verification",
    body: "An admin compares your student ID, certificate, or transcript against your details before other members can find you.",
    proof: "0 unverified profiles in directory",
  },
  {
    id: "rls",
    index: "LAYER 02",
    icon: "building",
    title: "Built into the database",
    short: "Postgres Row-Level Security",
    body: "The rules about who can read a profile, chat, or CV are enforced inside PostgreSQL itself — not just hidden on the screen.",
    proof: "900+ pgTAP database assertions",
  },
  {
    id: "audit",
    index: "LAYER 03",
    icon: "clock",
    title: "Recorded permanently",
    short: "Append-only audit trail",
    body: "Every verification decision, suspension, and moderation action is written to an immutable audit log that nobody can alter.",
    proof: "Append-only SQL triggers",
  },
];

export function TrustStack3D() {
  const [selected, setSelected] = useState(1);
  const [hovered, setHovered] = useState<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (reduced) {
      el.style.setProperty("--spread", "1");
      return;
    }

    let raf = 0;
    const update = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height * 0.4)));
      el.style.setProperty("--spread", (0.9 + progress * 0.16).toFixed(4));
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reduced]);

  const current = LAYERS[selected] ?? LAYERS[0];

  return (
    <section
      ref={sectionRef}
      aria-labelledby="trust-heading"
      className="relative overflow-x-clip border-y border-white/10 bg-forest px-4 py-20 sm:px-6 sm:py-28"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="flex flex-col gap-3">
          <p className="text-xs font-bold tracking-[0.18em] text-brand uppercase">Trust architecture</p>
          <h2 id="trust-heading" className="max-w-3xl text-3xl font-extrabold text-white sm:text-4xl">
            Checked by people, enforced by the database, recorded permanently
          </h2>
        </div>

        <div className="mt-14 grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          {/* Interactive 3D Layered Stack */}
          <div
            className="relative mx-auto flex h-80 w-full max-w-md items-center justify-center sm:h-96"
            onMouseLeave={() => setHovered(null)}
          >
            <div className="relative h-full w-full">
              {LAYERS.map((layer, i) => {
                const isSelected = selected === i;
                const isHovered = hovered === i;
                const baseY = (i - 1) * 100;
                const siblingNudge =
                  hovered === null || isHovered ? 0 : i < hovered ? -22 : 22;
                const y = baseY + siblingNudge;
                const transform = isHovered
                  ? `perspective(1100px) translate3d(0, calc(${baseY}px * var(--spread, 1)), 0px) rotateX(6deg) rotateY(-2deg) rotateZ(-1deg) scale(1.04)`
                  : `perspective(1100px) translate3d(0, calc(${y}px * var(--spread, 1)), 0px) rotateX(48deg) rotateZ(-7deg)`;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => setSelected(i)}
                    onMouseEnter={() => {
                      setSelected(i);
                      setHovered(i);
                    }}
                    onMouseLeave={() => setHovered((prev) => (prev === i ? null : prev))}
                    onFocus={() => {
                      setSelected(i);
                      setHovered(i);
                    }}
                    onBlur={() => setHovered((prev) => (prev === i ? null : prev))}
                    aria-pressed={isSelected}
                    style={{
                      transform,
                      zIndex: isHovered ? 40 : isSelected ? 30 : 20 - i,
                      opacity: hovered !== null && !isHovered ? 0.52 : 1,
                    }}
                    className={cn(
                      "absolute inset-x-4 top-1/2 -mt-14 flex h-28 cursor-pointer flex-col justify-between rounded-2xl border p-4 text-left backdrop-blur-md will-change-transform transition-[transform,opacity,border-color,background-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:inset-x-6 sm:p-5",
                      isHovered
                        ? "border-brand bg-background shadow-[0_24px_60px_rgba(0,0,0,0.55),0_0_32px_rgba(74,222,128,0.22)]"
                        : isSelected
                          ? "border-brand bg-background/95 shadow-[0_20px_50px_rgba(74,222,128,0.18)]"
                          : "border-white/15 bg-surface/85 hover:border-brand/50",
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-bold tracking-wider text-brand">
                        {layer.index}
                      </span>
                      <Icon name={layer.icon} className={cn("size-5 transition-[color,transform] duration-300 [transition-timing-function:var(--ease-out)]", isSelected ? "scale-110 text-brand" : "text-muted")} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white sm:text-base">{layer.short}</p>
                      <p className="font-mono text-[11px] text-muted">{layer.proof}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Active Layer Details + Selector */}
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap gap-2">
              {LAYERS.map((layer, i) => (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => setSelected(i)}
                  aria-pressed={selected === i}
                  className={cn(
                    "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-xs font-semibold transition-colors",
                    selected === i
                      ? "border-brand bg-brand/15 text-white"
                      : "border-white/15 bg-white/[0.03] text-muted hover:border-white/30 hover:text-white",
                  )}
                >
                  <span className="font-mono text-brand">{layer.index}</span>
                  <span>{layer.title}</span>
                </button>
              ))}
            </div>

            <div className="rounded-2xl border border-white/12 bg-background/80 p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-brand/15 text-brand">
                  <Icon name={current.icon} className="size-5" />
                </span>
                <div>
                  <p className="font-mono text-xs font-semibold text-brand">{current.index}</p>
                  <h3 className="text-xl font-bold text-white">{current.title}</h3>
                </div>
              </div>
              <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">{current.body}</p>
              <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/10 px-3.5 py-1.5 font-mono text-xs text-brand">
                <Icon name="check" className="size-3.5" />
                <span>{current.proof}</span>
              </div>
            </div>

            <div>
              <LinkButton href="/about" variant="quiet" icon="arrow-right" className="rounded-full">
                How verification works
              </LinkButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
