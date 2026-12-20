"use client";

import { LoaderCircle } from "lucide-react";
import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { Breadcrumb, type Crumb, Button, ButtonLink, Disclosure, TextButton, TextLink } from "@/components/paper";
import { ResultTable, resultCountText } from "@/components/ResultTable";
import { chapterOfLesson } from "@/content/chapters";
import { datasets } from "@/content/datasets";
import { getLesson } from "@/content/lessons";
import type { LessonDefinition } from "@/content/lessons/types";
import { formatSql, sameQuery } from "@/engine/format";
import { lex } from "@/engine/lex";
import { prefersReducedMotion, usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { canShowAnswer, resultVerdict } from "@/lib/lesson-status";
import { lessonIdentifiers, useLesson } from "@/store/lesson";
import { DiagnosticStrip } from "./DiagnosticStrip";
import { QueryEditor } from "./QueryEditor";
import { SchemaCard } from "./SchemaCard";
import { SqlLine } from "./SqlLine";
import { StepThrough } from "./StepThrough";
import { Teach } from "./Teach";

const DEFAULT_TASK =
  "The query below has a typo. Run it and fix the word the red pen circles. Any query that returns the right rows passes.";

/** Rows of a table shown before and after a run scroll inside this height; the page stays put. */
const ROWS_HEIGHT = "max-h-[min(22rem,45svh)]";

export function LessonView({ lesson, crumbs }: { lesson: LessonDefinition; crumbs: Crumb[] }) {
  const { sql, status, fatal, checkerReady, outcome, attempt, result, idle } = useLesson();
  const { lastRunSql, hintsShown, answerShown, completion, explained } = useLesson();
  const { setSql, startOver, redo, run, open, showHint, showAnswer } = useLesson();
  const reducedMotion = usePrefersReducedMotion();
  const ids = { task: useId(), keys: useId(), slip: useId(), data: useId() };
  // Watch it run opens under the result on request, and starts again from step 1 on every run.
  const [watching, setWatching] = useState(false);
  const [replay, setReplay] = useState(0);
  // Every query on the page is shown in the house style: the slip, the answer, the example.
  const identifiers = useMemo(() => lessonIdentifiers(lesson), [lesson]);
  const answer = useMemo(() => formatSql(lesson.goal.referenceSql, identifiers), [lesson.goal.referenceSql, identifiers]);
  // The text differs from what last ran: verdicts below belong to the old text.
  // Tidying the layout is not an edit: only a change of words or symbols is.
  const edited = lastRunSql !== null && !sameQuery(sql, lastRunSql);
  const showApproved = outcome.kind === "approved" && !edited;
  // "Tables in this lesson": every table the lesson's query uses, its main table first.
  const used = new Set(lex(lesson.goal.referenceSql).map((t) => t.text.toLowerCase()));
  const schemaTables = datasets[lesson.datasetId].tables
    .filter((t) => t.name === lesson.table || used.has(t.name))
    .sort((a, b) => Number(b.name === lesson.table) - Number(a.name === lesson.table));
  const moreHints = hintsShown < lesson.hints.length;
  const nextLesson = lesson.nextLessonId ? getLesson(lesson.nextLessonId) : undefined;
  const chapter = chapterOfLesson(lesson.id);
  const chaptersHref = chapter ? `/chapters#chapter-${chapter.n}` : "/chapters";

  useEffect(() => {
    void open(lesson);
  }, [open, lesson]);

  const runQuery = useCallback(async () => {
    await run();
    setReplay((r) => r + 1);
  }, [run]);

  // Try again: a fresh starter slip, and the page back at the top of the exercise.
  const redoLesson = useCallback(() => {
    redo();
    setWatching(false);
    requestAnimationFrame(() =>
      document.getElementById(ids.slip)?.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion() ? "auto" : "smooth" }),
    );
  }, [redo, ids.slip]);

  const busy = status === "booting" || status === "preparing-checker" || status === "running";
  const bootLine =
    status === "booting"
      ? // Shown only while the database starts; gone as soon as it is ready.
        "First visit only: downloading about 10 MB. Later visits are instant."
      : status === "preparing-checker"
        ? "Preparing the checker, so it can point at mistakes."
        : null;

  // Watch it run follows queries that read data; lessons that change data show the table afterwards.
  const canWatch =
    !lesson.sandbox && !!result && !result.error && explained?.sql === lastRunSql && explained.explanation.steps.length > 0;

  return (
    <div className="mx-auto w-full max-w-[1280px] px-2.5 pb-16 sm:px-8">
      {/* One plain sheet: the lesson on the left, the exercise on the right; one column on phones. */}
      <article className="grid items-start gap-x-14 gap-y-10 rounded-sheet bg-paper px-5 py-6 text-ink shadow-sheet sm:px-10 sm:py-9 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
        <div className="min-w-0">
          <Breadcrumb items={crumbs} />
          <h1 className="font-head text-[clamp(2rem,1.3rem+2.4vw,3.25rem)] font-semibold leading-[1.04] tracking-[-0.02em]">
            {lesson.headline}
          </h1>
          <div className="mt-5">
            <Teach lesson={lesson} ready={status !== "booting" && !fatal} identifiers={identifiers} />
          </div>
        </div>

        <section aria-label="Exercise" className="min-w-0">
          {/* The request slip: the only shadowed sheet on the page. */}
          <div id={ids.slip} className="rounded-card border border-ink bg-card p-4 sm:p-5">
            <p id={ids.task} className="text-base font-medium leading-relaxed">
              {lesson.goal.description}
            </p>
            <p className="mt-1.5 text-[15px] leading-relaxed text-ink-2">{lesson.task ?? DEFAULT_TASK}</p>
            <div className="mt-4">
              <QueryEditor value={sql} onChange={setSql} onRun={() => void runQuery()} label="SQL query" describedBy={`${ids.task} ${ids.keys}`} />
            </div>
            {/* Polite live region: start-up, running, and checker fallback. */}
            <p role="status" aria-live="polite" className="mt-2 flex items-center gap-2 text-sm text-ink empty:mt-0">
              {bootLine && <LoaderCircle size={14} className="animate-spin motion-reduce:animate-none" aria-hidden />}
              {bootLine ??
                (status === "ready" && !checkerReady
                  ? "The checker could not load, so mistakes are found by running the query. Everything else works."
                  : null)}
            </p>

            {outcome.kind === "diagnostic" && <DiagnosticStrip diagnosis={outcome.diagnosis} attempt={attempt} stale={edited} />}

            {outcome.kind === "system" && (
              <p role="alert" className="mt-6 text-base text-red">
                {outcome.message} Reload the page to try again.
              </p>
            )}

            {outcome.kind === "wrong" && (
              <div role="alert" className="mt-6">
                {edited && <p className="mb-1 text-sm text-ink-2">From your last run. Run again to check your changes.</p>}
                <p className="font-head text-2xl font-semibold text-red">Not correct yet.</p>
                <p className="mt-2 text-base leading-relaxed">{outcome.hint}</p>
              </div>
            )}

            {showApproved ? (
              <div className="mt-6">
                <p role="status" className="font-head text-2xl font-semibold text-green">
                  Correct.
                </p>
                {completion === "revealed" && (
                  <p className="mt-1.5 text-[15px] leading-relaxed text-ink-2">
                    You finished with the answer shown, so this counts as revealed, not mastered.
                  </p>
                )}
                <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
                  {nextLesson ? <ButtonLink href={`/lesson/${nextLesson.id}`}>Next lesson</ButtonLink> : <ButtonLink href={chaptersHref}>Back to chapters</ButtonLink>}
                  {nextLesson && <TextLink href={chaptersHref}>Back to chapters</TextLink>}
                  <TextButton onClick={redoLesson}>Try again</TextButton>
                </div>
                {!nextLesson && <p className="mt-2 text-[15px] leading-relaxed">That was the last lesson.</p>}
              </div>
            ) : (
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
                <Button onClick={() => void runQuery()} disabled={status !== "ready"}>
                  {busy && <LoaderCircle size={16} className="animate-spin motion-reduce:animate-none" aria-hidden />}
                  {status === "booting"
                    ? "Starting the database"
                    : status === "preparing-checker"
                      ? "Preparing the checker"
                      : status === "running"
                        ? "Running"
                        : "Run"}
                </Button>
                {/* The editor's own keys: read to screen readers everywhere, shown where there is a keyboard. */}
                <p id={ids.keys} className="sr-only text-sm text-ink-2 sm:not-sr-only">
                  Enter runs it. Shift + Enter adds a line.
                </p>
                <div className="flex flex-wrap gap-x-5 sm:ml-auto">
                  <TextButton onClick={startOver} disabled={busy}>
                    Reset
                  </TextButton>
                  {/* Help on request only: hints one at a time, then the answer. */}
                  {moreHints && <TextButton onClick={showHint}>{hintsShown === 0 ? "Show a hint" : "Show another hint"}</TextButton>}
                  {canShowAnswer(attempt, hintsShown) && !answerShown && <TextButton onClick={showAnswer}>Show answer</TextButton>}
                </div>
              </div>
            )}

            {!showApproved && (
              <div aria-live="polite">
                {hintsShown > 0 && (
                  <ol className="mt-4 list-decimal space-y-1.5 border-t border-rule pl-5 pt-4 text-[15px] leading-relaxed">
                    {lesson.hints.slice(0, hintsShown).map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ol>
                )}
                {answerShown && (
                  <div className="mt-4 border-t border-rule pt-4">
                    <p className="text-[15px]">One answer that works:</p>
                    <div className="mt-1">
                      <SqlLine sql={answer} />
                    </div>
                    <p className="mt-2 text-sm text-ink-2">You can still finish, but this exercise will count as revealed, not mastered.</p>
                    <TextButton className="mt-1" onClick={() => setSql(answer)}>
                      Put it on the slip
                    </TextButton>
                  </div>
                )}
              </div>
            )}
            {fatal && (
              <p role="alert" className="mt-4 text-base text-red">
                {fatal}
              </p>
            )}
          </div>

          {/* The data: the lesson's table until a query runs, then what the query returned. */}
          <section aria-labelledby={ids.data} className="mt-10">
            {result ? (
              <>
                <h2 id={ids.data} className="font-head text-xl font-semibold">
                  Result
                </h2>
                <p className="mt-0.5 text-[15px] text-ink-2">
                  {lesson.sandbox ? "The table afterwards, on a fresh copy of the data. " : ""}
                  {resultCountText(result)}
                </p>
                <div className="mt-3 border border-rule">
                  <ResultTable result={result} verdict={resultVerdict(outcome.kind, edited)} scrollClassName={ROWS_HEIGHT} />
                </div>
                {canWatch && (
                  <TextButton
                    className="mt-2"
                    aria-expanded={watching}
                    onClick={() => {
                      if (!watching) setReplay((r) => r + 1);
                      setWatching((w) => !w);
                    }}
                  >
                    {watching ? "Hide the steps" : "Watch it run step by step"}
                  </TextButton>
                )}
                {canWatch && watching && (
                  <div className="mt-2 border border-rule">
                    <StepThrough explained={explained} sql={sql} empty="" replay={replay} reducedMotion={reducedMotion} />
                  </div>
                )}
              </>
            ) : idle ? (
              <>
                <h2 id={ids.data} className="font-head text-xl font-semibold">
                  The {idle.table.name} table
                </h2>
                {idle.table.columns.length > 0 ? (
                  <>
                    <p className="mt-0.5 text-[15px] text-ink-2">
                      {idle.table.rows.length === 1 ? "1 row" : `${idle.table.rows.length} rows`}, before your {lesson.sandbox ? "statement" : "query"} runs.
                    </p>
                    <div className="mt-3 border border-rule">
                      <ResultTable
                        result={{ columns: idle.table.columns, rows: idle.table.rows.map((r) => r.cells), ms: 0 }}
                        scrollClassName={ROWS_HEIGHT}
                      />
                    </div>
                  </>
                ) : (
                  <p className="mt-0.5 text-[15px] text-ink-2">{idle.trace.steps[0]?.narration ?? "Your statement makes this table."}</p>
                )}
              </>
            ) : null}
          </section>

          <Disclosure label="Tables in this lesson" className="mt-6">
            {schemaTables.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {schemaTables.map((t) => (
                  <div key={t.name} className="border border-rule">
                    <SchemaCard table={t} framed={false} />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[15px] text-ink-2">This lesson&apos;s table is made by your statement, so its columns are the ones the request names.</p>
            )}
          </Disclosure>
        </section>
      </article>
    </div>
  );
}
