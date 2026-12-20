"use client";

import { LoaderCircle } from "lucide-react";
import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { Breadcrumb, Button, ButtonLink, TextButton, TextLink, type Crumb } from "@/components/paper";
import { ResultTable, resultCountText } from "@/components/ResultTable";
import { chapterOfLesson } from "@/content/chapters";
import { getLesson } from "@/content/lessons";
import type { LessonDefinition } from "@/content/lessons/types";
import { formatSql, sameQuery } from "@/engine/format";
import type { TableFlag } from "@/engine/point";
import { prefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { canShowAnswer, resultVerdict } from "@/lib/lesson-status";
import { datasetTables } from "@/lib/lesson-tables";
import { lessonIdentifiers, useLesson } from "@/store/lesson";
import { QueryEditor, type PenMark } from "./QueryEditor";
import { SqlLine } from "./SqlLine";
import { StepThrough } from "./StepThrough";
import { TablesList } from "./TablesList";
import { ExampleAndMore } from "./Teach";

const DEFAULT_TASK = "The query has a typo. Run it and fix the word the red pen circles. Any query that returns the right rows passes.";

const SHEET = "min-w-0 rounded-sheet bg-paper px-[18px] pb-8 pt-6 text-ink shadow-sheet sm:px-10 sm:pb-11 sm:pt-9";
const H2 = "font-head text-2xl font-bold leading-[1.2]";

/**
 * A lesson as two sheets of paper on the desk. The left one is the brief: what
 * to do and every table the lesson can use. The right one is the work: the
 * editor, the verdict and the result. On desktop the work sheet stays in view
 * while the tables scroll; under 1024px they stack.
 */
/** Ends a red-pen note with a full stop unless it already ends a sentence ("did you mean name?"). */
const endSentence = (note: string) => (/[.?!]$/.test(note) ? note : `${note}.`);

export function LessonView({ lesson, crumbs }: { lesson: LessonDefinition; crumbs: Crumb[] }) {
  const { sql, status, fatal, checkerReady, outcome, result, sandboxTables } = useLesson();
  const { lastRunSql, hintsShown, answerShown, completion, explained, attempt } = useLesson();
  const { setSql, startOver, redo, run, open, showHint, showAnswer } = useLesson();
  const ids = { title: useId(), task: useId(), keys: useId(), work: useId(), verdict: useId() };
  // Watch it run opens under the result on request, and starts again from step 1 on every run.
  const [watching, setWatching] = useState(false);
  const [replay, setReplay] = useState(0);
  // Every query on the page is shown in the house style: the editor, the answer, the example.
  const identifiers = useMemo(() => lessonIdentifiers(lesson), [lesson]);
  const answer = useMemo(() => formatSql(lesson.goal.referenceSql, identifiers), [lesson.goal.referenceSql, identifiers]);
  // Read-only lessons list their tables straight from the content; sandbox lessons look in a fresh copy.
  const staticTables = useMemo(() => datasetTables(lesson), [lesson]);
  const tables = lesson.sandbox ? (sandboxTables ?? staticTables) : staticTables;
  // The text differs from what last ran: verdicts below belong to the old text.
  // Tidying the layout is not an edit: only a change of words or symbols is.
  const edited = lastRunSql !== null && !sameQuery(sql, lastRunSql);
  const showApproved = outcome.kind === "approved" && !edited;
  const moreHints = hintsShown < lesson.hints.length;
  const nextLesson = lesson.nextLessonId ? getLesson(lesson.nextLessonId) : undefined;
  const chapter = chapterOfLesson(lesson.id);
  const chaptersHref = chapter ? `/chapters#chapter-${chapter.n}` : "/chapters";

  // The red pen from the last run: a circle in the editor and a note at the end of the line,
  // and on the Tables list a red line under the tab of the table to look at.
  const diagnosis = outcome.kind === "diagnostic" ? outcome.diagnosis : null;
  const wrongPen = outcome.kind === "wrong" ? outcome.pen : undefined;
  const wholeQuery = diagnosis !== null && diagnosis.index < 0;
  const pen = useMemo<PenMark | null>(() => {
    if (wrongPen) return { from: wrongPen.start, to: wrongPen.end, note: wrongPen.note };
    if (!diagnosis || diagnosis.index < 0) return null;
    const tok = diagnosis.tokens[diagnosis.index];
    if (tok) return { from: tok.start, to: tok.end, note: diagnosis.note };
    const end = diagnosis.tokens[diagnosis.tokens.length - 1]?.end ?? 0;
    return { from: end, to: end, note: diagnosis.note };
  }, [diagnosis, wrongPen]);
  const flag: TableFlag | undefined = outcome.kind === "wrong" ? outcome.flag : diagnosis?.table ? { table: diagnosis.table } : undefined;
  const circled = wrongPen
    ? `"${lastRunSql?.slice(wrongPen.start, wrongPen.end) ?? ""}"`
    : !diagnosis
      ? ""
      : diagnosis.index < 0
        ? "the whole query"
        : diagnosis.index >= diagnosis.tokens.length
          ? "the end of the query"
          : `"${diagnosis.tokens[diagnosis.index]?.text ?? ""}"`;
  const lookAt = flag ? ` Look at the ${flag.table} table.` : "";

  useEffect(() => {
    void open(lesson);
  }, [open, lesson]);

  const runQuery = useCallback(async () => {
    await run();
    setReplay((r) => r + 1);
  }, [run]);

  // Try again: a fresh starter query, and the work sheet back in view.
  const redoLesson = useCallback(() => {
    redo();
    setWatching(false);
    requestAnimationFrame(() =>
      document.getElementById(ids.work)?.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion() ? "auto" : "smooth" }),
    );
  }, [redo, ids.work]);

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
  const verdict = resultVerdict(outcome.kind, edited);

  return (
    <div className="mx-auto grid w-full max-w-[1280px] items-start gap-5 px-2.5 pb-16 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-8">
      {/* The brief: what to do, and every table the lesson can use. */}
      <section aria-labelledby={ids.title} className={`${SHEET} text-[17px] leading-[1.55] sm:text-lg`}>
        <div className="mb-3">
          <Breadcrumb items={crumbs} />
        </div>
        <h1 id={ids.title} className="text-balance font-head text-[32px] font-bold leading-[1.12] tracking-[-0.01em] sm:text-[40px]">
          {lesson.headline}
        </h1>
        <p className="mt-3.5 max-w-[62ch]">{lesson.explanation.short}</p>
        <p id={ids.task} className="mt-6 max-w-[62ch] font-semibold">
          {lesson.goal.description}
        </p>
        <p className="mt-1.5 max-w-[62ch] text-base text-ink-2">{lesson.task ?? DEFAULT_TASK}</p>

        <h2 id="tables" className={`${H2} mt-10 scroll-mt-4`}>
          Tables
        </h2>
        <p className="mt-1.5 text-[15px] text-ink-2">
          Everything this lesson can use.{tables.some((t) => t.columns.some((c) => c.references)) ? " Arrows show which column points at which table." : ""}
        </p>
        <TablesList tables={tables} flag={flag} loading={!!lesson.sandbox && !sandboxTables && status !== "error"} />

        <ExampleAndMore lesson={lesson} ready={status !== "booting" && !fatal} identifiers={identifiers} />
      </section>

      {/* The work: the editor, the verdict and the result. */}
      <section
        id={ids.work}
        aria-label="Your query"
        className={`${SHEET} text-[17px] leading-[1.55] sm:text-lg tall-desk:sticky tall-desk:top-4 tall-desk:max-h-[calc(100svh-2rem)] tall-desk:overflow-y-auto`}
      >
        <div
          className={`rounded-card border bg-card [--editor-size:15px] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink sm:[--editor-size:17px] ${
            wholeQuery ? "border-red shadow-[0_0_0_1px_var(--red)]" : "border-ink"
          }`}
        >
          <p aria-hidden className="px-4 pt-2.5 text-sm text-ink-2">
            Your query
          </p>
          <QueryEditor value={sql} onChange={setSql} onRun={() => void runQuery()} label="Your query" describedBy={`${ids.task} ${ids.keys}`} pen={pen} />
        </div>
        {wholeQuery && diagnosis && (
          <p aria-hidden className="mt-2 font-hand text-[15px] leading-none text-red">
            {diagnosis.note}
          </p>
        )}

        {showApproved ? null : (
          <div className="mt-4 flex flex-wrap items-center gap-x-[18px] gap-y-2">
            <Button onClick={() => void runQuery()} disabled={status !== "ready"}>
              {busy && <LoaderCircle size={16} className="animate-spin motion-reduce:animate-none" aria-hidden />}
              {status === "booting" ? "Starting the database" : status === "preparing-checker" ? "Preparing the checker" : status === "running" ? "Running" : "Run"}
            </Button>
            {/* The editor's own keys: read to screen readers everywhere, shown where there is a keyboard. */}
            <span id={ids.keys} className="sr-only text-[15px] text-ink-2 sm:not-sr-only">
              Enter runs it. Shift + Enter adds a line.
            </span>
            <span className="flex flex-wrap gap-x-1 sm:ml-auto">
              {/* Help on request only: hints one at a time, then the answer. */}
              {moreHints && (
                <TextButton className="px-2" onClick={showHint}>
                  Hint
                </TextButton>
              )}
              <TextButton className="px-2" onClick={startOver} disabled={busy}>
                Reset
              </TextButton>
              {canShowAnswer(attempt, hintsShown) && !answerShown && (
                <TextButton className="px-2" onClick={showAnswer}>
                  Answer
                </TextButton>
              )}
              <a href="#tables" className="inline-flex min-h-11 items-center px-2 text-base underline decoration-rule underline-offset-[3px] hover:decoration-current lg:hidden">
                Tables
              </a>
            </span>
          </div>
        )}

        {/* Polite live region: start-up, running, and checker fallback. */}
        <p role="status" aria-live="polite" className="mt-3 flex items-center gap-2 text-[15px] text-ink-2 empty:mt-0">
          {bootLine && <LoaderCircle size={14} className="animate-spin motion-reduce:animate-none" aria-hidden />}
          {bootLine ??
            (status === "ready" && !checkerReady ? "The checker could not load, so mistakes are found by running the query. Everything else works." : null)}
        </p>

        {!showApproved && (hintsShown > 0 || answerShown) && (
          <div aria-live="polite" className="mt-4 space-y-4 text-base">
            {hintsShown > 0 && (
              <ol className="list-decimal space-y-1.5 pl-5">
                {lesson.hints.slice(0, hintsShown).map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ol>
            )}
            {answerShown && (
              <div>
                <p>One answer that works:</p>
                <div className="mt-2 overflow-x-auto rounded-card border border-rule bg-card px-4 py-3">
                  <SqlLine sql={answer} />
                </div>
                <p className="mt-2 text-[15px] text-ink-2">You can still finish, but this exercise will count as revealed, not mastered.</p>
                <TextButton onClick={() => setSql(answer)}>Put it in the editor</TextButton>
              </div>
            )}
          </div>
        )}

        {/* The verdict: what went wrong and where, or the stamp. */}
        {(diagnosis || outcome.kind === "wrong" || outcome.kind === "system" || showApproved) && (
          <div id={ids.verdict} className="mt-7 border-t border-rule pt-[22px]">
            {diagnosis && (
              <div role="alert">
                {edited && <p className="mb-1 text-[15px] text-ink-2">From your last run. Run again to check your changes.</p>}
                <h3 className="font-read text-[19px] font-semibold text-red">Not correct yet.</h3>
                <p className="sr-only">
                  The red pen circles {circled}: {endSentence(diagnosis.note)}{lookAt}
                </p>
                <p className="mt-1.5 max-w-[60ch]">{diagnosis.message}</p>
                {diagnosis.hint && <p className="mt-1.5 max-w-[60ch] text-base text-ink-2">{diagnosis.hint}</p>}
              </div>
            )}
            {outcome.kind === "wrong" && (
              <div role="alert">
                {edited && <p className="mb-1 text-[15px] text-ink-2">From your last run. Run again to check your changes.</p>}
                <h3 className="font-read text-[19px] font-semibold text-red">Not correct yet.</h3>
                {outcome.pen && (
                  <p className="sr-only">
                    The red pen circles {circled}: {endSentence(outcome.pen.note)}{lookAt}
                  </p>
                )}
                <p className="mt-1.5 max-w-[60ch]">{outcome.hint}</p>
              </div>
            )}
            {outcome.kind === "system" && (
              <p role="alert" className="text-red">
                {outcome.message} Reload the page to try again.
              </p>
            )}
            {showApproved && (
              <div role="status">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
                  <span className="stamp stamp-in">SOLVED</span>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    {nextLesson ? <ButtonLink href={`/lesson/${nextLesson.id}`}>Next lesson</ButtonLink> : null}
                    <TextLink href={chaptersHref} className="px-2">
                      Back to chapters
                    </TextLink>
                    <TextButton className="px-2" onClick={redoLesson}>
                      Try again
                    </TextButton>
                  </div>
                </div>
                {completion === "revealed" && (
                  <p className="mt-4 text-[15px] text-ink-2">You finished with the answer shown, so this counts as revealed, not mastered.</p>
                )}
                {!nextLesson && <p className="mt-4 text-base">That was the last lesson.</p>}
              </div>
            )}
          </div>
        )}

        {fatal && (
          <p role="alert" className="mt-4 text-red">
            {fatal}
          </p>
        )}

        <section aria-labelledby={`${ids.work}-result`} className="mt-9">
          <h2 id={`${ids.work}-result`} className={H2}>
            Result
          </h2>
          {result ? (
            <>
              <p className="mb-2 mt-1.5 text-[15px] text-ink-2">
                {lesson.sandbox && !result.error ? "The table afterwards, on a fresh copy of the data. " : ""}
                {resultCountText(result)}
                {verdict ? `. ${verdict.text}.` : ""}
              </p>
              <ResultTable result={result} stale={edited} />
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
                <div className="mt-2 rounded-card border border-rule bg-card">
                  {/* Steps move only when asked: the design keeps motion to the stamp. */}
                  <StepThrough explained={explained} sql={sql} empty="" replay={replay} reducedMotion />
                </div>
              )}
            </>
          ) : (
            <p className="mt-1.5 text-base text-ink-2">
              {diagnosis ? "Nothing ran. Fix the circled mistake, then run it again." : `Run your ${lesson.sandbox ? "statement" : "query"} to see what it returns.`}
            </p>
          )}
        </section>
      </section>
    </div>
  );
}
