import assert from 'node:assert/strict'
import { binarySearch } from './binarySearch.algo.ts'

const last = <T>(xs: T[]) => xs[xs.length - 1]
const A = [3, 8, 14, 21, 25, 30, 41, 52, 62, 79]

// Finds every element at its 1-based index.
A.forEach((value, k) => assert.equal(last(binarySearch(A, value)).foundAt, k + 1))
// Missing keys, including below and above every element.
for (const key of [0, 4, 26, 100]) assert.equal(last(binarySearch(A, key)).foundAt, null)
// Duplicates: returns the first copy, because key <= A[mid] keeps the left half.
assert.equal(last(binarySearch([1, 5, 5, 5, 9], 5)).foundAt, 2)
// One element: no iterations.
assert.equal(binarySearch([7], 7).length, 2)

// LI holds at every top of the loop, and the measure of progress strictly decreases.
for (const key of [0, 25, 26, 79, 100]) {
  const tops = binarySearch(A, key).filter((s) => s.kind === 'top')
  const index = A.indexOf(key) + 1
  for (const s of tops) if (index > 0) assert.ok(s.i <= index && index <= s.j, 'LI broken')
  for (let k = 1; k < tops.length; k++) assert.ok(tops[k].size < tops[k - 1].size, 'no progress')
  assert.ok(tops.length - 1 <= Math.ceil(Math.log2(A.length)), 'more than ceil(log n) iterations')
}

assert.throws(() => binarySearch([3, 1, 2], 1), /not sorted/)
assert.throws(() => binarySearch([], 1), /empty/)
console.log('binarySearch: all checks pass')
