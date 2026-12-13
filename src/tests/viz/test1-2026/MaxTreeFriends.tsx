import { useMemo, useState, type ReactNode } from 'react'
import { RichText } from '../../../components/RichText'
import { Stepper, type Frame } from '../../../components/Stepper'
import { TREES, TREE_NAMES, jeffView, layout, maxInTree, micromanageTrace, size, type FriendView, type Tree, type TreeName } from './maxTree.algo'

const COL = 42
const ROW = 54
const BOX_W = 32
const BOX_H = 24

/** A whole tree, drawn like Jeff's figure: boxes, and short stubs for empty subtrees. */
function TreeDrawing({ tree, label }: { tree: Tree; label: string }) {
  const { nodes, stubs, width, depth } = layout(tree)
  if (tree === null)
    return (
      <svg viewBox="0 0 120 60" width={120} height={60} role="img" aria-label={label} style={{ display: 'block', margin: '0 auto' }}>
        <text x={60} y={36} textAnchor="middle" fill="currentColor" fontSize={26}>
          ∅
        </text>
      </svg>
    )
  const w = width * COL + 20
  const h = depth * ROW
  const cx = (x: number) => 10 + x * COL + COL / 2
  const cy = (y: number) => 6 + y * ROW + BOX_H / 2
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} role="img" aria-label={label} style={{ display: 'block', margin: '0 auto', fontFamily: 'var(--mono)', fontSize: 13, flex: 'none' }}>
      {nodes.map(
        (n, i) =>
          n.parent && <line key={`e${i}`} x1={cx(n.parent.x)} y1={cy(n.parent.y) + BOX_H / 2} x2={cx(n.x)} y2={cy(n.y) - BOX_H / 2} stroke="var(--muted)" strokeWidth={1.2} />,
      )}
      {stubs.map((s, i) => {
        const dx = s.side === 'left' ? -12 : 12
        return <line key={`s${i}`} x1={cx(s.x) + dx / 2} y1={cy(s.y) + BOX_H / 2} x2={cx(s.x) + dx * 1.4} y2={cy(s.y) + BOX_H / 2 + 12} stroke="var(--line-strong)" strokeWidth={1} />
      })}
      {nodes.map((n, i) => (
        <g key={`n${i}`}>
          <rect x={cx(n.x) - BOX_W / 2} y={cy(n.y) - BOX_H / 2} width={BOX_W} height={BOX_H} fill="var(--surface)" stroke="currentColor" strokeWidth={n.y === 0 ? 2 : 1.2} />
          <text x={cx(n.x)} y={cy(n.y) + 4.5} textAnchor="middle" fill="currentColor" fontWeight={n.y === 0 ? 700 : 400}>
            {n.value}
          </text>
        </g>
      ))}
    </svg>
  )
}

type FriendState = 'given' | 'answered'

function friendLines(f: FriendView, side: 'left' | 'right', state: FriendState): [string, string, string] {
  const what = f.name === 'F' ? 'empty tree, 0 nodes' : f.name ? `tree ${f.name}, ${f.size} nodes` : `${f.size} nodes`
  return [`tree.${side}`, what, state === 'answered' ? `friend says max = ${f.max}` : 'friend: max = ?']
}

/** Our root, with each subtree collapsed into a friend's box. We never draw inside a friend's box. */
function OneLevel({ root, left, right, leftState, rightState, combine }: { root: number; left: FriendView; right: FriendView; leftState: FriendState; rightState: FriendState; combine: boolean }) {
  const W = 320
  const boxW = 148
  const boxH = 64
  const friendBox = (f: FriendView, side: 'left' | 'right', state: FriendState, x: number) => {
    const [l1, l2, l3] = friendLines(f, side, state)
    const answered = state === 'answered'
    return (
      <g>
        <rect x={x} y={70} width={boxW} height={boxH} rx={18} fill={answered ? 'var(--right-soft)' : 'var(--surface)'} stroke={answered ? 'var(--right)' : 'var(--muted)'} strokeDasharray="5 4" strokeWidth={1.4} />
        <text x={x + boxW / 2} y={88} textAnchor="middle" fill="currentColor" fontSize={12} fontWeight={600}>
          {l1}
        </text>
        <text x={x + boxW / 2} y={104} textAnchor="middle" fill="var(--muted)" fontSize={11}>
          {l2}
        </text>
        <text x={x + boxW / 2} y={121} textAnchor="middle" fill="currentColor" fontSize={12} fontWeight={answered ? 700 : 400}>
          {l3}
        </text>
      </g>
    )
  }
  return (
    <svg viewBox={`0 0 ${W} 140`} width={W} height={140} role="img" aria-label="Our root and the two friends' subtrees" style={{ display: 'block', margin: '0 auto', fontFamily: 'var(--mono)', flex: 'none' }}>
      <line x1={W / 2} y1={38} x2={4 + boxW / 2} y2={70} stroke="var(--muted)" strokeWidth={1.2} />
      <line x1={W / 2} y1={38} x2={W - 4 - boxW / 2} y2={70} stroke="var(--muted)" strokeWidth={1.2} />
      <rect x={W / 2 - 22} y={12} width={44} height={26} fill={combine ? 'var(--best)' : 'var(--surface)'} stroke="currentColor" strokeWidth={2} />
      <text x={W / 2} y={30} textAnchor="middle" fill="currentColor" fontWeight={700} fontSize={13}>
        {root}
      </text>
      {friendBox(left, 'left', leftState, 4)}
      {friendBox(right, 'right', rightState, W - 4 - boxW)}
    </svg>
  )
}

