import Link from "next/link";
import { capitalise, chapterCount, chapterLines, countWord, quizLength, readyLabel, readySentence } from "@/lib/landing";

/** Every chapter from content/chapters.ts, with what is written so far. Nothing is locked. */
export function StartAnywhere() {
  return (
    <section id="chapters" aria-labelledby="chapters-title" className="mt-16 scroll-mt-6">
      <h2 id="chapters-title" className="border-b-2 border-ink pb-2 font-head text-[28px] font-bold leading-[1.15]">
        Start anywhere.
      </h2>
      <div className="mt-5 grid items-start gap-x-16 gap-y-6 min-[861px]:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <div className="max-w-[62ch]">
          <p>
            {capitalise(countWord(chapterCount))} chapters run from your first SELECT to database design. Begin at chapter 1, or
            take a {countWord(quizLength)}-question quiz and jump to where you belong. Nothing is locked.
          </p>
          <p className="mt-3 text-base text-ink-2">{readySentence()}</p>
        </div>
        <ol aria-label="Chapters">
          {chapterLines.map((c) => (
            <li key={c.n} className="border-b border-dotted border-rule first:border-t">
              <Link href={`/chapters#chapter-${c.n}`} className="group flex min-h-11 items-baseline gap-3 py-2.5 text-base text-ink no-underline">
                <span className="w-7 shrink-0 text-right text-ink-2">{c.n}.</span>
                <span className="min-w-0 flex-1 underline decoration-transparent underline-offset-[3px] transition-[text-decoration-color] duration-[120ms] group-hover:decoration-current">
                  {c.name}
                </span>
                <span className="shrink-0 text-sm text-ink-2">{readyLabel(c.ready)}</span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
