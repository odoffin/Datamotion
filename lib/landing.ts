import { chapters } from "@/content/chapters";
import { datasets } from "@/content/datasets";
import { getLesson, lessons } from "@/content/lessons";
import { QUESTIONS } from "@/lib/placement";

/**
 * Everything the landing page shows about the product, computed from the
 * product's own content so the page cannot drift from it.
 */

/** The lesson the landing page demonstrates: Filtering, whose ledger animates row by row. */
const demoLesson = getLesson("filter") ?? Object.values(lessons)[0]!;

/** Where a new visitor starts: the first lesson of the first chapter that has one. */
const firstChapter = chapters.find((c) => c.lessonIds.some((id) => getLesson(id)));
export const start = {
  lessonId: firstChapter?.lessonIds.find((id) => getLesson(id)) ?? demoLesson.id,
  chapterName: firstChapter?.name ?? demoLesson.title,
};
const dataset = datasets[demoLesson.datasetId];
const table = dataset.tables.find((t) => t.name === demoLesson.table)!;

/** The demo lesson's goal, `amount > 50`. tests/landing.test.ts checks it against the goal's SQL on DuckDB. */
export const DEMO_RULE = { column: "amount", text: "amount > 50", keeps: (amount: number) => amount > 50 } as const;

const ruleIndex = table.columns.findIndex((c) => c.name === DEMO_RULE.column);
const amounts = table.rows.map((row) => {
  const v = row[ruleIndex];
  return typeof v === "number" ? v : Number(v);
});

export const HERO_ROW_COUNT = 8;

export interface DemoRow {
  /** 1-based, in table order. */
  position: number;
  amount: number;
  kept: boolean;
}

export const demo = {
  lessonId: demoLesson.id,
  table: table.name,
  ruleColumn: DEMO_RULE.column,
  /** The query the hero slip types: the lesson's goal. */
  sql: demoLesson.goal.referenceSql,
  rows: amounts.slice(0, HERO_ROW_COUNT).map((amount, i): DemoRow => ({ position: i + 1, amount, kept: DEMO_RULE.keeps(amount) })),
  totalRows: amounts.length,
};

export const keptShown = demo.rows.filter((r) => r.kept).length;

/** "first 8 of 40 rows: 3 kept" */
export const heroTally = `first ${demo.rows.length} of ${demo.totalRows} rows: ${keptShown} kept`;

/** Splits a query before WHERE so it can wrap onto two lines on narrow slips. */
export function splitAtWhere(sql: string): [string, string] | [string] {
  const at = sql.search(/\sWHERE\s/i);
  return at < 0 ? [sql] : [sql.slice(0, at), sql.slice(at + 1)];
}

export interface ChapterLine {
  n: number;
  name: string;
  /** Written lessons that open today. */
  ready: number;
}

export const chapterLines: ChapterLine[] = chapters.map((c) => ({
  n: c.n,
  name: c.name,
  ready: c.lessonIds.filter((id) => getLesson(id)).length,
}));

export const lessonsReady = chapterLines.reduce((sum, c) => sum + c.ready, 0);

/** "Every chapter has lessons ready, 50 in all." or how many are ready while some are still being written. */
export function readySentence(): string {
  if (chapterLines.every((c) => c.ready > 0)) return `Every chapter has lessons ready, ${lessonsReady} in all.`;
  const ready = lessonsReady === 1 ? "One lesson is" : `${capitalise(countWord(lessonsReady))} lessons are`;
  return `${ready} ready to try today. The rest are being written one chapter at a time.`;
}

export function readyLabel(ready: number): string {
  return ready === 0 ? "being written" : `${ready} ${ready === 1 ? "lesson" : "lessons"} ready`;
}

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];

/** Small counts as words in running text ("twelve chapters"). */
export function countWord(n: number): string {
  return WORDS[n] ?? String(n);
}

export const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const chapterCount = chapters.length;
export const quizLength = QUESTIONS.length;
