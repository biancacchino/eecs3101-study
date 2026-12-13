import { useMemo, useState } from 'react'
import { Grid, Stepper, type Frame } from '../../../components/Stepper'
import { RichText } from '../../../components/RichText'
import { amountOf, countOf, describe, massage, randomSolution, type Coins, type Massage } from './quarterMassage.algo'

const keys = ['q', 'd', 'n', 'p'] as const
const names = { q: 'quarters 25¢', d: 'dimes 10¢', n: 'nickels 5¢', p: 'pennies 1¢' }

function View({ m, casesShown, stage }: { m: Massage; casesShown: number; stage: 'start' | 'cases' | 'swap' | 'end' }) {
  const showSwap = stage === 'swap' || stage === 'end'
  const showAfter = stage === 'end'
  const cells = keys.map((k) => [
    String(m.before[k]),
    showSwap && m.swap ? (m.swap.out[k] ? `−${m.swap.out[k]}` : '') : '',
    showSwap && m.swap ? (m.swap.in[k] ? `+${m.swap.in[k]}` : '') : '',
    showAfter ? String(m.after[k]) : '',
  ])
  cells.push([`${amountOf(m.before)}¢, ${countOf(m.before)} coins`, '', '', showAfter ? `${amountOf(m.after)}¢, ${countOf(m.after)} coins` : ''])
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-start' }}>
      <Grid
        rows={[...keys.map((k) => names[k]), 'total']}
        cols={[<RichText key="b" text="$S_{t-1}$" />, 'take out', 'put in', <RichText key="a" text="$S_t$" />]}
        cells={cells}
        corner="coin"
        state={(r, c) => (c === 1 && cells[r][1] ? 'reading' : c === 2 && cells[r][2] ? 'best' : c === 3 && r === 0 && showAfter ? 'best' : cells[r][c] ? 'filled' : 'empty')}
      />
      <ol style={{ margin: 0, paddingLeft: 20, fontSize: '0.85rem', minWidth: 180, maxWidth: 320 }}>
        {m.path.slice(0, casesShown).map((t, i) => (
          <li key={i} style={{ fontWeight: i === casesShown - 1 && stage === 'cases' ? 700 : 400 }}>
            <RichText text={`${t.question} ${t.answer}`} />
          </li>
        ))}
      </ol>
    </div>
  )
}

function buildFrames(m: Massage): Frame[] {
  const a = amountOf(m.before)
  const frames: Frame[] = [
    {
      caption: <RichText text={`The adversary hands you an arbitrary $S_{t-1}$: ${describe(m.before)}. Being valid, it is a set of coins adding up to the required ${a}¢.`} />,
      view: <View m={m} casesShown={0} stage="start" />,
    },
  ]
  m.path.forEach((t, i) =>
    frames.push({
      caption: <RichText text={`Case: ${t.question} ${t.answer}`} />,
      view: <View m={m} casesShown={i + 1} stage="cases" />,
    }),
  )
  if (m.swap) {
    frames.push({
      caption: <RichText text={`Massage: replace ${m.swap.rule}. Both sides are worth ${25 * m.swap.in.q + 5 * m.swap.in.n}¢, and ${countOf(m.swap.out)} coins become ${countOf(m.swap.in)}.`} />,
      view: <View m={m} casesShown={m.path.length} stage="swap" />,
    })
    frames.push({
      caption: (
        <RichText
          text={`$S_t$ = ${describe(m.after)}. It contains a quarter. It is valid because it is still a set of coins that adds up to ${a}¢. It is at least as good because the number of coins went from ${countOf(m.before)} to ${countOf(m.after)}: it never goes up.`}
        />
      ),
      view: <View m={m} casesShown={m.path.length} stage="end" />,
    })
  } else {
    frames.push({
      caption: <RichText text={`$S_t = S_{t-1}$ already contains a quarter, so it is valid, at least as good (same coins), and we are done.`} />,
      view: <View m={m} casesShown={m.path.length} stage="end" />,
    })
  }
  return frames
}

const inputStyle = {
  font: 'inherit',
  fontFamily: 'var(--mono)',
  padding: '6px 12px',
  border: '1px solid var(--line-strong)',
  borderRadius: 999,
  background: 'var(--surface)',
  color: 'var(--ink)',
  width: 64,
} as const

export function QuarterMassage() {
  const [text, setText] = useState<Record<keyof Coins, string>>({ q: '0', d: '1', n: '2', p: '7' })
  const coins: Coins = { q: Number(text.q), d: Number(text.d), n: Number(text.n), p: Number(text.p) }
  const id = keys.map((k) => text[k]).join(',')
  const result = useMemo(() => {
    try {
      return { frames: buildFrames(massage({ q: Number(text.q), d: Number(text.d), n: Number(text.n), p: Number(text.p) })) }
    } catch (e) {
      return { error: (e as Error).message }
    }
  }, [text])

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', fontSize: '0.9rem' }}>
        {keys.map((k) => (
          <label key={k} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            {names[k].split(' ')[0]}
            <input type="number" min={0} value={text[k]} onChange={(e) => setText({ ...text, [k]: e.target.value })} style={inputStyle} />
          </label>
        ))}
        <button
          onClick={() => {
            const s = randomSolution()
            setText({ q: String(s.q), d: String(s.d), n: String(s.n), p: String(s.p) })
          }}
        >
          Adversary: random
        </button>
      </div>
      <p className="muted" style={{ fontSize: '0.85rem', margin: '6px 0 0' }}>
        Amount: {Number.isFinite(amountOf(coins)) ? `${amountOf(coins)}¢` : '?'}
      </p>
      {'error' in result ? (
        <p style={{ color: 'var(--wrong)', fontSize: '0.85rem' }}>{result.error}</p>
      ) : (
        <Stepper key={id} title="The prover massages the adversary's solution" frames={result.frames!} />
      )}
    </div>
  )
}
