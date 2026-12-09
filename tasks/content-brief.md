# Content brief for one unit

You are writing one unit of a study site for York University EECS 3101 (Design and Analysis of Algorithms, Prof. Jeff Edmonds).
The student's final exam is Tue Dec 15, 7pm.
They will use this to learn the unit fast, so it must be correct, short, and intuitive.

## Where things are

- Repo: `~/code/eecs3101-study` (Vite + React + TS + MDX + KaTeX).
- Your folder: `src/units/<slug>/`. Only edit files inside it.
- Source text, already extracted (scratchpad, read-only):
  `/private/tmp/claude-501/-Users-biancajavier-Library-CloudStorage-OneDrive-YorkUniversity-THIRD-YEAR-EECS-3101/097564c7-a9c7-4915-a80c-058636621224/scratchpad/text/`
  Files are named `<FOLDER>__<pdf name>.txt` (slides in `PDFS__`, practice in `PRACTICE__`, meta steps in `steps__`).
- Lecture transcripts (YouTube auto-captions, rough on math words):
  `~/Library/CloudStorage/OneDrive-YorkUniversity/THIRD YEAR/EECS 3101/notes/lectures/<unit folder>/`.
  Use them for how Jeff explains things and what he stresses. Use the slides for definitions and proofs.
- Shared components (read them, don't edit): `src/components/Blocks.tsx`, `src/components/Stepper.tsx`, `src/units/types.ts`.

## Files you write

| File | What |
|---|---|
| `lesson.mdx` | The lesson. |
| `practice.mdx` | Every question from the unit's practice PDF, with hint and solution. |
| `cheatsheet.mdx` | One printed page. |
| `quiz.ts` | `export const quiz: QuizQuestion[]` |
| `cards.ts` | `export const cards: Flashcard[]` |
| `viz/*.tsx` | Visualizers (step-through), imported into `lesson.mdx`. |

Keep `index.ts` as it is.

## Writing rules (strict)

- Intuition first, then the formal version. Short sentences. Plain words. Talk to the student as "you".
- Less is more. No filler intros, no "In this section we will". Every paragraph must teach something.
- Never use the em dash character. Use a plain dash or split the sentence.
- Never use the words: leverages, robust, seamless, comprehensive.
- Use Jeff's own vocabulary and method exactly (loop invariant steps, bird and friend, "measure of progress", "game of life", etc.).
  His meta steps PDF says students must follow his steps on tests. Teach those steps, in his order, with his headings.
- Math in `$...$` (inline) or `$$...$$` (display, on their own lines). KaTeX syntax.
- Code and pseudocode in fenced code blocks.
- Do not mention any other study site or repository.

## MDX gotchas

- A bare `{` or `}` outside math or code breaks the build. Inside `$...$`, `$$...$$`, `` `...` `` and fenced code, braces are fine.
- `<` followed by a letter outside code is parsed as JSX. Write `&lt;` or put it in math/code.
- Import components at the top of the MDX file:
  ```mdx
  import { Callout, Hint, Solution, Problem } from '../../components/Blocks'
  import { MyViz } from './viz/MyViz'
  ```
- Components:
  - `<Callout kind="idea|exam|trap|steps" title="optional">...</Callout>`. Use `steps` for Jeff's recipe, `exam` for "how this shows up on the exam", `trap` for common mistakes.
  - `<Problem n={1} title="Short name" source="Practice Q1">...</Problem>` wraps one practice question.
  - `<Hint>...</Hint>` and `<Solution>...</Solution>`. Add `unofficial` to `<Solution unofficial>` when the answer did not come from Jeff's answer PDF or slides.
  - Leave a blank line after an opening tag and before a closing tag when the content is Markdown (lists, math, paragraphs).

## lesson.mdx structure

1. **The one-sentence idea** (Callout idea).
2. **Jeff's steps** for this unit (Callout steps), numbered, in his words, compressed.
3. Core concepts, each: intuition, then formal, then a tiny example.
4. At least one visualizer (see below) for the central algorithm(s), right where it's explained.
5. Worked example(s) done exactly the way Jeff wants them on a test.
6. **On the exam** (Callout exam): what to write, how marks are earned, what Jeff penalizes.
7. **Common mistakes** (Callout trap).

## practice.mdx

- Every question from `PRACTICE__unit<N>-practice-questions.txt`, in order, nothing skipped.
  Long multiple-choice question sets ("tell me which one is wrong") stay multiple choice: list the options, hide the answer and the reason in `<Solution>`.
- Restate each question clearly (you may tighten wording; keep every number and detail needed).
- `<Hint>`: a nudge, not the answer.
- `<Solution>`: from `PRACTICE__unit<N>-practice-answers.txt` when it has one. Rewrite it so it's easy to follow, but don't change what it says.
  If Jeff's answer and yours differ, Jeff's wins, and you can add a short "why" in plain words.
  If no official answer exists, write your own and mark it `unofficial`. Double check it.

## quiz.ts

- `{ q, choices, answer, why }`. `answer` is the index of the right choice. `why` says why it's right and why the tempting wrong choice is wrong, in 1-3 sentences.
- Strings support `$math$` and `` `code` ``. Nothing else (no Markdown, no HTML).
- Units where the exam is true/false (graphs, NP): mostly `choices: ['True', 'False']`, at least 45 questions, in the style Jeff uses, covering every subtopic. Include the subtle ones (Jeff likes "almost true" statements).
- Other units: 20-30 questions, mixing concept checks, "which step is wrong", and "what is the loop invariant / bird question / running time" for concrete problems.
- Vary which index is correct. Double check every answer key.

## cards.ts

- `{ front, back }`, 25-45 cards. Definitions, Jeff's step names, key running times, classic examples, "what's the bird's question for X".
- Fronts are unique (they're used as ids). Backs are short (one to three lines).

## cheatsheet.mdx

- One page: Jeff's steps as a checklist, key formulas and running times, the classic problems with their one-line key idea, and traps. Tables and tight bullets. No prose.

## Visualizers

- Put the algorithm in a pure function that returns `Frame[]` (from `src/components/Stepper.tsx`), and render with `<Stepper title frames />`.
  Use `<Grid>` for tables. Use inline SVG for graphs/trees (use `currentColor` and CSS variables like `var(--accent)`, `var(--border)`, `var(--active-border)`, `var(--best)`, `var(--reading)` so it works in dark mode).
- Each frame's caption says what is happening in Jeff's language ("Loop invariant holds: ...", "Bird answer k = ...", "Friend's subinstance ...").
- Frames come from actually running the algorithm on the input, not hand-typed.
- If the user can change the input cheaply (a text box of numbers, a string), add it. Keep it simple.
- The pure algorithm lives in `viz/<name>.algo.ts` with no React. Add `viz/<name>.check.ts` with a few `node:assert` checks against known answers, runnable with `node src/units/<slug>/viz/<name>.check.ts` (Node 24 runs TS directly; import with the `.ts` extension).
- Phone width (360px) must work: horizontal scroll inside the visualizer is fine, page scroll is not.

## Verify before you finish

Run all of these from the repo root and fix anything in your folder:

1. `node scripts/check-mdx.mjs src/units/<slug>`
2. `node src/units/<slug>/viz/<name>.check.ts` for each check file.
3. `npx tsc -p tsconfig.app.json --noEmit 2>&1 | grep "units/<slug>"` must print nothing. (Other units are being written at the same time, so ignore errors outside your folder.)
4. Grep your folder for the em dash character and the banned words. Must be zero.

The dev server is running at http://localhost:5173 (hot reload). Your unit is at `http://localhost:5173/#/u/<slug>/lesson`.

## Report back

Under 15 lines: what you wrote (counts: practice questions, quiz questions, cards, visualizers), anything you marked unofficial, anything in the sources that was unclear or that you skipped and why.
