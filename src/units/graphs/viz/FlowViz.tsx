import { useMemo, useState } from 'react'
import { Stepper, type Frame } from '../../../components/Stepper'
import { GraphSvg, Legend, Swatch, type DrawEdge } from './GraphSvg'
import { diamond, practiceQ7, runFordFulkerson, test2014, type FlowSnap, type Network, type PathRule } from './flow.algo'

const presets: Record<string, { net: Network; rule: PathRule }> = {
  q7: { net: practiceQ7, rule: 'shortest' },
  t14: { net: test2014, rule: 'shortest' },
  q8: { net: diamond(3), rule: 'worst' },
}

function size(net: Network) {
  return { w: Math.max(...net.nodes.map((n) => n.x)) + 30, h: Math.max(...net.nodes.map((n) => n.y)) + 30 }
}

function FlowView({ net, snap, prev }: { net: Network; snap: FlowSnap; prev: FlowSnap | null }) {
  const { w, h } = size(net)
  const U = snap.cutU
  const side = (id: string) => (U ? (U.includes(id) ? 'var(--best)' : 'var(--reading)') : id === net.s || id === net.t ? 'var(--accent-soft)' : undefined)
  const nodes = net.nodes.map((n) => ({ ...n, fill: side(n.id) }))

  const flowEdges: DrawEdge[] = net.edges.map((e, i) => {
    const crossesForward = U && U.includes(e.from) && !U.includes(e.to)
    const crossesBack = U && !U.includes(e.from) && U.includes(e.to)
    const highlight = snap.phase === 'augmented' && !!prev && prev.flows[i] !== snap.flows[i]
    const color = crossesForward ? 'var(--wrong)' : highlight ? 'var(--active-border)' : snap.flows[i] > 0 ? 'currentColor' : 'var(--muted)'
    return { from: e.from, to: e.to, label: `${snap.flows[i]}/${e.cap}`, color, width: crossesForward || highlight ? 3 : snap.flows[i] > 0 ? 1.8 : 1.1, dashed: !!crossesBack }
  })
  const arcEdges: DrawEdge[] = snap.arcs.map((a) => {
    const chosen = snap.phase === 'path' && !!snap.path?.some((p) => p.from === a.from && p.to === a.to)
    return { from: a.from, to: a.to, label: String(a.amount), color: chosen ? 'var(--active-border)' : a.backward > 0 ? 'var(--warn)' : 'var(--muted)', width: chosen ? 3.2 : 1.3, dashed: a.backward > 0 && !chosen }
  })

  return (
    <div>
      <Legend>
        <span><b style={{ color: 'var(--active-border)' }}>━</b> augmenting path</span>
        <span><b style={{ color: 'var(--warn)' }}>┅</b> arc that can undo flow (backward edge)</span>
        {U && <span><Swatch fill="var(--best)" /> U (reachable from s)</span>}
        {U && <span><Swatch fill="var(--reading)" /> V</span>}
        {U && <span><b style={{ color: 'var(--wrong)' }}>━</b> edge across the cut U→V (full)</span>}
      </Legend>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18 }}>
        <div>
          <p style={{ margin: '0 0 4px', fontWeight: 600, fontSize: '0.85rem' }}>
            Flow F (flow/capacity), rate(F) = {snap.value}
            {U && `, cap(U,V) = ${snap.cutCap}`}
          </p>
          <GraphSvg nodes={nodes} edges={flowEdges} width={w} height={h} label="Current flow" />
        </div>
        <div>
          <p style={{ margin: '0 0 4px', fontWeight: 600, fontSize: '0.85rem' }}>
            Augmentation graph{snap.bottleneck !== null ? `, bottleneck w = ${snap.bottleneck}` : ''}
          </p>
          <GraphSvg nodes={nodes} edges={arcEdges} width={w} height={h} label="Augmentation graph" />
        </div>
      </div>
    </div>
  )
}

export function FlowViz() {
  const [key, setKey] = useState('q7')
  const { net, rule } = presets[key]
  const frames: Frame[] = useMemo(() => runFordFulkerson(net, rule).map((snap, i, all) => ({ caption: snap.caption, view: <FlowView net={net} snap={snap} prev={i > 0 ? all[i - 1] : null} /> })), [net, rule])
  return (
    <div>
      <label style={{ fontSize: '0.9rem' }}>
        Network{' '}
        <select value={key} onChange={(e) => setKey(e.target.value)}>
          {Object.entries(presets).map(([k, v]) => (
            <option key={k} value={k}>{v.net.name}</option>
          ))}
        </select>
      </label>
      <Stepper key={key} title={`Network flow, ${rule === 'shortest' ? 'fewest-edges path each time' : 'worst legal path each time'}`} frames={frames} />
    </div>
  )
}
