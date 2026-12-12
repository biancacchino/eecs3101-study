import { useState } from 'react'
import { GraphSvg, Legend } from '../../../units/graphs/viz/GraphSvg'
import { available, push, testPair } from './residualEdge.algo'

const nodes = [
  { id: 'u', x: 30, y: 46 },
  { id: 'v', x: 200, y: 46 },
]

function Units({ undo, fill, pushed, from }: { undo: number; fill: number; pushed: number; from: 'u' | 'v' }) {
  const back = from === 'u' ? '⟨v,u⟩' : '⟨u,v⟩'
  const fwd = from === 'u' ? '⟨u,v⟩' : '⟨v,u⟩'
  const cells = Array.from({ length: undo + fill }, (_, i) => i)
  return (
    <div style={{ overflowX: 'auto' }}>
      <div style={{ display: 'flex', gap: 3, minWidth: 'max-content' }}>
        {cells.map((i) => {
          const isUndo = i < undo
          const on = i < pushed
          const color = isUndo ? 'var(--warn)' : 'var(--accent)'
          return (
            <span
              key={i}
              title={isUndo ? `undo 1 on ${back}` : `fill 1 on ${fwd}`}
              style={{ width: 22, height: 22, borderRadius: 5, border: `1.5px solid ${color}`, background: on ? color : 'transparent', opacity: on ? 0.85 : 1 }}
            />
          )
        })}
      </div>
      <div style={{ fontSize: '0.8rem', marginTop: 4 }}>
        {undo > 0 && (
          <span style={{ color: 'var(--warn)', marginRight: 12 }}>
            ■ first {undo}: undo the flow on {back}
          </span>
        )}
        <span style={{ color: 'var(--accent)' }}>
          ■ {undo > 0 ? `next ${fill}` : `all ${fill}`}: fill {fwd} to capacity
        </span>
      </div>
    </div>
  )
}

export function ResidualEdge() {
  const [from, setFrom] = useState<'u' | 'v'>('u')
  const [amount, setAmount] = useState(0)
  const start = available(testPair)
  const max = from === 'u' ? start.uv : start.vu
  const res = push(testPair, from, Math.min(amount, max))
  const e = res.after
  const now = available(e)
  const to = from === 'u' ? 'v' : 'u'
  const pushed = Math.min(amount, max)
  // The edges and arcs at their current values.
  const flowEdges = [
    { from: 'u', to: 'v', label: `${e.fuv}/${e.cuv}`, color: e.fuv === e.cuv ? 'var(--wrong)' : 'var(--accent)', width: 2 },
    { from: 'v', to: 'u', label: `${e.fvu}/${e.cvu}`, color: e.fvu === e.cvu ? 'var(--wrong)' : 'var(--accent)', width: 2 },
  ]
  const arcs = [
    { from: 'u', to: 'v', label: String(now.uv), dashed: now.uv === 0, color: now.uv === 0 ? 'var(--muted)' : 'var(--right)', width: 2 },
    { from: 'v', to: 'u', label: String(now.vu), dashed: now.vu === 0, color: now.vu === 0 ? 'var(--muted)' : 'var(--right)', width: 2 },
  ]
  let story: string
  if (pushed === 0) story = `Nothing pushed yet. ${max} more can go from ${from} to ${to}.`
  else if (from === 'u')
    story =
      res.fill === 0
        ? `Pushing ${pushed} from u to v cancels ${pushed} of the 7 flowing back on ⟨v,u⟩. Edge ⟨u,v⟩ is untouched.`
        : `The first 7 undo all the flow on ⟨v,u⟩. The next ${res.fill} go on ⟨u,v⟩${e.fuv === e.cuv ? ', which is now at capacity. Nothing more can go from u to v.' : '.'}`
  else story = `⟨u,v⟩ carries 0, so there is nothing to undo. All ${pushed} go on ⟨v,u⟩${e.fvu === e.cvu ? ', which is now at capacity 12.' : '.'}`

  return (
    <figure className="stepper">
      <figcaption className="stepper-head">
        <span>Pushing more flow between u and v</span>
      </figcaption>
      <div className="stepper-view">
        <div role="radiogroup" aria-label="Direction" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
          {(['u', 'v'] as const).map((d) => (
            <button
              key={d}
              role="radio"
              aria-checked={from === d}
              className={from === d ? 'primary' : undefined}
              onClick={() => {
                setFrom(d)
                setAmount(0)
              }}
            >
              Push from {d} to {d === 'u' ? 'v' : 'u'}
            </button>
          ))}
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem', flexWrap: 'wrap' }}>
          Push {pushed} more (0 to {max})
          <input type="range" min={0} max={max} value={pushed} onChange={(ev) => setAmount(Number(ev.target.value))} style={{ flex: '1 1 140px' }} />
        </label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 8 }}>
          <div>
            <Legend>
              <span>Network: flow / capacity</span>
            </Legend>
            <GraphSvg nodes={nodes} edges={flowEdges} width={230} height={92} label={`Edge u to v ${e.fuv} of ${e.cuv}, edge v to u ${e.fvu} of ${e.cvu}`} />
          </div>
          <div>
            <Legend>
              <span>Augmentation graph: how much more each way</span>
            </Legend>
            <GraphSvg nodes={nodes} edges={arcs} width={230} height={92} label={`Can push ${now.uv} more from u to v and ${now.vu} more from v to u`} />
          </div>
        </div>
        <Units undo={from === 'u' ? testPair.fvu : testPair.fuv} fill={from === 'u' ? testPair.cuv - testPair.fuv : testPair.cvu - testPair.fvu} pushed={pushed} from={from} />
      </div>
      <div className="stepper-caption" aria-live="polite">
        {story} Arc u to v = {e.fvu} (undo) + {e.cuv - e.fuv} (room) = {now.uv}. Arc v to u = {e.fuv} (undo) + {e.cvu - e.fvu} (room) = {now.vu}.
      </div>
    </figure>
  )
}
