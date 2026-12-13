// Q2l: greedy rules for room scheduling that fail, against earliest finishing time, which works.
// Optimal is found by brute force (n is at most 14), so the counterexamples are checked, not trusted.

import { isValidSchedule, overlaps, parseIntervals, type Interval } from '../../../units/greedy/viz/eventScheduling.algo.ts'

export { parseIntervals, type Interval }

export type Rule = 'shortest' | 'earliest-start' | 'fewest-conflicts' | 'earliest-finish'

/** key: what greedy sorts by. short: its column header. */
export const RULES: { id: Rule; label: string; key: string; short: string }[] = [
  { id: 'shortest', label: 'Shortest event', key: 'length', short: 'len' },
  { id: 'earliest-start', label: 'Earliest start', key: 'start', short: 's' },
  { id: 'fewest-conflicts', label: 'Fewest conflicts', key: 'conflicts', short: 'conf' },
  { id: 'earliest-finish', label: 'Earliest finish', key: 'finish', short: 'f' },
]

export type Preset = { label: string; events: string; beats: Rule }

export const PRESETS: Preset[] = [
  { label: 'Short event overlapping two long ones', events: '0-5, 4-7, 6-11', beats: 'shortest' },
  { label: 'One early long event', events: '0-10, 1-3, 4-6, 7-9', beats: 'earliest-start' },
  {
    // Top row a-d is optimal. The middle row overlaps it, and copies of e and g make a, b, c, d look crowded,
    // so f (2 conflicts) looks best. Taking f kills b and c.
    label: 'Fewest-conflicts trap (11 events)',
    events: '0-4, 4-8, 8-12, 12-16, 3-5, 7-9, 11-13, 3-5, 3-5, 11-13, 11-13',
    beats: 'fewest-conflicts',
  },
]

/** Conflicts with every other event, counted once at the start. */
export function conflicts(events: Interval[]): Map<string, number> {
  return new Map(events.map((e) => [e.id, events.filter((o) => o.id !== e.id && overlaps(o, e)).length]))
}

export function keyOf(rule: Rule, e: Interval, conf: Map<string, number>): number {
  switch (rule) {
    case 'shortest':
      return e.f - e.s
    case 'earliest-start':
      return e.s
    case 'fewest-conflicts':
      return conf.get(e.id)!
    case 'earliest-finish':
      return e.f
  }
}

export type GreedyStep = { event: Interval; key: number; taken: boolean; blocker: Interval | null; picked: string[] }

/** Sort by the rule's key (ties by input order), then take each event that fits with what is already taken. */
export function runGreedy(events: Interval[], rule: Rule): { order: Interval[]; steps: GreedyStep[]; picked: string[] } {
  const conf = conflicts(events)
  const order = [...events].sort((a, b) => keyOf(rule, a, conf) - keyOf(rule, b, conf) || events.indexOf(a) - events.indexOf(b))
  const taken: Interval[] = []
  const steps = order.map((event) => {
    const blocker = taken.find((t) => overlaps(t, event)) ?? null
    if (!blocker) taken.push(event)
    return { event, key: keyOf(rule, event, conf), taken: !blocker, blocker, picked: taken.map((t) => t.id) }
  })
  return { order, steps, picked: taken.map((t) => t.id) }
}

/** The largest set of non-overlapping events, by trying every subset. */
export function bruteForceOptimal(events: Interval[]): string[] {
  let best: Interval[] = []
  for (let mask = 0; mask < 1 << events.length; mask++) {
    const pick = events.filter((_, i) => mask & (1 << i))
    if (pick.length > best.length && isValidSchedule(pick)) best = pick
  }
  return best.map((e) => e.id)
}
