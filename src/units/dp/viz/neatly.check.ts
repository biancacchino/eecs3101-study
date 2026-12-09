import assert from 'node:assert/strict'
import { neatlySteps } from './neatly.algo.ts'

const cube = (lines: string[], width: number) => lines.reduce((s, l) => s + (width - l.length) ** 3, 0)

// Jeff's slide: "Be sure to be honest and kind", width 11. The pictured printing costs 1 + 8 + 27 = 36.
let r = neatlySteps('Be sure to be honest and kind'.split(' '), 11)
assert.ok(r.best <= 36)
assert.equal(cube(r.lines, 11), r.best)

// Jeff's slide: "Love life man while there", width 11: the 5-word subinstance costs 8 + 8 + 216 = 232.
r = neatlySteps('Love life man while there'.split(' '), 11)
assert.equal(r.best, 232)
assert.deepEqual(r.lines, ['Love life', 'man while', 'there'])

// Brute force over all ways to break lines.
function brute(words: string[], width: number): number {
  const n = words.length
  let best = Infinity
  for (let mask = 0; mask < 1 << Math.max(0, n - 1); mask++) {
    const lines: string[] = []
    let cur: string[] = [words[0]]
    for (let i = 1; i < n; i++) {
      if (mask & (1 << (i - 1))) {
        lines.push(cur.join(' '))
        cur = []
      }
      cur.push(words[i])
    }
    lines.push(cur.join(' '))
    if (lines.every((l) => l.length <= width)) best = Math.min(best, cube(lines, width))
  }
  return best
}
for (const [text, width] of [
  ['Love life man while there as we be', 11],
  ['Be sure to be honest and kind', 11],
  ['a bb ccc dddd e ff', 7],
] as const) {
  const words = text.split(' ')
  r = neatlySteps(words, width)
  assert.equal(r.best, brute(words, width), text)
  assert.equal(cube(r.lines, width), r.best)
  assert.equal(r.lines.join(' '), text, 'the lines print every word in order')
}
assert.throws(() => neatlySteps(['toolongword'], 5))
console.log('neatly ok')
