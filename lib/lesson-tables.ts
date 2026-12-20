import { datasets } from "@/content/datasets";
import type { LessonDefinition } from "@/content/lessons/types";
import { lex } from "@/engine/lex";
import type { QueryResult } from "@/engine/query-runner";
import type { SandboxExec } from "@/engine/sandbox";

/** Rows shown under "Show 5 rows". */
export const SAMPLE_ROWS = 5;

export interface LessonColumn {
  name: string;
  type: string;
  /** The column this one points at, e.g. "customers.id". */
  references?: string;
}

/** One table the lesson can use, as the Tables list shows it. */
export interface LessonTable {
  name: string;
  columns: LessonColumn[];
  rowCount: number;
  /** The first SAMPLE_ROWS rows. */
  rows: unknown[][];
  /** Not there yet: the learner's statement creates it. */
  created?: boolean;
}

const NAME = /^[a-z_][a-z0-9_]*$/;

/**
 * Every name that could be a table the lesson uses: its main table first, then
 * each word of the answer in order. Callers keep the ones that are tables.
 */
export function candidateTableNames(lesson: LessonDefinition): string[] {
  const names = [lesson.table, ...lex(lesson.goal.referenceSql).filter((t) => t.kind === "word").map((t) => t.text)];
  return [...new Set(names.map((n) => n.toLowerCase()))].filter((n) => NAME.test(n));
}

/** The lesson's tables that come from its dataset, read straight from the content (no database needed). */
export function datasetTables(lesson: LessonDefinition): LessonTable[] {
  const tables = datasets[lesson.datasetId].tables;
  return candidateTableNames(lesson).flatMap((name) => {
    const t = tables.find((x) => x.name === name);
    if (!t) return [];
    return [
      {
        name: t.name,
        columns: t.columns.map((c) => ({ name: c.name, type: c.type, ...(c.references ? { references: c.references } : {}) })),
        rowCount: t.rows.length,
        rows: t.rows.slice(0, SAMPLE_ROWS).map((r) => [...r]),
      },
    ];
  });
}

const ok = (r: { ok: boolean; result?: QueryResult }): QueryResult | null =>
  r.ok && r.result && !r.result.error ? r.result : null;

/**
 * Sandbox lessons: the tables as they stand on a fresh copy, before the
 * learner's statement, including those the lesson's setup makes. The main
 * table comes back as `created` when the statement is what makes it.
 */
export async function sandboxTables(lesson: LessonDefinition, exec: SandboxExec): Promise<LessonTable[]> {
  const setup = lesson.sandbox?.setup;
  const names = candidateTableNames(lesson);
  const list = names.map((n) => `'${n}'`).join(", ");
  const cols = ok(
    await exec(
      {
        setup,
        check: `SELECT table_name, column_name, data_type FROM information_schema.columns WHERE table_name IN (${list}) ORDER BY table_name, ordinal_position`,
      },
      [],
    ),
  );
  const fromDataset = new Map(datasetTables(lesson).map((t) => [t.name, t]));
  const out: LessonTable[] = [];
  for (const name of names) {
    const known = fromDataset.get(name);
    if (known) {
      out.push(known);
      continue;
    }
    const columns = (cols?.rows ?? []).filter((r) => r[0] === name).map((r) => ({ name: String(r[1]), type: String(r[2]) }));
    if (columns.length === 0) {
      if (name === lesson.table.toLowerCase()) out.push({ name, columns: [], rowCount: 0, rows: [], created: true });
      continue;
    }
    const rows = ok(await exec({ setup, check: `SELECT * FROM "${name}"` }, []));
    out.push({ name, columns, rowCount: rows?.rows.length ?? 0, rows: (rows?.rows ?? []).slice(0, SAMPLE_ROWS) });
  }
  return out;
}
