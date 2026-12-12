import assert from 'node:assert/strict'
import { TREES, jeffView, layout, maxInTree, micromanageTrace, nameOf, size } from './maxTree.algo.ts'

// The labels in Jeff's figure: "Max value in tree is ...".
assert.deepEqual(
  Object.fromEntries(Object.entries(TREES).map(([k, t]) => [k, maxInTree(t)])),
  { A: 8, B: 6, C: 8, D: 9, E: 9, F: 0 },
)
assert.deepEqual(
  Object.fromEntries(Object.entries(TREES).map(([k, t]) => [k, size(t)])),
  { A: 4, B: 2, C: 7, D: 3, E: 1, F: 0 },
)

// (b) Tree C: left friend gets tree A and says 8, right friend gets tree B and says 6, max(8, 6, 3) = 8.
const c = jeffView(TREES.C)!
assert.equal(c.left.name, 'A')
assert.equal(c.left.max, 8)
assert.equal(c.right.name, 'B')
assert.equal(c.right.max, 6)
assert.equal(c.root, 3)
assert.equal(c.result, 8)
assert.ok(c.left.size < c.size && c.right.size < c.size, 'friends get smaller trees')

// (c) Tree F, the empty tree: base case, return 0.
assert.equal(jeffView(TREES.F), null)
assert.equal(maxInTree(TREES.F), 0)

// (d) Tree D: the left friend gets the empty tree (zero nodes) and says 0. Root 9, right is tree B (max 6).
const d = jeffView(TREES.D)!
assert.equal(d.left.name, 'F')
assert.equal(d.left.max, 0)
assert.equal(d.right.name, 'B')
assert.equal(d.right.max, 6)
assert.equal(d.root, 9)
assert.equal(d.result, 9)

// A's right subtree is not one of the figures.
assert.equal(nameOf(TREES.A!.right), null)

// The trace: every node is entered once, every empty subtree returns 0.
const trace = micromanageTrace(TREES.C)
assert.equal(trace.filter((l) => l.text.startsWith('MaxInTree(tree')).length, 7)
assert.equal(trace.filter((l) => l.text === 'MaxInTree(empty) returns 0').length, 8) // n + 1 empty subtrees
assert.equal(trace[trace.length - 1].text, 'returns max(8, 6, 3) = 8')

// Layout of C: in-order ranks 7, 8, 1, 5, 3, 6, 2 -> x = 0..6, root at x = 4.
const lc = layout(TREES.C)
assert.equal(lc.width, 7)
assert.equal(lc.depth, 4)
assert.deepEqual(lc.nodes.find((n) => n.value === 3), { value: 3, x: 4, y: 0, parent: null })
assert.deepEqual(lc.nodes.find((n) => n.value === 8)!.parent, { x: 2, y: 2 })
assert.equal(lc.stubs.length, 8)
assert.deepEqual(layout(null), { nodes: [], stubs: [], width: 0, depth: 0 })
console.log('maxTree: all checks pass')
