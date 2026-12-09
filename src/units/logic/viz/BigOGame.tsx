import { useState, type ReactNode } from 'react'
import { Stepper, type Frame } from '../../../components/Stepper'
import { RichText } from '../../../components/RichText'
import {
  findGrowthFunction,
  formatLog2,
  formatN,
  growthFunctions,
  playBigOGame,
  winningProverMove,
  type GrowthFunction,
} from './bigOGame.algo'

type MoveBox = { quantifier: string; who: 'Prover' | 'Adversary' | 'Check'; value: string }

function MoveRow({ boxes, active }: { boxes: MoveBox[]; active: number }) {
  return (
    <div style={{ display: 'flex', gap: 8, minWidth: 'max-content' }}>
      {boxes.map((box, i) => {
        const isActive = i === active
        const color = box.who === 'Prover' ? 'var(--right)' : box.who === 'Adversary' ? 'var(--wrong)' : 'var(--muted)'
        return (
          <div
            key={i}
            style={{
              border: `2px solid ${isActive ? 'var(--active-border)' : 'var(--line-strong)'}`,
              background: isActive ? 'var(--active)' : 'transparent',
              borderRadius: 8,
              padding: '6px 10px',
              minWidth: 96,
              textAlign: 'center',
            }}
          >
            <div>
              <RichText text={`$${box.quantifier}$`} />
            </div>
            <div style={{ fontSize: '0.8rem', color, fontWeight: 600 }}>{box.who}</div>
            <div style={{ fontSize: '0.9rem', minHeight: '1.6em' }}>{box.value ? <RichText text={`$${box.value}$`} /> : '?'}</div>
          </div>
        )
      })}
    </div>
  )
}

function buildFrames(f: GrowthFunction, g: GrowthFunction, c: number, n0: number): Frame[] {
  const result = playBigOGame(f, g, c, n0)
  const nTex = formatN(result.adversaryN)
  const fTex = formatLog2(result.log2F)
  const boundTex = formatLog2(result.log2Bound)
  const holds = result.proverWins
  const empty: MoveBox[] = [
    { quantifier: '\\exists c > 0', who: 'Prover', value: '' },
    { quantifier: '\\exists n_0', who: 'Prover', value: '' },
    { quantifier: '\\forall n \\ge n_0', who: 'Adversary', value: '' },
    { quantifier: 'f(n) \\le c \\cdot g(n)', who: 'Check', value: '' },
  ]
  const filled = (count: number): MoveBox[] =>
    empty.map((box, i) => {
      if (i >= count) return box
      const values = [`c = ${c}`, `n_0 = ${n0}`, `n = ${nTex}`, holds ? '\\checkmark' : '\\times']
      return { ...box, value: values[i] }
    })
  const claim = `$${f.tex} \\in O(${g.tex})$ means $\\exists c > 0\\ \\exists n_0\\ \\forall n \\ge n_0:\\ ${f.tex} \\le c \\cdot ${g.tex}$`
  const view = (count: number, active: number, extra?: ReactNode) => (
    <div>
      <p style={{ margin: '0 0 10px' }}>
        <RichText text={claim} />
      </p>
      <MoveRow boxes={filled(count)} active={active} />
      {extra}
    </div>
  )

  // Captions are math strings here and become RichText at the end.
  const frames: { caption: string; view: ReactNode }[] = [
    {
      caption: 'Read the statement left to right. Each quantifier is one move. $\\exists$: the prover picks. $\\forall$: the adversary picks. Each player sees every earlier move.',
      view: view(0, -1),
    },
    {
      caption: `$\\exists c$: the prover picks the constant $c = ${c}$. She wants $c$ big enough to cover $f$.`,
      view: view(1, 0),
    },
    {
      caption: `$\\exists n_0$: the prover picks $n_0 = ${n0}$. From here on, small $n$ do not count.`,
      view: view(2, 1),
    },
    {
      caption: result.proverWins
        ? `$\\forall n \\ge n_0$: the adversary knows $c$ and $n_0$ and looks for an $n \\ge ${n0}$ that breaks the bound. He finds none. His best try is $n = ${nTex}$, where $f/g$ is largest.`
        : `$\\forall n \\ge n_0$: the adversary knows $c$ and $n_0$ and picks the worst case for the prover: $n = ${nTex}$.`,
      view: view(3, 2),
    },
    {
      caption: result.proverWins
        ? `Check: $f(n) = ${fTex} \\le ${boundTex} = c \\cdot g(n)$. The prover wins this game.`
        : `Check: $f(n) = ${fTex} > ${boundTex} = c \\cdot g(n)$. The adversary wins this game.`,
      view: view(4, 3),
    },
  ]

  const better = winningProverMove(f, g)
  let verdict: string
  if (result.statementTrue && result.proverWins) {
    verdict = `The statement is true and the prover played well. On a test, the adversary's $n$ is arbitrary, so you show $f(n) \\le ${c} \\cdot g(n)$ for every $n \\ge ${n0}$ with algebra, not by trying values.`
  } else if (result.statementTrue && better) {
    verdict = `The statement is true, but the prover played badly. A winning move is $c = ${better.c}$, $n_0 = ${better.n0}$. Losing one game does not make a $\\exists$ statement false. The prover only needs one good move.`
  } else {
    verdict = `The statement is false. $f$ grows faster than $g$, so for any $c$ and $n_0$ the adversary can go far enough out. The negation is $\\forall c\\ \\forall n_0\\ \\exists n \\ge n_0:\\ f(n) > c \\cdot g(n)$, and in it the roles swap.`
  }
  frames.push({
    caption: verdict,
    view: view(4, -1, (
      <p style={{ margin: '10px 0 0', fontWeight: 600, color: result.statementTrue ? 'var(--right)' : 'var(--wrong)' }}>
        <RichText text={result.statementTrue ? `$${f.tex} \\in O(${g.tex})$ is true` : `$${f.tex} \\in O(${g.tex})$ is false`} />
      </p>
    )),
  })
  return frames.map((frame) => ({ ...frame, caption: <RichText text={frame.caption} /> }))
}

