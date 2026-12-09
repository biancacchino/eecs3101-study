// LCS by Jeff's bird-and-friend DP. subI[i,j] = longest common subsequence of x1..xi and y1..yj.
// Bird answers (Jeff's version, as few edges as possible):
//   if xi = yj: 'match' (take both chars, friend gets [i-1, j-1], +1)
//   else:       'skipX' (drop xi, friend gets [i-1, j]) or 'skipY' (drop yj, friend gets [i, j-1])

export type LcsBird = 'match' | 'skipX' | 'skipY'
export type LcsTry = { k: LcsBird; friend: [number, number]; friendCost: number; cost: number }
export type LcsStep = {
  kind: 'base' | 'cell' | 'trace' | 'done'
  cost: (number | null)[][]
  advice: (LcsBird | null)[][]
  active?: [number, number]
  tries?: LcsTry[]
  kmax?: LcsBird
  path: [number, number][]
  lcsSoFar: string
}

const snapshot = <T>(t: T[][]): T[][] => t.map((row) => row.slice())

export function lcsSteps(x: string, y: string): { steps: LcsStep[]; length: number; lcs: string } {
  const n = x.length
  const m = y.length
  const cost: (number | null)[][] = Array.from({ length: n + 1 }, () => Array<number | null>(m + 1).fill(null))
  const advice: (LcsBird | null)[][] = Array.from({ length: n + 1 }, () => Array<LcsBird | null>(m + 1).fill(null))
  const steps: LcsStep[] = []

  // Base cases: one of the strings is empty, so the LCS is empty.
  for (let i = 0; i <= n; i++) cost[i][0] = 0
  for (let j = 0; j <= m; j++) cost[0][j] = 0
  steps.push({ kind: 'base', cost: snapshot(cost), advice: snapshot(advice), path: [], lcsSoFar: '' })

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const read = (a: number, b: number) => {
        const v = cost[a][b]
        if (v === null) throw new Error(`friend [${a},${b}] read before it was filled`)
        return v
      }
      const tries: LcsTry[] =
        x[i - 1] === y[j - 1]
          ? [{ k: 'match', friend: [i - 1, j - 1], friendCost: read(i - 1, j - 1), cost: read(i - 1, j - 1) + 1 }]
          : [
              { k: 'skipX', friend: [i - 1, j], friendCost: read(i - 1, j), cost: read(i - 1, j) },
              { k: 'skipY', friend: [i, j - 1], friendCost: read(i, j - 1), cost: read(i, j - 1) },
            ]
      let best = tries[0]
      for (const t of tries) if (t.cost > best.cost) best = t
      cost[i][j] = best.cost
      advice[i][j] = best.k
      steps.push({ kind: 'cell', cost: snapshot(cost), advice: snapshot(advice), active: [i, j], tries, kmax: best.k, path: [], lcsSoFar: '' })
    }
  }

  // AlgWithAdvice: follow the bird's advice back from [n, m].
  const path: [number, number][] = []
  let lcs = ''
  let i = n
  let j = m
  while (i > 0 && j > 0) {
    path.push([i, j])
    const k = advice[i][j]
    if (k === 'match') {
      lcs = x[i - 1] + lcs
      i--
      j--
    } else if (k === 'skipX') i--
    else j--
    steps.push({ kind: 'trace', cost: snapshot(cost), advice: snapshot(advice), active: [i, j], path: path.slice(), lcsSoFar: lcs })
  }
  path.push([i, j])
  const length = cost[n][m] ?? 0
  steps.push({ kind: 'done', cost: snapshot(cost), advice: snapshot(advice), path: path.slice(), lcsSoFar: lcs })
  return { steps, length, lcs }
}

/** Checks that z is a subsequence of s. Used by the checks. */
export function isSubsequence(z: string, s: string): boolean {
  let p = 0
  for (const c of s) if (p < z.length && c === z[p]) p++
  return p === z.length
}
