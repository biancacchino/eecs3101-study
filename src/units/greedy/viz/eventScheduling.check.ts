import assert from 'node:assert/strict'
import { byFinish, isValidSchedule, latestStartSchedule, overlaps, parseIntervals, runEventScheduling, type Interval } from './eventScheduling.algo.ts'

/** Brute force: the largest set of pairwise non-overlapping events. */
function bruteForceMax(events: Interval[]): number {
  let best = 0
  for (let mask = 0; mask < 1 << events.length; mask++) {
    const pick = events.filter((_, i) => mask & (1 << i))
    if (pick.length > best && isValidSchedule(pick)) best = pick.length
  }
  return best
}

// Classic instance: earliest finishing time picks 4 events.
const classic = parseIntervals('1-4, 3-5, 0-6, 5-7, 3-9, 5-9, 6-10, 8-11, 8-12, 2-14, 12-16')
const run = runEventScheduling(classic)
const final = run.steps[run.steps.length - 1]!
assert.equal(final.committed.length, 4)
assert.deepEqual(final.committed, ['a', 'd', 'h', 'k'])
assert.deepEqual([...final.S].sort(), [...final.committed].sort(), 'at exit S equals what the algorithm committed to')
assert.equal(bruteForceMax(classic), 4)
assert.equal(latestStartSchedule(classic).length, 4)
assert.ok(run.steps.some((s) => s.kind === 'massage'), 'classic instance should need at least one massage')

// Touching events do not overlap.
assert.equal(overlaps({ id: 'x', s: 1, f: 3 }, { id: 'y', s: 3, f: 5 }), false)

// Counterexamples to the other greedy orders (used in the lesson).
const shortest = parseIntervals('0-5, 4-7, 6-11') // shortest first takes 4-7 only
assert.equal(bruteForceMax(shortest), 2)
const earliestStart = parseIntervals('0-10, 1-3, 4-6, 7-9') // earliest start takes 0-10 only
assert.equal(bruteForceMax(earliestStart), 3)
assert.equal(byFinish(earliestStart)[0].id, 'b')

// Random instances: the proof steps never throw, S_t always extends A_t, and greedy is optimal.
let seed = 7
const rand = (n: number) => ((seed = (seed * 1103515245 + 12345) % 2147483648), seed % n)
for (let trial = 0; trial < 400; trial++) {
  const n = 1 + rand(9)
  const events: Interval[] = Array.from({ length: n }, (_, i) => {
    const s = rand(15)
    return { id: String.fromCharCode(97 + i), s, f: s + 1 + rand(6) }
  })
  const { steps } = runEventScheduling(events)
  for (const st of steps) {
    for (const id of st.committed) assert.ok(st.S.includes(id), `S_t must contain committed ${id}`)
    for (const id of st.rejected) assert.ok(!st.S.includes(id), `S_t must not contain rejected ${id}`)
    assert.equal(st.S.length, bruteForceMax(events), 'S_t stays optimal')
  }
  assert.equal(steps[steps.length - 1]!.committed.length, bruteForceMax(events))
}

assert.throws(() => parseIntervals('5-2'))
assert.throws(() => parseIntervals('abc'))
console.log('eventScheduling: all checks passed')
