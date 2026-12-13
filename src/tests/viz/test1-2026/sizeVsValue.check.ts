import assert from 'node:assert/strict'
import { exampleDigits, sizeRow } from './sizeVsValue.algo.ts'

// Jeff's key: Mom does n = 10 work to name 4436164436, and it takes T = N iterations.
const r = sizeRow(10)
assert.equal(exampleDigits(10), '4436164436')
assert.equal(r.N, 4436164436)
assert.equal(r.iterations, 4436164436)
assert.equal(r.multiplySteps, 100)
assert.ok(r.years > 140 && r.years < 141, `about 140 years at one move per second, got ${r.years}`)

// n = log10 N (rounded down, plus one), so N is between 10^(n-1) and 10^n: exponential in n.
for (let n = 1; n <= 12; n++) {
  const { N } = sizeRow(n)
  assert.equal(String(N).length, n)
  assert.ok(N >= 10 ** (n - 1) && N < 10 ** n)
}
assert.throws(() => exampleDigits(0), /1 to 15/)
console.log('sizeVsValue: all checks pass')
