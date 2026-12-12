import assert from 'node:assert/strict'
import { gradientDescent, snakeMatrix } from './gradientDescent.algo.ts'
import { figureToMatrix, find, isLocalMin, randomMatrix, valueAt } from './matrix.ts'

const last = <T>(xs: T[]) => xs[xs.length - 1]
const values = (M: number[][], outside: number, cells: readonly (readonly [number, number])[]) => cells.map((c) => valueAt(M, outside, c))

// Jeff's hill descending figure: from 6 the path is 6, 5, 4, 3, 2, 1.
{
  const { M, outside } = figureToMatrix('hill')
  assert.equal(outside, 9)
  const run = gradientDescent(M, outside, find(M, 6))
  assert.deepEqual(values(M, outside, last(run).path), [6, 5, 4, 3, 2, 1])
  assert.ok(last(run).done && isLocalMin(M, outside, last(run).at))
}

// Jeff's first figure: 6 (bottom left), 1 and the bold 7 are local minima, so descent stops at once.
{
  const { M, outside } = figureToMatrix('first')
  for (const cell of [[4, 0], [1, 4], [1, 1]] as const) {
    assert.ok(isLocalMin(M, outside, cell))
    assert.equal(gradientDescent(M, outside, cell).length, 1)
  }
  assert.deepEqual(values(M, outside, last(gradientDescent(M, outside, find(M, 5))).path), [5, 4, 3, 2, 1])
}

// Halts: a strictly drops each move, and it always ends on a true local minimum.
let seed = 7
const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
for (let k = 0; k < 500; k++) {
  const n = 1 + Math.floor(random() * 12)
  const m = 1 + Math.floor(random() * 12)
  const M = randomMatrix(n, m, random)
  const run = gradientDescent(M, Infinity, [Math.floor(random() * n), Math.floor(random() * m)])
  const as = run.map((s) => s.a)
  for (let i = 1; i < as.length; i++) assert.ok(as[i] < as[i - 1], 'measure of progress did not drop')
  assert.ok(isLocalMin(M, Infinity, last(run).at))
}

// Worst case Theta(nm): the snake path visits about half of the cells.
for (const [n, m] of [[7, 9], [9, 9], [15, 20]]) {
  const { M, start } = snakeMatrix(n, m)
  const run = gradientDescent(M, Infinity, start)
  assert.ok(last(run).path.length >= 0.4 * n * m, `snake ${n}x${m} path only ${last(run).path.length}`)
  assert.equal(last(run).a, 1)
}
assert.equal(last(gradientDescent(snakeMatrix(7, 9).M, Infinity, snakeMatrix(7, 9).start)).path.length, 39)

console.log('gradientDescent: all checks pass')
