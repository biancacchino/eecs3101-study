import assert from 'node:assert/strict'
import { cycleGraph, practiceQ1, practiceQ5, runSearch, topologicalOrder } from './search.algo.ts'

const last = <T>(xs: T[]) => xs[xs.length - 1]

// Practice Q1 answers (BFS numbers a=1 b=2 c=3 f=4 d=5 h=6 e=7 i=8 g=9).
const bfs = runSearch(practiceQ1, 'bfs')
assert.deepEqual(last(bfs).foundOrder, ['a', 'b', 'c', 'f', 'd', 'h', 'e', 'i', 'g'])
const whenIFound = bfs.find((s) => s.foundOrder.includes('i'))!
assert.deepEqual(whenIFound.bag, ['d', 'h', 'e', 'i'], 'queue when node 8 is found')
assert.deepEqual(last(bfs).d, { a: 0, b: 1, c: 1, d: 1, e: 2, f: 1, g: 2, h: 2, i: 2 })

// DFS numbers a=1 b=2 h=3 f=4 i=5 g=6 e=7 d=8 c=9; stack a,b,e,d when node 8 is found.
const dfs = runSearch(practiceQ1, 'dfs')
assert.deepEqual(last(dfs).foundOrder, ['a', 'b', 'h', 'f', 'i', 'g', 'e', 'd', 'c'])
assert.deepEqual(dfs.find((s) => s.foundOrder.includes('d'))!.bag, ['a', 'b', 'e', 'd'])
assert.ok(!dfs.some((s) => s.edge?.kind === 'back'), 'Q1 graph is a DAG, so no back edges')
// Practice Q4: topological sort.
assert.deepEqual(topologicalOrder(dfs), ['a', 'b', 'c', 'e', 'd', 'h', 'f', 'i', 'g'])
const topo = topologicalOrder(dfs)
for (const e of practiceQ1.edges) assert.ok(topo.indexOf(e.from) < topo.indexOf(e.to), `edge ${e.from}->${e.to} respected`)

// Practice Q6: with unit weights Dijkstra handles nodes in BFS order with the same d.
const dijUnit = runSearch(practiceQ1, 'dijkstra')
assert.deepEqual(last(dijUnit).handledOrder, last(bfs).handledOrder)
assert.deepEqual(last(dijUnit).d, last(bfs).d)
for (const v of Object.keys(last(dijUnit).dHistory)) assert.equal(last(dijUnit).dHistory[v].length, 1, `with unit weights d(${v}) never changes after it is found`)

// Practice Q5 answers: handled order and every d value each node had.
const dij = runSearch(practiceQ5, 'dijkstra')
assert.deepEqual(last(dij).handledOrder, ['s', 'b', 'a', 'd', 'g', 'c', 'e', 'h', 'f'])
assert.deepEqual(last(dij).dHistory, { s: [0], a: [2], b: [1], c: [8, 6, 5], d: [3], e: [11, 10, 9, 7], f: [18, 9], g: [5, 4], h: [9, 8] })
assert.deepEqual(last(dij).pi, { s: null, a: 's', b: 's', c: 'd', d: 'a', e: 'c', f: 'h', g: 'd', h: 'e' })

// Dijkstra refuses negative weights instead of giving a wrong answer.
assert.throws(() => runSearch({ ...practiceQ5, edges: [...practiceQ5.edges, { from: 'h', to: 'a', w: -5 }] }, 'dijkstra'))

// A cycle shows up as a back edge in DFS.
const cyclic = runSearch({ ...practiceQ1, edges: [...practiceQ1.edges, { from: 'i', to: 'b', w: 1 }] }, 'dfs')
assert.ok(cyclic.some((s) => s.edge?.kind === 'back'))


// Cycle graph: DFS goes s, a, c, e, b, d, so the stack is a path s..d when d -> e points back to e on the stack.
const cyc = runSearch(cycleGraph, 'dfs').filter((s) => s.edge?.kind === 'back')
assert.deepEqual(cyc.map((s) => `${s.edge!.from}>${s.edge!.to}`), ['d>e'])
console.log('search checks passed')
