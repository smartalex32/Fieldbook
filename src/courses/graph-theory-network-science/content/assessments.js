import { item } from './lessons.js';

const assessment = (id, title, questions) => ({
  id: `${id}-review`, title, questions: questions.map((question, i) => item(`q${i + 1}`, ...question)),
});

export const reviews = {
  models: assessment('graph-models', 'Review graph encodings and routes', [
    ['graph-kinds', 'Two distinct fibres join the same pair of stations. Which map preserves separate fibre failures?', ['A simple directed graph', 'An undirected multigraph', 'A station projection'], 1, 'Parallel edges keep the two fibres distinct.'],
    ['degree-and-handshake', 'A simple graph with six vertices has degree sum 12. What is its density?', ['0.4', '0.2', '0.8'], 0, 'The degree sum gives six edges. Six vertices allow 15 pairs, so density is 6/15.'],
    ['components-and-scc', 'Which structure results from contracting each mutual dependency group?', ['A connected spanning tree', 'A directed acyclic graph', 'A graph containing the original cycles'], 1, 'A cycle between distinct groups would make their members mutually reachable.'],
  ]),
  structure: assessment('graph-structure', 'Review structural certificates', [
    ['trees-and-spanning', 'A connected graph on ten vertices has nine edges. What must hold?', ['It is a cycle', 'It is planar with two faces', 'It is a tree'], 2, 'A spanning tree uses all nine edges, leaving no cycle.'],
    ['euler-and-hamilton', 'A connected graph has exactly two odd vertices. What can be certified?', ['An open Euler trail', 'A Hamiltonian cycle', 'A closed Euler tour'], 0, 'The two odd vertices serve as the ends of the trail.'],
    ['graph-coloring', 'A graph contains a triangle and has a verified 3-colouring. What is its chromatic number?', ['Exactly three', 'At most two', 'Three or four'], 0, 'The triangle requires three and the schedule shows three suffice.'],
  ]),
  flows: assessment('matching-cuts-flows', 'Review matchings, cuts and flows', [
    ['matchings-and-covers', 'Four workers together have only three possible jobs. What is the implication?', ['All four can be matched by rearranging the assignments', 'One of the jobs must be given to two workers', 'At most three of those workers can be matched'], 2, 'The union of their neighbouring jobs is too small to assign a distinct one to all four.'],
    ['connectivity-and-cuts', 'Two cycles share exactly one vertex. What kind of single removal can split them?', ['Removing any one edge', 'Removing the shared vertex', 'Removing any one vertex'], 1, 'Each edge lies on a cycle, but the shared vertex joins the two sides.'],
    ['flow-cut-duality', 'A feasible 7-unit flow and a cut of capacity 7 are reported. What follows?', ['The optimum is 7', 'The optimum could exceed 7', 'The flow must use every edge'], 0, 'The two certificates give equal lower and upper bounds.'],
  ]),
  matrices: assessment('graph-matrices', 'Review matrices and random walks', [
    ['adjacency-and-incidence', 'What does the entry for A to D of the square of the adjacency matrix count?', ['Two-edge cuts', 'Two-vertex covers', 'Two-step walks'], 2, 'The matrix product sums across all possible intermediate vertices.'],
    ['laplacian-matrix', 'A Laplacian for a simple undirected graph has two zero eigenvalues. What does this tell you?', ['Exactly two edges are bridges', 'There are exactly two isolated vertices', 'There are exactly two components'], 2, 'Each component gives one independent constant zero mode.'],
    ['random-walks-markov', 'Which change ensures mixing on a connected bipartite graph while preserving the stationary weights?', ['Reverse the row order', 'Add a half-probability stay', 'Relabel the sides'], 1, 'The stay breaks periodicity without changing the stationary distribution.'],
  ]),
  ranking: assessment('centrality-ranking', 'Review measures of network position', [
    ['path-centralities', 'A site lies on every shortest route between two teams. Which score directly measures that role?', ['Degree', 'Betweenness', 'Clustering'], 1, 'Each pair across the teams contributes its shortest-path share through the site.'],
    ['spectral-centralities', 'What happens to uniform-jump PageRank at zero damping?', ['It becomes raw degree', 'It becomes uniform', 'It becomes raw betweenness'], 1, 'All transitions are uniform jumps at zero damping.'],
    ['network-statistics', 'Which companion value helps you interpret a mean computed only for reachable pairs?', ['The fraction of all pairs included', 'The number of colours in the drawing', 'The number of loops in the layout'], 0, 'Coverage says how much of the graph the finite distances describe.'],
  ]),
  random: assessment('network-models', 'Review random network models', [
    ['erdos-renyi', 'In the large sparse independent-edge model, which scale marks the giant crossover?', ['Mean degree one', 'Mean degree zero', 'Mean degree ln(n)'], 0, 'The branching approximation has mean one at the crossover. Connectivity occurs at a higher scale.'],
    ['small-world', 'Which quantity stays fixed in Watts–Strogatz rewiring?', ['Every vertex degree', 'Every pair’s distance', 'The total edge count'], 2, 'The rule replaces each rewired edge with one new edge.'],
    ['model-fit-limits', 'What evidence tests a power law beyond a straight-looking plot?', ['A denser layout and larger markers', 'A likelihood fit and comparison with plausible alternatives', 'A larger number of displayed axes ticks'], 1, 'Fit, tail sample size and alternatives determine whether the apparent slope is convincing.'],
  ]),
  mesoscale: assessment('mesoscale-structure', 'Review groups, patterns and time', [
    ['communities-modularity', 'Why rerun community detection on null graphs instead of scoring an arbitrary partition there?', ['Modularity depends only on vertex names', 'A fixed partition always maximises modularity', 'The same search can find high scores by chance'], 2, 'The null should include the same search advantage available for the observed graph.'],
    ['assortativity-motifs', 'What does negative degree assortativity indicate?', ['High and low degrees tend to meet', 'Similar degrees tend to meet', 'All degrees are equal'], 0, 'The endpoints tend to deviate in opposite directions from their expected degrees.'],
    ['temporal-multilayer', 'A→B occurs at minute 9 and B→C at minute 4. What can happen under strict time order?', ['The message can reach C by minute 9', 'The message arrives at C at minute 4', 'The message cannot use both contacts in that order'], 2, 'B has already forwarded when the message from A arrives.'],
  ]),
  dynamics: assessment('dynamics-on-networks', 'Review changing states on networks', [
    ['diffusion-consensus', 'A connected symmetric gossip model starts at 5, 10 and 15 units. What consensus does it approach?', ['10 units', '15 units', '30 units'], 0, 'The sum stays 30 across three vertices.'],
    ['threshold-cascades', 'A degree-four relay uses a 75% threshold. How many active neighbours trigger adoption?', ['Two', 'Three', 'Four'], 1, 'Three of four equals 75%, which meets the inclusive threshold.'],
    ['synchrony-controllability', 'One input cannot reach a second isolated state cycle. What does a perfect state matching certify?', ['Both cycles are reachable', 'Matching is satisfied but accessibility needs separate evidence', 'One input always suffices'], 1, 'A perfect state matching does not provide an input route across components.'],
  ]),
  applications: assessment('resilience-learning', 'Review resilience and network evidence', [
    ['percolation-robustness', 'After three removals, the largest group contains 7 of 12 original vertices. What share is reported?', ['7/9', '3/12', '7/12'], 2, 'The original graph size is the denominator for this removal curve.'],
    ['graph-neural-networks', 'What is an effect of repeated averaging-like layers?', ['Loss of differences between vertex features', 'An automatic proof of isomorphism', 'A new edge between every pair of vertices'], 0, 'Over-smoothing makes node features increasingly similar.'],
    ['network-practice', 'Which evidence supports reachability in a timed messaging system?', ['A package import tree', 'Nearby vertices in the diagram', 'Ordered transmission events with the required direction'], 2, 'Timed transmissions record the relationship and chronology that the question needs.'],
  ]),
};

