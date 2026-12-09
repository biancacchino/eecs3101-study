// Run with: node src/units/recursion/viz/mergeSort.check.ts
import assert from 'node:assert/strict'
import { mergeAndCount, traceMergeSort } from './mergeSort.algo.ts'

const bruteInversions = (xs: number[]) => {
  let count = 0
  for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length; j++) if (xs[i] > xs[j]) count++
  return count
}

const jeff = [88, 14, 98, 25, 62, 52, 79, 30, 23, 31]
const run = traceMergeSort(jeff)
assert.deepEqual(run.sorted, [14, 23, 25, 30, 31, 52, 62, 79, 88, 98])
assert.equal(run.inversions, bruteInversions(jeff))

// n frames are base cases (call + base), n - 1 are not (call + split + combine).
assert.equal(run.snapshots.length, 2 * jeff.length + 3 * (jeff.length - 1))
// The first call is on the whole list, the last step is it returning.
assert.deepEqual(run.snapshots[0].frames[0].instance, jeff)
const last = run.snapshots[run.snapshots.length - 1]
assert.equal(last.step.kind, 'combine')
assert.deepEqual(last.frames[0].output, run.sorted)
assert.deepEqual(last.stack, [0])

assert.deepEqual(mergeAndCount([2, 5], [1, 3]), { merged: [1, 2, 3, 5], cross: 3 })
assert.equal(traceMergeSort([5, 4, 3, 2, 1]).inversions, 10) // decreasing: n choose 2
assert.equal(traceMergeSort([1, 2, 3]).inversions, 0)
assert.equal(traceMergeSort([7]).snapshots.length, 2)

for (let t = 0; t < 200; t++) {
  const xs = Array.from({ length: 1 + (t % 12) }, () => Math.floor(Math.random() * 20))
  const r = traceMergeSort(xs)
  assert.deepEqual(r.sorted, [...xs].sort((p, q) => p - q))
  assert.equal(r.inversions, bruteInversions(xs))
}
console.log('mergeSort checks passed')
