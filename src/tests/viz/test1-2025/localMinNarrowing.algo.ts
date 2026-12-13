import { checkMatrix, inMatrix, isLocalMin, neighbours, smallestNeighbour, valueAt, type Cell, type Matrix } from './matrix.ts'

/** sub-matrix_t, rows top..bottom and columns left..right, inclusive. */
export type Box = { top: number; bottom: number; left: number; right: number }

export type CaseName = 'a < b' | 'b is a local minimum' | 'b <= a and b is not a local minimum'

type Common = {
  t: number
  box: Box
  /** The value a the algorithm knows, and where it is. */
  a: Cell
  aValue: number
  /** Matrix cells read so far: the splitting columns and rows, plus the neighbours of b. */
  looked: number
}

export type NarrowState =
  | (Common & { kind: 'top'; minA: number })
  | (Common & {
      kind: 'step'
      split: 'column' | 'row'
      /** Index of the splitting column (or row). */
      line: number
      b: Cell
      bValue: number
      case: CaseName
      /** The neighbour c < b, only in the third case. */
      c: Cell | null
      /** sub-matrix_{t+1}, or null when b is a local minimum. */
      kept: Box | null
    })
  | (Common & { kind: 'exit'; answer: Cell; reason: 'b is a local minimum' | 'one value left' })

export const boxContains = (box: Box, [r, c]: Cell) => box.top <= r && r <= box.bottom && box.left <= c && c <= box.right
export const area = (box: Box) => (box.bottom - box.top + 1) * (box.right - box.left + 1)

/** The ring of cells around the box: Jeff's A values. Includes the corners, which a's 8 neighbours can reach. */
export function ring(box: Box): Cell[] {
  const out: Cell[] = []
  for (let r = box.top - 1; r <= box.bottom + 1; r++)
    for (let c = box.left - 1; c <= box.right + 1; c++) if (!boxContains(box, [r, c])) out.push([r, c])
  return out
}

export const minAround = (M: Matrix, outside: number, box: Box) => Math.min(...ring(box).map((cell) => valueAt(M, outside, cell)))

/** The LI: a is inside sub-matrix_t and less than every value A surrounding it. */
export const loopInvariantHolds = (M: Matrix, outside: number, box: Box, a: Cell) =>
  boxContains(box, a) && valueAt(M, outside, a) < minAround(M, outside, box)

/**
 * Narrowing the search space for a local minimum. Splits by a column, then a row, alternating
 * (or the only direction left when the sub-matrix is one wide). `start` is Jeff's sub-matrix_t and a;
 * by default the whole matrix and its top-left value, which is the Establishing LI step.
 */
export function narrowSearch(M: Matrix, outside: number, start?: { box: Box; a: Cell }): NarrowState[] {
  checkMatrix(M)
  let box = start?.box ?? { top: 0, bottom: M.length - 1, left: 0, right: M[0].length - 1 }
  let a: Cell = start?.a ?? [0, 0]
  if (!inMatrix(M, [box.top, box.left]) || !inMatrix(M, [box.bottom, box.right]) || box.top > box.bottom || box.left > box.right)
    throw new Error('The sub-matrix is not inside the matrix')
  if (!loopInvariantHolds(M, outside, box, a)) throw new Error('The loop invariant does not hold at the start')

  const seen = new Set<string>()
  const read = (cell: Cell) => {
    if (inMatrix(M, cell)) seen.add(cell.join(','))
  }
  read(a)
  const states: NarrowState[] = []
  for (let t = 0; ; t++) {
    const common = () => ({ t, box, a, aValue: valueAt(M, outside, a), looked: seen.size })
    states.push({ kind: 'top', ...common(), minA: minAround(M, outside, box) })
    if (area(box) === 1) {
      states.push({ kind: 'exit', ...common(), answer: a, reason: 'one value left' })
      return states
    }

    const height = box.bottom - box.top + 1
    const width = box.right - box.left + 1
    const split: 'column' | 'row' = width === 1 ? 'row' : height === 1 ? 'column' : t % 2 === 0 ? 'column' : 'row'
    const line = split === 'column' ? Math.floor((box.left + box.right) / 2) : Math.floor((box.top + box.bottom) / 2)
    const lineCells: Cell[] = []
    if (split === 'column') for (let r = box.top; r <= box.bottom; r++) lineCells.push([r, line])
    else for (let c = box.left; c <= box.right; c++) lineCells.push([line, c])
    lineCells.forEach(read)
    const b = lineCells.reduce((best, cell) => (valueAt(M, outside, cell) < valueAt(M, outside, best) ? cell : best))
    const bValue = valueAt(M, outside, b)

    // The half of sub-matrix_t (without the splitting line) that holds a given cell.
    const halfWith = ([r, c]: Cell): Box => {
      if (split === 'column') return c < line ? { ...box, right: line - 1 } : { ...box, left: line + 1 }
      return r < line ? { ...box, bottom: line - 1 } : { ...box, top: line + 1 }
    }

    if (valueAt(M, outside, a) < bValue) {
      const kept = halfWith(a)
      states.push({ kind: 'step', ...common(), split, line, b, bValue, case: 'a < b', c: null, kept })
      box = kept
      continue
    }
    neighbours(b).forEach(read)
    if (isLocalMin(M, outside, b)) {
      states.push({ kind: 'step', ...common(), split, line, b, bValue, case: 'b is a local minimum', c: null, kept: null })
      states.push({ kind: 'exit', ...common(), answer: b, reason: 'b is a local minimum' })
      return states
    }
    const c = smallestNeighbour(M, outside, b)
    // c < b <= a < A, so c is inside sub-matrix_t and off the splitting line. Fail fast if not.
    const onLine = split === 'column' ? c[1] === line : c[0] === line
    if (!boxContains(box, c) || onLine) throw new Error('c fell outside the halves: the loop invariant was broken')
    const kept = halfWith(c)
    states.push({ kind: 'step', ...common(), split, line, b, bValue, case: 'b <= a and b is not a local minimum', c, kept })
    box = kept
    a = c
  }
}
