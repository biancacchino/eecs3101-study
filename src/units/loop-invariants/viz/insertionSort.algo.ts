// Insertion sort the way Jeff states it: more of the input.
// LI: A[1..i] is sorted, and A[i+1..n] are the rest of the input, untouched.
// Step: insert A[i+1] into A[1..i] (an inner loop that we show swap by swap).
// Exit when i = n. Indices are 1-based to match the slides.

export type InsertionSortState = {
  kind: 'top' | 'inner' | 'end'
  A: number[]
  /** Length of the sorted prefix A[1..i]. */
  i: number
  /** 1-based position of the element being inserted, during the inner loop. */
  moving?: number
  /** Total comparisons so far, to see the 1 + 2 + ... + n running time. */
  comparisons: number
  note: string
}

export function insertionSort(input: number[]): InsertionSortState[] {
  const A = [...input]
  const n = A.length
  const states: InsertionSortState[] = []
  let comparisons = 0
  let i = 0
  states.push({ kind: 'top', A: [...A], i, comparisons, note: 'Establish the LI with i = 0: A[1..0] is the empty list, which is sorted. We love 0.' })
  while (i < n) {
    // Insert A[i+1] (0-based index i) into the sorted prefix by swapping it left.
    let p = i
    states.push({ kind: 'inner', A: [...A], i, moving: p + 1, comparisons, note: `Not done (i < n). Take A[${i + 1}] = ${A[p]} and insert it into the sorted A[1..${i}].` })
    while (p > 0) {
      comparisons++
      if (A[p - 1] <= A[p]) {
        states.push({ kind: 'inner', A: [...A], i, moving: p + 1, comparisons, note: `A[${p}] = ${A[p - 1]} <= ${A[p]}, so ${A[p]} is where it belongs.` })
        break
      }
      ;[A[p - 1], A[p]] = [A[p], A[p - 1]]
      p--
      states.push({ kind: 'inner', A: [...A], i, moving: p + 1, comparisons, note: `${A[p + 1]} > ${A[p]}, so swap them. (Mid-iteration: the LI does not have to hold here.)` })
    }
    i++
    states.push({ kind: 'top', A: [...A], i, comparisons, note: `Back at the top. The sorted part grew from ${i - 1} to ${i} elements, so the LI holds again.` })
  }
  states.push({ kind: 'end', A: [...A], i, comparisons, note: `Exit: i = n. LI says A[1..n] is sorted, which is the postcondition. ${comparisons} comparisons; worst case is 1 + 2 + ... + (n-1) = n(n-1)/2.` })
  return states
}
