import assert from 'node:assert/strict'
import { childrenOf, exampleTree, layoutTree, randomTree, runNumberLeaves, starTree, type Tree } from './leafWork.algo.ts'

function checkTree(tree: Tree) {
  const n = tree.parents.length
  const kids = childrenOf(tree)
  const steps = runNumberLeaves(tree)
  const last = steps[steps.length - 1]
  // One enter and one return per stack frame: n frames.
  assert.equal(steps.filter((s) => s.kind === 'enter').length, n)
  // Jeff: Θ(1) work per edge and n - 1 edges. Both ways of counting give the same total.
  assert.equal(last.totalEdge, n - 1)
  assert.equal(last.totalFrame, n - 1)
  assert.ok(
    last.charged.every((c, i) => c === (i !== 0)),
    'every edge (every node but the root) gets exactly one unit',
  )
  // The answer: number of nodes with no children.
  assert.equal(last.result[0], kids.filter((k) => k.length === 0).length)
  // The stack is always a path from the root.
  for (const s of steps) s.stack.forEach((v, i) => i > 0 && assert.equal(tree.parents[v], s.stack[i - 1]))
  return steps
}

// Example tree: 12 nodes, 11 edges, 8 leaves (e, f, c, h, i, j, k, l).
const ex = checkTree(exampleTree)
assert.equal(ex[ex.length - 1].result[0], 8)
assert.equal(ex[ex.length - 1].totalEdge, 11)

// Star: the root's frame alone does n - 1 work, so "max work per frame times frames" is about n^2, but the total is n - 1.
const star = checkTree(starTree(12))
assert.equal(star[0].frameWork[0], 11)
assert.equal(star[star.length - 1].result[0], 11)

// Single node: the root is a leaf, no edges, no loop work.
const one = checkTree({ parents: [-1] })
assert.equal(one[one.length - 1].result[0], 1)
assert.equal(one[one.length - 1].totalEdge, 0)

// Random trees with a fixed seed.
let seed = 7
const rand = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648
for (let k = 0; k < 200; k++) checkTree(randomTree(1 + Math.floor(rand() * 20), rand))

assert.throws(() => runNumberLeaves({ parents: [] }))
assert.throws(() => childrenOf({ parents: [-1, 2, 0] }))
const lay = layoutTree(exampleTree)
assert.ok(lay.at.every((p) => p.x > 0 && p.x < lay.width))
console.log('leafWork ok')
