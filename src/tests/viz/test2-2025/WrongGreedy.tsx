import { useMemo, useState } from 'react'
import { Stepper, type Frame } from '../../../components/Stepper'
import { bruteForceOptimal, parseIntervals, PRESETS, RULES, runGreedy, type GreedyStep, type Interval, type Rule } from './wrongGreedy.algo'

const ROW = 22
const LABEL_W = 70
const KEY_W = 34
const MARK_W = 30
const X0 = LABEL_W + KEY_W + 2 * MARK_W + 8

const fmt = (e: Interval) => `${e.id} [${e.s},${e.f})`

/** shown: how many events of the sorted order greedy has looked at. */
function Timeline({ order, steps, shown, optimal, showOptimal, keyName }: { order: Interval[]; steps: GreedyStep[]; shown: number; optimal: string[]; showOptimal: boolean; keyName: string }) {
  const lo = Math.min(...order.map((e) => e.s))
  const hi = Math.max(...order.map((e) => e.f))
  const unit = Math.max(12, Math.min(28, 320 / (hi - lo)))
  const width = X0 + (hi - lo) * unit + 12
  const height = order.length * ROW + 34
  const x = (v: number) => X0 + (v - lo) * unit
  const picked = shown > 0 ? steps[shown - 1].picked : []

  return (
    <div style={{ overflowX: 'auto' }}>
      <svg width={width} height={height} role="img" aria-label="Events in the order greedy looks at them" style={{ display: 'block', fontFamily: 'var(--mono)', fontSize: 12 }}>
        <text x={0} y={12} fill="var(--muted)">event</text>
        <text x={LABEL_W} y={12} fill="var(--muted)">{keyName}</text>
        <text x={LABEL_W + KEY_W} y={12} fill="var(--muted)">take</text>
        <text x={LABEL_W + KEY_W + MARK_W} y={12} fill="var(--muted)">opt</text>
        {order.map((e, i) => {
          const y = 20 + i * ROW
          const seen = i < shown
          const current = i === shown - 1
          const taken = picked.includes(e.id)
          const inOpt = showOptimal && optimal.includes(e.id)
          const fill = taken ? 'var(--best)' : seen ? 'var(--wrong-soft)' : 'var(--surface-2)'
          const stroke = current ? 'var(--active-border)' : taken ? 'var(--right)' : seen ? 'var(--wrong)' : 'var(--line-strong)'
          return (
            <g key={e.id + i}>
              {current && <rect x={0} y={y - 2} width={width} height={ROW} fill="var(--active)" />}
              <text x={0} y={y + 13} fill="currentColor">{fmt(e)}</text>
              <text x={LABEL_W} y={y + 13} fill="var(--muted)">{steps[i].key}</text>
              <text x={LABEL_W + KEY_W + 6} y={y + 13} fill={taken ? 'var(--right)' : 'var(--wrong)'} fontWeight={700}>
                {seen ? (taken ? '✓' : '✗') : ''}
              </text>
              <text x={LABEL_W + KEY_W + MARK_W + 6} y={y + 13} fill="var(--accent)" fontWeight={700}>
                {inOpt ? '●' : ''}
              </text>
              <rect
                x={x(e.s)}
                y={y + 2}
                width={(e.f - e.s) * unit}
                height={ROW - 7}
                rx={4}
                fill={fill}
                stroke={inOpt ? 'var(--accent)' : stroke}
                strokeWidth={current || inOpt ? 2.2 : 1.2}
                strokeDasharray={seen && !taken ? '4 3' : undefined}
              />
            </g>
          )
        })}
        {Array.from({ length: hi - lo + 1 }, (_, k) => lo + k)
          .filter((v) => (hi - lo > 12 ? v % 2 === 0 : true))
          .map((v) => (
            <text key={v} x={x(v)} y={height - 2} fill="var(--muted)" fontSize={10} textAnchor="middle">
              {v}
            </text>
          ))}
      </svg>
    </div>
  )
}

