// Generic graph search (BFS, DFS, Dijkstra) on a small directed graph, recorded step by step.
// Neighbours are listed "left to right", the order Jeff's practice test says to follow edges in.

export type GraphNode = { id: string; x: number; y: number }
export type GraphEdge = { from: string; to: string; w: number }
export type Graph = { name: string; nodes: GraphNode[]; edges: GraphEdge[]; s: string; weighted: boolean }
export type SearchAlgo = 'bfs' | 'dfs' | 'dijkstra'
export type Status = 'notFound' | 'found' | 'handled'
/** How DFS classifies the edge it just followed. */
export type EdgeKind = 'tree' | 'back' | 'toHandled' | 'improve' | 'noImprove' | 'alreadyFound'

export type SearchSnap = {
  status: Record<string, Status>
  d: Record<string, number>
  /** Every value d(v) has held, oldest first. */
  dHistory: Record<string, number[]>
  pi: Record<string, string | null>
  /** Found-not-handled nodes in the order the data structure holds them (queue front first, stack bottom first, priority queue smallest first). */
  bag: string[]
  /** DFS only: how many of each stacked node's edges have been handled. */
  edgesDone: Record<string, number>
  current: string | null
  edge: { from: string; to: string; kind: EdgeKind } | null
  foundOrder: string[]
  handledOrder: string[]
  caption: string
}

const INF = Number.POSITIVE_INFINITY

export function neighbours(g: Graph, u: string): GraphEdge[] {
  return g.edges.filter((e) => e.from === u)
}

