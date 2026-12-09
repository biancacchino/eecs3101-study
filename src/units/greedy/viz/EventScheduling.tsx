import { useMemo, useState } from 'react'
import { RichText } from '../../../components/RichText'
import { Stepper, type Frame } from '../../../components/Stepper'
import { parseIntervals, runEventScheduling, type Interval, type SchedStep } from './eventScheduling.algo'

const DEFAULT = '1-4, 3-5, 0-6, 5-7, 3-9, 5-9, 6-10, 8-11, 8-12, 2-14, 12-16'
const ROW = 24
const LABEL_W = 64
const S_COL_W = 34
const X0 = LABEL_W + S_COL_W + 8

type Phase = 'before' | 'after'
type SMark = 'in' | 'added' | 'deleted' | 'conflict' | null

const fmt = (e: Interval) => `${e.id} [${e.s},${e.f})`
const set = (ids: string[]) => (ids.length ? `{${ids.join(', ')}}` : 'none')

function sMark(step: SchedStep, id: string, phase: Phase): SMark {
  if (step.kind !== 'massage') return step.S.includes(id) ? 'in' : null
  if (phase === 'before') {
    if (step.deleted.includes(id)) return 'conflict'
    return step.prevS.includes(id) ? 'in' : null
  }
  if (id === step.added) return 'added'
  if (step.deleted.includes(id)) return 'deleted'
  return step.S.includes(id) ? 'in' : null
}

function SchedView({ order, step, phase }: { order: Interval[]; step: SchedStep; phase: Phase }) {
  const lo = Math.min(...order.map((e) => e.s))
  const hi = Math.max(...order.map((e) => e.f))
  const unit = Math.max(14, Math.min(30, 360 / (hi - lo)))
  const width = X0 + (hi - lo) * unit + 12
  const height = order.length * ROW + 26
  const x = (v: number) => X0 + (v - lo) * unit
  const lastCommitted = order.filter((e) => step.committed.includes(e.id)).pop()

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 14px', fontSize: '0.8rem', marginBottom: 8 }}>
        <span><Swatch fill="var(--best)" stroke="var(--right)" /> committed (in A_t)</span>
        <span><Swatch fill="var(--wrong-soft)" stroke="var(--wrong)" dashed /> rejected</span>
        <span><Swatch fill="var(--surface-2)" stroke="var(--line-strong)" /> not decided yet</span>
        <span><b style={{ color: 'var(--accent)' }}>●</b> in fairy godmother's S</span>
      </div>
      <svg width={width} height={height} role="img" aria-label="Events sorted by finishing time" style={{ display: 'block', fontFamily: 'var(--mono)', fontSize: 12 }}>
        <text x={0} y={12} fill="var(--muted)">event</text>
        <text x={LABEL_W} y={12} fill="var(--muted)">{phase === 'after' || step.kind !== 'massage' ? 'S_t' : 'S_t-1'}</text>
        {lastCommitted && (
          <g>
            <line x1={x(lastCommitted.f)} x2={x(lastCommitted.f)} y1={16} y2={height} stroke="var(--right)" strokeDasharray="3 3" />
          </g>
        )}
        {order.map((e, i) => {
          const y = 20 + i * ROW
          const isCurrent = step.event?.id === e.id
          const status = step.committed.includes(e.id) ? 'c' : step.rejected.includes(e.id) ? 'r' : 'u'
          const fill = status === 'c' ? 'var(--best)' : status === 'r' ? 'var(--wrong-soft)' : 'var(--surface-2)'
          const stroke = isCurrent ? 'var(--active-border)' : status === 'c' ? 'var(--right)' : status === 'r' ? 'var(--wrong)' : 'var(--line-strong)'
          const mark = sMark(step, e.id, phase)
          return (
            <g key={e.id}>
              {isCurrent && <rect x={0} y={y - 2} width={width} height={ROW} fill="var(--active)" />}
              <text x={0} y={y + 14} fill="currentColor">{fmt(e)}</text>
              <SMarkGlyph mark={mark} x={LABEL_W + 10} y={y + 14} />
              <rect
                x={x(e.s)}
                y={y + 3}
                width={(e.f - e.s) * unit}
                height={ROW - 8}
                rx={4}
                fill={fill}
                stroke={stroke}
                strokeWidth={isCurrent ? 2.5 : 1.2}
                strokeDasharray={status === 'r' ? '4 3' : undefined}
              />
            </g>
          )
        })}
        {Array.from({ length: hi - lo + 1 }, (_, k) => lo + k)
          .filter((v) => (hi - lo > 16 ? v % 2 === 0 : true))
          .map((v) => (
            <text key={v} x={x(v)} y={height - 2} fill="var(--muted)" fontSize={10} textAnchor="middle">
              {v}
            </text>
          ))}
      </svg>
    </div>
  )
}

