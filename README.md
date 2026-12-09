# EECS 3101 study

This project is a study site for York University's EECS 3101 (Design and Analysis of Algorithms) with Jeff Edmonds.
It is unofficial and not affiliated with York University or the instructor.

Each unit has:

- A short lesson that follows Jeff's meta steps.
- Step-through visualizers for the main algorithms.
- Every practice question, with a hint and a solution you open when you're ready.
- A quiz. Graphs and NP are true/false, like on the exam.
- Flashcards that show your weakest cards first.
- A one-page cheat sheet that prints cleanly.
- Links to the original slides, practice sets, and meta steps.

Quiz scores and flashcard progress are saved in your browser.

## Units

| Unit | Topic | On the final |
|---|---|---|
| 0 | Logic primer | Background |
| 1 | Loop invariants | Written |
| 2 | Recursion | Written |
| 3 | Graph search and network flow | True/false |
| 4 | Greedy algorithms | Written |
| 5 | Dynamic programming | Written, twice the marks |
| 6 | Reductions and NP | True/false |

## Run it locally

You need Node 24.

```sh
npm install
npm run dev
```

Then open http://localhost:5173.

## Checks

```sh
npm run lint
npm run check   # compiles every lesson and runs the visualizer self-checks
npm run build
```

The visualizers get their frames by running the real algorithm.
Each algorithm has a `*.check.ts` file next to it that compares its output with known answers, like the values in Jeff's slides.

## Adding content

Each unit lives in `src/units/<slug>/`:

- `lesson.mdx`, `practice.mdx`, `cheatsheet.mdx` are Markdown with math (`$...$`) and components like `<Hint>` and `<Solution>`.
- `quiz.ts` and `cards.ts` are plain data.
- `viz/` holds the visualizers.

`tasks/content-brief.md` has the full format and writing rules.

## Deploy

Every push to `main` runs lint, checks, and build, then publishes to GitHub Pages.
