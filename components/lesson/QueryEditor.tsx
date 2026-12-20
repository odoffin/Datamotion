"use client";

import { history, historyKeymap, insertNewlineAndIndent } from "@codemirror/commands";
import { sql } from "@codemirror/lang-sql";
import { syntaxHighlighting } from "@codemirror/language";
import { EditorState, Prec, StateEffect, StateField, type Range } from "@codemirror/state";
import { Decoration, EditorView, keymap, placeholder, WidgetType, type DecorationSet } from "@codemirror/view";
import { useEffect, useRef } from "react";
import { caseFileSqlHighlight } from "./sql-highlight";

/**
 * The red pen in the editor: a circle round the wrong word and a short note
 * at the end of its line. `from === to` marks something missing at that spot.
 */
export interface PenMark {
  from: number;
  to: number;
  note: string;
}

// The editor sits on an index card that draws its own border and focus ring.
const theme = EditorView.theme({
  "&": { backgroundColor: "transparent", color: "var(--ink)", fontSize: "var(--editor-size, 17px)" },
  "&.cm-focused": { outline: "none" },
  ".cm-content:focus-visible": { outline: "none" },
  ".cm-content": {
    fontFamily: "var(--font-courier-prime), 'Courier New', monospace",
    padding: "10px 0 26px",
    caretColor: "var(--ink)",
    minHeight: "4.5em",
  },
  ".cm-line": { padding: "0 16px" },
  ".cm-scroller": { fontFamily: "inherit", lineHeight: "1.65" },
  ".cm-placeholder": { color: "var(--ink-2)" },
  ".cm-cursor": { borderLeftColor: "var(--ink)" },
  ".cm-selectionBackground, &.cm-focused .cm-selectionBackground": { backgroundColor: "var(--selection) !important" },
  // The circle: a hand-drawn ellipse a little wider than the word.
  ".cm-pen": { position: "relative", color: "var(--red)" },
  ".cm-pen::after": {
    content: '""',
    position: "absolute",
    inset: "-3px -9px -2px -9px",
    border: "2px solid var(--red)",
    borderRadius: "50%",
    transform: "rotate(-3deg)",
    pointerEvents: "none",
  },
  ".cm-pen-gap": { display: "inline-block", width: "1.2em" },
  ".cm-pen-note": {
    display: "inline-block",
    marginLeft: "18px",
    fontFamily: "var(--font-homemade-apple), cursive",
    fontSize: "15px",
    lineHeight: "1",
    color: "var(--red)",
    transform: "rotate(-2deg)",
    whiteSpace: "nowrap",
  },
});

class NoteWidget extends WidgetType {
  constructor(readonly note: string) {
    super();
  }
  eq(other: NoteWidget) {
    return other.note === this.note;
  }
  toDOM() {
    const span = document.createElement("span");
    span.className = "cm-pen-note";
    span.setAttribute("aria-hidden", "true");
    span.textContent = this.note;
    return span;
  }
}

/** Something missing: an empty circled gap where it should go. */
class GapWidget extends WidgetType {
  eq() {
    return true;
  }
  toDOM() {
    const span = document.createElement("span");
    span.className = "cm-pen cm-pen-gap";
    span.setAttribute("aria-hidden", "true");
    return span;
  }
}

const setPen = StateEffect.define<PenMark | null>();

function penDecorations(state: EditorState, mark: PenMark | null): DecorationSet {
  if (!mark) return Decoration.none;
  const len = state.doc.length;
  const from = Math.min(mark.from, len);
  const to = Math.min(Math.max(mark.to, from), len);
  const line = state.doc.lineAt(to);
  const ranges: Range<Decoration>[] = [
    from === to ? Decoration.widget({ widget: new GapWidget(), side: 1 }).range(from) : Decoration.mark({ class: "cm-pen" }).range(from, to),
    Decoration.widget({ widget: new NoteWidget(mark.note), side: 2 }).range(line.to),
  ];
  return Decoration.set(ranges, true);
}

const penField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(deco, tr) {
    for (const e of tr.effects) if (e.is(setPen)) return penDecorations(tr.state, e.value);
    if (!tr.docChanged) return deco;
    // Edits elsewhere move the circle along; an edit to the circled word lifts the pen.
    let touched = false;
    deco.between(0, tr.startState.doc.length, (from, to, d) => {
      if (d.spec.class !== "cm-pen") return;
      tr.changes.iterChangedRanges((a, b) => {
        if (a <= to && b >= from) touched = true;
      });
    });
    return touched ? Decoration.none : deco.map(tr.changes);
  },
  provide: (f) => EditorView.decorations.from(f),
});

interface QueryEditorProps {
  value: string;
  onChange: (sql: string) => void;
  /** Enter runs; Shift+Enter inserts a newline. */
  onRun: () => void;
  label: string;
  describedBy?: string;
  /** The red pen's mark from the last run, if any. */
  pen?: PenMark | null;
}

/** Multi-line CodeMirror 6 SQL editor, with undo and redo and the red pen. */
export function QueryEditor({ value, onChange, onRun, label, describedBy, pen = null }: QueryEditorProps) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  // Latest callbacks without rebuilding the editor.
  const handlers = useRef({ onChange, onRun });
  useEffect(() => {
    handlers.current = { onChange, onRun };
  });

  useEffect(() => {
    if (!host.current) return;
    const v = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: value,
        extensions: [
          Prec.highest(
            keymap.of([
              { key: "Enter", run: () => (handlers.current.onRun(), true) },
              { key: "Mod-Enter", run: () => (handlers.current.onRun(), true) },
              { key: "Shift-Enter", run: insertNewlineAndIndent },
            ]),
          ),
          // Undo and redo: Mod-z, Mod-Shift-z (and Mod-y). Outside changes such
          // as Reset go through a transaction too, so they can be undone.
          history(),
          keymap.of(historyKeymap),
          sql(),
          theme,
          penField,
          syntaxHighlighting(caseFileSqlHighlight),
          EditorView.lineWrapping,
          placeholder("SELECT * FROM orders;"),
          EditorView.contentAttributes.of({
            "aria-label": label,
            "aria-multiline": "true",
            spellcheck: "false",
            autocapitalize: "off",
            autocorrect: "off",
            ...(describedBy ? { "aria-describedby": describedBy } : {}),
          }),
          EditorView.updateListener.of((u) => {
            if (u.docChanged) handlers.current.onChange(u.state.doc.toString());
          }),
        ],
      }),
    });
    view.current = v;
    return () => {
      v.destroy();
      view.current = null;
    };
    // The editor is created once; `value` and `pen` are synced by the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [label, describedBy]);

  // Outside changes (Reset, Put it in the editor) replace the text.
  useEffect(() => {
    const v = view.current;
    if (!v || v.state.doc.toString() === value) return;
    v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } });
  }, [value]);

  // A new run sets or clears the pen.
  useEffect(() => {
    view.current?.dispatch({ effects: setPen.of(pen) });
  }, [pen]);

  return <div ref={host} />;
}
