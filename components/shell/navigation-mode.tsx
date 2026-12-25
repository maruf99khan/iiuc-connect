"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { useDisplay } from "./display-controls";
import { MemberNav } from "./nav-links";
import { WaveDock } from "./wave-dock";

const wide = () => window.matchMedia("(min-width: 64rem)");
function subscribe(listener: () => void) {
  const media = wide();
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}

export function NavigationMode({ verified, name, unread }: { verified: boolean; name?: string; unread: ReactNode }) {
  const desktop = useSyncExternalStore(subscribe, () => wide().matches, () => false);
  const dock = useDisplay("dock");
  return desktop && dock === "true"
    ? <WaveDock verified={verified} memberName={name} unreadSlot={unread} />
    : <MemberNav verified={verified} />;
}
