// Two-pile coin game from Test 1 (Fall 2026), Q1. Pure functions, no React.
// State <turn, x, y>: whose turn it is and the sizes of pile 1 and pile 2.
// "me" is Jeff's player (the site), "him" is the opponent (the student, playing the little brother).

export type Player = 'him' | 'me'
export type GameState = { turn: Player; x: number; y: number }
export type Pile = 1 | 2
export type Move = { pile: Pile; take: number }

/** One loop iteration: he moves, then I move. */
export type Round = {
  t: number
  before: GameState
  his: Move
  afterHis: GameState
  /** Null when his move ended the game (only possible if the loop invariant was already broken). */
  mine: Move | null
  after: GameState
}

/** Jeff's loop invariant: <him, x, y> with x = y >= 0. */
export const loopInvariantHolds = (s: GameState) => s.turn === 'him' && s.x === s.y

/** Exit condition: no coins left. Whoever's turn it is loses. */
export const isOver = (s: GameState) => s.x + s.y === 0

/** Jeff's answer to (b): confident from <him, x, y> with x = y, or <me, x, y> with x != y. */
export const confidentStart = (s: GameState) => (s.turn === 'him' ? s.x === s.y : s.x !== s.y)

export function applyMove(s: GameState, m: Move): GameState {
  if (isOver(s)) throw new Error('The game is over: no coins left')
  const size = m.pile === 1 ? s.x : s.y
  if (!Number.isInteger(m.take) || m.take < 1) throw new Error('You must take at least one coin')
  if (m.take > size) throw new Error(`Pile ${m.pile} only has ${size} coins`)
  const next: Player = s.turn === 'him' ? 'me' : 'him'
  return m.pile === 1 ? { turn: next, x: s.x - m.take, y: s.y } : { turn: next, x: s.x, y: s.y - m.take }
}

/**
 * Jeff's strategy on my turn: make the piles equal.
 * Inside the loop this is the mirror move (he took a from one pile, I take a from the other).
 * On the first move from <me, x, y> with x != y it is the establish code.
 * If the piles are already equal on my turn, no move restores the invariant; take one coin and hope he slips.
 */
export function jeffMove(s: GameState): Move {
  if (s.turn !== 'me') throw new Error('It is not my turn')
  if (isOver(s)) throw new Error('The game is over: no coins left')
  if (s.x > s.y) return { pile: 1, take: s.x - s.y }
  if (s.y > s.x) return { pile: 2, take: s.y - s.x }
  return { pile: 1, take: 1 }
}

/** He makes his move, then I answer with Jeff's strategy (unless his move ended the game). */
export function playRound(t: number, before: GameState, his: Move): Round {
  if (before.turn !== 'him') throw new Error('A round starts on his turn')
  const afterHis = applyMove(before, his)
  if (isOver(afterHis)) return { t, before, his, afterHis, mine: null, after: afterHis }
  const mine = jeffMove(afterHis)
  return { t, before, his, afterHis, mine, after: applyMove(afterHis, mine) }
}

/**
 * KaTeX for Jeff's "code to math" step: by code, by LI_t, by code. The numbers follow in brackets.
 * Only meaningful when the LI held at time t.
 */
export function codeToMath(r: Round): string {
  const a = r.his.take
  const { x, y } = r.before
  const symbolic = r.his.pile === 1 ? 'x_{t+1} = x_t - a = y_t - a = y_{t+1}' : 'y_{t+1} = y_t - a = x_t - a = x_{t+1}'
  const numeric = r.his.pile === 1 ? `${x} - ${a} = ${y} - ${a} = ${r.after.y}` : `${y} - ${a} = ${x} - ${a} = ${r.after.x}`
  return `${symbolic} \\quad (${numeric})`
}
