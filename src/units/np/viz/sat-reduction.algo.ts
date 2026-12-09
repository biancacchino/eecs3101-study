// 3-SAT reductions from the slides and the exam list, as pure functions.
// The React view only draws what these return, so the checks here cover the logic.

export type Literal = { variable: string; negated: boolean }
export type Clause = Literal[]
export type Formula = Clause[]
export type Assignment = Record<string, boolean>

export const MAX_CLAUSES = 5
export const MAX_VARIABLES = 5

/**
 * Parses text like "(a or ~b or c) and (~a or b)".
 * Clauses are split by "and", "&" or ";". Literals by "or", "|" or ",".
 * Negation is "~", "!", "¬", "-" or "not ".
 * Throws on anything else, so the user sees why their formula was rejected.
 */
export function parseFormula(text: string): Formula {
  const clauseTexts = text
    .split(/\band\b|&|;/i)
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
  if (clauseTexts.length === 0) throw new Error('Type at least one clause, like (a or ~b or c).')
  if (clauseTexts.length > MAX_CLAUSES) throw new Error(`Use at most ${MAX_CLAUSES} clauses so the graph fits.`)

  const formula = clauseTexts.map((clauseText) => {
    const inner = clauseText.replace(/^\(/, '').replace(/\)$/, '').trim()
    const literalTexts = inner
      .split(/\bor\b|\||,/i)
      .map((part) => part.trim())
      .filter((part) => part.length > 0)
    if (literalTexts.length === 0 || literalTexts.length > 3) {
      throw new Error(`"${clauseText}" must have 1 to 3 literals (this is 3-SAT).`)
    }
    return literalTexts.map(parseLiteral)
  })
  if (variablesOf(formula).length > MAX_VARIABLES) throw new Error(`Use at most ${MAX_VARIABLES} variables.`)
  return formula
}

function parseLiteral(text: string): Literal {
  const match = /^(~|!|¬|-|not\s+)?\s*([a-z][a-z0-9]*)$/i.exec(text)
  if (!match) throw new Error(`"${text}" is not a literal. Write a variable like x or its negation like ~x.`)
  return { variable: match[2].toLowerCase(), negated: match[1] !== undefined }
}

export function literalText(literal: Literal): string {
  return (literal.negated ? '¬' : '') + literal.variable
}

export function clauseText(clause: Clause): string {
  return '(' + clause.map(literalText).join(' ∨ ') + ')'
}

export function variablesOf(formula: Formula): string[] {
  return [...new Set(formula.flat().map((literal) => literal.variable))].sort()
}

export function literalIsTrue(literal: Literal, assignment: Assignment): boolean {
  return assignment[literal.variable] !== literal.negated
}

export function satisfies(formula: Formula, assignment: Assignment): boolean {
  return formula.every((clause) => clause.some((literal) => literalIsTrue(literal, assignment)))
}

/** Brute force over all 2^n assignments. Returns the first satisfying one, or null. */
export function findSatisfyingAssignment(formula: Formula): Assignment | null {
  const variables = variablesOf(formula)
  for (let mask = 0; mask < 1 << variables.length; mask++) {
    const assignment: Assignment = {}
    variables.forEach((variable, i) => (assignment[variable] = ((mask >> (variables.length - 1 - i)) & 1) === 1))
    if (satisfies(formula, assignment)) return assignment
  }
  return null
}

// ---------- Graphs ----------

export type GraphNode = { id: string; label: string }
export type EdgeKind = 'clause' | 'conflict' | 'variable' | 'link'
export type GraphEdge = { from: string; to: string; kind: EdgeKind }
export type Graph = { nodes: GraphNode[]; edges: GraphEdge[] }

export function clauseNodeId(clauseIndex: number, literalIndex: number): string {
  return `c${clauseIndex}.${literalIndex}`
}

export function isIndependentSet(graph: Graph, chosen: Set<string>): boolean {
  return graph.edges.every((edge) => !(chosen.has(edge.from) && chosen.has(edge.to)))
}

export function isVertexCover(graph: Graph, chosen: Set<string>): boolean {
  return graph.edges.every((edge) => chosen.has(edge.from) || chosen.has(edge.to))
}

/**
 * Finds a vertex cover with at most k vertices, or null.
 * Bounded search: some end of the first uncovered edge must be in the cover, so try both. At most 2^k branches.
 */
