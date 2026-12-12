import { useMemo, useState, type ReactNode } from 'react'
import { Stepper, type Frame } from '../../../components/Stepper'
import { boxContains, narrowSearch, ring, type Box, type NarrowState } from './localMinNarrowing.algo'
import { BLANK_FILL, figureToMatrix, find, randomMatrix, sameCell, showNumber, valueAt, withRing, type Cell, type JeffFigureName, type Matrix } from './matrix'
import { MatrixView, type Tone } from './MatrixView'

type Setup = { label: string; M: Matrix; outside: number; start?: { box: Box; a: Cell }; blanks: Cell[] }

function fromCase(name: JeffFigureName, label: string): Setup {
  const { M, outside, blanks } = figureToMatrix(name)
  return { label, M, outside, blanks, start: { box: { top: 0, bottom: M.length - 1, left: 0, right: M[0].length - 1 }, a: find(M, 5) } }
}

function presets(): Setup[] {
  const first = figureToMatrix('first')
  return [
    fromCase('case1', 'Case 1'),
    fromCase('case2', 'Case 2'),
    fromCase('case3', 'Case 3'),
    { label: "Jeff's first figure", M: first.M, outside: first.outside, blanks: [] },
  ]
}

/** Jeff's case figures start at some time t, so their sub-matrices are t, t+1, ...; a run from the start counts 0, 1, ... */
const timeLabel = (t: number, fromFigure: boolean) => (fromFigure ? (t === 0 ? 't' : `t+${t}`) : String(t))

const at = ([r, c]: Cell) => `⟨${r + 1}, ${c + 1}⟩`
const Sub = ({ t }: { t: ReactNode }) => (
  <>
    sub-matrix<sub>{t}</sub>
  </>
)

function halfName(box: Box, kept: Box, split: 'column' | 'row') {
  if (split === 'column') return kept.left === box.left ? 'left' : 'right'
  return kept.top === box.top ? 'top' : 'bottom'
}

function stepCaption(M: Matrix, outside: number, s: Extract<NarrowState, { kind: 'step' }>, T: string): ReactNode {
  const line = s.split === 'column' ? 'column' : 'row'
  const look = (
    <>
      <strong>The Step:</strong> look at each value in the splitting {line} B of <Sub t={T} /> and find its minimum b = {s.bValue} at {at(s.b)}.{' '}
    </>
  )
  if (s.case === 'a < b')
    return (
      <>
        {look}
        <strong>Case a &lt; b:</strong> {s.aValue} &lt; {s.bValue}. Keep the {halfName(s.box, s.kept!, s.split)} half, the one containing a.
      </>
    )
  if (s.case === 'b is a local minimum')
    return (
      <>
        {look}
        b ≤ a ({s.bValue} ≤ {s.aValue}), so check b against its 8 neighbours. <strong>Case b is a local minimum:</strong> none is smaller. Done.
      </>
    )
  return (
    <>
      {look}
      <strong>Case b ≤ a and b is not a local minimum:</strong> {s.bValue} ≤ {s.aValue}, and its neighbour c = {valueAt(M, outside, s.c!)} &lt; b. c is not in
      the {line} because b is its minimum. Keep the {halfName(s.box, s.kept!, s.split)} half, the one containing c.
    </>
  )
}

function topCaption(s: Extract<NarrowState, { kind: 'top' }>, prev: Extract<NarrowState, { kind: 'step' }> | null, hasStart: boolean, T: string): ReactNode {
  if (!prev)
    return hasStart ? (
      <>
        <strong>Jeff&apos;s figure, at some time t.</strong> The box is <Sub t="t" />, the 7s around it are the values A. Grey cells were blank in his figure; they are
        filled with {BLANK_FILL} here.
      </>
    ) : (
      <>
        <strong>Establishing LI:</strong> take the entire matrix as <Sub t="0" />. Every value is smaller than the surrounding numbers, so any value works as a. Take a
        = {s.aValue} at {at(s.a)}.
      </>
    )
  const B = prev.split === 'column' ? 'column' : 'row'
  return prev.case === 'a < b' ? (
    <>
      <strong>Maintaining LI (case a &lt; b):</strong> a &lt; A on three sides of <Sub t={T} /> by the old LI. On the fourth side, a &lt; b ≤ B because b is the
      minimum of the {B}.
    </>
  ) : (
    <>
      <strong>Maintaining LI (case b ≤ a):</strong> the new a is c = {s.aValue}. c &lt; b ≤ a &lt; A, and c &lt; b ≤ B. So c is less than every value around <Sub t={T} />.
    </>
  )
}

