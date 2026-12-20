import type { ComponentProps } from "react";

/** A sheet of manila paper on the desk: 3px corners and one soft shadow, no border. */
export function Sheet({ className = "", ...props }: ComponentProps<"div">) {
  return <div className={`min-w-0 rounded-sheet bg-paper px-5 py-6 text-ink shadow-sheet sm:px-10 sm:py-9 ${className}`} {...props} />;
}

/** An index card inside a sheet (the editor, a table): a 1px rule border and no shadow. */
export function Card({ className = "", ...props }: ComponentProps<"div">) {
  return <div className={`min-w-0 rounded-card border border-rule bg-card ${className}`} {...props} />;
}

/** A page that is one sheet: centred on the desk with a gutter, never touching the screen edge. */
export const pageSheetClass =
  "mx-auto mb-16 w-[calc(100%-20px)] min-w-0 rounded-sheet bg-paper px-5 py-6 text-ink shadow-sheet sm:w-[calc(100%-64px)] sm:px-10 sm:py-9";
