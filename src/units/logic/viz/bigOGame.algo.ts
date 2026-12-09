// The prover/adversary game for "f(n) is in O(g(n))", i.e.  ∃c>0 ∃n0 ∀n≥n0: f(n) ≤ c·g(n).
// All values are kept as log2 so that 2^n at n = 2^1000 does not overflow.

export type GrowthFunction = {
  id: string
  tex: string
  /** Growth class: f ∈ O(g) exactly when f.growthClass ≤ g.growthClass. */
  growthClass: number
  /** log2 of the value at n, given n and log2 n. */
  log2At: (n: number, log2n: number) => number
}

export const growthFunctions: GrowthFunction[] = [
  { id: '1', tex: '1', growthClass: 0, log2At: () => 0 },
  { id: 'logn', tex: '\\log n', growthClass: 1, log2At: (_n, L) => Math.log2(L) },
  { id: 'n', tex: 'n', growthClass: 2, log2At: (_n, L) => L },
  { id: '100n', tex: '100n', growthClass: 2, log2At: (_n, L) => L + Math.log2(100) },
  { id: 'nlogn', tex: 'n \\log n', growthClass: 3, log2At: (_n, L) => L + Math.log2(L) },
  { id: 'n2/100', tex: 'n^2/100', growthClass: 4, log2At: (_n, L) => 2 * L - Math.log2(100) },
  { id: 'n2', tex: 'n^2', growthClass: 4, log2At: (_n, L) => 2 * L },
  { id: '3n2+5n', tex: '3n^2+5n', growthClass: 4, log2At: (n, L) => 2 * L + Math.log2(3 + 5 / n) },
  { id: 'n3', tex: 'n^3', growthClass: 5, log2At: (_n, L) => 3 * L },
  { id: '2^n', tex: '2^n', growthClass: 6, log2At: (n) => n },
]

export function findGrowthFunction(id: string): GrowthFunction {
  const found = growthFunctions.find((fn) => fn.id === id)
  if (!found) throw new Error(`Unknown function id "${id}"`)
  return found
}

/** log2 values near 2^30 lose about 1e-7 to rounding, so differences below this count as equal. */
const LOG2_TOLERANCE = 1e-5

/** One value of n, stored as n and log2 n so huge n (2^1000) stays exact enough. */
export type Point = { n: number; log2n: number }

/**
 * The n values the adversary tries: n0 .. n0+63, every power of two 2^k above that up to 2^1020,
 * then 2^k for k = 2^11, 2^12, ..., 2^30 (there n itself is too big for a double, so only log2 n is used).
 * A demo, not a proof: the real argument is algebra. But for the functions above,
 * if a counterexample exists for c ≤ 1000 it shows up in this set.
 */
export function adversaryCandidates(n0: number): Point[] {
  const points: Point[] = []
  for (let n = n0; n < n0 + 64; n++) points.push({ n, log2n: Math.log2(n) })
  for (let k = Math.ceil(Math.log2(n0 + 64)); k <= 1020; k++) points.push({ n: 2 ** k, log2n: k })
  for (let k = 2 ** 11; k <= 2 ** 30; k *= 2) points.push({ n: Infinity, log2n: k })
  return points
}

/** log2 of f(n) / (c·g(n)). Positive means f(n) > c·g(n), so the adversary wins at this n. */
export function log2Excess(f: GrowthFunction, g: GrowthFunction, c: number, p: Point): number {
  const lf = f.log2At(p.n, p.log2n)
  const lg = g.log2At(p.n, p.log2n) + Math.log2(c)
  if (lf === lg) return 0 // also covers 2^n vs 2^n at n = Infinity
  if (lf === -Infinity) return -Infinity // f(n) = 0 never breaks the bound
  if (lg === -Infinity) return Infinity // c·g(n) = 0 while f(n) > 0
  return lf - lg
}

export type GameResult = {
  /** The n the adversary plays: the first counterexample, or else the n where f/(c·g) is largest. */
  adversaryN: Point
  log2F: number
  log2Bound: number
  proverWins: boolean
  /** Whether f ∈ O(g) is actually true, from the growth classes. */
  statementTrue: boolean
}

export function playBigOGame(f: GrowthFunction, g: GrowthFunction, c: number, n0: number): GameResult {
  if (!(c > 0)) throw new Error('The prover must pick c > 0')
  if (!Number.isInteger(n0) || n0 < 1) throw new Error('The prover must pick an integer n0 ≥ 1')
  let best: Point | null = null
  let bestExcess = -Infinity
  for (const p of adversaryCandidates(n0)) {
    const excess = log2Excess(f, g, c, p)
    if (excess > LOG2_TOLERANCE) {
      best = p
      bestExcess = excess
      break
    }
    if (best === null || excess > bestExcess) {
      best = p
      bestExcess = excess
    }
  }
  if (best === null) throw new Error('No candidates')
  return {
    adversaryN: best,
    log2F: f.log2At(best.n, best.log2n),
    log2Bound: g.log2At(best.n, best.log2n) + Math.log2(c),
    proverWins: !(bestExcess > LOG2_TOLERANCE),
    statementTrue: f.growthClass <= g.growthClass,
  }
}

/** A winning (c, n0) for the prover when f ∈ O(g), or null when there is none. */
export function winningProverMove(f: GrowthFunction, g: GrowthFunction): { c: number; n0: number } | null {
  if (f.growthClass > g.growthClass) return null
  const n0 = 2 // log n is 0 at n = 1, so start at 2
  let maxExcess = -Infinity
  for (const p of adversaryCandidates(n0)) maxExcess = Math.max(maxExcess, log2Excess(f, g, 1, p))
  const c = Math.max(1, Math.ceil(2 ** maxExcess * (1 - LOG2_TOLERANCE)))
  return { c, n0 }
}

/** Formats a value given as log2, e.g. 10 → "1024", 2000 → "≈ 2^{2000}". */
export function formatLog2(v: number): string {
  if (v === -Infinity) return '0'
  if (v === Infinity) return '2^{n} \\text{ (astronomical)}'
  if (v < 40) {
    const x = 2 ** v
    return Number.isInteger(x) ? String(x) : String(Math.round(x * 100) / 100)
  }
  return `\\approx 2^{${Math.round(v)}}`
}

export function formatN(p: Point): string {
  return p.n < 1e9 ? String(p.n) : `2^{${p.log2n}}`
}
