# Graph Theory & Network Science · visual and language plan

44 lessons. Drawings 12 → 94. Lessons with a lab 25 → 29.

## Corrections made after the visual review

- **Corrected** in `labs/Spectral.jsx:45–46` and `labs/spectral-model.js:11–23`. At half-size 1 the old cycle had two vertices and one edge, so both degrees were 1. The model and control now limit cycles to half-sizes 2–7, even after switching from a two-vertex path. The smallest available cycle has four edges and four vertices of degree 2.
- **Corrected** in `labs/Spectral.jsx:47`, `labs/spectral-model.js:5` and `content/matrices.js:48,70`. The control called all cross-links “Bridges”. With two size-four groups and two links, each link lies on a four-cycle. Either can be removed without disconnecting the graph. The control and prompts now say “Links per pair of groups”.
- **Corrected** in `labs/RandomNetworks.jsx:50,59,62`, `content/centrality.js:71` and `content/random-networks.js:23,29`. The control now says “Expected mean degree” to distinguish the input from the measured result. With 40 vertices, seed 12 and input 2 the model gives 43 edges and an observed mean of 86/40 = 2.15.

**Scored items**. No incorrect scored key identified in inspected cases. Keep the checks and their answers unchanged.

## Sequence and shared experiments

Assume elementary sets, probability, algebra and short proofs. Let early readers trace routes before reading set notation. Contrast edges and vertices in 9, bring back odd cycles in 11. Define lower and upper bounds in 12 before matching and flow. In 18 teach a row product before matrix powers, use changes across one link before eigenvalues in 20. Separate measured networks from generated comparisons before 27, group labels from processes before 36, and one update from a trained model before 43.

Keep vertex positions between comparisons. Put short weights beside actual edges. Use rings for sources, hollow squares for unreachable vertices, double strokes for selected routes, hatch cuts and bend parallel links separately. Use the following local models and inputs. Lesson entries give the selected mode and change.

- Explorer in 2–5,9,11,15. Keep all four [fixtures](../src/courses/graph-theory-network-science/labs/fixtures.js), directed or undirected, source any vertex (first unless specified), optional edges off. Mesh AB AC BC BD CD DE EF EG FG FH GH, optional AH CF AD. Packages app→web,db, web→http,json, db→json, http→tls, tls→crypto. Optional tls→web, crypto→app, json→db. Workers W1→J1,J2, W2→J1, W3→J1,J2, W4→J3,J4 read undirected. Optional W2–J3, W1–W2, J1–J4. Land masses North and South each have two links to Island and one to East, Island joins East. Optional North–South and another Island–East. Only packages start directed. Show breadth-first hop bars beside the network. Count parallel edges individually. Unit hops only.
- Spectral in 20–21. Two complete groups size 3–7 (4), three groups of four in a ring, path or cycle with 2s vertices (s=1–7, cycle fix above). Cross-links 0–3 (1) between matching indices. Diagonalise degree minus adjacency by symmetric Jacobi rotations, optionally scale rows and columns by inverse square root of degree (off). Plot sorted eigenvalues with a 10⁻⁸ threshold for zero and colour by signs of the second eigenvector only on connected graphs. Repeated eigenvalues can give different splits.
- Ranking in 24–25. Hub, mesh or five-page web. Degree, closeness, harmonic, betweenness, eigenvector or PageRank. Inspect any vertex (first), fixed layout default, circular or radial. Rescale bars by maximum and show exact scores. Directed distances are incoming. Damping 0–0.95 (0.85). Layout affects no score.
- Generators in 26,28–30. Size 20–120 by 10 (40), seed 1–40 (12). Keep seededRandom and edge order in random-model.js. Independent pairs at probability c/(n−1), c 0–8 (2). Or rewired ring of even degree 4–8 (4), probability 0–1 (0), redirect each clockwise edge to a random eligible vertex, no duplicates or loops. Or growth from star with m leaves, m 1–5 (2), add m distinct targets sampled by degree per arrival. Show one draw separately from any sweep. All examples finite, no inference of cause.
- Communities in 33–34. Three groups of ten, within and between probabilities 0–1 (0.65,0.07), resolution γ 0.1–3 (1), seed 1–40 (6). Draw each unordered dyad independently. Reuse communityLab, fixed-order local modularity improvements and group contraction. Reorder matrix beside planted groups. Agreement counts same or different classifications that agree over 30×29/2=435 pairs. No global optimum promised. With zero edges say modularity undefined.
- Processes in 22,37–40. Path ABCD or mesh, modes walk, consensus, SIR, cascade, synchrony. Keep simultaneous updates, steps 0–24. Start paused at **step 1** with step 0 ghosted so a change is visible. Reset playback to 0. Place selected values and trace cursor on the same step. One fixed graph per run. Retain the five separate rules below.

## Checks and limits

