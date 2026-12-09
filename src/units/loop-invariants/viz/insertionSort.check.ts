import assert from 'node:assert/strict'
import { insertionSort } from './insertionSort.algo.ts'

const last = <T>(xs: T[]) => xs[xs.length - 1]
const isSorted = (xs: number[]) => xs.every((x, k) => k === 0 || xs[k - 1] <= x)

for (const input of [[52, 23, 88, 31, 25, 30, 98, 62, 14, 79], [5, 4, 3, 2, 1], [1, 2, 3], [7], [], [3, 1, 3, 1]]) {
  const states = insertionSort(input)
  const end = last(states)
  assert.deepEqual(end.A, [...input].sort((a, b) => a - b))
  // LI at every top of the loop: A[1..i] sorted, A[i+1..n] untouched.
  for (const s of states.filter((x) => x.kind === 'top')) {
    assert.ok(isSorted(s.A.slice(0, s.i)), 'prefix not sorted')
    assert.deepEqual(s.A.slice(s.i), input.slice(s.i), 'rest was touched')
  }
}
// Reverse sorted input is the worst case: n(n-1)/2 comparisons.
assert.equal(last(insertionSort([5, 4, 3, 2, 1])).comparisons, 10)
// Sorted input is the best case: n - 1 comparisons.
assert.equal(last(insertionSort([1, 2, 3, 4, 5])).comparisons, 4)
console.log('insertionSort: all checks pass')
