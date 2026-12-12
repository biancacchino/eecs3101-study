import { useState } from 'react'
import { RichText } from '../../../components/RichText'
import { Grid } from '../../../components/Stepper'
import { sizeRow } from './sizeVsValue.algo'

const ROWS = Array.from({ length: 12 }, (_, i) => sizeRow(i + 1))
const fmt = (n: number) => n.toLocaleString('en-US')

function duration(years: number): string {
  const seconds = years * 365.25 * 24 * 3600
  if (seconds < 60) return `${Math.round(seconds)} seconds`
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`
  if (seconds < 86400) return `${(seconds / 3600).toFixed(1)} hours`
  if (years < 1) return `${(seconds / 86400).toFixed(1)} days`
  return `${fmt(Math.round(years * 10) / 10)} years`
}

export function SizeVsValue() {
  const [n, setN] = useState(10)
  const row = ROWS[n - 1]
  const digits = String(row.N).split('').join(' ')
  return (
    <figure className="stepper" style={{ margin: '1em 0' }}>
      <figcaption className="stepper-head">
        <span>Size versus value</span>
        <span className="stepper-count">n = {n} digits</span>
      </figcaption>
      <div style={{ padding: '10px 12px' }}>
        <label style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          Digits Mom says, n
          <input type="range" min={1} max={12} value={n} onChange={(e) => setN(Number(e.target.value))} aria-label="Number of digits n" style={{ flex: '1 1 160px' }} />
        </label>
        <ul style={{ margin: '10px 0', paddingLeft: '1.2em', lineHeight: 1.7 }}>
          <li>
            Mom's work (input size): she names <span style={{ fontFamily: 'var(--mono)' }}>{digits}</span>, so <strong>n = {n}</strong>.
            {n === 10 && ' This is the number from the test.'}
          </li>
          <li>
            <RichText text={`Coins in each pile (value): $N = ${fmt(row.N)}$, between $10^{${n - 1}}$ and $10^{${n}}$.`} />
          </li>
          <li>
            <RichText text={`Iterations: he takes one coin, I mirror, so $T = N = ${fmt(row.iterations)}$.`} /> At one iteration a second, that is{' '}
            <strong>{duration(row.years)}</strong>.
          </li>
          <li>
            <RichText text={`High-school multiplying two ${n}-digit numbers: $n^2 = ${row.multiplySteps}$ steps.`} />
          </li>
        </ul>
        <Grid
          corner="n"
          rows={ROWS.map((r) => r.n)}
          cols={['value N = T', 'n² (multiplying)']}
          cells={ROWS.map((r) => [fmt(r.iterations), r.multiplySteps])}
          state={(r) => (r === n - 1 ? 'active' : 'filled')}
        />
      </div>
      <div className="stepper-caption">
        <RichText text="Add one digit and $T$ gets 10 times bigger, while $n^2$ barely moves. $T = \Theta(N) = \Theta(10^n)$: linear in the value, exponential in the size." />
      </div>
    </figure>
  )
}
