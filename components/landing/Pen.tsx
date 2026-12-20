import type { ReactNode } from "react";

const UNDERLINE = "M3 9 C40 3 90 12 130 6 C160 2 185 8 197 5";

/** A hand-drawn red-pen underline that draws itself once (decorative). */
export function PenUnderline({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline-block">
      {children}
      <svg
        viewBox="0 0 200 14"
        preserveAspectRatio="none"
        aria-hidden
        className="pen-stroke absolute -bottom-1.5 left-0 h-3.5 w-full overflow-visible fill-none stroke-red stroke-[4] [stroke-linecap:round]"
      >
        <path pathLength={1} d={UNDERLINE} />
      </svg>
    </span>
  );
}
