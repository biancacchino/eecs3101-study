import { useMemo, useState, type ReactNode } from 'react'
import { Grid, Stepper, type CellState, type Frame } from '../../../components/Stepper'
import { knapsackSteps, parseItems, type Item, type KnapStep } from './knapsack.algo.ts'

const fmt = (c: number) => (c === -Infinity ? '-∞' : String(c))

function toFrame(s: KnapStep, V: number, items: Item[]): Frame {
  const n = items.length
  const reading = new Set((s.tries ?? []).flatMap((t) => (t.friend ? [t.friend.join(',')] : [])))
  const chosen = s.tries?.find((t) => t.k === s.kmax)?.friend?.join(',')
  const onPath = new Set(s.path.map((p) => p.join(',')))
  const state = (i: number, w: number): CellState => {
    const key = `${i},${w}`
    if (s.kind === 'cell' && s.active?.[0] === i && s.active?.[1] === w) return 'active'
    if (onPath.has(key)) return 'path'
    if (key === chosen) return 'best'
    if (reading.has(key)) return 'reading'
    return s.cost[i][w] === null ? 'empty' : 'filled'
  }
  const cells = s.cost.map((row, i) =>
    row.map((c, w) => (c === null ? '·' : `${c}${s.advice[i][w] === 'yes' ? 'Y' : s.advice[i][w] === 'no' ? 'N' : ''}`)),
  )
  const view = (
    <Grid
      corner="i \ V′"
      rows={Array.from({ length: n + 1 }, (_, i) => (i === 0 ? '0' : `${i} (v${i}=${items[i - 1].v}, p${i}=${items[i - 1].p})`))}
      cols={Array.from({ length: V + 1 }, (_, w) => String(w))}
      cells={cells}
      state={state}
    />
  )

  let caption: ReactNode
  if (s.kind === 'base') {
    caption = <>Base cases: i = 0 objects. For every V′ the solution is the empty knapsack, optCost[V′, 0] = 0.</>
  } else if (s.kind === 'cell' && s.active && s.tries) {
    const [i, w] = s.active
    const { v, p } = items[i - 1]
    const [no, yes] = s.tries
    caption = (
      <>
        subI[V′={w}, i={i}]: fill volume {w} with the first {i} objects. Bird: "Do I take object {i} (v={v}, p={p})?"{' '}
        k = no: friend's subI[{w}, {i - 1}] gives {fmt(no.cost)}.{' '}
        {yes.friend ? (
          <>
            k = yes: friend's subI[{w} − {v} = {w - v}, {i - 1}] gives {fmt(yes.cost - p)}, plus p{i} = {p}, so {fmt(yes.cost)}.{' '}
          </>
        ) : (
          <>k = yes: v{i} = {v} &gt; {w}, so the bird is wrong, optCost = −∞.{' '}</>
        )}
        kmax = {s.kmax}. Store optCost[{w}, {i}] = {fmt(s.cost[i][w] ?? 0)}.
      </>
    )
  } else if (s.kind === 'trace') {
    caption = (
      <>
        KnapsackWithAdvice: walk back from [V={V}, n={n}] following birdAdvice (Y = take object, move left by its volume). Taken so far: {'{'}
        {s.taken.join(', ')}
        {'}'}.
      </>
    )
  } else {
    const vol = s.taken.reduce((a, i) => a + items[i - 1].v, 0)
    caption = (
      <>
        Done. optCost[{V}, {n}] = {s.cost[n][V]}. Take objects {'{'}
        {s.taken.join(', ')}
        {'}'}, total volume {vol} ≤ {V}.
      </>
    )
  }
  return { caption, view }
}

export function KnapsackViz() {
  const [vText, setV] = useState('8')
  const [itemsText, setItems] = useState('7:5, 4:4, 4:4')
  const parsed = useMemo(() => {
    try {
      const V = Number(vText)
      if (!Number.isInteger(V) || V < 0 || V > 20) throw new Error('V must be a whole number from 0 to 20')
      const items = parseItems(itemsText)
      if (items.length === 0 || items.length > 6) throw new Error('give 1 to 6 objects')
      return { V, items, frames: knapsackSteps(V, items).steps.map((s) => toFrame(s, V, items)) }
    } catch (e) {
      return { error: (e as Error).message }
    }
  }, [vText, itemsText])
  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 8 }}>
        <label>
          V <input value={vText} onChange={(e) => setV(e.target.value)} size={3} inputMode="numeric" />
        </label>
        <label>
          objects as volume:price <input value={itemsText} onChange={(e) => setItems(e.target.value)} size={22} />
        </label>
      </div>
      {'error' in parsed ? (
        <p role="alert">Input problem: {parsed.error}</p>
      ) : (
        <Stepper key={vText + '|' + itemsText} title={`Knapsack table, V = ${parsed.V}`} frames={parsed.frames} />
      )}
      <p style={{ fontSize: '0.85rem' }}>
        Each cell shows optCost and birdAdvice (Y = take object i, N = leave it). Yellow cells are the friends read, green is the friend whose answer won.
      </p>
    </div>
  )
}
