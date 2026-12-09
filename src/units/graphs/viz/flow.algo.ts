// Ford-Fulkerson (Jeff's "augmenting path" hill climbing) on a small network, recorded step by step.
// Augmentation graph, Jeff's way: the arc u→v can carry (c<u,v> - F<u,v>) + F<v,u> more.
// Pushing w along u→v first cancels flow on v→u (the backward part), then adds the rest to u→v.

export type FlowNode = { id: string; x: number; y: number }
export type FlowEdge = { from: string; to: string; cap: number; flow: number }
export type Network = { name: string; nodes: FlowNode[]; edges: FlowEdge[]; s: string; t: string }
/** 'shortest' = fewest edges (BFS). 'worst' = smallest bottleneck, the unlucky choice from practice Q8. */
export type PathRule = 'shortest' | 'worst'

export type Arc = { from: string; to: string; amount: number; forward: number; backward: number }

export type FlowSnap = {
  flows: number[]
  value: number
  arcs: Arc[]
  path: Arc[] | null
  bottleneck: number | null
  /** U side of the final cut (nodes reachable from s in the last augmentation graph). */
  cutU: string[] | null
  cutCap: number | null
  phase: 'start' | 'path' | 'augmented' | 'done'
  caption: string
}

export function rate(net: Network, flows: number[]): number {
  let r = 0
  net.edges.forEach((e, i) => {
    if (e.from === net.s) r += flows[i]
    if (e.to === net.s) r -= flows[i]
  })
  return r
}

export function checkFlow(net: Network, flows: number[]): void {
  net.edges.forEach((e, i) => {
    if (flows[i] < 0 || flows[i] > e.cap) throw new Error(`flow ${flows[i]} on ${e.from}→${e.to} breaks capacity ${e.cap}`)
  })
  for (const n of net.nodes) {
    if (n.id === net.s || n.id === net.t) continue
    let inn = 0
    let out = 0
    net.edges.forEach((e, i) => {
      if (e.to === n.id) inn += flows[i]
      if (e.from === n.id) out += flows[i]
    })
    if (inn !== out) throw new Error(`node ${n.id} leaks: in ${inn}, out ${out}`)
  }
}

export function augmentationGraph(net: Network, flows: number[]): Arc[] {
  const arcs: Arc[] = []
  const seen = new Set<string>()
  const idx = (u: string, v: string) => net.edges.findIndex((e) => e.from === u && e.to === v)
  for (const e of net.edges) {
    for (const [u, v] of [
      [e.from, e.to],
      [e.to, e.from],
    ]) {
      const key = `${u}>${v}`
      if (seen.has(key)) continue
      seen.add(key)
      const fwd = idx(u, v)
      const back = idx(v, u)
      const forward = fwd >= 0 ? net.edges[fwd].cap - flows[fwd] : 0
      const backward = back >= 0 ? flows[back] : 0
      if (forward + backward > 0) arcs.push({ from: u, to: v, amount: forward + backward, forward, backward })
    }
  }
  return arcs
}

function reachable(net: Network, arcs: Arc[]): string[] {
  const seen = [net.s]
  for (let i = 0; i < seen.length; i++) {
    for (const a of arcs) if (a.from === seen[i] && !seen.includes(a.to)) seen.push(a.to)
  }
  return seen
}

function shortestPath(net: Network, arcs: Arc[]): Arc[] | null {
  const via = new Map<string, Arc>()
  const queue = [net.s]
  const order = net.nodes.map((n) => n.id)
  while (queue.length) {
    const u = queue.shift()!
    const out = arcs.filter((a) => a.from === u).sort((p, q) => order.indexOf(p.to) - order.indexOf(q.to))
    for (const a of out) {
      if (a.to === net.s || via.has(a.to)) continue
      via.set(a.to, a)
      queue.push(a.to)
    }
  }
  if (!via.has(net.t)) return null
  const path: Arc[] = []
  for (let v = net.t; v !== net.s; v = via.get(v)!.from) path.unshift(via.get(v)!)
  return path
}

function worstPath(net: Network, arcs: Arc[]): Arc[] | null {
  let best: Arc[] | null = null
  const bn = (p: Arc[]) => Math.min(...p.map((a) => a.amount))
  const walk = (u: string, path: Arc[], visited: Set<string>) => {
    if (u === net.t) {
      if (!best || bn(path) < bn(best) || (bn(path) === bn(best) && path.length < best.length)) best = [...path]
      return
    }
    for (const a of arcs) {
      if (a.from !== u || visited.has(a.to)) continue
      visited.add(a.to)
      path.push(a)
      walk(a.to, path, visited)
      path.pop()
      visited.delete(a.to)
    }
  }
  walk(net.s, [], new Set([net.s]))
  return best
}

const names = (p: Arc[]) => [p[0].from, ...p.map((a) => a.to)].join(', ')

