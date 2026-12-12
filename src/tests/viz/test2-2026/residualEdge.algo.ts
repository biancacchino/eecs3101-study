// Pushing more flow between u and v when both <u,v> and <v,u> exist.
// Pushing from u to v first undoes flow on <v,u>, then fills <u,v>.

export type EdgePair = { fuv: number; cuv: number; fvu: number; cvu: number }

/** Jeff's test: <u,v> is 0/4 and <v,u> is 7/12. */
export const testPair: EdgePair = { fuv: 0, cuv: 4, fvu: 7, cvu: 12 }

/** The augmentation graph: how much more can go each way. */
export function available(e: EdgePair) {
  return {
    /** Undo the flow on <v,u>, plus the room left on <u,v>. */
    uv: e.fvu + (e.cuv - e.fuv),
    vu: e.fuv + (e.cvu - e.fvu),
  }
}

export type PushResult = { after: EdgePair; undo: number; fill: number; availableBefore: number }

/** Push `amount` more from `from` to the other node. Undo flow on the opposite edge first, then fill. */
export function push(e: EdgePair, from: 'u' | 'v', amount: number): PushResult {
  if (!Number.isInteger(amount) || amount < 0) throw new Error('push a whole number of units, at least 0')
  const avail = available(e)
  const can = from === 'u' ? avail.uv : avail.vu
  if (amount > can) throw new Error(`only ${can} more can be pushed from ${from}`)
  const back = from === 'u' ? e.fvu : e.fuv
  const undo = Math.min(amount, back)
  const fill = amount - undo
  const after: EdgePair = from === 'u' ? { ...e, fvu: e.fvu - undo, fuv: e.fuv + fill } : { ...e, fuv: e.fuv - undo, fvu: e.fvu + fill }
  return { after, undo, fill, availableBefore: can }
}
