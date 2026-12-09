import assert from 'node:assert/strict'
import { optimalChange, parseCoins, runMakingChange } from './makingChange.algo.ts'

// Jeff's slide: 92 cents with 25, 10, 5, 1 takes 7 coins, and the loop invariant always holds.
const us = runMakingChange([25, 10, 5, 1], 92)
assert.deepEqual(us[us.length - 1]!.committed, [25, 25, 25, 10, 5, 1, 1])
assert.equal(us[us.length - 1]!.opt, 7)
assert.ok(us.every((s) => s.fairy !== null))

// 4, 3, 1 making 6: greedy commits to 4 and burns the last optimal solution (3 + 3).
const bad = runMakingChange([4, 3, 1], 6)
assert.deepEqual(bad[bad.length - 1]!.committed, [4, 1, 1])
assert.equal(bad[0].opt, 2)
const firstBroken = bad.findIndex((s) => s.fairy === null)
assert.equal(bad[firstBroken].kind, 'commit')
assert.deepEqual(bad[firstBroken].committed, [4])

// Practice Q2: 25, 10, 1 making 30: greedy 25+1+1+1+1+1 (6 coins), optimal 10+10+10.
const noNickel = runMakingChange([25, 10, 1], 30)
assert.equal(noNickel[noNickel.length - 1]!.committed.length, 6)
assert.deepEqual(optimalChange([25, 10, 1], 30), [10, 10, 10])

// No 1-cent coin: greedy can get stuck where a solution exists (6 with 4 and 3).
const stuck = runMakingChange([4, 3], 6)
assert.equal(stuck[stuck.length - 1]!.remaining, 2)
assert.deepEqual(optimalChange([4, 3], 6), [3, 3])
assert.equal(optimalChange([4], 6), null)

// US coins: greedy is optimal for every amount up to 300.
for (let a = 1; a <= 300; a++) assert.equal(runMakingChange([25, 10, 5, 1], a).filter((s) => s.kind === "exit")[0].committed.length, optimalChange([25, 10, 5, 1], a)!.length)

assert.deepEqual(parseCoins('1, 25,10 5'), [25, 10, 5, 1])
assert.throws(() => parseCoins('0, 5'))
console.log('makingChange: all checks passed')
