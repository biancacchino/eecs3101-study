// Jeff's forall-exists game for "C) for all valid S_{t-1}, there exists a valid S_t that is at least as good and contains a quarter".
// The adversary hands any valid S_{t-1} (coins adding up to at least 25 cents). The prover massages it into S_t by cases,
// branching first on quarters, then dimes, then nickels. Each case swaps some coins worth 25 cents for one quarter
// (or, for 3 dimes, for a quarter and a nickel).

export type Coins = { q: number; d: number; n: number; p: number }
export const coinValue: Coins = { q: 25, d: 10, n: 5, p: 1 }
export const amountOf = (c: Coins) => 25 * c.q + 10 * c.d + 5 * c.n + c.p
export const countOf = (c: Coins) => c.q + c.d + c.n + c.p

export type CaseTest = { question: string; answer: string }
export type Massage = {
  before: Coins
  after: Coins
  /** The branches of the case tree the prover walked, top first. */
  path: CaseTest[]
  /** Coins taken out and put in, or null if S_{t-1} already has a quarter. */
  swap: { out: Coins; in: Coins; rule: string } | null
}

const none: Coins = { q: 0, d: 0, n: 0, p: 0 }

export function validate(c: Coins) {
  for (const k of ['q', 'd', 'n', 'p'] as const) if (!Number.isInteger(c[k]) || c[k] < 0) throw new Error('Each coin count must be a whole number, 0 or more.')
  if (amountOf(c) < 25) throw new Error('Not a valid instance: the amount must be at least a quarter (25¢).')
}

const plural = (k: number, one: string, many: string) => `${k} ${k === 1 ? one : many}`
export function describe(c: Coins) {
  const parts = [c.q && plural(c.q, 'quarter', 'quarters'), c.d && plural(c.d, 'dime', 'dimes'), c.n && plural(c.n, 'nickel', 'nickels'), c.p && plural(c.p, 'penny', 'pennies')].filter(Boolean)
  return parts.length ? parts.join(' + ') : 'nothing'
}

export function massage(before: Coins): Massage {
  validate(before)
  const path: CaseTest[] = []
  const done = (out: Coins, put: Coins): Massage => {
    const after = { q: before.q - out.q + put.q, d: before.d - out.d + put.d, n: before.n - out.n + put.n, p: before.p - out.p + put.p }
    return { before, after, path, swap: { out, in: put, rule: `${describe(out)} → ${describe(put)}` } }
  }

  if (before.q >= 1) {
    path.push({ question: 'Does it contain a quarter?', answer: 'Yes: we are done, $S_t = S_{t-1}$.' })
    return { before, after: before, path, swap: null }
  }
  path.push({ question: 'Does it contain a quarter?', answer: 'No.' })

  if (before.d >= 3) {
    path.push({ question: 'How many dimes?', answer: `${before.d}: at least 3.` })
    return done({ ...none, d: 3 }, { ...none, q: 1, n: 1 })
  }
  path.push({ question: 'How many dimes?', answer: `only ${before.d}.` })

  // With d dimes and no quarter, the nickels and pennies make up at least 25 - 10d cents.
  // Use as many nickels as fit in that, and make the rest from pennies.
  const needFromNP = 25 - 10 * before.d
  const nickels = Math.min(before.n, Math.floor(needFromNP / 5))
  const pennies = needFromNP - 5 * nickels
  path.push({
    question: `How many nickels (we need ${needFromNP}¢ more besides the dimes)?`,
    answer: before.n >= needFromNP / 5 ? `${before.n}: at least ${nickels}, use ${nickels} of them.` : `only ${before.n}.`,
  })
  if (pennies > 0) {
    if (before.p < pennies) throw new Error(`impossible: a valid solution with ${before.d} dimes and ${before.n} nickels must have ${pennies} pennies`)
    path.push({ question: 'Pennies?', answer: `then it must contain at least ${pennies} pennies (the total is at least 25¢).` })
  }
  return done({ ...none, d: before.d, n: nickels, p: pennies }, { ...none, q: 1 })
}

/** The adversary: a random valid solution. Usually with no quarter, since that is the interesting case. */
export function randomSolution(rand: () => number = Math.random): Coins {
  const amount = 25 + Math.floor(rand() * 76)
  const q = rand() < 0.15 ? 1 : 0
  let left = amount - 25 * q
  const d = Math.floor(rand() * (Math.floor(left / 10) + 1))
  left -= 10 * d
  const n = Math.floor(rand() * (Math.floor(left / 5) + 1))
  left -= 5 * n
  return { q, d, n, p: left }
}
