import { useMemo, useState } from 'react'
import { RichText } from '../../../components/RichText'
import { Stepper, type Frame } from '../../../components/Stepper'
import { parseCoins, runMakingChange, type ChangeStep } from './makingChange.algo'

const PRESETS = [
  { label: '25, 10, 5, 1 for 92¢ (works)', coins: '25, 10, 5, 1', amount: 92 },
  { label: '4, 3, 1 for 6¢ (fails)', coins: '4, 3, 1', amount: 6 },
  { label: '25, 10, 1 for 30¢ (fails)', coins: '25, 10, 1', amount: 30 },
]

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)

function Coins({ coins, shadeFirst = 0, tone }: { coins: number[]; shadeFirst?: number; tone: 'alg' | 'fairy' }) {
  if (coins.length === 0) return <span className="muted">none yet</span>
  return (
    <span style={{ display: 'inline-flex', flexWrap: 'wrap', gap: 4 }}>
      {coins.map((c, i) => {
        const fromAlg = tone === 'alg' || i < shadeFirst
        return (
          <span
            key={i}
            style={{
              display: 'inline-grid',
              placeItems: 'center',
              minWidth: 30,
              height: 30,
              padding: '0 4px',
              borderRadius: 99,
              fontFamily: 'var(--mono)',
              fontSize: 12,
              background: fromAlg ? 'var(--best)' : 'var(--accent-soft)',
              border: `1.5px solid ${fromAlg ? 'var(--right)' : 'var(--accent)'}`,
            }}
          >
            {c}
          </span>
        )
      })}
    </span>
  )
}

function ChangeView({ step, amount }: { step: ChangeStep; amount: number }) {
  const row = { display: 'grid', gridTemplateColumns: '130px 1fr', gap: 8, alignItems: 'center', marginBottom: 8 } as const
  return (
    <div style={{ minWidth: 300 }}>
      <div style={row}>
        <span className="muted">Amount</span>
        <span>
          {amount}¢, still to make: <b>{step.remaining}¢</b>
        </span>
      </div>
      <div style={row}>
        <span className="muted">Algorithm $A_t$</span>
        <span>
          <Coins coins={step.committed} tone="alg" /> <span className="muted">({step.committed.length} coins, {sum(step.committed)}¢)</span>
        </span>
      </div>
      <div style={row}>
        <span className="muted">Fairy godmother $S_t$</span>
        {step.fairy ? (
          <span>
            <Coins coins={step.fairy} shadeFirst={step.committed.length} tone="fairy" /> <span className="muted">({step.fairy.length} coins)</span>
          </span>
        ) : (
          <span style={{ color: 'var(--wrong)', fontWeight: 600 }}>none: no optimal solution extends $A_t$</span>
        )}
      </div>
      <div style={row}>
        <span className="muted">Best extending $A_t$</span>
        <span style={{ fontFamily: 'var(--mono)' }}>
          {step.potential === Infinity ? 'no valid solution' : `${step.potential} coins`} vs optimum {step.opt === Infinity ? 'none' : `${step.opt} coins`}
        </span>
      </div>
    </div>
  )
}

function caption(step: ChangeStep, prev: ChangeStep | null, amount: number): [string, string] {
  const fairy = step.fairy ? `[${step.fairy.join(', ')}]` : ''
  const broke = prev?.fairy && !step.fairy
  switch (step.kind) {
    case 'init':
      return step.opt === Infinity
        ? ['Initially:', `no set of these coins makes ${amount}¢, so there is nothing to find.`]
        : ['Initially:', `greedy criteria is largest coin first. $A_0 = \\emptyset$, so every optimal solution extends it. She holds $S_0$ = ${fairy}, ${step.opt} coins. Loop invariant holds.`]
    case 'commit':
      if (broke)
        return [
          `Commit to a ${step.coin}¢. Loop invariant broken.`,
          `Every solution that extends $A_t$ needs ${step.potential === Infinity ? 'infinitely many' : step.potential} coins, but the optimum is ${step.opt}. The algorithm burned the last bridge, and the prover cannot massage any $S_{t-1}$ into an optimal $S_t$. This is a counterexample.`,
        ]
      if (!step.fairy) return [`Commit to a ${step.coin}¢.`, 'The loop invariant stays broken: decisions are irrevocable, so the algorithm cannot get back.']
      return [`Commit to a ${step.coin}¢:`, `it does not exceed the ${prev!.remaining}¢ still needed. $S_t$ = ${fairy} extends $A_t$ and uses ${step.opt} coins. Loop invariant holds.`]
    case 'reject':
      return [
        `Reject the next ${step.coin}¢:`,
        `it is more than the ${step.remaining}¢ left. Forced move: her solution extends $A_{t-1}$, so she cannot have it either. $S_t = S_{t-1}$.`,
      ]
    case 'exit':
      if (step.remaining > 0)
        return ['Stuck:', `${step.remaining}¢ left and no coin fits. Greedy found no valid solution${step.opt === Infinity ? ', and none exists.' : `, but one with ${step.opt} coins exists.`}`]
      return step.committed.length === step.opt
        ? ['Exit:', `the coins total ${amount}¢. By the loop invariant an optimal solution extends $A$, and $A$ is full, so $A$ is optimal: ${step.opt} coins.`]
        : ['Exit:', `greedy used ${step.committed.length} coins, but ${step.opt} is possible. Greedy does not work for this coin system.`]
  }
}

function buildChangeFrames(coins: number[], amount: number): Frame[] {
  const steps = runMakingChange(coins, amount)
  return steps.map((step, i) => {
    const [lead, rest] = caption(step, i > 0 ? steps[i - 1] : null, amount)
    return {
      caption: (
        <>
          <b>{lead}</b> <RichText text={rest} />
        </>
      ),
      view: <ChangeView step={step} amount={amount} />,
    }
  })
}

const inputStyle = { font: 'inherit', fontFamily: 'var(--mono)', padding: '6px 14px', border: '1px solid var(--line-strong)', borderRadius: 999, background: 'var(--surface)', color: 'var(--ink)' } as const

export function MakingChangeViz({ preset = 1 }: { preset?: number }) {
  const [coinsText, setCoinsText] = useState(PRESETS[preset].coins)
  const [amountText, setAmountText] = useState(String(PRESETS[preset].amount))
  const result = useMemo(() => {
    try {
      return { frames: buildChangeFrames(parseCoins(coinsText), Number(amountText)), error: null }
    } catch (err) {
      return { frames: null, error: (err as Error).message }
    }
  }, [coinsText, amountText])

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
        {PRESETS.map((p) => (
          <button
            key={p.label}
            onClick={() => {
              setCoinsText(p.coins)
              setAmountText(String(p.amount))
            }}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, fontSize: '0.9rem' }}>
        <label>
          Coins <input value={coinsText} onChange={(e) => setCoinsText(e.target.value)} style={{ ...inputStyle, width: 140 }} />
        </label>
        <label>
          Amount <input value={amountText} inputMode="numeric" onChange={(e) => setAmountText(e.target.value)} style={{ ...inputStyle, width: 70 }} />
        </label>
      </div>
      {result.error && <p style={{ color: 'var(--wrong)' }}>{result.error}</p>}
      {result.frames && <Stepper key={`${coinsText}|${amountText}`} title="Making change: largest coin first" frames={result.frames} />}
    </div>
  )
}
