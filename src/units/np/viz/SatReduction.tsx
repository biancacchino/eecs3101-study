import { useMemo, useState, type ReactNode } from 'react'
import { Stepper, type Frame } from '../../../components/Stepper'
import {
  assignmentToIndependentSet,
  assignmentToVertexCover,
  clauseNodeId,
  clauseText,
  findIndependentSet,
  findSatisfyingAssignment,
  findVertexCover,
  independentSetToAssignment,
  literalIsTrue,
  literalText,
  maxIndependentSetSize,
  parseFormula,
  satToIndependentSet,
  satToVertexCover,
  variableNodeId,
  variablesOf,
  vertexCoverToAssignment,
  type Assignment,
  type Formula,
  type Graph,
  type GraphEdge,
} from './sat-reduction.algo.ts'

type Mode = 'is' | 'vc'
type Point = { x: number; y: number }
type NodeLook = 'hidden' | 'plain' | 'new' | 'chosen'
type EdgeLook = 'hidden' | 'plain' | 'new'

const NODE_RADIUS = 17

// ---------- Layout ----------

function trianglePoints(center: number, top: number, size: number): Point[] {
  if (size === 1) return [{ x: center, y: top + 35 }]
  if (size === 2) return [{ x: center - 36, y: top + 35 }, { x: center + 36, y: top + 35 }]
  return [{ x: center, y: top }, { x: center - 38, y: top + 68 }, { x: center + 38, y: top + 68 }]
}

function layout(formula: Formula, mode: Mode): { positions: Map<string, Point>; width: number; height: number; clauseTop: number } {
  const positions = new Map<string, Point>()
  const variables = variablesOf(formula)
  const clauseTop = mode === 'vc' ? 130 : 30 + 22 * Math.max(0, formula.length - 1)
  formula.forEach((clause, j) => trianglePoints(70 + j * 120, clauseTop, clause.length).forEach((p, i) => positions.set(clauseNodeId(j, i), p)))
  if (mode === 'vc') {
    variables.forEach((variable, v) => {
      positions.set(variableNodeId(variable, true), { x: 40 + v * 105, y: 40 })
      positions.set(variableNodeId(variable, false), { x: 84 + v * 105, y: 40 })
    })
  }
  const width = Math.max(20 + formula.length * 120, mode === 'vc' ? 30 + variables.length * 105 : 0)
  const height = mode === 'vc' ? clauseTop + 100 : clauseTop + 100 + 22 * Math.max(0, formula.length - 1)
  return { positions, width, height, clauseTop }
}

// ---------- Drawing ----------

const edgeStroke: Record<GraphEdge['kind'], string> = {
  clause: 'currentColor',
  conflict: 'var(--wrong)',
  variable: 'var(--accent)',
  link: 'var(--muted)',
}

function GraphPicture({
  graph,
  formula,
  mode,
  nodeLook,
  edgeLook,
}: {
  graph: Graph
  formula: Formula
  mode: Mode
  nodeLook: (id: string) => NodeLook
  edgeLook: (edge: GraphEdge) => EdgeLook
}) {
  const { positions, width, height, clauseTop } = layout(formula, mode)
  const edgePath = (edge: GraphEdge) => {
    const a = positions.get(edge.from)!
    const b = positions.get(edge.to)!
    if (edge.kind !== 'conflict') return `M ${a.x} ${a.y} L ${b.x} ${b.y}`
    // Arc conflict edges below the triangles so they do not run through them.
    const span = Math.abs(b.x - a.x) / 120
    if (a.y === clauseTop && b.y === clauseTop) return `M ${a.x} ${a.y} Q ${(a.x + b.x) / 2} ${clauseTop - 30 - 22 * span} ${b.x} ${b.y}`
    const bottom = clauseTop + 90 + 22 * span
    return `M ${a.x} ${a.y} Q ${(a.x + b.x) / 2} ${bottom + 30} ${b.x} ${b.y}`
  }
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Reduction graph" style={{ display: 'block' }}>
      {graph.edges.map((edge, i) => {
        const look = edgeLook(edge)
        if (look === 'hidden') return null
        return (
          <path
            key={i}
            d={edgePath(edge)}
            fill="none"
            stroke={look === 'new' ? 'var(--active-border)' : edgeStroke[edge.kind]}
            strokeWidth={look === 'new' ? 3 : edge.kind === 'variable' ? 3 : 1.5}
            strokeDasharray={edge.kind === 'conflict' ? '5 4' : undefined}
            opacity={edge.kind === 'link' && look !== 'new' ? 0.7 : 1}
          />
        )
      })}
      {graph.nodes.map((node) => {
        const look = nodeLook(node.id)
        if (look === 'hidden') return null
        const p = positions.get(node.id)!
        return (
          <g key={node.id}>
            <circle
              cx={p.x}
              cy={p.y}
              r={NODE_RADIUS}
              fill={look === 'chosen' ? 'var(--best)' : 'var(--surface)'}
              stroke={look === 'chosen' ? 'var(--right)' : look === 'new' ? 'var(--active-border)' : 'currentColor'}
              strokeWidth={look === 'plain' ? 1.5 : 3}
            />
            <text x={p.x} y={p.y + 5} textAnchor="middle" fontSize="13" fill="currentColor" fontFamily="var(--mono)">
              {node.label}
            </text>
          </g>
        )
      })}
      {formula.map((_, j) => (
        <text key={j} x={70 + j * 120} y={height - 4} textAnchor="middle" fontSize="11" fill="var(--muted)">
          {`C${j + 1}`}
        </text>
      ))}
    </svg>
  )
}

