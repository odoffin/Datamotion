"use client";

import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

interface DisclosureProps {
  /** What it opens, e.g. "Example and more". */
  label: ReactNode;
  children: ReactNode;
  className?: string;
  /** Classes for the summary line. */
  summaryClassName?: string;
  open?: boolean;
  onToggle?: (open: boolean) => void;
}

/** Extra detail, closed until asked for: a native details element with a chevron. */
export function Disclosure({ label, children, className = "", summaryClassName = "", open, onToggle }: DisclosureProps) {
  return (
    <details className={`group ${className}`} open={open} onToggle={onToggle ? (e) => onToggle(e.currentTarget.open) : undefined}>
      <summary className={`flex min-h-11 cursor-pointer list-none items-center gap-2 [&::-webkit-details-marker]:hidden ${summaryClassName}`}>
        <ChevronRight size={16} aria-hidden className="shrink-0 transition-transform duration-[120ms] group-open:rotate-90 motion-reduce:transition-none" />
        {label}
      </summary>
      {children}
    </details>
  );
}
