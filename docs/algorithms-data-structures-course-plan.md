# Algorithms & Data Structures course plan

## Audience and scope

`algorithms-data-structures` is a standalone Software engineering course for STEM professionals who can write loops and functions, index arrays and use school algebra. Use international English, original synthetic fixtures, bytes for storage, seconds for elapsed time and dimensionless counts for work. The brief's defaults apply for audience, shared university core plus real applications, and no review pause. The task supplies no mandatory external texts. Recursion, logarithmic growth, induction-style reasoning, graph notation and conditional probability enter in the course. No external Fieldbook course is required. Geometric algorithms and engine architecture have separate ownership.

Plan 38 lessons across eight units, with 6 minutes per introduction or bridge and 16 minutes per practice lesson. Allow about 15 minutes for each unit review and 80 minutes to do the capstone project, for 668 minutes total (468 minutes of lessons plus 200 minutes of review and project work).

## Sources

Inspected on 7 December 2026. MIT's 6.006 lecture inventory and the Princeton authors' lecture inventory were read independently in full. Both returned public lecture lists. Princeton's Spring 2026 course calendar was also retrieved from its public archive and read through session 24. These are fixed releases or archives. Where a journal article is paywalled, the status column identifies the material used.

| Key | Citation and verification status |
| --- | --- |
| MIT | Erik Demaine, Jason Ku and Justin Solomon, MIT 6.006, *Introduction to Algorithms*, Spring 2020, [lecture notes](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/). Public inventory and notes. Core data structures, graph algorithms, dynamic programming and complexity. |
| Princeton | Robert Sedgewick and Kevin Wayne, *Algorithms*, 4th ed., Addison-Wesley, 2011, [author lecture inventory](https://algs4.cs.princeton.edu/lectures/) and [Java examples](https://algs4.cs.princeton.edu/code/). Public. Search, ordering, disjoint sets, red–black trees, graphs, strings and compression. |
| COS | Princeton University, COS 226, *Algorithms and Data Structures*, Spring 2026, [lecture calendar](https://www.cs.princeton.edu/courses/archive/spring26/cos226/lectures.php). Public calendar, used to cross-check the sequencing and later topic coverage. |
| Design | Erik Demaine, Srini Devadas and Nancy Lynch, MIT 6.046J, *Design and Analysis of Algorithms*, Spring 2015, [lecture notes](https://ocw.mit.edu/courses/6-046j-design-and-analysis-of-algorithms-spring-2015/pages/lecture-notes/). Public. Interval scheduling, selection, amortisation, randomisation, all-pairs paths, flows, complexity, approximations and cache effects. |
| Recurrences | Eric Lehman, F. Thomson Leighton and Albert R. Meyer, *Mathematics for Computer Science*, MIT 6.042J, Spring 2015, [textbook](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/mit6_042js15_textbook.pdf#page=896). Public text, Master Theorem section. |
| Paths | Peter E. Hart, Nils J. Nilsson and Bertram Raphael, *A Formal Basis for the Heuristic Determination of Minimum Cost Paths*, IEEE TSSC 4(2), 1968, pp. 100–107, [author copy](https://ai.stanford.edu/~nilsson/OnlinePubs-Nils/PublishedPapers/astar.pdf), and [1972 correction](https://cse.sc.edu/~mgv/csce580sp15/astarHNR1972.pdf). Public copies. Distinguish admissibility from consistency in graph search. |
| Prefix | Peter M. Fenwick, *A New Data Structure for Cumulative Frequency Tables*, Software: Practice and Experience 24(3), 1994, pp. 327–336, [DOI](https://doi.org/10.1002/spe.4380240306) and [public preprint, University of Auckland technical report 88, 28 May 1993](https://www.cs.auckland.ac.nz/~peter-f/FTPfiles/TechRep88.pdf). The publisher abstract confirms logarithmic operations and the public preprint explains the binary index decomposition. Direct access to the publisher returned HTTP 403 in the workspace. [Public source for segment-tree semantics and implementation](https://algs4.cs.princeton.edu/code/edu/princeton/cs/algs4/SegmentTree.java.html). |
| Bloom | Burton H. Bloom, *Space/Time Trade-offs in Hash Coding with Allowable Errors*, CACM 13(7), 1970, pp. 422–426, [public article copy](https://courses.cs.washington.edu/courses/csep521/21wi/readings/bloom_cacm.pdf). Membership, storage and false positives. |
| Sketch | Graham Cormode and S. Muthukrishnan, *An Improved Data Stream Summary: The Count-Min Sketch and its Applications*, Journal of Algorithms 55(1), 2005, pp. 58–75, [public article copy, Aarhus University](https://cs.au.dk/~gerth/madalgo/old-madalgo.au.dk/img/SumSchoo2007_Lecture%20slides/Bibliography/p14_Cormode_JAl_05.pdf). One-sided error and sketch dimensions. |
| Pages | Raghu Ramakrishnan and Johannes Gehrke, *Database Management Systems*, Minibase companion, [External Sorting](https://pages.cs.wisc.edu/~dbbook/openAccess/Minibase/joins/ext_sort.html). Public explanation of run formation and merge fan-in. Tim Roughgarden, Stanford CS369N, *Models of Data in Online Paging*, 2009, [lecture 2](https://theory.stanford.edu/~tim/f09/l2.pdf). Public, cache misses and online competition. |
| Parallel | Guy E. Blelloch, *Prefix Sums and Their Applications*, CMU-CS-90-190, 1990, [public report](https://www.cs.cmu.edu/afs/cs.cmu.edu/project/scandal/public/papers/CMU-CS-90-190.html). Scan and parallel costs. |

The integration review also inspected the [USACO Guide's two-pointer and sliding-window explanations](https://usaco.guide/silver/two-pointers), [Pat Morin's linear-probing deletion section](https://opendatastructures.org/ods-java/5_2_LinearHashTable_Linear_.html), [Carnegie Mellon's branch-and-bound tutorial §2](https://kitchingroup.cheme.cmu.edu/discopt/notebooks/tutorial_milp.html#branch-and-bound-overview) and [Sedgewick and Wayne's balanced-search-tree slides](https://algs4.cs.princeton.edu/lectures/keynote/33BalancedSearchTrees-2x2.pdf).

## Coverage map

| Topic | Reference | Destination |
| --- | --- | --- |
| Algorithms, programming model, abstraction and analysis | MIT 1; Princeton 0, 1.1–1.4; COS 1–4 | `contracts-and-invariants`, `counting-operations`, `growth-and-inputs`, `sequences-and-deques` |
| Sequence structures and amortisation | MIT 2; Princeton 1.3; Design 5 | `sequences-and-deques`, `amortised-capacity` |
| Union–find | Princeton 1.5; COS 1 | `heaps-tries-and-dsu` |
| Elementary sorts, binary search, merge, quicksort and priority queues | MIT 3, 8; Princeton 2.1–2.4; COS 5–8 | `half-open-ranges`, `search-and-elementary-sorts`, `recursion-and-recurrences`, `scalable-ordering`, `heaps-tries-and-dsu` |
| Arithmetic expression stack client, Shellsort and bottom-up merge variants | Princeton 1.3, 2.1 demos | Deferred. Extra clients and variants after core operations and sorting trade-offs. |
| Set/map implementations, chaining, probing, allocation and resize | MIT 2, 4; Princeton 3.1, 3.4–3.5; COS 9, 14 | `sequences-and-deques`, `hash-tables`, `amortised-capacity`, `practice-and-performance` |
| Integer and string sorts, tries | MIT 5; Princeton 5.1–5.2 | `scalable-ordering`, `heaps-tries-and-dsu`. Ternary search tries and specialised string quicksort deferred. |
| BST, AVL, 2–3 trees, red–black correspondence and B-trees | MIT 6–7; Princeton 3.2–3.3; COS 10 | `balanced-search-trees`. On-disk B-trees and exhaustive 2–3 insertion cases are deferred. |
| Geometric BST applications | Princeton inventory; COS 13 | Deferred to Geometric Algorithms. |
| Event-driven collision simulation | Princeton §2.4 lecture application | Deferred to Game & Simulation Engine Architecture. |
| Comparison sorting decision tree and three-way partitioning | Princeton §§2.2–2.3 lectures | `scalable-ordering` introduces the binary comparison tree, permutation lower bound and an equal-key partition. |
| Graph representations, connected components, traversals, cycles, topological order, SCCs | MIT 9–10; Princeton 4.1–4.2; COS 15–16 | `graph-representations`, `traversals-and-dependencies` |
| MST, greedy cut proof, Prim, Kruskal | Princeton 4.3; COS 17; Design 12 | `greedy-and-spanning-trees` |
| Weighted and acyclic paths, Bellman–Ford, Dijkstra, all pairs | MIT 11–14; Princeton 4.4; COS 18; Design 11; Paths | `shortest-paths` includes Floyd–Warshall and A*. Johnson reweighting deferred. |
| Flow and min-cut | Princeton 6.4; COS 20; Design 13–14 | `flows-and-cuts`. Full matching variants deferred. |
| Dynamic programming, state, sequences, DAGs and capacity | MIT 15–18; COS 19; Design 10 | `states-and-subproblems`, `dynamic-programming`. Representative examples are Fibonacci as a bridge, weighted intervals and 0/1 knapsack. Bowling, edit/LCS/LIS variants, witness variants, rod cutting and coin variants are follow-on practice. |
| Complexity and review | MIT 19–20; COS 23–24; Design 16–18 | `complexity-and-reductions`, `approximation-and-online`, `scenario-design-review` and eight cumulative assessments. Fixed-parameter algorithms deferred. |
| Randomisation, recurrences, selection and divide/conquer | Design 2, 5–8; COS 22; Recurrences; Princeton 2.1, 2.3 | `recursion-and-recurrences`, `scalable-ordering`, `amortised-capacity`. Skip lists, universal/perfect hashing constructions, randomised matrix multiplication and median-of-medians proof deferred. |
| Substring matching and compression | Princeton 5.3–5.5 | `matching-and-coding` (Knuth–Morris–Pratt, Rabin–Karp, Huffman). Boyer–Moore, regular-expression automata and Lempel–Ziv–Welch deferred. |
| Linear programming and multiplicative weights | Princeton lecture inventory; COS 21; Design 15 | Deferred to specialist optimisation. |
| Fenwick, segment, windows and backtracking | Prefix; Design 10; original fixtures | `prefix-and-intervals`, `range-indexes`, `two-pointers-and-windows`, `backtracking-and-bounds` |
| Membership, streaming summaries, external sorting, cache and online/offline | Bloom; Sketch; Pages; Design 17, 23–24 | `stream-summaries`, `memory-and-external-data`, `approximation-and-online` |
| Parallel costs and engineering validation | Parallel and original engineering exercises | `practice-and-performance`, `scenario-design-review` |

Administrative sessions and exams in the primary curricula have no independent topic. Their review role maps to the unit checks.

## Preparation by stage

| Skill | First use | Preparation |
| --- | --- | --- |
| Functions, loops, array indexing, algebra | `algorithms-in-practice` | Entry skills. Trace small indices and use powers of two in place. |
| Reason about a changing state and prove termination | `contracts-and-invariants` | `algorithms-in-practice` gives the contract vocabulary; the labelling of completed and remaining work is taught in the lesson. |
| Read logarithms, bound a sum and separate the cost model from the input model | `growth-and-inputs` | `counting-operations` bridge. |
| Compare reallocation cost over an operation sequence | `amortised-capacity` | Count primitive writes in `counting-operations`; distinguish logical size from capacity in `sequences-and-deques`. |
| Interpret left-inclusive/right-exclusive indices | `search-and-elementary-sorts` | `half-open-ranges` bridge. |
| Read recursive calls, depth and levels | `scalable-ordering` | `recursion-and-recurrences` bridge. |
| Use prefix differences and disjoint interval summaries | `range-indexes` | `prefix-and-intervals` bridge. |
| Read arcs, edge weights and neighbour lists | `traversals-and-dependencies` | `graph-representations` introduces representation before traversal and path costs. |
| Define state, dependencies and base cases | `dynamic-programming` | `states-and-subproblems` bridge. |
| Interpret independent hashing, one-sided error and confidence | `stream-summaries` | `data-at-scale` builds intuition, `hash-tables` and `scalable-ordering` cover hashing and random choices. The lesson defines the probability assumptions before using bounds. |
| Verify a certificate and map a decision instance | `complexity-and-reductions` | `choosing-under-limits` introduces yes/no versions and witnesses. |

## Outline

I marks an explanation-only unit opening, B a point-of-use bridge, F a static figure and L a lab. IDs in the preparation column are earlier in this table. Foundations covers representation and exact reasoning, Applied builds index and graph methods, and Advanced turns model guarantees into engineering decisions.

| Group and unit | Lesson ID and title | Teaching sequence and observable outcome | Preparation | Media |
| --- | --- | --- | --- | --- |
| Foundations · Contracts and cost | `algorithms-in-practice` · What should the program guarantee? (I) | Follow a duplicate-record example from contract to evidence | Entry | — |
| | `contracts-and-invariants` · Prove a loop correct | Write pre/postconditions, maintain an invariant, show termination | `algorithms-in-practice` | — |
| | `counting-operations` · Count what changes as input grows (B) | Separate operations, sizes, sums and repeated halving | `contracts-and-invariants` | F growth |
| | `growth-and-inputs` · Separate input cases from growth bounds | Compute tight bounds and qualify the input distribution | `counting-operations` | L growth |
| Foundations · Sequences and keys | `choosing-a-container` · What will you ask the collection to do? (I) | Predict which operations dominate frontend and queue examples | `growth-and-inputs` | — |
| | `sequences-and-deques` · Arrays, lists, stacks and queues | Select layouts and trace circular-buffer offsets | `choosing-a-container` | — |
| | `hash-tables` · Sets, maps and hash collisions | Trace chaining and linear probing, including deletion and load | `sequences-and-deques` | L collisions |
| | `amortised-capacity` · Account for resizing | Bound copies over a sequence and identify latency spikes | `hash-tables`, `counting-operations` | L growth |
| Foundations · Search and order | `ordering-records` · What must stay in order? (I) | Explain key versus original order for equal records | `growth-and-inputs` | — |
| | `half-open-ranges` · Mark the remaining range (B) | Represent empty, whole and adjacent ranges | `ordering-records` | F range |
| | `search-and-elementary-sorts` · Find boundaries and move records | Implement lower bound and trace insertion and selection sorts | `ordering-records`, `half-open-ranges` | L order |
| | `recursion-and-recurrences` · Follow calls down and results back (B) | Read recursion trees, recognise the Master Theorem's hypotheses | `search-and-elementary-sorts`, `counting-operations` | Revisit L growth |
| | `scalable-ordering` · Merge, partition or count | Trace merge sort and reason about partitioning, selection, counting and radix with stated costs | `recursion-and-recurrences` | L order |
| Applied · Indexes and groups | `from-keys-to-queries` · Which question should the index answer? (I) | Distinguish next key, prefix, next item, membership and range | `scalable-ordering`, `hash-tables` | — |
| | `balanced-search-trees` · Keep ordered search shallow | Trace BST insert/delete, AVL rotations and red–black repairs | `from-keys-to-queries` | F rotation, L trees |
| | `heaps-tries-and-dsu` · Priority, prefix and connectivity | Trace sift and heapsort extraction, trie traversal, union by size and path compression | `balanced-search-trees` | — |
| | `prefix-and-intervals` · Build a total from pieces (B) | Use prefix differences and disjoint blocks safely | `heaps-tries-and-dsu`, `half-open-ranges` | F blocks |
| | `range-indexes` · Update totals without rescanning | Trace Fenwick and segment tree updates and range queries | `prefix-and-intervals` | — |
| Applied · Graph search and flows | `connections-and-routes` · What can you infer from connections? (I) | Describe reachability, route cost and capacity in one example | `heaps-tries-and-dsu` | — |
| | `graph-representations` · Store links as lists or a matrix (B) | Compare directed, undirected, list, matrix and packed representations | `connections-and-routes` | F graph |
| | `traversals-and-dependencies` · Explore neighbours and dependencies | Trace BFS and DFS, distinguish components, cycles and SCCs | `connections-and-routes`, `graph-representations`, `sequences-and-deques` | L routes |
| | `shortest-paths` · Find a cheapest route | Relax edges and choose a method based on weights and query scope | `traversals-and-dependencies`, `heaps-tries-and-dsu` | L routes |
| | `flows-and-cuts` · Route shared capacity | Augment a residual path and certify maximality with a cut | `shortest-paths` | F flow |
| Applied · Design strategies | `choosing-a-strategy` · Decide what you can forget (I) | Explain when to commit, cache a subanswer or keep alternatives | `flows-and-cuts` | — |
| | `two-pointers-and-windows` · Move boundaries instead of starting over | Prove safe discards and identify when negatives break shrinking | `choosing-a-strategy`, `half-open-ranges` | — |
| | `greedy-and-spanning-trees` · Justify a local choice | Give an exchange proof and use safe cut edges | `two-pointers-and-windows`, `heaps-tries-and-dsu`, `graph-representations` | — |
| | `states-and-subproblems` · Name the question each entry answers (B) | Define state and evaluation order | `greedy-and-spanning-trees`, `recursion-and-recurrences` | — |
| | `dynamic-programming` · Reuse results and recover choices | Build, fill and backtrack a capacity table; compare interval scheduling | `states-and-subproblems` | L decisions |
| | `backtracking-and-bounds` · Reject whole families of choices | Separate infeasible branches from dominated branches | `dynamic-programming` | — |
| Advanced · Large data and practical costs | `data-at-scale` · What changes when input keeps arriving? (I) | Separate online state, memory traffic and parallel work | `backtracking-and-bounds`, `hash-tables` | — |
| | `matching-and-coding` · Match patterns and shorten encodings | Trace fallback, verified rolling hashes and prefix codes | `data-at-scale`, `heaps-tries-and-dsu` | — |
| | `stream-summaries` · Keep a bounded summary | Size a Bloom filter or Count–Min sketch and state its error model | `matching-and-coding`, `hash-tables` | — |
| | `memory-and-external-data` · Count transfers as well as operations | Estimate run passes, locality and allocation budgets | `stream-summaries`, `scalable-ordering` | L memory |
| | `practice-and-performance` · Test correctness and measure work | Apply oracle, adversarial, cache and work/span reasoning | `memory-and-external-data`, `contracts-and-invariants` | L memory |
| Advanced · Limits and decisions | `choosing-under-limits` · What evidence supports a compromise? (I) | Frame a decision question and its evidence before promising exactness | `practice-and-performance` | — |
| | `complexity-and-reductions` · Verify a solution and compare problem difficulty | Distinguish classes, certificate verification and reduction direction | `choosing-under-limits`, `dynamic-programming` | — |
| | `approximation-and-online` · Bound lost quality or limited information | Check a factor-two cover and compare online cache choices with clairvoyance | `complexity-and-reductions`, `greedy-and-spanning-trees`, `practice-and-performance` | — |
| | `scenario-design-review` · Design a replayable scheduling pipeline | Integrate validation, indexing, ordering, scheduling and resource evidence | `approximation-and-online`, `range-indexes`, `flows-and-cuts` | — |

Unit reviews check, in order, proof and bounds; queue wrap and collision deletion; boundaries, stability and recurrence; tree rotation and range indexes; active DFS, A* reopening and residual cancellation; window assumptions, tied optima and safe pruning; filter error, page transfers and span; and reduction direction, online costs and scheduling contracts. The graph review uses unit capacities S→A, S→B, A→B, A→T and B→T and requires the reverse residual edge B→A after an initial S→A→B→T augmentation. The final review guides learners into `simulation-pipeline-capstone`, which combines frontend filtering, simulation-event order, routing dependencies, constrained scheduling and a measured memory decision.

Formative scored checks in `contracts-and-invariants`, `search-and-elementary-sorts`, `shortest-paths` and `practice-and-performance` test the scan invariant, first-equal index, the nonnegative-edge condition and the meaning of a modelled count.

## Labs and test register

| Lab | Controls and observable result | Lessons | Assumptions and edge evidence |
| --- | --- | --- | --- |
| `growth` · Trace work growth | **Cost model**, **Input size**; compare work and the most recent resize, or view the recursion-depth table with calls, base cases and combining work | `growth-and-inputs`, `amortised-capacity`, `recursion-and-recurrences` | Counts only. Verify empty growth, powers of two and direct sums of copies. |
| `collisions` · Follow a collision | **Collision strategy**, **Table capacity**, **Key pattern**, **Step**; inspect visited slots and lookup outcome | `hash-tables` | Fixed illustrative integer hash. Verify wraparound, full table, equality after collisions and lookup beyond deletion. |
| `order` · Trace search and sort | **Algorithm**, **Input order**, **Search target**, **Step**; compare active intervals, records and comparisons | `search-and-elementary-sorts`, `scalable-ordering` | Seed-free fixtures with duplicate tags. Check stable insertion/merge, selection instability, first-equal boundary, empty and missed searches. |
| `trees` · Watch a tree rebalance | **Tree strategy**, **Insertion order**, **Delete key**, **Step**; inspect placements, heights, AVL insertion repairs and deletion repairs | `balanced-search-trees` | Unique integer keys, insertion and one optional deletion. Insert 30, 20, 40, 10, 25 then delete 40 to provoke a right rotation. Verify sorted growth, successor replacement and single/double AVL repairs. |
| `routes` · Explore a directed graph | **Algorithm**, **Graph fixture**, **Target vertex**, **Step**; observe frontier, route and distances | `traversals-and-dependencies`, `shortest-paths` | Deterministic neighbour order. Check cycles, disconnected vertices, weighted versus hop-count results and a consistent heuristic. On A→B=3, A→C=1, C→B=1, B→G=2 with h(C)=3, A* finds cost 4 with reopening and cost 5 with permanent closure. |
| `decisions` · Build a capacity table | **Capacity**, **Evaluation**, **Item fixture**, **Step**; inspect filled states, solution value and witness | `dynamic-programming` | Positive integral costs, 0/1 choices. Check empty, zero capacity, equal optima, memo/table agreement and brute-force optimum. At capacity 6, items (5,9), (4,8), (2,3), (1,2) have two optima of 11. Tie handling skips the latest considered item and returns the second and third. |
| `memory` · Inspect memory traffic | **Record count**, **Layout**, **Cache lines**, **Access pattern**; compare transfers, allocation counts and bytes | `memory-and-external-data`, `practice-and-performance` | Synthetic fully associative 64-byte lines with least-recently-used eviction. Compare adjacent and strided scans, zero records and cache-fit cases. |

Each lab exposes the current state in text and through a figure or chart. Originals use theme tokens and lazy modules. TypeScript lower bound is compiled and tested from the exact lesson listing. Java priority-queue dispatch runs from source with an explicit sequence tie-break. Merge, insertion and selection are interactive; partitioning, counting, radix and heapsort have worked or procedural explanations. Static figures show the growth graph, a half-open interval, a rotation, an interval decomposition, graph representation and flow residual reversal. Check Java and TypeScript examples with small deterministic fixtures, including boundary and overflow contracts. Test lesson order, forward route compatibility, scoring link targets, lab registrations and source citation coverage. Desktop and 320 px browser work with registry integration belongs to the integration lead.

## Symbol and misconception register

Use `n` for record count, `V` and `E` for vertex and edge counts or named sets as labelled, `T(n)` for modelled operation count, `h` for tree height or explicitly `h(v)` for an A* heuristic, `C` for integral capacity, and half-open `[l,r)` for ranges. Weighted examples use a common additive cost unit per graph. Distinguish an upper bound from a worst-case input, amortised cost from expected cost, stability from in-place storage, and an array index from a returned key. Check that “visited” is algorithm-specific, negative edges invalidate Dijkstra's finalisation rule, residual reverse arcs cancel flow, greedy correctness needs a property of the instance class, memoisation does not repair a wrong state, and reductions must go from the known hard problem to the candidate. Distinguish results on one benchmark from a guaranteed bound, and a probable positive from an exact hit.

## Future candidates

Specialised sorting and string indexes, exact median-of-medians proof, Johnson all-pairs paths, full red–black deletion cases, lazy segment-tree implementation, van Emde Boas trees, stronger flow/matching methods, skip lists, universal/perfect hashing proofs, LP, multiplicative weights, fixed-parameter and distributed algorithms, detailed cache-oblivious proofs, and additional dynamic programming families are follow-on topics. Geometry is handled in the separate course. Engine design and infrastructure are outside this course's algorithm contracts.

## Excluded topics

No safety-specific exclusions. Course boundaries and teaching-depth deferrals are listed above.