export function runFordFulkerson(net: Network, rule: PathRule, maxIterations = 200): FlowSnap[] {
  const flows = net.edges.map((e) => e.flow)
  checkFlow(net, flows)
  const snaps: FlowSnap[] = []
  const push = (s: Omit<FlowSnap, 'flows' | 'value' | 'arcs'>) =>
    snaps.push({ ...s, flows: [...flows], value: rate(net, flows), arcs: augmentationGraph(net, flows) })

  push({ path: null, bottleneck: null, cutU: null, cutCap: null, phase: 'start', caption: `Start with a valid flow of rate ${rate(net, flows)}. Loop invariant: we always have a valid flow (capacities respected, no leaks).` })

  for (let it = 1; it <= maxIterations; it++) {
    const arcs = augmentationGraph(net, flows)
    const path = rule === 'shortest' ? shortestPath(net, arcs) : worstPath(net, arcs)
    if (!path) {
      const U = reachable(net, arcs)
      const cap = net.edges.filter((e) => U.includes(e.from) && !U.includes(e.to)).reduce((x, e) => x + e.cap, 0)
      push({
        path: null,
        bottleneck: null,
        cutU: U,
        cutCap: cap,
        phase: 'done',
        caption: `No path from s to t in the augmentation graph, so stop. U = nodes reachable from s = {${U.join(', ')}}. Edges U→V are full, edges V→U are empty, so cap(U,V) = ${cap} = rate(F) = ${rate(net, flows)}. The flow witnesses max flow ≥ ${cap}; the cut witnesses max flow ≤ ${cap}. Both are optimal.`,
      })
      return snaps
    }
    const w = Math.min(...path.map((a) => a.amount))
    const usesBack = path.filter((a) => a.backward > 0)
    push({
      path,
      bottleneck: w,
      cutU: null,
      cutCap: null,
      phase: 'path',
      caption: `Iteration ${it}: augmenting path ${names(path)} in the augmentation graph. Bottleneck w = ${w}.${usesBack.length ? ` It uses ${usesBack.map((a) => `${a.from}→${a.to}`).join(', ')}, which can undo flow on ${usesBack.map((a) => `${a.to}→${a.from}`).join(', ')} (backward edge).` : ''}`,
    })
    const undone: string[] = []
    for (const a of path) {
      const back = net.edges.findIndex((e) => e.from === a.to && e.to === a.from)
      const fwd = net.edges.findIndex((e) => e.from === a.from && e.to === a.to)
      const cancel = back >= 0 ? Math.min(w, flows[back]) : 0
      if (cancel > 0) {
        flows[back] -= cancel
        undone.push(`${a.to}→${a.from} by ${cancel}`)
      }
      if (w - cancel > 0) flows[fwd] += w - cancel
    }
    checkFlow(net, flows)
    push({
      path,
      bottleneck: w,
      cutU: null,
      cutCap: null,
      phase: 'augmented',
      caption: `Add ${w} along the path${undone.length ? ` (going backwards decreases flow: ${undone.join(', ')})` : ''}. Still a valid flow, now with rate ${rate(net, flows)}. Measure of progress: the rate went up by ${w}.`,
    })
  }
  throw new Error(`no max flow after ${maxIterations} iterations`)
}

/** Practice Q7, starting from the flow given in the question. Middle node m, bottom-left x, bottom-right y (our names). */
export const practiceQ7: Network = {
  name: 'Practice Q7 (from the given flow)',
  s: 's',
  t: 't',
  nodes: [
    { id: 's', x: 30, y: 30 },
    { id: 't', x: 250, y: 30 },
    { id: 'm', x: 140, y: 120 },
    { id: 'x', x: 30, y: 215 },
    { id: 'y', x: 250, y: 215 },
  ],
  edges: [
    { from: 's', to: 't', cap: 7, flow: 7 },
    { from: 's', to: 'm', cap: 4, flow: 4 },
    { from: 's', to: 'x', cap: 9, flow: 2 },
    { from: 'm', to: 't', cap: 2, flow: 2 },
    { from: 'y', to: 't', cap: 10, flow: 4 },
    { from: 'x', to: 'm', cap: 4, flow: 0 },
    { from: 'm', to: 'x', cap: 3, flow: 2 },
    { from: 'm', to: 'y', cap: 3, flow: 0 },
    { from: 'y', to: 'm', cap: 2, flow: 0 },
    { from: 'x', to: 'y', cap: 4, flow: 4 },
    { from: 'y', to: 'x', cap: 2, flow: 0 },
  ],
}

/** Fall 2014 unit test Q5, starting from the given flow. */
export const test2014: Network = {
  name: '2014 test Q5 (from the given flow)',
  s: 's',
  t: 't',
  nodes: [
    { id: 's', x: 22, y: 125 },
    { id: 'a', x: 110, y: 35 },
    { id: 'b', x: 220, y: 35 },
    { id: 'c', x: 110, y: 215 },
    { id: 'd', x: 220, y: 215 },
    { id: 't', x: 300, y: 125 },
  ],
  edges: [
    { from: 's', to: 'a', cap: 6, flow: 6 },
    { from: 's', to: 'c', cap: 10, flow: 6 },
    { from: 'c', to: 's', cap: 2, flow: 0 },
    { from: 'c', to: 'a', cap: 2, flow: 2 },
    { from: 'a', to: 'b', cap: 7, flow: 5 },
    { from: 'a', to: 'd', cap: 3, flow: 3 },
    { from: 'd', to: 'b', cap: 2, flow: 2 },
    { from: 'c', to: 'd', cap: 9, flow: 4 },
    { from: 'b', to: 't', cap: 17, flow: 7 },
    { from: 'd', to: 't', cap: 5, flow: 5 },
  ],
}

/** Practice Q8 diamond: capacity c on the four outer edges, 1 on the cross edge b→a. Starts from zero flow. */
export function diamond(c: number): Network {
  return {
    name: `Practice Q8 diamond, c = ${c} (unlucky paths)`,
    s: 's',
    t: 't',
    nodes: [
      { id: 's', x: 22, y: 120 },
      { id: 'a', x: 150, y: 30 },
      { id: 'b', x: 150, y: 210 },
      { id: 't', x: 278, y: 120 },
    ],
    edges: [
      { from: 's', to: 'a', cap: c, flow: 0 },
      { from: 's', to: 'b', cap: c, flow: 0 },
      { from: 'b', to: 'a', cap: 1, flow: 0 },
      { from: 'a', to: 't', cap: c, flow: 0 },
      { from: 'b', to: 't', cap: c, flow: 0 },
    ],
  }
}
