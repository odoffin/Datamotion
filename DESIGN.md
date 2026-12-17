# DESIGN.md: the Ledger (locked design system)

This file is the source of truth for how the app looks. Do not invent a new look.
The approved screens live in `design/reference/` (Landing, Loader, Lesson, Map, Placement as `.dc.html`).
Open them to see exact spacing, copy tone and behaviour. Port them to React/Tailwind;
do not copy the Design Component markup literally. Where an artboard has more than "Keep it simple"
allows (the Loader, the lesson tabs, the map's detail panel, the ink band), "Keep it simple" wins.

## Idea
The app is a notebook. The learner writes on a request slip, and the database answers with real
rows. Wrong syntax is circled in red pen. Once the query is correct, the learner moves on or tries again.

## Keep it simple
Beginners see one short explanation and one task, with the data on screen. These rules keep the cuts cut:
- Exactly one shadowed slip per page (the request slip on a lesson).
- No punch holes or margin lines on content sheets. A sheet is plain: paper colour, a thin rule border.
- One primary (solid) button per view; secondary actions are text links.
- No tabs on the lesson page.
- Each title appears once: the breadcrumb or header names the place, the headline says the idea.
- No intro or loading animation. Pages open on their content.
- Extra detail goes behind one disclosure, never a second panel.
- New UI must replace something, not add to it.

## Tokens (declare once in globals.css; no literal colours elsewhere)
--paper #F3EDE0   page ground
--sheet #FBF8F1   slips and ledger sheets
--ink #1D1B16     text, borders, solid buttons
--muted #625D50   secondary text (4.5:1 on paper and sheet)
--rule #D9D1BC    ruled lines
--margin #D98B83  the ledger margin line
--pen #C2362B     errors, dropped rows (tweakable accent)
--good #2B6648    kept rows, success
--key #1F4E79     SQL keywords
--num #8A5A00     SQL numbers
--marker #F4E19A  highlighter: what a step reads or keeps (Watch it run)
--marker-soft #FAF0C8  the rows a step keeps
Radius: 2px on buttons, 0 on slips and sheets. The request slip carries the one hard shadow: 6px 6px 0 var(--ink).
No gradients, no glow, no blur on surfaces, no dot grid, no glassmorphism.

## Type (isolate in lib/fonts.ts so it can be swapped in one place)
Display and headings: Fraunces (600). Code and numbers: IBM Plex Mono. Margin notes: Caveat (red pen, short, max 6 words).
UI text: Inter for now. TODO: replace with a more distinctive face after the owner chooses from Free Faces.
Labels are sentence case, untracked, never capitals with letter spacing. No eyebrows.

## Components
- Lesson page: the breadcrumb, then one plain sheet. Left: the headline, explanation.short and one worked example (on other data than the exercise, run live on the real data, or on a thrown-away copy for lessons that change data). Everything else (an everyday picture, how it works, watch out, remember, the long version) sits behind one "Explain more". Right: the request slip, then the lesson's table until a query runs, then the result. "Tables in this lesson" (column names and types) is a closed disclosure under it. One column on phones. Teaching content lives in content/lessons/teaching.ts; tests require every lesson to have it and every example to run.
- Request slip: bordered sheet with the hard shadow. The request, the task, the editor, one Run button with a note of the editor's keys (Enter runs, Shift + Enter adds a line), and Reset, "Show a hint" and "Show answer" as text links. "Show answer" appears after two wrong runs or once a hint is out.
- After a correct run: "Correct." and a Next lesson button; "Back to chapters" and "Try again" are text links.
- Diagnostic strip: tokens of the learner's query in mono. The wrong token is circled in red pen (outline, 50% radius), shakes once, and a Caveat note under it says what was expected.
- Watch it run: one text link under the result ("Watch it run step by step") opens it inline, for queries that read data. A strip of steps in run order (label and rows left), the query one clause per block with its run-order number, and the table that step leaves: WHERE, HAVING and LIMIT mark every row kept or dropped, ORDER BY slides rows to their new place. Play walks the steps (pausable); Previous and Next, the strip and the clause blocks all jump. Spotlight: the columns a step reads (or SELECT keeps) carry the highlighter (--marker) in the table and in the query; the rows it keeps a soft wash (--marker-soft); dropped rows are crossed out and faded. A plain sentence above the table says what is highlighted. A column SELECT renames shows its new name in the header, with "was name" under it.
- Chapters page: the title, one line of intro, the placement quiz as a text link, and every chapter with its lessons, a tick on each finished lesson. Nothing is locked.
- Landing page: the hero with its live demo, "How a lesson works" in three lines, "Start anywhere" (the chapter list) and the footer.
- Query layout (house style): a ; at the end of every statement, keywords in capitals, one clause per line, four-space indents, one column per line from three columns, extra AND / OR on their own lines, ON under its JOIN, AS for aliases. Starter slips, answers and examples use it; tidying is never counted as an edit.
- Disclosure: a text link with a chevron; the content appears under it.
- Row states are never colour alone: kept = check icon + the word kept (green); dropped = x icon + the word dropped, struck-through, dimmed.
- Buttons: solid (ink on sheet) and line (outlined), min height 44px, visible focus ring: 2px ink, 3px offset. Text links (TextButton, TextLink): underlined text with a 44px tap target.
- Ledger rows: column names once in a header, values only in the rows.

## Motion
Shake: 0.45s, translateX +-6px, alternating two keyframe names so it replays each failed run.
Scroll: Lenis smooth scrolling (off with reduced motion; inner scroll boxes opt out with data-lenis-prevent).
No intro, loader or page-entrance animation.
Rows: opacity and transform only (never animate width, height, top or left). No `transition: all`.
Watch it run: rows new to a step fade in (0.35s); rows that stay slide to their new place (FLIP, 0.45s, Web Animations). Reduced motion: no fade, no slide, and Play does not start by itself.
Every animation has a prefers-reduced-motion fallback (no motion, state changes instantly).

## Layout
Desktop max width 1440 with 56px gutters. The lesson sheet has two columns (explanation | slip and data)
from 1024px, one column below. No horizontal page scroll at 360px. Touch targets at least 44px.

## Accessibility
WCAG AA contrast. aria-live="polite" on narration, role="alert" on diagnostics, role="status" on success.
Full keyboard use. Space/arrow shortcuts only on the playback bar, never global.

## Usability heuristics
Based on the NN/g ten usability heuristics (nngroup.com/articles/ten-usability-heuristics).
One line each on how the app meets it. These are rules: a screen that breaks one is a bug.

1. Visibility of system status: every loading or failure state is visible and in plain words (starting the database, preparing the checker, running), and the narration says what the database is doing to each row.
2. Match between the system and the real world: the notebook speaks the learner's language (request slip, ledger, red pen, kept and dropped), never engine terms like "predicate" or "binder".
3. User control and freedom: every animation can be paused, stepped and restarted, and Reset and Try again start over without penalty.
4. Consistency and standards: one Ledger system everywhere (same tokens, one solid button per view, text links for the rest, row states always as icon plus word) and standard SQL with the same colours in every editor and diagnostic.
5. Error prevention: a lesson is finished only by a correct attempt, and Try again is always available; the read-only sandbox means no query can damage the data.
6. Recognition rather than recall: the lesson's table sits under the slip until the first run, and "Tables in this lesson" lists every column one click away.
7. Flexibility and efficiency of use: chapters are never locked, the placement quiz is optional, and keyboard users get Enter to run and playback keys.
8. Aesthetic and minimalist design: one idea per screen, extra detail behind one "Explain more", and no decoration that does not carry meaning (see "Keep it simple").
9. Help users recognise, diagnose and recover from errors: every error names the problem and a fix, with the red pen circling the exact word.
10. Help and documentation: hints nudge without giving the answer away, then the answer; the long explanation is one click away inside the lesson.

## Never
Invented stats, fake testimonials, emoji as icons, purple-blue gradients, cards inside cards,
tracked-capital labels, middle-dot-joined meta strings, decorative status dots, a second shadowed
slip, tabs on the lesson page, loading intros.
