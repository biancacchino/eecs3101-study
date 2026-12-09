import { useMemo, useState } from 'react'
import { Stepper, type Frame } from '../../../components/Stepper'
import { traceMergeSort, type MergeSortSnapshot, type StackFrame } from './mergeSort.algo'

const DEFAULT = '88 14 98 25 62 52 79 30 23 31'
const MAX = 12

const show = (xs: number[]) => `[${xs.join(' ')}]`

function parse(text: string): number[] | string {
  const parts = text.trim().split(/[\s,]+/).filter(Boolean)
  if (parts.length === 0) return 'Type at least one number.'
  if (parts.length > MAX) return `Keep it to ${MAX} numbers so the tree fits.`
  const nums = parts.map(Number)
  if (nums.some((x) => !Number.isFinite(x))) return 'Only numbers, separated by spaces or commas.'
  return nums
}

const boxStyle = (f: StackFrame, current: boolean): React.CSSProperties => ({
  border: `${current ? 2 : 1}px solid ${current ? 'var(--active-border)' : 'var(--line-strong)'}`,
  background:
    f.status === 'returned' ? 'var(--best)' : f.status === 'friends' ? 'var(--reading)' : f.status === 'active' ? 'var(--active)' : 'transparent',
  borderRadius: 6,
  padding: '4px 4px',
  fontFamily: 'var(--mono)',
  fontSize: '0.78rem',
  lineHeight: 1.35,
  textAlign: 'center',
  minWidth: 0,
})

function TreeView({ snap, n }: { snap: MergeSortSnapshot; n: number }) {
  const current = snap.stack[snap.stack.length - 1]
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${n}, minmax(38px, 1fr))`, gap: 4, minWidth: n * 42 }}>
        {snap.frames.map((f) => (
          <div key={f.id} style={{ ...boxStyle(f, f.id === current), gridColumn: `${f.lo + 1} / ${f.hi + 1}`, gridRow: f.depth + 1 }}>
            <div>{show(f.instance)}</div>
            {f.output && (
              <div style={{ fontWeight: 700 }}>
                {show(f.output)}
                {f.hi - f.lo > 1 && <span style={{ fontWeight: 400 }}> I={f.inversions}</span>}
              </div>
            )}
          </div>
        ))}
      </div>
      <p style={{ margin: '10px 0 0', fontSize: '0.8rem', color: 'var(--muted)' }}>
        Stack of stack frames (bottom to top): {snap.stack.map((id) => show(snap.frames[id].instance)).join(' → ')}
      </p>
      <p style={{ margin: '4px 0 0', fontSize: '0.75rem', color: 'var(--muted)' }}>
        Blue: running now. Yellow: waiting on friends. Green: returned (sorted list, and I = inversions).
      </p>
    </div>
  )
}

function caption(snap: MergeSortSnapshot) {
  const f = snap.frames[snap.step.frameId]
  const me = show(f.instance)
  switch (snap.step.kind) {
    case 'call':
      return snap.step.frameId === 0
        ? `A stack frame is created for my instance ${me}. Precondition: it is a list of numbers. Postcondition: return it sorted (and its number of inversions).`
        : `My boss handed a friend ${me}. That friend is a new stack frame with the same pre and postconditions. He does not know who his boss is.`
    case 'base':
      return `${me} has size 1: sufficiently small, so I solve it myself as a base case. Return ${me}, with 0 inversions.`
    case 'split': {
      const [l, r] = f.friendInstances!
      return `${me} is not a base case. I give ${show(l)} to one friend and ${show(r)} to another. Each is a list (meets the precondition) and smaller. I trust them and do not trace what they do.`
    }
    case 'combine': {
      const [l, r] = snap.step.fromFriends
      const [i1, i2] = snap.step.friendInversions
      return `By magic my friends return ${show(l)} and ${show(r)}, sorted. I merge them into ${show(f.output!)} and return it. Inversions = ${i1} + ${i2} + ${snap.step.crossInversions} across the halves = ${f.inversions}.`
    }
  }
}

export function MergeSortFrames() {
  const [text, setText] = useState(DEFAULT)
  const parsed = parse(text)
  const [input, setInput] = useState<number[]>(() => parse(DEFAULT) as number[])
  if (typeof parsed !== 'string' && parsed.join(' ') !== input.join(' ')) setInput(parsed)

  const frames: Frame[] = useMemo(() => {
    const { snapshots } = traceMergeSort(input)
    return snapshots.map((snap) => ({ caption: caption(snap), view: <TreeView snap={snap} n={input.length} /> }))
  }, [input])

  return (
    <div>
      <label style={{ display: 'block', fontSize: '0.9rem' }}>
        Your instance (up to {MAX} numbers):{' '}
        <input value={text} onChange={(e) => setText(e.target.value)} style={{ width: '100%', maxWidth: 360, fontFamily: 'var(--mono)' }} />
      </label>
      {typeof parsed === 'string' && <p style={{ color: 'var(--wrong)', fontSize: '0.85rem', margin: '4px 0 0' }}>{parsed}</p>}
      <Stepper key={input.join(' ')} title="Merge sort: tree of stack frames" frames={frames} />
    </div>
  )
}
