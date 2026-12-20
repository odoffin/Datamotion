import { HighlightStyle } from "@codemirror/language";
import { tags } from "@lezer/highlight";

/** SQL colours from the Case File tokens: keywords --key in bold, numbers and strings --num. */
export const caseFileSqlHighlight = HighlightStyle.define([
  { tag: tags.keyword, color: "var(--key)", fontWeight: "700" },
  { tag: [tags.number, tags.bool, tags.string], color: "var(--num)" },
  { tag: [tags.operator, tags.punctuation, tags.name], color: "var(--ink)" },
  { tag: tags.comment, color: "var(--ink-2)" },
]);