function Swatch({ fill, stroke, dashed = false }: { fill: string; stroke: string; dashed?: boolean }) {
  return (
    <svg width={18} height={10} style={{ verticalAlign: 'middle' }} aria-hidden>
      <rect x={1} y={1} width={16} height={8} rx={2} fill={fill} stroke={stroke} strokeDasharray={dashed ? '3 2' : undefined} />
    </svg>
  )
}

function SMarkGlyph({ mark, x, y }: { mark: SMark; x: number; y: number }) {
  if (mark === null) return null
  const glyph = { in: ['●', 'var(--accent)'], added: ['+●', 'var(--right)'], deleted: ['−', 'var(--wrong)'], conflict: ['●!', 'var(--warn)'] }[mark]
  return (
    <text x={x} y={y} fill={glyph[1]} fontWeight={700}>
      {glyph[0]}
    </text>
  )
}

/** Returns [bold lead, rest]. The rest may contain $math$, rendered by RichText. */
function caption(step: SchedStep, order: Interval[], phase: Phase): [string, string] {
  const t = step.t
  const e = step.event!
  switch (step.kind) {
    case 'init':
      return [
        'Initially:',
        `sort by finishing time. $A_0 = \\emptyset$, so every optimal solution extends it. The fairy godmother holds $S_0$ = ${set(step.S)}, an optimal schedule with ${step.S.length} events. Loop invariant holds.`,
      ]
    case 'forced-reject':
      return [
        `t = ${t}: reject ${fmt(e)}.`,
        `It overlaps committed ${fmt(step.blocker!)}. Forced move: $S_{t-1}$ also has ${step.blocker!.id}, so she cannot have ${e.id} either. $S_t = S_{t-1}$. Loop invariant holds.`,
      ]
    case 'already':
      return [
        `t = ${t}: commit to ${fmt(e)}.`,
        `$S_{t-1}$ already has ${e.id}, so it already extends $A_t$ and $S_t = S_{t-1}$. Loop invariant holds.`,
      ]
    case 'massage':
      return phase === 'before'
        ? [
            `t = ${t}: commit to ${fmt(e)}.`,
            `The fairy godmother's $S_{t-1}$ = ${set(step.prevS)} does not have ${e.id}, so it no longer extends $A_t$. Her event ${step.deleted.join(', ')} (marked !) overlaps ${e.id}.`,
          ]
        : [
            `Prover: "Add ${e.id}, delete ${step.deleted.length ? step.deleted.join(', ') : 'nothing'}."`,
            `Valid: no overlaps left. Extends $A_t$: committed events do not overlap ${e.id}, so none were deleted. Optimal: one in, at most one out, because every deleted event runs at time $f_{${e.id}}$. $S_t$ = ${set(step.S)}. Loop invariant holds.`,
          ]
    case 'exit':
      return [
        'Exit:',
        `every event is decided, so $A$ is a full solution. The loop invariant says an optimal $S$ extends $A$, so $A = S$: ${step.committed.length} of ${order.length} events, ${set(step.committed)}. Optimal.`,
      ]
  }
}

function buildSchedFrames(events: Interval[]): Frame[] {
  const { order, steps } = runEventScheduling(events)
  return steps.flatMap((step) => {
    const phases: Phase[] = step.kind === 'massage' ? ['before', 'after'] : ['after']
    return phases.map((phase) => {
      const [lead, rest] = caption(step, order, phase)
      return {
        caption: (
          <>
            <b>{lead}</b> <RichText text={rest} />
          </>
        ),
        view: <SchedView order={order} step={step} phase={phase} />,
      }
    })
  })
}

export function EventSchedulingViz() {
  const [text, setText] = useState(DEFAULT)
  const result = useMemo(() => {
    try {
      return { frames: buildSchedFrames(parseIntervals(text)), error: null }
    } catch (err) {
      return { frames: null, error: (err as Error).message }
    }
  }, [text])

  return (
    <div>
      <label style={{ display: 'block', fontSize: '0.9rem' }}>
        Events as start-finish (half-open, so 4-5 and 5-7 do not overlap):
        <input
          value={text}
          onChange={(ev) => setText(ev.target.value)}
          style={{ display: 'block', width: '100%', marginTop: 4, font: 'inherit', fontFamily: 'var(--mono)', padding: '6px 8px', border: '1px solid var(--line-strong)', borderRadius: 8, background: 'var(--surface)', color: 'var(--ink)' }}
        />
      </label>
      {result.error && <p style={{ color: 'var(--wrong)' }}>{result.error}</p>}
      {result.frames && <Stepper key={text} title="Event scheduling: earliest finishing time" frames={result.frames} />}
    </div>
  )
}
