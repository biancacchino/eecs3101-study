// Shared pieces for the local minimum diagrams: the matrix helpers and Jeff's figures from the test.

export type Matrix = number[][]
export type Cell = readonly [row: number, col: number]

export function checkMatrix(M: Matrix): void {
  if (M.length === 0 || M[0].length === 0) throw new Error('The matrix is empty')
  if (M.some((row) => row.length !== M[0].length)) throw new Error('Every row needs the same number of entries')
  if (M.some((row) => row.some((v) => !Number.isFinite(v)))) throw new Error('Every entry must be a number')
}

export const inMatrix = (M: Matrix, [r, c]: Cell) => r >= 0 && r < M.length && c >= 0 && c < M[0].length

/** Jeff surrounds the matrix with values bigger than everything in it, so off-matrix cells read as `outside`. */
export const valueAt = (M: Matrix, outside: number, cell: Cell) => (inMatrix(M, cell) ? M[cell[0]][cell[1]] : outside)

/** The 8 cells around [r, c], some of which may be off the matrix. */
export function neighbours([r, c]: Cell): Cell[] {
  const out: Cell[] = []
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (dr !== 0 || dc !== 0) out.push([r + dr, c + dc])
  return out
}

/** Local minimum: less than or equal to the 8 values around it (the 9-cell block it is the middle of). */
export const isLocalMin = (M: Matrix, outside: number, cell: Cell) =>
  neighbours(cell).every((n) => valueAt(M, outside, cell) <= valueAt(M, outside, n))

/** Smallest of the 8 neighbours, first one in reading order on ties. */
export function smallestNeighbour(M: Matrix, outside: number, cell: Cell): Cell {
  return neighbours(cell).reduce((best, n) => (valueAt(M, outside, n) < valueAt(M, outside, best) ? n : best))
}

/** Adds Jeff's ring of `outside` values around a matrix, so it looks like his figures. */
export function withRing<T>(M: T[][], outside: T): T[][] {
  const edge = Array<T>(M[0].length + 2).fill(outside)
  return [edge, ...M.map((row) => [outside, ...row, outside]), edge]
}

export const showNumber = (v: number) => (v === Infinity ? '∞' : String(v))

export const sameCell = (x: Cell | null, y: Cell | null) => !!x && !!y && x[0] === y[0] && x[1] === y[1]

/** Random n x m matrix of whole numbers 1..99. `random` is injectable so the checks are repeatable. */
export function randomMatrix(n: number, m: number, random: () => number = Math.random): Matrix {
  return Array.from({ length: n }, () => Array.from({ length: m }, () => 1 + Math.floor(random() * 99)))
}

/**
 * Jeff's figures, copied cell by cell, including the surrounding ring he draws.
 * '' is a cell Jeff left blank. A leading '*' marks a value he set in bold or bold italic.
 */
const parse = (rows: string[]) => rows.map((row) => row.split(/\s+/).map((t) => (t === '.' ? '' : t)))

export const jeffFigures = {
  first: parse([
    '9 9 9 9 9 9 9 9 9',
    '9 7 7 7 7 7 7 7 9',
    '9 7 *7 7 7 *1 7 7 9',
    '9 7 7 7 7 2 7 7 9',
    '9 7 7 5 4 3 7 7 9',
    '9 *6 7 7 7 7 7 7 9',
    '9 9 9 9 9 9 9 9 9',
  ]),
  hill: parse([
    '9 9 9 9 9 9 9 9 9 9',
    '9 7 7 7 7 7 7 7 7 9',
    '9 7 7 7 7 *1 7 7 7 9',
    '9 7 *6 7 7 *2 7 7 7 9',
    '9 7 7 *5 *4 *3 7 7 7 9',
    '9 7 7 7 7 7 7 7 7 9',
    '9 7 7 7 7 7 7 7 7 9',
    '9 9 9 9 9 9 9 9 9 9',
  ]),
  notation: parse([
    'A A A A A A A A A',
    'A . . c B c . . A',
    'A . . c *b c . . A',
    'A . . c B c . . A',
    'A . . . B . . . A',
    'A . *a . B . . . A',
    'A A A A A A A A A',
  ]),
  case1: parse([
    '7 7 7 7 7 7 7 7 7',
    '7 . . . 9 . . . 7',
    '7 . . . *8 . . . 7',
    '7 . . . 9 . . . 7',
    '7 . . . 9 . . . 7',
    '7 . *5 . 9 . . . 7',
    '7 7 7 7 7 7 7 7 7',
  ]),
  case2: parse([
    '7 7 7 7 7 7 7 7 7',
    '7 . . 4 9 4 . . 7',
    '7 . . 4 *3 4 . . 7',
    '7 . . 4 9 4 . . 7',
    '7 . . . 9 . . . 7',
    '7 . *5 . 9 . . . 7',
    '7 7 7 7 7 7 7 7 7',
  ]),
  case3: parse([
    '7 7 7 7 7 7 7 7 7',
    '7 . . . 9 . . . 7',
    '7 . . . *3 2 . . 7',
    '7 . . . 9 . . . 7',
    '7 . . . 9 . . . 7',
    '7 . *5 . 9 . . . 7',
    '7 7 7 7 7 7 7 7 7',
  ]),
}
export type JeffFigureName = keyof typeof jeffFigures

/** Value Jeff's blank cells get when a figure becomes a full matrix. Any value works; 6 keeps each case the same. */
export const BLANK_FILL = 6

/**
 * Turns one of Jeff's figures into a full matrix: the ring becomes `outside`, blanks become BLANK_FILL,
 * and the bold/italic cell named `a` (if any) is where the known value a sits.
 */
export function figureToMatrix(name: JeffFigureName): { M: Matrix; outside: number; blanks: Cell[] } {
  const fig = jeffFigures[name]
  const outside = Number(fig[0][0])
  const blanks: Cell[] = []
  const M = fig.slice(1, -1).map((row, r) =>
    row.slice(1, -1).map((t, c) => {
      if (t === '') {
        blanks.push([r, c])
        return BLANK_FILL
      }
      const v = Number(t.replace('*', ''))
      if (!Number.isFinite(v)) throw new Error(`Figure ${name} has a non-number at ${r}, ${c}`)
      return v
    }),
  )
  return { M, outside, blanks }
}

/** Cell of a value in a matrix (first in reading order). Throws if missing, so a typo in a preset fails fast. */
export function find(M: Matrix, value: number): Cell {
  for (let r = 0; r < M.length; r++) for (let c = 0; c < M[0].length; c++) if (M[r][c] === value) return [r, c]
  throw new Error(`${value} is not in the matrix`)
}