/** The formula, with true literals marked green and false ones struck through when an assignment is known. */
function FormulaLine({ formula, assignment }: { formula: Formula; assignment?: Assignment }) {
  return (
    <p style={{ margin: '0 0 8px', fontFamily: 'var(--mono)', fontSize: '0.9rem', lineHeight: 1.8 }}>
      {formula.map((clause, j) => (
        <span key={j}>
          {j > 0 && ' ∧ '}(
          {clause.map((literal, i) => {
            const truth = assignment ? literalIsTrue(literal, assignment) : undefined
            return (
              <span key={i}>
                {i > 0 && ' ∨ '}
                <span
                  style={{
                    background: truth ? 'var(--best)' : undefined,
                    color: truth === false ? 'var(--muted)' : undefined,
                    textDecoration: truth === false ? 'line-through' : undefined,
                    padding: '0 2px',
                    borderRadius: 3,
                  }}
                >
                  {literalText(literal)}
                </span>
              </span>
            )
          })}
          )
        </span>
      ))}
    </p>
  )
}

function assignmentText(assignment: Assignment): string {
  return Object.keys(assignment)
    .sort()
    .map((variable) => `${variable}=${assignment[variable] ? 'T' : 'F'}`)
    .join(', ')
}

function labelsOf(graph: Graph, chosen: Set<string>): string {
  return graph.nodes.filter((node) => chosen.has(node.id)).map((node) => node.label).join(', ')
}

// ---------- Frames ----------

