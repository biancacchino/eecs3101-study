import { useState } from 'react'
import { judgeClaim, type ClaimKind } from './flowCutWitness.algo'

const MATCH = 23
const LO = 17
const HI = 29
const W = 340
const x = (v: number) => 24 + ((Math.min(Math.max(v, LO), HI) - LO) / (HI - LO)) * (W - 48)
const kindName: Record<ClaimKind, string> = { maxFlow: 'max flow', minCut: 'min cut' }
const presets: [ClaimKind, number][] = [
  ['maxFlow', 22],
  ['maxFlow', 24],
  ['minCut', 22],
  ['minCut', 24],
]

const inputStyle = {
  font: 'inherit',
  fontFamily: 'var(--mono)',
  padding: '6px 14px',
  border: '1px solid var(--line-strong)',
  borderRadius: 999,
  background: 'var(--surface)',
  color: 'var(--ink)',
} as const

export function FlowCutWitness() {
  const [kind, setKind] = useState<ClaimKind>('maxFlow')
  const [text, setText] = useState('22')
  const value = Number(text)
  const verdict = text.trim() !== '' && Number.isFinite(value) ? judgeClaim(kind, value, MATCH) : null
  const rowY = { maxFlow: 34, minCut: 74 } as const
  const lit = (w: 'F_alg' | 'C_alg') => verdict && (verdict.witness === w || verdict.witness === 'both')
  const claimColor = verdict?.possible ? 'var(--right)' : 'var(--wrong)'

  return (
    <figure className="stepper">
      <figcaption className="stepper-head">
        <span>Which witness rules out the claim?</span>
      </figcaption>
      <div className="stepper-view">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
          {presets.map(([k, v]) => (
            <button
              key={`${k}${v}`}
              className={kind === k && value === v ? 'primary' : undefined}
              onClick={() => {
                setKind(k)
                setText(String(v))
              }}
            >
              {kindName[k]} = {v}?
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', fontSize: '0.9rem', marginBottom: 8 }}>
          <span>Or claim: the</span>
          <select value={kind} onChange={(e) => setKind(e.target.value as ClaimKind)}>
            <option value="maxFlow">max flow</option>
            <option value="minCut">min cut</option>
          </select>
          <span>is</span>
          <input value={text} inputMode="numeric" aria-label="Claimed value" onChange={(e) => setText(e.target.value)} style={{ ...inputStyle, width: 70 }} />
        </div>
        <svg
          viewBox={`0 0 ${W} 112`}
          width="100%"
          style={{ maxWidth: W, display: 'block', fontFamily: 'var(--mono)', fontSize: 11 }}
          role="img"
          aria-label="Number line: flows at or below 23, cuts at or above 23"
        >
          {/* Where flows and cuts can live. */}
          <rect x={x(LO)} y={rowY.maxFlow - 9} width={x(MATCH) - x(LO)} height={18} rx={4} fill="var(--accent-soft)" />
          <rect x={x(MATCH)} y={rowY.minCut - 9} width={x(HI) - x(MATCH)} height={18} rx={4} fill="var(--coral-soft)" />
          <text x={x(LO) + 2} y={rowY.maxFlow - 13} fill="currentColor">
            every flow ≤ 23
          </text>
          <text x={x(HI) - 2} y={rowY.minCut + 22} fill="currentColor" textAnchor="end">
            every cut ≥ 23
          </text>
          <line x1={x(MATCH)} x2={x(MATCH)} y1={12} y2={100} stroke="currentColor" strokeDasharray="3 3" />
          {/* The two witnesses at 23. */}
          <circle cx={x(MATCH)} cy={rowY.maxFlow} r={lit('F_alg') ? 7 : 5} fill="var(--accent)" stroke="currentColor" strokeWidth={lit('F_alg') ? 2 : 0} />
          <text x={x(MATCH) + 10} y={rowY.maxFlow + 4} fill="currentColor" fontWeight={lit('F_alg') ? 700 : 400}>
            F_alg
          </text>
          <circle cx={x(MATCH)} cy={rowY.minCut} r={lit('C_alg') ? 7 : 5} fill="var(--coral)" stroke="currentColor" strokeWidth={lit('C_alg') ? 2 : 0} />
          <text x={x(MATCH) - 10} y={rowY.minCut + 4} fill="currentColor" textAnchor="end" fontWeight={lit('C_alg') ? 700 : 400}>
            C_alg
          </text>
          {/* The claim. */}
          {verdict && (
            <g>
              <path
                d={`M${x(value) - 6},${rowY[kind] - 6} L${x(value) + 6},${rowY[kind] + 6} M${x(value) + 6},${rowY[kind] - 6} L${x(value) - 6},${rowY[kind] + 6}`}
                stroke={claimColor}
                strokeWidth={verdict.possible ? 0 : 2.5}
              />
              {verdict.possible && <circle cx={x(value)} cy={rowY[kind]} r={10} fill="none" stroke={claimColor} strokeWidth={2.5} />}
              <text x={x(value)} y={rowY[kind] === rowY.maxFlow ? 56 : 54} textAnchor="middle" fill={claimColor} fontWeight={700}>
                {value < LO ? '◀ ' : ''}
                {value}
                {value > HI ? ' ▶' : ''}
              </text>
            </g>
          )}
          {/* Axis ticks. */}
          {Array.from({ length: HI - LO + 1 }, (_, i) => LO + i).map((t) => (
            <g key={t}>
              <line x1={x(t)} x2={x(t)} y1={102} y2={106} stroke="currentColor" />
              {t % 2 === 1 && (
                <text x={x(t)} y={112} textAnchor="middle" fill="var(--muted)" fontSize={9}>
                  {t}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>
      <div className="stepper-caption" aria-live="polite">
        {verdict ? (
          <>
            <b>
              Is it possible that the {kindName[kind]} is {value}?
            </b>{' '}
            {verdict.reason}
          </>
        ) : (
          'Type a number for the claim.'
        )}
      </div>
    </figure>
  )
}
