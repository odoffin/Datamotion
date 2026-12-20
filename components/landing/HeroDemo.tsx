import { Check, X } from "lucide-react";
import { Card } from "@/components/paper";
import { sqlParts } from "@/components/lesson/SqlLine";
import { demo, heroTally } from "@/lib/landing";

const cell = "border-b border-dotted border-rule px-2 py-2.5";

/**
 * One moment from the Filtering lesson, made from the lesson itself: its goal
 * query, then the first rows of the real table, each kept or dropped by the
 * real rule (tests/landing.test.ts checks them on DuckDB). Nothing moves.
 */
export function HeroDemo() {
  return (
    <Card className="px-4 py-5 sm:px-6">
      <p className="text-sm text-ink-2">From the lesson &ldquo;{demo.lessonTitle}&rdquo;</p>
      <pre className="mt-2 whitespace-pre-wrap break-words font-code text-[17px] leading-[1.65] text-ink">
        <code>
          {sqlParts(demo.sql).map((p, j) => (
            <span key={j} className={p.className}>
              {p.text}
            </span>
          ))}
        </code>
      </pre>
      <table className="mt-5 w-full border-collapse font-code text-[15px]">
        <caption className="pb-2 text-left font-read text-sm text-ink-2">
          <span className="font-code text-[15px] font-bold text-ink">{demo.table}</span>, {heroTally}
        </caption>
        <thead>
          <tr>
            <th scope="col" className="w-10 border-b-2 border-ink px-2 pb-1.5 text-right font-bold">
              #
            </th>
            <th scope="col" className="w-28 border-b-2 border-ink px-2 pb-1.5 text-right font-bold">
              {demo.ruleColumn}
            </th>
            <th scope="col" className="border-b-2 border-ink px-2 pb-1.5 pl-6 text-left font-read font-semibold">
              Verdict
            </th>
          </tr>
        </thead>
        <tbody>
          {demo.rows.map((row) => (
            <tr key={row.position}>
              <td className={`${cell} text-right text-ink-2`}>{row.position}</td>
              <td className={`${cell} text-right`}>
                <span className={row.kept ? undefined : "text-ink-2 line-through decoration-red decoration-2"}>{String(row.amount)}</span>
              </td>
              <td className={`${cell} pl-6 font-read`}>
                {row.kept ? (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-green">
                    <Check size={16} strokeWidth={2} aria-hidden />
                    kept
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-red">
                    <X size={16} strokeWidth={2} aria-hidden />
                    dropped
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
