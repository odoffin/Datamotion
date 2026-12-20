import type { SqlError } from "./check";
import { editDistance, lex, normToken, type Token } from "./lex";

/**
 * Errors that point at the tables. When a name is wrong, or a query runs but
 * joins the wrong column, the red pen circles the word in the editor and the
 * Tables list marks the table the learner should look at.
 */

/** A table as the checker sees it: its name and columns, and where each key points. */
export interface TableShape {
  name: string;
  columns: readonly { name: string; references?: string }[];
}

/** What the Tables list marks after a run: a red line under one tab, a pen note above it, an arrow in red. */
export interface TableFlag {
  table: string;
  /** A few words in red pen above the tab, e.g. "p.id lives here". */
  note?: string;
  /** "orders.product_id": its arrow is drawn in red. */
  link?: string;
}

const isName = (t: Token | undefined): t is Token => !!t && (t.kind === "word" || t.kind === "ident");
const isKeyword = (t: Token | undefined, word: string) => !!t && t.kind === "keyword" && t.text.toLowerCase() === word;
const low = (t: Token) => normToken(t);

function shapeOf(shapes: readonly TableShape[], name: string | undefined): TableShape | undefined {
  return name === undefined ? undefined : shapes.find((s) => s.name.toLowerCase() === name);
}

/**
 * The tables a query names, in order, and every name that stands for one:
 * the table's own name and any short name it is given (orders o, orders AS o).
 */
export function queryTables(tokens: readonly Token[], shapes: readonly TableShape[]): { aliases: Map<string, string>; tables: string[] } {
  const aliases = new Map<string, string>();
  const tables: string[] = [];
  tokens.forEach((t, i) => {
    if (!isName(t) || tokens[i - 1]?.text === "." || tokens[i + 1]?.text === ".") return;
    const name = low(t);
    if (!shapeOf(shapes, name)) return;
    if (!tables.includes(name)) tables.push(name);
    aliases.set(name, name);
    const next = tokens[i + 1];
    const alias = isKeyword(next, "as") ? tokens[i + 2] : next;
    if (isName(alias) && !shapeOf(shapes, low(alias))) aliases.set(low(alias), name);
  });
  return { aliases, tables };
}

/** "id, name, city": the columns in their own order, as the Tables list shows them. */
function columnList(shape: TableShape): string {
  return shape.columns.map((c) => c.name).join(", ");
}

function closest(word: string, options: readonly string[]): string | null {
  let best: string | null = null;
  let bestDistance = 3;
  for (const o of options) {
    const d = editDistance(word.toLowerCase(), o.toLowerCase());
    if (d < bestDistance) {
      best = o;
      bestDistance = d;
    }
  }
  return best;
}

export interface TablePointer {
  /** The token to circle, an index into lex(sql). */
  index: number;
  /** The table the learner should look at. */
  table: string;
  message: string;
  note: string;
  hint: string;
}

/**
 * For an unknown column or table: the word to circle, the table it belongs to
 * (or most likely means), and a message that names that table and lists its
 * real columns, e.g. `No column "nam" in customers. It has: id, name, city.`
 * Null when DuckDB's error is about something else, or the table is unclear.
 */
export function pointAtTable(sql: string, error: SqlError, shapes: readonly TableShape[]): TablePointer | null {
  const raw = error.raw ?? error.message;
  const tokens = lex(sql);
  const { aliases, tables } = queryTables(tokens, shapes);
  const find = (word: string, qualifier?: string) =>
    tokens.findIndex(
      (t, i) =>
        isName(t) &&
        low(t) === word.toLowerCase() &&
        (qualifier === undefined ? tokens[i - 1]?.text !== "." : tokens[i - 1]?.text === "." && !!tokens[i - 2] && low(tokens[i - 2]!) === qualifier),
    );

  const columnPointer = (col: string, index: number, table: string | undefined): TablePointer | null => {
    const shape = shapeOf(shapes, table);
    if (!shape || index < 0) return null;
    const near = closest(col, shape.columns.map((c) => c.name));
    return {
      index,
      table: shape.name,
      message: `No column "${col}" in ${shape.name}. It has: ${columnList(shape)}.`,
      note: near ? `did you mean ${near}?` : `not in ${shape.name}`,
      hint: "Check the spelling against its columns in the Tables list, then run again.",
    };
  };

  // SELECT c.nam ...: the short name tells us the table.
  let m = /Table "([^"]+)" does not have a column named "([^"]+)"/.exec(raw);
  if (m) {
    const qualifier = m[1]!.toLowerCase();
    return columnPointer(m[2]!, find(m[2]!, qualifier), aliases.get(qualifier));
  }

  // SELECT nam ...: the table among this query's that has the closest column.
  m = /Referenced column "([^"]+)" not found/.exec(raw);
  if (m) {
    const col = m[1]!;
    let best: { table: string; d: number } | null = null;
    for (const t of tables) {
      const d = Math.min(...(shapeOf(shapes, t)?.columns.map((c) => editDistance(col.toLowerCase(), c.name.toLowerCase())) ?? [Infinity]));
      if (!best || d < best.d) best = { table: t, d };
    }
    return columnPointer(col, find(col), best?.table);
  }

  // UPDATE products SET prise = ...: the table being changed.
  m = /Referenced update column (\S+) not found/.exec(raw);
  if (m) return columnPointer(m[1]!, find(m[1]!), tables[0]);

  // FROM customer: the table DuckDB suggests, or the nearest name.
  m = /Table with name (\S+) does not exist/.exec(raw);
  if (m) {
    const name = m[1]!;
    const index = find(name);
    const suggested = /Did you mean "([^"]+)"/.exec(raw)?.[1]?.toLowerCase();
    const shape = shapeOf(shapes, suggested) ?? shapeOf(shapes, closest(name, shapes.map((s) => s.name))?.toLowerCase());
    if (!shape || index < 0) return null;
    return {
      index,
      table: shape.name,
      message: `No table called "${name}". Did you mean ${shape.name}? It has: ${columnList(shape)}.`,
      note: `did you mean ${shape.name}?`,
      hint: "Check the table name against the Tables list, then run again.",
    };
  }
  return null;
}