export function findVertexCover(graph: Graph, k: number): Set<string> | null {
  const search = (chosen: Set<string>, budget: number): Set<string> | null => {
    const uncovered = graph.edges.find((edge) => !chosen.has(edge.from) && !chosen.has(edge.to))
    if (!uncovered) return chosen
    if (budget === 0) return null
    for (const end of [uncovered.from, uncovered.to]) {
      const found = search(new Set([...chosen, end]), budget - 1)
      if (found) return found
    }
    return null
  }
  return search(new Set(), k)
}

/** An independent set of size at least k is exactly the complement of a vertex cover of size at most n - k. */
export function findIndependentSet(graph: Graph, k: number): Set<string> | null {
  if (k > graph.nodes.length) return null
  const cover = findVertexCover(graph, graph.nodes.length - k)
  if (!cover) return null
  const independent = graph.nodes.map((node) => node.id).filter((id) => !cover.has(id))
  return new Set(independent.slice(0, k))
}

export function maxIndependentSetSize(graph: Graph): number {
  for (let k = graph.nodes.length; k > 0; k--) if (findIndependentSet(graph, k)) return k
  return 0
}

// ---------- 3-SAT ≤ Independent Set ----------

/**
 * InstanceMap: one node per literal occurrence, a triangle per clause,
 * and an edge between every x and ¬x in different clauses. k = number of clauses.
 */
export function satToIndependentSet(formula: Formula): { graph: Graph; k: number } {
  const nodes: GraphNode[] = []
  const edges: GraphEdge[] = []
  formula.forEach((clause, j) => {
    clause.forEach((literal, i) => nodes.push({ id: clauseNodeId(j, i), label: literalText(literal) }))
    for (let a = 0; a < clause.length; a++)
      for (let b = a + 1; b < clause.length; b++) edges.push({ from: clauseNodeId(j, a), to: clauseNodeId(j, b), kind: 'clause' })
  })
  formula.forEach((clause, j) =>
    clause.forEach((literal, i) =>
      formula.forEach((otherClause, j2) => {
        if (j2 <= j) return
        otherClause.forEach((other, i2) => {
          if (other.variable === literal.variable && other.negated !== literal.negated) {
            edges.push({ from: clauseNodeId(j, i), to: clauseNodeId(j2, i2), kind: 'conflict' })
          }
        })
      }),
    ),
  )
  return { graph: { nodes, edges }, k: formula.length }
}

/** Reverse solution map: pick one true literal per clause. */
export function assignmentToIndependentSet(formula: Formula, assignment: Assignment): Set<string> {
  if (!satisfies(formula, assignment)) throw new Error('Assignment does not satisfy the formula.')
  return new Set(formula.map((clause, j) => clauseNodeId(j, clause.findIndex((literal) => literalIsTrue(literal, assignment)))))
}

/**
 * Solution map: make every chosen literal true. Variables no chosen literal mentions are free; we set them false.
 * Returns which variables were free so the view can say so.
 */
export function independentSetToAssignment(formula: Formula, chosen: Set<string>): { assignment: Assignment; free: string[] } {
  const assignment: Assignment = {}
  formula.forEach((clause, j) =>
    clause.forEach((literal, i) => {
      if (!chosen.has(clauseNodeId(j, i))) return
      const value = !literal.negated
      if (literal.variable in assignment && assignment[literal.variable] !== value) {
        throw new Error(`Chosen set contains both ${literal.variable} and ¬${literal.variable}; it is not independent.`)
      }
      assignment[literal.variable] = value
    }),
  )
  const free = variablesOf(formula).filter((variable) => !(variable in assignment))
  free.forEach((variable) => (assignment[variable] = false))
  return { assignment, free }
}

// ---------- 3-SAT ≤ Vertex Cover (the slides' "Quick Reduction") ----------

export function variableNodeId(variable: string, value: boolean): string {
  return `${variable}=${value ? 'T' : 'F'}`
}

/**
 * InstanceMap from the slides: an edge (x=T, x=F) per variable, a triangle per clause,
 * and an edge from each clause node to the variable node that makes that literal true.
 * k = #variables + 2 #clauses (generalised to #variables + sum of (clause size - 1)).
 */
