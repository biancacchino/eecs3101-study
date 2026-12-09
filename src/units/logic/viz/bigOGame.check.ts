import assert from 'node:assert/strict'
import { findGrowthFunction as fn, playBigOGame, winningProverMove, growthFunctions } from './bigOGame.algo.ts'

// 3n^2+5n ≤ 6n^2 for n ≥ 2 (ratio is 3 + 5/n, largest at n = 2: 5.5)
assert.deepEqual(winningProverMove(fn('3n2+5n'), fn('n2')), { c: 6, n0: 2 })
assert.equal(playBigOGame(fn('3n2+5n'), fn('n2'), 6, 2).proverWins, true)
// c = 3 is too small: 3n^2+5n > 3n^2 for every n, so the adversary wins right at n0
const lose = playBigOGame(fn('3n2+5n'), fn('n2'), 3, 1)
assert.equal(lose.proverWins, false)
assert.equal(lose.adversaryN.n, 1)
// n^2 is not O(n): with c = 10, n0 = 1, the first n with n^2 > 10n is 11
const r = playBigOGame(fn('n2'), fn('n'), 10, 1)
assert.equal(r.proverWins, false)
assert.equal(r.statementTrue, false)
assert.equal(r.adversaryN.n, 11)
// n log n is not O(n), even with c = 1000: the adversary needs n = 2^1001
const big = playBigOGame(fn('nlogn'), fn('n'), 1000, 1)
assert.equal(big.proverWins, false)
assert.equal(big.adversaryN.log2n, 1001)
// 100n is O(n) with c = 100
assert.deepEqual(winningProverMove(fn('100n'), fn('n')), { c: 100, n0: 2 })
// 2^n is not O(n^3), even with c = 1000
assert.equal(playBigOGame(fn('2^n'), fn('n3'), 1000, 1).proverWins, false)
assert.equal(winningProverMove(fn('2^n'), fn('n3')), null)
// Every true pair: the suggested move wins. Every false pair: the adversary beats c = 1000 from n0 = 1000.
for (const f of growthFunctions) {
  for (const g of growthFunctions) {
    const move = winningProverMove(f, g)
    if (f.growthClass <= g.growthClass) {
      assert.ok(move, `${f.id} vs ${g.id}`)
      assert.equal(playBigOGame(f, g, move.c, move.n0).proverWins, true, `${f.id} in O(${g.id})`)
    } else {
      assert.equal(playBigOGame(f, g, 1000, 1000).proverWins, false, `${f.id} not in O(${g.id})`)
    }
  }
}
console.log('bigOGame checks passed')
