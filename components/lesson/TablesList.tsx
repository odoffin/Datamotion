"use client";

import { ChevronRight } from "lucide-react";
import { DataTable } from "@/components/ResultTable";
import type { LessonTable } from "@/lib/lesson-tables";

/** Marks the Tables list draws after a wrong run: a red line under one tab, a pen note on it, a link in red. */
export interface TableFlag {
  table: string;
  /** A few words in red pen above the tab, e.g. "p.id lives here". */
  note?: string;
  /** "orders.product_id": its arrow is underlined in red. */
  link?: string;
}

function TableCard({ table, flag }: { table: LessonTable; flag?: TableFlag }) {
  const flagged = flag?.table === table.name;
  const rows = table.rowCount === 1 ? "1 row" : `${table.rowCount} rows`;
  return (
    <section aria-labelledby={`table-${table.name}`} className="relative mt-[46px] rounded-card border border-rule bg-card">
      {/* The folder tab: the table's name and size. A red underline points at it after a mistake. */}
      <h3
        id={`table-${table.name}`}
        className={`absolute bottom-full left-3.5 flex h-[30px] items-center gap-2.5 rounded-t-[5px] bg-tab px-3.5 font-code text-[15px] font-bold text-ink ${
          flagged ? "shadow-[inset_0_-3px_0_var(--red)]" : ""
        }`}
      >
        {table.name}
        <span className="font-read text-[13px] font-normal">{table.created ? "your statement makes it" : rows}</span>
        {flagged && <span className="sr-only">(look here)</span>}
      </h3>
      {flagged && flag?.note && (
        <span aria-hidden className="absolute bottom-[calc(100%+4px)] right-3.5 inline-block -rotate-3 whitespace-nowrap font-hand text-[15px] leading-none text-red">
          {flag.note}
        </span>
      )}
      {table.created ? (
        <p className="px-4 py-3 text-base text-ink-2">This table does not exist yet. Your statement creates it.</p>
      ) : (
        <>
          <dl className="grid grid-cols-[max-content_max-content_1fr] px-4 pb-1 pt-1.5 font-code text-sm leading-normal sm:text-[15px]">
            {table.columns.map((c) => {
              const linkFlagged = flag?.link === `${table.name}.${c.name}`;
              return (
                <div key={c.name} className="contents [&:last-child>*]:border-b-0">
                  <dt className="border-b border-dotted border-rule py-[7px] pr-3.5 font-bold sm:pr-[22px]">{c.name}</dt>
                  <dd className="border-b border-dotted border-rule py-[7px] pr-3.5 text-ink-2 sm:pr-[22px]">{c.type}</dd>
                  <dd className="min-w-0 whitespace-nowrap border-b border-dotted border-rule py-[7px] text-ink-2">
                    {c.references && (
                      <span className={linkFlagged ? "text-red underline decoration-red underline-offset-[3px]" : ""}>
                        <span aria-hidden>→ </span>
                        <span className="sr-only">points at </span>
                        {c.references}
                      </span>
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
          {table.rows.length > 0 ? (
            <details className="group border-t border-rule">
              <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 px-4 text-[15px] [&::-webkit-details-marker]:hidden">
                <ChevronRight size={14} aria-hidden className="shrink-0 transition-transform duration-[120ms] group-open:rotate-90 motion-reduce:transition-none" />
                Show {table.rows.length} {table.rows.length === 1 ? "row" : "rows"}
              </summary>
              <div className="px-4 pb-3">
                <DataTable columns={table.columns.map((c) => c.name)} rows={table.rows} caption={`The first rows of ${table.name}`} />
              </div>
            </details>
          ) : (
            <p className="border-t border-rule px-4 py-3 text-[15px] text-ink-2">No rows yet.</p>
          )}
        </>
      )}
    </section>
  );
}

/** Every table the lesson can use, always open: a folder tab, its columns and types, and where each key points. */
export function TablesList({ tables, flag, loading }: { tables: LessonTable[]; flag?: TableFlag; loading?: boolean }) {
  return (
    <div>
      {tables.map((t) => (
        <TableCard key={t.name} table={t} flag={flag} />
      ))}
      {loading && <p className="mt-6 text-[15px] text-ink-2">Opening the tables this lesson makes.</p>}
    </div>
  );
}