function parseInput(cText: string, n0Text: string): { c: number; n0: number } | string {
  const c = Number(cText)
  const n0 = Number(n0Text)
  if (!(c > 0 && c <= 1000)) return 'Pick c with 0 < c ≤ 1000.'
  if (!Number.isInteger(n0) || n0 < 1 || n0 > 1_000_000) return 'Pick a whole number n0 from 1 to 1000000.'
  return { c, n0 }
}

export function BigOGame() {
  const [fId, setFId] = useState('3n2+5n')
  const [gId, setGId] = useState('n2')
  const [cText, setCText] = useState('3')
  const [n0Text, setN0Text] = useState('1')
  const parsed = parseInput(cText, n0Text)
  const f = findGrowthFunction(fId)
  const g = findGrowthFunction(gId)

  const select = (value: string, onChange: (v: string) => void, label: string) => (
    <label style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {growthFunctions.map((fn) => (
          <option key={fn.id} value={fn.id}>
            {fn.id}
          </option>
        ))}
      </select>
    </label>
  )
  const numberInput = (value: string, onChange: (v: string) => void, label: string) => (
    <label style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
      {label}
      <input value={value} onChange={(e) => onChange(e.target.value)} inputMode="numeric" style={{ width: '5.5em' }} />
    </label>
  )

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 16px', alignItems: 'center' }}>
        {select(fId, setFId, 'f(n) =')}
        {select(gId, setGId, 'g(n) =')}
        {numberInput(cText, setCText, 'prover c =')}
        {numberInput(n0Text, setN0Text, 'prover n0 =')}
      </div>
      {typeof parsed === 'string' ? (
        <p style={{ color: 'var(--wrong)' }}>{parsed}</p>
      ) : (
        <Stepper
          key={`${fId}|${gId}|${parsed.c}|${parsed.n0}`}
          title="Prover vs adversary: is f in O(g)?"
          frames={buildFrames(f, g, parsed.c, parsed.n0)}
        />
      )}
    </div>
  )
}
