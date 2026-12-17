import { WRAP } from "./layout";

const STEPS = [
  "Each lesson hands you a query with a mistake. Fix it and run it.",
  "If a word is wrong, the red pen circles it and says what it expected.",
  "Any query that returns the right rows is correct. Then move on.",
];

/** Three lines: what happens in every lesson. */
export function HowALessonWorks() {
  return (
    <section id="how" aria-labelledby="how-title" className={`${WRAP} scroll-mt-6 pb-16`}>
      <h2 id="how-title" className="min-w-0 font-serif [overflow-wrap:break-word] text-[clamp(2rem,1.5rem+1.5vw,2.5rem)] font-bold tracking-[-0.01em]">
        How a lesson works
      </h2>
      <ol className="mt-6 max-w-[40em] list-decimal space-y-2.5 pl-6 text-lg leading-relaxed marker:font-mono marker:text-muted">
        {STEPS.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
    </section>
  );
}
