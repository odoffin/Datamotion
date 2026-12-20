import { beforeAll, describe, expect, it } from "vitest";
import { shop } from "@/content/datasets/shop";
import { getLesson, lessons } from "@/content/lessons";
import type { QueryRunner } from "@/engine/query-runner";
import { runInSandbox, type SandboxExec } from "@/engine/sandbox";
import { candidateTableNames, datasetTables, sandboxTables } from "@/lib/lesson-tables";
import { createNodeRunner } from "./node-runner";

const lesson = (id: string) => {
  const l = getLesson(id);
  if (!l) throw new Error(`no lesson ${id}`);
  return l;
};

describe("datasetTables", () => {
  it("lists every table of Join three tables, its main table first", () => {
    const tables = datasetTables(lesson("three-tables"));
    expect(tables.map((t) => t.name)).toEqual(["orders", "customers", "products"]);
    expect(tables.map((t) => t.rowCount)).toEqual([40, 12, 15]);
    expect(tables[0]?.rows).toHaveLength(5);
  });

  it("shows where each key points", () => {
    const orders = datasetTables(lesson("three-tables"))[0];
    expect(orders?.columns.filter((c) => c.references).map((c) => `${c.name} -> ${c.references}`)).toEqual([
      "customer_id -> customers.id",
      "product_id -> products.id",
    ]);
  });

  it("every reference names a real table and column", () => {
    for (const t of shop.tables) {
      for (const c of t.columns) {
        if (!c.references) continue;
        const [table, column] = c.references.split(".");
        expect(shop.tables.find((x) => x.name === table)?.columns.some((x) => x.name === column), `${t.name}.${c.name}`).toBe(true);
      }
    }
  });

  it("every read-only lesson lists at least its main table", () => {
    for (const l of Object.values(lessons)) {
      if (l.sandbox) continue;
      expect(datasetTables(l)[0]?.name, l.id).toBe(l.table);
    }
  });
});

describe("candidateTableNames", () => {
  it("starts with the main table and keeps each name once", () => {
    const names = candidateTableNames(lesson("three-tables"));
    expect(names[0]).toBe("orders");
    expect(new Set(names).size).toBe(names.length);
  });
});

describe("sandboxTables", () => {
  let exec: SandboxExec;
  beforeAll(async () => {
    const runner: QueryRunner = await createNodeRunner(shop);
    exec = (spec, statements) => runInSandbox(runner, spec, statements);
  });

  it("marks a table the statement creates", async () => {
    const tables = await sandboxTables(lesson("create-table"), exec);
    expect(tables).toEqual([{ name: "notes", columns: [], rowCount: 0, rows: [], created: true }]);
  });

  it("reads tables the lesson's setup makes", async () => {
    const tables = await sandboxTables(lesson("foreign-key"), exec);
    expect(tables.map((t) => [t.name, t.created ?? false])).toEqual([
      ["supplies", true],
      ["suppliers", false],
    ]);
    expect(tables[1]?.columns.map((c) => `${c.name} ${c.type}`)).toEqual(["id INTEGER", "name VARCHAR"]);
  });

  it("uses the dataset for tables it already knows", async () => {
    const tables = await sandboxTables(lesson("update"), exec);
    expect(tables.map((t) => t.name)).toEqual(["products"]);
    expect(tables[0]?.rowCount).toBe(15);
  });
});