Ran the local graph, spectral, ranking, random, community, process and removal calculations for the stated fixtures. Seeded results below are regression examples, not expected population values. Check the mesh independently by degree sum 22, bridge cut 1 and second eigenvalue 0.290725, distinct from the two complete groups in 20. Peer groups in the figures are synthetic. For 8 and 43 [Xu et al., Lemma 2](https://arxiv.org/pdf/1810.00826#page=4) limits the distinguishing power of the neighbourhood aggregation architecture under study. With identical initial features on the six-cycle and two triangles each vertex receives two identical neighbour messages every round, so this update cannot separate them. For 9 require a simple undirected graph with at least three vertices before using Dirac’s degree condition. In 13 Hall’s condition concerns all subsets of the side to be covered. For 15 keep the two endpoints nonadjacent and exclude them from the separator for the vertex version of Menger’s theorem. Did not re-prove asymptotic results, certify library versions or rerun the applied datasets.

## Drawing and reading contract

Read with the [course plan](graph-theory-network-science-course-plan.md) and [visual guide](visualization-design-language.md). Line anchors refer to [content](../src/courses/graph-theory-network-science/content) at `24f91c45`, starting at the relevant concept unless otherwise marked. Preserve order, routes, IDs including question and choice IDs, choices and keys. Keep a concrete opening where it already works. Use the leads below to shorten or replace it. Read each line note as words to give before the notation, then work the numbers beside the picture before generalising. Expand abbreviations on direct entry. Additional comparisons are illustrative inputs to introduce in the text.

Each bullet is one inline drawing immediately after the named concept. Keep retains the subject, replace retires the old drawing in that lesson. Use the short object names, units and values as direct labels. Put the arithmetic in the accessible description and the final observation in the caption. Follow Photonics and SAR with a local catalogue, reusable FigureKit parts in StaticFigure and pure models shared with LabBench. No sentences in boxes. Use ink labels, primary strokes, dashed comparisons with distinct markers and hatched limits. Start paused with the first case visible. Keep scales fixed, give keyboard step and reset, and expose exact readings in text. Only add controls for the experiments listed.

For implementation, check each pair before rounding, including ties, endpoints and missing values. At 320 and 375 px stack subject, comparison, controls and reading. Retain the deciding tick, move secondary labels into a key. Inspect both themes there and at 1280 px, 200% text, touch, keyboard, zoom and focus return. This is a source and calculation review. Rendering, test suites, external software and exhaustive assessment verification remain unchecked.

## Graphs as models

### 1. What does a link say? · `graph-models-introduction`

Which stops can you reach without changing buses?

`graph-models.js:10` Call each stop a vertex. Draw an edge only for the agreed kind of connection.

- Add `stop-chain` after “Objects and links”. A–B–C with 3 stops and 2 links. A to C takes 1+1=2 hops. A path can exist without a direct link.
- Add `one-way-stop` after “A link makes a specific claim”. Turn both links east. A reaches two others, C reaches 0. Arrows change the claim.

### 2. Choose a graph encoding · `graph-kinds`

Can losing a cable leave two sites connected?

`graph-models.js:22` Say when two links between the same pair represent separate things.

- Keep `graph-kinds` after “Choose what one edge records”. S1–S2 radio and cable in parallel. Remove cable, 2−1=1 link versus 1−1=0 if merged. Channel identity matters.
- Add `job-projection` after “Keep unlike objects separate”. Two workers each linked to two jobs. 2×2=4 links collapse to one worker pair. Projection loses which jobs.

**Reuse `graph-explorer`**. Packages, start json for this question. “Ignore the arrows. How many packages can you now reach?” Directed 1 including self, undirected 7 via web and db. Highlight changed hop bars.

### 3. Count edges at their ends · `degree-and-handshake`

`graph-models.js:44` Count plug ends before cables. Each cable supplies two ends even if both return to one box.

- Add `mesh-ends` after “Each edge has two ends”. Label mesh A,H 2, others 3. (6×3+2×2)/2=11 edges. Sum counts twice.
- Add `impossible-degrees` after “Check a proposed sequence”. Try 3,3,1,1. First hub uses three edges leaving 2,0,0. Zero eligible neighbours for two needs. Even total is insufficient.

**Reuse `graph-explorer`**. Mesh. “Add A–H. Which degrees change?” A,H each 2→3. Edges 11→12 and ends 22→24. Pulse just those ends.

### 4. Trace routes and measure distance · `walks-and-distance`

How many relays carry a message across the mesh?

`graph-models.js:67` A hop is one link. Search a whole distance layer before the next.

- Add `repeat-route` after “What may repeat?”. On ABC triangle trace A–B–C–A. Three distinct edges, 4 visits but 3 vertices. A vertex can repeat.
- Add `mesh-layers` after “Find the nearest route”. Rings from A through BC,D,E,FG,H. 1+1+1+1+1=5 hops to H. First arrival is shortest for unit costs.

**Reuse `graph-explorer`**. Mesh A. “Add A–H. Does the longest shortest route also drop to one?” Breadth-first from every vertex. A to H 5→1, diameter 5→3. Mark a remaining three-hop pair B,G.

### 5. Find islands and dependency cycles · `components-and-scc`

Can two packages each depend on the other through several imports?

`graph-models.js:88` A strong component needs paths both ways. Count a singleton too.

- Add `import-chain` after “Two ways to group a directed graph”. web→http→tls. Three singletons versus one weak component. Ignoring direction merges 3 into 1.
- Add `import-collapse` after “Collapse mutual dependencies”. Add tls→web. Replace the three by one, 7−3+1=5 vertices. Internal arrows disappear.

**Reuse `graph-explorer`**. Packages, app. “Close the loop with tls→web. Which arrows survive?” Group mutually reachable pairs and deduplicate arcs between groups. 7 groups and 7 arcs become 5 and 5. Keep json separate.

## Structure and proof

### 6. What stays true when a graph is redrawn? · `graph-structure-introduction`

Is this the same railway map printed sideways?

`structure.js:10` Use a feature that survives renaming before comparing shapes.

- Add `map-rename` after “Find what survives relabelling”. Draw ABC path and bent 4–9–7. Both have 1+2+1=4 ends. The middle point survives renaming.
- Add `loop-witness` after “What counts as evidence?”. Add AC, 2+1=3 edges and a closed triangle. One extra edge refutes the match.

### 7. Build a connected backbone · `trees-and-spanning`

What is the shortest cable that still connects all three buildings?

`structure.js:22` A tree connects all sites and contains no cycle. A cut separates sites into two sides.

- Add `tree-break` after “Three ways to identify a tree”. Triangle AB4 BC6 AC9 m. Remove AC to retain 3−1=2 edges. Every remaining edge is essential.
- Add `tree-cut` after “Use a cut to justify a choice”. Mark cuts around A and C. Unique lightest crossings 4+6=10 m beat 4+9=13. Uniqueness forces inclusion.

**New lab**. AC 1–10 m (9). Enumerate three two-edge trees, highlight every minimum. “Lower to 6 then 5. Which cable can drop out?” 10 unique, 10 tied, 9 unique. Connected triangle only.

### 8. Recognise the same wiring · `isomorphism-invariants`

Two circuits have the same number of sockets on each board. Are they wired alike?

`structure.js:42` A preserved count can reject a match. To prove one give the full pairing.

- Add `paired-path` after “Check every pair under a mapping”. Map ABC→4,9,7. Two edges and 3−2=1 missing pair agree. Check non-edges too.
- Add `cycle-twins` after “Refine labels with neighbour lists”. Hexagon versus two triangles. All six vertices see two identical neighbours, 6×2/2=6 edges, but 1 versus 2 components. Local labels can tie.

### 9. Use every link or visit every site? · `euler-and-hamilton`

A street cleaner must use each bridge once. Is visiting every island enough?

`structure.js:60` An intermediate arrival needs a paired departure. Ignore isolated vertices when checking edge connectivity.

- Keep `euler-and-hamilton` after “Euler routes use every edge”. Draw seven separate bridges. Degrees 3+5+3+3=14. Four odd ends exceed the two allowed.
- Add `vertex-tour` after “Hamilton cycles visit vertices”. Hexagon with closing edge, each degree 2<6/2=3. Trace six vertices once. Dirac’s sufficient condition can fail on a valid cycle.

**Reuse `graph-explorer`**. Land masses. “Add North–South. Where must the walk start and finish?” Odd count 4→2, Island 5 and East 3 remain. Trace one open trail by splicing unused edges.

### 10. Count regions in a crossing-free drawing · `planarity`

Can the cables be redrawn without crossings?

`structure.js:83` A face is a region of the drawing. Include the outside.

- Add `crossing-redraw` after “A property of the graph”. K₄ square with diagonals then move one vertex inside triangle. 4×3/2=6 edges unchanged, crossings 1→0. One drawing cannot prove impossibility.
- Keep `planarity` after “Count the faces”. Label three interior faces plus outside. 4−6+4=2 for connected plane drawing. Outside counts.
- Add `edge-ceiling` after “Turn face lengths into a bound”. Compare simple K₅ with 3×5−6=9 versus 10, bipartite K₃,₃ with 2×6−4=8 versus 9. Both fail their respective bounds for n≥3.

### 11. Schedule conflicts with graph colours · `graph-coloring`

Which exams may share a time slot?

`structure.js:102` Give each conflict a link. A valid colouring supplies an upper bound.

- Add `exam-triangle` after “Find bounds on the number of slots”. Draw ABC triangle plus AD. Three conflicts within ABC force 3 slots. D shares B’s slot. Bounds meet.
- Add `odd-loop` after “Two colours and odd cycles”. Alternate two shapes around cycle of 6 then 5. 6 mod 2=0 closes, 5 mod 2=1 clashes. Odd cycles block two slots.

**Reuse `graph-explorer`**. Workers. “Add W1–W2. Find the three-way conflict.” Two-colour by breadth-first layers and compare highest-degree-first greedy colouring. Greedy 2→3, J1–W1–W2–J1 odd. Greedy alone need not be minimal.

## Matching, cuts and flows

### 12. Explain why a system cannot serve more · `matching-cuts-flows-introduction`

Can every repair get its own technician?

`flows.js:10` A matching uses each worker and job at most once.

- Add `rota-fork` after “Assignments use distinct partners”. W1 can do J1,J2 and W2 only J1. Swap W1 to J2 and gain 2−1=1 job. Initial choice matters.
- Add `shared-gate` after “Bottlenecks can be shared”. W1,W2,W3 reach J1,J2 only. 3−2=1 short. Individual options can hide a shared limit.

### 13. Certify an assignment · `matchings-and-covers`

`flows.js:23` “For any workers you circle, count their different job options together.” Then state Hall’s condition for covering that side.

- Add `alternating-jobs` after “Match without sharing a vertex”. W2–J1–W1–J2. Flip one assigned edge to two. Alternating paths increase size by 1.
- Add `job-cover` after “Use a cover as an upper bound”. On full rota circle J1,J2,W4. Three vertices touch all seven edges. Three disjoint assignments hit the bound.

**Reuse `cut-flow`**. Matching mode, W2–J3 off/on (off). Send unit flow through workers and jobs, mark unmatched vertices. “Add W2–J3. Can all four work?” 3→4, e.g. J1,J3,J2,J4 for workers 1–4. Subset shortage 1→0. No preferences.

### 14. Find groups that all connect or never connect · `cliques-independent-sets`

Which guests can sit together without a conflict?

`flows.js:43` An independent set has no internal links. The remaining vertices touch every link.

- Add `conflict-flip` after “Flip adjacency to switch the question”. Draw AB AC BD then missing pairs AD BC CD. 6−3=3 complementary edges. A,D are independent in the first and adjacent in the second.
- Add `triangle-limit` after “How many edges without triangles?”. Split seven vertices 3 and 4, join across only. 3×4=12=floor(49/4). No third vertex can close a triangle.

### 15. Find single points of disconnection · `connectivity-and-cuts`

Would one broken link or one closed station split the route?

`flows.js:62` Distinguish removing a link from removing a vertex with all its links.

- Add `mesh-cut` after “Separate with edges or vertices”. Erase DE to leave 4+4 sites. Remove D instead to leave 3+4. Both disconnect by different failures.
- Add `shared-vertex` after “Paths certify resistance to removal”. Two triangles meeting at C. Two edge-disjoint paths A–C–D and A–B–C–E–D, one shared internal C. Edge resilience differs from vertex resilience.

**Reuse `graph-explorer`**. Mesh. “Add A–H and test each single failure.” Recount components after each deletion. Bridges 1→0 and cut vertices D,E→none. Show alternate crossing. Single failures only.

### 16. Prove a shipment rate is maximum · `flow-cut-duality`

How many crates per hour can pass the depot?

`flows.js:85` A cut counts capacities leaving the source side. Flow must balance at intermediate stops.

- Add `crate-balance` after “Write a feasible flow”. Mark flow/capacity SA4/5 SB4/4 AB1/2 AC3/3 BC2/2 BT3/3 CT5/6. At B, 4+1=2+3. Eight arrive.
- Add `crate-cut` after “Certify the optimum”. Shade SAB. AC+BC+BT=3+2+3=8 crates/h. Matching flow proves maximum.

**Reuse `cut-flow`**. Flow mode, CT 0–9 (6), source-side A,B,C toggles (A,B on). Augment along shortest residual paths. “Lower CT to 4 then include C.” Max 8→7. Old cut 8, new cut 4+3=7. Fixed single commodity.

### 17. Choose evidence for a graph decision · `graph-optimization`

A shortcut opens. Why might everyone take longer?

`flows.js:107` Separate the choice each driver makes from the total cost to all drivers.

- Add `timetable-bounds` after “Report the kind of evidence you have”. Four mutually conflicting courses and six occupied slots. Gap 6−4=2. A valid plan leaves room for improvement.
- Add `driver-shortcut` after “User choices can change the objective”. Diamond, costs x/100 then 45 min on top, 45 then x/100 below. Add free top-to-bottom link. 2000/100+45=65 becomes 2×4000/100=80. Individual choices can slow everyone.

**New lab**. Shortcut off/on (on). Highlight equilibrium flows for 4000 drivers. “Close the free link. What happens to the two variable legs?” 4000 each becomes 2000, 80→65 min. At full shortcut use either fixed-leg route costs 85. Identical drivers, no congestion delay elsewhere.

## Matrices of a graph

### 18. Turn a map of links into a table · `graph-matrices-introduction`

A relay combines signals from two neighbours. What does a row of numbers tell it to add?

`matrices.js:11` Pair each entry with the reading in the same position.

- Add `relay-row` after “A row combines several inputs”. On ABC path give A,B,C readings 1,3,2. B row 1,0,1 gives 1+0+2=3. Links select inputs.
- Add `preserved-shape` after “Some profiles keep their shape”. Two connected relays each read 2. Swap by adjacency to get (2,2)=1×(2,2). A profile can survive the update.

### 19. Write link and endpoint matrices · `adjacency-and-incidence`

`matrices.js:23` Put names on both axes before writing A. A row names the source and a column the destination.

- Keep `adjacency-and-incidence` after “Give each row and column a meaning”. Triangle 123 plus 34,45,56. Highlight row 3 positions 1,2,4, sum 1+1+1=3. Fade Laplacian until 20.
- Add `signed-column` after “One column per edge”. Orient A→B→C. AB column (−1,1,0) totals 0. One end loses what the other receives.
- Add `two-hop-product` after “Count with powers”. Row A (0,1,0) times column C (0,1,0) gives 1. Mark A–B–C. Squaring counts walks.

### 20. Measure changes across graph edges · `laplacian-matrix`

Which neighbours disagree most?

`matrices.js:43` The Laplacian adds each reading minus its neighbours’ readings, once per link.

- Add `edge-energy` after “Subtract neighbouring readings”. ABC with (1,3,2). Mark differences −2,+1 and squares 4+1=5. Larger gap dominates.
- Add `flat-blocks` after “Zero disagreement identifies components”. Remove BC. Readings (1,1,3) give (1−1)²=0. Two components can hold different constants.
- Add `tree-minor` after “Count trees with a determinant”. Triangle, strike final row and column of L. 2×2−1=3. Show three trees obtained by deleting each edge.

**Reuse `spectral`**. “Remove the only link between cliques. How many zero marks now?” One link gives one zero and second value 0.354249. None gives two zeros and two groups. Count abs(λ)<10⁻⁸.

### 21. Find a weak connection with eigenvectors · `spectral-partitioning`

Where could two busy teams be separated by cutting just one link?

`matrices.js:64` Call the Fiedler vector a list of one number per vertex. Its signs suggest a split.

- Keep `spectral-partitioning` after “Find a slowly changing profile”. Two four-cliques joined once. Link each dot to its entry on signed axis. 2×6+1=13 edges but just one sign crossing. Reversing all signs preserves groups.
- Add `cut-volume` after “Compare cuts by volume”. Each side volume 2×6+1=13, conductance 1/13 versus isolating a degree-three site 3/3=1. Compare relative cuts.

**Reuse `spectral`**. “Try two links, then none, then normalise with one.” Second value 0.35425→0.76393→0. Normalised one-link value 0.11338. At two links conductance 2/14. Hide sign split when disconnected.

### 22. Follow a packet that chooses its next neighbour · `random-walks-markov`

A parcel follows one random outgoing road at each junction.

`matrices.js:86` Read the row as a distribution of possible locations. A single parcel occupies one place.

- Add `parcel-steps` after “Advance a row of probabilities”. ABCD from A. Step 1 B receives 1. Step 2 A,C receive 1/2 each. Split mass stays 1.
- Add `traffic-balance` after “Balance traffic on each edge”. Stationary weights (1,2,2,1)/6. On AB traffic 1/6×1=2/6×1/2. Opposite flows balance.
- Add `alternating-walk` after “Convergence needs freedom from a fixed rhythm”. On AB show probability at A over steps 0,1,2 as 1,0,1. Stationary 1/2 exists without convergence.

**Reuse `process`**. Walk on path, lazy off/on (off). Split mass uniformly, holding half if lazy. “Compare steps one and two then hold half.” Ordinary rows above. Lazy (0.5,0.5,0,0) then (0.375,0.5,0.125,0). No directed sinks.

## Centrality and ranking

### 23. Important for which job? · `centrality-ranking-introduction`

Who receives the most calls and who connects departments?

`centrality.js:10` Say what travels before choosing a score.

- Add `contact-count` after “A score answers a question”. On ABCD mark B,C with 2 calls each, endpoints 1. 1+2+2+1=6 ends. Top scores can tie.
- Add `incoming-calls` after “Say where things can travel”. Orient A→B←C and C→D. B has 2 incoming but 0 outgoing. Direction changes importance.

### 24. Compare hubs, nearby sites and brokers · `path-centralities`

`centrality.js:24` “Give a relay half the credit when one of two equally short routes uses it.” Exclude route endpoints.

- Keep `path-centralities` after “Count neighbours or distance”. Use hub fixture H linked p,q,r,s,C, plus pC,Cs,CB,rB,BS,ST. Degree H=5. C closeness 8/13. B route share 12.5. Three rules give three leaders.
- Add `split-credit` after “Count a share of shortest routes”. Cycle ABCD. B to D via A or C gives A 1/2. Three distances from A sum 1+1+2=4, closeness 3/4. A route share differs from a distance.

**Reuse `centrality`**. Hub, degree default. “Try closeness then betweenness. Rearrange the dots.” Count neighbours, divide eight by total hops, then sum shortest-path fractions over unordered other pairs. H 5→C 0.61538→B 12.5 as leaders. Same results in all layouts. No link weights.

### 25. Rank pages by where their links lead · `spectral-centralities`

A reader reaches a page with no links. Where can they go next?

`centrality.js:45` Explain uniform redistribution from a dead end before adding random restarts.

- Add `neighbour-score` after “Recursive scores use neighbours’ scores”. Two pages A→B, B dangling. Split initial 0.5 each to get (0.25,0.75), then 0.8 times this plus 0.1 each gives (0.3,0.7). One step changes both scores.
- Keep `spectral-centralities` after “A surfer sometimes starts over”. Web A→B,C B→C C→A D→C,E. E sends 1/5 to each under dangling rule. D gets no real inbound link. Dashed jumps are model transitions.

**Reuse `centrality`**. Web, PageRank. Iterate uniform start to tolerance 10⁻¹⁰, follow links with probability α else jump uniformly. “Set damping to zero then restore 0.85.” All 0.2 versus C 0.365397, E 0.056417. Mass sums to 1. No measured visits.

### 26. Measure how a graph is wired · `network-statistics`

How often do two friends of the same person also know each other?

`centrality.js:66` Say whether each person or each neighbour pair gets equal weight.

- Add `mesh-wedges` after “Count closed neighbour pairs”. Highlight four triangles. Mesh mean (2+4×2/3+2×1/3)/8=2/3. Closed triples 12/20=0.6. Different denominators matter.
- Add `lost-pairs` after “Report who can reach whom”. ABC path plus D alone. Reachable 3/6, mean (1+1+2)/3=4/3 hops. Missing paths do not have distance zero.

**Reuse `random-graph`**. Independent pairs. “Reduce expected mean degree from 2 to 0. Which statistic disappears?” Seed 12 starts at 43 links, clustering 0.1 and reachable share 0.534615. Then zero links, clustering 0 under degree-below-two convention, no reachable pairs, mean undefined.

## Random network models

### 27. What would chance produce? · `network-models-introduction`

Would a random set of friendships produce just as many triangles?

`random-networks.js:11` A null model is a comparison that keeps named features and redraws the rest.

- Add `fixed-edge-count` after “Pick what the baseline keeps”. Four sites with three edges. Star gives no triangles, triangle plus isolate gives 1. Same link total permits different structure.
- Add `link-expectation` after “Add up simple random choices”. Five sites have 5×4/2=10 possible pairs. Probability 0.2 gives 10×0.2=2 expected links. Actual count varies.

### 28. Watch a giant component appear · `erdos-renyi`

When do scattered telephone links form one large group?

`random-networks.js:23` Each unordered pair gets one independent chance. A large group need not include every phone.

- Replace `pair-lottery` after “Roll independently for each pair”. On 20 vertices show one highlighted row of 19 candidates plus a triangular pair grid. 20×19/2=190, p=1/19 gives 10 expected. Each pair appears once.
- Add `giant-share` after “A giant means a nonzero share”. Compare largest components 8/40=20% and 29/40=72.5% from seed 12 at c=1,2. The latter still excludes 11 vertices.
- Add `isolated-risk` after “Connectivity requires a higher probability”. At n=20 shade isolation probability (18/19)¹⁹≈0.358 per vertex. Expected isolates ≈7.16. Mean degree one cannot promise connectivity.

**Reuse `random-graph`**. Independent pairs. “Try expected degrees 1,2,4. Does one guarantee a single group?” Seed 12 gives 21,43,92 edges and largest shares 0.2,0.725,1. Draw dot apart from three-seed average. Threshold describes a large-graph limit.

### 29. Add shortcuts without removing every local group · `small-world`

Can a handful of express routes shorten journeys around a ring?

`random-networks.js:45` Count neighbours on both sides before moving any edge.

- Add `ring-lattice` after “Start with a regular ring”. 40 sites each linked two either side, 40×4/2=80 edges. Among four neighbours 3/6 pairs linked. Local clustering 0.5.
- Add `ring-shortcut` after “Watch two quantities change at different speeds”. Replace 0–2 by 0–20. Former 20/2=10 hops to opposite site now 1. Keep edge count fixed.

**Reuse `random-graph`**. Ring. “Raise rewiring to 0.1. Which proportion falls further in this draw?” Mean distance 5.3846→3.3821 (0.628), clustering 0.5→0.30083 (0.602). Here clustering falls slightly further. Ratios use reachable pairs and do not guarantee a typical ordering.

### 30. Grow hubs by favouring existing links · `preferential-attachment`

New members tend to meet people who already have many contacts.

`random-networks.js:66` Give a vertex one ticket per existing link end. Draw distinct targets.

- Add `growing-seed` after “Pair growth with a biased choice”. Four-clique with 6 links plus 16 arrivals adding 3 each gives 54, mean 108/20=5.4. Name this starting graph.
- Add `age-curves` after “Early vertices can grow faster”. Plot approximate 2√(t/start) to t=100 from 4 and 25. Endpoints 10 and 4. Age changes opportunity.

**Reuse `random-graph`**. Growth. “Change seed 12 to 13 and compare the farthest degree bar.” Star start 2+37×2=76 edges both, maximum 12→14. Show fraction at or above each degree beside Poisson with mean 3.8. A finite tail cannot establish a power law.

### 31. Test a pattern against a fair baseline · `model-fit-limits`

`random-networks.js:88` “Count how many observations the proposed tail actually describes.” Explain cutoff before fitting a slope.

- Add `null-triangles` after “Hold degrees fixed when testing beyond degrees”. Mark span 3–10 for 99 reference counts, observed 12. Upper-tail estimate (0+1)/(99+1)=0.01. Keep the plus one.
- Add `tail-sample` after “Fit the tail and test alternatives”. Strip of 600 sites, 8 above cutoff. 8/600=1.33%. A straight tail says little about the rest.

## Communities and higher-order structure

### 32. Look between single links and the whole network · `mesoscale-structure-introduction`

Are these colleagues one team or two teams that share a meeting?

`mesoscale.js:10` A group depends on the rule used to draw its boundary.

- Add `team-link` after “Find candidate groups”. Two triangles plus one crossing. 2×3+1=7 links. Six stay inside proposed groups.
- Add `joint-event` after “Retain timing and separate relations”. One three-person meeting projects to 3×2/2=3 pairs. The same triangle can describe three separate talks. Keep event identity.

### 33. Score a proposed division into groups · `communities-modularity`

`mesoscale.js:22` Compare the fraction of links inside a group with what its share of link ends predicts.

- Add `modularity-share` after “Compare within-group links with expected links”. Two four-cliques joined once. At γ=1, 2×(6/13−1/4)=11/26. More links stay inside than the baseline predicts.
- Add `resolution-change` after “Search for a partition”. Plot same split 12/13−γ/2 and single group 1−γ. At γ=2 split −1/13 beats −1. Compare at the same resolution.

**Reuse `community`**. “Raise between probability to 0.65 then resolution to 2. Does the grouping persist?” Default score 0.48454, agreement 1. At equal probabilities score 0.08148, agreement 0.55862. Then 22 groups versus 3. Search is heuristic.

### 34. Test who connects and which patterns repeat · `assortativity-motifs`

Do well-connected people tend to meet one another?

`mesoscale.js:43` Record the two degrees at each link, counting both directions consistently.

- Add `star-pairs` after “Compare degrees at each edge end”. Four-leaf star gives four (4,1) and four (1,4). Deviations ±1.5 always oppose. Correlation −1.
- Add `motif-reference` after “Count a pattern and rerun the count on a null”. Plot observed 17 triangles against reference 11±3. (17−11)/3=2. A standardised gap needs a comparison model.

**Reuse `community`**. “Change seed 6 to 7 without changing the probabilities.” Count each closed triple once per triangle and correlate endpoint degrees. Triangles 85→88, correlation 0.34478→−0.02391. This redraw does not fix degrees. Hide correlation at zero variance.

### 35. Keep times and relationship types · `temporal-multilayer`

A message can reach the station after the train leaves.

`mesoscale.js:64` Put all events on one clock and state whether waiting is allowed.

- Keep `temporal-multilayer` after “Use edges in time order”. Draw A→B at 8 and B→C at 5. 5−8=−3. The two-hop aggregate route cannot carry this message.
- Add `hub-switch` after “Specify when a layer switch is possible”. Bus arrives 12, train departs 18. Transfer 4 gives 12+4=16, spare 2 min. Transfer 7 misses by 1. A switch consumes time.

**New lab**. Transfer 0–10 min (4). Move ready marker to 12+t. “Try six then seven. Can you board?” 16 ready, 18 just allowed, 19 missed. Assume equality accepted, no delays.

## Processes on networks

### 36. Give each vertex a changing state · `dynamics-on-networks-introduction`

Two thermometers exchange readings. What changes if the wire stays put?

`dynamics.js:10` A state is the value now. The update rule says how to get the next value.

- Add `state-wire` after “Separate a state from a link”. Link 10 and 14 °C then mark both at (10+14)/2=12. One unchanged link, two changed values.
- Add `decay-clock` after “Translate a rate into a change”. Plot 4 exp(−2t) °C. At 0.5 s the gap is 4/e=1.472. One time constant leaves about 37%.

### 37. Average sensor readings over a graph · `diffusion-consensus`

`dynamics.js:22` “Add each neighbour’s temperature minus your own. Take a small part of the result.” Show one simultaneous round before the matrix.

- Add `opposite-flows` after “Flow from higher values to lower ones”. Pair 10,14 °C. At 1/s slopes +4,−4 °C/s sum to 0. Heat exchange preserves the mean in this equal-weight model.
- Add `mesh-relaxation` after “Read the long-run value and speed”. Plot unit slow mode exp(−0.290725t). At 1/0.290725=3.44 s read 0.368. Removing DE allows two distinct final means.

**Reuse `process`**. Consensus mesh. Start even index i at 10+i/2 and odd at 14 °C. Add 0.5 times summed neighbour differences divided by maximum degree. “Step once then compare the path.” Mesh A 10→10+5/6=10.833, mean 102/8=12.75 fixed, spread 4→3. Path A 10→11, mean 49/4=12.25. Discrete updates differ from continuous time.

### 38. Compare early-spread thresholds · `epidemic-spreading`

A rumour spreads through a group. Who can hear it again?

`dynamics.js:43` Explain the three labels susceptible, infectious and recovered before SIR. Use the same state key on graph and plot.

- Add `state-counts` after “Track who can be infected again”. On ABC path start A infectious, others susceptible. If A recovers and B becomes infectious, counts (2,1,0)→(1,1,1). Current 1 versus ever 2.
- Add `fresh-branches` after “SIR follows fresh contacts”. Draw one incoming and three unused links at a degree-four vertex. 16/4−1=3. A tree-like approximation counts fresh neighbours only.

**Reuse `process`**. SIR on mesh, A initially infectious. Chance p 0–1 (0.45), seed 1–30 (4). Susceptible with k infectious neighbours changes with 1−(1−p)^k, recovery 0.35, recovered stays recovered. “Compare zero and full chance after five steps and again at 24.” Default step one A,B,C infectious, ever 4 at 24. At zero ever 1, at full ever 8 by step 5. Discrete example, no prediction about real populations.

### 39. Trace when neighbours trigger a change · `threshold-cascades`

A family joins a messaging service only when enough friends have joined.

`dynamics.js:65` Use the share of neighbours already active at the previous tick. Equality counts.

- Add `adoption-path` after “Compare a fraction with a threshold”. ABCD seed A. B has 1/2=50%, D later 1/1=100%. At 50% activation travels one step per tick.
- Add `paired-seeds` after “Count the first adopters that can continue a spread”. On ABC with B threshold 100%, one endpoint gives 1/2, both give 2/2. Seeds can act together.

**Reuse `process`**. Cascade on path. Threshold 0–100% (50). Keep active vertices and add those meeting the share. “Try 75%. Where does the line stop?” At 50% counts 1,2,3,4. At 75% still 1 after three rounds. No reversal.

### 40. Read synchrony and choose where to apply inputs · `synchrony-controllability`

Can clocks keep the same rhythm without being set by the same switch?

`dynamics.js:86` Measure phase alignment separately from the ability to steer every state with inputs.

- Add `phase-average` after “Measure phase alignment”. Equal unit arrows at 0° and 180° give (1−1)/2=0. Aligned give (1+1)/2=1. Average arrows before measuring length.
- Add `steering-chain` after “Test steering in a numeric model”. On A→B→C with weights a,b and input at A, show reach columns with nonzeros 1,a,ab. Product a²b is nonzero when both links are. Rank three checks control.
- Keep `synchrony-controllability` after “Use matching to screen a pattern”. Split the chain into source and target copies. Two matched arrows leave 3−2=1 unmatched target A. Also check reachability.

**Reuse `process`**. Synchrony mesh. Coupling K 0–4 rad/s (1). Initial angles 1.55i radians. Add 0.1[0.6+0.06i+KΣsin(neighbour−own)] every tick. “Compare zero and four at step 24.” Length of mean phase arrow 0.01484 initially, 0.53280 at default step 24, 0.07893 at zero and 0.99904 at four. Fixed Euler step, no steering input.

## Robustness and learning on graphs

### 41. What survives a missing vertex or link? · `resilience-learning-introduction`

A relay fails. Can the remaining devices still share data?

`applications.js:10` State whether the denominator includes failed devices before reporting a surviving share.

- Add `broken-relay` after “Measure what remains”. Remove B from ABCD. Largest part CD gives 2/4 original or 2/3 survivors. Label the denominator.
- Add `lost-neighbour` after “A lost neighbour can change another vertex”. Path ABC, B needs two live neighbours. Remove A then B loses 1 of 2 and fails. One direct loss can trigger a second.

### 42. Compare network resilience under removal · `percolation-robustness`

`applications.js:23` Explain why following an edge favours higher-degree vertices before using the ratio of moments.

- Add `removal-mesh` after “Define what survives”. Remove D to leave groups 3,4. Largest 4/8=0.5 versus removing A leaving 7/8. Same removal count differs.
- Add `branching-limit` after “Get a random-failure crossover under assumptions”. Degree four gives 16/4−1=3 onward contacts. Mark 1−1/3≈0.667 removed where expected onward count reaches one. Large uncorrelated tree-like approximation only.

**Reuse `resilience`**. 48 sites, growth m=2 default, independent c=4 or ring k=4 rewiring 0.12. Seed 1–40 (5), removed 0–48 (10), random default or original degree descending with label ties. Delete sites and incident links, plot largest component/48. “Switch strategy at ten then remove all.” First random drawing 35/48, eight-order mean 37/48 versus ranked 18/48. All removed gives zero. No reranking or cascading losses.

### 43. Pass features along links · `graph-neural-networks`

How can a prediction use the readings next door?

`applications.js:43` Call each recorded value a feature. One layer combines information from one more hop.

- Keep `graph-neural-networks` after “Share the same update at each vertex”. Connect readings 2,6 with self-loops. Each output 2/2+6/2=4. One shared rule can erase a difference.
- Add `weighted-message` after “Normalise link contributions”. ABC features (2,0,4), degrees with loops 2,3,2. Middle gets (2+4)/√6=2.449 versus plain mean 2. Normalising both ends changes the answer.

**New lab**. End feature C 0–8 (4). Scale each message by 1/√(sender degree×receiver degree), sum and clamp below zero. “Set C to zero then eight. Does A change?” B 2.449→0.816→4.082. A stays 1. One fixed layer, no training.

### 44. Build a network study another person can check · `network-practice`

Does an import list prove a package ran yesterday?

`applications.js:64` Separate a recorded dependency, a possible route and evidence of execution.

- Add `package-proof` after “Start with a claim and a measurement rule”. app→parser→lexer. 1+1=2 hops give reachability. Mark runtime observation unknown. Missing data cannot prove zero calls.
- Replace `snapshot-check` after “Choose evidence you can rerun”. Draw original chain beside a snapshot missing parser→lexer. Edge count 2→1, packages reachable from app including itself 3→2. Reproduce the input before comparing results.