const capstoneQuestions = [
  item('cycles', 'components-and-scc', 'In the dependency list, which pair must belong to the same strong component?', ['API and Auth', 'Jobs and Queue', 'Worker and Search'], 1, 'Jobs→Queue and Queue→Jobs allow mutual reachability.'),
  item('bridge', 'connectivity-and-cuts', 'Which communication edge is the only link between the halves?', ['Cache–Jobs', 'Web–API', 'Search–Index'], 0, 'All other links stay within one half. Removing Cache–Jobs divides the graph.'),
  item('score', 'path-centralities', 'Which score directly counts Cache’s share of shortest routes between other services?', ['Degree', 'Clustering', 'Betweenness'], 2, 'Betweenness credits the share of shortest paths that pass through the vertex.'),
  item('evidence', 'model-fit-limits', 'Why preserve degrees in the triangle-count null?', ['To fix the triangle count', 'To test closure beyond the observed degree sequence', 'To ensure the same bridge is retained'], 1, 'Preserving degrees keeps local contact counts fixed while allowing different closure.'),
  item('failure', 'percolation-robustness', 'What does comparing seeded failure curves establish?', ['An electrical load warranty', 'The service uptime of a real deployment', 'Connectivity under the stated toy graph and removal orders'], 2, 'The experiment uses only the stated synthetic links and removals.'),
];

