// Integer knapsack by Jeff's bird-and-friend DP.
// subI[V', i] = optimally fill a knapsack of volume V' with the first i objects.
// Bird: "Do I take object i?"  no -> friend [V', i-1];  yes -> friend [V' - vi, i-1] plus pi (or -infinity if vi > V').

export type Item = { v: number; p: number }
export type KnapBird = 'no' | 'yes'
export type KnapTry = { k: KnapBird; friend: [number, number] | null; cost: number }
export type KnapStep = {
  kind: 'base' | 'cell' | 'trace' | 'done'
  /** cost[i][V'], null = not filled yet. */
  cost: (number | null)[][]
  advice: (KnapBird | null)[][]
  /** [i, V'] */
  active?: [number, number]
  tries?: KnapTry[]
  kmax?: KnapBird
  path: [number, number][]
  taken: number[]
}

const snapshot = <T>(t: T[][]): T[][] => t.map((row) => row.slice())

export function knapsackSteps(V: number, items: Item[]): { steps: KnapStep[]; best: number; taken: number[] } {
  if (!Number.isInteger(V) || V < 0) throw new Error('V must be a whole number 0 or more')
  for (const it of items) if (!Number.isInteger(it.v) || it.v < 1 || !Number.isFinite(it.p)) throw new Error('each volume must be a whole number 1 or more')
  const n = items.length
  const cost: (number | null)[][] = Array.from({ length: n + 1 }, () => Array<number | null>(V + 1).fill(null))
  const advice: (KnapBird | null)[][] = Array.from({ length: n + 1 }, () => Array<KnapBird | null>(V + 1).fill(null))
  const steps: KnapStep[] = []

  // Base cases: zero objects, so the empty knapsack with value 0.
  for (let w = 0; w <= V; w++) cost[0][w] = 0
  steps.push({ kind: 'base', cost: snapshot(cost), advice: snapshot(advice), path: [], taken: [] })

  for (let i = 1; i <= n; i++) {
    const { v, p } = items[i - 1]
    for (let w = 0; w <= V; w++) {
      const no = cost[i - 1][w]
      if (no === null) throw new Error('friend read before filled')
      const tries: KnapTry[] = [{ k: 'no', friend: [i - 1, w], cost: no }]
      if (w - v >= 0) {
        const f = cost[i - 1][w - v]
        if (f === null) throw new Error('friend read before filled')
        tries.push({ k: 'yes', friend: [i - 1, w - v], cost: f + p })
      } else tries.push({ k: 'yes', friend: null, cost: -Infinity })
      const best = tries[1].cost > tries[0].cost ? tries[1] : tries[0]
      cost[i][w] = best.cost
      advice[i][w] = best.k
      steps.push({ kind: 'cell', cost: snapshot(cost), advice: snapshot(advice), active: [i, w], tries, kmax: best.k, path: [], taken: [] })
    }
  }

  // KnapsackWithAdvice: walk back from [V, n].
  const path: [number, number][] = []
  const taken: number[] = []
  let w = V
  for (let i = n; i >= 1; i--) {
    path.push([i, w])
    if (advice[i][w] === 'yes') {
      taken.unshift(i)
      w -= items[i - 1].v
    }
    steps.push({ kind: 'trace', cost: snapshot(cost), advice: snapshot(advice), active: [i - 1, w], path: path.slice(), taken: taken.slice() })
  }
  path.push([0, w])
  const best = cost[n][V] ?? 0
  steps.push({ kind: 'done', cost: snapshot(cost), advice: snapshot(advice), path: path.slice(), taken: taken.slice() })
  return { steps, best, taken }
}

/** "4:4, 7:5" -> items. Throws with a readable message on bad input. */
export function parseItems(text: string): Item[] {
  const parts = text.split(',').map((s) => s.trim()).filter(Boolean)
  return parts.map((s) => {
    const m = /^(\d+)\s*:\s*(\d+)$/.exec(s)
    if (!m) throw new Error(`"${s}" should look like volume:price, for example 4:4`)
    return { v: Number(m[1]), p: Number(m[2]) }
  })
}