export function satToVertexCover(formula: Formula): { graph: Graph; k: number } {
  const nodes: GraphNode[] = []
  const edges: GraphEdge[] = []
  const variables = variablesOf(formula)
  for (const variable of variables) {
    nodes.push({ id: variableNodeId(variable, true), label: `${variable}T` }, { id: variableNodeId(variable, false), label: `${variable}F` })
    edges.push({ from: variableNodeId(variable, true), to: variableNodeId(variable, false), kind: 'variable' })
  }
  formula.forEach((clause, j) => {
    clause.forEach((literal, i) => nodes.push({ id: clauseNodeId(j, i), label: literalText(literal) }))
    for (let a = 0; a < clause.length; a++)
      for (let b = a + 1; b < clause.length; b++) edges.push({ from: clauseNodeId(j, a), to: clauseNodeId(j, b), kind: 'clause' })
    clause.forEach((literal, i) => edges.push({ from: clauseNodeId(j, i), to: variableNodeId(literal.variable, !literal.negated), kind: 'link' }))
  })
  const k = variables.length + formula.reduce((sum, clause) => sum + clause.length - 1, 0)
  return { graph: { nodes, edges }, k }
}

/** Take the variable node matching the assignment, and in each clause every node except one true literal. */
export function assignmentToVertexCover(formula: Formula, assignment: Assignment): Set<string> {
  if (!satisfies(formula, assignment)) throw new Error('Assignment does not satisfy the formula.')
  const cover = new Set(variablesOf(formula).map((variable) => variableNodeId(variable, assignment[variable])))
  formula.forEach((clause, j) => {
    const skip = clause.findIndex((literal) => literalIsTrue(literal, assignment))
    clause.forEach((_, i) => i !== skip && cover.add(clauseNodeId(j, i)))
  })
  return cover
}

/** With exactly k vertices, each variable edge gets exactly one end. x is true iff x=T is in the cover. */
export function vertexCoverToAssignment(formula: Formula, cover: Set<string>): Assignment {
  const assignment: Assignment = {}
  for (const variable of variablesOf(formula)) assignment[variable] = cover.has(variableNodeId(variable, true))
  return assignment
}

// ---------- Independent Set, Vertex Cover, Clique by complement ----------

export type SimpleGraph = { n: number; edges: [number, number][] }

/** Parses "1-2, 2-3, 3-1" on nodes 1..n. n is the largest label used, unless `n=6` is given. */
export function parseSimpleGraph(text: string): SimpleGraph {
  const edges: [number, number][] = []
  let n = 0
  for (const part of text.split(/[\s,;]+/).filter((p) => p.length > 0)) {
    const sizeMatch = /^n=(\d+)$/i.exec(part)
    if (sizeMatch) {
      n = Math.max(n, Number(sizeMatch[1]))
      continue
    }
    const match = /^(\d+)-(\d+)$/.exec(part)
    if (!match) throw new Error(`"${part}" is not an edge. Write edges like 1-2.`)
    const a = Number(match[1])
    const b = Number(match[2])
    if (a < 1 || b < 1 || a === b) throw new Error(`"${part}": nodes are numbered from 1 and an edge needs two different ends.`)
    n = Math.max(n, a, b)
    const [lo, hi] = a < b ? [a, b] : [b, a]
    if (!edges.some(([x, y]) => x === lo && y === hi)) edges.push([lo, hi])
  }
  if (n === 0) throw new Error('Type at least one edge, like 1-2.')
  if (n > 8) throw new Error('Use at most 8 nodes so the picture stays readable.')
  return { n, edges }
}

export function complementGraph(graph: SimpleGraph): SimpleGraph {
  const edges: [number, number][] = []
  for (let a = 1; a <= graph.n; a++)
    for (let b = a + 1; b <= graph.n; b++) if (!graph.edges.some(([x, y]) => x === a && y === b)) edges.push([a, b])
  return { n: graph.n, edges }
}

export function hasEdge(graph: SimpleGraph, a: number, b: number): boolean {
  const [lo, hi] = a < b ? [a, b] : [b, a]
  return graph.edges.some(([x, y]) => x === lo && y === hi)
}

/** Largest independent set of a small graph, by brute force. Ties go to the lowest bitmask. */
export function maxIndependentSet(graph: SimpleGraph): number[] {
  let best: number[] = []
  for (let mask = 0; mask < 1 << graph.n; mask++) {
    const set = Array.from({ length: graph.n }, (_, i) => i + 1).filter((v) => (mask >> (v - 1)) & 1)
    if (set.length <= best.length) continue
    if (set.every((a) => set.every((b) => a === b || !hasEdge(graph, a, b)))) best = set
  }
  return best
}

export function isCliqueIn(graph: SimpleGraph, set: number[]): boolean {
  return set.every((a) => set.every((b) => a === b || hasEdge(graph, a, b)))
}

export function coversAllEdges(graph: SimpleGraph, set: number[]): boolean {
  return graph.edges.every(([a, b]) => set.includes(a) || set.includes(b))
}