export const capstone = {
  id: 'service-mesh-study',
  title: 'Capstone · Audit two views of a service mesh',
  description: 'Build a reproducible structural report for a synthetic deployment. The score covers the five interpretation items. Use the criteria to review the report itself.',
  task: `Use these same 12 vertices in both graphs: Web, API, Auth, Catalog, DB, Cache, Jobs, Queue, Worker, Logs, Search, Index. This is a synthetic snapshot. Directed dependency arrows point from the user of a service to its dependency. Undirected communication links mean that the pair can exchange diagnostic readings. Treat all links as unweighted.

**Dependency arrows.** Web→API, API→Auth, API→Catalog, Auth→DB, Catalog→DB, Catalog→Cache, API→Jobs, Jobs→Queue, Queue→Jobs, Queue→Worker, Worker→Logs, Worker→Search, Search→Index, Index→Search.

**Communication links.** Web–API, Web–Auth, API–Auth, API–Catalog, Auth–Catalog, Catalog–DB, Catalog–Cache, DB–Cache, Cache–Jobs, Jobs–Queue, Jobs–Worker, Queue–Worker, Worker–Logs, Worker–Search, Logs–Search, Search–Index, Logs–Index.

1. Compute weak and strong components for dependencies and the communication components, bridges and cut vertices. Explain what collapsing strong components gives you.
2. Report the second unnormalized Laplacian eigenvalue of the communication graph, both sides of a Fiedler sign split and its crossing edges. Choose two centralities, give top scores and ties, and connect each to a decision.
3. On the communication graph, compare eight seeded uniform removal orders with one order sorted by original degree. Use lexicographic names for degree ties and divide largest-component size by 12 at every step.
4. Compare the triangle count with a degree-preserving null. Use uniform stub pairing conditional on a simple draw, or a documented edge-swap protocol with a mixing caveat. State the seed, draw count, statistic and simulation resolution. Describe one decision the analysis supports and name the extra measurements required for an operational claim.

Save the edge lists, a short method, numeric tables, a figure or plain-text drawing and executable calculations or enough steps to reproduce them. Compare your results with the downloadable Python example after doing the calculations.`,
  criteria: [
    'The two labelled edge lists contain all 12 vertices, state direction and meaning, and reproduce the component, bridge and cut-vertex results.',
    'The Fiedler analysis states the matrix and tie rule and verifies its crossing edges directly against the list.',
    'Both ranking rules state direction and scale, report ties and explain when the scores address the chosen decisions.',
    'The removal study uses a common denominator, fixed budgets and reproducible seeds and labels the ranking policy.',
    'The null preserves degrees and reports its simple-graph rule, statistic, draw count and uncertainty. The report distinguishes structural facts, toy-model outputs and limits on measured-network inference.',
  ],
  questions: capstoneQuestions,
};
