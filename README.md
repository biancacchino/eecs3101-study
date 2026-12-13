# EECS 3101 study

This project is a study site for York University's EECS 3101 (Design and Analysis of Algorithms) with Jeff Edmonds.

Live site: https://biancacchino.github.io/eecs3101-study/

> [!IMPORTANT]
> **Disclaimer.** This is an unofficial study site that I made for myself.
> It is not affiliated with or endorsed by York University or Jeff Edmonds.
> The lessons, hints, quizzes and flashcards are my own summaries and can contain mistakes.
> Solutions marked "unofficial" did not come from the instructor.
> When this site and the official course material disagree, the official material wins.
> The slides, practice sets, meta steps and past tests in `public/pdf/` belong to their author.
> They are linked here for studying, and I will take them down if asked.

![Home page with the exam countdown and the list of units](docs/screenshots/home.png)

![Dynamic programming visualizer filling a longest common subsequence table, showing the bird's answers for one cell](docs/screenshots/dp-visualizer.png)

![Graph algorithms true/false quiz with one right and one wrong answer explained](docs/screenshots/quiz.png)

Each unit has:

- A short lesson that follows Jeff's meta steps.
- Step-through visualizers for the main algorithms.
- Every practice question, with a hint and a solution you open when you're ready.
- A quiz. Graphs and NP are true/false, like on the exam.
- Flashcards that show your weakest cards first.
- A one-page cheat sheet that prints cleanly.
- Links to the original slides, practice sets, and meta steps.

Quiz scores and flashcard progress are saved in your browser.

There is also a **Past tests** section with Jeff's Test 1 and Test 2 from 2025 and 2026.
Each question has a hint and his answer key's solution, rewritten to be easier to follow, plus interactive diagrams.
For example, you can play the coin piles game against Jeff's strategy, or step through the local minimum search in a matrix.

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

Each past test is one page, `src/tests/<id>.mdx`, listed in `src/tests/index.ts`, with its diagrams in `src/tests/viz/<id>/`.
`tasks/test-brief.md` has the format.

## Deploy

Every push to `main` runs lint, checks, and build, then publishes to GitHub Pages.
