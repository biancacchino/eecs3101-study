// Q3: the prover / oracle / adversary game for the greedy "maintain the loop invariant" statement,
// told with Jeff's story of the mom and the son who fails his law test. Pure data: one entry per frame.

export type Role = 'oracle' | 'prover' | 'adversary'

export const ROLES: { id: Role; name: string; job: string }[] = [
  { id: 'oracle', name: 'Oracle', job: 'assures us the LHS is true' },
  { id: 'prover', name: 'Prover (the friend)', job: 'must prove the RHS' },
  { id: 'adversary', name: 'Adversary (the world)', job: 'picks the worst case' },
]

/** One line of the statement. tex is KaTeX inside $...$, the rest is plain text. */
export const STATEMENT: { id: string; text: string }[] = [
  { id: 'lhs-exists', text: '$[\\,\\exists$ solution $S_{t-1}$ that is' },
  { id: 'lhs-consistent', text: '  consistent with the algorithm\'s choices $A_{t-1}$' },
  { id: 'lhs-valid', text: '  valid' },
  { id: 'lhs-optimal', text: '  (optimal)' },
  { id: 'exit', text: 'There is another decision to make ($\\neg Exit$).' },
  { id: 'code', text: 'Code makes a decision at time $t$, extending $A_{t-1}$ to $A_t\\,]$' },
  { id: 'rhs-exists', text: '$\\to\\ [\\,\\exists$ solution $S_t$ that is' },
  { id: 'rhs-consistent', text: '  consistent with the algorithm\'s choices $A_t$' },
  { id: 'rhs-valid', text: '  valid' },
  { id: 'rhs-val', text: '  $val(S_t) \\ge val(S_{t-1})$ (optimal) $]$' },
]

/** Every variable in [LI_{t-1} & ¬Exit & code] → LI_t once the greedy loop invariant is put in. */
export const VARIABLES: { tex: string; meaning: string }[] = [
  { tex: 'LI_{t-1}', meaning: 'the son has not gone wrong so far' },
  { tex: 't', meaning: 'today' },
  { tex: 'A_{t-1}', meaning: 'everything the son did before now' },
  { tex: 'S_{t-1}', meaning: "mom's dream: he is a lawyer for life" },
  { tex: '\\neg Exit', meaning: 'his life is not over, there are more decisions' },
  { tex: 'code', meaning: 'what the son does today' },
  { tex: 'A_t', meaning: 'everything he did, including failing the law test' },
  { tex: 'S_t', meaning: "mom's new dream: he is a doctor" },
  { tex: 'val', meaning: 'how good a life is, in mom’s eyes' },
  { tex: 'LI_t', meaning: 'the son still has not gone wrong' },
]

export type GameFrame = {
  role: Role | null
  /** Bold lead of the caption. May contain $math$. */
  lead: string
  /** What this role says or does. May contain $math$. */
  says: string
  /** Lines of STATEMENT this frame is about. */
  lines: string[]
  /** Variables (VARIABLES[].tex) this frame introduces. */
  defines: string[]
}

export const GAME: GameFrame[] = [
  {
    role: null,
    lead: 'The statement.',
    says: 'Maintain the loop invariant: $[LI_{t-1}\\ \\&\\ \\neg Exit\\ \\&\\ code] \\to LI_t$. The greedy loop invariant is "we have not gone wrong": there is an optimal solution consistent with the choices made so far. The mom wants her son to do well in life.',
    lines: [],
    defines: ['LI_{t-1}', 'LI_t'],
  },
  {
    role: 'adversary',
    lead: 'The son so far.',
    says: 'Today is time $t$. $A_{t-1}$ is everything the son did before now. The prover does not get to choose it.',
    lines: ['lhs-consistent'],
    defines: ['t', 'A_{t-1}'],
  },
  {
    role: 'oracle',
    lead: 'The oracle assures us of the LHS.',
    says: 'She gives the prover $S_{t-1}$: the mom\'s dream that her son is a lawyer for his life. It is consistent with everything he did, it is a valid life, and it is optimal.',
    lines: ['lhs-exists', 'lhs-consistent', 'lhs-valid', 'lhs-optimal'],
    defines: ['S_{t-1}'],
  },
  {
    role: 'adversary',
    lead: 'Not done yet.',
    says: 'His life is not over: there is another decision to make ($\\neg Exit$).',
    lines: ['exit'],
    defines: ['\\neg Exit'],
  },
  {
    role: 'adversary',
    lead: 'The algorithm moves at time $t$.',
    says: 'The code makes today\'s decision: the son fails his law test. The oracle tells the prover this is the action at time $t$. $A_t$ = $A_{t-1}$ plus "failed the law test".',
    lines: ['code'],
    defines: ['code', 'A_t'],
  },
  {
    role: 'prover',
    lead: 'The prover must prove the RHS.',
    says: '$S_{t-1}$ said he passes this exam, so it is no longer consistent with $A_t$. The prover must show some $S_t$ exists. He proves $\\exists S_t$ by building it.',
    lines: ['rhs-exists'],
    defines: [],
  },
  {
    role: 'prover',
    lead: 'The prover massages $S_{t-1}$ into $S_t$.',
    says: 'He replaces "passes the exam" with "failed it", to match reality. He replaces the dream "lawyer" with the new dream "doctor". That is $S_t$.',
    lines: ['rhs-exists'],
    defines: ['S_t'],
  },
  {
    role: 'prover',
    lead: 'Check 1: $S_t$ is consistent with $A_t$.',
    says: 'The oracle assured him $S_{t-1}$ was consistent with $A_{t-1}$. Building $S_t$ did not change anything the son already did. And $S_t$ has him failing the law test, which matches the decision at time $t$.',
    lines: ['rhs-consistent'],
    defines: [],
  },
  {
    role: 'prover',
    lead: 'Check 2: $S_t$ is valid.',
    says: 'The oracle assured him $S_{t-1}$ was valid. The change did not break that: being a doctor instead is still a valid life.',
    lines: ['rhs-valid'],
    defines: [],
  },
  {
    role: 'prover',
    lead: 'Check 3: $val(S_t) \\ge val(S_{t-1})$.',
    says: 'In the mom\'s eyes, being a doctor is as good as being a lawyer. So $S_t$ is still optimal.',
    lines: ['rhs-val'],
    defines: ['val'],
  },
  {
    role: null,
    lead: 'This completes the game.',
    says: 'The prover built an $S_t$ that passes all three checks, so $LI_t$ holds: the son has not gone wrong.',
    lines: ['rhs-exists', 'rhs-consistent', 'rhs-valid', 'rhs-val'],
    defines: [],
  },
]
