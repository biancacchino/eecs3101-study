import assert from 'node:assert/strict'
import { bruteForceOptimal, conflicts, parseIntervals, PRESETS, RULES, runGreedy } from './wrongGreedy.algo.ts'

for (const preset of PRESETS) {
  const events = parseIntervals(preset.events)
  const opt = bruteForceOptimal(events).length
  // Earliest finishing time is optimal on every preset (Q2k).
  assert.equal(runGreedy(events, 'earliest-finish').picked.length, opt, `earliest finish on ${preset.label}`)
  // The rule the preset was built against really loses.
  assert.ok(runGreedy(events, preset.beats).picked.length < opt, `${preset.beats} should lose on ${preset.label}`)
  // Greedy picks are always a valid schedule.
  for (const r of RULES) {
    const { picked, steps } = runGreedy(events, r.id)
    assert.equal(steps.length, events.length)
    assert.ok(picked.length <= opt)
  }
}

// Jeff's shortest-event example: greedy takes the short one only, optimal takes the two long ones.
const short = parseIntervals(PRESETS[0].events)
assert.deepEqual(runGreedy(short, 'shortest').picked, ['b'])
assert.deepEqual(bruteForceOptimal(short), ['a', 'c'])

// Jeff's earliest-start example: the early event stays for a long time.
const early = parseIntervals(PRESETS[1].events)
assert.deepEqual(runGreedy(early, 'earliest-start').picked, ['a'])
assert.equal(bruteForceOptimal(early).length, 3)

// The classic 11-event instance: f has the fewest conflicts (2), greedy gets 3, optimal (the top row) gets 4.
const trap = parseIntervals(PRESETS[2].events)
assert.equal(trap.length, 11)
const conf = conflicts(trap)
assert.equal(conf.get('f'), 2)
assert.ok([...conf.entries()].every(([id, c]) => id === 'f' || c > 2))
assert.equal(runGreedy(trap, 'fewest-conflicts').steps[0].event.id, 'f')
assert.equal(runGreedy(trap, 'fewest-conflicts').picked.length, 3)
assert.deepEqual(bruteForceOptimal(trap), ['a', 'b', 'c', 'd'])
console.log('wrongGreedy: all checks passed')
