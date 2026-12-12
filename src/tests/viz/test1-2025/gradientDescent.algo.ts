import { checkMatrix, inMatrix, neighbours, valueAt, type Cell, type Matrix } from './matrix.ts'

export type DescentState = {
  /** Iteration number: how many moves so far. */
  t: number
  /** Where we stand, and its value a (the measure of progress). */
  at: Cell
  a: number
  path: Cell[]
  /** Where we move next: the biggest of the 8 values around us that is still smaller than a. Null at a local minimum. */
  next: Cell | null
  done: boolean
  /** Matrix cells read so far (each neighbour check reads up to 8). */
  looked: number
}

/**
 * Jeff only says "move to a smaller neighbour". Taking the smallest step down (the biggest value below a)
 * reproduces his path 6, 5, 4, 3, 2, 1. A first in reading order wins ties.
 */
export function stepDown(M: Matrix, outside: number, at: Cell): Cell | null {
  const a = valueAt(M, outside, at)
  let best: Cell | null = null
  for (const n of neighbours(at)) {
    const v = valueAt(M, outside, n)
    if (v < a && (best === null || v > valueAt(M, outside, best))) best = n
  }
  return best
}

/** Gradient descent (hill descending): step down to a smaller neighbour until there is none, which is a local minimum. */
export function gradientDescent(M: Matrix, outside: number, start: Cell): DescentState[] {
  checkMatrix(M)
  if (!inMatrix(M, start)) throw new Error('The start cell is not in the matrix')
  const seen = new Set<string>()
  const read = (cell: Cell) => {
    if (inMatrix(M, cell)) seen.add(cell.join(','))
  }
  const states: DescentState[] = []
  let at = start
  const path: Cell[] = [at]
  read(at)
  for (let t = 0; ; t++) {
    neighbours(at).forEach(read)
    const next = stepDown(M, outside, at)
    states.push({ t, at, a: valueAt(M, outside, at), path: [...path], next, done: next === null, looked: seen.size })
    // The measure of progress a strictly drops each move, so this loop cannot run forever.
    if (next === null) return states
    at = next
    path.push(at)
  }
}

/**
 * A worst case: a snake that winds through the matrix, walls of 99 between its rows.
 * Each move drops a by 1, so the path visits every snake cell, about half of the n x m cells: Theta(nm).
 */
export function snakeMatrix(n: number, m: number): { M: Matrix; start: Cell } {
  if (n < 1 || m < 2) throw new Error('The snake needs at least 1 row and 2 columns')
  const order: Cell[] = []
  for (let r = 0; r < n; r += 2) {
    const leftToRight = (r / 2) % 2 === 0
    for (let k = 0; k < m; k++) order.push([r, leftToRight ? k : m - 1 - k])
    // The gap in the wall row below, at the end where this row finishes.
    if (r + 1 < n - 1) order.push([r + 1, leftToRight ? m - 1 : 0])
  }
  const M: Matrix = Array.from({ length: n }, () => Array<number>(m).fill(99))
  order.forEach(([r, c], k) => (M[r][c] = order.length - k))
  return { M, start: order[0] }
}
