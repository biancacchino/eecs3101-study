# EECS 3101 study site

Exam: Dec 15, 7pm. Goal: everything usable by Dec 13 night, Dec 14-15 for review only.

Sources: `~/Library/CloudStorage/OneDrive-YorkUniversity/THIRD YEAR/EECS 3101` (PDFS, POWERPOINTS, PRACTICE, steps, notes).

## Exam weighting (from Prof. Jeff)
1. Loop Invariants
2. Recursion
3. Graph Algorithms (T/F)
4. Greedy Algorithms
5. Dynamic Programming (2x marks)
6. Reductions and NP (T/F)

## Stack
- Vite + React + TypeScript + MDX + KaTeX
- HashRouter, so GitHub Pages needs no 404 trick
- Progress, quiz scores, and flashcard schedule in localStorage, with JSON export
- GitHub Action builds and deploys to Pages on push to `main`

## Per-unit page
- Lesson: short, intuition first, then the formal version
- The "meta steps" recipe for that unit (from `steps/`)
- Worked examples
- Every practice question, with hint and solution hidden behind clicks
- Quiz (multiple choice, plus T/F for graphs and NP)
- Flashcards (spaced repetition)
- One-page cheat sheet
- Link to the original slides PDF

## Tasks
- [x] Extract text from all PDFs and slides into a scratch folder to work from
- [x] Lecture transcripts pulled into `notes/lectures/` (100 videos)
- [x] Scaffold app: routing, layout, dark mode, phone layout, KaTeX, progress store
- [x] Shared components: Reveal (hint/solution), Quiz, TrueFalse, Flashcards, CheatSheet, Stepper
- [x] Unit 5 Dynamic Programming, plus DP table step-through visualizer
- [x] Unit 1 Loop Invariants, plus loop trace visualizer (state at each iteration, invariant checked)
- [x] Unit 2 Recursion, plus recursion tree visualizer
- [x] Unit 4 Greedy, plus a greedy choice stepper (e.g. interval scheduling)
- [x] Unit 3 Graphs: lesson and large T/F bank, plus BFS/DFS/Dijkstra stepper
- [x] Unit 6 Reductions and NP: lesson and large T/F bank
- [x] Logic primer (unit 0), short
- [ ] Mock exam weighted like the real one (DP double)
- [ ] Global cheat sheet page
- [ ] GitHub repo, `protect-main`, Pages deploy Action
- [x] README (no mention of any other study site)

## Skipped
- Code playground. The exam is written proofs and pseudocode, so writing code in a browser doesn't help. Add later if wanted.

## Verify
- `npm run build` passes with no type errors
- Click through every unit on desktop and phone width in a browser
- Every practice question in `PRACTICE/` appears with its solution
- Live Pages URL loads and deep links work

## Redesign (reference: ada.cx, cohere.com)
Measured from both sites: weight 400 display at -2 to -3% tracking, pill buttons, near-black and warm off-white (no pure black or white), one deep green plus one coral/terracotta, 3% grain on Ada, press scale .96 over .22s, hairlines over boxes, no gradients.
- [x] Self-hosted Instrument Sans (UI and display) and JetBrains Mono, via Fontsource
- [x] Tokens: tinted neutrals, green accent, coral used only for exam weight and mistakes, dark mode as the Ada-style near-black
- [x] Home: big countdown, units as ruled rows (not identical cards), DP row marked as 2x
- [x] Shell: borderless sidebar, pill tabs, pill buttons with designed hover, active, focus, disabled
- [x] Callouts without the left stripe, flat reveals, quiz and flashcards restyled
- [x] Verify: screenshots of home, a lesson, DP viz, quiz, flashcards at desktop and 390px, light and dark; `npm run build`, `npm run lint`, `npm run check`
Old stylesheet backed up in the scratchpad as styles.before.css.
