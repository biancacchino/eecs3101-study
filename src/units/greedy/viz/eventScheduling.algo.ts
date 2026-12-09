// Earliest-finishing-time event scheduling, plus the prover's side of Jeff's greedy proof game.
// For every step we also track the fairy godmother's optimal solution S_t and how the prover massages it.

export type Interval = { id: string; s: number; f: number }

export type SchedStep = {
  kind: 'init' | 'already' | 'massage' | 'forced-reject' | 'exit'
  /** Time step t (0 for init). */
  t: number
  /** The event the algorithm decides about at time t. */
  event: Interval | null
  /** For a reject: the committed event it overlaps. */
  blocker: Interval | null
  committed: string[]
  rejected: string[]
  /** S_{t-1}, the solution the fairy godmother held before this step. */
  prevS: string[]
  /** S_t, after the prover's instructions. */
  S: string[]
  /** Event the prover told her to add (Obj_t), and events he told her to delete (Obj'). */
  added: string | null
  deleted: string[]
}

/** Events are half-open [s, f): one may start exactly when another finishes. */
export function overlaps(a: Interval, b: Interval): boolean {
  return a.s < b.f && b.s < a.f
}

/** Parses "1-4, 3-5, 0-6" into events labelled a, b, c, ... in input order. Throws on bad input. */
export function parseIntervals(text: string): Interval[] {
  const parts = text.split(/[,;\n]+/).map((p) => p.trim()).filter(Boolean)
  if (parts.length === 0) throw new Error('Enter at least one event like 1-4.')
  if (parts.length > 14) throw new Error('Use at most 14 events so the picture fits.')
  return parts.map((p, i) => {
    const m = /^(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)$/.exec(p)
    if (!m) throw new Error(`"${p}" is not of the form start-finish.`)
    const s = Number(m[1])
    const f = Number(m[2])
    if (!(s < f)) throw new Error(`"${p}": start must be before finish.`)
    return { id: String.fromCharCode(97 + i), s, f }
  })
}

export function isValidSchedule(events: Interval[]): boolean {
  for (let i = 0; i < events.length; i++)
    for (let j = i + 1; j < events.length; j++) if (overlaps(events[i], events[j])) return false
  return true
}

/** Sort by finishing time, ties by start then id, so the order is deterministic. */
export function byFinish(events: Interval[]): Interval[] {
  return [...events].sort((a, b) => a.f - b.f || a.s - b.s || a.id.localeCompare(b.id))
}

/**
 * The fairy godmother's starting optimal solution S_0. Latest-starting-time greedy is also optimal
 * (it is earliest-finishing-time run backwards in time), and it usually differs from the algorithm's
 * answer, so the prover has real massaging to do.
 */
export function latestStartSchedule(events: Interval[]): Interval[] {
  const taken: Interval[] = []
  for (const e of [...events].sort((a, b) => b.s - a.s || b.f - a.f || a.id.localeCompare(b.id)))
    if (taken.every((x) => !overlaps(x, e))) taken.push(e)
  return taken
}

export function runEventScheduling(events: Interval[]): { order: Interval[]; steps: SchedStep[] } {
  const order = byFinish(events)
  const byId = new Map(events.map((e) => [e.id, e]))
  const committed: Interval[] = []
  const rejected: string[] = []
  let S = latestStartSchedule(events).map((e) => e.id)
  const ids = (xs: Interval[]) => xs.map((x) => x.id)
  const steps: SchedStep[] = [
    { kind: 'init', t: 0, event: null, blocker: null, committed: [], rejected: [], prevS: [], S: [...S], added: null, deleted: [] },
  ]

  order.forEach((e, idx) => {
    const t = idx + 1
    const prevS = [...S]
    const blocker = committed.find((c) => overlaps(c, e)) ?? null
    if (blocker) {
      rejected.push(e.id)
      // Forced: S_{t-1} has the same committed events, so it cannot hold e either.
      if (S.includes(e.id)) throw new Error(`Proof broken: S_${t - 1} holds rejected event ${e.id}`)
      steps.push({ kind: 'forced-reject', t, event: e, blocker, committed: ids(committed), rejected: [...rejected], prevS, S: [...S], added: null, deleted: [] })
      return
    }
    committed.push(e)
    if (S.includes(e.id)) {
      steps.push({ kind: 'already', t, event: e, blocker: null, committed: ids(committed), rejected: [...rejected], prevS, S: [...S], added: null, deleted: [] })
      return
    }
    // Massage: add e, delete every event of S_{t-1} that overlaps e.
    const deleted = S.filter((id) => overlaps(byId.get(id)!, e))
    S = [...S.filter((id) => !deleted.includes(id)), e.id]
    const Sev = S.map((id) => byId.get(id)!)
    if (deleted.length > 1) throw new Error(`Proof broken: deleted ${deleted.length} events at t=${t}`)
    if (deleted.some((id) => committed.some((c) => c.id === id))) throw new Error(`Proof broken: deleted a committed event at t=${t}`)
    if (!isValidSchedule(Sev)) throw new Error(`Proof broken: S_${t} overlaps`)
    steps.push({ kind: 'massage', t, event: e, blocker: null, committed: ids(committed), rejected: [...rejected], prevS, S: [...S], added: e.id, deleted })
  })

  steps.push({ kind: 'exit', t: order.length, event: null, blocker: null, committed: ids(committed), rejected: [...rejected], prevS: [...S], S: [...S], added: null, deleted: [] })
  return { order, steps }
}