export function runSearch(g: Graph, algo: SearchAlgo): SearchSnap[] {
  const ids = g.nodes.map((n) => n.id)
  if (!ids.includes(g.s)) throw new Error(`source ${g.s} is not a node`)
  for (const e of g.edges) {
    if (!ids.includes(e.from) || !ids.includes(e.to)) throw new Error(`edge ${e.from}->${e.to} uses an unknown node`)
    if (algo === 'dijkstra' && e.w <= 0) throw new Error(`Dijkstra needs positive weights, edge ${e.from}->${e.to} has ${e.w}`)
  }

  const status: Record<string, Status> = Object.fromEntries(ids.map((v) => [v, 'notFound']))
  const d: Record<string, number> = Object.fromEntries(ids.map((v) => [v, INF]))
  const dHistory: Record<string, number[]> = Object.fromEntries(ids.map((v) => [v, []]))
  const pi: Record<string, string | null> = Object.fromEntries(ids.map((v) => [v, null]))
  const edgesDone: Record<string, number> = {}
  const foundOrder: string[] = []
  const handledOrder: string[] = []
  let bag: string[] = []
  const snaps: SearchSnap[] = []

  const setD = (v: string, value: number) => {
    d[v] = value
    dHistory[v].push(value)
  }
  const find = (v: string, parent: string | null, dist: number) => {
    status[v] = 'found'
    pi[v] = parent
    setD(v, dist)
    foundOrder.push(v)
  }
  const pqOrder = () => [...bag].sort((a, b) => d[a] - d[b] || foundOrder.indexOf(a) - foundOrder.indexOf(b))
  const snap = (caption: string, current: string | null, edge: SearchSnap['edge']) =>
    snaps.push({
      status: { ...status },
      d: { ...d },
      dHistory: Object.fromEntries(ids.map((v) => [v, [...dHistory[v]]])),
      pi: { ...pi },
      bag: algo === 'dijkstra' ? pqOrder() : [...bag],
      edgesDone: { ...edgesDone },
      current,
      edge,
      foundOrder: [...foundOrder],
      handledOrder: [...handledOrder],
      caption,
    })

  find(g.s, null, 0)
  bag = [g.s]
  if (algo === 'dfs') edgesDone[g.s] = 0
  const dsName = algo === 'bfs' ? 'queue' : algo === 'dfs' ? 'stack' : 'priority queue'
  snap(`Initial: s = ${g.s} is found but not handled, d(${g.s}) = 0, and it sits in the ${dsName}. Every other node is not found. The loop invariants hold trivially.`, null, null)

  if (algo === 'bfs') {
    while (bag.length > 0) {
      const u = bag.shift()!
      snap(`Take ${u} off the front of the queue (found longest ago). Handle it: find all its neighbours.`, u, null)
      for (const e of neighbours(g, u)) {
        if (status[e.to] === 'notFound') {
          find(e.to, u, d[u] + 1)
          bag.push(e.to)
          snap(`Edge ${u}→${e.to}: ${e.to} was not found. Found it: d(${e.to}) = d(${u}) + 1 = ${d[e.to]}, π(${e.to}) = ${u}, add it to the back of the queue. Nodes are still found in order of distance from s.`, u, { from: u, to: e.to, kind: 'tree' })
        } else {
          snap(`Edge ${u}→${e.to}: ${e.to} is already found, so ignore it. Its d is already correct (it was found earlier, by a path at most as short).`, u, { from: u, to: e.to, kind: 'alreadyFound' })
        }
      }
      status[u] = 'handled'
      handledOrder.push(u)
      snap(`${u} is handled: all of its neighbours are found. Loop invariant: every handled node has all its neighbours found.`, u, null)
    }
  } else if (algo === 'dfs') {
    while (bag.length > 0) {
      const u = bag[bag.length - 1]
      const out = neighbours(g, u)
      const k = edgesDone[u]
      if (k < out.length) {
        const v = out[k].to
        edgesDone[u] = k + 1
        if (status[v] === 'notFound') {
          find(v, u, d[u] + 1)
          bag.push(v)
          edgesDone[v] = 0
          snap(`Top of stack is ${u}; follow its edge #${k + 1} to ${v}. ${v} was not found, so push it (tree edge, π(${v}) = ${u}). The stack is still a path from s.`, u, { from: u, to: v, kind: 'tree' })
        } else if (status[v] === 'found') {
          snap(`Top of stack is ${u}; follow its edge #${k + 1} to ${v}. ${v} is on the stack: back edge, so there is a cycle (${v} … ${u} → ${v}).`, u, { from: u, to: v, kind: 'back' })
        } else {
          snap(`Top of stack is ${u}; follow its edge #${k + 1} to ${v}. ${v} is already handled, so ignore it (no cycle from this edge).`, u, { from: u, to: v, kind: 'toHandled' })
        }
      } else {
        bag.pop()
        delete edgesDone[u]
        status[u] = 'handled'
        handledOrder.push(u)
        snap(`${u} has no edges left: it is handled, pop it. Post-order so far: ${handledOrder.join(', ')}.`, u, null)
      }
    }
  } else {
    // Jeff's version starts with every node in the priority queue at d = ∞; we only list the finite ones.
    while (bag.length > 0) {
      const u = pqOrder()[0]
      bag = bag.filter((x) => x !== u)
      snap(`Take ${u} out of the priority queue: smallest d among unhandled nodes, d(${u}) = ${d[u]}. Because it is the smallest, its shortest handled path is its shortest path overall.`, u, null)
      for (const e of neighbours(g, u)) {
        const v = e.to
        const cand = d[u] + e.w
        if (status[v] === 'handled') {
          snap(`Edge ${u}→${v} (weight ${e.w}): ${v} is already handled, its d(${v}) = ${d[v]} is final.`, u, { from: u, to: v, kind: 'toHandled' })
        } else if (cand < d[v]) {
          const old = d[v]
          if (status[v] === 'notFound') {
            find(v, u, cand)
            bag.push(v)
          } else {
            pi[v] = u
            setD(v, cand)
          }
          snap(`Edge ${u}→${v} (weight ${e.w}): d(${u}) + ${e.w} = ${cand} < ${old === INF ? '∞' : old}. Update d(${v}) = ${cand}, π(${v}) = ${u}. d(${v}) is again the shortest handled path to ${v}.`, u, { from: u, to: v, kind: 'improve' })
        } else {
          snap(`Edge ${u}→${v} (weight ${e.w}): d(${u}) + ${e.w} = ${cand} ≥ d(${v}) = ${d[v]}. No change.`, u, { from: u, to: v, kind: 'noImprove' })
        }
      }
      status[u] = 'handled'
      handledOrder.push(u)
      snap(`${u} is handled. Loop invariant: for every handled node, d and π give a shortest path from s.`, u, null)
    }
  }

  const unreached = ids.filter((v) => status[v] === 'notFound')
  snap(
    `Exit: all found nodes are handled. Found = reachable from s${unreached.length ? ` (not reachable: ${unreached.join(', ')})` : ''}.` +
      (algo === 'dfs' ? ` Reverse post-order (a topological sort if there were no back edges): ${[...handledOrder].reverse().join(', ')}.` : '') +
      (algo !== 'dfs' ? ` The π edges form a shortest-path tree.` : ''),
    null,
    null,
  )
  return snaps
}

