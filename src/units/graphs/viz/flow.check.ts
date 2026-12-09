import assert from 'node:assert/strict'
import { diamond, practiceQ7, runFordFulkerson, test2014 } from './flow.algo.ts'

const last = <T>(xs: T[]) => xs[xs.length - 1]
const pathNames = (snap: { path: { from: string; to: string }[] | null }) => [snap.path![0].from, ...snap.path!.map((a) => a.to)].join(',')

// Practice Q7: one augmentation of 3 along s,x,m,y,t (x→m undoes the 2 on m→x), max flow = min cut = 16.
const q7 = runFordFulkerson(practiceQ7, 'shortest')
assert.equal(q7[0].value, 13)
const q7path = q7.find((s) => s.phase === 'path')!
assert.equal(pathNames(q7path), 's,x,m,y,t')
assert.equal(q7path.bottleneck, 3)
const q7after = q7.find((s) => s.phase === 'augmented')!
const flowOn = (u: string, v: string, flows: number[]) => flows[practiceQ7.edges.findIndex((e) => e.from === u && e.to === v)]
assert.equal(flowOn('m', 'x', q7after.flows), 0)
assert.equal(flowOn('x', 'm', q7after.flows), 1)
assert.equal(last(q7).value, 16)
assert.equal(last(q7).cutCap, 16)
assert.deepEqual([...last(q7).cutU!].sort(), ['m', 's', 'x'])

// 2014 test Q5: path s,c,d,a,b,t with w = 2 (d→a is a backward edge), flow 14, cut U = {s,a,c,d}.
const t14 = runFordFulkerson(test2014, 'shortest')
assert.equal(t14[0].value, 12)
assert.equal(pathNames(t14.find((s) => s.phase === 'path')!), 's,c,d,a,b,t')
assert.equal(last(t14).value, 14)
assert.equal(last(t14).cutCap, 14)
assert.deepEqual([...last(t14).cutU!].sort(), ['a', 'c', 'd', 's'])

// Practice Q8: unlucky paths take 2c iterations, alternating the cross edge forwards and backwards.
for (const c of [3, 5]) {
  const run = runFordFulkerson(diamond(c), 'worst')
  const paths = run.filter((s) => s.phase === 'path')
  assert.equal(paths.length, 2 * c)
  assert.ok(paths.every((s) => s.bottleneck === 1))
  assert.equal(pathNames(paths[0]), 's,b,a,t')
  assert.equal(pathNames(paths[1]), 's,a,b,t')
  assert.equal(last(run).value, 2 * c)
}
// Lucky (shortest) paths need only 2 iterations no matter how big c is.
assert.equal(runFordFulkerson(diamond(1000), 'shortest').filter((s) => s.phase === 'path').length, 2)

console.log('flow checks passed')
