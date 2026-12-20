"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { THEME_KEY, type Theme } from "@/lib/theme";

const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const current = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

/** Light or dark desk. The choice is saved in this browser and applied before first paint (lib/theme.ts). */
export function ThemeToggle() {
  // The server renders the light desk's button; the client corrects it after hydration.
  const theme = useSyncExternalStore(subscribe, current, () => "light" as Theme);
  const next: Theme = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      aria-label={`Switch to ${next} desk`}
      onClick={() => {
        document.documentElement.dataset.theme = next;
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch {
          // Storage blocked: the desk still changes for this visit.
        }
        listeners.forEach((fn) => fn());
      }}
      className="grid size-11 place-items-center rounded-btn border border-desk-ink/35 text-desk-ink transition-[background-color] duration-[120ms] hover:bg-desk-ink/10"
    >
      {theme === "dark" ? <Sun size={20} aria-hidden /> : <Moon size={20} aria-hidden />}
    </button>
  );
}
