// Printing neatly by Jeff's bird-and-friend DP (also a leveled-graph shortest path).
// subI[i] = best way to print the first i words. Node i in the graph.
// Bird: "How many words k go on the last line?"  Friend: subI[i-k].
// Edge (i-k -> i) has weight (blanks at the end of that line)^3. Lines that do not fit are not edges.

export type NeatTry = { k: number; from: number; line: string; blanks: number; weight: number; cost: number }
export type NeatStep = {
  kind: 'base' | 'node' | 'trace' | 'done'
  cost: (number | null)[]
  advice: (number | null)[]
  active?: number
  tries?: NeatTry[]
  /** First k that does not fit, so the bird would never say it. */
  tooMany?: number
  kmin?: number
  /** Edges (from -> to) on the traced optimal path so far. */
  pathEdges: [number, number][]
  lines: string[]
}

export function neatlySteps(words: string[], width: number): { steps: NeatStep[]; best: number; lines: string[] } {
  if (!Number.isInteger(width) || width < 1) throw new Error('line width must be a whole number 1 or more')
  for (const w of words) if (w.length > width) throw new Error(`"${w}" is longer than the line width, so no solution exists`)
  const n = words.length
  const cost: (number | null)[] = Array<number | null>(n + 1).fill(null)
  const advice: (number | null)[] = Array<number | null>(n + 1).fill(null)
  const steps: NeatStep[] = []

  cost[0] = 0 // Base case: zero words, zero lines, cost 0.
  steps.push({ kind: 'base', cost: cost.slice(), advice: advice.slice(), active: 0, pathEdges: [], lines: [] })

  for (let i = 1; i <= n; i++) {
    const tries: NeatTry[] = []
    let tooMany: number | undefined
    for (let k = 1; k <= i; k++) {
      const lineWords = words.slice(i - k, i)
      const line = lineWords.join(' ')
      if (line.length > width) {
        tooMany = k
        break
      }
      const friend = cost[i - k]
      if (friend === null) throw new Error('friend read before filled')
      const blanks = width - line.length
      const weight = blanks ** 3
      tries.push({ k, from: i - k, line, blanks, weight, cost: friend + weight })
    }
    let best = tries[0]
    for (const t of tries) if (t.cost < best.cost) best = t
    cost[i] = best.cost
    advice[i] = best.k
    steps.push({ kind: 'node', cost: cost.slice(), advice: advice.slice(), active: i, tries, tooMany, kmin: best.k, pathEdges: [], lines: [] })
  }

  // PrintingNeatlyWithAdvice: walk back from node n.
  const pathEdges: [number, number][] = []
  const lines: string[] = []
  let i = n
  while (i > 0) {
    const k = advice[i]
    if (k === null) throw new Error('missing advice')
    pathEdges.unshift([i - k, i])
    lines.unshift(words.slice(i - k, i).join(' '))
    i -= k
    steps.push({ kind: 'trace', cost: cost.slice(), advice: advice.slice(), active: i, pathEdges: pathEdges.slice(), lines: lines.slice() })
  }
  const best = cost[n] ?? 0
  steps.push({ kind: 'done', cost: cost.slice(), advice: advice.slice(), pathEdges: pathEdges.slice(), lines: lines.slice() })
  return { steps, best, lines }
}
