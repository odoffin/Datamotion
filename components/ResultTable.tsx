"use client";

import { useId, useState } from "react";
import type { RunQueryResult } from "@/lib/engine/db";
import { TextButton } from "./paper";
import { formatCell } from "./stage/format";

export function resultCountText(result: RunQueryResult): string {
  if (result.error) return "No result";
  const n = result.rows.length;
  return `${n} ${n === 1 ? "row" : "rows"} in ${result.ms.toFixed(1)} ms`;
}

/** Columns whose values are all numbers line up on the right. */
function numericColumns(columns: readonly string[], rows: readonly (readonly unknown[])[]): boolean[] {
  return columns.map((_, c) => {
    const values = rows.map((r) => r[c]).filter((v) => v !== null && v !== undefined);
    return values.length > 0 && values.every((v) => typeof v === "number" || typeof v === "bigint");
  });
}

interface DataTableProps {
  columns: readonly string[];
  rows: readonly (readonly unknown[])[];
  /** Show this many rows, with a button for the rest. */
  limit?: number;
  /** Said in place of rows when there are none. */
  empty?: string;
  caption?: string;
  className?: string;
}

/** Rows of data as typed on an index card: Courier Prime, a ruled head, dotted lines between rows. */
export function DataTable({ columns, rows, limit, empty = "No rows came back.", caption, className = "" }: DataTableProps) {
  const bodyId = useId();
  const [all, setAll] = useState(false);
  const numeric = numericColumns(columns, rows);
  const cut = limit !== undefined && rows.length > limit && !all;
  const shown = cut ? rows.slice(0, limit) : rows;
  return (
    <div className={className}>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse font-code text-[15px] leading-[1.4]">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead>
            <tr>
              {columns.map((c, i) => (
                <th
                  key={`${c}-${i}`}
                  scope="col"
                  className={`whitespace-nowrap border-b-2 border-ink py-2 pr-4 font-bold last:pr-0 ${numeric[i] ? "text-right" : "text-left"}`}
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody id={bodyId}>
            {shown.length === 0 ? (
              <tr>
                <td colSpan={Math.max(columns.length, 1)} className="py-3.5 font-read text-base text-ink-2">
                  {empty}
                </td>
              </tr>
            ) : (
              shown.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, c) => (
                    <td
                      key={c}
                      className={`whitespace-pre border-b border-dotted border-rule py-2 pr-4 align-top last:pr-0 ${numeric[c] ? "text-right tabular-nums" : ""}`}
                    >
                      {formatCell(cell)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {limit !== undefined && rows.length > limit && (
        <TextButton aria-expanded={all} aria-controls={bodyId} onClick={() => setAll((a) => !a)}>
          {all ? `Show the first ${limit} rows` : `Show all ${rows.length} rows`}
        </TextButton>
      )}
    </div>
  );
}

/** What the learner's query returned: at most ten rows, the rest on request, or DuckDB's own error message. */
export function ResultTable({ result, stale = false }: { result: RunQueryResult; stale?: boolean }) {
  if (result.error) {
    return (
      <p className="py-2 text-base text-ink-2">
        {result.error}
      </p>
    );
  }
  // Rows from an older query stay readable but visibly out of date.
  return <DataTable columns={result.columns} rows={result.rows} limit={10} caption="Your result" className={stale ? "opacity-60" : ""} />;
}
