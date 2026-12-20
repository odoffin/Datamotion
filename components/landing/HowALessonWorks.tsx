const STEPS = [
  "Each lesson hands you a query with a mistake. Fix it and run it.",
  "If a word is wrong, the red pen circles it and says what it expected.",
  "Any query that returns the right rows is correct. Then move on.",
];

/** Three lines: what happens in every lesson. */
export function HowALessonWorks() {
  return (
    <section id="how" aria-labelledby="how-title" className="mt-16 scroll-mt-6">
      <h2 id="how-title" className="border-b-2 border-ink pb-2 font-head text-[28px] font-bold leading-[1.15]">
        How a lesson works
      </h2>
      <ol className="mt-5 max-w-[62ch] list-decimal space-y-2 pl-6 marker:text-ink-2">
        {STEPS.map((s) => (
          <li key={s} className="pl-1">
            {s}
          </li>
        ))}
      </ol>
    </section>
  );
}
