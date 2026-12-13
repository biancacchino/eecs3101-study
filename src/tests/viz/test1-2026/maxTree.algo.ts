// MaxInTree from Test 1 (Fall 2026), Q2, on Jeff's trees A to F. Pure functions, no React.

export type Tree = { value: number; left: Tree; right: Tree } | null

const node = (value: number, left: Tree = null, right: Tree = null): Tree => ({ value, left, right })

// Copied from the figure in Jeff's key. C and D reuse A and B as subtrees.
const A = node(7, null, node(1, node(8), node(5)))
const B = node(6, null, node(2))
export const TREES = {
  A,
  B,
  C: node(3, A, B),
  D: node(9, null, B),
  E: node(9),
  F: null,
} satisfies Record<string, Tree>
export type TreeName = keyof typeof TREES
export const TREE_NAMES = Object.keys(TREES) as TreeName[]

/** Jeff's program: the empty tree returns 0 (all values are >= 0), else max(maxleft, maxright, root). */
export function maxInTree(tree: Tree): number {
  if (tree === null) return 0
  return Math.max(maxInTree(tree.left), maxInTree(tree.right), tree.value)
}

/** Jeff's measure of size: the number of nodes. */
export function size(tree: Tree): number {
  return tree === null ? 0 : 1 + size(tree.left) + size(tree.right)
}

function same(a: Tree, b: Tree): boolean {
  if (a === null || b === null) return a === b
  return a.value === b.value && same(a.left, b.left) && same(a.right, b.right)
}

/** Which of Jeff's figures this tree is, if any. */
export function nameOf(tree: Tree): TreeName | null {
  return TREE_NAMES.find((n) => same(TREES[n], tree)) ?? null
}

export type FriendView = { tree: Tree; name: TreeName | null; size: number; max: number }
export type JeffView = { root: number; size: number; left: FriendView; right: FriendView; result: number }

/** Everything Jeff's paragraph needs: our root, what each friend is given and says, and the combined answer. */
export function jeffView(tree: Tree): JeffView | null {
  if (tree === null) return null
  const friend = (t: Tree): FriendView => ({ tree: t, name: nameOf(t), size: size(t), max: maxInTree(t) })
  const left = friend(tree.left)
  const right = friend(tree.right)
  return { root: tree.value, size: size(tree), left, right, result: Math.max(left.max, right.max, tree.value) }
}

export type TraceLine = { depth: number; text: string }

/** The full trace into every friend: exactly what Jeff says NOT to write. */
export function micromanageTrace(tree: Tree): TraceLine[] {
  const lines: TraceLine[] = []
  const go = (t: Tree, depth: number): number => {
    if (t === null) {
      lines.push({ depth, text: 'MaxInTree(empty) returns 0' })
      return 0
    }
    lines.push({ depth, text: `MaxInTree(tree rooted at ${t.value})` })
    const l = go(t.left, depth + 1)
    const r = go(t.right, depth + 1)
    const m = Math.max(l, r, t.value)
    lines.push({ depth, text: `returns max(${l}, ${r}, ${t.value}) = ${m}` })
    return m
  }
  go(tree, 0)
  return lines
}

export type PlacedNode = { value: number; x: number; y: number; parent: { x: number; y: number } | null }
export type Stub = { x: number; y: number; side: 'left' | 'right' }

/** Positions for drawing: x is the in-order rank, y is the depth. Empty children become short stubs, as in Jeff's figure. */
export function layout(tree: Tree): { nodes: PlacedNode[]; stubs: Stub[]; width: number; depth: number } {
  // Pass 1: in-order rank of every node.
  const rank = new Map<NonNullable<Tree>, number>()
  const order = (t: Tree) => {
    if (t === null) return
    order(t.left)
    rank.set(t, rank.size)
    order(t.right)
  }
  order(tree)
  // Pass 2: place each node under its parent.
  const nodes: PlacedNode[] = []
  const stubs: Stub[] = []
  let depth = 0
  const place = (t: Tree, y: number, parent: { x: number; y: number } | null) => {
    if (t === null) return
    const x = rank.get(t)!
    depth = Math.max(depth, y + 1)
    nodes.push({ value: t.value, x, y, parent })
    if (t.left === null) stubs.push({ x, y, side: 'left' })
    if (t.right === null) stubs.push({ x, y, side: 'right' })
    place(t.left, y + 1, { x, y })
    place(t.right, y + 1, { x, y })
  }
  place(tree, 0, null)
  return { nodes, stubs, width: rank.size, depth }
}
