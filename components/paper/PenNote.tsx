import type { ComponentProps } from "react";

/** The red-pen note under a circled word, in handwriting. A few words at most; nothing else uses this face. */
export function PenNote({ className = "", ...props }: ComponentProps<"span">) {
  return <span className={`inline-block -rotate-2 font-hand text-[15px] leading-none text-red ${className}`} {...props} />;
}
