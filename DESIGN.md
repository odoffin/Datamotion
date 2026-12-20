# Datapen design system: Case File

Status: approved by Ade, 2026-12-20. It replaces the Ledger design. The Ledger
notebook look is now an anti-reference: do not reuse its punch holes, margin
line, hard offset shadow or Caveat notes.

The approved lesson mockup is `design/reference/Lesson.casefile.html` (its
"Wrong answer" / "Solved" buttons and the moon button show each state). The
older `.dc.html` artboards in that folder show the retired Ledger look.

## 1. Where this comes from

- **Identity:** Ade's portfolio (theadeodoffin.netlify.app, "Case File"). It
  gives us manila paper on a desk, Rokkitt headings, typewriter type, rust-red
  ink, stamps and folder tabs.
- **Restraint:** the portfolio is a showcase, so it has a folder-opening
  intro, scrambling text, grain and smooth scroll. Datapen is a tool you work
  in and read from, so it takes the portfolio's look and none of its effects.
- **Layout:** the SQL practice sites that work: SQLBolt, DataLemur,
  pgexercises, sql-practice.com. One task, the tables always in view, one Run
  button, the result straight below.
- **Anti-slop rules:** taken from Impeccable (pbakaus), anti-ui-slop
  (buildwithclaude/UIZZE), Taste Skill and Agensi "anti slop design". None of
  them is installed. We copied their rules, not their code (see section 9).

## 2. The brief wins

This brief beats any generic "good design" default. The hard bans in
section 7 beat this brief.

## 3. Tokens

### Colour

The desk is the only thing that changes with the theme. The paper stays paper.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--desk` | `#CBC2B2` | `#161412` | page background (flat, no gradient, no grain) |
| `--desk-ink` | `#2A251E` | `#ECE2C9` | text placed directly on the desk |
| `--paper` | `#ECE2C9` | same | sheets |
| `--card` | `#F6F0E1` | same | the editor and tables (index cards) |
| `--tab` | `#CDB88C` | same | folder tabs (table names) |
| `--ink` | `#2A251E` | same | text, the Run button |
| `--ink-2` | `#5E5444` | same | secondary text, **on paper only** |
| `--rule` | `rgba(42,37,30,.24)` | same | hairlines |
| `--red` | `#9A2F25` | same | red pen, error stamps, the wrong word |
| `--green` | `#2F5A34` | same | the SOLVED stamp only |
| `--key` | `#23466B` | same | SQL keywords (carbon-copy blue) |
| `--num` | `#7A4A10` | same | SQL numbers and strings |

Measured contrast on paper:
- ink 11.8:1
- ink-2 5.8:1
- red 5.8:1
- green 6.2:1
- keywords on card 8.6:1

Never put `--ink-2` on the light desk (4.2:1). Use `--desk-ink` there.

### Type

Every font is self-hosted through `next/font`, never loaded from Google at
runtime (see section 9).

| Role | Face | Where |
|---|---|---|
| Headings | Rokkitt 700 | page titles, section headings |
| Reading text | Aleo 400 / 600 | explanations, tasks, messages |
| Code and data | Courier Prime 400 / 700 | the editor, SQL, table names, columns, result cells |
| Stamp | Special Elite | the SOLVED and CHECK stamps, nothing else |
| Red-pen note | Homemade Apple | the short note under a circled word, nothing else |

- **Scale (1.25):** 14, 16 (min body), 18 (body), 22, 28, 36, 44 px. Line
  height is 1.55 for reading text and 1.15 for headings.
- **Measure:** explanations run 60 to 70 characters wide at most.
- **Monospace is for code and data only.** No typewriter costume on labels or
  buttons.

### Space, shape, depth

- **Spacing:** a 4px base, using steps of 4, 8, 12, 16, 24, 32, 48 and 64.
  Spacing is tight inside a group and generous between groups, with more
  space above a heading than below it.
- **Corners:** sheets get 3px (paper is barely rounded), cards and inputs
  get 2px, and buttons get 2px.
- **Depth:** declare it once, as a border or a shadow, never both.
  - Sheets take a soft paper shadow: `0 1px 2px rgba(40,30,15,.18), 0 10px 28px -12px rgba(40,30,15,.35)`.
  - Cards inside sheets have a 1px `--rule` border and no shadow.
- **No hard offset shadows.**

## 4. Layout rules

- **One sheet per page section.** No card inside a card.
- **One primary button per view.** On a lesson that is Run, then Next lesson
  once solved. Everything else is a text link.
- **Each title appears once.**
- **Detail goes in one disclosure,** never a second panel.

### Lesson page

On desktop the lesson page has two sheets.

