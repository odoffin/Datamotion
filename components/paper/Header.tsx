"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BRAND_NAME } from "@/lib/brand";
import { ThemeToggle } from "./ThemeToggle";

const NAV = [{ href: "/chapters", label: "Chapters" }] as const;

/** The top bar, on the desk: the wordmark, Chapters and the desk switch. */
export function Header() {
  const pathname = usePathname();
  return (
    <header className="on-desk mx-auto flex w-full max-w-[1280px] items-center justify-between gap-4 px-4 pb-5 pt-4 sm:px-8">
      <Link href="/" className="inline-flex min-h-11 items-center font-head text-[28px] font-bold leading-none text-desk-ink no-underline">
        {BRAND_NAME}
      </Link>
      <nav aria-label="Main" className="flex items-center gap-2">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={pathname.startsWith(item.href) ? "page" : undefined}
            className="inline-flex min-h-11 items-center px-3 text-base text-desk-ink underline decoration-desk-ink/40 underline-offset-[3px] hover:decoration-current aria-[current=page]:decoration-current"
          >
            {item.label}
          </Link>
        ))}
        <ThemeToggle />
      </nav>
    </header>
  );
}
