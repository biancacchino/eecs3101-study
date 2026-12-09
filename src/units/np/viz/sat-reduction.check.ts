// Run: node src/units/np/viz/sat-reduction.check.ts
import assert from 'node:assert/strict'
import {
  assignmentToIndependentSet,
  assignmentToVertexCover,
  complementGraph,
  coversAllEdges,
  findSatisfyingAssignment,
  findIndependentSet,
  findVertexCover,
  independentSetToAssignment,
  isCliqueIn,
  isIndependentSet,
  isVertexCover,
  maxIndependentSet,
  maxIndependentSetSize,
  parseFormula,
  parseSimpleGraph,
  satisfies,
  satToIndependentSet,
  satToVertexCover,
  vertexCoverToAssignment,
} from './sat-reduction.algo.ts'

// Parsing
const slides = parseFormula('(a or ~b or c) and (~a or ~b or ~c)')
assert.equal(slides.length, 2)
assert.deepEqual(slides[1][2], { variable: 'c', negated: true })
assert.throws(() => parseFormula('(a or b or c or d)'))
assert.throws(() => parseFormula('(a or 3)'))
assert.throws(() => parseFormula(''))

// Small known instances: satisfiable and unsatisfiable.
const unsat = parseFormula('(a) and (~a)')
assert.equal(findSatisfyingAssignment(unsat), null)
const unsat2 = parseFormula('(a or b) and (a or ~b) and (~a or b) and (~a or ~b)')
assert.equal(findSatisfyingAssignment(unsat2), null)
const slidesAssignment = findSatisfyingAssignment(slides)
assert.ok(slidesAssignment && satisfies(slides, slidesAssignment))

// 3-SAT ≤ IS: graph shape on the slides' formula.
const is = satToIndependentSet(slides)
assert.equal(is.k, 2)
assert.equal(is.graph.nodes.length, 6)
assert.equal(is.graph.edges.filter((e) => e.kind === 'clause').length, 6)
// a/¬a, ¬b/¬b (no edge, same sign), c/¬c -> 2 conflict edges
assert.equal(is.graph.edges.filter((e) => e.kind === 'conflict').length, 2)

// 3-SAT ≤ VC: k = #var + 2 #clauses, as on the slides.
const vc = satToVertexCover(slides)
assert.equal(vc.k, 3 + 2 * 2)
assert.equal(vc.graph.nodes.length, 6 + 6)

// For many formulas: satisfiable iff IS of size k iff VC of size k, and both solution maps go valid to valid.
const formulas = [
  '(a or ~b or c) and (~a or ~b or ~c)',
  '(a or b) and (a or ~b) and (~a or b) and (~a or ~b)',
  '(a) and (~a)',
  '(a or b or c) and (~a or ~b) and (~c) and (b or ~a)',
  '(x or y or z) and (~x or ~y or ~z) and (x or ~y) and (~x or y or z) and (~z or y)',
  '(a or ~b or d) and (~a or ~c or d) and (b or ~c or ~e) and (c or ~d) and (~a or ~c or e)',
]
for (const text of formulas) {
  const formula = parseFormula(text)
  const assignment = findSatisfyingAssignment(formula)
  const isInstance = satToIndependentSet(formula)
  const vcInstance = satToVertexCover(formula)
  const oracleIS = findIndependentSet(isInstance.graph, isInstance.k)
  const oracleVC = findVertexCover(vcInstance.graph, vcInstance.k)
  assert.equal(oracleIS !== null, assignment !== null, `IS yes/no must match SAT for ${text}`)
  assert.equal(oracleVC !== null, assignment !== null, `VC yes/no must match SAT for ${text}`)
  if (assignment) {
    const builtIS = assignmentToIndependentSet(formula, assignment)
    assert.equal(builtIS.size, isInstance.k)
    assert.ok(isIndependentSet(isInstance.graph, builtIS))
    const builtVC = assignmentToVertexCover(formula, assignment)
    assert.equal(builtVC.size, vcInstance.k)
    assert.ok(isVertexCover(vcInstance.graph, builtVC))
  }
  if (oracleIS) assert.ok(isIndependentSet(isInstance.graph, oracleIS) && oracleIS.size === isInstance.k)
  if (oracleVC) assert.ok(isVertexCover(vcInstance.graph, oracleVC) && oracleVC.size <= vcInstance.k)
  if (oracleIS) assert.ok(satisfies(formula, independentSetToAssignment(formula, oracleIS).assignment))
  if (oracleVC) assert.ok(satisfies(formula, vertexCoverToAssignment(formula, oracleVC)))
  if (!assignment) assert.ok(maxIndependentSetSize(isInstance.graph) < isInstance.k)
}

// IS / VC / Clique by complement.
const g = parseSimpleGraph('1-2, 2-3, 3-1, 3-4, 4-5')
assert.equal(g.n, 5)
const best = maxIndependentSet(g)
assert.equal(best.length, 2) // triangle 1-2-3 gives at most one node, edge 4-5 gives at most one
const others = Array.from({ length: g.n }, (_, i) => i + 1).filter((v) => !best.includes(v))
assert.ok(coversAllEdges(g, others))
assert.ok(isCliqueIn(complementGraph(g), best))
assert.equal(complementGraph(parseSimpleGraph('1-2')).edges.length, 0)
assert.throws(() => parseSimpleGraph('1-1'))

console.log('sat-reduction: all checks passed')
