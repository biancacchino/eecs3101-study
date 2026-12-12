// Smallest(tree, k) from Test 2 (Fall 2024-25), Q1: returns <kth, n>, the kth value in infix order and the
// number of nodes. Also runs the answer key as printed (k = k - kth_left) so the typo can be seen.

export type Tree = { id: number; value: number; left: Tree; right: Tree } | null

export type Version = 'correct' | 'key-as-written'

/** One finished call of Smallest on a non-empty tree. Empty trees return <-inf, 0> and get no step of their own. */
export type CallRecord = {
  node: number
  /** k as the boss gave it to me. */
  kIn: number
  kthLeft: number
  nLeft: number
  /** k after subtracting: k - n_left (correct) or k - kth_left (key as written). */
  kAfterLeft: number
  /** What the correct code would have here, so the buggy run can point at the first difference. */
  kAfterLeftCorrect: number
  kthRoot: number
  /** k given to the right friend: kAfterLeft - 1. */
  kToRight: number
  kthRight: number
  nRight: number
  n: number
  kth: number
}

/** stack: ids of the calls still running (outermost first). kOf: the k each of those calls was given. done: finished calls. */
type Snapshot = { stack: number[]; kOf: Map<number, number>; done: Map<number, CallRecord> }

export type KthStep =
  | ({ kind: 'enter'; node: number; k: number } & Snapshot)
  | ({ kind: 'root'; node: number; rec: CallRecord } & Snapshot)
  | ({ kind: 'return'; node: number; rec: CallRecord } & Snapshot)

let nextId = 0
/** Builds a node. Ids are only for drawing; values are what the algorithm sees. */
export function node(value: number, left: Tree = null, right: Tree = null): Tree {
  return { id: nextId++, value, left, right }
}

export function infix(tree: Tree): number[] {
  return tree === null ? [] : [...infix(tree.left), tree.value, ...infix(tree.right)]
}

export function nodes(tree: Tree): NonNullable<Tree>[] {
  return tree === null ? [] : [...nodes(tree.left), tree, ...nodes(tree.right)]
}

/** The test's code, with the subtraction fixed (or not). Pure: returns <kth, n>. */
export function smallest(tree: Tree, k: number, version: Version = 'correct'): [number, number] {
  return runSmallest(tree, k, version).result
}

/** Runs Smallest and records the steps a student would trace by hand. */
export function runSmallest(tree: Tree, k: number, version: Version = 'correct'): { result: [number, number]; steps: KthStep[] } {
  if (!Number.isInteger(k) || k < 1) throw new Error('k must be a whole number, at least 1 (the precondition).')
  const steps: KthStep[] = []
  const stack: number[] = []
  const kOf = new Map<number, number>()
  const done = new Map<number, CallRecord>()
  const snap = (): Snapshot => ({ stack: [...stack], kOf: new Map(kOf), done: new Map(done) })

  function go(t: Tree, kIn: number): [number, number] {
    if (t === null) return [-Infinity, 0]
    stack.push(t.id)
    kOf.set(t.id, kIn)
    steps.push({ kind: 'enter', node: t.id, k: kIn, ...snap() })
    const [kthLeft, nLeft] = go(t.left, kIn)
    const kAfterLeftCorrect = kIn - nLeft
    const kAfterLeft = version === 'correct' ? kAfterLeftCorrect : kIn - kthLeft
    const kthRoot = kAfterLeft === 1 ? t.value : -Infinity
    const kToRight = kAfterLeft - 1
    const partial: CallRecord = { node: t.id, kIn, kthLeft, nLeft, kAfterLeft, kAfterLeftCorrect, kthRoot, kToRight, kthRight: NaN, nRight: NaN, n: NaN, kth: NaN }
    steps.push({ kind: 'root', node: t.id, rec: partial, ...snap() })
    const [kthRight, nRight] = go(t.right, kToRight)
    const rec: CallRecord = { ...partial, kthRight, nRight, n: nLeft + 1 + nRight, kth: Math.max(kthLeft, kthRoot, kthRight) }
    stack.pop()
    done.set(t.id, rec)
    steps.push({ kind: 'return', node: t.id, rec, ...snap() })
    return [rec.kth, rec.n]
  }

  return { result: go(tree, k), steps }
}

export const fmtVal = (x: number) => (x === -Infinity ? '−∞' : x === Infinity ? '+∞' : String(x))

export type TreePreset = { label: string; tree: Tree }

/** Values are in BST order, so infix order is sorted and "kth in infix order" is "kth smallest". */
export const TREE_PRESETS: TreePreset[] = [
  {
    label: 'Balanced, 7 nodes',
    tree: node(15, node(8, node(3), node(12)), node(27, node(21), node(30))),
  },
  {
    label: 'Lopsided, 9 nodes',
    tree: node(40, node(10, node(5), node(25, node(18, null, node(22)), node(33))), node(60, null, node(75, node(68)))),
  },
  {
    label: 'Small, 3 nodes',
    tree: node(20, node(10), node(30)),
  },
]
