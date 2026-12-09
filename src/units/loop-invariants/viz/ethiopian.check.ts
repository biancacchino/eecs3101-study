import assert from 'node:assert/strict'
import { ethiopian } from './ethiopian.algo.ts'

const last = <T>(xs: T[]) => xs[xs.length - 1]

// Jeff's table for 13 x 15 (practice Q14).
const rows = ethiopian(13, 15).filter((s) => s.kind !== 'end').map((s) => [s.l, s.r, s.s])
assert.deepEqual(rows, [
  [13, 15, 0],
  [12, 15, 15],
  [6, 30, 15],
  [6, 30, 15], // even: half 1 does nothing
  [3, 60, 15],
  [2, 60, 75],
  [1, 120, 75],
  [0, 120, 195],
  [0, 240, 195], // Jeff's code still halves l = 0 and doubles r before testing the exit; harmless
])
for (const [x, y] of [[1, 1], [13, 15], [64, 3], [1000, 999], [255, 7]]) {
  const states = ethiopian(x, y)
  assert.equal(last(states).s, x * y)
  for (const st of states) assert.equal(st.l * st.r + st.s, x * y, 'LI broken')
  // Iterations = number of bits of x.
  assert.equal(last(states).iteration, Math.floor(Math.log2(x)) + 1)
}
assert.throws(() => ethiopian(0, 5), /positive/)
console.log('ethiopian: all checks pass')
