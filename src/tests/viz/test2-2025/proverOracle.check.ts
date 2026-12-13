import assert from 'node:assert/strict'
import { GAME, ROLES, STATEMENT, VARIABLES } from './proverOracle.algo.ts'

// Jeff's Q3: "Be sure to identify what every variable in the statement represents in the story."
const defined = GAME.flatMap((f) => f.defines)
for (const v of VARIABLES) assert.ok(defined.includes(v.tex), `no frame defines ${v.tex}`)
for (const d of defined) assert.ok(VARIABLES.some((v) => v.tex === d), `${d} is not a variable of the statement`)
assert.equal(new Set(defined).size, defined.length, 'each variable is introduced once')

// Every line of the statement is played, and frames only point at real lines.
const lineIds = STATEMENT.map((l) => l.id)
for (const f of GAME) for (const l of f.lines) assert.ok(lineIds.includes(l), `unknown line ${l}`)
for (const id of lineIds) assert.ok(GAME.some((f) => f.lines.includes(id)), `line ${id} is never played`)

// All three roles play, and the oracle hands over S_{t-1} before the prover builds S_t.
for (const r of ROLES) assert.ok(GAME.some((f) => f.role === r.id), `${r.id} never plays`)
const at = (tex: string) => GAME.findIndex((f) => f.defines.includes(tex))
assert.ok(at('S_{t-1}') < at('A_t') && at('A_t') < at('S_t') && at('S_t') < at('val'))
assert.equal(GAME[at('S_{t-1}')].role, 'oracle')
assert.equal(GAME[at('S_t')].role, 'prover')

// The three checks, in Jeff's order.
const checks = ['rhs-consistent', 'rhs-valid', 'rhs-val'].map((id) => GAME.findIndex((f) => f.lines.length === 1 && f.lines[0] === id))
assert.ok(checks.every((i) => i > at('S_t')))
assert.deepEqual([...checks].sort((a, b) => a - b), checks)
assert.ok(GAME[GAME.length - 1].lead.includes('completes the game'))
console.log('proverOracle: all checks passed')