/** Runs the reduction on `formula` and returns one frame per step of the proof. */
function buildReductionFrames(formula: Formula, mode: Mode): Frame[] {
  const { graph, k } = mode === 'is' ? satToIndependentSet(formula) : satToVertexCover(formula)
  const variables = variablesOf(formula)
  const oracleName = mode === 'is' ? 'Independent Set' : 'Vertex Cover'
  const frames: Frame[] = []

  // Instance map is built up in stages. `visibleKinds` says which edge kinds are drawn so far.
  const visibleNodes = new Set<string>()
  const visibleKinds = new Set<GraphEdge['kind']>()
  const shownClauses = new Set<number>()

  const push = (caption: ReactNode, options: { newNodes?: Set<string>; newEdge?: (e: GraphEdge) => boolean; chosen?: Set<string>; assignment?: Assignment; note?: ReactNode }) => {
    const nodes = new Set(visibleNodes)
    const kinds = new Set(visibleKinds)
    const clauses = new Set(shownClauses)
    const visible = (edge: GraphEdge) =>
      kinds.has(edge.kind) && (edge.kind === 'clause' ? clauses.has(Number(edge.from.slice(1).split('.')[0])) : nodes.has(edge.from) && nodes.has(edge.to))
    frames.push({
      caption,
      view: (
        <div>
          <FormulaLine formula={formula} assignment={options.assignment} />
          {options.note && <p style={{ margin: '0 0 8px', fontSize: '0.9rem' }}>{options.note}</p>}
          <GraphPicture
            graph={graph}
            formula={formula}
            mode={mode}
            nodeLook={(id) => (!nodes.has(id) ? 'hidden' : options.chosen?.has(id) ? 'chosen' : options.newNodes?.has(id) ? 'new' : 'plain')}
            edgeLook={(edge) => (!visible(edge) ? 'hidden' : options.newEdge?.(edge) ? 'new' : 'plain')}
          />
        </div>
      ),
    })
  }

  push(
    <>
      Step 0 (overview): to show {oracleName} is NP-hard, prove 3-SAT ≤ {oracleName}. GIVEN an oracle for {oracleName}, BUILD an algorithm for
      3-SAT. Here is <b>I_alg</b>, the 3-SAT instance our algorithm was handed.
    </>,
    {},
  )

  if (mode === 'vc') {
    variables.forEach((variable) => {
      visibleNodes.add(variableNodeId(variable, true))
      visibleNodes.add(variableNodeId(variable, false))
    })
    visibleKinds.add('variable')
    push(
      <>
        InstanceMap, variables: for each variable x add an edge xT to xF. To cover it, a T or an F vertex must be taken. k will be too small to take
        both, so x is true or false, not both.
      </>,
      { newNodes: new Set(visibleNodes), newEdge: (e) => e.kind === 'variable' },
    )
  }

  visibleKinds.add('clause')
  formula.forEach((clause, j) => {
    const added = new Set(clause.map((_, i) => clauseNodeId(j, i)))
    added.forEach((id) => visibleNodes.add(id))
    shownClauses.add(j)
    push(
      mode === 'is' ? (
        <>
          InstanceMap, clause C{j + 1} = {clauseText(clause)}: one node per literal, joined in a triangle. An independent set can take at most one
          node from it, meaning "this literal satisfies the clause".
        </>
      ) : (
        <>
          InstanceMap, clause C{j + 1} = {clauseText(clause)}: a triangle of its literals. Covering a triangle needs two of its vertices. k will be too
          small to take all three.
        </>
      ),
      { newNodes: added, newEdge: (e) => e.kind === 'clause' && added.has(e.from) },
    )
  })

  if (mode === 'is') {
    visibleKinds.add('conflict')
    const conflictCount = graph.edges.filter((e) => e.kind === 'conflict').length
    push(
      <>
        InstanceMap, contradictions: add an edge (dashed) between every x and ¬x in different clauses, {conflictCount} edge{conflictCount === 1 ? '' : 's'}
        {' '}here. An independent set can never take both, so the literals it picks are consistent with one assignment.
      </>,
      { newEdge: (e) => e.kind === 'conflict' },
    )
  } else {
    visibleKinds.add('link')
    push(
      <>
        InstanceMap, clause to variable edges: join each clause node to the variable vertex that makes that literal true (a to aT, ¬b to bF). The one
        clause node not taken must have this edge covered by the assignment, so that literal satisfies the clause.
      </>,
      { newEdge: (e) => e.kind === 'link' },
    )
  }

  push(
    mode === 'is' ? (
      <>
        Set k = #clauses = {k}. Now <b>I_oracle</b> = ⟨G, {k}⟩: "does G have an independent set of size {k}?" Algorithm: give I_oracle to the oracle and
        return the same answer.
      </>
    ) : (
      <>
        Set k = #var + 2·#clauses = {variables.length} + {k - variables.length} = {k}, one per variable and two per clause. <b>I_oracle</b> = ⟨G, {k}⟩:
        "can {k} vertices cover every edge?" Give it to the oracle and return the same answer.
      </>
    ),
    {},
  )

  const assignment = findSatisfyingAssignment(formula)

  if (assignment) {
    // Oracle direction: the oracle hands back some solution, and the SolutionMap turns it into a satisfying assignment.
    const oracleSolution = mode === 'is' ? findIndependentSet(graph, k) : findVertexCover(graph, k)
    if (!oracleSolution) throw new Error('Reduction bug: formula is satisfiable but the oracle instance has no solution.')
    const mapped = mode === 'is' ? independentSetToAssignment(formula, oracleSolution) : { assignment: vertexCoverToAssignment(formula, oracleSolution), free: [] }
    push(
      <>
        Oracle says <b>Yes</b> and is kind enough to give S_oracle = {'{'}
        {labelsOf(graph, oracleSolution)}
        {'}'}, a{mode === 'is' ? 'n independent set' : ' vertex cover'} of size {oracleSolution.size}.
      </>,
      { chosen: oracleSolution },
    )
    push(
      mode === 'is' ? (
        <>
          SolutionMap: make every chosen literal true{mapped.free.length > 0 ? ` (${mapped.free.join(', ')} not chosen, so free; set to F)` : ''}. S_alg ={' '}
          {assignmentText(mapped.assignment)}. Valid to valid: each triangle gave one true literal, so every clause is satisfied. Alg says Yes.
        </>
      ) : (
        <>
          SolutionMap: x is true iff xT is in the cover. S_alg = {assignmentText(mapped.assignment)}. Valid to valid: the clause node left out of each
          triangle has its link edge covered by a variable vertex, so that literal is true. Alg says Yes.
        </>
      ),
      { chosen: oracleSolution, assignment: mapped.assignment },
    )

    // Reverse direction: from any satisfying assignment, build a valid oracle solution.
    const reverse = mode === 'is' ? assignmentToIndependentSet(formula, assignment) : assignmentToVertexCover(formula, assignment)
    push(
      mode === 'is' ? (
        <>
          Other direction (ReverseSolutionMap): start from a satisfying S_alg = {assignmentText(assignment)}. In each clause pick one true literal: S_oracle ={' '}
          {'{'}
          {labelsOf(graph, reverse)}
          {'}'}. One per triangle, never both x and ¬x, size {reverse.size} = k. So it is independent.
        </>
      ) : (
        <>
          Other direction (ReverseSolutionMap): start from S_alg = {assignmentText(assignment)}. Take xT or xF to match, and in each triangle take every
          node except one true literal. That is {reverse.size} = k vertices and every edge is covered.
        </>
      ),
      { chosen: reverse, assignment },
    )
  } else {
    const best = mode === 'is' ? maxIndependentSetSize(graph) : null
    push(
      mode === 'is' ? (
        <>
          Oracle says <b>No</b>: the largest independent set in G has size {best}, less than k = {k}. Checking all {2 ** variables.length} assignments
          confirms the formula is unsatisfiable, so Alg answering No is correct.
        </>
      ) : (
        <>
          Oracle says <b>No</b>: no {k} vertices cover every edge. Checking all {2 ** variables.length} assignments confirms the formula is unsatisfiable,
          so Alg answering No is correct.
        </>
      ),
      {},
    )
  }

  push(
    <>
      Step 5 (proof): I_alg satisfiable ⇔ G has a{mode === 'is' ? 'n independent set' : ' vertex cover'} of size {k} ⇔ oracle says yes ⇔ Alg says yes.
      Yes maps to yes and no maps to no. Step 6: 3-SAT ≤ {oracleName}, so {oracleName} is NP-hard. It is in NP too, so it is NP-complete.
    </>,
    {},
  )
  return frames
}

