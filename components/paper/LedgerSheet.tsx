import type { ReactNode } from "react";

interface LedgerSheetProps {
  title: ReactNode;
  /** Right-hand count, e.g. "17 of 40 rows kept". */
  count?: ReactNode;
  children: ReactNode;
  /** Controls on the right of the header. */
  actions?: ReactNode;
  /** Rendered below the rows. */
  footer?: ReactNode;
  className?: string;
  "aria-label"?: string;
}

/** A card with a heading row and a count: rows of data inside a sheet. */
export function LedgerSheet({ title, count, actions, children, footer, className = "", ...rest }: LedgerSheetProps) {
  return (
    <section className={`min-w-0 rounded-card border border-rule bg-card ${className}`} aria-label={rest["aria-label"]}>
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink px-4 py-3 text-[15px]">
        <h2 className="font-head text-[22px] font-bold">{title}</h2>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {count !== undefined && <span className="text-ink-2">{count}</span>}
          {actions}
        </div>
      </div>
      <div className="overflow-x-clip">{children}</div>
      {footer}
    </section>
  );
}
