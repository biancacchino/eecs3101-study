import assert from 'node:assert/strict'
import { amountOf, countOf, massage, randomSolution, type Coins } from './quarterMassage.algo.ts'

// Jeff's cases from the key.
assert.deepEqual(massage({ q: 0, d: 3, n: 0, p: 0 }).after, { q: 1, d: 0, n: 1, p: 0 }) // 3 dimes -> quarter + nickel
assert.deepEqual(massage({ q: 0, d: 2, n: 1, p: 0 }).after, { q: 1, d: 0, n: 0, p: 0 }) // 2 dimes + nickel -> quarter
assert.deepEqual(massage({ q: 0, d: 2, n: 0, p: 5 }).after, { q: 1, d: 0, n: 0, p: 0 }) // 2 dimes + 5 pennies -> quarter
// The 1-dime and 0-dime cases he left as "...".
assert.deepEqual(massage({ q: 0, d: 1, n: 3, p: 0 }).after, { q: 1, d: 0, n: 0, p: 0 })
assert.deepEqual(massage({ q: 0, d: 1, n: 2, p: 5 }).after, { q: 1, d: 0, n: 0, p: 0 })
assert.deepEqual(massage({ q: 0, d: 1, n: 1, p: 10 }).after, { q: 1, d: 0, n: 0, p: 0 })
assert.deepEqual(massage({ q: 0, d: 1, n: 0, p: 15 }).after, { q: 1, d: 0, n: 0, p: 0 })
assert.deepEqual(massage({ q: 0, d: 0, n: 5, p: 0 }).after, { q: 1, d: 0, n: 0, p: 0 })
assert.deepEqual(massage({ q: 0, d: 0, n: 0, p: 25 }).after, { q: 1, d: 0, n: 0, p: 0 })
assert.deepEqual(massage({ q: 1, d: 0, n: 0, p: 7 }).swap, null) // already has a quarter: done

// Every valid solution for every amount 25..100.
const rules = new Set<string>()
let solutions = 0
for (let amount = 25; amount <= 100; amount++) {
  // The fewest coins for this amount, by brute force.
  let best = Infinity
  const all: Coins[] = []
  for (let q = 0; 25 * q <= amount; q++)
    for (let d = 0; 25 * q + 10 * d <= amount; d++)
      for (let n = 0; 25 * q + 10 * d + 5 * n <= amount; n++) {
        const s = { q, d, n, p: amount - 25 * q - 10 * d - 5 * n }
        all.push(s)
        best = Math.min(best, countOf(s))
      }
  for (const s of all) {
    const m = massage(s)
    solutions++
    assert.ok(m.after.q >= 1, `no quarter after massaging ${JSON.stringify(s)}`)
    assert.equal(amountOf(m.after), amount, 'valid: still adds up to the amount')
    assert.ok(countOf(m.after) <= countOf(s), 'at least as good: the number of coins never goes up')
    assert.ok(Object.values(m.after).every((k) => k >= 0))
    // (C' & C) -> Z: massaging an optimal solution gives an optimal solution with a quarter.
    if (countOf(s) === best) assert.equal(countOf(m.after), best)
    if (m.swap) rules.add(m.swap.rule)
  }
}
assert.ok(solutions > 1000)
// 3 dimes, 2 dimes (+ nickel or 5 pennies), 1 dime (4 ways), 0 dimes (6 ways).
assert.equal(rules.size, 1 + 2 + 4 + 6, [...rules].join('\n'))

assert.throws(() => massage({ q: 0, d: 2, n: 0, p: 4 }))
assert.throws(() => massage({ q: 0, d: -1, n: 9, p: 0 }))
for (let k = 0; k < 500; k++) massage(randomSolution())
console.log(`quarterMassage ok: ${solutions} solutions, ${rules.size} rules`)
