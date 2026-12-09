// Greedy making change, checked against the loop invariant
// "there is an optimal solution S_t that extends the choices A_t made so far".

export type ChangeStep = {
  kind: 'init' | 'commit' | 'reject' | 'exit'
  coin: number | null
  /** Coins committed to so far (A_t). */
  committed: number[]
  remaining: number
  /** A fewest-coins solution extending A_t, or null if every one has been burned. */
  fairy: number[] | null
  /** Fewest coins of any valid solution that extends A_t (potentialVal). Infinity if none. */
  potential: number
  /** Fewest coins for the whole amount. */
  opt: number
}

/** Fewest coins summing to exactly `amount` (one optimal multiset), or null if impossible. */
export function optimalChange(coins: number[], amount: number): number[] | null {
  const best = new Array<number>(amount + 1).fill(Infinity)
  const pick = new Array<number>(amount + 1).fill(0)
  best[0] = 0
  for (let a = 1; a <= amount; a++)
    for (const c of coins)
      if (c <= a && best[a - c] + 1 < best[a]) {
        best[a] = best[a - c] + 1
        pick[a] = c
      }
  if (best[amount] === Infinity) return null
  const out: number[] = []
  for (let a = amount; a > 0; a -= pick[a]) out.push(pick[a])
  return out.sort((x, y) => y - x)
}

export function parseCoins(text: string): number[] {
  const coins = text.split(/[,\s]+/).filter(Boolean).map(Number)
  if (coins.length === 0 || coins.some((c) => !Number.isInteger(c) || c < 1 || c > 500))
    throw new Error('Coins must be whole numbers from 1 to 500, separated by commas.')
  return [...new Set(coins)].sort((a, b) => b - a)
}

export function runMakingChange(coinsIn: number[], amount: number): ChangeStep[] {
  if (!Number.isInteger(amount) || amount < 1 || amount > 999) throw new Error('Amount must be a whole number from 1 to 999.')
  const coins = [...new Set(coinsIn)].sort((a, b) => b - a)
  const optSol = optimalChange(coins, amount)
  const opt = optSol ? optSol.length : Infinity
  const committed: number[] = []
  let remaining = amount
  const snapshot = (kind: ChangeStep['kind'], coin: number | null): ChangeStep => {
    const rest = optimalChange(coins, remaining)
    const potential = rest ? committed.length + rest.length : Infinity
    const fairy = rest && potential === opt ? [...committed, ...rest] : null
    return { kind, coin, committed: [...committed], remaining, fairy, potential, opt }
  }
  const steps = [snapshot('init', null)]
  for (const c of coins) {
    if (remaining === 0) break
    while (c <= remaining) {
      committed.push(c)
      remaining -= c
      steps.push(snapshot('commit', c))
    }
    if (remaining > 0) steps.push(snapshot('reject', c))
  }
  steps.push(snapshot('exit', null))
  return steps
}
