import type { Metadata } from "next";
import { ButtonLink, Header, pageSheetClass } from "@/components/paper";
import { HeroDemo } from "@/components/landing/HeroDemo";
import { HowALessonWorks } from "@/components/landing/HowALessonWorks";
import { LandingFooter } from "@/components/landing/LandingChrome";
import { PrimaryAction } from "@/components/landing/PrimaryAction";
import { StartAnywhere } from "@/components/landing/StartAnywhere";
import { BRAND_NAME } from "@/lib/brand";
import { start } from "@/lib/landing";

const PITCH = `${BRAND_NAME} teaches SQL by running your own code on real data, one row at a time. You type every line yourself, so it sticks.`;

export const metadata: Metadata = { description: PITCH };

const startLabel = `Start with ${start.chapterName}`;

export default function Home() {
  return (
    <>
      <Header />
      <main className={`${pageSheetClass} max-w-[1280px] flex-1 text-[17px] leading-[1.55] sm:text-lg`}>
        <section className="grid items-center gap-x-16 gap-y-10 min-[861px]:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="min-w-0">
            <h1 className="text-balance font-head text-[36px] font-bold leading-[1.15] tracking-[-0.01em] sm:text-[44px]">
              Type the query. Watch every row get its verdict.
            </h1>
            <p className="mt-4 max-w-[46ch]">{PITCH}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <PrimaryAction startId={start.lessonId} startLabel={startLabel} />
              <ButtonLink href="/placement" variant="line">
                Find my level
              </ButtonLink>
            </div>
            <p className="mt-4 max-w-[46ch] text-sm text-ink-2">Runs in your browser on a real DuckDB database. No account, nothing to install.</p>
          </div>
          <HeroDemo />
        </section>

        <HowALessonWorks />
        <StartAnywhere />
      </main>
      <LandingFooter />
    </>
  );
}
