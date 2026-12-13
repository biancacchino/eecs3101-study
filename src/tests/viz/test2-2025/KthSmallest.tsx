import { useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import { Stepper, type Frame } from '../../../components/Stepper'
import { fmtVal, infix, nodes, runSmallest, TREE_PRESETS, type CallRecord, type KthStep, type Tree, type Version } from './kthSmallest.algo'

const COL = 46
const ROW = 58
const R = 15

const pair = (kth: number, n: number) => `⟨${fmtVal(kth)}, ${n}⟩`
const minus = (a: number, b: number) => `${fmtVal(a)} − ${b < 0 ? `(${fmtVal(b)})` : fmtVal(b)}`

type Layout = Map<number, { x: number; y: number; value: number; left: number | null; right: number | null }>

/** x is the node's position in infix order, so the picture reads left to right in the order Smallest counts. */
function layout(tree: Tree): Layout {
  const out: Layout = new Map()
  let i = 0
  const walk = (t: Tree, depth: number) => {
    if (t === null) return
    walk(t.left, depth + 1)
    out.set(t.id, { x: 24 + i++ * COL, y: 22 + depth * ROW, value: t.value, left: t.left?.id ?? null, right: t.right?.id ?? null })
    walk(t.right, depth + 1)
  }
  walk(tree, 0)
  return out
}

function TreeView({ tree, step, k }: { tree: Tree; step: KthStep; k: number }) {
  const pos = layout(tree)
  const order = infix(tree)
  const depth = Math.max(...[...pos.values()].map((p) => p.y))
  const width = 24 * 2 + (order.length - 1) * COL
  const height = depth + 48
  return (
    <div style={{ overflowX: 'auto' }}>
      <svg width={width} height={height} role="img" aria-label="Binary tree, nodes placed in infix order" style={{ display: 'block', fontFamily: 'var(--mono)', fontSize: 12 }}>
        {[...pos.entries()].flatMap(([id, p]) =>
          [p.left, p.right]
            .filter((c): c is number => c !== null)
            .map((c) => <line key={`${id}-${c}`} x1={p.x} y1={p.y} x2={pos.get(c)!.x} y2={pos.get(c)!.y} stroke="var(--line-strong)" />),
        )}
        {[...pos.entries()].map(([id, p]) => {
          const current = step.node === id
          const onStack = step.stack.includes(id)
          const rec = step.done.get(id)
          const fill = current ? 'var(--active)' : rec ? 'var(--surface-2)' : 'var(--surface)'
          const stroke = current ? 'var(--active-border)' : onStack ? 'var(--accent)' : 'var(--line-strong)'
          return (
            <g key={id}>
              <circle cx={p.x} cy={p.y} r={R} fill={fill} stroke={stroke} strokeWidth={current ? 2.5 : onStack ? 1.8 : 1.2} />
              <text x={p.x} y={p.y + 4} textAnchor="middle" fill="currentColor" fontWeight={600}>
                {p.value}
              </text>
              {onStack && (
                <text x={p.x} y={p.y - R - 4} textAnchor="middle" fill="var(--accent)" fontSize={11}>
                  k={fmtVal(step.kOf.get(id)!)}
                </text>
              )}
              {rec && (
                <text x={p.x} y={p.y + R + 13} textAnchor="middle" fill={rec.kth === -Infinity ? 'var(--muted)' : 'var(--right)'} fontSize={10}>
                  {pair(rec.kth, rec.n)}
                </text>
              )}
            </g>
          )
        })}
      </svg>
      <InfixRow order={order} k={k} />
    </div>
  )
}

function InfixRow({ order, k }: { order: number[]; k: number }) {
  const cell: CSSProperties = { width: COL - 6, textAlign: 'center', padding: '3px 0', borderRadius: 6, fontFamily: 'var(--mono)', fontSize: 12 }
  return (
    <div style={{ marginTop: 4 }}>
      <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: 2 }}>infix order (position above, value below)</div>
      <div style={{ display: 'flex', gap: 6, paddingLeft: 24 - (COL - 6) / 2 }}>
        {order.map((v, i) => {
          const hit = i === k - 1
          return (
            <div key={i} style={{ ...cell, border: `1px solid ${hit ? 'var(--right)' : 'var(--line)'}`, background: hit ? 'var(--best)' : 'transparent', fontWeight: hit ? 700 : 400 }}>
              <div style={{ color: 'var(--muted)', fontSize: 10 }}>{i + 1}</div>
              {v}
            </div>
          )
        })}
      </div>
      {k > order.length && <p style={{ fontSize: '0.8rem', color: 'var(--muted)', margin: '4px 0 0' }}>k = {k} is past the end: the answer is −∞.</p>}
    </div>
  )
}

