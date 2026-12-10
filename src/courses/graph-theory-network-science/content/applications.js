import { barabasi, cornell, math, opening, paper, practice } from './lessons.js';

export const applications = [
  opening({
    id: 'resilience-learning-introduction', title: 'What survives a missing vertex or link?',
    summary: 'Set up two questions about connections: what remains after failures and what can be inferred from neighbours.',
    prerequisites: ['synchrony-controllability'],
    intuition: 'A service mesh loses a replica. Some requests still have a route. A monitor also wants to estimate a missing reading from those of adjacent services.',
    ideas: [
      ['Measure what remains', 'A **failure** means a vertex or edge is unavailable under the study rule. Specify whether incident links disappear and whether the rest of the graph changes. **Percolation** studies how large connected groups emerge or disappear as vertices or edges are kept at different rates.'],
      ['A lost neighbour can change another vertex', 'A **cascading failure** arises when the first removal causes more failures, for example when another service loses a required provider. Connectivity alone measures who can reach whom. A separate dependency or load model determines whether those survivors still work.'],
      ['Compute a learned combination', 'A **feature** is an input measurement or attribute of a vertex. A neural **layer** combines inputs with adjustable weights and often applies a **nonlinearity**, a rule such as replacing negative totals by zero. A graph layer can mix a vertex’s own features with its neighbours’ features. The next layer can use the results to reach farther.'],
    ],
    sources: [barabasi('chapter 8'), { label: 'Stanford CS224W, Machine Learning with Graphs', url: 'https://web.stanford.edu/class/cs224w/' }],
  }),
  practice({
    id: 'percolation-robustness', title: 'Compare network resilience under removal',
    summary: 'Read removal curves, calculate an ideal threshold and separate topology from secondary failures.',
    prerequisites: ['resilience-learning-introduction'],
    intuition: 'Two synthetic service deployments lose the same number of replicas. One has many small islands while most surviving services in the other can still communicate.',
    ideas: [
      ['Define what survives', math`In **site percolation**, keep or delete vertices and remove links incident to deleted vertices. In **bond percolation**, keep the vertices and remove edges. Track the largest component share $S$ using the original number of vertices as the denominator. On one fixed removal order $S$ cannot increase. Compare uniform random removal with a specified degree-ranked order, and state whether rankings are recomputed.`],
      ['Get a random-failure crossover under assumptions', math`In a large, locally tree-like uncorrelated configuration model with independent random site retention, the early branching factor is $(1-f)(\langle k^2\rangle/\langle k\rangle-1)$. Here $f$ is the removed fraction, and degree moments describe the original graph. The original model supports a giant when the ratio exceeds 2. Setting the branching factor to one gives $f_c=1-1/(\langle k^2\rangle/\langle k\rangle-1)$ when the original graph is supercritical. This estimates a threshold for uniform failures. A fixed degree order, finite size and clustering change the interpretation.`],
      ['Distinguish loss of links from loss of function', 'An interdependent network can lose additional vertices if each needs a counterpart on another layer. In food-web models, a consumer can go extinct after all of its recorded food sources disappear. A power network needs an electrical model including impedances, limits and rebalanced dispatch to assess power delivery. Synthetic topological curves help check alternate routes. They cannot forecast service after an overload or a physical grid event on their own.'],
    ],
    lab: 'resilience',
    labPrompt: 'Compare Random failure and Degree-ranked removal at the same Removed fraction. Change Seed and inspect both curves.',
    worked: ['Random loss in a degree-four reference', 'With every degree equal to 4, the ratio of moments is 16/4 = 4 and the excess degree is 3. The branching estimate is 1−1/3 ≈ 0.667 removed. This predicts the model’s random-failure crossover, not the response of a particular eight-vertex mesh.'],
    transfer: ['Measure a toy service partition', 'Start with an eight-vertex mesh of two four-vertex groups joined by one bridge. Removing a bridge endpoint leaves components of sizes 3 and 4, so S=4/8=0.5. Removing a non-bridge-end vertex that leaves its group internally connected gives S=7/8=0.875. Same removal budget, different outcomes.'],
    exercises: [
      ['The largest surviving component has 9 vertices in a graph that started with 20. What share does this lesson report?', 'Use the original denominator. The share is 9/20 = 0.45.'],
      ['What happens in the tree-like reference if the original ratio of degree moments is 1.8?', 'The mean number of remaining edges is 0.8, below 1 even before removal. The model predicts no giant to destroy.'],
    ],
    check: ['Which comparison can the pure removal lab support?', ['Which toy graph retains the larger connected group under a stated order', 'Which real feeder overloads after a substation trips', 'Which food web recovers biomass first after disturbance'], 0, 'The lab measures graph connectivity. Electrical and ecological responses need their own dynamics and evidence.'],
    sources: [barabasi('§§8.1–8.7'), paper('Callaway et al., Network robustness and fragility', '10.1103/PhysRevLett.85.5468'), paper('Buldyrev et al., Catastrophic cascade in interdependent networks', '10.1038/nature08932'), paper('Pagani and Aiello, The power grid as a complex network', '10.1016/j.physa.2013.01.023'), paper('Dunne et al., Food-web structure and network theory', '10.1073/pnas.192407699')],
  }),
  practice({
    id: 'graph-neural-networks', title: 'Pass features along links',
    summary: 'Calculate one graph convolutional layer and explain indistinguishability and over-smoothing.',
    prerequisites: ['percolation-robustness'],
    intuition: 'To predict a molecule’s property, a model can start with atom features and update each atom using features of bonded neighbours.',
    ideas: [
      ['Share the same update at each vertex', 'A **graph neural network (GNN)** uses the graph to combine features. In **message passing**, each vertex receives a list of messages from neighbours and combines them by a rule independent of their order, for example addition. A layer updates a vertex feature vector using this combination. A learned **embedding** is a vector representation. Repeating layers lets features reflect larger neighbourhoods. Pooling combines node embeddings into a single graph prediction.'],
      ['Normalise link contributions', math`A **graph convolutional network (GCN)** layer on a simple undirected graph uses $H^{(\ell+1)}=\sigma(\tilde D^{-1/2}\tilde A\tilde D^{-1/2}H^{(\ell)}W^{(\ell)})$. Here $\ell$ counts layers, $H$ is a matrix of features with one row per vertex, $W$ contains learned weights between feature channels and $\sigma$ applies the activation function. $\tilde A=A+I$ adds one self-link per vertex and $\tilde D$ contains its row sums. Entries handle both endpoint degrees. Feature units depend on the data and the weights map them to the next layer’s feature units.`],
      ['Know what the architecture can separate', 'With matching initial labels, ordinary neighbour-aggregation message passing is at most as discriminating as one-dimensional Weisfeiler–Leman colour refinement. If that test cannot separate two graphs, a permutation-invariant readout of this architecture cannot separate them from structure alone. Repeating averaging-like layers can make node features too similar, called **over-smoothing**. Evaluate on graphs held out by system or time if random edges or nodes would leak information between training and evaluation.'],
    ],
    figure: 'Share the same update at each vertex',
    worked: ['One layer on a two-atom bond', 'Use features 2 and 6, one weight equal to 1 and a rectified activation that clamps only negative totals to zero. After adding the self-links, both row sums are 2. The contribution of each input to each output is 1/√(2×2)=1/2. Both outputs equal 4.'],
    transfer: ['A middle node with two neighbours', math`For A–B–C with scalar features $(2,0,4)$, self-link row sums are $(2,3,2)$. With weight 1 and the same activation, B receives $2/\sqrt6+0/3+4/\sqrt6=\sqrt6\approx2.45$ feature units. Symmetric normalization differs from taking a plain mean of the three inputs.`],
    exercises: [
      ['What input does a self-link preserve in the graph convolutional layer?', 'It lets the vertex contribute its own previous feature to the new sum. Its coefficient still depends on normalization.'],
      ['Why can uniform-feature six-cycle and two disjoint triangles have identical embeddings in ordinary message passing?', 'Every vertex receives two identical neighbour features in every round. The two graphs have the same number of identical outputs, so a standard order-independent graph readout can agree.'],
    ],
    check: ['Why does replacing trained vertex order leave the output graph score unchanged under a sum readout?', ['Each row’s messages are combined without order and the sum ignores row order', 'An undirected graph has only one ordering of its vertices', 'The layer learns a distinct weight for every vertex name'], 0, 'Relabelling permutes the per-vertex outputs. Summing those outputs is invariant to that permutation.'],
    sources: [{ label: 'Kipf and Welling, Semi-supervised classification with graph convolutional networks, §2', url: 'https://arxiv.org/abs/1609.02907' }, { label: 'Xu et al., How powerful are graph neural networks?, §4', url: 'https://arxiv.org/abs/1810.00826' }, { label: 'Stanford CS224W, Machine Learning with Graphs', url: 'https://web.stanford.edu/class/cs224w/' }],
  }),
  practice({
    id: 'network-practice', title: 'Build a network study another person can check',
    relevance: 'Review [queues, streams and publish–subscribe](#course/distributed-systems/queues-streams-pubsub) before choosing what a communication edge represents.',
    summary: 'Specify a graph boundary, reproduce a measurement and explain where model evidence stops.',
    prerequisites: ['graph-neural-networks'],
    intuition: 'A cluster map is going into a deployment review. The team needs to reproduce the edge list and know which operational decision the map supports.',
    ideas: [
      ['Start with a claim and a measurement rule', 'Name the vertices, edge relation, direction, units, time window and inclusion rule. An import depends on a package, a publish–subscribe route sends a message to interested consumers, and a transport connection carries bytes. Use separate graphs or layers for these relations. A single diagram with unlabelled edges makes their reachability ambiguous.'],
      ['Choose evidence you can rerun', 'Save the edge list, software versions, parameters, seed and treatment of isolates or ties. Check the edge and degree counts before sophisticated statistics. Recompute one result by hand or with an independent implementation. Use a stable layout to compare draws. Gephi and Cytoscape can display graphs. NetworkX or graphology can compute measures. A layout is a drawing choice, so use tables for comparisons.'],
      ['Match the claim to the evidence', 'A theorem follows from stated hypotheses, for example a condensation has no directed cycles. A model prediction describes a specified generator or process. An empirical inference uses observed data and a sampling rule, compares a justified baseline and reports uncertainty. Across dependencies, ecological interactions and gossip links, check whether the data actually measures the process you are discussing.'],
    ],
    figure: 'Choose evidence you can rerun',
    worked: ['Dependency and communication views', 'A build snapshot contains app→parser and parser→lexer. It proves app can reach lexer in the recorded dependency graph at distance 2. A message trace contains app→queue and queue→worker. It does not turn lexer into a message destination. Record the two edge lists separately before comparing reachability.'],
    transfer: ['Check an ecological pattern', 'In a seasonal dataset, count feeding edges per recorded consumer and keep the survey months. Compare triangles to a type- and degree-preserving null and repeat with an alternate detection cutoff. Report how the result moves with sampling and filtering before interpreting a compartment.'],
    exercises: [
      ['A figure places two services close together but has no link between them. What establishes their recorded adjacency?', 'The edge list or adjacency matrix, under the recorded direction rule. Placement in the drawing has no independent meaning.'],
      ['How would you verify a reported bridge without the original algorithm?', 'Remove that edge from a copy of the graph, count components and compare with the original. A bridge increases the count.'],
    ],
    check: ['Which statement is an empirical inference?', ['Every undirected edge gives two degree ends', 'A seeded reference model generated seven triangles', 'The observed web has more triangles than expected under the stated survey and null'], 2, 'The last statement links a measurement, a sampling rule and a model comparison. The other two describe a theorem and a model draw.'],
    applications: 'Download the Python/NetworkX and JavaScript examples from the course Sources page. Both print and check small graph results. The Python example also runs the capstone’s structural calculations and a degree-preserving comparison.',
    sources: [cornell('§2.4'), barabasi('chapter 1'), paper('Decan, Mens and Grosjean, Dependency network evolution', '10.1007/s10664-017-9589-y'), paper('Dunne et al., Food-web structure and network theory', '10.1073/pnas.192407699'), { label: 'NetworkX reference, algorithms and graph generators', url: 'https://networkx.org/documentation/stable/reference/index.html' }],
  }),
];
