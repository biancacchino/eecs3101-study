import { useMemo, useState } from 'react'
import { Stepper, type Frame } from '../../../components/Stepper'
import { gradientDescent, snakeMatrix, type DescentState } from './gradientDescent.algo'
import { figureToMatrix, find, neighbours, sameCell, showNumber, valueAt, withRing, type Cell, type Matrix } from './matrix'
import { MatrixView, type Tone } from './MatrixView'

type Setup = { label: string; M: Matrix; outside: number; start: Cell }

function presets(): Setup[] {
  const hill = figureToMatrix('hill')
  const first = figureToMatrix('first')
  const snake = snakeMatrix(7, 9)
  return [
    { label: "Jeff's hill descending figure", M: hill.M, outside: hill.outside, start: find(hill.M, 6) },
    { label: "Jeff's first figure", M: first.M, outside: first.outside, start: find(first.M, 5) },
    { label: 'Worst case: a snake', M: snake.M, outside: Infinity, start: snake.start },
  ]
}

const at = ([r, c]: Cell) => `⟨${r + 1}, ${c + 1}⟩`

function frameFor(setup: Setup, s: DescentState, total: number, pick: (cell: Cell) => void): Frame {
  const { M, outside } = setup
  const around = neighbours(s.at)
  const tone = (r: number, c: number): Tone => {
    const cell: Cell = [r - 1, c - 1]
    if (sameCell(cell, s.at)) return 'here'
    if (s.path.some((p) => sameCell(p, cell))) return 'path'
    if (sameCell(cell, s.next)) return 'c'
    if (around.some((n) => sameCell(n, cell))) return 'line'
    return r === 0 || c === 0 || r === M.length + 1 || c === M[0].length + 1 ? 'ring' : 'plain'
  }
  const cells = withRing(M.map((row) => row.map(showNumber)), showNumber(outside))
  const moves = s.path.length - 1
  return {
    view: (
      <MatrixView
        label="Gradient descent on the matrix. Click a cell to start there."
        cells={cells}
        tone={tone}
        outline={{ top: 1, bottom: M.length, left: 1, right: M[0].length }}
        canClick={(r, c) => r >= 1 && c >= 1 && r <= M.length && c <= M[0].length}
        onCellClick={(r, c) => pick([r - 1, c - 1])}
      />
    ),
    caption: (
      <>
        <p style={{ margin: 0 }}>
          <strong>{s.done ? 'Halt.' : `Iteration ${s.t + 1}.`}</strong> Standing at {at(s.at)} with value a = {s.a}.{' '}
          {s.done
            ? `None of its 8 surrounding values is smaller, so a = ${s.a} is a local minimum. The path took ${moves} move${moves === 1 ? '' : 's'}.`
            : `It is not a local minimum: ${valueAt(M, outside, s.next!)} at ${at(s.next!)} is smaller than a. Move there.`}
        </p>
        <p style={{ margin: '0.3em 0 0' }}>
          <strong>Measure of progress:</strong> a = {s.a}, smaller every move. <strong>Cells looked at:</strong> {s.looked} of n·m = {total}.
        </p>
      </>
    ),
  }
}

export function GradientDescent() {
  const all = useMemo(presets, [])
  const [setup, setSetup] = useState<Setup>(all[0])
  const total = setup.M.length * setup.M[0].length
  const frames = useMemo(
    () => gradientDescent(setup.M, setup.outside, setup.start).map((s) => frameFor(setup, s, total, (start) => setSetup({ ...setup, start }))),
    [setup, total],
  )
  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
        {all.map((p) => (
          <button key={p.label} className={p.label === setup.label ? 'primary' : undefined} onClick={() => setSetup(p)}>
            {p.label}
          </button>
        ))}
      </div>
      <p className="muted" style={{ margin: '0 0 0.5em', fontSize: '0.9rem' }}>
        Click any cell in the matrix to start there (now {at(setup.start)}). Jeff only says "move to a smaller neighbour"; this takes the smallest step down, which gives his path 6, 5, 4, 3, 2, 1.
      </p>
      <Stepper key={`${setup.label}|${setup.start.join(',')}`} title="Gradient descent (hill descending)" frames={frames} />
    </div>
  )
}
