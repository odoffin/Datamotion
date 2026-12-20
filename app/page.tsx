import type { Metadata } from "next";
import { ButtonLink, Header, pageSheetClass } from "@/components/paper";
import { HeroDemo } from "@/components/landing/HeroDemo";
import { HowALessonWorks } from "@/components/landing/HowALessonWorks";
import { LandingFooter } from "@/components/landing/LandingChrome";
import { CAPTION, WRAP } from "@/components/landing/layout";
import { PenUnderline } from "@/components/landing/Pen";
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
      <main className={`${pageSheetClass} max-w-[1280px] flex-1`}>
        <section className={`${WRAP} grid items-center gap-16 pb-24 pt-12 min-[861px]:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] min-[861px]:pt-18`}>
          <div className="flex flex-col gap-7">
            <h1 className="min-w-0 text-balance font-head [overflow-wrap:break-word] text-[clamp(2.6rem,1.5rem+4.5vw,4.5rem)] font-bold leading-[1.04] tracking-[-0.02em]">
              Type the query. Watch every row get its <PenUnderline>verdict.</PenUnderline>
            </h1>
            <p className="max-w-[34em] text-[19px] leading-[1.6] text-ink-2">{PITCH}</p>
            <div className="flex flex-wrap gap-3.5">
              <PrimaryAction startId={start.lessonId} startLabel={startLabel} />
              <ButtonLink href="/placement" variant="line">
                Find my level
              </ButtonLink>
            </div>
            <p className={`${CAPTION} max-w-[32em]`}>Runs in your browser on a real DuckDB database. No account, nothing to install.</p>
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