**Left sheet, the brief:**
1. A breadcrumb (`Joins / Join three tables`).
2. The headline.
3. Two sentences of explanation.
4. The task, in bold Aleo.
5. **Tables**, always open: every table the lesson can use. Each table shows:
   - a folder tab with the table's name and its row count;
   - its columns in Courier Prime, as name, type, and the link target for
     foreign keys (`customer_id → customers.id`);
   - "Show 5 rows" as a per-table disclosure.
6. One disclosure, "Example and more", holding the example, the picture, the
   steps, "watch out" and the long explanation.

**Right sheet, the work:**
1. The editor card, with Run, the shortcut note, and Reset, Hint and Answer
   as text links.
2. The red-pen diagnosis.
3. The result.
4. The "Watch it run step by step" link.

**Under 1024px** the layout becomes one column: task, tables, editor, result.

### Errors point at the tables

When the red pen circles a word that names a table or a column, it also
underlines that table's tab in red in the Tables list. The message names the
table and what exists, for example `No column "nam" in customers. It has: id,
name, city.`

### Solved

A SOLVED stamp appears in Special Elite, `--green`, rotated -4deg. It is the
page's only authored motion: a 180ms scale from 1.15 to 1, with an ease-out.
After it come the "Next lesson" button and the result. With reduced motion
the stamp appears without moving.

## 5. Motion

- Only the stamp moves.
- No page intro, no scroll reveals, no text scramble and no smooth-scroll
  library.
- Hover and focus changes are 120ms.
- Every motion respects `prefers-reduced-motion`.

## 6. Copy

- Use plain words from the product: query, table, column, row, run.
- Buttons name their action, such as "Run" or "Next lesson".
- An error names the problem and the fix.
- No marketing filler ("elevate", "unlock", "seamless", "supercharge").
- No invented numbers, users, quotes or logos.

## 7. Hard bans

Collected from all four skills and the earlier `DESIGN.md`.

**Type and fonts**
- Inter, Roboto, Arial or system UI as the voice.
- Monospace used as costume outside code and data.
- Tracked all-caps eyebrows above headings.
- Section numbers (01, 02, 03) that carry no meaning.

**Colour and surfaces**
- Gradients of any kind: purple or blue, mesh, gradient text.
- Glass, backdrop blur, glow or blurred blobs.
- `feTurbulence` grain, noise or grunge textures, repeating stripes and grid
  backgrounds.
- Hard offset shadows (`4px 4px 0` and the like).
- A coloured side-stripe on a rounded box.

**Layout and components**
- Cards inside cards, or grids of identical icon-plus-heading cards.
- A centred hero with a badge pill, or the hero-metric block (big number,
  small label).
- Modals, except to protect focus.
- Emoji or Unicode glyphs used as icons. Icons come from one SVG set with one
  stroke width.

**Content**
- Fake progress rings, sparklines or decorative stats.

## 8. States and checks

- **States:** every interactive part has default, hover, focus-visible,
  disabled, loading, empty and error states. Focus rings are 2px in
  `--ink`, 2px offset.
- **Contrast:** WCAG AA. Body text 4.5:1, large text 3:1, and UI boundaries
  3:1.
- **Touch targets:** at least 44px high.
- **Browser check before calling a page done:** look at it at 1440, 768 and
  390px wide. Check for:
  - text closer than 16px to an edge;
  - lopsided margins;
  - empty stretches taller than one screen;
  - sideways scrolling;
  - clipped or overlapping text;
  - console errors.
- **Slop check:** re-read section 7 against the rendered page, not the code.

## 9. Security rules

- **Third-party design skills:** read them as text and copy their rules. Do
  not install them.
  - Impeccable installs a hook that runs on every edit, downloads a binary
    and calls home for updates.
  - The Agensi skill sends project context to its server.
  - The others install through npx.
- **Fonts and assets:** keep the Content-Security-Policy at `'self'` only.
  Fonts are self-hosted with `next/font`, and nothing is loaded from Google,
  a CDN or another domain at runtime.
- **DuckDB:**
  - Keep external access off.
  - Add `SET lock_configuration = true` after setup, so a learner's query
    cannot change engine settings.
  - Keep the extension mirror same-origin.
- **No HTML from data:** no `dangerouslySetInnerHTML`. Result cells and
  messages render as text.
- **Dependencies:** new dependencies need Ade's OK. Run `npm audit` on every
  change, and fix advisories without `--force`.
- **Secrets:** none in the repo. Only the publishable Supabase key may be
  public.
- **Workflow:** run only the audited scripts listed in
  `.claude/skills/AUDITED-COMMITS.txt`. Do not push without Ade's OK.
