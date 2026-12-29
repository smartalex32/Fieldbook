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
    figureAfter: 'Ask a precise question about the same network',
    conceptFigures: {
      'Respect which way data may move': 'one-way',
    },
    intuition: 'A road map can tell you whether a town can be reached, which way is quickest and how much traffic the roads can take. These are three different questions about one map. The first step is to say which one you are asking.',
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
    figureAfter: 'Name the things and the links',
    conceptFigures: {
      'Choose how to reach the neighbours': 'packed-edges',
      'Agree on special cases early': 'special-cases',
    },
    title: 'Store links as lists or a matrix',
    summary: 'Read a graph representation and account for its space and neighbour access.',
    prerequisites: ['connections-and-routes'],
    sources: [introAlgorithms('lectures 9 and 11'), algorithms('§§4.1–4.2, Undirected and Directed Graphs')],
    intuition: "Number four stations and draw their links. A matrix can answer whether two stations are directly linked. A list beside each station can tell you who its neighbours are without scanning all four stations.",
    concepts: [
      ['Name the things and the links', 'A **vertex** is an item or state, and an **edge** joins two vertices. In a directed graph an edge has a source and a destination. An undirected edge allows movement in either direction.\n\nA **weight** is a number on an edge, such as a delay or a price. The cost of a route is the sum of its weights. A zero cost is a valid label, distinct from an absent edge.'],
      ['Choose how to reach the neighbours', 'An **adjacency list** stores the outgoing neighbours of each vertex. It uses $O(V+E)$ slots, where $V$ counts vertices and $E$ counts edges. An undirected edge usually uses two list entries.\n\nA **matrix** has a row and a column for every vertex. It uses $O(V^2)$ slots, can look up a particular pair in constant time, and has to scan a whole row to list neighbours. A packed list puts all neighbours in one array and keeps the position where each vertex’s part starts. That layout suits mostly fixed scientific data and can make an individual insertion expensive.'],
      ['Agree on special cases early', 'An isolated vertex still belongs in the vertex set. Specify whether duplicates represent different physical links and whether an edge may lead from a vertex to itself, which is called a self-loop. A matrix that stores one value per pair must combine **parallel edges**, two edges between the same pair, or use another representation.'],
    ],
  }),
  practice({
    id: 'traversals-and-dependencies',
    figureAfter: 'Visit in layers or descend a branch',
    conceptFigures: {
      'Detect a cycle before ordering tasks': 'active-means-cycle',
      'Separate reachability from mutual reachability': 'collapse-group',
    },
    title: 'Explore neighbours and dependencies',
    summary: 'Trace breadth-first and depth-first search and use finishing order for directed dependencies.',
    prerequisites: ['connections-and-routes', 'graph-representations', 'sequences-and-deques'],
    sources: [introAlgorithms('lectures 9–10'), algorithms('§§4.1–4.2, traversal, topological sort and Kosaraju–Sharir', '42digraph/')],
    intuition: "A build system follows links between tasks. Exploring one step outward at a time answers a different question from following one chain as far as possible before returning.",
    lab: 'routes',
    labOptions: { initialAlgorithm: 'bfs' },
    labPrompt: 'Breadth-first is selected on a graph with a cycle. Step to the end and note the order of the visits. Then choose Depth-first and compare. Finally choose target F, which has no links at all.',
    labModelNote: 'Neighbours are taken in a fixed order. A different order could change which path depth-first search finds.',
    concepts: [
      ['Visit in layers or descend a branch', 'Breadth-first search (BFS) keeps the vertices it still has to look at in a queue, first in, first out. That waiting list is called the **frontier**. It marks a vertex as seen when it joins the queue, so no vertex joins twice. The first discovery of each vertex uses the fewest edges because earlier layers are fully processed first.\n\nDepth-first search (DFS) follows one branch before returning, using recursive calls or its own stack. Every vertex has a moment when the search enters it and a later moment when the search has finished with it. Both look at each vertex and each neighbour entry a constant number of times, so a full traversal on lists takes $O(V+E)$ work.'],
      ['Detect a cycle before ordering tasks', 'During directed DFS mark each vertex as unseen, active (entered and not finished) or finished. An edge to an active vertex leads back to a vertex on the current path, which proves that there is a cycle. If there is none, reversing finishing order gives a topological order, one in which every edge goes forward.\n\nA directed graph without cycles is called a **directed acyclic graph (DAG)**. In an undirected graph every edge can be followed back at once, so ignore the edge back to the parent when checking cycles. With parallel edges, identify the actual parent edge rather than ignoring every edge to that vertex.'],
      ['Separate reachability from mutual reachability', 'Repeated BFS or DFS from each unseen vertex finds the **connected components** of an undirected graph, the groups whose members can all reach each other.\n\nFor a directed graph a **strongly connected component (SCC)** groups mutually reachable vertices. Kosaraju’s algorithm finds them with two passes. First reverse every edge, run DFS and note the order in which vertices finish.\n\nThen go back to the original graph and take the vertices in the opposite order, last finished first. Each search from a vertex without a group collects exactly one group, because this order handles every other group it could reach before it.\n\nTreat each SCC as one vertex and the result has no cycles.'],
    ],
    example: ['Inspect a build dependency', 'A→B, B→C and C→B make B and C mutually reachable. A can reach both, while neither returns to A. A topological ordering of individual tasks is impossible. Collapsing {B,C} leaves A→{B,C}, which can be ordered.'],
    questions: [
      ['What does following the DFS parent pointers from a discovered vertex back to the root recover?', 'It recovers a path between the two vertices. The path reflects DFS discovery order and may use more edges than a shortest path.'],
      ['What distance guarantee does a BFS parent chain give in an unweighted graph?', 'It has the fewest possible edges from the search root to the discovered vertex.'],
    ],
  }),
  practice({
    id: 'shortest-paths',
    figureAfter: 'Relax one edge at a time',
    conceptFigures: {
      'Relax one edge at a time': 'settled-too-soon',
      'Include negative edges or answer all pairs': 'through-b',
      'Guide a target search with a lower bound': 'guess-ahead',
    },
    knowledgeCheck: checkpoints.paths,
    title: 'Find a cheapest route',
    summary: 'Choose a shortest-path method by weight assumptions, query scope and heuristic guarantees.',
    prerequisites: ['traversals-and-dependencies', 'heaps-tries-and-dsu'],
    sources: [introAlgorithms('lectures 11–14'), designAlgorithms('lecture 11, All-pairs Shortest Paths'), astar, astarCorrection],
    intuition: "A direct link may cost more than a route with a stop. Keep the cheapest route found so far for each station and update its cost when a better route turns up.",
    lab: 'routes',
    labOptions: { initialAlgorithm: 'dijkstra', initialFixture: 'weighted' },
    labPrompt: 'Dijkstra is selected on Weighted routes. Step to the end and read the route to D and its cost. Choose Breadth-first and see a route with fewer links that costs more. Then choose the Reopening example and compare A* with and without reopening at the last step.',
    labModelNote: 'A* estimates are given for target D on Weighted routes and for target G on the Reopening example. For other targets the estimate is 0. No cost is negative.',
    concepts: [
      ['Relax one edge at a time', 'A tentative distance $d(v)$ stores the best known cost to vertex $v$. Initialise the source to zero and everything else to infinity. For an edge $u\\to v$ of weight $w(u,v)$, update $d(v)$ and its parent when $d(u)+w(u,v)<d(v)$. All three quantities share the same additive cost unit. This update is called **relaxing** the edge.\n\n**Dijkstra’s algorithm** always continues from the waiting vertex with the smallest tentative distance, and that distance is then settled. No edge has a negative cost, so a route through a vertex that is further away cannot make a settled distance smaller.\n\nWith a binary heap in which a waiting vertex can be given a smaller distance, the time bound is $O((V+E)\\log V)$ for $V\\ge2$. A simpler version adds the vertex again and skips old entries when they come out. Its heap may hold up to $O(E)$ entries.'],
      ['Include negative edges or answer all pairs', '**Bellman–Ford** relaxes every edge, and repeats this $V-1$ times. If a further round still improves a distance, the graph has a negative cycle that can be reached. Without reachable negative cycles, a shortest path need not visit a vertex twice, so it uses at most $V-1$ edges. A reachable negative cycle makes finite shortest distances meaningless at vertices it can reach.\n\nBellman–Ford costs $O(VE)$ relaxation work.\n\nIn a directed acyclic graph (DAG), one pass over the vertices in topological order is enough, even with negative weights. **Floyd–Warshall** finds the cheapest cost between every pair. It considers each vertex $k$ in turn as an additional possible stop and takes the smaller of a current distance and the route via $k$.\n\nThe loop over the stops $k$ must be the outermost one, around the loops over sources and destinations. This costs $\\Theta(V^3)$ work and $\\Theta(V^2)$ distance slots. The diagonal of the table holds the cost from each vertex to itself. A negative number there means a negative cycle.',
        'For the all-pairs update, suppose a direct A→C edge costs 9 and A→B and B→C cost 2 and 3.\n\nOnce B is allowed as an intermediate, the A,C matrix entry becomes $\\min(9,2+3)=5$ cost units.\n\nAfter visiting every intermediate, a pair has no cheapest route only if a route from its source can reach a vertex with a negative diagonal entry and then continue to its destination. Each turn round that cycle would make the route cheaper.'],
      ['Guide a target search with a lower bound', 'A* (say “A star”) orders candidates by $f(v)=d(v)+h(v)$, where $h(v)$ is an estimate of the cost that remains, in the same unit as $d(v)$. Such an estimate is called a **heuristic**. An **admissible** heuristic never exceeds the true remaining cost.\n\nA **consistent** heuristic satisfies $h(u)\\le w(u,v)+h(v)$ and $h(\\text{goal})=0$. In words, the estimate never drops by more than the cost of the edge just followed. With a consistent heuristic and no negative costs, each vertex has to be settled only once.\n\nWith an admissible but inconsistent heuristic, a cheaper way to a settled vertex may turn up later. Put that vertex back among the waiting ones, which is called **reopening** it. With zero heuristic, A* uses the same priority as Dijkstra.'],
    ],
    example: ['Check the weight assumptions', 'Edges A→B cost 4, A→C cost 1, C→B cost 1 and B→D cost 3. Dijkstra settles A, C, B, D with final cost 5 to D. A BFS path A→B→D takes two hops and costs 7. If C→B had cost −3 and A→C were 5, Dijkstra would settle B at 4 before considering C, missing the path of cost 2 to B.'],
    questions: [
      ['Which single-source shortest-path algorithm can also detect a reachable negative cycle when edge weights may be negative?', 'Use Bellman–Ford. After its normal relaxation passes, check whether a reachable edge can still be relaxed.'],
      ['Which shortest-path method can process a directed acyclic graph with negative edge weights in one pass?', 'Relax outgoing edges in topological order. Each vertex follows all its predecessors, so its best distance is settled before its outgoing edges are processed.'],
    ],
  }),
  practice({
    id: 'flows-and-cuts',
    figureAfter: 'Leave a way to undo a choice',
    conceptFigures: {
      'Constrain the total across every edge': 'first-flow',
      'Use a cut as a certificate': 'cut-proof',
    },
    title: 'Route shared capacity',
    summary: 'Trace residual augmentation and certify a maximum flow with a cut.',
    prerequisites: ['shortest-paths'],
    sources: [designAlgorithms('lectures 13–14, Maximum Flow, Minimum Cut and Matching'), algorithms('§6.4, Maximum Flow')],
    intuition: "Several routes from a sensor to an archive can share a link. Sending more down one route leaves less capacity for others. Sometimes you need to take back an earlier assignment to move more traffic overall.",
    lab: 'flow',
    labPrompt: 'Two units arrive because the second one takes back part of the first. Step back to see each route. Then switch off “Allow taking units back” and see the method stop at one unit.',
    labModelNote: 'Every link carries whole units. The route with the fewest links is tried first.',
    concepts: [
      ['Constrain the total across every edge', 'A flow assigns a quantity to each directed edge from zero up to its capacity. What enters a vertex between the two ends must leave it again. The **source** sends the flow out and the **sink** receives it. This can model batches per second through a relay network. Sending maximum flow can use multiple routes.'],
      ['Leave a way to undo a choice', 'A **residual graph** shows what can still change. On an edge of capacity $c$ that carries flow $f$, up to $c-f$ more can go forward. Up to $f$ can also go backward, which means taking back flow that was sent earlier.\n\nA path from source to sink with room on every step is an **augmenting path**. The smallest room along it is the most you can add in one go. The Edmonds–Karp method always takes such a path with the fewest edges, found by breadth-first search. It has $O(VE^2)$ running time.'],
      ['Use a cut as a certificate', 'A **cut** divides the vertices into two sides, with the source on one and the sink on the other. Everything that flows has to cross it, so no flow can be larger than the total capacity of the edges that cross from the source side to the sink side.\n\nWhen the residual graph has no augmenting path, let the source side be the vertices it can still reach. Every edge that crosses forward is full, and no edge that crosses backward carries anything. The capacity of the cut then equals the flow, which proves that no larger flow exists.'],
    ],
    example: ['Cancel a first assignment', 'Unit-capacity arcs run S→A, S→B, A→X, A→Y, B→X, X→T and Y→T. Sending S→A→X→T first uses the only room at X→T. The residual path S→B→X→A→Y→T cancels A→X and reroutes A to Y, allowing two units total. The outgoing cut at S has capacity two.'],
    question: ['If two available paths share an edge with capacity five, may each send four units at the same time?', 'No. The shared edge sees their sum of eight, above capacity. At most five units together can cross that edge.'],
  }),
];
