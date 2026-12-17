"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, TextButton, TextLink } from "@/components/ledger";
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
    <div className="mx-auto w-full max-w-[1440px] px-4 pb-24 pt-8 sm:px-14 sm:pt-10">
      <section className="max-w-[720px]">
        <h1 className="font-serif text-[clamp(2.5rem,6vw,3.75rem)] font-semibold leading-[1.02] tracking-[-0.02em]">
          Start where you are.
        </h1>
        <p className="mt-4 text-lg leading-relaxed">Twelve chapters, from your first query to designing a database. Open any lesson.</p>
        <p className="mt-1 text-[15px] text-muted">
          {recommended ? `Your quiz suggested chapter ${recommended.n}: ${recommended.name}. ` : "Not sure where to begin? "}
          <TextLink href="/placement">{recommended ? "Retake the placement quiz" : "Take the placement quiz"}</TextLink>
        </p>
      </section>

      {chapterGroups.map((group, g) => {
        const until = chapterGroups[g + 1]?.from ?? Infinity;
        const inGroup = chapters.filter((c) => c.n >= group.from && c.n < until);
        return (
          <section key={group.label} aria-labelledby={`group-${group.from}`} className="mt-12">
            <h2 id={`group-${group.from}`} className="border-b border-ink pb-2 text-sm font-semibold text-muted">
              {group.label}
            </h2>
            <ol className="grid gap-x-12 md:grid-cols-2 xl:grid-cols-3">
              {inGroup.map((c) => (
                <li key={c.n} id={`chapter-${c.n}`} className="scroll-mt-6 border-b border-rule py-5">
                  <h3 className="flex items-baseline gap-3 font-serif text-xl font-semibold leading-tight">
                    <span className="font-mono text-base font-normal text-muted">{c.n}</span>
                    {c.name}
                  </h3>
                  <ol className="mt-2 pl-7" aria-label={`Lessons in ${c.name}`}>
                    {c.lessonIds.map((id) => {
                      const l = getLesson(id);
                      if (!l) return null;
                      const done = hydrated && lessonProgress(progress, id).status === "done";
                      return (
                        <li key={id}>
                          <Link
                            href={`/lesson/${id}`}
                            className="group flex min-h-11 items-center justify-between gap-3 text-[15px] text-ink no-underline"
                          >
                            <span className="group-hover:underline">{l.title}</span>
                            {done && (
                              <span className="inline-flex shrink-0 items-center text-good">
                                <Check size={16} strokeWidth={3} aria-hidden />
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
    <section aria-labelledby="clear-progress" className="mt-16 max-w-[720px]">
      <h2 id="clear-progress" className="font-serif text-xl font-semibold">
        Your saved progress
      </h2>
      <p className="mt-1 text-[15px] leading-relaxed text-muted">Progress is kept in this browser only.</p>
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
          <p role="status" className="text-[15px]">
            {stage === "cleared" ? "Your progress has been cleared." : ""}
          </p>
        </div>
      )}
    </section>
  );
}
