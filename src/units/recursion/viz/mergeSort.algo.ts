// Merge sort that also counts inversions, recorded one stack frame at a time.
// No React here, so the check file can run it under plain Node.

export type FrameStatus = 'waiting' | 'active' | 'friends' | 'returned'

/** One stack frame: one call of MergeSort on one instance, covering input[lo..hi). */
export type StackFrame = {
  id: number
  depth: number
  lo: number
  hi: number
  instance: number[]
  status: FrameStatus
  /** Sub-instances given to the two friends, once split. */
  friendInstances?: [number[], number[]]
  /** What this frame returned: the sorted list and the number of inversions. */
  output?: number[]
  inversions?: number
}

export type MergeSortStep =
  | { kind: 'call'; frameId: number }
  | { kind: 'base'; frameId: number }
  | { kind: 'split'; frameId: number }
  | {
      kind: 'combine'
      frameId: number
      fromFriends: [number[], number[]]
      friendInversions: [number, number]
      crossInversions: number
    }

export type MergeSortSnapshot = {
  step: MergeSortStep
  /** Every frame created so far, in creation order, as it looked at this step. */
  frames: StackFrame[]
  /** Ids from the first call down to the frame that is running now. */
  stack: number[]
}

/** Merges two sorted lists and counts pairs (x in left, y in right) with x > y. */
export function mergeAndCount(left: number[], right: number[]): { merged: number[]; cross: number } {
  const merged: number[] = []
  let i = 0
  let j = 0
  let cross = 0
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) {
      merged.push(left[i++])
    } else {
      // right[j] is smaller than every element still in left, so each of them makes an inversion with it.
      cross += left.length - i
      merged.push(right[j++])
    }
  }
  return { merged: [...merged, ...left.slice(i), ...right.slice(j)], cross }
}

export function traceMergeSort(input: number[]): { snapshots: MergeSortSnapshot[]; sorted: number[]; inversions: number } {
  if (input.length === 0) throw new Error('traceMergeSort needs at least one number')
  const frames: StackFrame[] = []
  const stack: number[] = []
  const snapshots: MergeSortSnapshot[] = []
  const record = (step: MergeSortStep) =>
    snapshots.push({ step, frames: frames.map((f) => ({ ...f })), stack: [...stack] })

  function mergeSort(lo: number, hi: number, depth: number): { sorted: number[]; inversions: number } {
    const frame: StackFrame = { id: frames.length, depth, lo, hi, instance: input.slice(lo, hi), status: 'active' }
    frames.push(frame)
    if (stack.length > 0) frames[stack[stack.length - 1]].status = 'friends'
    stack.push(frame.id)
    record({ kind: 'call', frameId: frame.id })

    let result: { sorted: number[]; inversions: number }
    if (hi - lo <= 1) {
      result = { sorted: frame.instance, inversions: 0 }
      frame.output = result.sorted
      frame.inversions = 0
      frame.status = 'returned'
      record({ kind: 'base', frameId: frame.id })
    } else {
      const mid = Math.floor((lo + hi) / 2)
      frame.friendInstances = [input.slice(lo, mid), input.slice(mid, hi)]
      record({ kind: 'split', frameId: frame.id })
      const first = mergeSort(lo, mid, depth + 1)
      const second = mergeSort(mid, hi, depth + 1)
      frame.status = 'active'
      const { merged, cross } = mergeAndCount(first.sorted, second.sorted)
      result = { sorted: merged, inversions: first.inversions + second.inversions + cross }
      frame.output = merged
      frame.inversions = result.inversions
      frame.status = 'returned'
      record({
        kind: 'combine',
        frameId: frame.id,
        fromFriends: [first.sorted, second.sorted],
        friendInversions: [first.inversions, second.inversions],
        crossInversions: cross,
      })
    }
    stack.pop()
    if (stack.length > 0) frames[stack[stack.length - 1]].status = 'active'
    return result
  }

  const { sorted, inversions } = mergeSort(0, input.length, 0)
  return { snapshots, sorted, inversions }
}
