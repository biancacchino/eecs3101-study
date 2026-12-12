// Someone hands you a flow F_alg and a cut C_alg with rate(F_alg) = cap(C_alg).
// Every flow is at most every cut, so each one is a witness that rules out some claims.

export type ClaimKind = 'maxFlow' | 'minCut'
export type Verdict = { possible: boolean; witness: 'F_alg' | 'C_alg' | 'both'; reason: string }

export function judgeClaim(kind: ClaimKind, value: number, matched = 23): Verdict {
  if (!Number.isFinite(value)) throw new Error('the claim needs a number')
  if (value === matched)
    return kind === 'maxFlow'
      ? { possible: true, witness: 'both', reason: `Yes. The flow F_alg witnesses that a flow of ${matched} is obtainable, and the cut C_alg witnesses that no flow could ever exceed ${matched}.` }
      : {
          possible: true,
          witness: 'both',
          reason: `Yes. The cut C_alg witnesses that a cut of ${matched} is obtainable, and the flow F_alg witnesses that no cut could ever be lower than ${matched}.`,
        }
  if (kind === 'maxFlow')
    return value < matched
      ? { possible: false, witness: 'F_alg', reason: `No, because the flow F_alg witnesses the fact that a flow of ${matched} is obtainable. The max flow is at least ${matched}.` }
      : { possible: false, witness: 'C_alg', reason: `No, because the cut C_alg witnesses the fact that no flow could ever exceed its capacity of ${matched}.` }
  return value < matched
    ? {
        possible: false,
        witness: 'F_alg',
        reason: `No, because the flow F_alg witnesses the fact that no cut could ever be lower than ${matched}, or else this flow of ${matched} would not be possible.`,
      }
    : { possible: false, witness: 'C_alg', reason: `No, because the cut C_alg witnesses the fact that a cut of ${matched} is obtainable. The min cut is at most ${matched}.` }
}
