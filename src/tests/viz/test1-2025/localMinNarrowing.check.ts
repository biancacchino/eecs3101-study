import assert from 'node:assert/strict'
import { area, loopInvariantHolds, narrowSearch, type NarrowState } from './localMinNarrowing.algo.ts'
import { figureToMatrix, find, isLocalMin, randomMatrix, valueAt, type Matrix } from './matrix.ts'

const last = <T>(xs: T[]) => xs[xs.length - 1]
const firstStep = (states: NarrowState[]) => states.find((s) => s.kind === 'step')!
const answer = (states: NarrowState[]) => {
  const end = last(states)
  assert.equal(end.kind, 'exit')
  return end.kind === 'exit' ? end.answer : null!
}

// Jeff's three cases, each figure taken as sub-matrix_t (the whole 5 x 7 inside the 7s) with a = 5.
const fromFigure = (name: 'case1' | 'case2' | 'case3') => {
  const { M, outside } = figureToMatrix(name)
  return { M, outside, states: narrowSearch(M, outside, { box: { top: 0, bottom: 4, left: 0, right: 6 }, a: find(M, 5) }) }
}
{
  // "In all three cases A = 7 > a = 5."
  for (const name of ['case1', 'case2', 'case3'] as const) {
    const top = fromFigure(name).states[0]
    assert.ok(top.kind === 'top' && top.minA === 7 && top.aValue === 5)
  }
  const s1 = firstStep(fromFigure('case1').states)
  assert.ok(s1.kind === 'step' && s1.split === 'column' && s1.line === 3 && s1.bValue === 8 && s1.case === 'a < b')
  assert.deepEqual(s1.kind === 'step' && s1.kept, { top: 0, bottom: 4, left: 0, right: 2 }) // the half with a

  const s2 = firstStep(fromFigure('case2').states)
  assert.ok(s2.kind === 'step' && s2.bValue === 3 && s2.case === 'b is a local minimum')
  assert.equal(valueAt(fromFigure('case2').M, 7, answer(fromFigure('case2').states)), 3)

  const s3 = firstStep(fromFigure('case3').states)
  assert.ok(s3.kind === 'step' && s3.bValue === 3 && s3.case === 'b <= a and b is not a local minimum')
  assert.ok(s3.kind === 'step' && s3.c !== null && valueAt(fromFigure('case3').M, 7, s3.c) === 2) // c = 2 < b = 3
  assert.deepEqual(s3.kind === 'step' && s3.kept, { top: 0, bottom: 4, left: 4, right: 6 }) // the half with c
}

// Jeff's first figure from the whole matrix: ends on a true local minimum.
{
  const { M, outside } = figureToMatrix('first')
  assert.ok(isLocalMin(M, outside, answer(narrowSearch(M, outside))))
}

// Many random matrices: always a true local minimum, LI true at every top, area shrinks.
let seed = 12345
const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
const run = (M: Matrix) => {
  const states = narrowSearch(M, Infinity)
  assert.ok(isLocalMin(M, Infinity, answer(states)), 'answer is not a local minimum')
  const tops = states.filter((s) => s.kind === 'top')
  for (const s of tops) assert.ok(loopInvariantHolds(M, Infinity, s.box, s.a), 'LI broken')
  for (let k = 1; k < tops.length; k++) assert.ok(area(tops[k].box) < area(tops[k - 1].box), 'no progress')
  return last(states).looked
}
for (let k = 0; k < 2000; k++) run(randomMatrix(1 + Math.floor(random() * 15), 1 + Math.floor(random() * 15), random))
// Small values force many ties.
for (let k = 0; k < 1000; k++) run(randomMatrix(1 + Math.floor(random() * 10), 1 + Math.floor(random() * 10), () => random() * 0.03))

// (b) n x n: n + n/2 + n/2 + n/4 + ... = 3n cells on the splitting lines, plus at most 6 neighbours of b per step.
let worstRatio = 0
for (const n of [4, 8, 16, 32, 64, 128, 256]) {
  for (let k = 0; k < 200; k++) {
    const looked = run(randomMatrix(n, n, random))
    const steps = 2 * Math.ceil(Math.log2(n)) + 2
    assert.ok(looked <= 3 * n + 6 * steps, `n = ${n}: looked at ${looked}`)
    if (n >= 16) worstRatio = Math.max(worstRatio, looked / n)
  }
}
assert.ok(worstRatio <= 4, `for n >= 16 expected at most about 4n cells, saw ${worstRatio.toFixed(2)}n`)

console.log(`localMinNarrowing: all checks pass (worst cells looked at for n >= 16: ${worstRatio.toFixed(2)}n)`)