/** One token of a query with short names and spacing taken out, so two ways of writing it compare equal. */
interface Norm {
  key: string;
  start: number;
  end: number;
  table?: string;
  column?: string;
  kind: "column" | "value" | "other";
}

function normalise(sql: string, shapes: readonly TableShape[]): { norm: Norm[]; aliases: Map<string, string> } {
  const tokens = lex(sql);
  const { aliases, tables } = queryTables(tokens, shapes);
  const norm: Norm[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (t.kind === "punct" && t.text === ";") continue;
    const name = isName(t) ? low(t) : "";
    // A table, with any short name it is given dropped.
    if (isName(t) && shapeOf(shapes, name) && tokens[i - 1]?.text !== "." && tokens[i + 1]?.text !== ".") {
      norm.push({ key: `table:${name}`, start: t.start, end: t.end, kind: "other" });
      const next = tokens[i + 1];
      if (isKeyword(next, "as") && isName(tokens[i + 2]) && aliases.get(low(tokens[i + 2]!)) === name) i += 2;
      else if (isName(next) && aliases.get(low(next)) === name && !shapeOf(shapes, low(next))) i += 1;
      continue;
    }
    // c.id: the column, whichever short name it was reached through.
    const col = tokens[i + 2];
    if (isName(t) && tokens[i + 1]?.text === "." && isName(col)) {
      const table = aliases.get(name);
      if (table) {
        norm.push({ key: `column:${table}.${low(col)}`, start: t.start, end: col.end, table, column: low(col), kind: "column" });
        i += 2;
        continue;
      }
    }
    if (isName(t)) {
      // An output name (AS customer) stays a plain word.
      if (isKeyword(tokens[i - 1], "as")) {
        norm.push({ key: `name:${name}`, start: t.start, end: t.end, kind: "other" });
        continue;
      }
      // A bare column that only one of the query's tables has.
      const owners = tables.filter((tb) => shapeOf(shapes, tb)?.columns.some((c) => c.name.toLowerCase() === name));
      if (owners.length === 1) {
        norm.push({ key: `column:${owners[0]}.${name}`, start: t.start, end: t.end, table: owners[0]!, column: name, kind: "column" });
        continue;
      }
    }
    const value = t.kind === "number" || t.kind === "string";
    norm.push({ key: `${t.kind}:${normToken(t)}`, start: t.start, end: t.end, kind: value ? "value" : "other" });
  }
  return { norm, aliases };
}

/** "customers" → "customer", "order_log" → "order log". */
function singular(table: string): string {
  const words = table.replaceAll("_", " ");
  if (words.endsWith("ies")) return `${words.slice(0, -3)}y`;
  if (words.endsWith("s") && !words.endsWith("ss")) return words.slice(0, -1);
  return words;
}

const article = (word: string) => (/^[aeiou]/i.test(word) ? "an" : "a");

export interface WrongOperand {
  /** The span to circle in the learner's text. */
  start: number;
  end: number;
  /** What the circled operand actually is, e.g. "a customer's id". */
  note: string;
  flag?: TableFlag;
}

/**
 * A query that runs but returns the wrong rows: compares it with the
 * reference, ignoring short names and spacing. When exactly one operand
 * differs (a column or a value), returns it to circle, says what it really
 * is, and names the table the right one comes from. Null otherwise, so the
 * usual message stands alone.
 */
export function findWrongOperand(sql: string, referenceSql: string, shapes: readonly TableShape[]): WrongOperand | null {
  const learner = normalise(sql, shapes);
  const reference = normalise(referenceSql, shapes).norm;
  if (learner.norm.length !== reference.length) return null;
  const diffs = learner.norm.flatMap((n, i) => (n.key === reference[i]!.key ? [] : [i]));
  if (diffs.length !== 1) return null;
  const i = diffs[0]!;
  const got = learner.norm[i]!;
  const want = reference[i]!;

  if (got.kind === "value" && want.kind === "value") return { start: got.start, end: got.end, note: "check this value" };
  if (got.kind !== "column" || want.kind !== "column" || !got.table || !want.table || !got.column || !want.column) return null;

  const thing = singular(got.table);
  const flag: TableFlag = { table: want.table };
  if (want.table !== got.table) {
    // Name it the way the learner does: their short name for that table, if they gave one.
    const short = [...learner.aliases].find(([alias, table]) => table === want.table && alias !== table)?.[0] ?? want.table;
    flag.note = `${short}.${want.column} lives here`;
  }
  // The other side of "=": if its arrow points at the right column, draw that arrow in red.
  const other = learner.norm[i - 1]?.key === "op:=" ? learner.norm[i - 2] : learner.norm[i + 1]?.key === "op:=" ? learner.norm[i + 2] : undefined;
  if (other?.kind === "column" && other.table && other.column) {
    const ref = shapeOf(shapes, other.table)?.columns.find((c) => c.name.toLowerCase() === other.column)?.references;
    if (ref?.toLowerCase() === `${want.table}.${want.column}`) flag.link = `${other.table}.${other.column}`;
  }
  return { start: got.start, end: got.end, note: `${article(thing)} ${thing}'s ${got.column}`, flag };
}
