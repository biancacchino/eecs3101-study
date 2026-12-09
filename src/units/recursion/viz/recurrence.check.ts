// Run with: node src/units/recursion/viz/recurrence.check.ts
import assert from 'node:assert/strict'
import { recurrenceTree } from './recurrence.algo.ts'

// Slow MULT: T(n) = 4T(n/2) + n, base cases dominate, n^2.
const mult = recurrenceTree(4, 2, 1, 5)
assert.equal(mult.dominates, 'base')
assert.equal(mult.answer, '\\Theta(n^{2})')
// Level i is 4^i copies of n/2^i, i.e. n * 2^i.
assert.deepEqual(mult.levels.map((l) => l.levelWork), [32, 64, 128, 256, 512, 1024])

// Karatsuba: 3T(n/2) + n gives n^1.58.
assert.equal(recurrenceTree(3, 2, 1, 4).answer, '\\Theta(n^{1.58})')
// 3T(n/2) + n^2: top level dominates.
assert.equal(recurrenceTree(3, 2, 2, 4).dominates, 'top')
// Merge sort: all levels equal, n log n.
const ms = recurrenceTree(2, 2, 1, 4)
assert.equal(ms.dominates, 'equal')
assert.ok(ms.levels.every((l) => l.levelWork === 16))
assert.equal(ms.answer, '\\Theta(n^{1} \\log n)')
// Kth smallest: T(n) = T(2n/3) + n, top dominates, linear.
assert.equal(recurrenceTree(1, 1.5, 1, 6).answer, '\\Theta(n^{1})')
// Binary search: T(n) = T(n/2) + 1 is log n.
assert.equal(recurrenceTree(1, 2, 0, 6).answer, '\\Theta(\\log n)')
// Tree recursion on a balanced tree: 2T(n/2) + 1 is linear.
assert.equal(recurrenceTree(2, 2, 0, 6).answer, '\\Theta(n^{1})')
assert.throws(() => recurrenceTree(0, 2, 1, 3))
assert.throws(() => recurrenceTree(2, 1, 1, 3))
console.log('recurrence checks passed')