/** Reverse of the order DFS pops nodes: Jeff's linear order (topological sort) for a DAG. */
export function topologicalOrder(snaps: SearchSnap[]): string[] {
  return [...snaps[snaps.length - 1].handledOrder].reverse()
}

/** Practice Q1 graph (unweighted DAG). Edge lists are in left-to-right order. */
export const practiceQ1: Graph = {
  name: 'Practice Q1 graph (unweighted)',
  s: 'a',
  weighted: false,
  nodes: [
    { id: 'a', x: 184, y: 22 },
    { id: 'b', x: 44, y: 84 },
    { id: 'c', x: 152, y: 120 },
    { id: 'd', x: 324, y: 84 },
    { id: 'e', x: 116, y: 166 },
    { id: 'f', x: 252, y: 162 },
    { id: 'g', x: 316, y: 190 },
    { id: 'h', x: 50, y: 226 },
    { id: 'i', x: 184, y: 244 },
  ],
  edges: [
    ['a', 'b'], ['a', 'c'], ['a', 'f'], ['a', 'd'],
    ['b', 'h'], ['b', 'e'], ['b', 'c'],
    ['c', 'd'], ['c', 'f'],
    ['d', 'f'], ['d', 'g'],
    ['e', 'd'],
    ['f', 'i'],
    ['h', 'f'],
    ['i', 'g'],
  ].map(([from, to]) => ({ from, to, w: 1 })),
}

/** Practice Q5 graph (weighted). Letters are ours; the PDF leaves nodes unnamed. */
export const practiceQ5: Graph = {
  name: 'Practice Q5 graph (weighted)',
  s: 's',
  weighted: true,
  nodes: [
    { id: 's', x: 187, y: 20 },
    { id: 'a', x: 40, y: 100 },
    { id: 'b', x: 330, y: 100 },
    { id: 'c', x: 160, y: 128 },
    { id: 'd', x: 112, y: 182 },
    { id: 'e', x: 250, y: 186 },
    { id: 'f', x: 330, y: 196 },
    { id: 'g', x: 56, y: 246 },
    { id: 'h', x: 190, y: 270 },
  ],
  edges: (
    [
      ['s', 'a', 2], ['s', 'c', 8], ['s', 'e', 11], ['s', 'b', 1],
      ['a', 'g', 3], ['a', 'd', 1], ['a', 'c', 4],
      ['b', 'e', 9], ['b', 'f', 17],
      ['c', 'b', 3], ['c', 'e', 2],
      ['d', 'g', 1], ['d', 'c', 2], ['d', 'b', 1],
      ['e', 'h', 1],
      ['g', 'e', 5], ['g', 'h', 5],
      ['h', 'f', 1],
    ] as const
  ).map(([from, to, w]) => ({ from, to, w })),
}

/** Small directed graph with one cycle b -> d -> e -> b (DFS reaches e first through a, c), for DFS cycle finding (2026 Test 2). */
export const cycleGraph: Graph = {
  name: 'Graph with a cycle',
  s: 's',
  weighted: false,
  nodes: [
    { id: 's', x: 40, y: 110 },
    { id: 'a', x: 140, y: 40 },
    { id: 'b', x: 140, y: 180 },
    { id: 'c', x: 250, y: 40 },
    { id: 'd', x: 250, y: 180 },
    { id: 'e', x: 340, y: 110 },
  ],
  edges: [
    ['s', 'a'], ['s', 'b'],
    ['a', 'c'], ['c', 'e'],
    ['b', 'd'], ['d', 'e'], ['e', 'b'],
  ].map(([from, to]) => ({ from, to, w: 1 })),
}