function frames(setup: Setup): Frame[] {
  const { M, outside, start, blanks } = setup
  const total = M.length * M[0].length
  const states = narrowSearch(M, outside, start)
  let prevStep: Extract<NarrowState, { kind: 'step' }> | null = null
  return states.map((s) => {
    const A = ring(s.box)
    const lineCells = (cell: Cell) => s.kind === 'step' && boxContains(s.box, cell) && (s.split === 'column' ? cell[1] === s.line : cell[0] === s.line)
    const tone = (r: number, c: number): Tone => {
      const cell: Cell = [r - 1, c - 1]
      if (s.kind === 'exit') return sameCell(cell, s.answer) ? 'a' : 'dim'
      if (s.kind === 'step' && sameCell(cell, s.b)) return 'b'
      if (s.kind === 'step' && sameCell(cell, s.c)) return 'c'
      if (sameCell(cell, s.a)) return 'a'
      if (lineCells(cell)) return 'line'
      if (A.some((x) => sameCell(x, cell))) return 'ring'
      if (!boxContains(s.box, cell)) return 'dim'
      return blanks.some((x) => sameCell(x, cell)) ? 'filled' : 'plain'
    }
    const view = (
      <MatrixView
        label="Narrowing the search space for a local minimum"
        cells={withRing(M.map((row) => row.map(showNumber)), showNumber(outside))}
        tone={tone}
        outline={{ top: s.box.top + 1, bottom: s.box.bottom + 1, left: s.box.left + 1, right: s.box.right + 1 }}
      />
    )
    const counter = (
      <>
        <strong>Cells looked at:</strong> {s.looked} of n·m = {total}.
      </>
    )
    const T = timeLabel(s.t, !!start)
    let main: ReactNode
    let second: ReactNode = counter
    if (s.kind === 'top') {
      main = topCaption(s, prevStep, !!start, T)
      const height = s.box.bottom - s.box.top + 1
      const width = s.box.right - s.box.left + 1
      second = (
        <>
          <strong>LI:</strong> a = {s.aValue} &lt; every A around <Sub t={T} /> (smallest A = {showNumber(s.minA)}): {s.aValue < s.minA ? 'true' : 'FALSE'}.{' '}
          <strong>Measure of progress:</strong> area = {height} × {width} = {height * width}. {counter}
        </>
      )
    } else if (s.kind === 'step') {
      main = stepCaption(M, outside, s, T)
      prevStep = s
    } else {
      main =
        s.reason === 'one value left' ? (
          <>
            <strong>Exit Condition:</strong> <Sub t={T} /> contains only one value a = {s.aValue}. <strong>Post Condition:</strong> by the LI, a is less than the
            surrounding values. Hence a is a local minimum.
          </>
        ) : (
          <>
            <strong>Exit Condition:</strong> a local minimum was found: b = {valueAt(M, outside, s.answer)} at {at(s.answer)}. <strong>Post Condition</strong> holds.
          </>
        )
    }
    return {
      view,
      caption: (
        <>
          <p style={{ margin: 0 }}>{main}</p>
          <p style={{ margin: '0.3em 0 0' }}>{second}</p>
        </>
      ),
    }
  })
}

const inputStyle = { font: 'inherit', fontFamily: 'var(--mono)', padding: '4px 12px', border: '1px solid var(--line-strong)', borderRadius: 999, background: 'var(--surface)', color: 'var(--ink)', width: '4.5em' } as const

export function LocalMinNarrowing() {
  const all = useMemo(presets, [])
  const [setup, setSetup] = useState<Setup>(all[2])
  const [nText, setNText] = useState('8')
  const [error, setError] = useState<string | null>(null)
  const shown = useMemo(() => frames(setup), [setup])

  const randomize = () => {
    const n = Number(nText)
    if (!Number.isInteger(n) || n < 2 || n > 24) {
      setError('n must be a whole number from 2 to 24')
      return
    }
    setError(null)
    setSetup({ label: `Random ${n} × ${n}`, M: randomMatrix(n, n), outside: Infinity, blanks: [] })
  }

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginBottom: 8 }}>
        {all.map((p) => (
          <button key={p.label} className={p.label === setup.label ? 'primary' : undefined} onClick={() => setSetup(p)}>
            {p.label}
          </button>
        ))}
        <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          n <input style={inputStyle} value={nText} inputMode="numeric" onChange={(e) => setNText(e.target.value)} aria-label="Size n of the random matrix" />
        </label>
        <button className={setup.label.startsWith('Random') ? 'primary' : undefined} onClick={randomize}>
          Random n × n matrix
        </button>
      </div>
      {error && (
        <p role="alert" style={{ color: 'var(--wrong)', fontWeight: 600 }}>
          {error}
        </p>
      )}
      <p className="muted" style={{ margin: '0 0 0.5em', fontSize: '0.9rem' }}>
        Box: <Sub t="t" />. Grey ring: the values A around it. Green: a. Yellow: the splitting column or row B. Blue: its minimum b. Red: the neighbour c &lt; b.
      </p>
      <Stepper key={setup.label + String(setup.M.length) + setup.M.flat().join(',')} title="Narrowing the search space for a local minimum" frames={shown} />
    </div>
  )
}
