import { useMemo, useState } from 'react'
import { Stepper, type Frame } from '../../../components/Stepper'
import { RichText } from '../../../components/RichText'
import { GraphSvg, Legend, Swatch, type DrawEdge } from '../../../units/graphs/viz/GraphSvg'
import { childrenOf, exampleTree, layoutTree, nodeName, randomTree, runNumberLeaves, starTree, type LeafStep, type Tree } from './leafWork.algo'

type Mode = 'frame' | 'edge'
const fill = { waiting: 'var(--surface)', onStack: 'var(--reading)', returned: 'var(--best)' } as const

function TreeView({ tree, step, mode }: { tree: Tree; step: LeafStep; mode: Mode }) {
  const kids = childrenOf(tree)
  const { at, width, height } = layoutTree(tree)
  const entered = (v: number) => step.result[v] !== null || step.stack.includes(v)
  const nodes = tree.parents.map((_, v) => ({
    id: nodeName(v),
    ...at[v],
    fill: step.result[v] !== null ? fill.returned : step.stack.includes(v) ? fill.onStack : fill.waiting,
    stroke: step.kind !== 'done' && step.node === v ? 'var(--active-border)' : undefined,
    strokeWidth: step.kind !== 'done' && step.node === v ? 3.5 : undefined,
    note: [mode === 'frame' && entered(v) ? `w=${step.frameWork[v]}` : '', step.result[v] !== null ? `→${step.result[v]}` : ''].filter(Boolean).join(' ') || undefined,
  }))
  const edges: DrawEdge[] = tree.parents.flatMap((p, v) =>
    v === 0
      ? []
      : [
          {
            from: nodeName(p),
            to: nodeName(v),
            label: mode === 'edge' && step.charged[v] ? '1' : undefined,
            color: mode === 'edge' && step.charged[v] ? 'var(--accent)' : 'var(--muted)',
            width: mode === 'edge' && step.charged[v] ? 2.5 : 1.2,
          },
        ],
  )
  const n = tree.parents.length
  const maxKids = Math.max(...kids.map((k) => k.length))
  const total = mode === 'frame' ? step.totalFrame : step.totalEdge
  return (
    <div>
      <Legend>
        <span>
          <Swatch fill={fill.onStack} /> frame on the stack
        </span>
        <span>
          <Swatch fill={fill.returned} /> returned (→ leaves below)
        </span>
        <span>
          {mode === 'frame' ? (
            'w = loop work in that frame'
          ) : (
            <>
              <b style={{ color: 'var(--accent)' }}>━ 1</b> work moved onto the edge
            </>
          )}
        </span>
      </Legend>
      <div style={{ overflowX: 'auto', maxWidth: '100%' }}>
        <GraphSvg nodes={nodes} edges={edges} width={Math.max(width, 120)} height={height} label="Multi-child tree for NumberLeaves" />
      </div>
      <div style={{ fontSize: '0.85rem', display: 'grid', gap: 4, marginTop: 6 }}>
        <span>
          <b>Stack:</b> <code>{step.stack.length ? step.stack.map(nodeName).join(' → ') : 'empty'}</code>
        </span>
        <span style={{ fontWeight: mode === 'frame' ? 700 : 400 }}>Work per frame, running total: {step.totalFrame}</span>
        <span style={{ fontWeight: mode === 'edge' ? 700 : 400 }}>Work on edges, running total: {step.totalEdge}</span>
        <span className="muted">
          <RichText
            text={`${n} nodes, ${n - 1} edges. Naive bound: ${n} frames × up to ${maxKids} work each = ${n * maxKids}, that is $\\Theta(n) \\cdot \\Theta(n) = \\Theta(n^2)$. Actual: ${total}${step.kind === 'done' ? ' = $n - 1$.' : ' so far.'}`}
          />
        </span>
      </div>
    </div>
  )
}

function caption(tree: Tree, step: LeafStep, mode: Mode): string {
  const v = step.node
  const x = nodeName(v)
  const k = childrenOf(tree)[v].length
  const n = tree.parents.length
  if (step.kind === 'done')
    return mode === 'frame'
      ? `Done: ${step.result[0]} leaves. The frames did ${step.totalFrame} work in total, not $n \\cdot n$: only a few frames have many children.`
      : `Done: ${step.result[0]} leaves. Each of the $n - 1 = ${n - 1}$ edges got exactly 1 unit. $\\Theta(1)$ work per edge and $\\Theta(n)$ edges means the total work is $\\Theta(n)$.`
  if (step.kind === 'return')
    return `Frame ${x} returns ${step.result[v]} ${step.result[v] === 1 ? 'leaf' : 'leaves'}${k === 0 ? ' (it has no children, so it is a leaf)' : ', the sum its friends gave it'}. Pop it off the stack.`
  const called = v === 0 ? 'NumberLeaves(root) starts the first stack frame.' : `${nodeName(tree.parents[v])}'s loop calls a friend on child ${x}.`
  if (mode === 'edge')
    return v === 0
      ? `${called} The root has no parent edge. Its loop work will be moved down onto the ${k} edges to its children.`
      : `${called} Move that loop iteration's work onto edge ⟨${nodeName(tree.parents[v])},${x}⟩: it gets 1 unit. Running total ${step.totalEdge}.`
  return `${called} ${x} has ${k} ${k === 1 ? 'child' : 'children'}, so this frame's loop does ${k} work. Running total ${step.totalFrame}.`
}

const presets: { label: string; make: () => Tree }[] = [
  { label: 'Tree a (example)', make: () => exampleTree },
  { label: 'Star tree', make: () => starTree(12) },
  { label: 'Random tree', make: () => randomTree(8 + Math.floor(Math.random() * 7)) },
]

export function LeafWork() {
  const [tree, setTree] = useState<Tree>(exampleTree)
  const [mode, setMode] = useState<Mode>('frame')
  const steps = useMemo(() => runNumberLeaves(tree), [tree])
  const frames: Frame[] = steps.map((s) => ({ caption: <RichText text={caption(tree, s, mode)} />, view: <TreeView tree={tree} step={s} mode={mode} /> }))
  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
        {presets.map((p) => (
          <button key={p.label} onClick={() => setTree(p.make())}>
            {p.label}
          </button>
        ))}
      </div>
      <div role="radiogroup" aria-label="How to count the work" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, fontSize: '0.9rem' }}>
        {(['frame', 'edge'] as const).map((m) => (
          <button key={m} role="radio" aria-checked={mode === m} className={mode === m ? 'primary' : undefined} onClick={() => setMode(m)}>
            {m === 'frame' ? 'Work per frame' : 'Work on the edge into each child'}
          </button>
        ))}
      </div>
      <Stepper key={tree.parents.join(',')} title="NumberLeaves(tree): counting the work" frames={frames} />
    </div>
  )
}
