import { checkpoints } from './assessments.js';
import { algorithms, designAlgorithms, introAlgorithms, practice, reading } from './lesson.js';

const astar = {
  label: 'Hart, Nilsson and Raphael, A Formal Basis for the Heuristic Determination of Minimum Cost Paths',
  url: 'https://ai.stanford.edu/~nilsson/OnlinePubs-Nils/PublishedPapers/astar.pdf',
};
const astarCorrection = {
  label: 'Hart, Nilsson and Raphael, A* optimality correction (1972)',
  url: 'https://cse.sc.edu/~mgv/csce580sp15/astarHNR1972.pdf',
};

export const graphs = [
  reading({
    id: 'connections-and-routes',
    title: 'What can you infer from connections?',
    summary: 'Distinguish reachability, route cost and shared capacity.',
    prerequisites: ['heaps-tries-and-dsu'],
    sources: [introAlgorithms('lectures 9–11'), designAlgorithms('lecture 13, Max Flow and Min Cut')],
    concepts: [
      ['Ask a precise question about the same network', 'Data moves from an instrument through relay stations to an archive. Can it reach the archive at all? Which route has the shortest total delay? How much data can all the relays carry at once? The same drawing supports different questions once every link has the right meaning.'],
      ['Respect which way data may move', 'A relay can accept data from a device that cannot accept a reply. Draw that connection with an arrow. If the path has to follow those arrows, reversing a route may be impossible. A route query should state the source and destination, and what it means when the destination cannot be reached.'],
    ],
  }),
  reading({
    id: 'graph-representations',
    title: 'Store links as lists or a matrix',
    summary: 'Read a graph representation and account for its space and neighbour access.',
    prerequisites: ['connections-and-routes'],
    illustration: true,
    sources: [introAlgorithms('lectures 9 and 11'), algorithms('§§4.1–4.2, Undirected and Directed Graphs')],
    intuition: "Number four stations and draw their links. A matrix can answer whether two stations are directly linked. A list beside each station can tell you who its neighbours are without scanning all four stations.",
    concepts: [
      ['Name the things and the links', 'A **vertex** is an item or state, and an **edge** joins two vertices. In a directed graph an edge has a source and a destination. An undirected edge allows movement in either direction. A **weight** is an additive cost or other label when the problem defines it. A zero cost is a valid label, distinct from an absent edge.'],
      ['Choose how to reach the neighbours', 'An adjacency list stores outgoing neighbours per vertex and uses $O(V+E)$ slots, where $V$ counts vertices and $E$ counts edges. An undirected edge usually uses two list entries. A matrix uses $O(V^2)$ slots and can look up a particular pair in constant time but scans a whole row to list neighbours. A packed list uses offsets into one contiguous edge array. That layout suits mostly fixed scientific data and can make an individual insertion expensive.'],
      ['Agree on special cases early', 'An isolated vertex still belongs in the vertex set. Specify whether duplicates represent different physical links and whether self-loops are allowed. A matrix that stores one value per pair must combine parallel edges or use another representation.'],
    ],
  }),
  practice({
    id: 'traversals-and-dependencies',
    title: 'Explore neighbours and dependencies',
    summary: 'Trace breadth-first and depth-first search and use finishing order for directed dependencies.',
    prerequisites: ['connections-and-routes', 'graph-representations', 'sequences-and-deques'],
    lab: 'routes',
    labOptions: { initialAlgorithm: 'bfs' },
    labPrompt: 'Keep the Directed cycle fixture and compare Breadth-first and Depth-first. Inspect the frontier and choose the isolated target F.',
    labModelNote: 'Neighbours follow fixture order. Breadth-first paths minimise hop count. A depth-first path follows the discovery tree.',
    sources: [introAlgorithms('lectures 9–10'), algorithms('§§4.1–4.2, traversal, topological sort and Kosaraju–Sharir', '42digraph/')],
    intuition: "A build system follows links between tasks. Exploring one step outward at a time answers a different question from following one chain as far as possible before returning.",
    concepts: [
      ['Visit in layers or descend a branch', 'Breadth-first search (BFS) uses a first-in, first-out queue and marks vertices on enqueue. The first discovery of each vertex uses the fewest edges because earlier layers are fully processed first. Depth-first search (DFS) follows one branch before returning, using recursive calls or an explicit stack. It exposes entry and exit events. Both scan each vertex and adjacency entry at most a constant number of times when implemented with appropriate state, so a full traversal on lists takes $O(V+E)$ work.'],
      ['Detect a cycle before ordering tasks', 'During directed DFS mark each vertex unseen, active or finished. An edge to an active vertex returns to an ancestor on the current DFS path and certifies a cycle. If none exists, reversing finishing order gives a topological order, one in which every edge goes forward. A directed acyclic graph is a DAG. For a simple undirected graph, ignore the edge back to the parent when checking cycles. With parallel edges, identify the actual parent edge rather than ignoring every edge to that vertex.'],
      ['Separate reachability from mutual reachability', 'Repeated BFS or DFS from each unseen vertex finds connected components in an undirected graph. For a directed graph a **strongly connected component (SCC)** groups mutually reachable vertices. In Kosaraju’s algorithm, collect finishing order on the reversed graph, then traverse the original in reverse finishing order, starting each component from an unassigned vertex. Finish-order priority keeps traversals from spilling into a later unassigned component. Treat each SCC as one vertex to obtain an acyclic graph.'],
    ],
    example: ['Inspect a build dependency', 'A→B, B→C and C→B make B and C mutually reachable. A can reach both, while neither returns to A. A topological ordering of individual tasks is impossible. Collapsing {B,C} leaves A→{B,C}, which can be ordered.'],
    questions: [
      ['What does following the DFS parent pointers from a discovered vertex back to the root recover?', 'It recovers a path between the two vertices. The path reflects DFS discovery order and may use more edges than a shortest path.'],
      ['What distance guarantee does a BFS parent chain give in an unweighted graph?', 'It has the fewest possible edges from the search root to the discovered vertex.'],
    ],
  }),
  practice({
    id: 'shortest-paths',
    knowledgeCheck: checkpoints.paths,
    title: 'Find a cheapest route',
    summary: 'Choose a shortest-path method by weight assumptions, query scope and heuristic guarantees.',
    prerequisites: ['traversals-and-dependencies', 'heaps-tries-and-dsu'],
    lab: 'routes',
    labOptions: { initialAlgorithm: 'dijkstra', initialFixture: 'weighted' },
    labPrompt: 'Compare Breadth-first and Dijkstra on Weighted routes. Then use Reopening counterexample and compare the two A* variants at target G.',
    labModelNote: 'The weighted fixture uses a consistent heuristic for D. The reopening fixture uses an admissible but inconsistent heuristic for G. Both use nonnegative edge costs.',
    sources: [introAlgorithms('lectures 11–14'), designAlgorithms('lecture 11, All-pairs Shortest Paths'), astar, astarCorrection],
    intuition: "A direct link may cost more than a route with a stop. Keep the cheapest route found so far for each station and update its cost when a better route turns up.",
    concepts: [
      ['Relax one edge at a time', 'A tentative distance $d(v)$ stores the best known cost to vertex $v$. Initialise the source to zero and everything else to infinity. For an edge $u\\to v$ of weight $w(u,v)$, update $d(v)$ and its parent when $d(u)+w(u,v)<d(v)$. All three quantities share the same additive cost unit. Dijkstra’s algorithm extracts the smallest live tentative distance first. Nonnegative edges ensure a later route through another unsettled vertex cannot improve a distance already settled. With a binary heap and indexed decrease-key, the time bound is $O((V+E)\\log V)$ for $V\\ge2$. A duplicate-entry heap can skip stale entries and may hold up to $O(E)$ entries.'],
      ['Include negative edges or answer all pairs', 'Bellman–Ford repeats edge relaxation $V-1$ times and checks for a further improvement from a reachable vertex. Without reachable negative cycles, a shortest path can be simple and use at most $V-1$ edges. A reachable negative cycle makes finite shortest distances meaningless at vertices it can reach. Bellman–Ford costs $O(VE)$ relaxation work. In a directed acyclic graph (DAG), a single topological pass handles negative weights. Floyd–Warshall considers every vertex $k$ as an additional possible intermediate and takes the smaller of a current distance and the route via $k$. Put the intermediate loop outside the source and destination loops. This costs $\\Theta(V^3)$ work and $\\Theta(V^2)$ distance slots. A negative diagonal signals a negative cycle.',
        'For the all-pairs update, suppose a direct A→C edge costs 9 and A→B and B→C cost 2 and 3. Once B is allowed as an intermediate, the A,C matrix entry becomes $\\min(9,2+3)=5$ cost units. After visiting every intermediate, mark a source–destination pair as unbounded below only if its route can reach a negative diagonal vertex and then continue to its destination.'],
      ['Guide a target search with a lower bound', 'A* orders candidates by $f(v)=d(v)+h(v)$, where $h(v)$ estimates remaining cost and uses the same unit as $d(v)$. Admissibility means $h(v)$ never exceeds the true remaining cost. Consistency demands $h(u)\\le w(u,v)+h(v)$ and $h(\\text{goal})=0$. A closed-set graph search on nonnegative costs can settle each vertex once with consistency. With an admissible but inconsistent heuristic, allow reopening vertices if a better path arrives. With zero heuristic, A* uses the same priority as Dijkstra.'],
    ],
    example: ['Check the weight assumptions', 'Edges A→B cost 4, A→C cost 1, C→B cost 1 and B→D cost 3. Dijkstra settles A, C, B, D with final cost 5 to D. A BFS path A→B→D takes two hops and costs 7. If C→B had cost −3 and A→C were 5, Dijkstra would settle B at 4 before considering C, missing the path of cost 2 to B.'],
    questions: [
      ['Which single-source shortest-path algorithm can also detect a reachable negative cycle when edge weights may be negative?', 'Use Bellman–Ford. After its normal relaxation passes, check whether a reachable edge can still be relaxed.'],
      ['Which shortest-path method can process a directed acyclic graph with negative edge weights in one pass?', 'Relax outgoing edges in topological order. Each vertex follows all its predecessors, so its best distance is settled before its outgoing edges are processed.'],
    ],
  }),
  practice({
    id: 'flows-and-cuts',
    title: 'Route shared capacity',
    summary: 'Trace residual augmentation and certify a maximum flow with a cut.',
    prerequisites: ['shortest-paths'],
    illustration: true,
    sources: [designAlgorithms('lectures 13–14, Maximum Flow, Minimum Cut and Matching'), algorithms('§6.4, Maximum Flow')],
    intuition: "Several routes from a sensor to an archive can share a link. Sending more down one route leaves less capacity for others. Sometimes you need to take back an earlier assignment to move more traffic overall.",
    concepts: [
      ['Constrain the total across every edge', 'A flow assigns a quantity to each directed edge from zero up to its capacity. Flow must enter and leave every intermediate vertex in equal amounts. The source supplies the net flow and the sink receives it. This can model batches per second through a relay network. Sending maximum flow can use multiple routes.'],
      ['Leave a way to undo a choice', 'A **residual graph** lists remaining capacity. On an edge of capacity $c$ and current flow $f$, the forward residual is $c-f$ and the reverse residual contributes $f$, in the original capacity unit. A reverse augmentation cancels part of the old flow. The minimum residual capacity on a source-to-sink path is the maximum increment you can send on that path. With breadth-first path choice, Edmonds–Karp has $O(VE^2)$ running time.'],
      ['Use a cut as a certificate', 'A cut separates the source side from the sink side. Any feasible flow is bounded by the sum of capacities crossing the cut in the forward direction. When the residual graph has no augmenting path, let the source side be the vertices it can still reach. All crossing forward edges are saturated and all crossing reverse-direction flows are zero. The cut’s capacity equals the achieved flow and proves maximality.'],
    ],
    example: ['Cancel a first assignment', 'Unit-capacity arcs run S→A, S→B, A→X, A→Y, B→X, X→T and Y→T. Sending S→A→X→T first uses the only room at X→T. The residual path S→B→X→A→Y→T cancels A→X and reroutes A to Y, allowing two units total. The outgoing cut at S has capacity two.'],
    question: ['If two available paths share an edge with capacity five, may each send four units at the same time?', 'No. The shared edge sees their sum of eight, above capacity. At most five units together can cross that edge.'],
  }),
];
