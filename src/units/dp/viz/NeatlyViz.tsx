import { useMemo, useState, type ReactNode } from 'react'
import { Grid, Stepper, type CellState, type Frame } from '../../../components/Stepper'
import { neatlySteps, type NeatStep } from './neatly.algo.ts'

const GAP = 64
const PAD = 24
const BASE_Y = 150

function Graph({ s, n }: { s: NeatStep; n: number }) {
  const x = (i: number) => PAD + i * GAP
  const width = PAD * 2 + n * GAP
  const arc = (a: number, b: number) => {
    const h = Math.min(130, 26 + (b - a) * 22)
    return { d: `M ${x(a)} ${BASE_Y} Q ${(x(a) + x(b)) / 2} ${BASE_Y - h} ${x(b)} ${BASE_Y}`, mx: (x(a) + x(b)) / 2, my: BASE_Y - h / 2 - 4 }
  }
  const friends = new Set((s.tries ?? []).map((t) => t.from))
  const kminFrom = s.tries?.find((t) => t.k === s.kmin)?.from
  const onPath = new Set(s.pathEdges.flat())
  return (
    <svg width={width} height={BASE_Y + 40} role="img" aria-label="Leveled graph of printing states">
      {(s.tries ?? []).map((t) => {
        const { d, mx, my } = arc(t.from, s.active ?? 0)
        const best = t.k === s.kmin
        return (
          <g key={t.k}>
            <path d={d} fill="none" stroke={best ? 'var(--accent)' : 'currentColor'} strokeWidth={best ? 3 : 1.2} opacity={best ? 1 : 0.6} />
            <text x={mx} y={my} textAnchor="middle" fontSize="11" fill="currentColor">
              k={t.k}: {t.weight}
            </text>
          </g>
        )
      })}
      {s.pathEdges.map(([a, b]) => {
        const { d, mx, my } = arc(a, b)
        return (
          <g key={`${a}-${b}`}>
            <path d={d} fill="none" stroke="var(--accent)" strokeWidth={3} />
            <text x={mx} y={my} textAnchor="middle" fontSize="11" fill="currentColor">
              {b - a} words
            </text>
          </g>
        )
      })}
      {Array.from({ length: n + 1 }, (_, i) => {
        const isActive = s.active === i && s.kind !== 'trace'
        const fill = isActive ? 'var(--active)' : i === kminFrom ? 'var(--best)' : friends.has(i) ? 'var(--reading)' : onPath.has(i) ? 'var(--best)' : 'var(--bg)'
        return (
          <g key={i}>
            <circle cx={x(i)} cy={BASE_Y} r={15} fill={fill} stroke={isActive ? 'var(--active-border)' : 'currentColor'} strokeWidth={isActive ? 2.5 : 1} />
            <text x={x(i)} y={BASE_Y + 4} textAnchor="middle" fontSize="12" fill="currentColor">
              {i}
            </text>
            <text x={x(i)} y={BASE_Y + 32} textAnchor="middle" fontSize="11" fill="currentColor">
              {i === 0 ? 's' : i === n ? 't' : ''}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

function toFrame(s: NeatStep, words: string[], width: number): Frame {
  const n = words.length
  const state = (_row: number, c: number): CellState => {
    if (s.kind === 'node' && s.active === c) return 'active'
    if (s.tries?.find((t) => t.k === s.kmin)?.from === c) return 'best'
    if (s.tries?.some((t) => t.from === c)) return 'reading'
    if (s.kind !== 'node' && s.pathEdges.some(([a, b]) => a === c || b === c)) return 'path'
    return s.cost[c] === null ? 'empty' : 'filled'
  }
  const view = (
    <div>
      <Graph s={s} n={n} />
      <Grid
        corner="i"
        rows={['optCost', 'birdAdvice']}
        cols={Array.from({ length: n + 1 }, (_, i) => (i === 0 ? '0' : `${i} ${words[i - 1]}`))}
        cells={[s.cost.map((c) => (c === null ? '·' : String(c))), s.advice.map((a) => (a === null ? '·' : String(a)))]}
        state={state}
      />
      {s.lines.length > 0 && (
        <pre style={{ marginTop: 10 }}>
          {s.lines.map((l) => `${l}${'.'.repeat(width - l.length)}   ${(width - l.length) ** 3}`).join('\n')}
        </pre>
      )}
    </div>
  )

  let caption: ReactNode
  if (s.kind === 'base') {
    caption = <>Base case: node 0 = s = zero words printed. optCost[0] = 0. Every other node waits for its friends.</>
  } else if (s.kind === 'node' && s.tries && s.active !== undefined) {
    const i = s.active
    caption = (
      <>
        subI[{i}]: best way to print the first {i} words. Bird: "How many words k on the last line?" The k edges into node {i}:{' '}
        {s.tries.map((t) => (
          <span key={t.k}>
            k={t.k} "{t.line}" leaves {t.blanks} blanks, friend's optCost[{t.from}] + {t.blanks}³ = {t.cost - t.weight} + {t.weight} = {t.cost}.{' '}
          </span>
        ))}
        {s.tooMany !== undefined && <>k={s.tooMany} does not fit, so it is not an edge. </>}
        kmin = {s.kmin}. Store optCost[{i}] = {s.cost[i]}, birdAdvice[{i}] = {s.kmin}.
      </>
    )
  } else if (s.kind === 'trace') {
    caption = <>AlgWithAdvice: follow birdAdvice back from t. Now at node {s.active}.</>
  } else {
    caption = (
      <>
        Done. Shortest s-t path costs optCost[{n}] = {s.cost[n]}. Each edge on it is one printed line.
      </>
    )
  }
  return { caption, view }
}

export function NeatlyViz() {
  const [text, setText] = useState('Love life man while there as we be')
  const [wText, setW] = useState('11')
  const parsed = useMemo(() => {
    try {
      const words = text.trim().split(/\s+/).filter(Boolean)
      const width = Number(wText)
      if (words.length === 0 || words.length > 12) throw new Error('give 1 to 12 words')
      if (!Number.isInteger(width) || width < 1 || width > 30) throw new Error('width must be a whole number from 1 to 30')
      return { words, width, frames: neatlySteps(words, width).steps.map((s) => toFrame(s, words, width)) }
    } catch (e) {
      return { error: (e as Error).message }
    }
  }, [text, wText])
  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 8 }}>
        <label>
          words <input value={text} onChange={(e) => setText(e.target.value)} size={30} />
        </label>
        <label>
          line width <input value={wText} onChange={(e) => setW(e.target.value)} size={3} inputMode="numeric" />
        </label>
      </div>
      {'error' in parsed ? (
        <p role="alert">Input problem: {parsed.error}</p>
      ) : (
        <Stepper key={text + '|' + wText} title="Printing neatly as a leveled graph" frames={parsed.frames} />
      )}
      <p style={{ fontSize: '0.85rem' }}>
        Node i = "the first i words are printed and a new line starts". An edge from i−k to i prints k words on one line, weight = blanks³. Yellow nodes are the friends read, green is the winner.
      </p>
    </div>
  )
}
