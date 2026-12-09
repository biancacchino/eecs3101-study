// Jeff's binary search: narrowing the search space.
// LI: if the key is anywhere in A, then it is in A[i..j].
// Step: mid = floor((i+j)/2); if key <= A[mid] keep the left half A[i..mid], else keep the right half A[mid+1..j].
// Exit when the sub-list has one element (i = j). Then check that one location.
// Indices are 1-based to match the slides.

export type BinarySearchState = {
  /** Which kind of moment this is: at the top of the loop, or the step inside it, or the end. */
  kind: 'top' | 'step' | 'end'
  i: number
  j: number
  mid?: number
  iteration: number
  /** Size of the sub-list A[i..j]: the measure of progress. */
  size: number
  /** Set only on the final state. */
  foundAt?: number | null
  note: string
}

export function binarySearch(A: number[], key: number): BinarySearchState[] {
  const n = A.length
  if (n === 0) throw new Error('Precondition fails: the list is empty')
  for (let k = 1; k < n; k++) {
    if (A[k - 1] > A[k]) throw new Error('Precondition fails: the list is not sorted')
  }
  const at = (index: number) => A[index - 1]
  const states: BinarySearchState[] = []
  let i = 1
  let j = n
  let iteration = 0
  states.push({ kind: 'top', i, j, iteration, size: j - i + 1, note: 'Establish the LI: i = 1, j = n. The sub-list is the whole list, so the LI is trivially true.' })
  while (i < j) {
    const mid = Math.floor((i + j) / 2)
    const goLeft = key <= at(mid)
    states.push({
      kind: 'step',
      i,
      j,
      mid,
      iteration,
      size: j - i + 1,
      note: goLeft
        ? `key ${key} <= A[${mid}] = ${at(mid)}. Everything right of mid is >= A[${mid}] >= key, so if the key is anywhere it is in A[${i}..${mid}]. Keep the left half.`
        : `key ${key} > A[${mid}] = ${at(mid)}. Everything left of mid is <= A[${mid}] < key, so if the key is anywhere it is in A[${mid + 1}..${j}]. Keep the right half.`,
    })
    if (goLeft) j = mid
    else i = mid + 1
    iteration++
    states.push({ kind: 'top', i, j, iteration, size: j - i + 1, note: 'Back at the top of the loop. The LI holds again and the sub-list got smaller.' })
  }
  const foundAt = at(i) === key ? i : null
  states.push({
    kind: 'end',
    i,
    j,
    iteration,
    size: j - i + 1,
    foundAt,
    note:
      foundAt !== null
        ? `Exit: i = j. By the LI, if the key is anywhere it is at A[${i}]. A[${i}] = ${at(i)} = key, so return ${i}.`
        : `Exit: i = j. By the LI, if the key is anywhere it is at A[${i}]. A[${i}] = ${at(i)} is not the key, so the key is not in the list.`,
  })
  return states
}
