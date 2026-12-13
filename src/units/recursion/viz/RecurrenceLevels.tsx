import { useMemo, useState } from 'react'
import { Stepper, type Frame } from '../../../components/Stepper'
import { RichText } from '../../../components/RichText'
import { fmtExp, recurrenceTree, type RecurrenceTree } from './recurrence.algo'

const num = (x: number) => (x >= 1e6 ? x.toExponential(2) : Number.isInteger(x) ? String(x) : x.toFixed(2))

function Levels({ tree, shown }: { tree: RecurrenceTree; shown: number }) {
  const max = Math.max(...tree.levels.map((l) => l.levelWork))
  const cell: React.CSSProperties = { padding: '3px 8px', borderBottom: '1px solid var(--line-strong)', textAlign: 'right', whiteSpace: 'nowrap' }
  return (
    <table style={{ borderCollapse: 'collapse', fontFamily: 'var(--mono)', fontSize: '0.8rem', fontVariantNumeric: 'tabular-nums' }}>
      <thead>
        <tr style={{ color: 'var(--muted)' }}>
          <th style={cell}>level</th>
          <th style={cell}>size</th>
          <th style={cell}># frames</th>
          <th style={cell}>level work</th>
          <th style={{ ...cell, textAlign: 'left', minWidth: 90 }}></th>
          <th style={cell}>work/frame</th>
        </tr>
      </thead>
      <tbody>
        {tree.levels.slice(0, shown).map((l) => {
          const isMax = l.levelWork === max
          return (
            <tr key={l.level}>
              <td style={cell}>{l.level === tree.levels.length - 1 ? `${l.level} (base)` : l.level}</td>
              <td style={cell}>{num(l.size)}</td>
              <td style={cell}>{num(l.frames)}</td>
              <td style={{ ...cell, fontWeight: isMax ? 700 : 400 }}>{num(l.levelWork)}</td>
              <td style={{ ...cell, textAlign: 'left' }}>
                <div
                  style={{
                    height: 12,
                    width: `${Math.max(2, (100 * l.levelWork) / max)}%`,
                    background: isMax ? 'var(--accent)' : 'var(--active-border)',
                    opacity: isMax ? 1 : 0.55,
                    borderRadius: 3,
                  }}
                />
              </td>
              <td style={cell}>{num(l.workPerFrame)}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

function buildFrames(tree: RecurrenceTree, a: number, b: number, c: number): Frame[] {
  const h = tree.levels.length - 1
  const frames: Frame[] = tree.levels.map((l) => {
    const text =
      l.level === 0
        ? `Level 0 is me, the top stack frame. My instance has size $n = ${num(tree.n)}$ and I personally do $n^{${fmtExp(c)}} = ${num(l.levelWork)}$ work.`
        : l.level === h
          ? `Level ${h} is the base cases: $a^h = n^{\\log a/\\log b} = ${num(l.frames)}$ of them, each doing constant work. Total ${num(l.levelWork)}.`
          : `Level ${l.level}: $a^{${l.level}} = ${num(l.frames)}$ friends, each with size $n/b^{${l.level}} = ${num(l.size)}$ doing ${num(l.workPerFrame)} work. Level total ${num(l.levelWork)}.`
    return { caption: <RichText text={text} />, view: <Levels tree={tree} shown={l.level + 1} /> }
  })
  const cmp = `$\\log a/\\log b = \\log ${a}/\\log ${b} = ${fmtExp(tree.baseExponent)}$ vs $c = ${fmtExp(c)}$.`
  const verdict =
    tree.dominates === 'top'
      ? `${cmp} $c$ is bigger, so the level sums shrink geometrically going down: the top level dominates. $T(n) = ${tree.answer}$.`
      : tree.dominates === 'base'
        ? `${cmp} $\\log a/\\log b$ is bigger, so the level sums grow geometrically going down: the base cases dominate. $T(n) = ${tree.answer}$.`
        : `${cmp} Equal, so every level does about the same work and there are $\\Theta(\\log n)$ levels: $T(n) = ${tree.answer}$.`
  frames.push({ caption: <RichText text={verdict} />, view: <Levels tree={tree} shown={tree.levels.length} /> })
  return frames
}

function NumberField({ label, value, set, step, min }: { label: string; value: number; set: (x: number) => void; step: number; min: number }) {
  return (
    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.9rem' }}>
      {label}
      <input type="number" value={value} step={step} min={min} onChange={(e) => set(Number(e.target.value))} style={{ width: 64 }} />
    </label>
  )
}

export function RecurrenceLevels({ initial = { a: 4, b: 2, c: 1, h: 5 } }: { initial?: { a: number; b: number; c: number; h: number } }) {
  const [a, setA] = useState(initial.a)
  const [b, setB] = useState(initial.b)
  const [c, setC] = useState(initial.c)
  const [h, setH] = useState(initial.h)

  const result = useMemo(() => {
    try {
      if (h > 12) throw new Error('Keep the height at 12 or less.')
      const tree = recurrenceTree(a, b, c, h)
      return { frames: buildFrames(tree, a, b, c) }
    } catch (e) {
      return { error: (e as Error).message }
    }
  }, [a, b, c, h])

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <NumberField label="a (friends)" value={a} set={setA} step={1} min={1} />
        <NumberField label="b (shrink)" value={b} set={setB} step={0.5} min={1.5} />
        <NumberField label="c (my work n^c)" value={c} set={setC} step={0.5} min={0} />
        <NumberField label="height" value={h} set={setH} step={1} min={1} />
      </div>
      <p style={{ fontSize: '0.85rem', margin: '6px 0 0' }}>
        <RichText text={`$T(n) = ${a}\\,T(n/${b}) + n^{${c}}$ with $n = b^{height}$, so the bottom level has size 1.`} />
      </p>
      {'error' in result ? (
        <p style={{ color: 'var(--wrong)', fontSize: '0.85rem' }}>{result.error}</p>
      ) : (
        <Stepper key={`${a}-${b}-${c}-${h}`} title="Recursion tree: work per level" frames={result.frames!} />
      )}
    </div>
  )
}
