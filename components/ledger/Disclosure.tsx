"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { textLinkClass } from "./Button";

interface DisclosureProps {
  /** The text link that opens it, e.g. "Explain more". */
  label: string;
  children: ReactNode;
  className?: string;
}

/** Extra detail, closed until asked for: one text link, and the content under it. */
export function Disclosure({ label, children, className = "" }: DisclosureProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={className}>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)} className={`${textLinkClass} gap-1.5`}>
        {label}
        <ChevronDown size={16} aria-hidden className={`transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
      </button>
      <div id={id} hidden={!open}>
        {open && <div className="mt-3">{children}</div>}
      </div>
    </div>
  );
}
