import assert from 'node:assert/strict'
import { infix, node, runSmallest, smallest, TREE_PRESETS, type Tree } from './kthSmallest.algo.ts'

// Extra trees beyond the presets: empty, a single node, chains both ways.
const chainLeft = node(4, node(3, node(2, node(1))))
const chainRight = node(1, null, node(2, null, node(3, null, node(4))))
const trees: Tree[] = [...TREE_PRESETS.map((p) => p.tree), null, node(42), chainLeft, chainRight]

for (const tree of trees) {
  const sorted = [...infix(tree)].sort((a, b) => a - b)
  const n = sorted.length
  assert.deepEqual(infix(tree), sorted, 'presets are in BST order, so infix order is sorted')
  // The corrected code returns the kth smallest and the node count, for every k, and -inf past the end.
  for (let k = 1; k <= n + 2; k++) {
    const [kth, count] = smallest(tree, k)
    assert.equal(count, n)
    assert.equal(kth, k <= n ? sorted[k - 1] : -Infinity, `k = ${k}`)
  }
}

// Jeff's key as printed (k = k - kth_left) fails: kth_left is a value, and -inf on the leftmost node turns k into +inf.
const balanced = TREE_PRESETS[0].tree
assert.deepEqual(infix(balanced), [3, 8, 12, 15, 21, 27, 30])
assert.deepEqual(smallest(balanced, 3), [12, 7])
assert.deepEqual(smallest(balanced, 3, 'key-as-written'), [-Infinity, 7])
let failures = 0
for (const tree of trees)
  for (let k = 1; k <= infix(tree).length; k++) if (smallest(tree, k, 'key-as-written')[0] !== smallest(tree, k)[0]) failures++
assert.ok(failures > 0, 'the key as written must fail somewhere')

// The first wrong subtraction is at the leftmost node: k - (-inf) = +inf instead of k - 0.
const buggy = runSmallest(balanced, 3, 'key-as-written').steps.find((s) => s.kind === 'root')!
assert.equal(buggy.kind, 'root')
if (buggy.kind === 'root') {
  assert.equal(buggy.rec.kAfterLeftCorrect, 3)
  assert.equal(buggy.rec.kAfterLeft, Infinity)
}

// After the answer is found on the left, k drops below 1 for the right friend (the unofficial remark).
const steps = runSmallest(balanced, 1).steps
assert.ok(steps.some((s) => s.kind === 'root' && s.rec.kToRight < 1))

// 3 steps per non-empty node: enter, root check, return.
assert.equal(runSmallest(balanced, 2).steps.length, 21)
assert.throws(() => runSmallest(balanced, 0))
assert.throws(() => runSmallest(balanced, 1.5))
console.log('kthSmallest: all checks passed')
