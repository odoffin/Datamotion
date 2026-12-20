import { beforeAll, describe, expect, it } from "vitest";
import { shop } from "@/content/datasets/shop";
import { datasetIdentifiers } from "@/content/datasets/types";
import { getLesson } from "@/content/lessons";
import { checkAnswer, diagnose, parseCheck, runtimeError, type SqlError } from "@/engine/check";
import { findWrongOperand, pointAtTable, queryTables } from "@/engine/point";
import { lex } from "@/engine/lex";
import type { QueryRunner } from "@/engine/query-runner";
import { createNodeRunner } from "./node-runner";

let runner: QueryRunner;
beforeAll(async () => {
  runner = await createNodeRunner(shop);
});

const schema = shop.tables;
const identifiers = datasetIdentifiers(shop);
const threeTables = getLesson("three-tables")!;

/** Parse, then run, exactly as the lesson does; returns the first error. */
async function errorFor(sql: string): Promise<SqlError> {
  const parsed = await parseCheck(sql, runner);
  if (parsed.kind !== "ok") return parsed;
  const res = await runner.run(sql);
  if (!res.error) throw new Error(`expected an error for: ${sql}`);
  return runtimeError(sql, res.error);
}

async function diagnosed(sql: string, referenceSql = threeTables.goal.referenceSql) {
  const d = diagnose(sql, await errorFor(sql), { referenceSql, identifiers, tables: schema.map((t) => t.name), schema });
  return { ...d, word: d.tokens[d.index]?.text };
}

describe("queryTables", () => {
  it("maps each short name to its table, in the order the query names them", () => {
    const { aliases, tables } = queryTables(lex(threeTables.goal.referenceSql), schema);
    expect(tables).toEqual(["orders", "customers", "products"]);
    expect(aliases.get("o")).toBe("orders");
    expect(aliases.get("c")).toBe("customers");
    expect(aliases.get("p")).toBe("products");
  });

  it("reads AS before a short name", () => {
    expect(queryTables(lex("SELECT * FROM orders AS o"), schema).aliases.get("o")).toBe("orders");
  });
});

describe("unknown names point at the table", () => {
  it("circles the column, not the short name, and lists the table's real columns", async () => {
    const d = await diagnosed(
      "SELECT o.id, c.nam AS customer, p.name AS product, o.amount FROM orders o JOIN customers c ON o.customer_id = c.id JOIN products p ON o.product_id = c.id",
    );
    expect(d.word).toBe("nam");
    expect(d.table).toBe("customers");
    expect(d.message).toBe('No column "nam" in customers. It has: id, name, city.');
    expect(d.note).toBe("did you mean name?");
  });

  it("uses the reference's word in the note when one edit away", async () => {
    const d = await diagnosed(
      "SELECT o.id, c.nam AS customer, p.name AS product, o.amount FROM orders o JOIN customers c ON o.customer_id = c.id JOIN products p ON o.product_id = p.id",
    );
    expect(d.word).toBe("nam");
    expect(d.note).toBe("expected name");
    expect(d.message).toBe('No column "nam" in customers. It has: id, name, city.');
  });

  it("finds the table of a bare column among the query's tables", async () => {
    const d = await diagnosed("SELECT nam FROM orders o JOIN customers c ON o.customer_id = c.id", "SELECT name FROM orders o JOIN customers c ON o.customer_id = c.id");
    expect(d.word).toBe("nam");
    expect(d.table).toBe("customers");
  });

  it("names the table an unknown table most likely means", async () => {
    const d = await diagnosed("SELECT * FROM orders o JOIN customer c ON o.customer_id = c.id", "SELECT * FROM orders o JOIN customers c ON o.customer_id = c.id");
    expect(d.word).toBe("customer");
    expect(d.table).toBe("customers");
    expect(d.message).toBe('No table called "customer". Did you mean customers? It has: id, name, city.');
  });

  it("points at the table an UPDATE changes", () => {
    const sql = "UPDATE products SET prise = 30 WHERE id = 5";
    const p = pointAtTable(sql, { kind: "runtime", message: "x", raw: 'Binder Error: Referenced update column prise not found in table!\n\nDid you mean: "price", "id"' }, schema);
    expect(p?.table).toBe("products");
    expect(lex(sql)[p!.index]?.text).toBe("prise");
    expect(p?.message).toBe('No column "prise" in products. It has: id, name, category, price.');
  });

  it("falls back to the usual message for other errors", async () => {
    const d = await diagnosed("SELECT * FORM orders", "SELECT * FROM orders");
    expect(d.table).toBeUndefined();
    expect(d.word).toBe("FORM");
  });
});

describe("wrong rows point at the operand", () => {
  it("circles c.id in the last ON of Join three tables and flags products", async () => {
    const sql = threeTables.starterSql;
    const check = await checkAnswer(sql, threeTables, runner);
    expect(check.ok).toBe(false);
    const op = findWrongOperand(sql, threeTables.goal.referenceSql, schema);
    expect(op).not.toBeNull();
    expect(sql.slice(op!.start, op!.end)).toBe("c.id");
    expect(sql.lastIndexOf("c.id")).toBe(op!.start);
    expect(op!.note).toBe("a customer's id");
    expect(op!.flag).toEqual({ table: "products", note: "p.id lives here", link: "orders.product_id" });
  });

  it("ignores different short names and spacing", () => {
    const sql = "SELECT ord.id, cu.name AS customer, pr.name AS product, ord.amount\nFROM orders AS ord\n  JOIN customers AS cu ON ord.customer_id = cu.id\n  JOIN products AS pr ON ord.product_id = cu.id;";
    const op = findWrongOperand(sql, threeTables.goal.referenceSql, schema);
    expect(sql.slice(op!.start, op!.end)).toBe("cu.id");
    expect(op!.flag?.note).toBe("pr.id lives here");
  });

  it("circles a wrong value", () => {
    const sql = "SELECT * FROM orders WHERE amount > 20";
    const op = findWrongOperand(sql, "SELECT * FROM orders WHERE amount > 50", schema);
    expect(sql.slice(op!.start, op!.end)).toBe("20");
    expect(op!.note).toBe("check this value");
  });

  it("stays quiet when more than one thing differs, so the usual message stands alone", () => {
    expect(findWrongOperand("SELECT name FROM customers WHERE city = 'Lagos' ORDER BY name", "SELECT name FROM customers", schema)).toBeNull();
    expect(findWrongOperand("DELETE FROM orders WHERE amount > 10", "DELETE FROM orders WHERE amount < 10", schema)).toBeNull();
  });

  it("finds nothing when the query matches the answer", () => {
    expect(findWrongOperand(threeTables.goal.referenceSql, threeTables.goal.referenceSql, schema)).toBeNull();
  });
});
