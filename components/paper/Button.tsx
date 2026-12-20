import Link from "next/link";
import type { ComponentProps } from "react";

/** solid for the one primary action in a view, line for the rare second button. */
export type ButtonVariant = "solid" | "line";

// Transitions name their properties (120ms) so the focus outline never fades in.
const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-btn px-6 py-2.5 text-center font-read text-[17px] font-semibold leading-tight no-underline transition-[color,background-color,border-color] duration-[120ms] disabled:cursor-not-allowed disabled:opacity-50";

const variants: Record<ButtonVariant, string> = {
  solid: "bg-ink text-paper enabled:hover:bg-ink-hover",
  line: "border border-ink bg-transparent text-ink enabled:hover:bg-wash",
};

// Links have no :enabled state, so they take the hovers directly.
const linkHover: Record<ButtonVariant, string> = {
  solid: "hover:bg-ink-hover",
  line: "hover:bg-wash",
};

export function buttonClass(variant: ButtonVariant = "solid", extra = ""): string {
  return `${base} ${variants[variant]} ${extra}`.trim();
}

type ButtonProps = ComponentProps<"button"> & { variant?: ButtonVariant };

export function Button({ variant = "solid", className = "", type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClass(variant, className)} {...props} />;
}

/** Secondary actions: underlined text, no box. One solid button per view; the rest are these. */
export const textLinkClass =
  "inline-flex min-h-11 items-center text-base text-current underline decoration-rule decoration-1 underline-offset-[3px] transition-[text-decoration-color] duration-[120ms] hover:decoration-current disabled:cursor-not-allowed disabled:opacity-60 disabled:no-underline";

export function TextButton({ className = "", type = "button", ...props }: ComponentProps<"button">) {
  return <button type={type} className={`${textLinkClass} ${className}`.trim()} {...props} />;
}

export function TextLink({ className = "", ...props }: ComponentProps<typeof Link>) {
  return <Link className={`${textLinkClass} ${className}`.trim()} {...props} />;
}

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: ButtonVariant };

export function ButtonLink({ variant = "solid", className = "", ...props }: ButtonLinkProps) {
  return <Link className={buttonClass(variant, `${linkHover[variant]} ${className}`)} {...props} />;
}
