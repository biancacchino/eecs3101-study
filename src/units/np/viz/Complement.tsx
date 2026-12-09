import { useMemo, useState, type ReactNode } from 'react'
import { Stepper, type Frame } from '../../../components/Stepper'
import { complementGraph, coversAllEdges, isCliqueIn, maxIndependentSet, parseSimpleGraph, type SimpleGraph } from './sat-reduction.algo.ts'

const SIZE = 220
const RADIUS = 80
const NODE_RADIUS = 15

function position(v: number, n: number) {
  const angle = -Math.PI / 2 + ((v - 1) * 2 * Math.PI) / n
  return { x: SIZE / 2 + RADIUS * Math.cos(angle), y: SIZE / 2 + RADIUS * Math.sin(angle) }
}

function Picture({ graph, chosen, chosenLook, label }: { graph: SimpleGraph; chosen: number[]; chosenLook: 'best' | 'cover'; label: string }) {
  const nodes = Array.from({ length: graph.n }, (_, i) => i + 1)
  return (
    <figure style={{ margin: 0 }}>
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={label} style={{ display: 'block' }}>
        {graph.edges.map(([a, b]) => {
          const p = position(a, graph.n)
          const q = position(b, graph.n)
          const inside = chosen.includes(a) && chosen.includes(b)
          return (
            <line
              key={`${a}-${b}`}
              x1={p.x}
              y1={p.y}
              x2={q.x}
              y2={q.y}
              stroke={inside ? 'var(--right)' : 'currentColor'}
              strokeWidth={inside ? 3 : 1.5}
            />
          )
        })}
        {nodes.map((v) => {
          const p = position(v, graph.n)
          const on = chosen.includes(v)
          return (
            <g key={v}>
              <circle
                cx={p.x}
                cy={p.y}
                r={NODE_RADIUS}
                fill={on ? (chosenLook === 'best' ? 'var(--best)' : 'var(--reading)') : 'var(--surface)'}
                stroke={on ? (chosenLook === 'best' ? 'var(--right)' : 'var(--warn)') : 'currentColor'}
                strokeWidth={on ? 3 : 1.5}
              />
              <text x={p.x} y={p.y + 5} textAnchor="middle" fontSize="13" fill="currentColor">
                {v}
              </text>
            </g>
          )
        })}
      </svg>
      <figcaption style={{ fontSize: '0.85rem', color: 'var(--muted)', textAlign: 'center' }}>{label}</figcaption>
    </figure>
  )
}

const setText = (set: number[]) => `{${set.join(', ')}}`

function buildComplementFrames(graph: SimpleGraph): Frame[] {
  const independent = maxIndependentSet(graph)
  const rest = Array.from({ length: graph.n }, (_, i) => i + 1).filter((v) => !independent.includes(v))
  const complement = complementGraph(graph)
  const k = independent.length
  if (!coversAllEdges(graph, rest) || !isCliqueIn(complement, independent)) throw new Error('Complement identity failed; this is a bug.')

  const row = (...children: ReactNode[]) => <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>{children}</div>
  return [
    {
      caption: <>Instance: graph G with n = {graph.n} nodes. An independent set is a set of nodes with no edge between any two of them.</>,
      view: row(<Picture key="g" graph={graph} chosen={[]} chosenLook="best" label="G" />),
    },
    {
      caption: (
        <>
          A largest independent set (brute force over all 2^{graph.n} subsets): S = {setText(independent)}, so k = {k}. No edge has both ends in S.
        </>
      ),
      view: row(<Picture key="g" graph={graph} chosen={independent} chosenLook="best" label={`G, S = ${setText(independent)}`} />),
    },
    {
      caption: (
        <>
          S is independent ⇔ no edge has both ends in S ⇔ every edge has an end in V − S ⇔ V − S = {setText(rest)} is a vertex cover. So ⟨G, k⟩ ∈ IS ⇔ ⟨G,
          n − k⟩ = ⟨G, {graph.n - k}⟩ ∈ VC.
        </>
      ),
      view: row(<Picture key="g" graph={graph} chosen={rest} chosenLook="cover" label={`G, cover V − S = ${setText(rest)}`} />),
    },
    {
      caption: (
        <>
          InstanceMap for Clique: flip every edge to get the complement graph Ḡ. Pairs in S had no edge in G, so they all have one in Ḡ: S is a clique. So
          ⟨G, k⟩ ∈ IS ⇔ ⟨Ḡ, k⟩ ∈ Clique.
        </>
      ),
      view: row(
        <Picture key="g" graph={graph} chosen={independent} chosenLook="best" label="G" />,
        <Picture key="gc" graph={complement} chosen={independent} chosenLook="best" label="Ḡ (complement)" />,
      ),
    },
    {
      caption: (
        <>
          Both maps are poly time (swap k with n − k, or flip the edges) and send yes to yes and no to no. So IS, VC and Clique all reduce to each other.
          3-SAT ≤ IS makes IS NP-complete, so the other two are as well.
        </>
      ),
      view: row(
        <Picture key="g" graph={graph} chosen={independent} chosenLook="best" label="IS in G" />,
        <Picture key="c" graph={graph} chosen={rest} chosenLook="cover" label="VC in G" />,
        <Picture key="gc" graph={complement} chosen={independent} chosenLook="best" label="Clique in Ḡ" />,
      ),
    },
  ]
}

export function Complement() {
  const [text, setText] = useState('1-2, 2-3, 3-1, 3-4, 4-5, 5-6, 6-4')
  const result = useMemo(() => {
    try {
      return { frames: buildComplementFrames(parseSimpleGraph(text)) }
    } catch (error) {
      return { error: (error as Error).message }
    }
  }, [text])
  return (
    <div>
      <label style={{ display: 'block', fontSize: '0.9rem' }}>
        Edges (nodes 1 to 8, like 1-2, 2-3):
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
          style={{ display: 'block', width: '100%', fontFamily: 'var(--mono)', padding: '6px 8px', marginTop: 4 }}
        />
      </label>
      {'error' in result ? (
        <p style={{ color: 'var(--wrong)' }}>{result.error}</p>
      ) : (
        <Stepper key={text} title="Independent Set, Vertex Cover, Clique" frames={result.frames} />
      )}
    </div>
  )
}
