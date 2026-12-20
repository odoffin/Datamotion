"use client";

import { useEffect, useMemo, useState } from "react";
import { Disclosure } from "@/components/paper";
import { DataTable } from "@/components/ResultTable";
import type { LessonDefinition } from "@/content/lessons/types";
import { formatSql } from "@/engine/format";
import type { QueryResult } from "@/engine/query-runner";
import { splitStatements } from "@/engine/sandbox";
import { readOnlyRunner, sandboxExec } from "@/lib/engine/db";
import { SqlLine } from "./SqlLine";

/** Rows of the example's result shown on the page. */
const SHOWN = 5;

/** The worked example's real result, run once the lesson's data is loaded and the disclosure is open. */
function useExample(lesson: LessonDefinition, ready: boolean): QueryResult | null {
  const [result, setResult] = useState<{ id: string; result: QueryResult } | null>(null);
  const example = lesson.teach?.example;
  useEffect(() => {
    if (!ready || !example) return;
    let live = true;
    const run = async (): Promise<QueryResult> => {
      if (!lesson.sandbox) return readOnlyRunner.run(example.sql);
      // Lessons that change data: run on a fresh copy, then show the table afterwards.
      const statements = splitStatements(example.sql) ?? [];
      const ran = await sandboxExec({ setup: lesson.sandbox.setup, ...(example.check ? { check: example.check } : {}) }, statements);
      return ran.ok ? ran.result : { columns: [], rows: [], ms: 0, error: ran.error };
    };
    void run().then((r) => {
      if (live) setResult({ id: lesson.id, result: r });
    });
    return () => {
      live = false;
    };
  }, [ready, example, lesson.id, lesson.sandbox]);
  return result?.id === lesson.id ? result.result : null;
}

function ExampleResult({ result }: { result: QueryResult }) {
  if (result.error) return <p className="text-base text-ink-2">The example could not run here.</p>;
  const more = result.rows.length - SHOWN;
  return (
    <div>
      <DataTable columns={result.columns} rows={result.rows.slice(0, SHOWN)} empty="It returns no rows." caption="The example's result" />
      {more > 0 && <p className="mt-2 text-[15px] text-ink-2">{more === 1 ? "1 more row" : `${more} more rows`}.</p>}
    </div>
  );
}

const LABEL = "font-read text-base font-semibold";

/**
 * Everything beyond the short explanation, closed until asked for: a worked
 * example on other data (run live), an everyday picture, the steps, the usual
 * mistake, the line to remember and the long version.
 */
export function ExampleAndMore({ lesson, ready, identifiers }: { lesson: LessonDefinition; ready: boolean; identifiers: readonly string[] }) {
  const t = lesson.teach;
  const [open, setOpen] = useState(false);
  const result = useExample(lesson, ready && open);
  const sql = useMemo(() => (t ? formatSql(t.example.sql, identifiers) : ""), [t, identifiers]);
  return (
    <Disclosure label="Example and more" className="mt-9 border-t border-rule" summaryClassName="text-[17px] font-semibold" onToggle={setOpen}>
      <div className="max-w-[62ch] space-y-4 pb-2 pt-1 text-base leading-[1.55]">
        {t && (
          <>
            <div className="overflow-x-auto rounded-card border border-rule bg-card px-4 py-3.5">
              <SqlLine sql={sql} />
            </div>
            <p>{t.example.says}</p>
            {result ? (
              <ExampleResult result={result} />
            ) : (
              <p className="text-[15px] text-ink-2">{ready ? "Running the example." : "The example runs once the database is ready."}</p>
            )}
            <section>
              <h3 className={LABEL}>Think of it like this</h3>
              <p className="mt-1">{t.picture}</p>
            </section>
            <section>
              <h3 className={LABEL}>How it works</h3>
              <ol className="mt-1.5 list-decimal space-y-1.5 pl-5">
                {t.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </section>
            <section>
              <h3 className={LABEL}>Watch out</h3>
              <p className="mt-1">{t.watchOut}</p>
            </section>
            <section>
              <h3 className={LABEL}>Remember</h3>
              <p className="mt-1">{t.remember}</p>
            </section>
          </>
        )}
        {lesson.explanation.long.length > 0 && (
          <section className="space-y-3">
            <h3 className={LABEL}>In more detail</h3>
            {lesson.explanation.long.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </section>
        )}
      </div>
    </Disclosure>
  );
}
