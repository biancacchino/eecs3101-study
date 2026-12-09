import { useMemo, useState, type ReactNode } from 'react'
import { Grid, Stepper, type CellState, type Frame } from '../../../components/Stepper'
import { lcsSteps, type LcsBird, type LcsStep } from './lcs.algo.ts'

const arrow: Record<LcsBird, string> = { match: '↖', skipX: '↑', skipY: '←' }
const name: Record<LcsBird, string> = { match: 'match (take both)', skipX: 'skip x', skipY: 'skip y' }
const MAX = 9

function toFrame(s: LcsStep, x: string, y: string): Frame {
  const n = x.length
  const m = y.length
  const reading = new Set((s.tries ?? []).map((t) => t.friend.join(',')))
  const chosen = s.tries?.find((t) => t.k === s.kmax)?.friend.join(',')
  const onPath = new Set(s.path.map((p) => p.join(',')))
  const state = (i: number, j: number): CellState => {
    const key = `${i},${j}`
    if (s.kind === 'cell' && s.active?.[0] === i && s.active?.[1] === j) return 'active'
    if (onPath.has(key)) return 'path'
    if (key === chosen) return 'best'
    if (reading.has(key)) return 'reading'
    return s.cost[i][j] === null ? 'empty' : 'filled'
  }
  const cells = s.cost.map((row, i) =>
    row.map((c, j) => (c === null ? '·' : `${c}${s.advice[i][j] ? arrow[s.advice[i][j] as LcsBird] : ''}`)),
  )
  const view = (
    <Grid
      corner="i \ j"
      rows={Array.from({ length: n + 1 }, (_, i) => (i === 0 ? '0' : `${i} ${x[i - 1]}`))}
      cols={Array.from({ length: m + 1 }, (_, j) => (j === 0 ? '0' : `${j} ${y[j - 1]}`))}
      cells={cells}
      state={state}
    />
  )

  let caption: ReactNode
  if (s.kind === 'base') {
    caption = <>Base cases: row i = 0 and column j = 0. One string is empty, so its LCS is empty: optCost = 0. No friend needed.</>
  } else if (s.kind === 'cell' && s.active && s.tries) {
    const [i, j] = s.active
    const best = s.tries.find((t) => t.k === s.kmax)!
    caption = (
      <>
        subI[{i},{j}]: LCS of "{x.slice(0, i)}" and "{y.slice(0, j)}". Last chars: x{i} = '{x[i - 1]}', y{j} = '{y[j - 1]}'.{' '}
        {s.tries.map((t) => (
          <span key={t.k}>
            Bird answer k = {name[t.k]}: friend's subI[{t.friend.join(',')}] has optCost {t.friendCost}
            {t.k === 'match' ? ', plus 1' : ''}, so optCost⟨[{i},{j}],{t.k}⟩ = {t.cost}.{' '}
          </span>
        ))}
        kmax = {name[best.k]}. Store optCost[{i},{j}] = {best.cost}, birdAdvice = {arrow[best.k]}.
      </>
    )
  } else if (s.kind === 'trace') {
    caption = (
      <>
        AlgWithAdvice: follow birdAdvice back from [{n},{m}]. Now at [{s.active?.join(',')}]. LCS so far: "{s.lcsSoFar}".
      </>
    )
  } else {
    caption = (
      <>
        Done. optCost[{n},{m}] = {s.cost[n][m]}. Reading the ↖ steps on the path gives the LCS "{s.lcsSoFar}".
      </>
    )
  }
  return { caption, view }
}

export function LcsViz() {
  const [x, setX] = useState('asbetchda')
  const [y, setY] = useState('rtwabgjcktfd')
  const xs = x.replace(/\s/g, '').slice(0, MAX)
  const ys = y.replace(/\s/g, '').slice(0, 12)
  const frames = useMemo(() => lcsSteps(xs, ys).steps.map((s) => toFrame(s, xs, ys)), [xs, ys])
  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 8 }}>
        <label>
          X (up to {MAX} chars){' '}
          <input value={x} onChange={(e) => setX(e.target.value)} size={12} />
        </label>
        <label>
          Y (up to 12 chars) <input value={y} onChange={(e) => setY(e.target.value)} size={14} />
        </label>
      </div>
      <Stepper key={xs + '|' + ys} title={`LCS table for X = "${xs}", Y = "${ys}"`} frames={frames} />
      <p style={{ fontSize: '0.85rem' }}>
        Arrows are birdAdvice: ↖ match, ↑ skip x (friend [i-1, j]), ← skip y (friend [i, j-1]). Yellow cells are the friends read, green is the friend whose answer won.
      </p>
    </div>
  )
}
