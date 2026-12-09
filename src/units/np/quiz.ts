import type { QuizQuestion } from '../types'

const TF = ['True', 'False']
const T = 0
const F = 1

const tf = (q: string, answer: number, why: string): QuizQuestion => ({ q, choices: TF, answer, why })

export const quiz: QuizQuestion[] = [
  // ---------- Reductions: direction and meaning ----------
  tf(
    '$P_{alg} \\le P_{oracle}$ means we design an algorithm for $P_{alg}$ that uses a supposed algorithm for $P_{oracle}$ as a subroutine.',
    T,
    'That is the definition. The oracle is the problem on the right of $\\le$.',
  ),
  tf(
    'If $P_{alg} \\le_{poly} P_{oracle}$ and $P_{oracle}$ has a poly-time algorithm, then $P_{alg}$ has a poly-time algorithm.',
    T,
    'Run Alg_alg with the real algorithm in place of the oracle: poly-time work plus poly-time calls. Easiness flows from oracle to alg.',
  ),
  tf(
    'If $P_{alg} \\le_{poly} P_{oracle}$ and $P_{alg}$ has a poly-time algorithm, then $P_{oracle}$ has a poly-time algorithm.',
    F,
    'Knowing the easier problem is easy says nothing about the harder one. Matching $\\le$ SAT is true and Matching is in P, but that does not make SAT easy.',
  ),
  tf(
    'If $P_{alg} \\le_{poly} P_{oracle}$ and $P_{alg}$ likely has no poly-time algorithm, then $P_{oracle}$ likely has none either.',
    T,
    'Contrapositive of "oracle fast implies alg fast". Hardness flows from alg to oracle.',
  ),
  tf(
    'If $P_{alg} \\le_{poly} P_{oracle}$ and $P_{oracle}$ has no poly-time algorithm, then $P_{alg}$ has no poly-time algorithm.',
    F,
    'The oracle being hard says nothing about the alg side. You can reduce an easy problem to a very hard one (anything in P reduces to Halting).',
  ),
  tf(
    'To prove a new problem $P_{new}$ is NP-hard, it is enough to show $P_{new} \\le_{poly} SAT$.',
    F,
    'Wrong direction. That only shows $P_{new}$ is no harder than SAT. You need $SAT \\le_{poly} P_{new}$, with $P_{new}$ as the oracle.',
  ),
  tf(
    'To prove $P_{new}$ is NP-hard, you pretend you have an oracle for $P_{new}$ and use it to solve a known NP-complete problem.',
    T,
    'That is $SAT \\le P_{new}$: $P_{new}$ plays the oracle, the known hard problem is $P_{alg}$.',
  ),
  tf(
    '$P_{alg} \\le P_{oracle}$ can be read as "$P_{oracle}$ is at least as easy as $P_{alg}$".',
    F,
    'Backwards. $P_{alg}$ is at least as easy as $P_{oracle}$; $P_{oracle}$ is at least as hard as $P_{alg}$.',
  ),
  tf(
    'For the reduction to be correct, InstanceMap only has to send yes instances of $P_{alg}$ to yes instances of $P_{oracle}$.',
    F,
    'Almost true. Alg_alg returns the oracle\'s answer, so no instances must also map to no instances. You need the full iff.',
  ),
  tf(
    'InstanceMap must be onto: every instance of $P_{oracle}$ must be the image of some instance of $P_{alg}$.',
    F,
    'The map only needs to send each $I_{alg}$ to an $I_{oracle}$ with the same answer. Most oracle instances (like most graphs) are never produced.',
  ),
  tf(
    'For $\\le_{poly}$, the InstanceMap itself must run in time polynomial in $|I_{alg}|$.',
    T,
    'If the map took exponential time, a fast oracle would not give a fast algorithm for $P_{alg}$.',
  ),
  tf(
    'In Jeff\'s Q22, proving the reduction correct needs: InstanceMap gives a valid instance, SolutionMap sends valid oracle solutions to valid alg solutions, and ReverseSolutionMap sends valid alg solutions to valid oracle solutions.',
    T,
    'Those are exactly the three parts. SolutionMap gives "oracle yes implies alg yes", ReverseSolutionMap gives "alg yes implies oracle yes".',
  ),
  tf(
    'If the oracle is kind and returns $S_{oracle}$, Alg_alg returns $S_{alg} = $ ReverseSolutionMap$(S_{oracle})$.',
    F,
    'Alg_alg uses SolutionMap (oracle solution to alg solution). ReverseSolutionMap is only used in the correctness proof.',
  ),
  tf(
    'Reductions can be used to design new algorithms, to argue that a problem is hard, and to show two problems are essentially the same.',
    T,
    'Jeff\'s three purposes: new algorithms (Matching $\\le$ Flow), hardness (SAT $\\le$ X), equivalence classes (Scheduling $\\equiv$ Colouring).',
  ),
  tf(
    'Matching $\\le$ Network Flow was used to show that matching is likely hard.',
    F,
    'It gave an algorithm for matching from a flow algorithm, so it shows matching is easy. Flow is in P.',
  ),
  tf(
    'Reductions are transitive: if $A \\le_{poly} B$ and $B \\le_{poly} C$, then $A \\le_{poly} C$.',
    T,
    'Compose the instance maps. A poly of a poly is a poly. This is why "$SAT \\le P$" is enough for NP-hard.',
  ),
  tf(
    'If $P_{alg} \\le_{poly} P_{oracle}$ and $P_{oracle}$ is NP-hard, then $P_{alg}$ is NP-hard.',
    F,
    'Hardness flows the other way. Any problem in P reduces to SAT, and problems in P are not (believed) NP-hard.',
  ),
  tf(
    'If $P_{alg} \\le_{poly} P_{oracle}$ and $P_{alg}$ is NP-hard, then $P_{oracle}$ is NP-hard.',
    T,
    'Everything in NP reduces to $P_{alg}$, which reduces to $P_{oracle}$. Chain them.',
  ),

  // ---------- Size, time, pseudo-polynomial ----------
  tf(
    'The size of an input that is a single integer $N$ is $N$.',
    F,
    'Size is the number of bits, about $\\log_2 N$. Jeff: never use an integer\'s value as its size, it is exponentially larger.',
  ),
  tf(
    'The knapsack DP that runs in $\\Theta(nW)$ time, where $W$ is the capacity, is a polynomial-time algorithm.',
    F,
    'It is pseudo-polynomial. $W$ is written in $\\log W$ bits, so $nW$ is exponential in the input size.',
  ),
  tf(
    'Subset Sum is NP-complete even though it has a dynamic programming algorithm running in $O(nT)$ time, where $T$ is the target.',
    T,
    '$O(nT)$ is polynomial in the value $T$ but exponential in its bit length. No contradiction.',
  ),
  tf(
    'If the numbers in a knapsack instance were written in unary, the $\\Theta(nW)$ DP would be polynomial in the input size.',
    T,
    'In unary, $W$ takes $W$ symbols, so $nW$ is polynomial in the length of the input. That is why it is called pseudo-polynomial.',
  ),
  tf(
    'Measuring time in seconds, machine cycles, or lines of code executed can change whether an algorithm is polynomial.',
    F,
    'They differ by a multiplicative constant, which does not change polynomial vs exponential.',
  ),
  tf(
    'The time complexity of a problem is the worst-case time of the fastest algorithm that solves it.',
    T,
    '$\\text{Time}_P(n) = \\text{Time}_A(n)$ for the fastest $A$ solving $P$, and $\\text{Time}_A(n)$ is a max over inputs of size $n$.',
  ),
  tf(
    'Proving a lower bound on a problem\'s time is usually easier than proving an upper bound.',
    F,
    'An upper bound needs one algorithm. A lower bound must beat every possible algorithm. That is why we use reductions to argue hardness.',
  ),

  // ---------- P, NP, witnesses ----------
  tf('NP stands for "not polynomial".', F, 'NP is Non-deterministic Polynomial time. Every problem in P is in NP.'),
  tf('$P \\subseteq NP$.', T, 'If you can solve it in poly time, Valid can ignore the witness and just solve it. You do not even need the fairy godmother.'),
  tf('It has been proved that $P \\ne NP$.', F, 'It is open. Most people believe it, but nobody has proved it either way.'),
  tf(
    'A decision problem is in NP iff there is a poly-time Valid$(I, S)$ such that $I$ is a yes instance iff some $S$ has Valid$(I, S) = $ yes.',
    T,
    'Jack Edmonds\' witness definition. Poly time is measured in $|I|$.',
  ),
  tf(
    'For a problem in NP, it is enough that Valid$(I,S)$ runs in time polynomial in the size of the witness $S$.',
    F,
    'Almost true. Jeff\'s key point is poly in $|I|$. If $|S|$ could be huge, poly in $|S|$ would not be poly in $|I|$.',
  ),
  tf(
    'For a problem in NP, a witness for $I$ can be exponentially longer than $I$.',
    F,
    'Valid runs in time $|I|^c$, so it can only read $|I|^c$ bits. Witnesses have size at most $|I|^c$.',
  ),
  tf(
    'For a problem in NP, an instance can have exponentially many possible witnesses.',
    T,
    'Each witness is at most $|I|^c$ bits, so there can be up to $2^{|I|^c}$ of them. That is why brute force is slow.',
  ),
  tf(
    'Every problem in NP can be solved by brute force in about $2^{|I|^c}$ time.',
    T,
    'Try every witness of at most $|I|^c$ bits with Valid. So $NP \\subseteq Exp$.',
  ),
  tf(
    'If $I$ is a no instance of a problem in NP, a fairy godmother can always give a short witness that convinces your poly-time boss the answer is No.',
    F,
    'That is co-NP. For an NP problem a no instance likely has no such witness, unless the problem is also in co-NP.',
  ),
  tf(
    'NP is defined for decision problems: the answer to each instance is Yes or No.',
    T,
    'Optimization problems are turned into decision problems by adding a threshold ("is there a flow of value at least 17?").',
  ),
  tf(
    'Every problem in NP is computable.',
    T,
    'Brute force over all $2^{|I|^c}$ witnesses always halts.',
  ),
  tf(
    'The Halting problem is in NP because a halting computation is a witness that the program halts.',
    F,
    'Almost true. The computation is a witness, but it can be arbitrarily long, not polynomial in $|I|$. That makes Halting recognizable, not NP.',
  ),
  tf(
    'Recognizable (acceptable) is like NP except Valid does not have to run in poly time and the witness has no size bound.',
    T,
    'Jeff\'s Q19. The recognizer searches for a witness and finds one iff one exists.',
  ),

  // ---------- co-NP and the picture ----------
  tf(
    'A problem is in co-NP if every no instance has a short witness that can be checked in poly time.',
    T,
    'co-NP is NP with the roles of Yes and No swapped.',
  ),
  tf(
    '"Is this formula a tautology (true under every assignment)?" is in NP: a satisfying assignment is the witness.',
    F,
    'One assignment shows it is satisfiable, not that it is always true. A short proof of No exists (one falsifying assignment), so Tautology is in co-NP.',
  ),
  tf(
    'The decision version of network flow ("is there a flow of value at least $k$?") is in both NP and co-NP.',
    T,
    'A flow is a short witness of Yes. A cut of capacity less than $k$ is a short witness of No.',
  ),
  tf(
    'Every problem in $NP \\cap$ co-NP is known to be in P.',
    F,
    'Jeff\'s slide: in general, being in NP and co-NP does not (likely) mean being in P. Flow happens to be in P, but that is not a theorem for all.',
  ),
  tf('$P \\subseteq NP \\cap$ co-NP.', T, 'A poly-time algorithm decides both Yes and No without any witness.'),
  tf('$NP \\cup$ co-NP $\\subseteq Exp$.', T, 'Brute force over all poly-size witnesses takes exponential time, for either side.'),
  tf('$Exp \\subseteq NP$.', F, 'It is the other way around: $NP \\subseteq Exp$. Games like generalized chess are in Exp and not believed to be in NP.'),
  tf(
    'Most natural problems in NP are either in P or NP-complete; factoring and graph isomorphism are famous exceptions whose status is unknown.',
    T,
    'That is the slide. Neither is known to be in P or known to be NP-complete.',
  ),
  tf('Factoring is known to be NP-complete.', F, 'Its status is unknown. Jeff lists it as one of the exceptions.'),

  // ---------- NP-hard, NP-complete, Cook ----------
  tf(
    '$P$ is NP-hard iff every problem in NP poly-time reduces to $P$.',
    T,
    'Definition: $\\forall P\' \\in NP,\\; P\' \\le_{poly} P$.',
  ),
  tf(
    'Because of Cook\'s theorem, a problem $P$ is NP-hard iff $SAT \\le_{poly} P$.',
    T,
    'Every NP problem reduces to SAT (Cook). Chain that with $SAT \\le P$.',
  ),
  tf('Every NP-hard problem is in NP.', F, 'NP-complete = NP-hard and in NP. Halting is NP-hard but not in NP (not even computable).'),
  tf(
    'To prove a problem is NP-complete, show it is in NP and reduce a known NP-complete problem to it.',
    T,
    'Step 0 (in NP) plus NP-hard via $P_{known} \\le P_{new}$.',
  ),
  tf(
    'To prove $P_{new}$ is NP-complete, it is enough to give a poly-time reduction from SAT to $P_{new}$.',
    F,
    'Almost true. That proves NP-hard. You also need $P_{new} \\in NP$ (step 0).',
  ),
  tf(
    'NP-complete problems are known to require exponential time.',
    F,
    'Only if $P \\ne NP$, which is unproved. What is known: if one has a poly algorithm, they all do.',
  ),
  tf(
    'If any NP-complete problem has a poly-time algorithm, then $P = NP$.',
    T,
    'Every NP problem reduces to it, so every NP problem would be in P.',
  ),
  tf(
    'If $P \\ne NP$, then no NP-complete problem can be solved in poly time.',
    T,
    'If one could, then $P = NP$ by the previous fact. Contrapositive.',
  ),
  tf(
    'Every NP-complete problem poly-time reduces to every other NP-complete problem.',
    T,
    'Each is in NP, and each is NP-hard, so every NP problem (including the others) reduces to it.',
  ),
  tf(
    'Steve Cook (U of Toronto, 1971) proved Circuit Satisfiability is NP-complete, the first NP-complete problem.',
    T,
    'Jeff\'s Q16. Every other NP-completeness proof chains back to Cook.',
  ),
  tf(
    'Cook\'s theorem shows SAT $\\le_{poly}$ every problem in NP.',
    F,
    'Backwards. Cook shows every problem in NP reduces to SAT: $P\' \\le_{poly} SAT$.',
  ),
  tf(
    'If your boss gives you a problem you prove NP-complete, you should look for heuristics or approximations rather than a poly-time algorithm that works on every instance.',
    T,
    'Jeff\'s Q15. E.g. Davis-Putnam backtracking for SAT, or the $1+\\epsilon$ approximation for knapsack.',
  ),

  // ---------- Specific reductions ----------
  tf(
    'In 3-SAT $\\le$ Independent Set, each clause becomes a triangle, there is an edge between every $x$ and $\\neg x$ in different clauses, and $k$ = number of clauses.',
    T,
    'An independent set takes at most one node per triangle, so size $k$ means exactly one true literal per clause, never both $x$ and $\\neg x$.',
  ),
  tf(
    'In 3-SAT $\\le$ Independent Set, $k$ is set to the number of variables.',
    F,
    '$k$ = number of clauses: one literal picked from each clause triangle.',
  ),
  tf(
    'In 3-SAT $\\le$ Independent Set, from a satisfying assignment you build the independent set by taking every true literal node.',
    F,
    'Almost true. Two true literals in the same clause are joined by a triangle edge. Take exactly one true literal per clause.',
  ),
  tf(
    'In 3-SAT $\\le$ Independent Set, if a variable has no literal in the chosen independent set, the SolutionMap can set it either way.',
    T,
    'Each clause is already satisfied by its chosen literal, so a free variable does not matter.',
  ),
  tf(
    'In the slides\' 3-SAT $\\le$ Vertex Cover, $k = \\#var + 2\\,\\#clauses$.',
    T,
    'One vertex per variable edge ($x_T$ or $x_F$) and two per clause triangle.',
  ),
  tf(
    'In the slides\' 3-SAT $\\le$ Vertex Cover, a clause triangle needs only one of its vertices in the cover.',
    F,
    'Covering a triangle\'s three edges needs two vertices. The one left out must have its edge to the variable vertex covered, meaning that literal is true.',
  ),
  tf(
    '$G$ has an independent set of size $k$ iff $G$ has a vertex cover of size $n - k$.',
    T,
    '$S$ is independent iff every edge has an end outside $S$ iff $V - S$ is a vertex cover.',
  ),
  tf(
    '$G$ has an independent set of size $k$ iff $G$ has a clique of size $k$.',
    F,
    'Almost true. It is a clique of size $k$ in the complement graph $\\bar G$, not in $G$.',
  ),
  tf(
    'Clause-SAT is NP-hard because every 3-SAT instance is already a Clause-SAT instance.',
    T,
    'Jeff\'s Q25(a): an algorithm for Clause-SAT solves 3-SAT, so 3-SAT $\\le$ Clause-SAT.',
  ),
  tf(
    'In Clause-SAT $\\le$ Card Puzzle, each clause becomes a card and each variable becomes a row.',
    F,
    'Swapped. Each variable is a card (front $v$, back $\\neg v$) and each clause is a row.',
  ),
  tf(
    'In the card puzzle reduction, a card being flipped corresponds to its variable being negated (set false).',
    T,
    'Jeff\'s Q26(a): flipped iff the corresponding variable is negated.',
  ),
  tf(
    'In Q25\'s card proof, you may assume the extra card is not flipped, because flipping the whole deck does not change which X\'s are covered.',
    T,
    'That is the WLOG in Jeff\'s SolutionMap.',
  ),
  tf(
    'Course scheduling maps to graph colouring with courses as nodes, conflicts as edges, and time slots as colours.',
    T,
    'Cosmetically different, substantially the same. The reduction works both ways.',
  ),
  tf(
    'In Circuit-SAT $\\le$ 3-Colouring, each gate is replaced by a gadget graph whose valid 3-colourings match the gate\'s truth table.',
    T,
    'With T = green, F = red and a third colour, the gadget can only be coloured when its output equals the gate\'s function of its inputs.',
  ),
  tf(
    'Circuit-SAT $\\le$ 3-Colouring was used to get a fast algorithm for 3-colouring.',
    F,
    'It is used for hardness: Circuit-SAT is likely hard, so 3-colouring is likely hard.',
  ),
  tf('Deciding whether a graph can be 2-coloured is NP-complete.', F, '2-colouring is in P: BFS and check for an odd cycle. 3-colouring is NP-complete.'),
  tf(
    'Hamiltonian Cycle $\\le_{poly}$ TSP (decision): give edges of $G$ weight 1, non-edges weight 2, and ask for a tour of cost at most $n$.',
    T,
    'A tour of cost $n$ uses only weight-1 edges, which is a Hamiltonian cycle in $G$, and vice versa.',
  ),
  tf(
    'The decision version of shortest path ("is there an $s$-$t$ path of length at most $k$?") is NP-complete.',
    F,
    'It is in P (Dijkstra). It is in NP, but almost certainly not NP-complete. Longest simple path is the NP-hard one.',
  ),
  tf(
    'Knapsack (decision: total weight at most $W$ and total value at least $V$?) is in NP, with the chosen set of items as the witness.',
    T,
    'Summing weights and values of the chosen items takes poly time in $|I|$.',
  ),
]
