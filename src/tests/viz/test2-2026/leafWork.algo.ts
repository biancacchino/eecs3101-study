// NumberLeaves on a multi-child tree, run for real, so the student can count the work two ways:
// per stack frame (a frame loops once per child) or on the edge into each child (each edge gets 1).

/** parents[i] is the parent of node i. Node 0 is the root (parent -1). Every parent comes before its children. */
export type Tree = { parents: number[] }

export type LeafStep = {
  kind: 'enter' | 'return' | 'done'
  node: number
  /** Stack of frames, bottom first. */
  stack: number[]
  /** Loop work each frame has done so far (one per child). */
  frameWork: number[]
  /** charged[c] is true once the parent's loop has called child c, which puts 1 unit on the edge into c. */
  charged: boolean[]
  /** Leaves counted under each node once its frame has returned, else null. */
  result: (number | null)[]
  totalFrame: number
  totalEdge: number
}

export function childrenOf(tree: Tree): number[][] {
  const kids: number[][] = tree.parents.map(() => [])
  tree.parents.forEach((p, i) => {
    if (i === 0) {
      if (p !== -1) throw new Error('node 0 must be the root')
      return
    }
    if (!(p >= 0 && p < i)) throw new Error(`node ${i} needs a parent that comes before it`)
    kids[p].push(i)
  })
  return kids
}

export const nodeName = (i: number) => String.fromCharCode(97 + i)

/** Runs NumberLeaves(root) and records a step on every call and every return. */
export function runNumberLeaves(tree: Tree): LeafStep[] {
  const kids = childrenOf(tree)
  const n = tree.parents.length
  if (n === 0) throw new Error('NumberLeaves cannot take the empty tree')
  const stack: number[] = []
  const frameWork = new Array<number>(n).fill(0)
  const charged = new Array<boolean>(n).fill(false)
  const result = new Array<number | null>(n).fill(null)
  let totalFrame = 0
  let totalEdge = 0
  const steps: LeafStep[] = []
  const snap = (kind: LeafStep['kind'], node: number) => steps.push({ kind, node, stack: [...stack], frameWork: [...frameWork], charged: [...charged], result: [...result], totalFrame, totalEdge })

  function numberLeaves(v: number): number {
    stack.push(v)
    // A frame's work is its loop: one iteration per child. Count it when the frame starts.
    frameWork[v] = kids[v].length
    totalFrame += kids[v].length
    snap('enter', v)
    let leaves = 0
    if (kids[v].length === 0) leaves = 1
    for (const c of kids[v]) {
      charged[c] = true
      totalEdge += 1
      leaves += numberLeaves(c)
    }
    result[v] = leaves
    snap('return', v)
    stack.pop()
    return leaves
  }

  numberLeaves(0)
  snap('done', 0)
  return steps
}

/** The tree from the page: root a with children b, c, d; b has e, f; d has g, h, i, j; g has k, l. */
export const exampleTree: Tree = { parents: [-1, 0, 0, 0, 1, 1, 3, 3, 3, 3, 6, 6] }

/** Root with n - 1 children: one frame does Θ(n) work, which is where the naive Θ(n)·Θ(n) comes from. */
export const starTree = (n: number): Tree => ({ parents: Array.from({ length: n }, (_, i) => (i === 0 ? -1 : 0)) })

/** Random tree with n nodes: each new node picks a parent among the earlier ones. */
export function randomTree(n: number, rand: () => number = Math.random): Tree {
  return { parents: Array.from({ length: n }, (_, i) => (i === 0 ? -1 : Math.floor(rand() * i))) }
}

export type Placed = { x: number; y: number }

/** Leaves get evenly spaced columns left to right; a parent sits over the middle of its children. */
export function layoutTree(tree: Tree, gapX = 34, gapY = 56, pad = 22): { at: Placed[]; width: number; height: number } {
  const kids = childrenOf(tree)
  const at: Placed[] = tree.parents.map(() => ({ x: 0, y: 0 }))
  let col = 0
  let depth = 0
  const place = (v: number, d: number) => {
    depth = Math.max(depth, d)
    if (kids[v].length === 0) at[v] = { x: pad + col++ * gapX, y: pad + d * gapY }
    else {
      kids[v].forEach((c) => place(c, d + 1))
      const xs = kids[v].map((c) => at[c].x)
      at[v] = { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: pad + d * gapY }
    }
  }
  place(0, 0)
  return { at, width: 2 * pad + (col - 1) * gapX, height: 2 * pad + depth * gapY + 14 }
}
