import { useMemo, useState } from 'react'
import { Grid, Stepper, type Frame } from '../../../components/Stepper'
import { ethiopian, type EthiopianState } from './ethiopian.algo'
import { VizError, VizField, VizInputs } from './VizInput'
import { tryBuild } from './parse'

const label = (s: EthiopianState) => (s.kind === 'top' ? 'start' : s.kind === 'end' ? 'exit' : `${s.iteration + (s.kind === 'half1' ? 1 : 0)}${s.kind === 'half1' ? 'a' : 'b'}`)

function framesFor(x: number, y: number, states: EthiopianState[]): Frame[] {
  return states.map((s, k) => {
    const shown = states.slice(0, k + 1)
    return {
      view: (
        <Grid
          corner="step"
          rows={shown.map(label)}
          cols={['ℓ', 'r', 's', 'ℓ·r + s']}
          cells={shown.map((t) => [t.l, t.r, t.s, t.l * t.r + t.s])}
          state={(r, c) => (r === k ? (c === 3 ? 'best' : 'active') : 'filled')}
        />
      ),
      caption: (
        <>
          <p style={{ margin: 0 }}>{s.note}</p>
          <p style={{ margin: '0.3em 0 0' }}>
            <strong>LI:</strong> ℓ·r + s = {s.l}·{s.r} + {s.s} = {s.l * s.r + s.s} = x·y = {x * y}. <strong>Measure of progress:</strong> ℓ = {s.l} (it halves every iteration).
          </p>
        </>
      ),
    }
  })
}

export function EthiopianViz() {
  const [xText, setXText] = useState('13')
  const [yText, setYText] = useState('15')
  const built = useMemo(
    () =>
      tryBuild(() => {
        const x = Number(xText)
        const y = Number(yText)
        if (x > 100000 || y > 100000) throw new Error('Keep x and y at most 100000 so the table fits')
        return framesFor(x, y, ethiopian(x, y))
      }),
    [xText, yText],
  )
  return (
    <div>
      <VizInputs>
        <VizField label="x" value={xText} onChange={setXText} width="6em" />
        <VizField label="y" value={yText} onChange={setYText} width="6em" />
      </VizInputs>
      {built.ok ? <Stepper key={xText + '|' + yText} title="Ethiopian multiplication: shrinking instance" frames={built.value} /> : <VizError message={built.message} />}
    </div>
  )
}