const EXAMPLES: Record<string, string> = {
  Slides: '(a or ~b or c) and (~a or ~b or ~c)',
  Bigger: '(a or b or c) and (~a or ~b) and (~c or b) and (~b or c or a)',
  Unsatisfiable: '(a or b) and (a or ~b) and (~a or b) and (~a or ~b)',
}

export function SatReduction() {
  const [text, setText] = useState(EXAMPLES.Slides)
  const [mode, setMode] = useState<Mode>('is')
  const result = useMemo(() => {
    try {
      return { frames: buildReductionFrames(parseFormula(text), mode) }
    } catch (error) {
      return { error: (error as Error).message }
    }
  }, [text, mode])

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginBottom: 8 }}>
        <button className={mode === 'is' ? 'primary' : undefined} onClick={() => setMode('is')}>
          3-SAT ≤ Independent Set
        </button>
        <button className={mode === 'vc' ? 'primary' : undefined} onClick={() => setMode('vc')}>
          3-SAT ≤ Vertex Cover (slides)
        </button>
      </div>
      <label style={{ display: 'block', fontSize: '0.9rem' }}>
        Formula (use ~ for not, at most 5 clauses and 5 variables):
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
          style={{ display: 'block', width: '100%', fontFamily: 'var(--mono)', padding: '6px 8px', marginTop: 4 }}
        />
      </label>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
        {Object.entries(EXAMPLES).map(([name, example]) => (
          <button key={name} onClick={() => setText(example)}>
            {name}
          </button>
        ))}
      </div>
      {'error' in result ? (
        <p style={{ color: 'var(--wrong)' }}>{result.error}</p>
      ) : (
        <Stepper key={`${mode}|${text}`} title={mode === 'is' ? '3-SAT ≤ Independent Set' : '3-SAT ≤ Vertex Cover'} frames={result.frames} />
      )}
    </div>
  )
}
