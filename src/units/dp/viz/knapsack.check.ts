import assert from 'node:assert/strict'
import { knapsackSteps, parseItems } from './knapsack.algo.ts'

// Jeff's slide: V = 8, objects (v=7,p=5), (v=4,p=4), (v=4,p=4). Greedy by price gives 5, optimal is 8.
let r = knapsackSteps(8, parseItems('7:5, 4:4, 4:4'))
assert.equal(r.best, 8)
assert.deepEqual(r.taken, [2, 3])

// Jeff's slide: V = 7, (7,5) vs (4,4). Greedy by density gives 4, optimal is 5.
r = knapsackSteps(7, parseItems('4:4, 7:5'))
assert.equal(r.best, 5)
assert.deepEqual(r.taken, [2])

// Brute force cross-check on a small instance.
const items = parseItems('3:4, 4:5, 2:3, 5:8, 1:1')
for (let V = 0; V <= 12; V++) {
  let brute = 0
  for (let mask = 0; mask < 1 << items.length; mask++) {
    let vol = 0
    let val = 0
    items.forEach((it, i) => {
      if (mask & (1 << i)) {
        vol += it.v
        val += it.p
      }
    })
    if (vol <= V) brute = Math.max(brute, val)
  }
  const res = knapsackSteps(V, items)
  assert.equal(res.best, brute, `V=${V}`)
  assert.equal(res.taken.reduce((s, i) => s + items[i - 1].p, 0), brute, 'traced set has the optimal value')
  assert.ok(res.taken.reduce((s, i) => s + items[i - 1].v, 0) <= V, 'traced set fits')
}
assert.throws(() => parseItems('4-4'))
console.log('knapsack ok')
