import assert from 'node:assert/strict'
import { lcsSteps, isSubsequence } from './lcs.algo.ts'

// Jeff's slide example: X = a s b e t c h d a, Y = r t w a b g j c k t f d, LCS "abcd" has length 4.
for (const [x, y, want] of [
  ['asbetchda', 'rtwabgjcktfd', 4],
  ['ABCBDAB', 'BDCABA', 4],
  ['abc', 'def', 0],
  ['', 'abc', 0],
  ['same', 'same', 4],
] as const) {
  const r = lcsSteps(x, y)
  assert.equal(r.length, want, `${x} vs ${y}`)
  assert.equal(r.lcs.length, want, 'trace back gives a string of the same length')
  assert.ok(isSubsequence(r.lcs, x) && isSubsequence(r.lcs, y), 'trace back gives a common subsequence')
}
// One frame per base step, per cell, per trace step, plus done.
assert.equal(lcsSteps('ab', 'ab').steps.filter((s) => s.kind === 'cell').length, 4)
console.log('lcs ok')
