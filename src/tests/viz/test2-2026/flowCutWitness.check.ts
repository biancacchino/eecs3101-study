import assert from 'node:assert/strict'
import { judgeClaim } from './flowCutWitness.algo.ts'

// Jeff's four answers: all "No", with these witnesses.
assert.deepEqual([judgeClaim('maxFlow', 22).possible, judgeClaim('maxFlow', 22).witness], [false, 'F_alg'])
assert.deepEqual([judgeClaim('maxFlow', 24).possible, judgeClaim('maxFlow', 24).witness], [false, 'C_alg'])
assert.deepEqual([judgeClaim('minCut', 22).possible, judgeClaim('minCut', 22).witness], [false, 'F_alg'])
assert.deepEqual([judgeClaim('minCut', 24).possible, judgeClaim('minCut', 24).witness], [false, 'C_alg'])
assert.match(judgeClaim('maxFlow', 22).reason, /a flow of 23 is obtainable/)
assert.match(judgeClaim('maxFlow', 24).reason, /no flow could ever exceed its capacity of 23/)
assert.match(judgeClaim('minCut', 22).reason, /no cut could ever be lower than 23/)
assert.match(judgeClaim('minCut', 24).reason, /a cut of 23 is obtainable/)

// Only 23 is possible, for both.
for (let x = 0; x <= 50; x++) for (const k of ['maxFlow', 'minCut'] as const) assert.equal(judgeClaim(k, x).possible, x === 23)
assert.throws(() => judgeClaim('maxFlow', NaN))
console.log('flowCutWitness ok')
