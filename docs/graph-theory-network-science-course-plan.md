# Graph Theory & Network Science course plan

Course ID `graph-theory-network-science`, Applied Mathematics & Quantitative Methods discipline (`applied-mathematics`), Applied entry level. Batch 15 workstream, authored by Claude (curriculum architecture, implementation) on 2026-12-09 from the `98f5f7f7` authorization commit. Gemini owns the Batch 15 visual direction (design `15970f96`, integrated `0b7a720d` in `docs/batch-15/visual-design.md` on the integration branch). This course carries over its theme roles, non-colour encodings, native deterministic controls, bounded rendering and numeric table equivalents, and adapts its figure and lab groupings to the curriculum as recorded under [Labs](#labs).

## Audience and scope

The default audience applies: STEM professionals, including software engineers, who meet graphs in dependency trees, power grids, food webs, service meshes or social data and want to reason about them with proofs, matrices and models. Entry skills, stated so a learner can check them:

- Read set notation, follow a short proof by contradiction and an induction on the number of vertices or edges.
- Trace breadth-first search on a drawing and store a small graph as an adjacency list. Algorithms & Data Structures `graph-representations` and `traversals-and-dependencies` cover this.
- Multiply a matrix by a vector. Eigenvalues are refreshed where they first matter (`graph-matrices-introduction`, optional link to Applied Engineering Mathematics `eigenvectors-and-modes`).
- Compute an expectation and a conditional probability. Refreshed in `network-models-introduction`, optional link to Probability & Statistics `conditional-probability`.
- Read basic Python. Every code block is optional and the lesson works without running it.

Depth. Foundations reaches the standard structural theorems of an undergraduate graph theory course with short proofs. Applied reaches spectral graph theory to the Fiedler vector and Cheeger's inequality, centrality, random graph thresholds and community detection, at the level of the network science textbooks below. Advanced reaches mean-field epidemic thresholds, consensus rates, structural controllability, percolation on random graphs and the message-passing foundation of graph neural networks, each with its assumptions stated.

Input defaults applied: default audience; scope from the shared core of two or more curricula followed by applications; no provided sources; harmful-detail exclusions by title; course ID from the roadmap; review checkpoint `no`. Units are SI where physical (watts, seconds); most graph quantities are counts and are labelled as such. International English. All case data are synthetic, small and derived in the text.

### Ownership boundaries

The [roadmap boundary](course-roadmap.md#preliminary-curriculum-boundaries) holds. **Algorithms & Data Structures owns** graph representations, traversal, shortest-path, spanning-tree and flow *algorithms* and their running times. This course states and proves structural results, uses NetworkX calls as black boxes, and links to Algorithms for implementations. **Optimization & Operations Research owns** linear-programming formulations of flows, routing and scheduling. **Knowledge Graphs** (planned) owns semantic modelling and queries and appears only in further study. **Distributed Systems** owns message delivery. This course treats gossip and consensus as linear dynamics on a stated communication graph, as the [Batch 15 preflight](batch-15/preflight.md) requires: a link encodes a stated relationship, and a message route and a transport connection have different operational meanings.

The course separates three kinds of claim in every applied lesson: a **theorem** (true for every graph meeting the hypotheses), a **model property** (true in expectation or with high probability for a random-graph model), and an **empirical inference** (a measured network compared with a null model under a sampling design). Lessons mark which kind each result is.

### Authoring calibration

| Radar lesson | Concepts / practice | First-use definitions | Lab action |
| --- | --- | --- | --- |
| what-is-radar | 3 / 2 | detection, range, radio wave, echo, transmit and receive | Select each stage of the echo signal chain |
| how-an-echo-measures-distance | 3 / 2 | pulse, echo delay, round-trip range, microsecond | Compare echo arrival at 30 and 80 km |
| pulse-echo | 4 / 3 | calibrated delay, slant range, range resolution, bin spacing, unambiguous range | Pulse lab, no lesson-specific prompt |
| iq-phasors-spectra | 3 / 3 | coherent I/Q, Nyquist interval, aliasing, observation window and padding | I/Q visual, no lesson-specific prompt |

Unit introductions follow the entry pattern: a concrete case, everyday names for the new ideas, no practice. Practice lessons follow the engineering pattern: three dense concepts, a worked example, a transfer example on fresh numbers, revealable practice with one answer each, a misconception question and one scored check.

## Preparation by stage

| Skill or concept | First lesson that uses it | Earlier lesson, introductory bridge, or linked refresher |
| --- | --- | --- |
| Sets, pairs, functions, counting pairs | graph-kinds | Audience background. Reminded in `graph-models-introduction` |
| Proof by contradiction and induction | degree-and-handshake | Audience background. Each proof is spelled out step by step |
| Breadth-first search, adjacency lists | walks-and-distance | Optional: Algorithms `graph-representations`, `traversals-and-dependencies` |
| Topological order of a DAG | components-and-scc | Taught in place. Optional: Algorithms `traversals-and-dependencies` |
| Flows, residual paths | flow-cut-duality | Statement taught in place. Optional: Algorithms `flows-and-cuts`, Optimization `network-flow` |
| NP-hardness as a label for "no known efficient exact method" | euler-and-hamilton | Bridge paragraph in `graph-structure-introduction` |
| Matrix–vector product, transpose, symmetric matrices | adjacency-and-incidence | Bridge in `graph-matrices-introduction`. Optional: Applied Mathematics `eigenvectors-and-modes` |
| Eigenvalues and eigenvectors, orthogonality, quadratic forms | laplacian-matrix | Bridge in `graph-matrices-introduction` |
| Probability vectors, conditional probability | random-walks-markov | Bridge in `graph-matrices-introduction`. Optional: Statistics `conditional-probability` |
| Expectation, binomial and Poisson distributions | erdos-renyi | Bridge in `network-models-introduction` |
| Logarithmic plots, heavy tails | preferential-attachment | Taught in `network-models-introduction` and `preferential-attachment` |
| Null model and z-score | assortativity-motifs | Taught in `communities-modularity`, reused |
| First-order linear differential equations, exponential decay | diffusion-consensus | Bridge in `dynamics-on-networks-introduction` |
| Rate parameters and mean-field approximation | epidemic-spreading | Bridge in `dynamics-on-networks-introduction` |
| Linear state-space model $\dot x = Ax + Bu$ | synchrony-controllability | Taught in place, with the rank test on a three-node example |
| Neural-network layer as a weighted sum plus a nonlinearity | graph-neural-networks | Bridge in `resilience-learning-introduction` |
| Publish–subscribe fan-out | network-practice | Optional: Distributed Systems `queues-streams-pubsub` |

All cross-course links are optional and point to published lessons. The integration lead owns the registry entries for them.

## Sources

Accessed 2026-12-09. **Inspected** means the author opened the source in this session and read the cited contents or passage. **Identified** means the bibliographic record was confirmed (DOI metadata or publisher page) and the cited claim is a standard, widely reproduced statement; open the source before quoting beyond the claim recorded here. Coverage rows map topics to instruction and do not imply full-text inspection.

### Curriculum anchors

| ID | Citation | Status | Supports |
| --- | --- | --- | --- |
| MCS | Lehman, Leighton and Meyer, *Mathematics for Computer Science*, MIT, revised 6 June 2018, chapters 10 (Directed graphs and partial orders), 12 (Simple graphs), 13 (Planar graphs) and 21.2 (Random walks on graphs). [PDF](https://courses.csail.mit.edu/6.042/spring18/mcs.pdf). Printed page = PDF page − 8. | Inspected: full outline; passages for Euler's formula (§13.3, p. 586), matchings (§12.5), colouring (§12.6) and trees (§12.11) | Foundations group, random walks |
| NS | Barabási, *Network Science*, Cambridge University Press, 2016, open online edition, chapters 2–10. [networksciencebook.com](https://networksciencebook.com/) | Inspected: section lists for chapters 1–10; passages on the evolution of a random network (§3.6), critical threshold under node removal (§8.2) and the vanishing epidemic threshold (§10.3–10.6) | Applied and Advanced groups |
| EK | Easley and Kleinberg, *Networks, Crowds, and Markets*, Cambridge University Press, 2010, pre-publication draft. [Book site](https://www.cs.cornell.edu/home/kleinber/networks-book/) | Inspected: full table of contents | Weak ties and betweenness (§3.6), structural balance (ch. 5), bipartite matching (ch. 10), PageRank and HITS (ch. 14), cascades (ch. 19), small worlds (ch. 20), epidemics and synchronisation (ch. 21) |
| SGT | Spielman, *Spectral Graph Theory*, Yale AMTH 561 / CPSC 669, Fall 2015, lecture notes. [Course page](https://www.cs.yale.edu/homes/spielman/561/) | Inspected: lecture schedule | Laplacian and spectral drawing (lectures 1–2), adjacency and colouring (3), Cheeger's inequality and the normalized Laplacian (6), random walks and diffusion (10), block-model partitioning |
| NX | NetworkX 3.7 reference. [Documentation](https://networkx.org/documentation/stable/reference/index.html) | Inspected: installed 3.7 package signatures for every function the course calls (`pagerank` default `alpha=0.85`, `louvain_communities(seed=…)`, `modularity(resolution=1)`, `algebraic_connectivity`, `number_of_spanning_trees`, and others in the register below) | Python snippets |
| CS224W | Leskovec, *CS224W: Machine Learning with Graphs*, Stanford. [Course page](https://web.stanford.edu/class/cs224w/) | Inspected: course page and scope statement | Graph neural network foundations, node embeddings |

Two independent anchors cover every Foundations topic (MCS and NS ch. 2, with EK ch. 2 and 10). Two independent anchors cover every Applied and Advanced topic (NS and EK, with SGT for spectral topics).

### Primary papers and reviews

All records confirmed through DOI metadata on 2026-12-09 unless marked. Status is Identified.

| Citation | Claim used |
| --- | --- |
| Erdős and Rényi, "On the evolution of random graphs", *Publ. Math. Inst. Hung. Acad. Sci.* 5 (1960) 17–61. [PDF](https://static.renyi.hu/~p_erdos/1960-10.pdf) | Giant component appears at mean degree 1. Connectivity near $p = \ln n / n$ |
| Watts and Strogatz, "Collective dynamics of 'small-world' networks", *Nature* 393 (1998) 440–442. [doi:10.1038/30918](https://doi.org/10.1038/30918) | Rewiring model, clustering and path length ratios |
| Barabási and Albert, "Emergence of scaling in random networks", *Science* 286 (1999) 509–512. [doi:10.1126/science.286.5439.509](https://doi.org/10.1126/science.286.5439.509) | Growth with preferential attachment gives degree exponent 3 |
| Clauset, Shalizi and Newman, "Power-law distributions in empirical data", *SIAM Review* 51 (2009) 661–703. [doi:10.1137/070710111](https://doi.org/10.1137/070710111) | Fit tails by maximum likelihood with goodness-of-fit and alternatives, not by straight lines on log–log plots |
| Broido and Clauset, "Scale-free networks are rare", *Nature Communications* 10 (2019) 1017. [doi:10.1038/s41467-019-08746-5](https://doi.org/10.1038/s41467-019-08746-5) | Strong power-law evidence is uncommon across a corpus of real networks |
| Molloy and Reed, "A critical point for random graphs with a given degree sequence", *Random Structures & Algorithms* 6 (1995) 161–180. [doi:10.1002/rsa.3240060204](https://doi.org/10.1002/rsa.3240060204) | Giant component criterion $\langle k^2\rangle/\langle k\rangle > 2$ for the configuration model |
| Albert, Jeong and Barabási, "Error and attack tolerance of complex networks", *Nature* 406 (2000) 378–382. [doi:10.1038/35019019](https://doi.org/10.1038/35019019) | Random failure versus hub attack |
| Callaway, Newman, Strogatz and Watts, "Network robustness and fragility: percolation on random graphs", *Phys. Rev. Lett.* 85 (2000) 5468. [doi:10.1103/PhysRevLett.85.5468](https://doi.org/10.1103/PhysRevLett.85.5468) | Percolation threshold for site removal |
| Buldyrev et al., "Catastrophic cascade of failures in interdependent networks", *Nature* 464 (2010) 1025–1028. [doi:10.1038/nature08932](https://doi.org/10.1038/nature08932) | Interdependence makes collapse abrupt |
| Newman and Girvan, "Finding and evaluating community structure in networks", *Phys. Rev. E* 69 (2004) 026113. [doi:10.1103/PhysRevE.69.026113](https://doi.org/10.1103/PhysRevE.69.026113) | Modularity definition |
| Fortunato and Barthélemy, "Resolution limit in community detection", *PNAS* 104 (2007) 36–41. [doi:10.1073/pnas.0605965104](https://doi.org/10.1073/pnas.0605965104) | Modularity can merge small communities |
| Blondel et al., "Fast unfolding of communities in large networks", *J. Stat. Mech.* (2008) P10008. [doi:10.1088/1742-5468/2008/10/P10008](https://doi.org/10.1088/1742-5468/2008/10/P10008) | Louvain local moving and aggregation |
| Traag, Waltman and van Eck, "From Louvain to Leiden", *Scientific Reports* 9 (2019) 5233. [doi:10.1038/s41598-019-41695-z](https://doi.org/10.1038/s41598-019-41695-z) | Louvain can return badly connected communities |
| Fortunato and Hric, "Community detection in networks: a user guide", *Physics Reports* 659 (2016) 1–44. [doi:10.1016/j.physrep.2016.09.002](https://doi.org/10.1016/j.physrep.2016.09.002) | Validation and ground-truth caution |
| Newman, "Assortative mixing in networks", *Phys. Rev. Lett.* 89 (2002) 208701. [doi:10.1103/PhysRevLett.89.208701](https://doi.org/10.1103/PhysRevLett.89.208701) | Degree assortativity coefficient |
| Milo et al., "Network motifs: simple building blocks of complex networks", *Science* 298 (2002) 824–827. [doi:10.1126/science.298.5594.824](https://doi.org/10.1126/science.298.5594.824) | Motif over-representation against randomised networks |
| Holme and Saramäki, "Temporal networks", *Physics Reports* 519 (2012) 97–125. [doi:10.1016/j.physrep.2012.03.001](https://doi.org/10.1016/j.physrep.2012.03.001) | Time-respecting paths |
| Kivelä et al., "Multilayer networks", *J. Complex Networks* 2 (2014) 203–271. [doi:10.1093/comnet/cnu016](https://doi.org/10.1093/comnet/cnu016) | Layers, interlayer edges, aggregation loss |
| Page, Brin, Motwani and Winograd, "The PageRank citation ranking", Stanford InfoLab technical report 1999-66. [InfoLab record](http://ilpubs.stanford.edu:8090/422/) (HTTP only) | Random surfer and damping |
| Olfati-Saber, Fax and Murray, "Consensus and cooperation in networked multi-agent systems", *Proc. IEEE* 95 (2007) 215–233. [doi:10.1109/JPROC.2006.887293](https://doi.org/10.1109/JPROC.2006.887293) | $\dot x = -Lx$, average consensus, rate set by $\lambda_2$ |
| Boyd, Ghosh, Prabhakar and Shah, "Randomized gossip algorithms", *IEEE Trans. Inf. Theory* 52 (2006) 2508–2530. [doi:10.1109/TIT.2006.874516](https://doi.org/10.1109/TIT.2006.874516) | Gossip averaging rate depends on the graph's spectral gap |
| Pastor-Satorras, Castellano, Van Mieghem and Vespignani, "Epidemic processes in complex networks", *Rev. Mod. Phys.* 87 (2015) 925. [doi:10.1103/RevModPhys.87.925](https://doi.org/10.1103/RevModPhys.87.925) | Heterogeneous mean-field thresholds and the spectral threshold |
| Watts, "A simple model of global cascades on random networks", *PNAS* 99 (2002) 5766–5771. [doi:10.1073/pnas.082090499](https://doi.org/10.1073/pnas.082090499) | Threshold cascades and vulnerable clusters |
| Kempe, Kleinberg and Tardos, "Maximizing the spread of influence through a social network", *KDD* (2003) 137–146. [doi:10.1145/956750.956769](https://doi.org/10.1145/956750.956769) | Independent cascade, greedy $(1-1/e)$ guarantee |
| Arenas et al., "Synchronization in complex networks", *Physics Reports* 469 (2008) 93–153. [doi:10.1016/j.physrep.2008.09.002](https://doi.org/10.1016/j.physrep.2008.09.002) | Kuramoto model on graphs, order parameter |
| Liu, Slotine and Barabási, "Controllability of complex networks", *Nature* 473 (2011) 167–173. [doi:10.1038/nature10011](https://doi.org/10.1038/nature10011) | Driver nodes from a maximum matching |
| Fiedler, "Algebraic connectivity of graphs", *Czechoslovak Math. J.* 23 (1973) 298–305. [DML-CZ](https://dml.cz/handle/10338.dmlcz/101168) | $\lambda_2 > 0$ iff connected |
| Kipf and Welling, "Semi-supervised classification with graph convolutional networks", ICLR 2017. [arXiv:1609.02907](https://arxiv.org/abs/1609.02907) | GCN propagation rule |
| Xu, Hu, Leskovec and Jegelka, "How powerful are graph neural networks?", ICLR 2019. [arXiv:1810.00826](https://arxiv.org/abs/1810.00826) | Message passing is at most as discriminating as 1-WL |
| Dunne, Williams and Martinez, "Food-web structure and network theory", *PNAS* 99 (2002) 12917–12922. [doi:10.1073/pnas.192407699](https://doi.org/10.1073/pnas.192407699) | Ecology case: connectance and robustness to species loss |
| Pagani and Aiello, "The power grid as a complex network: a survey", *Physica A* 392 (2013) 2688–2700. [doi:10.1016/j.physa.2013.01.023](https://doi.org/10.1016/j.physa.2013.01.023) | Power case: topological measures versus electrical flow |
| Decan, Mens and Grosjean, "An empirical comparison of dependency network evolution in seven software packaging ecosystems", *Empirical Software Engineering* 24 (2019) 381–416. [doi:10.1007/s10664-017-9589-y](https://doi.org/10.1007/s10664-017-9589-y) | Dependency case: transitive dependencies grow quickly |

Further study (identified, not cited for specific claims): Diestel, *Graph Theory*, 6th ed., Springer, 2025 ([author site](https://diestel-graph-theory.com/)); Newman, *Networks*, 2nd ed., Oxford University Press, 2018; Chung, *Spectral Graph Theory*, CBMS 92, AMS, 1997 ([chapters](https://mathweb.ucsd.edu/~fan/research/revised.html)); Hamilton, *Graph Representation Learning*, Morgan & Claypool, 2020 ([preprint](https://www.cs.mcgill.ca/~wlh/grl_book/)).

### Software register

| Item | Version | Conditions verified |
| --- | --- | --- |
| Python | 3.15.2 | Snippets use only the standard library and NetworkX |
| NetworkX | 3.7 | Signatures listed above. `pagerank` uses `alpha=0.85` and `tol=1e-06` by default. `louvain_communities` is randomised unless `seed` is set. `algebraic_connectivity` defaults to the unnormalized Laplacian |
| NumPy / SciPy | 2.5.5 / 1.18.1 | Used only in the independent verifier, not by the course |
| graphology (JavaScript/TypeScript) | 0.26.0 | Named as a representative typed graph library. Not a Fieldbook dependency |
| Cytoscape.js, sigma.js, d3-force | 3.35.0, 4.0.6, 3.0.0 | Named as representative visualisation libraries. Not Fieldbook dependencies |
| Gephi, Cytoscape desktop | current | Named as desktop exploration tools without version-specific claims |

## Coverage map

| Topic | Reference | Destination |
| --- | --- | --- |
| Graph as a model of a relationship, Königsberg | NS §2.1–2.2; MCS ch. 12 intro | graph-models-introduction |
| Directed, undirected, weighted, multigraph, self-loop | NS §2.2, 2.6; MCS §10.1, 12.1 | graph-kinds |
| Bipartite graphs and projections | NS §2.7; MCS §12.5; EK §4.3 | graph-kinds |
| Hypergraphs | Kivelä et al. §2 | graph-kinds, temporal-multilayer |
| Degree, handshake lemma, degree sequence, density, sparsity | NS §2.3, 2.5; MCS §12.1 | degree-and-handshake |
| Walks, trails, paths, cycles, distance, diameter | NS §2.8; MCS §10.2, 12.7; EK §2.2–2.3 | walks-and-distance |
| Counting walks with powers of the adjacency matrix | MCS §10.3; NS §2.4 | walks-and-distance, adjacency-and-incidence |
| Connectivity, components, giant component in data | NS §2.9; MCS §12.8; EK §2.2 | components-and-scc |
| Strong connectivity, condensation, DAGs, partial orders | MCS §10.4–10.6; EK §13.3–13.4 | components-and-scc |
| Bow-tie structure of the Web | EK §13.4 | components-and-scc |
| Trees, forests, characterisations, spanning trees | MCS §12.11 | trees-and-spanning |
| Minimum spanning tree cut property | MCS §12.11 | trees-and-spanning (algorithms: Algorithms course) |
| Counting spanning trees, matrix-tree theorem | SGT lectures; Kirchhoff | laplacian-matrix |
| Isomorphism and invariants | MCS §12.4 | isomorphism-invariants |
| Colour refinement and the Weisfeiler–Leman test | Xu et al. | isomorphism-invariants, graph-neural-networks |
| Euler tours and trails | MCS §12.9; NS §2.1 | euler-and-hamilton |
| Hamiltonian cycles, Dirac's condition | MCS §12.9 | euler-and-hamilton |
| Planar embeddings, Euler's formula, edge bound, K5 and K3,3 | MCS §13.1–13.5, 13.8 | planarity |
| Classifying polyhedra | MCS §13.7 | deferred, recreational |
| Colouring, chromatic number, greedy bound, bipartite iff no odd cycle | MCS §12.6, 13.6; SGT lecture 3 | graph-coloring |
| Four colour theorem | MCS §13.6 | graph-coloring (statement only) |
| Matchings, Hall's theorem | MCS §12.5; EK §10.1, 10.6 | matchings-and-covers |
| König's theorem, vertex cover | EK §10.6 | matchings-and-covers |
| Independent sets, cliques, complements, Ramsey R(3,3), Mantel | MCS §12.6 problems | cliques-independent-sets |
| Vertex and edge connectivity, bridges, cut vertices, Menger | MCS §12.10 | connectivity-and-cuts |
| Max-flow min-cut theorem, integrality | MCS ch. 12 problems; EK §10.6 | flow-cut-duality |
| Graph optimisation problems and tractability | MCS §12.9; Optimization course | graph-optimization |
| Traffic equilibria, Braess's paradox | EK ch. 8 | graph-optimization |
| Adjacency, incidence and degree matrices | NS §2.4; SGT lecture 1 | adjacency-and-incidence |
| Laplacian, quadratic form, zero eigenvalues and components | SGT lectures 1–2 | laplacian-matrix |
| Spectral drawing and embedding | SGT lecture 2 | spectral-partitioning |
| Algebraic connectivity, Fiedler vector, spectral bisection | SGT lectures 2, 6; Fiedler 1973 | spectral-partitioning |
| Normalized Laplacian, conductance, Cheeger's inequality | SGT lecture 6 | spectral-partitioning |
| Adjacency spectrum and colouring bounds | SGT lecture 3 | graph-coloring (Wilf bound mentioned), adjacency-and-incidence |
| Random walks on graphs, stationary distribution, mixing | MCS §21.2; SGT lecture 10; EK §14.6 | random-walks-markov |
| Markov chains, periodicity, lazy walks | MCS §21.2 | random-walks-markov |
| Effective resistance, electrical networks | SGT lectures 7–8 | deferred |
| Expanders, sparsification, Laplacian solvers | SGT lectures 11–19 | deferred |
| Degree, closeness, harmonic and betweenness centrality | EK §3.6; NS ch. 2 | path-centralities |
| Weak ties, structural holes | EK ch. 3 | path-centralities |
| Eigenvector and Katz centrality | EK §14.6 | spectral-centralities |
| PageRank, damping, dangling nodes | EK §14.3, 14.6; Page et al. | spectral-centralities |
| Hubs and authorities (HITS) | EK §14.2 | spectral-centralities |
| Local and global clustering, transitivity | NS §2.10; EK §3.1 | network-statistics |
| Degree distribution, average path length, sampling effects | NS §2.3, 3.8 | network-statistics |
| Erdős–Rényi model, Poisson degrees | NS §3.2–3.5; Erdős–Rényi | erdos-renyi |
| Evolution of a random network, giant component, connectivity threshold | NS §3.6–3.7 | erdos-renyi |
| Small worlds, Watts–Strogatz | NS §3.8–3.9; EK ch. 20; Watts–Strogatz | small-world |
| Decentralised search | EK §20.3 | deferred, specialised |
| Power laws, hubs, ultra-small property | NS ch. 4; EK §18.2 | preferential-attachment |
| Barabási–Albert model, degree dynamics | NS ch. 5; EK §18.3 | preferential-attachment |
| Fitness models, Bose–Einstein condensation | NS ch. 6 | deferred, specialised |
| Configuration model, null models | NS §4.8 | model-fit-limits |
| Power-law fitting and the evidence for scale-free networks | Clauset et al.; Broido and Clauset | model-fit-limits |
| Communities, hierarchical clustering, modularity | NS ch. 9.1–9.4; EK §3.6; Newman–Girvan | communities-modularity |
| Louvain and Leiden, resolution limit | NS §9.4; Blondel et al.; Traag et al.; Fortunato–Barthélemy | communities-modularity |
| Overlapping communities, testing communities | NS §9.5–9.6; Fortunato–Hric | communities-modularity (testing), deferred (overlap methods) |
| Assortativity, degree correlations, homophily | NS ch. 7; EK §4.1; Newman 2002 | assortativity-motifs |
| Network motifs | Milo et al. | assortativity-motifs |
| Structural balance, signed graphs | EK ch. 5 | deferred, social-science specialisation |
| Temporal networks | Holme–Saramäki; EK §21.6 | temporal-multilayer |
| Multilayer and multiplex networks | Kivelä et al. | temporal-multilayer |
| Diffusion on graphs, heat equation | SGT lecture 10 | diffusion-consensus |
| Consensus and gossip averaging | Olfati-Saber et al.; Boyd et al. | diffusion-consensus |
| Branching processes, SIR and SIS on networks, thresholds | EK §21.2–21.4; NS §10.2–10.5; Pastor-Satorras et al. | epidemic-spreading |
| Immunisation strategies | NS §10.6 | epidemic-spreading |
| Epidemic prediction with mobility data | NS §10.7 | deferred, specialised |
| Threshold cascades, cascade capacity | EK ch. 19; Watts 2002 | threshold-cascades |
| Information cascades (Bayesian herding) | EK ch. 16 | deferred, belongs with decision analysis |
| Independent cascade and influence maximisation | Kempe et al. | threshold-cascades |
| Synchronisation, Kuramoto model | EK §21.5; Arenas et al. | synchrony-controllability |
| Structural controllability, driver nodes | Liu et al. | synchrony-controllability |
| Percolation theory, robustness, attack tolerance | NS §8.1–8.4; Albert et al.; Callaway et al. | percolation-robustness |
| Cascading failures, interdependent networks | NS §8.5–8.6; Buldyrev et al. | percolation-robustness |
| Building robustness | NS §8.7 | percolation-robustness |
| Node embeddings, message passing, GCN, expressiveness | CS224W; Kipf–Welling; Xu et al. | graph-neural-networks |
| Graph transformers, generative graph models | CS224W | deferred, belongs with AI & ML |
| Network datasets, boundary specification, tools, visualisation | EK §2.4; NX; NS ch. 1 | network-practice |
| Games, auctions, markets, bargaining, voting, property rights | EK ch. 6–12, 15, 17, 22–24 | excluded from scope: economics rather than graph structure. Candidate for a future course |

## Outline

Planned course time: 44 lessons totalling 570 minutes of lesson work, nine 6-minute unit checks and a 45-minute capstone, about 669 minutes. Each introduction is 5 minutes; practice lessons are 12–16 minutes.

### Curriculum and prerequisites

| Group / unit | Lesson ID | Earlier lesson prerequisites | Observable outcome | Media |
| --- | --- | --- | --- | --- |
| Foundations / Graphs as models | `graph-models-introduction` | audience preparation | Introduction: say what a link claims before drawing one | reading |
| | `graph-kinds` | graph-models-introduction | Choose a directed, weighted, multi-, bipartite or hypergraph encoding and state what it loses | figure, graph lab |
| | `degree-and-handshake` | graph-kinds | Prove and apply the handshake lemma, compute density, and test a degree sequence | graph lab |
| | `walks-and-distance` | degree-and-handshake | Distinguish walks, trails and paths and compute distance, eccentricity and diameter | graph lab |
| | `components-and-scc` | walks-and-distance | Find components, strongly connected components and the condensation of a dependency graph | graph lab |
| Foundations / Structure and proof | `graph-structure-introduction` | components-and-scc | Introduction: invariants, certificates and hard problems | reading |
| | `trees-and-spanning` | graph-structure-introduction | Use the equivalent definitions of a tree and the cut property of spanning trees | reading |
| | `isomorphism-invariants` | trees-and-spanning | Disprove isomorphism with an invariant and check a proposed bijection | reading |
| | `euler-and-hamilton` | isomorphism-invariants | Decide Euler trails by parity and explain why Hamiltonicity has only sufficient tests | figure, graph lab |
| | `planarity` | euler-and-hamilton | Apply Euler's formula and its edge bound to rule out a planar layout | figure |
| | `graph-coloring` | planarity | Bound a chromatic number above and below and relate 2-colourability to odd cycles | graph lab |
| Foundations / Matching, cuts and flows | `matching-cuts-flows-introduction` | graph-coloring | Introduction: assignments, bottlenecks and certificates | reading |
| | `matchings-and-covers` | matching-cuts-flows-introduction | Use Hall's and König's theorems to certify a maximum matching | cut and flow lab |
| | `cliques-independent-sets` | matchings-and-covers | Relate cliques, independent sets and covers through complements and bound them | reading |
| | `connectivity-and-cuts` | cliques-independent-sets | Find bridges and cut vertices and apply Whitney's inequality and Menger's theorem | graph lab |
| | `flow-cut-duality` | connectivity-and-cuts | Certify a maximum flow with a matching cut and reduce matching to flow | cut and flow lab |
| | `graph-optimization` | flow-cut-duality | Classify graph optimisation problems by tractability and choose exact, approximate or heuristic evidence | reading |
| Applied / Matrices of a graph | `graph-matrices-introduction` | graph-optimization | Introduction and bridge: matrices, eigenvalues and probability vectors | reading |
| | `adjacency-and-incidence` | graph-matrices-introduction | Build adjacency, incidence and degree matrices and count walks and triangles | figure |
| | `laplacian-matrix` | adjacency-and-incidence | Use the Laplacian quadratic form to count components and spanning trees | spectral lab |
| | `spectral-partitioning` | laplacian-matrix | Partition with the Fiedler vector and bound conductance with Cheeger's inequality | figure, spectral lab |
| | `random-walks-markov` | spectral-partitioning | Compute a stationary distribution and explain periodicity and mixing | process lab |
| Applied / Centrality and ranking | `centrality-ranking-introduction` | random-walks-markov | Introduction: which question does an importance score answer? | reading |
| | `path-centralities` | centrality-ranking-introduction | Compute degree, closeness and betweenness and match each to a question | figure, centrality lab |
| | `spectral-centralities` | path-centralities | Compute eigenvector, Katz and PageRank scores and explain damping | figure, centrality lab |
| | `network-statistics` | spectral-centralities | Measure clustering, path lengths and degree distributions and state sampling limits | random graph lab |
| Applied / Random network models | `network-models-introduction` | network-statistics | Introduction and bridge: random graphs as null models; expectation, binomial and Poisson | reading |
| | `erdos-renyi` | network-models-introduction | Predict mean degree, giant component and connectivity in G(n, p) | figure, random graph lab |
| | `small-world` | erdos-renyi | Explain how a few shortcuts shrink paths while clustering stays high | random graph lab |
| | `preferential-attachment` | small-world | Derive the edge count and heavy tail of preferential attachment | random graph lab |
| | `model-fit-limits` | preferential-attachment | Compare a network with a configuration-model null and judge a power-law claim | reading |
| Applied / Communities and higher-order structure | `mesoscale-structure-introduction` | model-fit-limits | Introduction: groups, mixing and patterns beyond pairs | reading |
| | `communities-modularity` | mesoscale-structure-introduction | Compute modularity, run Louvain and state its resolution and validation limits | community lab |
| | `assortativity-motifs` | communities-modularity | Measure degree assortativity and judge motif counts against a null model | community lab |
| | `temporal-multilayer` | assortativity-motifs | Trace time-respecting paths and say what aggregating layers or hyperedges loses | figure |
| Advanced / Processes on networks | `dynamics-on-networks-introduction` | temporal-multilayer | Introduction and bridge: state, rates and linear differential equations | reading |
| | `diffusion-consensus` | dynamics-on-networks-introduction | Predict the consensus value and convergence rate from the Laplacian | process lab |
| | `epidemic-spreading` | diffusion-consensus | Compute SIR and SIS thresholds from degree moments and the adjacency spectrum | process lab |
| | `threshold-cascades` | epidemic-spreading | Trace a threshold cascade and explain the greedy influence guarantee | process lab |
| | `synchrony-controllability` | threshold-cascades | Read the Kuramoto order parameter and count driver nodes with a matching | figure, process lab |
| Advanced / Robustness and learning on graphs | `resilience-learning-introduction` | synchrony-controllability | Introduction and bridge: failures, percolation and neural layers | reading |
| | `percolation-robustness` | resilience-learning-introduction | Predict random-failure and attack thresholds and explain cascading failures | resilience lab |
| | `graph-neural-networks` | percolation-robustness | Compute one GCN layer and state the 1-WL limit and over-smoothing | figure |
| | `network-practice` | graph-neural-networks | Plan a network study with a boundary, null model, verifier and visual check | figure |

The first practice lesson of every unit lists its introduction as a prerequisite. All prerequisites point backward, so the chain above is acyclic.

### Unit openings

| Introduction | Opening problem | New ideas named in everyday words |
| --- | --- | --- |
| graph-models-introduction | A package upgrade breaks three services; which arrows would have warned you? | vertex, edge, direction, weight, the claim a link makes |
| graph-structure-introduction | Two drawings of a network look different; are they the same network? | invariant, certificate, counterexample, "no known fast method" |
| matching-cuts-flows-introduction | Four technicians, four jobs, one cannot be staffed; how do you prove no rota exists? | assignment, bottleneck, witness and matching bound |
| graph-matrices-introduction | A spreadsheet of links becomes a matrix; what can multiplication tell you? | matrix–vector product, eigenvalue, probability vector (bridge) |
| centrality-ranking-introduction | Which substation, if lost, hurts most? Which website is most cited? | importance as an answer to a stated question |
| network-models-introduction | Is high clustering in your data surprising? Surprising compared with what? | random graph, null model, expectation, Poisson (bridge) |
| mesoscale-structure-introduction | A food web seems to have compartments; is that real? | community, mixing pattern, recurring small pattern, time order |
| dynamics-on-networks-introduction | Sensors average their readings by gossip; how fast do they agree? | state, rate, linear differential equation, mean-field (bridge) |
| resilience-learning-introduction | Remove substations one by one; when does the grid fall apart? | failure, percolation, neural layer as weighted average (bridge) |

### Benchmarks, assessments and cases

**Running fixtures.** All lessons and labs reuse a small set of synthetic graphs so numbers can be checked by hand and by the verifier.

- *Two-cluster mesh* (8 vertices A–H, 11 edges: A–B, A–C, B–C, B–D, C–D, D–E, E–F, E–G, F–G, G–H, F–H). Degrees 2,3,3,3,3,3,3,2. Diameter 5. Bridge D–E. Cut vertices D and E. Four triangles. Average clustering 2/3, transitivity 0.6. Unnormalized betweenness D = E = 12. PageRank (α = 0.85) ranks B, C, F, G (0.1355) above D, E (0.1333). Laplacian spectrum 0, 0.2907, 2, 2.8061, 4, 4, 4, 4.9032. Fiedler vector signs split {A,B,C,D} from {E,F,G,H}. 64 spanning trees. Modularity of the two-cluster split 0.4091. Degree assortativity −0.2222.
- *Dependency graph* (app → web, app → db, web → http, web → json, db → json, http → tls, tls → crypto). A DAG. Adding tls → web creates one strongly connected component {web, http, tls}; the condensation has 5 vertices and 5 edges.
- *Flow network* (S→A 5, S→B 4, A→B 2, A→C 3, B→C 2, B→T 3, C→T 6). Maximum flow 8 with the unique minimum cut {S, A, B}. Lowering C→T to 4 moves the minimum cut to {S, A, B, C} with capacity 7.
- *Worker–job graph* (W1–J1, W1–J2, W2–J1, W3–J1, W3–J2, W4–J3, W4–J4). Maximum matching 3. {W1, W2, W3} violates Hall's condition. König cover {J1, J2, W4}.

**Cases.** Software dependency (Decan et al.): transitive reach, cycles and condensation. Power grid (Pagani and Aiello): bridges, cut vertices, robustness, and why topology alone does not predict electrical flow. Ecology (Dunne et al.): food-web compartments, secondary extinction as cascade, connectance. Distributed systems (Boyd et al.; Olfati-Saber et al.): gossip averaging, consensus rate from $\lambda_2$, partition tolerance as connectivity. Other cases appear where useful: citation and web ranking (PageRank), epidemics on contact networks, supply chains (flows), course scheduling (colouring) and molecule property prediction (graph neural networks).

**Assessments.** Each practice lesson has a worked example, a transfer example on fresh numbers, revealable practice and one scored knowledge check. Each unit has a three-question cumulative assessment. The capstone gives a synthetic 12-service dependency and communication graph and asks for a reproducible structural report: components and SCCs, bridges and cut vertices, the Fiedler split, centrality under two definitions with a justification, a random-failure versus targeted-removal comparison, and a configuration-model comparison for one statistic. Five closed questions check interpretation; self-review criteria check the artefact.

**Misconceptions diagnosed.** A link drawn means a link exists in the world; undirected projection of a directed relation preserves reachability; a walk is a path; high degree means high betweenness; PageRank equals in-degree; a straight line on a log–log plot proves a power law; "small world" means only short paths; maximal modularity means true communities; a planted community is always detectable; the epidemic threshold is a property of the pathogen alone; a single consensus run proves convergence for every graph; a network that survives random failure survives attack; a GNN can distinguish any two non-isomorphic graphs; a feasible matching proves maximality; Hamiltonicity has a parity test like Euler's.

### Notation

One symbol per quantity across the course.

| Symbol | Meaning |
| --- | --- |
| $G=(V,E)$, $n=\lvert V\rvert$, $m=\lvert E\rvert$ | Graph, vertex set, edge set, vertex and edge counts |
| $u, v, w$ | Vertices |
| $k_v$ or $\deg(v)$; $k^{\text{in}}_v$, $k^{\text{out}}_v$ | Degree; in- and out-degree |
| $\langle k\rangle$, $\langle k^2\rangle$ | Mean degree and mean squared degree |
| $d(u,v)$ | Distance (fewest edges, or least total weight when stated) |
| $A$, $D$, $B$, $L=D-A$, $\mathcal L = I - D^{-1/2}AD^{-1/2}$ | Adjacency, degree, incidence, Laplacian, normalized Laplacian |
| $\lambda_1 \le \lambda_2 \le \dots \le \lambda_n$ | Laplacian eigenvalues; $\lambda_2$ is the algebraic connectivity |
| $\mu_{\max}$ | Largest adjacency eigenvalue |
| $P = D^{-1}A$, $\pi$ | Random-walk transition matrix and stationary distribution |
| $\alpha$ | PageRank damping factor (dimensionless) |
| $C_v$, $C$ | Local and average clustering coefficient |
| $p$ | Edge probability (Erdős–Rényi) or rewiring probability (Watts–Strogatz), named each time |
| $Q$, $\gamma_{\text{res}}$ | Modularity and resolution parameter |
| $r$ | Degree assortativity coefficient |
| $\beta$, $\gamma$ | Infection rate and recovery rate, per unit time |
| $\theta$ | Adoption threshold (fraction of neighbours) |
| $K$, $\omega_v$, $R$ | Kuramoto coupling, natural frequency, order parameter |
| $f$, $f_c$, $S$ | Fraction of vertices removed, critical fraction, giant-component fraction |
| $H^{(\ell)}$, $W^{(\ell)}$ | Node features and weights at layer $\ell$ |

## Labs

All labs are lazy React components with pure JavaScript models in `src/courses/graph-theory-network-science/labs/`. Every model is deterministic: random graphs use a seeded generator with a seed slider, and every computation is bounded (at most 200 vertices; spectral at most 14 vertices; time series at most 60 steps). Every lab uses native sliders, selects, checkboxes and buttons; shows a witness line that the Node tests check; carries an assumptions note; and includes a "Inspect tabular data" disclosure. No animation loops; time advances by slider.

| Lab ID | Title | Relationship shown | Controls | Lessons | Witnesses and limits |
| --- | --- | --- | --- | --- | --- |
| graph-explorer | Build and inspect a graph | Encoding choices change degrees, reachability, components, bridges, Euler status and colouring | fixture, directed/undirected reading, optional edges (checkboxes), source vertex | graph-kinds, degree-and-handshake, walks-and-distance, components-and-scc, euler-and-hamilton, graph-coloring, connectivity-and-cuts | Degree sum = 2m; Euler status from odd-vertex count; bipartite check returns an odd cycle as evidence; SCC count. Greedy colouring is an upper bound only |
| cut-flow | Certify a flow or a matching | A chosen cut bounds every flow; the minimum cut equals the maximum flow; matching via unit flow | mode, bottleneck capacity, source-side checkboxes | matchings-and-covers, flow-cut-duality | Cut capacity ≥ flow for every cut; equality at the minimum; Hall violator and König cover shown |
| spectral | Read a graph's Laplacian spectrum | Weak links give a small $\lambda_2$; Fiedler signs find the split | family, cluster size, bridge count, normalized toggle | laplacian-matrix, spectral-partitioning | Zero eigenvalues = components; path eigenvalues $2-2\cos(\pi k/n)$; Jacobi solver tolerance 1e-10 |
| centrality | Compare importance scores | Different definitions rank different vertices | fixture, measure, damping | path-centralities, spectral-centralities | PageRank sums to 1; betweenness of a bridge endpoint; power iteration with stated tolerance |
| random-graph | Generate and measure random networks | Model parameters change degree distribution, clustering, paths and the giant component | model, n, mean degree or rewiring, seed | network-statistics, erdos-renyi, small-world, preferential-attachment | Edge counts match the model formula; ring-lattice clustering $3(k-2)/(4(k-1))$ at zero rewiring |
| community | Find and test communities | Modularity peaks near planted blocks until mixing hides them | in- and out-block probability, resolution, seed | communities-modularity, assortativity-motifs | Q of a partition is recomputed independently; detected Q ≥ singleton Q; agreement with planted blocks |
| process | Run a process on a network | Structure sets the speed and reach of walks, consensus, epidemics, cascades and synchrony | process, fixture, rate or threshold, time step | random-walks-markov, diffusion-consensus, epidemic-spreading, threshold-cascades, synchrony-controllability | Walk distribution sums to 1 and approaches $k_v/2m$; consensus preserves the mean; SIR with zero infection rate keeps only the seed; Kuramoto $R$ in [0, 1] |
| resilience | Remove vertices and watch the giant component | Random failure versus targeted removal; Molloy–Reed estimate | network model, strategy, removed fraction, seed | percolation-robustness | Removal never increases the giant component; random-removal curve averaged over 8 seeded orders |

Static figures (`StaticFigure`, theme tokens): one relationship in five encodings (graph-kinds); Königsberg multigraph (euler-and-hamilton); planar K4 with faces (planarity); graph, adjacency and Laplacian side by side (adjacency-and-incidence); Fiedler projection of the barbell (spectral-partitioning); degree, betweenness and closeness winners (path-centralities); PageRank on a five-page web (spectral-centralities); three model families (erdos-renyi); time-respecting paths and a two-layer network (temporal-multilayer); driver nodes from a matching (synchrony-controllability); one round of message passing (graph-neural-networks); the network study pipeline (network-practice).

**Reconciliation with the Batch 15 visual direction.** Gemini proposed four labs (4A layout and centrality, 4B spectral and community, 4C random models, 4D diffusion and resilience) and four figures. The curriculum needs earlier hands-on work on structure, cuts and matching, so this plan splits those groupings into eight labs and keeps every proposed behaviour:

| Gemini proposal | Destination here |
| --- | --- |
| 4A layout invariance, centrality comparison, inspect-node slider, full centrality table | `centrality` lab: layout select (fixed, circular, radial by score) with an invariance readout, measure select, inspect-vertex slider, sorted bar chart and table |
| 4B Fiedler bisection, spectrum with $\lambda_2$ marker, normalized toggle, cut edges dashed rose | `spectral` lab |
| 4B greedy modularity partition, shape-coded communities | `community` lab (shape plus tone per community, adjacency raster) |
| 4C ER giant-component sweep with threshold at $\langle k\rangle = 1$, WS $C/C_0$ and $L/L_0$ sweep, BA CCDF against Poisson, seed select | `random-graph` lab |
| 4D SIR with S/I/R shape and text tags, step slider | `process` lab (plus walks, consensus, cascades and Kuramoto) |
| 4D random versus targeted removal, dual curves, $\langle k^2\rangle/\langle k\rangle$ | `resilience` lab |
| Figure `graph-representations-invariants` | adjacency-and-incidence figure (graph, $A$ and $L$ side by side) |
| Figure `graph-centrality-contrast` | path-centralities figure (degree, betweenness and closeness winners differ) |
| Figure `graph-fiedler-spectral-cut` | spectral-partitioning figure |
| Figure `graph-model-families` | network-models figure on `erdos-renyi` |

Section 8 witnesses adopted as Node tests: path $P_4$ has $\lambda_2 = 2-\sqrt2 \approx 0.5858$; the barbell of two $K_4$ joined by one edge has two-cluster modularity $11/26 \approx 0.4231$; the ER threshold at $n = 20$ is $p_c = 1/(n-1) \approx 0.0526$; zero bridges give $\lambda_2 = 0$ and two components; an empty graph reports path length as not defined.

Layouts are fixed coordinates for fixtures and circular or ring coordinates for generated graphs; no force simulation runs in the browser. Communities beyond three use additional marker shapes (triangle, cross).

## Future candidates

Effective resistance and electrical networks; expanders, sparsifiers and fast Laplacian solvers; decentralised search; fitness models; overlapping-community methods; structural balance and signed graphs; epidemic prediction with mobility data; information cascades as Bayesian herding; graph transformers and generative graph models; classification of polyhedra; Ramsey theory beyond R(3,3); network economics (games, auctions, matching markets, bargaining). Knowledge Graphs, Edge Computing and Messaging are further-study destinations.

## Excluded topics

- Targeting critical infrastructure for disruption. The robustness lessons stay at textbook percolation on synthetic graphs.
- Surveillance network inference about identifiable individuals.
- Influence campaigns designed to manipulate a population.
- Network-economics chapters (games, auctions, bargaining, voting): outside graph structure and better served by an economics course.

### Handoff and review record

| Review | Date and scope | Disposition |
| --- | --- | --- |
| Author plan, Claude Opus 5.5 | 2026-12-09. Plan, sources, coverage, fixtures verified with NetworkX 3.7 | Committed before authoring |
| Gemini, independent AI review | 2026-12-09. All 44 lessons, models, figures and scored assessments | [Findings](batch-15/reviews/graph-and-messaging.md) addressed in integration. Human subject-matter approval pending. |
