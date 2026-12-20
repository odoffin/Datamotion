import { BRAND_NAME, SOURCE_URL } from "@/lib/brand";

const link =
  "inline-flex min-h-11 items-center text-desk-ink underline decoration-desk-ink/40 underline-offset-[3px] transition-[text-decoration-color] duration-[120ms] hover:decoration-current";

/** On the desk under the sheet, lined up with the header. */
export function LandingFooter() {
  return (
    <footer className="on-desk mx-auto flex w-full max-w-[1280px] flex-wrap items-baseline justify-between gap-x-10 gap-y-2 px-4 pb-12 sm:px-8">
      <span className="font-head text-[22px] font-bold text-desk-ink">{BRAND_NAME}</span>
      <p className="max-w-[36em] text-sm leading-[1.55] text-desk-ink">Your queries run in your browser on DuckDB. Built by Adewale Odoffin in Toronto.</p>
      <nav aria-label="Footer">
        <ul className="flex flex-wrap gap-x-6 text-sm">
          <li>
            <a href="#chapters" className={link}>
              Chapters
            </a>
          </li>
          <li>
            <a href={SOURCE_URL} className={link}>
              Source on GitHub
            </a>
          </li>
        </ul>
      </nav>
    </footer>
  );
}
