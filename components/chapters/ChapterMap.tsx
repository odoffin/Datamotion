"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, pageSheetClass, TextButton, TextLink } from "@/components/paper";
import { chapterByNumber, chapterGroups, chapters } from "@/content/chapters";
import { getLesson } from "@/content/lessons";
import { useProgressHydrated } from "@/lib/hooks/use-progress-hydrated";
import { lessonProgress, useProgress } from "@/store/progress";

/** The chapters: every chapter and its lessons in one list, a tick on each finished lesson. Nothing is locked. */
export function ChapterMap() {
  const hydrated = useProgressHydrated();
  const progress = useProgress();
  const recommended = hydrated && progress.placement ? chapterByNumber(progress.placement.recommended) : undefined;

  return (
    <div className={`${pageSheetClass} max-w-[1280px] text-[17px] leading-[1.55] sm:text-lg`}>
      <section className="max-w-[62ch]">
        <h1 className="text-balance font-head text-[36px] font-bold leading-[1.15] tracking-[-0.01em] sm:text-[44px]">Start where you are.</h1>
        <p className="mt-3.5">Twelve chapters, from your first query to designing a database. Open any lesson.</p>
        <p className="mt-1 text-base text-ink-2">
          {recommended ? `Your quiz suggested chapter ${recommended.n}: ${recommended.name}. ` : "Not sure where to begin? "}
          <TextLink href="/placement">{recommended ? "Retake the placement quiz" : "Take the placement quiz"}</TextLink>
        </p>
      </section>

      {chapterGroups.map((group, g) => {
        const until = chapterGroups[g + 1]?.from ?? Infinity;
        const inGroup = chapters.filter((c) => c.n >= group.from && c.n < until);
        return (
          <section key={group.label} aria-labelledby={`group-${group.from}`} className="mt-12">
            <h2 id={`group-${group.from}`} className="border-b-2 border-ink pb-2 font-head text-2xl font-bold leading-[1.2]">
              {group.label}
            </h2>
            <ol className="grid gap-x-12 md:grid-cols-2 xl:grid-cols-3">
              {inGroup.map((c) => (
                <li key={c.n} id={`chapter-${c.n}`} className="scroll-mt-6 border-b border-dotted border-rule py-5">
                  <h3 className="font-head text-[22px] font-bold leading-[1.2]">
                    <span className="text-ink-2">{c.n}.</span> {c.name}
                  </h3>
                  <ol className="mt-1.5" aria-label={`Lessons in ${c.name}`}>
                    {c.lessonIds.map((id) => {
                      const l = getLesson(id);
                      if (!l) return null;
                      const done = hydrated && lessonProgress(progress, id).status === "done";
                      return (
                        <li key={id}>
                          <Link
                            href={`/lesson/${id}`}
                            className="group flex min-h-11 items-center justify-between gap-3 text-base text-ink no-underline"
                          >
                            <span className="underline decoration-transparent underline-offset-[3px] transition-[text-decoration-color] duration-[120ms] group-hover:decoration-current">
                              {l.title}
                            </span>
                            {done && (
                              <span className="inline-flex shrink-0 items-center">
                                <Check size={18} strokeWidth={2} aria-hidden />
                                <span className="sr-only">done</span>
                              </span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ol>
                </li>
              ))}
            </ol>
          </section>
        );
      })}

      <ClearProgress />
    </div>
  );
}

/** Two steps, so one stray click never wipes a learner's record. */
function ClearProgress() {
  const reset = useProgress((s) => s.reset);
  const [stage, setStage] = useState<"idle" | "confirm" | "cleared">("idle");
  return (
    <section aria-labelledby="clear-progress" className="mt-14 max-w-[62ch]">
      <h2 id="clear-progress" className="font-head text-2xl font-bold leading-[1.2]">
        Your saved progress
      </h2>
      <p className="mt-1.5 text-base text-ink-2">Progress is kept in this browser only.</p>
      {stage === "confirm" ? (
        <div role="alertdialog" aria-labelledby="clear-confirm" className="mt-3">
          <p id="clear-confirm" className="text-base font-semibold">
            Clear all progress in this browser? This cannot be undone.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Button
              onClick={() => {
                reset();
                setStage("cleared");
              }}
            >
              Yes, clear my progress
            </Button>
            <TextButton onClick={() => setStage("idle")} autoFocus>
              Keep my progress
            </TextButton>
          </div>
        </div>
      ) : (
        <div className="mt-1 flex flex-wrap items-center gap-x-4">
          <TextButton onClick={() => setStage("confirm")}>Clear my progress</TextButton>
          <p role="status" className="text-base">
            {stage === "cleared" ? "Your progress has been cleared." : ""}
          </p>
        </div>
      )}
    </section>
  );
}