function Vars({ rec, version }: { rec: CallRecord; version: Version }) {
  const rows: [string, ReactNode][] = [
    ['k from boss', fmtVal(rec.kIn)],
    ['left friend', pair(rec.kthLeft, rec.nLeft)],
    [
      version === 'correct' ? 'k = k − n_left' : 'k = k − kth_left',
      <span style={{ color: rec.kAfterLeft !== rec.kAfterLeftCorrect ? 'var(--wrong)' : undefined }}>
        {version === 'correct' ? minus(rec.kIn, rec.nLeft) : minus(rec.kIn, rec.kthLeft)} = {fmtVal(rec.kAfterLeft)}
      </span>,
    ],
    ['k == 1 ?', rec.kAfterLeft === 1 ? `yes, kth_root = ${fmtVal(rec.kthRoot)}` : 'no, kth_root = −∞'],
    ['k − 1 to right', <span style={{ color: rec.kToRight < 1 ? 'var(--warn)' : undefined }}>{fmtVal(rec.kToRight)}</span>],
  ]
  if (!Number.isNaN(rec.n))
    rows.push(['right friend', pair(rec.kthRight, rec.nRight)], ['n', `${rec.nLeft} + 1 + ${rec.nRight} = ${rec.n}`], ['kth = max', `max(${[rec.kthLeft, rec.kthRoot, rec.kthRight].map(fmtVal).join(', ')}) = ${fmtVal(rec.kth)}`])
  const td: CSSProperties = { padding: '2px 8px', borderBottom: '1px solid var(--line)', whiteSpace: 'nowrap' }
  return (
    <table style={{ borderCollapse: 'collapse', fontFamily: 'var(--mono)', fontSize: '0.78rem', marginTop: 8 }}>
      <tbody>
        {rows.map(([name, val]) => (
          <tr key={name}>
            <td style={{ ...td, color: 'var(--muted)' }}>{name}</td>
            <td style={td}>{val}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function caption(step: KthStep, values: Map<number, number>, tree: Tree, k: number, version: Version): [string, string] {
  const v = values.get(step.node)!
  const t = nodes(tree).find((x) => x.id === step.node)!
  switch (step.kind) {
    case 'enter':
      return [
        `My tree is rooted at ${v}, k = ${fmtVal(step.k)}.`,
        t.left
          ? `Give the left friend the subtree rooted at ${t.left.value} with the same k. It is smaller and meets the precondition, so trust him.`
          : 'My left subtree is empty: that friend returns ⟨−∞, 0⟩ (base case).',
      ]
    case 'root': {
      const r = step.rec
      const lead = `Back at ${v}: left friend returns ${pair(r.kthLeft, r.nLeft)}.`
      let rest =
        version === 'correct'
          ? `Move past the left subtree: k = ${minus(r.kIn, r.nLeft)} = ${fmtVal(r.kAfterLeft)}.`
          : `Key as written: k = k − kth_left = ${minus(r.kIn, r.kthLeft)} = ${fmtVal(r.kAfterLeft)}.`
      if (r.kAfterLeft !== r.kAfterLeftCorrect)
        rest += ` Wrong: kth_left is a value, not a count. It should be k − n_left = ${fmtVal(r.kAfterLeftCorrect)}.`
      rest += r.kAfterLeft === 1 ? ` k == 1, so the root is the one: kth_root = ${v}.` : ' k ≠ 1, so kth_root = −∞.'
      rest += ` Move past the root: the right friend gets k − 1 = ${fmtVal(r.kToRight)}.`
      if (r.kToRight < 1) rest += ' (k < 1 breaks his precondition k ≥ 1. He still returns −∞. Unofficial remark.)'
      return [lead, rest]
    }
    case 'return': {
      const r = step.rec
      const lead = `${v} returns ${pair(r.kth, r.n)}.`
      let rest = `Right friend returned ${pair(r.kthRight, r.nRight)}. n = ${r.nLeft} + 1 + ${r.nRight} = ${r.n}. The max picks out the one that is not −∞: kth = ${fmtVal(r.kth)}.`
      if (step.stack.length === 0) {
        const want = infix(tree)[k - 1] ?? -Infinity
        rest +=
          r.kth === want
            ? ` Done: the ${k}th value in infix order is ${fmtVal(want)}.`
            : ` Done, but wrong: the ${k}th value in infix order is ${fmtVal(want)}. The k − kth_left typo broke it at the very first subtraction.`
      }
      return [lead, rest]
    }
  }
}

function buildFrames(tree: Tree, k: number, version: Version): Frame[] {
  const values = new Map(nodes(tree).map((x) => [x.id, x.value]))
  return runSmallest(tree, k, version).steps.map((step) => {
    const [lead, rest] = caption(step, values, tree, k, version)
    return {
      caption: (
        <>
          <b>{lead}</b> {rest}
        </>
      ),
      view: (
        <div>
          <TreeView tree={tree} step={step} k={k} />
          {step.kind !== 'enter' && <Vars rec={step.rec} version={version} />}
        </div>
      ),
    }
  })
}

const inputStyle = { font: 'inherit', fontFamily: 'var(--mono)', padding: '6px 14px', border: '1px solid var(--line-strong)', borderRadius: 999, background: 'var(--surface)', color: 'var(--ink)' } as const

export function KthSmallestViz() {
  const [preset, setPreset] = useState(0)
  const [kText, setKText] = useState('3')
  const [buggy, setBuggy] = useState(false)
  const version: Version = buggy ? 'key-as-written' : 'correct'
  const tree = TREE_PRESETS[preset].tree
  const result = useMemo(() => {
    try {
      const k = Number(kText)
      return { frames: buildFrames(tree, k, version), k, error: null }
    } catch (err) {
      return { frames: null, k: 0, error: (err as Error).message }
    }
  }, [tree, kText, version])

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
        {TREE_PRESETS.map((p, i) => (
          <button key={p.label} onClick={() => setPreset(i)} aria-pressed={i === preset} className={i === preset ? 'primary' : undefined}>
            {p.label}
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center', fontSize: '0.9rem' }}>
        <label>
          k <input value={kText} inputMode="numeric" onChange={(e) => setKText(e.target.value)} style={{ ...inputStyle, width: 70 }} />
        </label>
        <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
          <input type="checkbox" checked={buggy} onChange={(e) => setBuggy(e.target.checked)} />
          Jeff's key as written (k − kth_left)
        </label>
      </div>
      {result.error && <p style={{ color: 'var(--wrong)' }}>{result.error}</p>}
      {result.frames && (
        <Stepper key={`${preset}|${kText}|${version}`} title={buggy ? 'Smallest(tree, k), key as written' : 'Smallest(tree, k), corrected'} frames={result.frames} />
      )}
    </div>
  )
}
