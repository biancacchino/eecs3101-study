// Jeff's way to evaluate T(n) = a T(n/b) + n^c: add up the work level by level in the tree of stack frames.

export type RecurrenceLevel = {
  level: number
  /** Size of each instance at this level, n / b^i. */
  size: number
  /** Number of stack frames at this level, a^i. */
  frames: number
  /** Work one frame does itself: size^c (a base case does 1). */
  workPerFrame: number
  /** frames * workPerFrame. */
  levelWork: number
}

export type Dominates = 'top' | 'base' | 'equal'

export type RecurrenceTree = {
  n: number
  levels: RecurrenceLevel[]
  /** log a / log b: base cases number n^this. */
  baseExponent: number
  dominates: Dominates
  /** KaTeX string for the answer, e.g. \Theta(n^{2}). */
  answer: string
  total: number
}

const EPS = 1e-9

export const fmtExp = (x: number) => (Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)) : x.toFixed(2))

/** Builds the levels of the recursion tree for n = b^height, so the bottom level has size exactly 1. */
export function recurrenceTree(a: number, b: number, c: number, height: number): RecurrenceTree {
  if (!(a >= 1)) throw new Error('a (number of friends) must be at least 1')
  if (!(b > 1)) throw new Error('b (shrink factor) must be bigger than 1')
  if (!(c >= 0)) throw new Error('c must be at least 0')
  if (!Number.isInteger(height) || height < 1) throw new Error('height must be a positive integer')

  const n = b ** height
  const levels: RecurrenceLevel[] = []
  for (let i = 0; i <= height; i++) {
    const size = b ** (height - i)
    const frames = a ** i
    const workPerFrame = i === height ? 1 : size ** c
    levels.push({ level: i, size, frames, workPerFrame, levelWork: frames * workPerFrame })
  }
  const baseExponent = Math.log(a) / Math.log(b)
  const dominates: Dominates = Math.abs(baseExponent - c) < EPS ? 'equal' : baseExponent > c ? 'base' : 'top'
  let answer: string
  if (dominates === 'top') answer = c === 0 ? '\\Theta(1)' : `\\Theta(n^{${fmtExp(c)}})`
  else if (dominates === 'base') answer = `\\Theta(n^{${fmtExp(baseExponent)}})`
  else answer = c === 0 ? '\\Theta(\\log n)' : `\\Theta(n^{${fmtExp(c)}} \\log n)`
  const total = levels.reduce((sum, l) => sum + l.levelWork, 0)
  return { n, levels, baseExponent, dominates, answer, total }
}
