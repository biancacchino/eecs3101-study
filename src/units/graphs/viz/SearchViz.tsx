import { useMemo, useState } from 'react'
import { Grid, Stepper, type Frame } from '../../../components/Stepper'
import { GraphSvg, Legend, Swatch, type DrawEdge } from './GraphSvg'
import { cycleGraph, practiceQ1, practiceQ5, runSearch, type Graph, type SearchAlgo, type SearchSnap } from './search.algo'

const graphs: Record<string, Graph> = { q1: practiceQ1, q5: practiceQ5, cycle: cycleGraph }
const algoName: Record<SearchAlgo, string> = { bfs: 'BFS (queue)', dfs: 'DFS (stack)', dijkstra: 'Dijkstra (priority queue)' }
const fill = { notFound: 'var(--surface)', found: 'var(--reading)', handled: 'var(--best)' } as const
const fmt = (x: number) => (x === Number.POSITIVE_INFINITY ? '∞' : String(x))

function bagText(snap: SearchSnap, algo: SearchAlgo) {
  if (snap.bag.length === 0) return 'empty'
  if (algo === 'bfs') return `front → ${snap.bag.join(', ')} ← back`
  if (algo === 'dfs') return `bottom → ${snap.bag.map((v) => `⟨${v},${snap.edgesDone[v]}⟩`).join(' ')} ← top`
  return snap.bag.map((v) => `${v}:${fmt(snap.d[v])}`).join(', ')
}

function SearchView({ g, snap, algo }: { g: Graph; snap: SearchSnap; algo: SearchAlgo }) {
  const edges: DrawEdge[] = g.edges.map((e) => {
    const isTree = snap.pi[e.to] === e.from
    const isCurrent = snap.edge?.from === e.from && snap.edge?.to === e.to
    const color = isCurrent ? (snap.edge!.kind === 'back' ? 'var(--wrong)' : 'var(--active-border)') : isTree ? 'var(--accent)' : 'var(--muted)'
    return { from: e.from, to: e.to, label: g.weighted ? String(e.w) : undefined, color, width: isCurrent || isTree ? 3 : 1.2 }
  })
  const nodes = g.nodes.map((n) => ({
    ...n,
    fill: fill[snap.status[n.id]],
    stroke: snap.current === n.id ? 'var(--active-border)' : undefined,
    strokeWidth: snap.current === n.id ? 3.5 : undefined,
    note: snap.status[n.id] === 'notFound' ? undefined : `d=${fmt(snap.d[n.id])}`,
  }))
  const ids = g.nodes.map((n) => n.id)
  const order = algo === 'dijkstra' ? snap.handledOrder : snap.foundOrder
  const cols = algo === 'dijkstra' ? ['#', 'π', 'every d so far'] : ['#', 'd', 'π']
  const cells = ids.map((v) => {
    const num = order.includes(v) ? String(order.indexOf(v) + 1) : ''
    const pi = snap.pi[v] ?? (v === g.s ? '-' : '')
    return algo === 'dijkstra' ? [num, pi, snap.dHistory[v].map(fmt).join(', ')] : [num, snap.status[v] === 'notFound' ? '∞' : fmt(snap.d[v]), pi]
  })
  return (
    <div>
      <Legend>
        <span><Swatch fill={fill.notFound} /> not found</span>
        <span><Swatch fill={fill.found} /> found, not handled</span>
        <span><Swatch fill={fill.handled} /> handled</span>
        <span><b style={{ color: 'var(--accent)' }}>━</b> π tree</span>
        <span><b style={{ color: 'var(--active-border)' }}>━</b> edge being followed</span>
        {algo === 'dfs' && <span><b style={{ color: 'var(--wrong)' }}>━</b> back edge (cycle)</span>}
      </Legend>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-start' }}>
        <GraphSvg nodes={nodes} edges={edges} width={370} height={290} label={`${g.name}, ${algoName[algo]}`} />
        <div style={{ minWidth: 200, fontSize: '0.85rem' }}>
          <p style={{ margin: '0 0 6px' }}>
            <b>{algo === 'bfs' ? 'Queue' : algo === 'dfs' ? 'Stack ⟨node, # edges handled⟩' : 'Priority queue (by d)'}:</b> <code>{bagText(snap, algo)}</code>
          </p>
          <Grid rows={ids} cols={cols} cells={cells} corner="node" state={(r) => (ids[r] === snap.current ? 'active' : snap.status[ids[r]] === 'handled' ? 'best' : snap.status[ids[r]] === 'found' ? 'reading' : 'empty')} />
          <p style={{ margin: '6px 0 0', color: 'var(--muted)' }}># = order {algo === 'dijkstra' ? 'handled' : 'found'}</p>
        </div>
      </div>
    </div>
  )
}

export function SearchViz({ initialGraph = 'q1', initialAlgo = 'bfs' }: { initialGraph?: keyof typeof graphs; initialAlgo?: SearchAlgo }) {
  const [graphKey, setGraphKey] = useState(initialGraph)
  const [algo, setAlgo] = useState<SearchAlgo>(initialAlgo)
  const g = graphs[graphKey]
  const frames: Frame[] = useMemo(() => runSearch(g, algo).map((snap) => ({ caption: snap.caption, view: <SearchView g={g} snap={snap} algo={algo} /> })), [g, algo])
  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, fontSize: '0.9rem' }}>
        <label>
          Graph{' '}
          <select value={graphKey} onChange={(e) => setGraphKey(e.target.value)}>
            {Object.entries(graphs).map(([k, v]) => (
              <option key={k} value={k}>{v.name}</option>
            ))}
          </select>
        </label>
        <label>
          Algorithm{' '}
          <select value={algo} onChange={(e) => setAlgo(e.target.value as SearchAlgo)}>
            {(Object.keys(algoName) as SearchAlgo[]).map((k) => (
              <option key={k} value={k}>{algoName[k]}</option>
            ))}
          </select>
        </label>
      </div>
      <Stepper key={`${graphKey}-${algo}`} title={`${algoName[algo]} from ${g.s}`} frames={frames} />
    </div>
  )
}