function buildFrames(events: Interval[], rule: Rule): Frame[] {
  const { order, steps, picked } = runGreedy(events, rule)
  const optimal = bruteForceOptimal(events)
  const r = RULES.find((x) => x.id === rule)!
  const view = (shown: number, showOptimal: boolean) => (
    <Timeline order={order} steps={steps} shown={shown} optimal={optimal} showOptimal={showOptimal} keyName={r.short} />
  )
  const frames: Frame[] = [
    {
      caption: (
        <>
          <b>{r.label}:</b> sort the events by {r.key}
          {rule === 'fewest-conflicts' ? ' (how many other events each one overlaps, counted once at the start)' : ''}, smallest first. Then take each event that does not overlap what we already took.
        </>
      ),
      view: view(0, false),
    },
  ]
  steps.forEach((s, i) => {
    frames.push({
      caption: s.taken ? (
        <>
          <b>Take {fmt(s.event)}</b> ({r.key} {s.key}). It overlaps nothing taken so far. Greedy commits and never undoes it.
        </>
      ) : (
        <>
          <b>Reject {fmt(s.event)}</b> ({r.key} {s.key}). It overlaps {fmt(s.blocker!)}, which greedy already took.
        </>
      ),
      view: view(i + 1, false),
    })
  })
  const won = picked.length === optimal.length
  frames.push({
    caption: won ? (
      <>
        <b>
          Greedy {picked.length}, optimal {optimal.length}.
        </b>{' '}
        Same count. {rule === 'earliest-finish' ? 'Earliest finishing time always matches optimal.' : 'This rule got lucky here. One counterexample is enough to show a rule does not work: try another preset.'}
      </>
    ) : (
      <>
        <b>
          Greedy {picked.length}, optimal {optimal.length}.
        </b>{' '}
        Counterexample: the optimal schedule (●, found by trying every subset) fits {optimal.length - picked.length} more. So {r.label.toLowerCase()} does not work.
      </>
    ),
    view: view(steps.length, true),
  })
  return frames
}

const inputStyle = { font: 'inherit', fontFamily: 'var(--mono)', padding: '6px 14px', border: '1px solid var(--line-strong)', borderRadius: 999, background: 'var(--surface)', color: 'var(--ink)' } as const

export function WrongGreedyViz() {
  const [rule, setRule] = useState<Rule>('shortest')
  const [text, setText] = useState(PRESETS[0].events)
  const result = useMemo(() => {
    try {
      return { frames: buildFrames(parseIntervals(text), rule), error: null }
    } catch (err) {
      return { frames: null, error: (err as Error).message }
    }
  }, [text, rule])

  return (
    <div>
      <p style={{ fontSize: '0.85rem', margin: '0 0 4px', color: 'var(--muted)' }}>Greedy rule</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
        {RULES.map((r) => (
          <button key={r.id} onClick={() => setRule(r.id)} aria-pressed={r.id === rule} className={r.id === rule ? 'primary' : undefined}>
            {r.label}
          </button>
        ))}
      </div>
      <p style={{ fontSize: '0.85rem', margin: '0 0 4px', color: 'var(--muted)' }}>Counterexample</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
        {PRESETS.map((p) => (
          <button key={p.label} onClick={() => setText(p.events)} aria-pressed={p.events === text}>
            {p.label}
          </button>
        ))}
      </div>
      <label style={{ display: 'block', fontSize: '0.9rem' }}>
        Events as start-finish (half-open, so 4-5 and 5-7 do not overlap):
        <input value={text} onChange={(e) => setText(e.target.value)} style={{ ...inputStyle, display: 'block', width: '100%', marginTop: 4, boxSizing: 'border-box' }} />
      </label>
      {result.error && <p style={{ color: 'var(--wrong)' }}>{result.error}</p>}
      {result.frames && <Stepper key={`${rule}|${text}`} title="Room scheduling: which greedy rule?" frames={result.frames} />}
    </div>
  )
}
