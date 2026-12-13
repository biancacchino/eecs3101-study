# Brief for one past test page

You are writing one past-test page for a York University EECS 3101 study site (Prof. Jeff Edmonds).
The final exam is Tue Dec 15, 7pm. Students will use this page to practise on Jeff's real tests and to understand his answers fully.

Read `tasks/content-brief.md` first. Its writing rules, MDX gotchas, visualizer rules and verify steps all apply here, with the changes below.

## Where things are

- Repo: `~/code/eecs3101-study`. Dev server: http://localhost:5173 (already running, hot reload). Your page: `http://localhost:5173/#/tests/<id>`.
- Jeff's answer key (read it in full, it is the source of truth): `public/pdf/tests/<file>.pdf`.
- Your files: `src/tests/<id>.mdx` and the folder `src/tests/viz/<id>/`. Edit nothing else.
  Other agents are writing the other tests at the same time.
- Shared components (read, don't edit): `src/components/Blocks.tsx`, `src/components/Stepper.tsx`, `src/components/RichText.tsx`.
- Existing visualizers you may import (with the props shown in your task). Read them before you write a new one, and copy their look (inline styles with CSS variables, pill inputs, `Stepper`, `Grid`, `GraphSvg` from `src/units/graphs/viz/GraphSvg.tsx`).

## Page structure

1. One short intro line: how long the test was and how to use the page (try first, then hint, then solution).
2. For each question, in the test's order, using the test's numbering (`n="1a"` is fine, `Problem` accepts a string):
   - `<Problem n="1a" title="Short name" source="10 marks">` (or the minutes, as the test states them).
   - The question restated clearly with every number and detail. Include Jeff's own hints from the test as visible text.
   - `<Hint>`: a nudge, not the answer.
   - `<Solution>`: Jeff's answer, rewritten so it is easy to follow, without changing what it says. Keep his step names and his order (he marks on them). If you add explanation that is not in the key, put it under a separate "Why this works" paragraph inside the solution.
   - Questions marked "Deleted" or "(Not asked for)" in the key: keep them, put "Removed from the test" or "Extra" in the source tag. They are still good practice.
   - An interactive diagram right after the question it explains (outside the Solution, so it can be used while trying the question), unless it would give the answer away; then put it inside the Solution.
3. End with a `<Callout kind="exam">` of what this test teaches about how Jeff marks (2-5 bullets, from his key's comments such as "Marker: very low mark if it micromanages").

## Diagrams

"Interactive" means the student changes something (an input, a choice, a move in a game) or steps through frames. Every diagram needs:
- a pure `*.algo.ts` (no React) and a `*.check.ts` with `node:assert` checks against the numbers in Jeff's key,
- dark mode (CSS variables only, `currentColor`), and 360px phone width (horizontal scroll inside the diagram is fine, page scroll is not),
- captions in Jeff's language.

## Verify before you finish

1. `node scripts/check-mdx.mjs src/tests` (other pages may fail while others work; yours must pass).
2. `node <each of your check files>`.
3. `npx tsc -p tsconfig.app.json --noEmit 2>&1 | grep "src/tests/<id>"` prints nothing.
4. `npx eslint src/tests/<id>.mdx src/tests/viz/<id>` clean (eslint may ignore mdx; that is fine).
5. Grep your files for the em dash character and the banned words. Must be zero.
6. Do not open a browser (several agents share it). Instead, check `curl -s http://localhost:5173/src/tests/<id>.mdx | head -5` returns compiled JS, not an error. The browser pass happens after all pages are done.

## Report back

Under 15 lines: questions written, diagrams (name, what the student can change), anything in Jeff's key that looked wrong or unclear and what you did about it.
