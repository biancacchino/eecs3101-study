import assert from 'node:assert/strict'
import { applyMove, codeToMath, confidentStart, isOver, jeffMove, loopInvariantHolds, playRound, type GameState, type Move } from './coinGame.algo.ts'

// (b) Jeff's confident start states.
assert.equal(confidentStart({ turn: 'him', x: 5, y: 5 }), true) // Case 1
assert.equal(confidentStart({ turn: 'me', x: 7, y: 3 }), true) // Case 2
assert.equal(confidentStart({ turn: 'me', x: 3, y: 7 }), true) // Case 3
assert.equal(confidentStart({ turn: 'him', x: 7, y: 3 }), false)
assert.equal(confidentStart({ turn: 'me', x: 4, y: 4 }), false)

// Case 2: remove x - y from the first pile, giving <him, y, y>. Case 3: remove y - x from the second.
assert.deepEqual(jeffMove({ turn: 'me', x: 7, y: 3 }), { pile: 1, take: 4 })
assert.deepEqual(applyMove({ turn: 'me', x: 7, y: 3 }, { pile: 1, take: 4 }), { turn: 'him', x: 3, y: 3 })
assert.deepEqual(applyMove({ turn: 'me', x: 3, y: 7 }, jeffMove({ turn: 'me', x: 3, y: 7 })), { turn: 'him', x: 3, y: 3 })

// (a) Maintain: from the LI, he takes a from one pile and I take a from the other.
const r = playRound(0, { turn: 'him', x: 5, y: 5 }, { pile: 1, take: 2 })
assert.deepEqual(r.mine, { pile: 2, take: 2 })
assert.deepEqual(r.after, { turn: 'him', x: 3, y: 3 })
assert.equal(codeToMath(r), 'x_{t+1} = x_t - a = y_t - a = y_{t+1} \\quad (5 - 2 = 5 - 2 = 3)')

// Illegal moves fail fast.
assert.throws(() => applyMove({ turn: 'him', x: 2, y: 2 }, { pile: 1, take: 3 }), /only has 2/)
assert.throws(() => applyMove({ turn: 'him', x: 2, y: 2 }, { pile: 2, take: 0 }), /at least one/)

// Random little brothers: from every confident start, the LI holds after every round and I win (c).
let seed = 7
const rand = (n: number) => {
  seed = (seed * 1103515245 + 12345) % 2147483648
  return seed % n
}
const randomMove = (s: GameState): Move => {
  const pile: 1 | 2 = s.x === 0 ? 2 : s.y === 0 ? 1 : rand(2) === 0 ? 1 : 2
  return { pile, take: 1 + rand(pile === 1 ? s.x : s.y) }
}
for (let game = 0; game < 500; game++) {
  let s: GameState = { turn: rand(2) === 0 ? 'him' : 'me', x: rand(12), y: rand(12) }
  if (!confidentStart(s)) continue
  if (s.turn === 'me') s = applyMove(s, jeffMove(s))
  assert.ok(loopInvariantHolds(s), 'LI not established')
  for (let t = 0; !isOver(s); t++) {
    const round = playRound(t, s, randomMove(s))
    assert.ok(round.mine, 'he cannot end the game from the LI')
    s = round.after
    assert.ok(loopInvariantHolds(s), 'LI not maintained')
  }
  // Post condition: x = y = 0 and it is his turn, so he loses.
  assert.deepEqual(s, { turn: 'him', x: 0, y: 0 })
}

// Not confident from <him, x, y> with x != y: if he plays Jeff's strategy himself (equalize, then mirror), I lose.
{
  const hisEqualize = (s: GameState): Move => jeffMove({ ...s, turn: 'me' })
  let s: GameState = { turn: 'him', x: 6, y: 2 }
  while (!isOver(s)) s = applyMove(s, s.turn === 'him' ? hisEqualize(s) : jeffMove(s))
  assert.equal(s.turn, 'me', 'I should be stuck on my turn with no coins')
}

// (d) The little brother takes one coin each time: T = N iterations.
for (const N of [1, 5, 37]) {
  let s: GameState = { turn: 'him', x: N, y: N }
  let T = 0
  while (!isOver(s)) {
    s = playRound(T, s, { pile: s.x > 0 ? 1 : 2, take: 1 }).after
    T++
  }
  assert.equal(T, N)
}
console.log('coinGame: all checks pass')
