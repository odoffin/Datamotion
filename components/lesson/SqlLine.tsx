import { lex, type Token } from "@/engine/lex";

const COLOUR: Partial<Record<Token["kind"], string>> = { keyword: "text-key font-bold", number: "text-num", string: "text-num" };

/** SQL split into coloured runs (keywords --key, numbers and strings --num), spacing kept. */
export function sqlParts(sql: string): { text: string; className?: string }[] {
  const parts: { text: string; className?: string }[] = [];
  let at = 0;
  for (const t of lex(sql)) {
    if (t.start > at) parts.push({ text: sql.slice(at, t.start) });
    parts.push({ text: t.text, className: COLOUR[t.kind] });
    at = t.end;
  }
  if (at < sql.length) parts.push({ text: sql.slice(at) });
  return parts;
}

/** A read-only line of SQL in the Case File colours, keeping the learner's spacing. */
export function SqlLine({ sql }: { sql: string }) {
  const parts = sqlParts(sql);
  return (
    <code className="block whitespace-pre-wrap break-words font-code text-[15px] text-ink">
      {parts.map((p, i) => (
        <span key={i} className={p.className}>
          {p.text}
        </span>
      ))}
    </code>
  );
}
