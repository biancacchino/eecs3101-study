import type { QuizQuestion } from '../types'

const TF = ['True', 'False']
const T = 0
const F = 1
const tf = (q: string, answer: number, why: string): QuizQuestion => ({ q, choices: TF, answer, why })

export const quiz: QuizQuestion[] = [
  // Generic search
  tf('In generic search, if a node is handled, then all of its neighbours have been found.', T, 'This is the "handled" loop invariant. Handling $u$ means finding all its neighbours.'),
  tf('When generic search from $s$ exits, every node of the graph has been found.', F, 'Only the nodes reachable from $s$ are found. Unreachable nodes stay not found, and that is the correct output.'),
  tf('In generic search, if $v$ is found then $v, \\pi(v), \\pi(\\pi(v)), \\dots$ traces a path back to $s$.', T, 'This is the "found" loop invariant: every found node has a known path from $s$, stored one parent at a time.'),
  tf('Generic search only computes the reachable set correctly if found nodes are handled in the order they were found.', F, 'Any found-not-handled node can be handled next. The order only matters for extra guarantees (BFS distances, DFS paths, Dijkstra weights).'),
  tf('With adjacency lists, generic search runs in $O(n + m)$ time.', T, 'Each node is handled once and each edge is looked at a constant number of times, so time is linear in the size of the graph.'),
  tf('In an undirected graph, generic search looks at each edge exactly once.', F, 'An undirected edge is seen from both ends, so twice. Still $O(m)$ total.'),
  tf('The number of found nodes is a valid measure of progress for generic search: it goes up every iteration.', F, 'Handling a node may find no new neighbours. Jeff\'s measure is the number of handled nodes, which goes up by exactly 1 each iteration.'),
  tf('At exit of generic search, a reachable node cannot be not found, because the first not-found node on a path from $s$ would have a handled predecessor.', T, 'That is the exit proof: at exit found means handled, and a handled node has all its neighbours found, a contradiction.'),

  // BFS
  tf('BFS stores its found-but-not-handled nodes in a stack.', F, 'BFS uses a queue (handle the node found longest ago). DFS uses a stack.'),
  tf('In BFS, when $v$ is first found, $d(v)$ is already the number of edges on a shortest path from $s$ to $v$.', T, 'BFS finds nodes in order of distance from $s$. If there were a shorter path, $v$ would have been found earlier.'),
  tf('At any moment, the BFS queue can hold nodes from three different distances from $s$.', F, 'The queue holds at most two consecutive layers: some at distance $k$ at the front and some at $k+1$ at the back.'),
  tf('BFS finds shortest weighted paths in any graph with positive edge weights.', F, 'BFS counts edges, not weights. With weights you need Dijkstra.'),
  tf('The $\\pi$ edges of BFS form a tree that contains a shortest path from $s$ to every reachable node.', T, 'Each node points to the node that found it, one step closer to $s$, so following $\\pi$ gives a shortest path.'),
  tf('Storing a shortest path for every node needs $\\Theta(n^2)$ space, so BFS takes $\\Omega(n^2)$ time.', F, 'BFS stores one parent $\\pi(v)$ per node, $O(n)$ space, and still runs in $O(n + m)$.'),

  // DFS
  tf('In DFS, the nodes on the stack always form a path from $s$ to the current node.', T, 'That is DFS\'s extra loop invariant. A node is pushed only along an edge from the node on top.'),
  tf('DFS from $s$ finds a path with the fewest edges from $s$ to each reachable node.', F, 'DFS goes deep first and its tree paths can be long. Shortest paths by edges come from BFS.'),
  tf('In DFS, if the current node has an edge to a node that is on the stack, the graph has a cycle.', T, 'That edge plus the stack path from that node down to the current node is a cycle (a back edge).'),
  tf('In DFS, if the current node has an edge to a node that is already handled, the graph has a cycle.', F, 'An edge to a handled (popped) node is a cross or forward edge. It does not prove a cycle; only an edge to a node still on the stack does.'),
  tf('If a directed graph has a cycle reachable from $s$, DFS from $s$ will follow some back edge.', T, 'Let $v$ be the first cycle node pushed. The cycle node $u$ before $v$ is pushed while $v$ is still on the stack, and $u \\to v$ is then a back edge.'),
  tf('If $C$ is a cycle reachable from $s$, DFS from $s$ will detect exactly the cycle $C$.', F, 'DFS is guaranteed to detect some cycle (a superset path of the one you had in mind), not necessarily that particular cycle.'),
  tf('The iterative (stack) DFS and the recursive DFS take the same time on the same graph.', T, 'They do the same thing: the iterative stack is the recursion stack.'),
  tf('Jeff\'s iterative DFS pops a node, pushes all its unfound neighbours at once, and marks it handled.', F, 'That would not keep the stack a path. Jeff stores $\\langle v, \\#\\text{edges handled} \\rangle$ and follows only the next edge of the node on top.'),
  tf('Recursive DFS from $s\'$ finds every node reachable from $s\'$.', F, 'Almost true. Its post condition is every node reachable from $s\'$ without passing through a node already marked found.'),
  tf('DFS runs in $O(n + m)$ time.', T, 'It is generic search with a stack. Each edge is followed a constant number of times.'),

  // Linear order
  tf('A directed graph has a topological sort (linear order) if and only if it has no directed cycle.', T, 'A cycle makes an order impossible; with no cycle, DFS produces one.'),
  tf('Every DAG has exactly one topological order.', F, 'Usually many orders work. Socks can go before or after pants, as long as they are before shoes.'),
  tf('Running DFS on a DAG and listing nodes in the order they are pushed (pre-order) gives a topological sort.', F, 'It is the reverse of the order nodes are popped (reverse post-order). Pre-order can put a node before one of its predecessors.'),
  tf('Running DFS on a DAG and listing nodes in reverse of the order they come off the stack gives a topological sort.', T, 'For every edge $u \\to v$, $v$ comes off the stack before $u$ does, so after reversing $u$ is before $v$.'),
  tf('For an edge $u \\to v$ in a DAG, $v$ can come off the DFS stack after $u$ does.', F, 'If $u$ is pushed first, $v$ goes on and off before $u$ comes off. If $v$ is pushed first, $u$ cannot be pushed before $v$ comes off (that would be a cycle). Either way $v$ comes off first.'),
  tf('DFS-based topological sort takes $O(n + m)$ time.', T, 'It is one DFS (restarting from unfound nodes) plus writing each node once.'),
  tf('In Jeff\'s "find a sink, put it last, delete, repeat" algorithm, finding each sink can take $O(n)$, so the total is $O(n^2)$.', T, 'You walk forward from any node until stuck. Doing that $n$ times gives $O(n^2)$, which is why DFS is better.'),
  tf('In a DAG, walking forward along edges from any node must eventually reach a sink.', T, 'There are no cycles, so you can never revisit a node, and after at most $n - 1$ steps you are stuck at a sink.'),

  // Dijkstra
  tf('Dijkstra handles the unhandled node with the smallest $d(v)$.', T, 'It keeps unhandled nodes in a priority queue keyed by $d$ and takes the minimum.'),
  tf('In Dijkstra, $d(v)$ is the shortest-path length from $s$ to $v$ as soon as $v$ is found.', F, 'That is BFS\'s guarantee. In Dijkstra $d(v)$ can still drop after $v$ is found; it is only final when $v$ is handled.'),
  tf('In Dijkstra, for each unhandled node $v$, $d(v)$ is the length of the shortest path from $s$ to $v$ whose nodes, except $v$, are all handled.', T, 'This is the "found" loop invariant: $d(v)$ is the shortest handled path.'),
  tf('Dijkstra is correct on graphs with negative edge weights as long as there is no negative cycle.', F, 'The proof needs that the rest of a path cannot reduce its length. One negative edge can make a later path shorter than an already handled $d$.'),
  tf('Dijkstra with a heap runs in $O(m \\log n)$ time.', T, 'Each edge can lower a $d$ value, and each update moves the node in the heap in $O(\\log n)$.'),
  tf('Dijkstra handles nodes in order of the number of edges from $s$.', F, 'It handles them in order of weighted distance. A path of many light edges can beat one heavy edge.'),
  tf('During Dijkstra, a node\'s $d(v)$ can only go down.', T, 'The update is $d(v) = \\min(d(v), d(u) + w)$.'),
  tf('On a graph where every weight is 1, Dijkstra computes the same distances as BFS.', T, 'With unit weights, weighted distance is the number of edges, and the two algorithms even handle the nodes in the same order (practice Q6).'),
  tf('Adding the same positive constant to every edge weight never changes which paths are shortest.', F, 'Paths with more edges get penalized more. A two-edge path of weight $1+1$ can lose to a one-edge path of weight 3 after adding 2 to each edge.'),
  tf('When Dijkstra handles $u$, a shortest path from $s$ to $u$ uses only handled nodes.', T, 'Any other path leaves the handled region at some $x$ with $d(x) \\ge d(u)$, and positive weights only add to it.'),
  tf('Dijkstra handles the node in its priority queue that was found longest ago.', F, 'That is BFS with a queue. Dijkstra takes the smallest $d$, not the oldest.'),
  tf('Dijkstra works on undirected graphs as well as directed ones.', T, 'Jeff\'s pre condition: a directed or undirected graph with positive edge weights.'),

  // Flows and cuts
  tf('For every flow $F$ and every cut $C$, $\\text{rate}(F) \\le \\text{cap}(C)$.', T, 'The net flow across $C$ equals $\\text{rate}(F)$, forward flow is at most capacity, and backward flow is at least 0.'),
  tf('The capacity of a cut $\\langle U, V \\rangle$ is the total capacity of all edges with one end in $U$ and the other in $V$.', F, 'Only edges from $U$ to $V$ count. Edges from $V$ back to $U$ add nothing to the capacity.'),
  tf('For any flow $F$ and any cut $C$, the flow from $U$ to $V$ minus the flow from $V$ to $U$ equals $\\text{rate}(F)$.', T, 'Proved by moving nodes across the cut one at a time. No leaks means the net flow across does not change.'),
  tf('The flow across a cut is the sum of the flows on edges from $U$ to $V$.', F, 'Almost true. You must subtract the flow on edges from $V$ back to $U$.'),
  tf('A valid flow must have flow in equal to flow out at every node, including $s$ and $t$.', F, 'Conservation (no leaks) holds for every node except $s$ and $t$. Otherwise the rate would be 0.'),
  tf('In every network, the value of a maximum flow equals the capacity of a minimum cut.', T, 'Max flow = min cut. The algorithm ends with a flow and a cut of equal value.'),
  tf('Every network has exactly one minimum cut.', F, 'Several cuts can share the minimum capacity. The algorithm returns one of them (the nodes reachable from $s$).'),
  tf('If $\\text{rate}(F) < \\text{cap}(C)$ for some flow $F$ and cut $C$, then $F$ is not a maximum flow.', F, 'Maybe $C$ is just not a minimum cut. Only equality proves something.'),
  tf('If $\\text{rate}(F) = \\text{cap}(C)$, then $F$ is a maximum flow and $C$ is a minimum cut.', T, 'No flow can beat any cut, so $C$ caps every flow at $\\text{rate}(F)$, and $F$ keeps every cut at least $\\text{cap}(C)$.'),
  tf('Flow is allowed to go both ways on a pair of opposite edges at once, for example 3 on $u \\to v$ and 2 on $v \\to u$.', F, 'Jeff requires unidirectional flow: one of $F\\langle u,v \\rangle$ and $F\\langle v,u \\rangle$ is 0. Opposite flows can always be cancelled.'),

  // Augmenting paths
  tf('Repeatedly pushing flow along $s$-$t$ paths with spare capacity, never decreasing any edge, can get stuck at a flow that is not maximum.', T, 'This is the local maximum problem. You sometimes need to decrease flow on an edge to raise the total, which is what backward edges allow.'),
  tf('An augmentation step can decrease the flow on some edges of the network.', T, 'Going backwards through an edge in the augmentation graph undoes flow on it, while the total rate still goes up.'),
  tf('An augmentation step can temporarily decrease $\\text{rate}(F)$.', F, 'Every augmentation adds $w > 0$ to the rate. That is the measure of progress.'),
  tf('In the augmentation graph, the arc $u \\to v$ can carry $c\\langle u,v \\rangle - F\\langle u,v \\rangle + F\\langle v,u \\rangle$.', T, 'Spare forward capacity plus the flow going the other way, which can be undone.'),
  tf('The augmentation graph has exactly the edges of the network, with capacities lowered by the current flow.', F, 'It also has backward arcs ($v \\to u$ for each $u \\to v$ with flow), and full edges disappear.'),
  tf('When there is no $s$-$t$ path in the augmentation graph, every edge from $U$ (nodes reachable from $s$) to $V$ is full and every edge from $V$ to $U$ is empty.', T, 'Otherwise that edge would give an arc leaving $U$ in the augmentation graph, and its other end would be reachable.'),
  tf('When the network flow algorithm stops, $U$ is the set of nodes reachable from $s$ in the original network $G$.', F, 'It is the set reachable from $s$ in the final augmentation graph. In $G$ itself, $t$ is usually reachable.'),
  tf('With integer capacities, the augmenting path algorithm always terminates, and the max flow it returns is integer valued.', T, 'Every bottleneck is a positive integer, so the rate goes up by at least 1 each time and all flows stay integers.'),
  tf('With any choice of augmenting paths, the network flow algorithm runs in time polynomial in the number of bits of the input.', F, 'Bad choices can take about $2c$ iterations on a network of size $\\Theta(\\log c)$. That is exponential.'),
  tf('On the diamond network with four edges of capacity $c$ and a cross edge of capacity 1, the worst choice of paths takes $2c$ iterations.', T, 'Each iteration adds 1, alternating forwards and backwards through the cross edge (practice Q8).'),
  tf('The number of iterations of the augmenting path algorithm is bounded by a function of the number of edges alone.', F, 'Fix the edges and grow the capacities: the bad example needs $2c$ iterations with only 5 edges.'),
  tf('Always choosing an augmenting path with the fewest edges gives a running time polynomial in the number of nodes, whatever the capacities.', T, 'Jeff\'s slides: fewest edges gives poly time in the number of nodes alone.'),
  tf('Always choosing the augmenting path with the largest bottleneck gives a running time polynomial in the number of nodes and the number of bits in the capacities.', T, 'The remaining flow shrinks by a factor of at least $(1 - 1/m)$ per iteration.'),
  tf('The measure of progress for the network flow algorithm is the number of edges at capacity.', F, 'It is the rate of the flow. Edges can go from full to not full when flow is undone.'),
  tf('Running max flow and taking $U$ = the nodes reachable from $s$ in the final augmentation graph gives a minimum cut.', T, 'Its capacity equals the final flow\'s rate, and no cut can be below a flow.'),
  tf('In primal-dual hill climbing, for every flow the algorithm either finds a better flow or finds a cut whose capacity equals that flow\'s rate.', T, 'That is the primal-dual step. If the step cannot go up, it hands you a "roof" of the same height.'),

  // Matching
  tf('Bipartite maximum matching reduces to max flow: $s$ to each left node with capacity 1, each right node to $t$ with capacity 1, and the graph edges from left to right.', T, 'Flow 1 into a left node lets it match at most once, and flow 1 out of a right node does the same. An integer max flow is a max matching.'),
  tf('In the matching network, the middle edges from $L$ to $R$ must have capacity exactly 1 or the reduction fails.', F, 'They can be $\\infty$. Each left node only receives 1 unit, so it can send at most 1 anyway.'),
  tf('Hall\'s theorem: a bipartite graph has a matching covering all of $L$ iff every $A \\subseteq L$ has $|A| \\le |N(A)|$.', T, 'One direction is counting; the other uses max flow = min cut on the matching network.'),
  tf('If every node in $L$ has at least one neighbour, there is a matching covering all of $L$.', F, 'Three left nodes whose only neighbours are $B$ and $D$ cannot all be matched ($|A| = 3 > 2 = |N(A)|$).'),
  tf('If every node of $L$ has degree at least $k$ and every node of $R$ has degree at most $k$ (for some $k \\ge 1$), some matching covers all of $L$.', T, 'For any $A$, $k|A| \\le$ edges leaving $A \\le k|N(A)|$, so Hall\'s condition holds.'),

  // Linear programming
  tf('Network flow can be written as a linear program.', T, 'Variables $F\\langle u,v \\rangle$, maximize the rate, with linear capacity and no-leak constraints.'),
  tf('Linear programming (real-valued variables) is NP-complete.', F, 'There is a polynomial-time algorithm. It is integer programming that is NP-complete.'),
  tf('If the variables of a linear program must be integers, the problem becomes NP-complete.', T, 'Integer programming is NP-complete. A common trick is to relax to reals and round.'),
  tf('For a long time the standard linear programming method was exponential in the worst case but fast in practice.', T, 'Jeff: when he was a grad student a poly-time algorithm was found, but people still use the method that is fast in practice.'),
  tf('In the linear program for network flow, the no-leaks constraint at a node is an inequality "flow in $\\le$ flow out".', F, 'It is an equality: flow in = flow out, for every node other than $s$ and $t$.'),
  tf('The dual of the max flow linear program corresponds to min cut.', T, 'Jeff: every LP primal has a dual, and the dual of max flow gives min cut.'),
  tf('A linear program may maximize any polynomial in its variables.', F, 'The objective and the constraints must all be linear.'),
]
