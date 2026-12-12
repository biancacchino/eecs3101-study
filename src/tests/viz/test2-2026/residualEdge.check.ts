import assert from 'node:assert/strict'
import { available, push, testPair } from './residualEdge.algo.ts'

// Jeff's key: 12 - 7 = 5 more through <v,u>; 7 + 4 = 11 through <u,v>.
assert.deepEqual(available(testPair), { uv: 11, vu: 5 })

// The first 7 undo the flow of 7 through <v,u>; the next 4 put <u,v> at capacity.
const seven = push(testPair, 'u', 7)
assert.deepEqual(seven.after, { fuv: 0, cuv: 4, fvu: 0, cvu: 12 })
assert.equal(seven.undo, 7)
const all = push(testPair, 'u', 11)
assert.deepEqual(all.after, { fuv: 4, cuv: 4, fvu: 0, cvu: 12 })
assert.deepEqual([all.undo, all.fill], [7, 4])
assert.deepEqual(available(all.after), { uv: 0, vu: 16 })

// The other way: 5 more fills <v,u> to 12/12 and nothing is undone (<u,v> carries 0).
const back = push(testPair, 'v', 5)
assert.deepEqual(back.after, { fuv: 0, cuv: 4, fvu: 12, cvu: 12 })
assert.equal(back.undo, 0)

// Every push keeps both edges within 0..capacity.
for (const from of ['u', 'v'] as const)
  for (let k = 0; k <= available(testPair)[from === 'u' ? 'uv' : 'vu']; k++) {
    const { after } = push(testPair, from, k)
    assert.ok(after.fuv >= 0 && after.fuv <= after.cuv && after.fvu >= 0 && after.fvu <= after.cvu)
    // Net flow from u to v changes by exactly k.
    const net = (p: typeof after) => p.fuv - p.fvu
    assert.ok(net(after) - net(testPair) === (from === 'u' ? k : -k))
  }

assert.throws(() => push(testPair, 'u', 12))
assert.throws(() => push(testPair, 'v', 6))
console.log('residualEdge ok')