const centered = (node: ReactNode) => <div style={{ overflowX: 'auto', display: 'flex', justifyContent: 'safe center' }}>{node}</div>

function friendCaption(f: FriendView, side: 'left' | 'right'): string {
  if (f.name === 'F')
    return `Trust your friend: tree.${side} is the empty tree. Jeff's favorite number is zero, the number of nodes in it. It is a completely valid tree, so we trust a friend: max${side} = 0.`
  const which = f.name ? ` (tree ${f.name} in the figure)` : ''
  return `Trust your friend: tree.${side}${which} is a valid, smaller instance, so by strong induction the friend returns its max: max${side} = ${f.max}. Do not micromanage: we never look inside.`
}

function buildFrames(name: TreeName): Frame[] {
  const tree = TREES[name]
  const v = jeffView(tree)
  const whole = centered(<TreeDrawing tree={tree} label={`Tree ${name}`} />)
  if (v === null)
    return [
      { view: whole, caption: <RichText text={`Our job: our instance is tree ${name}, the empty tree. It meets the precondition: it is a binary tree with zero nodes.`} /> },
      {
        view: whole,
        caption: (
          <RichText text="Base case: zero nodes is sufficiently small, so we solve it ourselves and return the max of the empty set. If values could be negative this would be $-\infty$. All values are $\ge 0$, so 0 suffices: return 0." />
        ),
      },
    ]
  const level = (leftState: FriendState, rightState: FriendState, combine = false) => centered(<OneLevel root={v.root} left={v.left} right={v.right} leftState={leftState} rightState={rightState} combine={combine} />)
  return [
    { view: whole, caption: <RichText text={`Our job: our instance is tree ${name}, with ${v.size} node${v.size === 1 ? '' : 's'}. It meets the precondition (binary tree, values $\\ge 0$). We must return its max, which is ${v.result}.`} /> },
    {
      view: level('given', 'given'),
      caption: <RichText text="Precond ⇒ precond: we give tree.left to one friend and tree.right to another. Jeff's figure says each is a valid binary tree, even if it is the empty tree." />,
    },
    { view: level('answered', 'given'), caption: <RichText text={friendCaption(v.left, 'left')} /> },
    { view: level('answered', 'answered'), caption: <RichText text={friendCaption(v.right, 'right')} /> },
    {
      view: level('answered', 'answered', true),
      caption: (
        <RichText
          text={`Postcond ⇒ postcond: the max of our tree is in the left subtree, the right subtree, or at the root. So it is max(maxleft, maxright, root) = max(${v.left.max}, ${v.right.max}, ${v.root}) = ${v.result}.`}
        />
      ),
    },
    {
      view: level('answered', 'answered', true),
      caption: <RichText text={`Smaller: size is the number of nodes. Ours has ${v.size}. The friends get ${v.left.size} and ${v.right.size}: smaller, because they do not include our root.`} />,
    },
  ]
}

function MicromanageTrace({ tree }: { tree: Tree }) {
  const lines = micromanageTrace(tree)
  return (
    <div style={{ border: '1.5px solid var(--wrong)', background: 'var(--wrong-soft)', borderRadius: 'var(--radius)', padding: '10px 12px', margin: '8px 0' }}>
      <p style={{ margin: '0 0 6px', fontWeight: 700, color: 'var(--wrong)' }}>What NOT to write: this traces inside the friends.</p>
      <p style={{ margin: '0 0 8px', fontSize: 14 }}>Jeff's marker: "The answer gets a very low mark if it micro manages / traces out what the friend does on its subinstances."</p>
      <pre style={{ margin: 0, overflowX: 'auto', fontSize: 12, lineHeight: 1.5 }}>{lines.map((l) => '  '.repeat(l.depth) + l.text).join('\n')}</pre>
    </div>
  )
}

export function MaxTreeFriends({ initial = 'C' }: { initial?: TreeName }) {
  const [name, setName] = useState<TreeName>(initial)
  const [micromanage, setMicromanage] = useState(false)
  const frames = useMemo(() => buildFrames(name), [name])
  const tree = TREES[name]
  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginBottom: 8 }}>
        <span>Tree</span>
        {TREE_NAMES.map((n) => (
          <button key={n} className={n === name ? 'primary' : undefined} aria-pressed={n === name} onClick={() => setName(n)} title={`Tree ${n}: ${size(TREES[n])} nodes, max ${maxInTree(TREES[n])}`}>
            {n}
          </button>
        ))}
      </div>
      <Stepper key={name} title={`MaxInTree(tree ${name}), Jeff's way`} frames={frames} />
      <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 8 }}>
        <input type="checkbox" checked={micromanage} onChange={(e) => setMicromanage(e.target.checked)} />
        Micromanage (what NOT to write)
      </label>
      {micromanage && <MicromanageTrace tree={tree} />}
    </div>
  )
}
