"use client";

import { Moon, Sparkles, Sun } from "lucide-react";
import { useEffect, useSyncExternalStore } from "react";

type Preference = "theme" | "dock" | "motion";

function subscribe(listener: () => void) {
  window.addEventListener("displaychange", listener);
  return () => window.removeEventListener("displaychange", listener);
}

export function useDisplay(key: Preference) {
  return useSyncExternalStore(subscribe, () => document.documentElement.dataset[key], () => undefined);
}

export function setDisplay(key: Preference, value: string) {
  document.documentElement.dataset[key] = value;
  if (key === "theme") {
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", value === "light" ? "#f2f6ef" : "#061713");
  }
  window.dispatchEvent(new Event("displaychange"));
  try {
    localStorage.setItem("iiuc-display-" + key, value);
  } catch {
    // The DOM still holds the selection for this visit when storage is disabled.
  }
}

export function DisplayPreferences() {
  useEffect(() => {
    for (const key of ["theme", "dock", "motion"] as const) {
      try {
        const saved = localStorage.getItem("iiuc-display-" + key);
        const expected = key === "theme" ? "light" : key === "dock" ? "true" : "reduce";
        if (saved === expected) setDisplay(key, saved);
      } catch {
        return;
      }
    }
  }, []);
  return null;
}

export function DisplayControls({ showTheme = true }: { showTheme?: boolean }) {
  const light = useDisplay("theme") === "light";
  const reduced = useDisplay("motion") === "reduce";
  const themeLabel = light ? "Use dark theme" : "Use light theme";
  const motionLabel = reduced ? "Restore full motion" : "Reduce motion";
  return (
    <div className="inline-flex items-center gap-1">
      <button
        type="button"
        className="display-control"
        aria-label={motionLabel}
        aria-pressed={reduced}
        title={motionLabel}
        onClick={() => setDisplay("motion", reduced ? "normal" : "reduce")}
      >
        <Sparkles size={17} className={reduced ? "opacity-45" : undefined} />
      </button>
      {showTheme ? (
        <button
          type="button"
          className="display-control"
          aria-label={themeLabel}
          title={themeLabel}
          onClick={() => setDisplay("theme", light ? "dark" : "light")}
        >
          {light ? <Moon size={18} /> : <Sun size={18} />}
        </button>
      ) : null}
    </div>
  );
}
