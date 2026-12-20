import { BRAND_NAME, SOURCE_URL } from "@/lib/brand";
import { TEXT_LINK, WRAP } from "./layout";

export function LandingFooter() {
  return (
    <footer className={`${WRAP} on-desk flex flex-wrap items-baseline justify-between gap-x-10 gap-y-2 pb-14 pt-7`}>
      <span className="font-head text-[22px] font-bold text-desk-ink">{BRAND_NAME}</span>
      <p className="max-w-[36em] text-sm leading-[1.6] text-desk-ink">Your queries run in your browser on DuckDB. Built by Adewale Odoffin in Toronto.</p>
      <nav aria-label="Footer">
        <ul className="flex flex-wrap gap-x-6 text-sm">
          <li>
            <a href="#chapters" className={`${TEXT_LINK} text-desk-ink underline decoration-desk-ink/40 underline-offset-[3px]`}>
              Chapters
            </a>
          </li>
          <li>
            <a href={SOURCE_URL} className={`${TEXT_LINK} text-desk-ink underline decoration-desk-ink/40 underline-offset-[3px]`}>
              Source on GitHub
            </a>
          </li>
        </ul>
      </nav>
    </footer>
  );
}
