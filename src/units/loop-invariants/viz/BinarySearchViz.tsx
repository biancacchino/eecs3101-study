import { useMemo, useState } from 'react'
import { Grid, Stepper, type CellState, type Frame } from '../../../components/Stepper'
import { binarySearch, type BinarySearchState } from './binarySearch.algo'
import { parseNumbers, tryBuild } from './parse'
import { VizError, VizField, VizInputs } from './VizInput'

function frameFor(A: number[], key: number, s: BinarySearchState): Frame {
  const cols = A.map((_, c) => c + 1)
  const marker = (index: number) => [index === s.i && 'i', index === s.mid && 'mid', index === s.j && 'j'].filter(Boolean).join(' ')
  const state = (r: number, c: number): CellState => {
    const index = c + 1
    if (r === 1) return marker(index) ? 'filled' : 'empty'
    if (s.kind === 'end') return s.foundAt === index ? 'best' : index === s.i ? 'active' : 'filled'
    if (index === s.mid) return 'active'
    return s.i <= index && index <= s.j ? 'reading' : 'filled'
  }
  const title = s.kind === 'end' ? 'Ending' : s.kind === 'step' ? `Iteration ${s.iteration + 1}: the step` : `Top of the loop after ${s.iteration} iteration${s.iteration === 1 ? '' : 's'}`
  return {
    view: <Grid corner="index" cols={cols} rows={['A', '']} cells={[A, cols.map(marker)]} state={state} />,
    caption: (
      <>
        <p style={{ margin: 0 }}>
          <strong>{title}.</strong> {s.note}
        </p>
        <p style={{ margin: '0.3em 0 0' }}>
          <strong>LI:</strong> if key {key} is anywhere in A, it is in A[{s.i}..{s.j}] (highlighted).{' '}
          <strong>Measure of progress:</strong> size of A[i..j] = {s.size}.
        </p>
      </>
    ),
  }
}

export function BinarySearchViz() {
  const [listText, setListText] = useState('3 8 14 21 25 30 41 52 62 79')
  const [keyText, setKeyText] = useState('25')
  const built = useMemo(
    () =>
      tryBuild(() => {
        const A = parseNumbers(listText, 16)
        const key = parseNumbers(keyText, 1)[0]
        if (key === undefined) throw new Error('Type a key to search for')
        return { A, key, frames: binarySearch(A, key).map((s) => frameFor(A, key, s)) }
      }),
    [listText, keyText],
  )
  return (
    <div>
      <VizInputs>
        <VizField label="Sorted list" value={listText} onChange={setListText} width="16em" />
        <VizField label="key" value={keyText} onChange={setKeyText} width="4em" />
      </VizInputs>
      {built.ok ? <Stepper key={listText + '|' + keyText} title="Binary search: narrowing the search space" frames={built.value.frames} /> : <VizError message={built.message} />}
    </div>
  )
}
