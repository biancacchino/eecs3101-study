import { useMemo, useState } from 'react'
import { Grid, Stepper, type CellState, type Frame } from '../../../components/Stepper'
import { insertionSort, type InsertionSortState } from './insertionSort.algo'
import { parseNumbers, tryBuild } from './parse'
import { VizError, VizField, VizInputs } from './VizInput'

function frameFor(n: number, s: InsertionSortState): Frame {
  const cols = s.A.map((_, c) => c + 1)
  const state = (_r: number, c: number): CellState => {
    if (s.kind === 'end') return 'best'
    if (s.kind === 'top') return c < s.i ? 'best' : 'filled'
    if (c + 1 === s.moving) return 'active'
    return c <= s.i ? 'reading' : 'filled'
  }
  const title = s.kind === 'end' ? 'Ending' : s.kind === 'inner' ? `Iteration ${s.i + 1}, inside the step` : `Top of the loop, i = ${s.i}`
  return {
    view: <Grid corner="index" cols={cols} rows={['A']} cells={[s.A]} state={state} />,
    caption: (
      <>
        <p style={{ margin: 0 }}>
          <strong>{title}.</strong> {s.note}
        </p>
        <p style={{ margin: '0.3em 0 0' }}>
          <strong>LI:</strong> A[1..{s.i}] is sorted (green) and A[{s.i + 1}..{n}] are the rest of the input.{' '}
          <strong>Measure of progress:</strong> {n - s.i} element{n - s.i === 1 ? '' : 's'} left to insert. Comparisons so far: {s.comparisons}.
        </p>
      </>
    ),
  }
}

export function InsertionSortViz() {
  const [listText, setListText] = useState('52 23 88 31 25 30 98 14')
  const built = useMemo(
    () =>
      tryBuild(() => {
        const A = parseNumbers(listText, 12)
        if (A.length === 0) throw new Error('Type at least one number')
        return insertionSort(A).map((s) => frameFor(A.length, s))
      }),
    [listText],
  )
  return (
    <div>
      <VizInputs>
        <VizField label="List" value={listText} onChange={setListText} width="16em" />
      </VizInputs>
      {built.ok ? <Stepper key={listText} title="Insertion sort: more of the input" frames={built.value} /> : <VizError message={built.message} />}
    </div>
  )
}
