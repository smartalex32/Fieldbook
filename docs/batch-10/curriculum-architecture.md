# Batch 10 curriculum architecture

Research baseline 7 December 2026 · Branch `t3/research-batch-10-curriculum` · Base `1a6075b` (49 courses)

This research artifact gives Batch 10 course workers the scope boundaries, independent curricular anchors, checked high-risk claims, progression, point-of-use preparation, illustration and assessment design for five new courses. It does not author lessons. Each worker still writes `docs/<course-id>-course-plan.md` with the [course agent brief](../course-agent-brief.md) template, inspects the sources and owns the final lesson IDs.

| Course | Course ID (permanent once published) | Roadmap status at baseline | Suggested size |
| --- | --- | --- | --- |
| Algorithms & Data Structures | `algorithms-data-structures` | Not in roadmap | 3 groups, 8 units, 40 lessons (merge to about 35 if needed) |
| Communications Engineering | `communications-engineering` | Not in roadmap | 3 groups, 8 units, 36 lessons |
| Computational Geometry | `computational-geometry` | Not in roadmap | 3 groups, 6 units, 25 lessons |
| Environmental Modeling | `environmental-modeling` | Reserved, backlog ([roadmap](../course-roadmap.md) row "Calculus, statistics and programming") | 3 groups, 8 units, 33 lessons |
| Game & Simulation Engine Architecture | `game-simulation-engine-architecture` | **Conflict.** The roadmap reserves `game-engineering` ("Game loops, simulation, rendering and performance") in backlog. | 3 groups, 7 units, 30 lessons |

**Integration decision needed.** The integration lead specified `game-simulation-engine-architecture`. `game-engineering` is unpublished, so no bookmark depends on it. The lead should replace the roadmap row instead of keeping both IDs, and record that rendering stays with Computer Graphics (`gfx`). Course workers must not edit the roadmap.

Lesson counts follow the brief's rule that prerequisite chains set the size. Each count is the number of lessons in the proposed outline, including one explanation-only introduction per unit, and excludes unit reviews and capstones. Batch 9 averaged 31 lessons per course with the same structure.

## 1. How to read source status

The statuses match the [Batch 9 research brief](../batch-09/research.md#1-how-to-read-the-inspection-status), so workers can compare evidence across batches.

| Status | Meaning | What the worker must do |
| --- | --- | --- |
| **Confirmed 2026-12-07** | I found the publisher's, agency's or standards body's own page by web search on this date. Edition, date and scope matched, and a second source agreed. I did not read the full text. | Open the cited section before quoting a number or requirement. |
| **Reported 2026-12-07** | Only secondary sources gave the fact, or official sources disagreed. | Confirm at the primary source or leave the fact out of lesson text. |
| **Recalled, not inspected** | A long-standing text, paper or standard known from prior knowledge. I did not re-inspect it. | Open it, record the access date and check section numbers. Section numbers here are guides, not verified citations. |
| **Computed 2026-12-07** | I recalculated the value with a short script from the stated formula and inputs. | Reproduce it in the lab's Node test. A computed value checks arithmetic, not the formula's applicability. |

Gemini was separately assigned to verify the Communications and Geometry sources. This document covers both courses in full so that their workers can proceed if that verification does not arrive. §13 lists the checks to reconcile.

## 2. Scope ownership

Each concept has one owner. Other courses may use an owned concept with a short in-lesson reminder and a link, but they do not re-teach it.

| Course | Owns | Uses but does not own | Hands off to |
| --- | --- | --- | --- |
| Algorithms & Data Structures | Asymptotic analysis, recurrences, amortised and expected cost; arrays, lists, stacks, queues, hash tables, heaps, search trees, union–find, tries; sorting and selection; graph representations, traversal, shortest paths, spanning trees, maximum flow as an algorithm; divide and conquer, greedy, dynamic programming, backtracking; NP-completeness and reductions at awareness depth; randomised algorithms; cache-aware cost at concept depth | Proof by induction (taught as a bridge), probability expectation (Probability & Statistics), floating point (Numerical Methods) | Linear-programming and integer models to Optimization. Cache and profiler evidence to Software Performance. Parallel algorithms to Concurrency and HPC. Spatial structures to Geometry. Cryptographic hardness to Applied Cryptography. |
| Communications Engineering | Physical-layer signal chain: baseband and passband signals, pulse shaping, intersymbol interference, matched filtering and detection in AWGN, digital modulation (ASK, PSK, QAM, FSK), synchronisation concepts, equalisation, multipath fading, OFDM, spread spectrum at concept depth, multiple antennas at concept depth; information theory: entropy, source coding, mutual information, channel capacity; channel coding: block, convolutional, LDPC and polar at concept depth; link-level error-rate evaluation | Fourier analysis and sampling (DSP), complex numbers and phasors (Applied Engineering Mathematics), random variables (Probability & Statistics), link budgets and receiver noise (RF & EM), finite fields (Applied Cryptography) | Antennas, propagation physics and RF hardware stay with RF & EM. Packet, MAC and transport protocols stay with Computer Networking. Radar waveforms stay with Radar. Filter design stays with DSP. |
| Computational Geometry | Geometric primitives and predicates, orientation and incircle tests, floating-point robustness and exact or filtered predicates, degeneracy handling; convex hulls; segment intersection and sweep; polygon triangulation and partition; point location; Voronoi diagrams and Delaunay triangulations; orthogonal range search and kd-trees; spatial partitioning (grids, quadtrees, BVH construction as geometry); proximity and nearest-neighbour; Minkowski sums and configuration-space obstacles; collision-query geometry (separating axis, closest points, GJK concept) | Asymptotics, balanced trees and priority queues (Algorithms), floating point (Numerical Methods), vectors (Applied Engineering Mathematics), homogeneous transforms (Coordinate Systems) | Map projections, CRS and OGC formats stay with GIS. Rendering-oriented BVH traversal stays with Computer Graphics. Motion planning stays with Robotics. Mesh generation for PDE solvers is deferred. Engine use of broad and narrow phases goes to the Engine course. |
| Environmental Modeling | Quantitative physical and ecological modelling of environmental systems: control-volume mass and water balances, reactor and box models, first-order kinetics, advection–dispersion–reaction transport, river oxygen and nutrient models, rainfall–runoff and reservoir routing, groundwater flow with Darcy's law, population and community dynamics, matrix population models, habitat and conservation scenario models; environmental model calibration, identifiability, sensitivity, uncertainty and evaluation metrics; model-based decision support | Derivatives and balances (Applied Engineering Mathematics), fluids and continuity (Physics), ODE and PDE solvers (Numerical Methods), regression (Probability & Statistics), verification and validation vocabulary (VV&A, M&S), rasters and CRS (GIS) | Generic simulation credibility to M&S and VV&A. Solver theory to Numerical Methods. Climate and Earth-system models are deferred. Hydropower engineering stays with Renewable Energy. |
| Game & Simulation Engine Architecture | Runtime subsystem architecture: engine layering, main loop and frame phases, fixed-step simulation with interpolation, input sampling, deterministic real-time execution (seeded randomness, ordered iteration, fixed-point or controlled floating point, replay and lockstep), entity and component data models, scheduling of systems and job graphs, memory allocators and data-oriented layout, resource and asset pipelines, scene and world management, event and messaging systems, integrating physics, animation, audio and AI subsystems, frame budgets, profiling hooks, tooling and hot reload, save and replay | Rendering pipeline (Computer Graphics), threads and atomics (Concurrency), real-time scheduling vocabulary (Embedded), dead reckoning and lag (Distributed Simulation), complexity (Algorithms), collision geometry (Geometry), integrators (Numerical Methods) | Rendering algorithms to Graphics. Network protocol detail to Networking. Distributed time management to Distributed Simulation. Hard real-time schedulability proofs to Embedded. Game design is excluded. |

### Overlaps with published lessons

These published lessons touch Batch 10 ownership. Workers must link them instead of contradicting them, and keep depth distinct. Every ID below was validated against the registered catalog at the baseline commit (§14).

| Published lesson | Overlap | Resolution |
| --- | --- | --- |
| `hpc/hpc-complexity-dense-structures` | Big-O for dense numerical kernels | Algorithms owns general asymptotics. HPC keeps its kernel-specific cost model. Algorithms may cite it in further study only. |
| `software-performance-engineering/complexity-and-locality` | Complexity versus locality | Algorithms teaches the asymptotic model and its limits. Performance owns measured evidence. Algorithms' cache-aware lesson links forward to it as further study. |
| `optimization-operations-research/dynamic-programming`, `network-flow`, `branch-and-bound` | DP, flows and search | Algorithms owns these as algorithm design techniques with correctness and complexity. Optimization owns decision formulation and solver use. Use consistent notation for flow conservation. |
| `robotics-autonomous-systems/graph-search`, `configuration-space` | A*, configuration space | Algorithms owns Dijkstra and heuristic search correctness. Geometry owns Minkowski-sum obstacles. Robotics remains the planning application. |
| `gis/gis-spatial-indexing-queries`, `gis/gis-vector-raster-topology` | R-trees, topology | Geometry owns the algorithms and robustness. GIS owns formats, CRS and database indexing practice. |
| `gfx/gfx-scene-graphs-bvh` | BVH | Geometry owns construction and query geometry. Graphics owns ray traversal. Engine owns how the world structure is updated per frame. |
| `distributed-simulation/latency-and-dead-reckoning`, `simulation-clocks`, `step-and-event-execution` | Time stepping, extrapolation | Engine owns a single-process frame and tick model and lockstep determinism. Distributed Simulation owns multi-federate time management. |
| `emb/emb-scheduling-rm-edf`, `emb/emb-wcet-schedulability` | Real-time deadlines | Engine uses soft real-time frame budgets and links Embedded for hard real-time analysis. Do not call a game loop "hard real time". |
| `concurrency-parallel-programming/conc-testing-sanitizers-determinism` | Determinism | Concurrency owns nondeterministic interleavings. Engine owns simulation determinism across runs and machines. |
| `rf-electromagnetic-engineering/link-budgets`, `receivers-and-noise` | Link budget, noise figure | RF owns the power budget. Communications converts the received SNR into error rate, capacity and margin. |
| `digital-signal-processing/sampling-and-aliasing`, `dft-and-fft` | Sampling, spectra | DSP owns these. Communications reuses them in signal-space and OFDM lessons. |
| `physics-for-engineers/continuity-and-bernoulli`, `balance-and-closure` | Conservation, balance closure | Physics owns physical conservation laws. Environmental Modeling applies them to environmental control volumes with reactions and data. |
| `modeling-simulation/verification-and-validation`, `verification-validation-accreditation/calibration-and-holdout` | Calibration and validation | Environmental Modeling owns environmental performance metrics and equifinality. Use VV&A vocabulary. |
| `numerical-methods/stiffness-and-stability`, `euler-and-runge-kutta` | Integrators | Numerical owns stability theory. Environment and Engine apply step-size limits to their models. |

## 3. Optional prerequisite link graph

Links are optional point-of-use preparation, as in every earlier batch. Course overviews may link only in these directions among the Batch 10 courses.

```text
algorithms-data-structures ──► computational-geometry ──► game-simulation-engine-architecture
            └──────────────────────────────────────────────►┘ (direct link allowed, same direction)

communications-engineering      (no Batch 10 links in or out)
environmental-modeling          (no Batch 10 links in or out)
```

- Geometry may link Algorithms lessons as refreshers. Engine may link Algorithms and Geometry lessons. No reverse links, no `related` entries pointing backward up this chain, and no forward "further study" links from Algorithms to Engine that a validator could read as a cycle. Use plain prose mentions for forward pointers.
- Communications and Environmental Modeling link only to already published courses. They do not mention the other Batch 10 courses as prerequisites.
- The Batch 9 report recorded no cycles. Workers must add the Batch 10 edges to the existing prerequisite-cycle test (`test/batch-9-integration.test.js` pattern) and confirm acyclicity in the integrated catalog.

## 4. Shared conventions and terminology

| Term | Agreed usage | Owner |
| --- | --- | --- |
| Big-O, Θ, Ω | Bounds on growth as input size *n* grows, stated for a named cost model (comparisons, word operations, memory transfers). Θ is a tight bound. Do not use O as a synonym for "average". State worst-case, expected or amortised every time. | Algorithms |
| Expected versus average | *Expected* cost is over the algorithm's own random choices. *Average-case* cost is over an assumed input distribution. Hash-table O(1) claims are expected under a stated hashing assumption. | Algorithms |
| Stable | Name the sense every time: *stable sort* (equal keys keep order), *numerically stable* computation, *stable equilibrium* in a population model, *closed-loop or integrator stability*. | All five |
| Robust | Geometry: an implementation whose combinatorial output is correct or consistent despite rounding. Communications: performance that degrades gracefully with channel mismatch. Environment: a decision that holds across plausible parameter sets. Say which. | Geometry, Communications, Environment |
| Deterministic | The same inputs and initial state produce bit-identical state sequences. Name its scope: same build and machine, same platform family, or cross-platform. Distinguish it from *reproducible* (results agree within a stated tolerance). | Engine |
| Real time | *Soft real-time* for interactive frame budgets. *Hard real-time* only for deadline-critical systems (Embedded). *Real-time* never means "fast". | Engine, with Embedded |
| Frame, tick, step | *Frame*: one presented image. *Tick* or *simulation step*: one fixed advance of simulation time Δ*t*. *Step* in numerical methods: one integrator advance. The Engine course must not use "frame" for a fixed simulation step. | Engine |
| Model | Say *physical*, *ecological*, *statistical*, *channel* or *cost* model. | All five |
| Calibration | Environment: parameter estimation against observations. Communications: hardware or channel-estimate calibration is out of scope. Engine: do not use the word for tuning. | Environment |
| SNR, *E*<sub>b</sub>/*N*<sub>0</sub>, *E*<sub>s</sub>/*N*<sub>0</sub> | Always state which, and convert with *E*<sub>s</sub> = *E*<sub>b</sub> log₂ *M* for uncoded *M*-ary symbols. State whether SNR is per sample, per symbol or in a noise bandwidth. | Communications |
| Decibels | State the reference (dBm, dBW, dBi) and whether the ratio is a power ratio (10 log) or field ratio (20 log). Same rule as Batch 9 Physics. | Communications |
| Units | SI throughout. Environment uses mg/L for concentration (equal to g/m³), m³/s for discharge, d⁻¹ for rate constants with the time unit stated. Engine uses seconds for Δ*t* and milliseconds for budgets. | All five |

**Symbol collisions to manage inside each course plan.** *k* (rate constant, coverage factor, kernel index, number of nearest neighbours), *λ* (wavelength, eigenvalue, Poisson rate, decay rate), *h* (convex hull size in Geometry, heat transfer coefficient in Physics), *n* (input size, refractive index), *T* (symbol period, temperature, tree), *Q* (Q-function, discharge, heat). Each course plan's symbol list must pick one meaning per symbol per course.

## 5. Shared case material

Batch 3 introduced a [synthetic municipal environmental monitoring station](../course-roadmap.md#batch-3-prerequisite-and-terminology-agreements), and Batch 9 extended it into a river-basin network. Batch 10 keeps that provenance *conceptual only*. No exercise needs another course's numbers.

| Course | Case | Standalone requirement |
| --- | --- | --- |
| Environmental Modeling | **Synthetic Alder Creek catchment.** A 42 km² headwater catchment above a small reservoir, one treated-wastewater outfall, a rain gauge and stream gauge descended from the Batch 9 station network, and a fictional native amphibian population in riparian wetlands. Decisions: nutrient load limits, reservoir release rules, and wetland restoration priorities. | Every fixture is in the course folder. Label all data "synthetic". No real catchment, agency, species listing status or regulatory threshold appears. Name the species generically (for example "a pond-breeding frog") and never claim a real conservation status. |
| Game & Simulation Engine Architecture | **Synthetic research colony simulation.** A tile-based off-world research colony with workers, jobs, resource stockpiles, power and life-support systems, pathfinding agents and a weather event. It is a simulation, not a game design exercise. It may say that its environmental sensors were "modelled on a river monitoring station" with no shared data. | Self-contained seeded scenario files, replay logs and frame traces. No reference to any commercial game, character or art. Mechanics are generic (agents, jobs, stockpiles). |
| Algorithms & Data Structures | Small, purpose-built fixtures: an event schedule (heap), a road graph for a fictional town (shortest paths), a dictionary of station identifiers (hashing, tries). | No dependency on the colony case even though the Engine course later uses similar graphs. |
| Computational Geometry | A synthetic floor plan and sensor field: point sets, polygon obstacles, a gallery to guard, and the classic robustness fixtures in §9.6. | Independent fixtures. Engine may reuse ideas, not files. |
| Communications Engineering | A synthetic telemetry uplink from a remote sensor to a base station, with a stated bandwidth, noise level and fading scenario. | Independent. No mention of other Batch 10 courses. Do not use real operator, spectrum-licence or carrier data. |

## 6. Version-sensitive facts register

Only rows marked **Confirmed** or **Computed** may appear in lesson text, and the worker must recheck them on the day of authoring. Prefer stable concepts in permanent lessons, and put release facts in a dated note or the Sources view.

| Fact | Status | Evidence | Course and guidance |
| --- | --- | --- | --- |
| CLRS *Introduction to Algorithms*, 4th ed., MIT Press, 2022, ISBN 978-0-262-04630-5. Adds chapters on bipartite matching, online algorithms and machine learning. | Confirmed 2026-12-07. Retailers differ on exact month and page count. | [WorldCat](https://search.worldcat.org/title/Introduction-to-algorithms/oclc/1264174621), [MIT Press transition guide](https://mitp-content-server.mit.edu/books/content/sectbyfn/books_pres_0/3923/11599-transition-guide.pdf?dl=1) | Algorithms. Cite chapter titles after checking; 3rd-edition section numbers differ. |
| ACM/IEEE-CS/AAAI *Computer Science Curricula 2023* is final and endorsed. Its Algorithmic Foundations (AL) knowledge area has units on foundational data structures and algorithms, algorithmic strategies, complexity, and computational models and formal languages. | Confirmed 2026-12-07. Sources disagree on core-hour counts between drafts. | [CS2023 knowledge areas](https://csed.acm.org/knowledge-areas/), [CS2023 report](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm) | Algorithms. Use the final report for the coverage map. Do not quote hour counts. |
| CPython's `list.sort` switched its merge policy from Timsort's to Munro and Wild's Powersort in Python 3.11. Run detection and galloping are inherited from Timsort. | Confirmed 2026-12-07 | [python-checkins bpo-34561](https://www.python.org/pipermail/python-checkins/2021-September/172195.html), [CPython `listsort.txt`](https://github.com/python/cpython/blob/main/Objects/listsort.txt) | Algorithms. Optional "library sorts are adaptive merge sorts" note only. Do not teach "Python uses Timsort" as current. |
| 5G NR (3GPP TS 38.212) uses LDPC codes for the shared data channels (UL-SCH, DL-SCH) and polar codes for control and broadcast information (DCI, UCI, BCH). | Confirmed 2026-12-07 from the ETSI publication of TS 138 212 and a review paper | [ETSI TS 138 212 v15.5.0](https://www.etsi.org/deliver/etsi_ts/138200_138299/138212/15.05.00_60/ts_138212v150500p.pdf), [arXiv 2502.11053](https://arxiv.org/abs/2502.11053) | Communications. Teach as "in 5G NR", without release-specific details. |
| 3GPP Release 20 combines 5G-Advanced work with 6G studies only. 6G normative work is planned for Release 21. | Reported 2026-12-07. Dates differ between 3GPP pages and the latest newsletter. | [3GPP Rel-20](https://www.3gpp.org/news-events/3gpp-news/sa-rel20) | Communications. **Do not teach release dates or 6G features.** One dated "current status" sentence at most. |
| Proakis and Salehi, *Digital Communications*, 5th ed., McGraw-Hill, 2008. The publisher hosts a cumulative errata (rev. 13 Dec 2015). | Confirmed 2026-12-07 | [McGraw-Hill TOC](https://highered.mheducation.com/sites/0072957166/information_center_view0/table_of_contents.html), [errata](https://highered.mheducation.com/sites/dl/free/0072957166/583524/DC5e_Errata.pdf) | Communications |
| Gallager, *Principles of Digital Communication*, Cambridge University Press, 2008; text of MIT 6.450 (Fall 2009 on OCW). | Confirmed 2026-12-07 | [MIT OCW 6.450](https://ocw.mit.edu/courses/6-450-principles-of-digital-communication-i-fall-2009/pages/syllabus/) | Communications |
| Thermal noise density *kT* at the reference temperature 290 K is −173.98 dBm/Hz, conventionally −174 dBm/Hz. | Computed 2026-12-07 with *k* = 1.380 649 × 10⁻²³ J/K (exact SI value) | [NIST constants](https://physics.nist.gov/cgi-bin/cuu/Value?k) | Communications. State 290 K as a convention, not room temperature. |
| de Berg, Cheong, van Kreveld and Overmars, *Computational Geometry: Algorithms and Applications*, 3rd ed., Springer, 2008. 16 chapters, each opening with an application problem. | Confirmed 2026-12-07 | [Springer](https://link.springer.com/book/10.1007/978-3-540-77974-2), [authors' site](https://ics-websites.science.uu.nl/geobook) | Geometry |
| Shewchuk, "Adaptive Precision Floating-Point Arithmetic and Fast Robust Geometric Predicates", *Discrete & Computational Geometry* 18:305–363, 1997, DOI 10.1007/PL00009321. Orientation and incircle tests; public C code. | Confirmed 2026-12-07 | [Author page](https://www.cs.cmu.edu/~quake/robust.html) | Geometry |
| Kettner, Mehlhorn, Pion, Schirra and Yap, "Classroom Examples of Robustness Problems in Geometric Computations", ESA 2004, LNCS 3221:702–713. A journal version appeared in *Computational Geometry: Theory and Applications* 40(1), 2008. | Conference version Confirmed 2026-12-07. Journal version Recalled. | [NYU PDF](https://cs.nyu.edu/~exact/doc/classroom.pdf) | Geometry |
| CGAL 6.1 documents `Exact_predicates_inexact_constructions_kernel` (Epick); 6.1.2 docs also exist. | Confirmed 2026-12-07 | [CGAL 6.1 Epick](https://doc.cgal.org/6.1/Kernel_23/classCGAL_1_1Exact__predicates__inexact__constructions__kernel.html) | Geometry. Name the kernel concept; avoid a version number in lesson text. |
| Goodman, O'Rourke and Tóth (eds.), *Handbook of Discrete and Computational Geometry*, 3rd ed., CRC Press, 2017. Some chapters are author-hosted as PDFs. | Confirmed 2026-12-07 | [csun.edu handbook page](https://www.csun.edu/~ctoth/Handbook/HDCG3.html) | Geometry reference work |
| US EPA, *Guidance on the Development, Evaluation, and Application of Environmental Models*, EPA/100/K-09/003, March 2009, Council for Regulatory Environmental Modeling. Advisory, not binding. | Confirmed 2026-12-07 | [EPA page](https://www.epa.gov/measurements-modeling/guidance-development-evaluation-and-application-environmental-models), [PDF](https://www.epa.gov/sites/default/files/2015-04/documents/cred_guidance_0309.pdf) | Environment. Primary anchor for the model-evaluation group. |
| NRCS NEH Part 630 Ch. 10 curve-number method uses *I*<sub>a</sub> = 0.2*S*. An ASCE/ASABE/EWRI/NRCS review proposed *I*<sub>a</sub> = 0.05*S* with revised CN tables. Adoption status was not confirmed. | 0.2*S* Confirmed. 0.05*S* adoption **Reported** | [NRCS Part 630 directives](https://directives.nrcs.usda.gov/), [Ponce, initial abstraction revisited](https://ponce.sdsu.edu/initial_abstraction_revisited.html) | Environment. Teach the method with *I*<sub>a</sub>/*S* as a stated parameter. Show that the choice changes runoff (§10.6). |
| Moriasi et al. (2007) proposed monthly streamflow "satisfactory" ratings of NSE > 0.50, RSR ≤ 0.70, PBIAS ±25 %. Moriasi et al. (2015), *Trans. ASABE* 58:1763–1785, updated criteria and warns about NSE alone. | Confirmed 2026-12-07 | [Moriasi 2015 PDF](https://web.ics.purdue.edu/~mgitau/pdf/Moriasi%20et%20al%202015.pdf), [Moriasi 2007 PDF](https://swat.tamu.edu/media/1312/moriasimodeleval.pdf) | Environment. Present thresholds as one published convention for a stated time step and constituent. Not universal pass marks. |
| MIT OCW 1.061 *Transport Processes in the Environment* (Nepf, Fall 2008). | Confirmed 2026-12-07 | [OCW 1.061](https://ocw.mit.edu/courses/1-061-transport-processes-in-the-environment-fall-2008/) | Environment |
| Jørgensen and Fath, *Fundamentals of Ecological Modelling*, 4th ed., Elsevier, 2011. Covers the modelling procedure, population dynamics with matrix models, biogeochemical models including Streeter–Phelps, individual-based and spatial models. | Confirmed 2026-12-07 | [Elsevier](https://shop.elsevier.com/books/fundamentals-of-ecological-modelling/jorgensen/978-0-444-53567-2) | Environment |
| Gregory, *Game Engine Architecture*, 4th ed., CRC Press, two volumes (I: Foundations and Core Engine Systems; II: Graphics, Motion and Sound). Listed for early 2026. Adds rendering and lighting chapters and C++23 coverage. | Confirmed 2026-12-07 as listed. Release dates differ between retailers. | [Routledge Vol. I](https://www.routledge.com/Game-Engine-Architecture-Volume-I-Foundations-and-Core-Engine-Systems/Gregory/p/book/9781032443089) | Engine. Workers should confirm the 4th ed. is in print and cite it; fall back to the 3rd ed. (2018) if not available to inspect. |
| Godot documents `_physics_process` as called before each physics step at a fixed rate, 60 ticks per second by default, while `_process` follows the frame rate. | Confirmed 2026-12-07 | [Godot: Idle and Physics Processing](https://docs.godotengine.org/en/stable/tutorials/scripting/idle_and_physics_processing.html) | Engine. One illustrative example of a fixed-tick API; do not rank engines. |
| Unity's default fixed timestep is 0.02 s. | Recalled, not inspected | Unity manual, "Time" settings | Engine. Check before use, or omit. |

## 7. Algorithms & Data Structures (`algorithms-data-structures`)

### 7.1 Curricular anchors

At least two independent anchors support every unit.

| Source | Type | Status | Supports |
| --- | --- | --- | --- |
| Cormen, Leiserson, Rivest and Stein, *Introduction to Algorithms*, 4th ed., MIT Press, 2022 | Textbook | Confirmed (edition) | Spine for analysis, sorting, data structures, graph algorithms, design techniques, NP-completeness |
| MIT OCW 6.006 *Introduction to Algorithms*, Spring 2020 (Demaine, Ku, Solomon). [ocw.mit.edu](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/) | University course | Confirmed | Independent syllabus: sorting, hashing, binary trees, heaps, BFS/DFS, Bellman–Ford, Dijkstra, Johnson, DP, complexity |
| ACM/IEEE-CS/AAAI CS2023, Algorithmic Foundations knowledge area | Professional societies | Confirmed | Coverage checklist and core versus elective boundary |
| Sedgewick and Wayne, *Algorithms*, 4th ed., Addison-Wesley, 2011, with [algs4.cs.princeton.edu](https://algs4.cs.princeton.edu/) | Textbook plus open site | Recalled, not inspected | Second textbook for coverage map; union–find, symbol tables, red–black BSTs, tries, maxflow |
| Erickson, *Algorithms*, 2019, free at [jeffe.cs.illinois.edu/teaching/algorithms](https://jeffe.cs.illinois.edu/teaching/algorithms/) | Open textbook | Recalled, not inspected | Recursion, backtracking, DP, reductions, NP-hardness at undergraduate depth |
| NIST *Dictionary of Algorithms and Data Structures*. [xlinux.nist.gov/dads](https://xlinux.nist.gov/dads/) | Government reference | Recalled, not inspected | Glossary wording cross-check |
| MIT OCW 6.046J *Design and Analysis of Algorithms*, Spring 2015 | University course | Recalled, not inspected | Amortisation, randomised algorithms, network flow, approximation |

**Coverage map rule.** Build the map from CLRS 4th ed. and 6.006 Spring 2020 tables of contents, then tick CS2023 AL core topics. Every CS2023 AL CS-core topic needs a destination or a stated deferral.

### 7.2 Entry assumptions and preparation

**Assumes** working programming in one language (arrays, loops, functions, recursion as a language feature), school algebra, logarithms and summation notation.

| Skill | First use | Preparation |
| --- | --- | --- |
| Logarithms and exponent rules | `growth-rates-and-big-o` | Link `applied-engineering-mathematics/exponentials-and-logarithms` |
| Summations and geometric series | `counting-loop-costs` | Teach in a bridge reading within the lesson; no published lesson covers series |
| Proof by induction and loop invariants | `correctness-and-invariants` | New explanation-only bridge `invariants-and-induction-bridge` |
| Recurrences | `divide-and-conquer-recurrences` | Taught in course (recursion tree first, master theorem second) |
| Expectation of a discrete random variable | `randomised-quicksort` and `hashing-and-collisions` | Link `probability-statistics-data-analysis/discrete-models` |
| Memory hierarchy | `cache-aware-cost` | Link `concurrency-parallel-programming/conc-cpu-caches-false-sharing` |
| Floating point (for the numeric-key caution) | `comparison-sorting` note | Link `numerical-methods/binary-floating-point` |

### 7.3 Proposed progression

IDs are provisional. Unit introductions (marked **I**) are explanation-only with `questions: []`.

**Group 1. Foundations: cost, correctness and linear structures**

1. *Measuring algorithms.* **I** `what-an-algorithm-costs` · `counting-loop-costs` · `growth-rates-and-big-o` · `invariants-and-induction-bridge` (bridge) · `correctness-and-invariants` · review
2. *Sequences and dictionaries.* **I** `storing-a-collection` · `arrays-lists-and-amortised-growth` · `stacks-queues-and-deques` · `hashing-and-collisions` · `hash-table-load-and-resizing` · review
3. *Sorting and searching.* **I** `why-order-helps` · `binary-search` · `comparison-sorting` (insertion, merge) · `randomised-quicksort` · `sorting-lower-bound-and-linear-sorts` · `selection-and-order-statistics` · review

**Group 2. Trees, graphs and design techniques**

4. *Trees and priority.* **I** `keeping-data-in-order` · `binary-search-trees` · `balanced-trees` (AVL or red–black invariants, B-tree concept) · `heaps-and-priority-queues` · `tries-and-union-find` · review
5. *Graphs.* **I** `modelling-connections` · `graph-representations` · `breadth-and-depth-first-search` · `topological-order-and-components` · `shortest-paths` (Dijkstra, Bellman–Ford, negative-cycle detection) · `minimum-spanning-trees` · review
6. *Design techniques.* **I** `choosing-a-strategy` · `divide-and-conquer-recurrences` · `greedy-choice-and-exchange` · `dynamic-programming` · `backtracking-and-pruning` · review

**Group 3. Limits and engineering practice**

7. *Hard problems and flows.* **I** `when-no-fast-algorithm-is-known` · `maximum-flow-and-matching` · `reductions-and-np-completeness` · `approximation-and-heuristics` · review
8. *Algorithms in practice.* **I** `from-analysis-to-production` · `cache-aware-cost` · `amortised-and-persistent-structures` (potential method) · `choosing-a-library-structure` · capstone

40 lessons including 8 introductions and 1 bridge, plus 8 unit reviews and a capstone. To reach about 35, merge `stacks-queues-and-deques` into `arrays-lists-and-amortised-growth`, `selection-and-order-statistics` into `randomised-quicksort`, `tries-and-union-find` into `balanced-trees` as an applications section, `topological-order-and-components` into `breadth-and-depth-first-search`, and `choosing-a-library-structure` into the capstone.

### 7.4 Figures and labs

| Lab | Relationship shown | Controls | Lessons |
| --- | --- | --- | --- |
| Growth race | Operation counts for *n*, *n* log *n*, *n*², 2ⁿ, with crossovers and constant factors | *n* (log slider), constant multipliers | `growth-rates-and-big-o`, `cache-aware-cost` |
| Dynamic array | Amortised cost per append as the growth factor changes; total copies bounded by a constant times *n* | Growth factor (1.25–3), number of appends | `arrays-lists-and-amortised-growth`, `amortised-and-persistent-structures` |
| Hash table | Probe counts against load factor α for chaining and linear probing; clustering | α, probing scheme, hash quality (good, poor) | `hashing-and-collisions`, `hash-table-load-and-resizing` |
| Sort stepper | Comparisons and moves for insertion, merge, quicksort (fixed versus random pivot) on random, sorted, reversed and few-unique inputs | Algorithm, input pattern, *n*, seed | `comparison-sorting`, `randomised-quicksort` |
| Graph search | BFS frontier, Dijkstra relaxations, and the failure of Dijkstra with a negative edge versus Bellman–Ford | Source, algorithm, toggle a negative edge | `breadth-and-depth-first-search`, `shortest-paths` |
| DP table | Filling an edit-distance or knapsack table with traceback | Strings or items, capacity | `dynamic-programming` |

**Static figures.** Loop-invariant timeline, recursion tree for *T*(*n*) = 2*T*(*n*/2) + *n*, BST rotation, heap array mapping, adjacency list versus matrix, augmenting path in a residual graph, reduction diagram.

### 7.5 Assessments and capstone

- **Lesson checks** mix cost calculation, invariant identification and misconception items: "O(1) hash lookup is guaranteed", "Dijkstra works with any weights", "quicksort is always O(*n* log *n*)", "Big-O gives running time in seconds".
- **Unit reviews** connect lessons. Example: given a workload of 10⁶ inserts and 10⁷ lookups with ordered range queries, choose between a hash table and a balanced BST and justify with bounds.
- **Capstone: an event scheduler for a monitoring network.** Design and implement a priority-queue-based scheduler and a route planner on a synthetic road graph, with a hash-indexed station registry. Evidence: complexity analysis for each operation, invariant statements, tests on adversarial inputs (sorted, duplicate keys, a negative edge rejected), and a measured scaling plot over at least three orders of magnitude compared with the predicted growth. Criteria: every bound names its cost model and case, tests reproduce from a seed, the measured slope matches the analysis or the deviation is explained.

### 7.6 High-risk claims (checked)

- **Comparison-sort lower bound** Ω(*n* log *n*) applies only to comparison-based sorting in the worst case (decision-tree argument). Counting and radix sort escape it by assuming bounded integer keys. CLRS ch. 8. Recalled.
- **Quicksort**: Θ(*n*²) worst case; expected Θ(*n* log *n*) with random pivots *for every input*. Average case over random permutations is a different claim (§4).
- **Hash tables**: expected O(1) search under simple uniform hashing or a universal family, with load factor bounded. Adversarial keys against a fixed hash function break this. CLRS ch. 11.
- **Dynamic arrays**: amortised O(1) append requires geometric growth. Additive growth gives Θ(*n*) amortised. Compute the doubling case: total copies < 2*n*.
- **Dijkstra** requires non-negative edge weights. With a binary heap it runs in O((*V* + *E*) log *V*). Bellman–Ford is O(*VE*) and detects negative cycles reachable from the source.
- **Master theorem** has three cases and a regularity condition in case 3; it does not cover all recurrences (for example *T*(*n*) = 2*T*(*n*/2) + *n*/log *n*). Use the 4th-edition statement after checking it.
- **P versus NP** is open. Teach NP-completeness as "no polynomial-time algorithm is known, and one would give one for all of NP".
- **Library facts** are version-sensitive (§6). Do not name a language runtime's sort algorithm in permanent text.

### 7.7 Excluded and deferred

Deferred: external-memory and cache-oblivious analysis beyond one lesson, string algorithms beyond tries (suffix arrays, KMP), linear programming (Optimization owns), parallel algorithms (Concurrency, HPC), streaming sketches, computability theory, competitive-programming techniques. No exclusions for harm.

## 8. Communications Engineering (`communications-engineering`)

### 8.1 Curricular anchors

| Source | Type | Status | Supports |
| --- | --- | --- | --- |
| Proakis and Salehi, *Digital Communications*, 5th ed., McGraw-Hill, 2008 | Textbook | Confirmed | Signal space, modulation, optimum AWGN receivers, information theory, coding, band-limited channels, equalisation, multicarrier, spread spectrum, fading, MIMO |
| Gallager, *Principles of Digital Communication*, CUP, 2008, and MIT OCW 6.450 Fall 2009 | Textbook and graduate course | Confirmed | Layered view of source and channel coding, entropy, Lempel–Ziv, sampling, modulation, detection, wireless channels |
| MIT OCW 6.02 *Digital Communication Systems*, Fall 2012 (Balakrishnan, Verghese) | Undergraduate course | Confirmed | Entry-depth syllabus: Huffman and LZW, linear block codes, convolutional codes, Viterbi, modulation and demodulation, noise and ISI |
| Cover and Thomas, *Elements of Information Theory*, 2nd ed., Wiley, 2006 | Textbook | Recalled, not inspected | Entropy, mutual information, AEP, channel capacity, Gaussian channel |
| MacKay, *Information Theory, Inference, and Learning Algorithms*, CUP, 2003, free at [inference.org.uk/mackay/itila](https://www.inference.org.uk/mackay/itila/) | Open textbook | Recalled, not inspected | Source coding intuition, LDPC and sparse-graph codes |
| Shannon, "A Mathematical Theory of Communication", *Bell System Technical Journal* 27, 1948 | Primary paper | Recalled, not inspected | Capacity theorem provenance |
| Goldsmith, *Wireless Communications*, CUP, 2005 | Textbook | Recalled, not inspected | Path loss, shadowing, fading statistics, diversity, OFDM, MIMO capacity |
| ITU-R Recommendations P.525 (free-space attenuation) and P.372 (radio noise) | Standards body | Recalled, not inspected | Free-space loss formula, noise reference |
| 3GPP TS 38.212 (via ETSI) | Standards body | Confirmed (coding assignment only) | One application note on LDPC and polar codes in 5G NR |

**Coverage map rule.** Proakis–Salehi (textbook) plus 6.02 and 6.450 (two university courses at different depths). Cover and Thomas anchors the information-theory unit. RF & EM already owns link budgets, so the map must route those rows to `rf-electromagnetic-engineering/link-budgets` instead of a new lesson.

### 8.2 Entry assumptions and preparation

**Assumes** complex numbers, sinusoids and decibels at engineering-graduate level, basic probability, and programming. Does not assume a signals and systems course; it links DSP refreshers where needed.

| Skill | First use | Preparation |
| --- | --- | --- |
| Complex exponentials and phasors | `baseband-and-passband` | Link `applied-engineering-mathematics/complex-numbers` and `applied-engineering-mathematics/phasors-and-phase` |
| Sampling and aliasing | `from-bits-to-waveforms` | Link `digital-signal-processing/sampling-and-aliasing` |
| Convolution and impulse response | `pulse-shaping-and-isi` | Link `digital-signal-processing/impulse-response-and-convolution` |
| Spectrum of a finite record, FFT | `ofdm` | Link `digital-signal-processing/dft-and-fft` |
| Correlation | `matched-filter-detection` | Link `digital-signal-processing/correlation-and-lag` |
| Gaussian distribution and tail probability | `detection-in-noise` | Link `probability-statistics-data-analysis/continuous-models`; teach the Q-function in course |
| Conditional probability and Bayes' rule | `map-and-ml-decisions` | Link `probability-statistics-data-analysis/conditional-probability` |
| Received power and noise figure | `snr-from-a-link-budget` | Link `rf-electromagnetic-engineering/link-budgets` and `rf-electromagnetic-engineering/receivers-and-noise` |
| Modular arithmetic over GF(2) | `linear-block-codes` | Link `applied-cryptography/finite-fields-and-hardness`; teach XOR arithmetic in course |
| Logarithms in base 2 | `entropy-and-information` | Link `applied-engineering-mathematics/exponentials-and-logarithms` |

### 8.3 Proposed progression

**Group 1. Foundations: signals, noise and information**

1. *The communication chain.* **I** `what-a-communication-system-does` · `baseband-and-passband` · `from-bits-to-waveforms` · `bandwidth-and-symbol-rate` · review
2. *Information and compression.* **I** `how-much-a-message-says` · `entropy-and-information` · `source-coding-huffman-and-lz` · `mutual-information` · review
3. *Detection in noise.* **I** `why-noise-makes-errors` · `noise-models-and-snr` · `snr-from-a-link-budget` · `detection-in-noise` (Q-function, BPSK) · `map-and-ml-decisions` · review

**Group 2. Digital transmission**

4. *Modulation and the matched filter.* **I** `signals-as-points` · `signal-space-and-constellations` · `matched-filter-detection` · `pam-psk-and-qam` · `error-rate-versus-spectral-efficiency` · review
5. *Band-limited channels.* **I** `when-symbols-overlap` · `pulse-shaping-and-isi` (Nyquist criterion, raised cosine) · `eye-diagrams-and-timing` · `synchronisation-concepts` · `equalisation` · review
6. *Coding for reliability.* **I** `adding-redundancy-on-purpose` · `channel-capacity` · `linear-block-codes` · `convolutional-codes-and-viterbi` · `modern-codes-ldpc-and-polar` · review

**Group 3. Wireless systems and engineering**

7. *Multipath and multicarrier.* **I** `when-the-channel-echoes` · `fading-and-diversity` · `ofdm` · `spread-spectrum-and-multiple-access` · `multiple-antennas` · review
8. *Engineering a link.* **I** `from-requirements-to-a-link-design` · `simulating-a-link` (Monte Carlo BER with confidence) · `adaptive-modulation-and-coding` · capstone

36 lessons including 8 introductions.

### 8.4 Figures and labs

| Lab | Relationship shown | Controls | Lessons |
| --- | --- | --- | --- |
| Constellation and noise | Received cloud, decision regions, symbol and bit error rate for BPSK, QPSK, 16-QAM with Gray mapping; analytic curve overlay | Modulation, *E*<sub>b</sub>/*N*<sub>0</sub> (dB), phase offset (°), seed | `signal-space-and-constellations`, `pam-psk-and-qam`, `detection-in-noise` |
| Eye diagram | ISI and timing margin as roll-off, channel bandwidth and sampling offset change | Roll-off β, channel cut-off, timing offset (fraction of *T*) | `pulse-shaping-and-isi`, `eye-diagrams-and-timing` |
| Capacity explorer | Shannon capacity *C* = *B* log₂(1 + SNR), bandwidth- versus power-limited regimes, and the −1.59 dB limit | *B* (Hz), SNR (dB) or *E*<sub>b</sub>/*N*<sub>0</sub> | `channel-capacity`, `error-rate-versus-spectral-efficiency` |
| Coding gain | Uncoded versus Hamming(7,4) hard-decision versus a rate-1/2 convolutional code with Viterbi, simulated BER | Code, *E*<sub>b</sub>/*N*<sub>0</sub>, frames simulated, seed | `linear-block-codes`, `convolutional-codes-and-viterbi` |
| Multipath and OFDM | Two-ray channel frequency response, subcarrier fading, cyclic prefix length against delay spread | Delay (µs), relative amplitude, CP length, subcarriers | `fading-and-diversity`, `ofdm` |
| Huffman builder | Code tree, average length against entropy | Symbol probabilities | `source-coding-huffman-and-lz` |

Each simulation lab displays its confidence on BER (for example the number of errors counted) and refuses to plot a BER point with fewer than about 100 errors, or labels it as an upper bound.

**Static figures.** End-to-end block diagram, passband to baseband mixing, Nyquist zero-crossings, trellis, OFDM symbol with cyclic prefix, multipath delay profile.

### 8.5 Assessments and capstone

- Misconceptions to target: "doubling bandwidth doubles capacity at fixed transmit power" (SNR falls), "higher-order QAM is always better", confusing *E*<sub>b</sub>/*N*<sub>0</sub> with SNR, "coding gain is free" (rate and latency cost), "the cyclic prefix removes multipath".
- **Capstone: a telemetry uplink design review.** Given a synthetic requirement (payload rate, latency, availability, channel bandwidth, link budget SNR and a Rayleigh fading margin), choose modulation and code, justify with analytic BER and a seeded Monte Carlo simulation, compute margin and spectral efficiency, and compare with capacity. Criteria: every dB figure has a reference, *E*<sub>b</sub>/*N*<sub>0</sub> conversions are shown, simulated points carry error counts, and the design states what fails first.

### 8.6 High-risk claims (checked)

| Claim | Check |
| --- | --- |
| BPSK in AWGN: *P*<sub>b</sub> = *Q*(√(2*E*<sub>b</sub>/*N*<sub>0</sub>)). At 9.6 dB, *P*<sub>b</sub> ≈ 9.7 × 10⁻⁶. At 6.8 dB, ≈ 9.9 × 10⁻⁴. | Computed 2026-12-07 |
| Gray-coded QPSK has the same bit error rate as BPSK at equal *E*<sub>b</sub>/*N*<sub>0</sub>; its symbol error rate is higher. | Proakis–Salehi ch. 4. Recalled. |
| Shannon limit for reliable communication as spectral efficiency → 0: *E*<sub>b</sub>/*N*<sub>0</sub> = ln 2 ≈ −1.59 dB. | Computed 2026-12-07 (10 log₁₀ ln 2 = −1.592) |
| Capacity example: *B* = 1 MHz, SNR = 20 dB gives *C* ≈ 6.66 Mbit/s. | Computed 2026-12-07 |
| Free-space path loss at 2.4 GHz over 1 km ≈ 100.05 dB (20 log₁₀(4π*d*/λ)). | Computed 2026-12-07. Owned by RF; quote only in the link-budget refresher. |
| *kT* at 290 K = −173.98 dBm/Hz; in 1 MHz, −114 dBm before noise figure. | Computed 2026-12-07 |
| Nyquist ISI-free minimum bandwidth is *R*<sub>s</sub>/2 at baseband; a raised-cosine pulse occupies (1 + β)*R*<sub>s</sub>/2 at baseband and (1 + β)*R*<sub>s</sub> at passband. | Proakis–Salehi ch. 9. Recalled. State baseband or passband every time. |
| Hamming(7,4): rate 4/7, minimum distance 3, corrects one error per block. | Recalled; trivially checkable in a Node test. |
| Capacity theorem gives existence of codes approaching *C*, not a construction. LDPC and polar codes approach it in practice at long block lengths. | Cover and Thomas ch. 7. Recalled. |
| 5G NR coding assignment | §6, Confirmed |

### 8.7 Excluded and deferred

**Excluded (titles only):** jamming and anti-jam evasion techniques; signal interception and unauthorised decoding; techniques for evading spectrum regulation.

**Deferred:** detailed protocol stacks of named standards (Wi-Fi, LTE, NR) beyond one application note; optical fibre communication; satellite-specific link design beyond RF's coverage; turbo-code decoding derivations; network information theory; analogue AM/FM beyond one historical paragraph in the introduction.

## 9. Computational Geometry (`computational-geometry`)

### 9.1 Curricular anchors

| Source | Type | Status | Supports |
| --- | --- | --- | --- |
| de Berg, Cheong, van Kreveld and Overmars, *Computational Geometry: Algorithms and Applications*, 3rd ed., Springer, 2008 | Textbook | Confirmed | Spine: convex hulls, segment intersection, polygon triangulation, LP in low dimension, orthogonal range search, point location, Voronoi diagrams, arrangements, Delaunay triangulation, kd-trees and range trees, robot motion planning (Minkowski sums), quadtrees, BSP trees |
| O'Rourke, *Computational Geometry in C*, 2nd ed., CUP, 1998 | Textbook | Recalled, not inspected | Second map: polygon triangulation, hulls in 2D and 3D, Voronoi, arrangements, search and intersection, motion planning; emphasis on implementable code and degeneracy |
| Shewchuk, Berkeley CS 274 *Computational Geometry*, with *Lecture Notes on Geometric Robustness*. [people.eecs.berkeley.edu/~jrs/274](https://people.eecs.berkeley.edu/~jrs/274/) | University course | Confirmed (course lists robustness lecture) | Independent syllabus; robustness, Delaunay, predicates |
| Shewchuk (1997) robust predicates paper | Peer-reviewed | Confirmed | Orientation and incircle, adaptive exact arithmetic |
| Kettner et al. (2004/2008) classroom robustness examples | Peer-reviewed | Confirmed (conference) | Failure cases for hull and orientation |
| Goodman, O'Rourke and Tóth (eds.), *Handbook of Discrete and Computational Geometry*, 3rd ed., 2017 | Reference work | Confirmed | Definitions and complexity bounds check; robust computation chapter |
| CGAL User and Reference Manual 6.1 | Software reference | Confirmed | Kernel concepts (exact predicates with inexact constructions), traits pattern, degeneracy handling practice |
| Ericson, *Real-Time Collision Detection*, Morgan Kaufmann, 2005 | Practitioner textbook | Recalled, not inspected | Separating axis tests, closest points, GJK concept, bounding volumes, spatial partitioning, numerical robustness chapter |

**Coverage map rule.** de Berg et al. and O'Rourke (two textbooks) plus CS 274 (university course). Ericson anchors only the collision-query unit.

### 9.2 Entry assumptions and preparation

**Assumes** programming, 2D vectors and dot products, and big-O at a reading level. Recommended (optional) preparation: Algorithms & Data Structures.

| Skill | First use | Preparation |
| --- | --- | --- |
| Vectors, dot product, projection | `points-vectors-and-predicates` | Link `applied-engineering-mathematics/vectors-and-projections` |
| 2×2 and 3×3 determinants | `orientation-test` | Taught in course; link `applied-engineering-mathematics/matrix-models` |
| Homogeneous coordinates | `transforms-and-exact-inputs` (note) | Link `coordinate-systems-transformations/homogeneous-transforms` |
| Floating-point rounding and machine epsilon | `when-floating-point-lies` | Link `numerical-methods/binary-floating-point` and `numerical-methods/conditioning-and-stability` |
| Big-O, sorting lower bound | `convex-hulls` | Optional link `algorithms-data-structures/growth-rates-and-big-o` and `algorithms-data-structures/sorting-lower-bound-and-linear-sorts` (Batch 10, link after both publish) |
| Balanced BST and priority queue as event structures | `sweep-line-intersection` | Optional link `algorithms-data-structures/balanced-trees` and `algorithms-data-structures/heaps-and-priority-queues` |
| Expected running time of randomised algorithms | `randomised-incremental-construction` | Optional link `algorithms-data-structures/randomised-quicksort`; otherwise `probability-statistics-data-analysis/discrete-models` |

Algorithms IDs above are **provisional**. The Geometry worker must replace them with the published IDs at integration, or fall back to a short in-lesson reminder if Algorithms ships later.

### 9.3 Proposed progression

**Group 1. Foundations: predicates and robustness**

1. *Geometric primitives.* **I** `what-geometry-computes` · `points-vectors-and-predicates` · `orientation-test` · `segments-and-polygons` (intersection test, point in polygon) · review
2. *Robust computation.* **I** `when-floating-point-lies` · `robust-predicates` (exact, filtered, adaptive) · `degeneracies-and-symbolic-perturbation` · `transforms-and-exact-inputs` · review

**Group 2. Core algorithms**

3. *Hulls and sweeps.* **I** `wrapping-a-point-set` · `convex-hulls` (Graham or Andrew, gift wrapping, lower bound) · `sweep-line-intersection` (Bentley–Ottmann) · `polygon-triangulation` (monotone partition, ear clipping) · review
4. *Subdivisions and proximity.* **I** `dividing-the-plane` · `voronoi-diagrams` · `delaunay-triangulation` · `randomised-incremental-construction` · `point-location` · review

**Group 3. Spatial queries and applications**

5. *Spatial search.* **I** `finding-things-nearby` · `range-search-and-kd-trees` · `quadtrees-grids-and-bvh-construction` · `nearest-neighbour-queries` · review
6. *Collision and configuration space.* **I** `when-shapes-touch` · `separating-axis-and-closest-points` · `minkowski-sums-and-configuration-space` · `gjk-concept` · capstone

25 lessons including 6 introductions.

### 9.4 Figures and labs

| Lab | Relationship shown | Controls | Lessons |
| --- | --- | --- | --- |
| Orientation robustness | Sign of the floating-point orientation determinant against exact rational evaluation over a grid of points perturbed by units in the last place; inconsistency map | Grid offset (ulp steps), point triple, evaluation mode (float, filtered, exact) | `when-floating-point-lies`, `robust-predicates` |
| Hull builder | Andrew's monotone chain step by step; effect of collinear points and a non-robust predicate | Point set preset, *n*, predicate mode, step | `convex-hulls`, `degeneracies-and-symbolic-perturbation` |
| Sweep line | Event queue and status structure during Bentley–Ottmann | Segment set, step | `sweep-line-intersection` |
| Voronoi and Delaunay | Duality, empty-circle property, edge flips, minimum angle | Drag points, show circumcircles, flip mode | `voronoi-diagrams`, `delaunay-triangulation`, `randomised-incremental-construction` |
| kd-tree query | Visited cells and points for range and nearest-neighbour queries against brute force | *n*, distribution (uniform, clustered), query box, leaf size | `range-search-and-kd-trees`, `nearest-neighbour-queries` |
| Minkowski and SAT | Configuration-space obstacle of a convex robot, separating axes and penetration depth | Shape presets, rotation (°), translation | `minkowski-sums-and-configuration-space`, `separating-axis-and-closest-points` |

**Robustness lab default (Computed 2026-12-07).** With *q* = (12, 12), *r* = (24, 24) and *p* = (0.5 + *i*·2⁻⁵³, 0.5 + *j*·2⁻⁵³) for 0 ≤ *i*, *j* < 256, a naive double-precision orientation determinant disagrees in sign with exact rational evaluation in 11 972 of 65 536 cases (18.3 %). This reproduces the Kettner et al. setup and gives the Node test a fixed expected count. Use `Fraction`-style exact rationals (BigInt numerator and denominator) in the pure-JS model.

**Static figures.** Left-turn test, sweep status, monotone polygon partition, Voronoi–Delaunay dual, empty circle, kd-tree cells, Minkowski sum construction.

### 9.5 Assessments and capstone

- Misconceptions: "using an epsilon tolerance makes predicates robust" (it breaks transitivity), "Delaunay minimises maximum edge length" (it maximises the minimum angle in 2D), "kd-trees stay efficient in high dimensions", "the convex hull of *n* points always has *n* vertices".
- **Capstone: a robust sensor-coverage and clearance tool.** Given a synthetic floor plan and sensor positions, compute the Delaunay triangulation and Voronoi cells, find the largest empty circle inside the hull, answer clearance queries with a kd-tree, and report which inputs triggered exact-arithmetic fallback. Evidence: predicate strategy, degeneracy tests (collinear, cocircular, duplicate points), comparison with brute force on random inputs, and timing against *n*. Criteria: zero topological inconsistencies across the degeneracy suite, Euler checks pass, results reproduce from a seed.

### 9.6 High-risk claims (checked)

- **Orientation and incircle** reduce to determinant signs; floating-point evaluation can return the wrong sign, which causes control-flow and topological errors (Shewchuk 1997; Kettner et al.). Lab default Computed above.
- **Epsilon comparisons** do not fix robustness: they make "on the line" intransitive. Teach exact predicates with filters as the standard approach, which CGAL's Epick kernel follows.
- **Convex hull** in 2D: Θ(*n* log *n*) worst case for comparison-based algorithms; output-sensitive O(*n* log *h*) (Chan, Kirkpatrick–Seidel). Use *h* for hull size only in this course.
- **Bentley–Ottmann**: O((*n* + *k*) log *n*) for *k* intersections; degenerate cases (vertical segments, overlapping segments, shared endpoints) need explicit handling.
- **Triangulation of a simple polygon** with *n* vertices has *n* − 2 triangles; art gallery theorem: ⌊*n*/3⌋ guards suffice and are sometimes necessary.
- **Delaunay triangulation** of *n* points in general position with *h* hull vertices has 2*n* − 2 − *h* triangles and 3*n* − 3 − *h* edges (Computed for *n* = 10, *h* = 4: 14 triangles, 23 edges; check against de Berg Thm 9.1). It maximises the minimum angle over all triangulations of the point set in 2D. It is the dual of the Voronoi diagram for points in general position.
- **Voronoi diagram** of *n* ≥ 3 points has at most 2*n* − 5 vertices and 3*n* − 6 edges (de Berg Thm 7.3). Recalled; check.
- **kd-tree** 2D orthogonal range query: O(√*n* + *k*) worst case; nearest-neighbour performance degrades with dimension.
- **GJK** applies to convex shapes. Non-convex shapes need decomposition. Present GJK at concept depth only.

### 9.7 Excluded and deferred

Deferred: 3D hulls and arrangements beyond awareness, mesh generation and quality refinement, polygon Boolean operations at production depth, geodesic computations on the ellipsoid (GIS owns), higher-dimensional range trees, shape reconstruction from point clouds, kinetic data structures. No exclusions for harm.

## 10. Environmental Modeling (`environmental-modeling`)

### 10.1 Curricular anchors

| Source | Type | Status | Supports |
| --- | --- | --- | --- |
| US EPA CREM, *Guidance on the Development, Evaluation, and Application of Environmental Models*, EPA/100/K-09/003, 2009 | Government agency | Confirmed | Model life cycle, evaluation, peer review, uncertainty and sensitivity, transparency, application to decisions |
| Chapra, *Surface Water-Quality Modeling*, McGraw-Hill, 1997 (reissued by Waveland Press, 2008) | Textbook | 1997 McGraw-Hill edition Confirmed. Waveland reissue **Recalled** | Reactor models, mass balance, kinetics, rivers and estuaries, Streeter–Phelps, nutrients and eutrophication |
| MIT OCW 1.061 *Transport Processes in the Environment* (Nepf, Fall 2008) | University course | Confirmed | Mass conservation, diffusion, advection–dispersion, mixing in rivers, air–water and sediment exchange |
| Jørgensen and Fath, *Fundamentals of Ecological Modelling*, 4th ed., Elsevier, 2011 | Textbook | Confirmed | Modelling procedure, population dynamics, matrix models, biogeochemical models, individual-based and spatial models |
| Hemond and Fechner, *Chemical Fate and Transport in the Environment*, 3rd ed., Academic Press, 2015 | Textbook | Recalled, not inspected | Partitioning, transport in surface water, groundwater and atmosphere |
| Beven, *Rainfall–Runoff Modelling: The Primer*, 2nd ed., Wiley-Blackwell, 2012 | Textbook | Recalled, not inspected | Runoff processes, model structures, calibration, equifinality and GLUE |
| USGS Water Science School and USGS Techniques and Methods (MODFLOW documentation). [usgs.gov](https://www.usgs.gov/special-topics/water-science-school) | Government agency | Recalled, not inspected | Water cycle, streamflow measurement, groundwater flow concepts |
| NRCS *National Engineering Handbook* Part 630 Hydrology, Ch. 10 | Government agency | Confirmed (0.2*S* method) | Curve-number runoff |
| Moriasi et al. 2007 and 2015 | Peer-reviewed | Confirmed | Performance metrics and their limits |
| Caswell, *Matrix Population Models*, 2nd ed., Sinauer, 2001 | Textbook | Recalled, not inspected | Leslie and Lefkovitch matrices, λ, sensitivity and elasticity |
| Saltelli et al., *Global Sensitivity Analysis: The Primer*, Wiley, 2008 | Textbook | Recalled, not inspected | Morris screening and variance-based indices |

**Coverage map rule.** EPA 2009 (agency) for the evaluation spine; Chapra plus MIT 1.061 (textbook and course) for transport and water quality; Jørgensen–Fath plus Caswell for ecological models; Beven plus NRCS for hydrology. Every unit has two independent anchors.

### 10.2 Entry assumptions and preparation

**Assumes** single-variable calculus at reading level, introductory statistics (mean, variance, regression) and programming or spreadsheet modelling. This matches the roadmap entry "Calculus, statistics and programming".

| Skill | First use | Preparation |
| --- | --- | --- |
| Units and dimensional consistency | `control-volumes-and-budgets` | Link `physics-for-engineers/units-and-dimensions` |
| Rates of change and accumulation | `control-volumes-and-budgets` | Link `applied-engineering-mathematics/rates-and-derivatives` and `applied-engineering-mathematics/accumulation-and-balance` |
| First-order linear ODE and exponential decay | `first-order-kinetics` | Link `applied-engineering-mathematics/first-order-balances` and `applied-engineering-mathematics/exponentials-and-logarithms` |
| Continuity and flow | `rivers-as-plug-flow` | Link `physics-for-engineers/continuity-and-bernoulli` |
| Explicit time stepping and stability | `numerical-transport` | Link `numerical-methods/euler-and-runge-kutta` and `numerical-methods/stiffness-and-stability` |
| PDE discretisation | `numerical-transport` | Link `numerical-methods/partial-differential-equations` |
| Matrices, eigenvalues | `matrix-population-models` | Link `applied-engineering-mathematics/eigenvectors-and-modes` |
| Least squares and residuals | `calibrating-parameters` | Link `probability-statistics-data-analysis/least-squares` and `probability-statistics-data-analysis/regression-diagnostics` |
| Sensitivity and uncertainty vocabulary | `sensitivity-analysis` | Link `verification-validation-accreditation/sensitivity-analysis` and `verification-validation-accreditation/uncertainty-quantification` |
| Model credibility vocabulary | `what-makes-an-environmental-model-credible` | Link `modeling-simulation/verification-and-validation` and `verification-validation-accreditation/calibration-and-holdout` |
| Rasters and CRS | `spatial-habitat-models` | Link `gis/gis-vector-raster-topology` and `gis/gis-earth-models-datums-crs` |
| Showing uncertainty in a figure | `communicating-model-results` | Link `data-visualization-analysis/show-uncertainty` |

### 10.3 Proposed progression

**Group 1. Foundations: balances and kinetics**

1. *Budgets and control volumes.* **I** `what-environmental-models-answer` · `control-volumes-and-budgets` · `residence-time-and-steady-state` · `water-balance-of-a-catchment` · review
2. *Reactions and reactors.* **I** `how-substances-change` · `first-order-kinetics` (half-life, temperature correction θ) · `well-mixed-lakes-and-reactors` (CSTR) · `rivers-as-plug-flow` · review

**Group 2. Physical and ecological processes**

3. *Transport.* **I** `how-substances-move` · `advection-and-dispersion` · `advection-dispersion-reaction` (Péclet number, analytic pulse solution) · `numerical-transport` (upwind scheme, Courant number, numerical diffusion) · review
4. *Water quality.* **I** `oxygen-in-a-river` · `streeter-phelps-oxygen-sag` · `nutrients-and-eutrophication` · `load-allocation-scenarios` · review
5. *Hydrology.* **I** `where-rain-goes` · `runoff-generation` (rational method, curve number) · `reservoir-routing` (storage–outflow, level pool) · `groundwater-and-darcy` · review
6. *Populations and habitats.* **I** `modelling-living-systems` · `population-growth-models` (exponential, logistic, harvest) · `interacting-species` (Lotka–Volterra, stability) · `matrix-population-models` (λ, elasticity) · `spatial-habitat-models` (patch occupancy, connectivity) · review

**Group 3. Evidence and decisions**

7. *Calibration and uncertainty.* **I** `what-makes-an-environmental-model-credible` · `calibrating-parameters` · `performance-metrics` (NSE, KGE, PBIAS, RSR) · `sensitivity-analysis` (one-at-a-time versus Morris) · `uncertainty-and-equifinality` · review
8. *Decision support.* **I** `models-for-decisions` · `scenario-and-ensemble-runs` · `communicating-model-results` · capstone

33 lessons including 8 introductions. If units run long, merge `residence-time-and-steady-state` into `control-volumes-and-budgets` and `load-allocation-scenarios` into the capstone.

### 10.4 Figures and labs

| Lab | Relationship shown | Controls | Lessons |
| --- | --- | --- | --- |
| Box model | Lake concentration response to a step load; time constant τ = *V*/(*Q* + *kV*) and steady state | Volume (m³), outflow (m³/d), decay *k* (d⁻¹), inflow concentration (mg/L), load step | `control-volumes-and-budgets`, `residence-time-and-steady-state`, `well-mixed-lakes-and-reactors` |
| Transport tube | Pulse advection–dispersion analytic solution versus upwind numerical solution; numerical diffusion and Courant limit | *u* (m/s), *D* (m²/s), *k* (d⁻¹), Δ*x*, Δ*t* | `advection-dispersion-reaction`, `numerical-transport` |
| Oxygen sag | Streeter–Phelps deficit along a river; critical time and minimum dissolved oxygen | *k*<sub>d</sub>, *k*<sub>a</sub> (d⁻¹), initial BOD *L*<sub>0</sub>, initial deficit *D*<sub>0</sub> (mg/L), velocity, temperature | `streeter-phelps-oxygen-sag`, `load-allocation-scenarios` |
| Runoff and reservoir | Curve-number runoff with adjustable *I*<sub>a</sub>/*S*; level-pool routing of the resulting hydrograph | Rainfall (mm), CN, *I*<sub>a</sub>/*S* (0.05 or 0.2), reservoir area, spillway coefficient | `runoff-generation`, `reservoir-routing` |
| Population | Logistic growth with harvest, Lotka–Volterra phase plane, Leslie matrix projection with λ | *r*, *K*, harvest, initial *N*, matrix entries | `population-growth-models`, `interacting-species`, `matrix-population-models` |
| Calibration surface | Objective surface (NSE) over two parameters, multiple near-equal optima, metric disagreement | Two parameters, metric, noise level, seed | `calibrating-parameters`, `performance-metrics`, `uncertainty-and-equifinality` |

**Static figures.** Control volume with fluxes, catchment water balance, CSTR versus plug flow, oxygen sag curve with critical point, hydrograph and reservoir outflow peak attenuation, life-cycle graph for a matrix model, model evaluation life cycle after EPA 2009.

### 10.5 Assessments and capstone

- Misconceptions: "steady state means nothing is happening", "a high NSE proves the model is right", "calibrated parameters are physical constants", "doubling *K* doubles the population growth rate", "a fixed curve number applies for any storm depth".
- **Capstone: Alder Creek management model.** Build a coupled box-and-river model of the synthetic catchment: route a design storm through the reservoir, compute the oxygen sag below the outfall under two load-allocation options, and project the amphibian population under two wetland restoration scenarios using a stage-structured matrix model. Calibrate one parameter set against synthetic observations with a held-out period, run a sensitivity screen and a small ensemble. Evidence: a model description with assumptions and limits, calibration and validation metrics with their time step, sensitivity ranking, ensemble spread, and a one-page decision memo. Criteria: mass closes within a stated tolerance, metrics are reported for both periods, at least one alternative parameter set is shown to fit comparably, and the memo states which decision is robust to the uncertainty.

### 10.6 High-risk claims (checked)

| Claim | Check |
| --- | --- |
| CSTR steady state with first-order decay: *c*/*c*<sub>in</sub> = 1/(1 + *k*τ). For *V* = 10⁶ m³, *Q* = 10⁴ m³/d, *k* = 0.1 d⁻¹: τ = 100 d, ratio ≈ 0.091. | Computed 2026-12-07 |
| Streeter–Phelps critical time *t*<sub>c</sub> = [1/(*k*<sub>a</sub> − *k*<sub>d</sub>)] ln{(*k*<sub>a</sub>/*k*<sub>d</sub>)[1 − *D*<sub>0</sub>(*k*<sub>a</sub> − *k*<sub>d</sub>)/(*k*<sub>d</sub>*L*<sub>0</sub>)]}. For *k*<sub>d</sub> = 0.3 d⁻¹, *k*<sub>a</sub> = 0.6 d⁻¹, *L*<sub>0</sub> = 20 mg/L, *D*<sub>0</sub> = 1 mg/L: *t*<sub>c</sub> ≈ 2.14 d, *D*<sub>c</sub> ≈ 5.26 mg/L. Requires *k*<sub>a</sub> ≠ *k*<sub>d</sub>. | Computed 2026-12-07. Check the formula against Chapra Lec. 21. |
| Curve number (SI): *S* = 25 400/CN − 254 mm; *Q* = (*P* − *I*<sub>a</sub>)²/(*P* − *I*<sub>a</sub> + *S*) for *P* > *I*<sub>a</sub>. CN = 80, *P* = 50 mm gives *S* = 63.5 mm and *Q* ≈ 13.8 mm with *I*<sub>a</sub> = 0.2*S*, or ≈ 19.9 mm with *I*<sub>a</sub> = 0.05*S*. CN values tabulated for 0.2*S* must not be reused unchanged with 0.05*S*. | Computed 2026-12-07; status in §6 |
| Rational method (SI): *Q* = 0.278 *C i A* with *i* in mm/h, *A* in km², *Q* in m³/s. *C* = 0.5, *i* = 30 mm/h, *A* = 2 km² gives 8.3 m³/s. Small urban catchments only; local design manuals set the limits. | Computed 2026-12-07 |
| Logistic growth: *N*(*t*) = *K*/[1 + ((*K* − *N*<sub>0</sub>)/*N*<sub>0</sub>)e<sup>−*rt*</sup>]. *r* = 0.4 yr⁻¹, *K* = 1000, *N*<sub>0</sub> = 50, *t* = 10 yr gives *N* ≈ 742. Maximum growth occurs at *K*/2 with rate *rK*/4. | Computed 2026-12-07 |
| Leslie or stage matrix: dominant eigenvalue λ gives the asymptotic growth rate per time step (λ > 1 grows) under a constant matrix and a primitive (irreducible and aperiodic) life cycle. | Caswell ch. 4. Recalled. |
| Temperature correction *k*<sub>T</sub> = *k*<sub>20</sub> θ<sup>*T*−20</sup>; θ ≈ 1.024 for reaeration and ≈ 1.047 for BOD decay are commonly used values, not constants. | Chapra. Recalled; check before quoting. |
| Explicit upwind advection is stable for Courant number *C* = *u*Δ*t*/Δ*x* ≤ 1 and adds numerical diffusion ≈ *u*Δ*x*(1 − *C*)/2. | Recalled; verify in the lab test against the analytic pulse. |
| NSE ranges from −∞ to 1; NSE = 0 means the model predicts no better than the observed mean. Ratings thresholds are conventions tied to time step and constituent (Moriasi). | Confirmed sources §6 |
| Equifinality: many parameter sets can fit observations comparably (Beven). | Recalled |

### 10.7 Excluded and deferred

Deferred: global climate and Earth-system models, atmospheric dispersion modelling (Gaussian plume) beyond one mention, 2D/3D hydrodynamics, sediment transport, full groundwater solvers (MODFLOW-level), data assimilation and Kalman filtering of environmental states (Sensor Fusion covers the filter), regulatory compliance procedures. Exclusions for harm: none. Do not present synthetic thresholds as regulatory limits.

## 11. Game & Simulation Engine Architecture (`game-simulation-engine-architecture`)

### 11.1 Curricular anchors

Engine architecture has fewer standards-body sources than the other four courses. Use two textbook spines, university syllabi, IEEE 754 for numerics, and official engine documentation only as illustrative examples.

| Source | Type | Status | Supports |
| --- | --- | --- | --- |
| Gregory, *Game Engine Architecture*, 4th ed., CRC Press, 2026 (two volumes); 3rd ed. 2018 as fallback | Textbook | Confirmed (listing) | Engine layering, game loop and time, memory, resources, gameplay foundation systems, parallelism, collision and physics integration, animation, audio |
| Nystrom, *Game Programming Patterns*, Genever Benning, 2014, free at [gameprogrammingpatterns.com](https://gameprogrammingpatterns.com/) | Textbook | Confirmed (free online) | Game loop, update method, double buffer, component, event queue, service locator, data locality, object pool, spatial partition |
| CMU 15-466 *Computer Game Programming* (McCann). [graphics.cs.cmu.edu/courses/15-466](http://graphics.cs.cmu.edu/courses/15-466-f24/) | University course | Confirmed | Independent syllabus: real-time loop, 3D math, asset pipelines, game projects |
| UNC COMP 590/890 *Game Engines* (Spring 2011). [gamma.cs.unc.edu/courses/engines-s11](https://gamma.cs.unc.edu/courses/engines-s11/) | University course | Reported (page found, not read) | Second engine-focused syllabus to cross-check the coverage map |
| Ericson, *Real-Time Collision Detection*, 2005 | Practitioner textbook | Recalled, not inspected | Broad and narrow phase integration |
| Millington, *Game Physics Engine Development*, 2nd ed., CRC Press, 2010 | Textbook | Recalled, not inspected | Integrators, contact resolution and the physics step in the loop |
| Fiedler, "Fix Your Timestep!" and "Floating Point Determinism", [gafferongames.com](https://gafferongames.com/post/fix_your_timestep/) | Practitioner articles | Confirmed (pages exist) | Accumulator loop with interpolation; determinism requires the same compiler, instruction set and settings |
| IEEE Std 754-2019, *Floating-Point Arithmetic* | Standards body | Recalled, not inspected | Correctly rounded basic operations; fused multiply–add; transcendental functions are recommended, not required, to be correctly rounded |
| Godot documentation, *Idle and Physics Processing* | Official engine documentation | Confirmed | Example of separating a fixed physics tick from the frame callback |

**Coverage map rule.** Gregory plus Nystrom (two texts) and CMU 15-466 plus UNC engines (two syllabi). Engine docs are examples, never the authority for a general claim.

### 11.2 Entry assumptions and preparation

**Assumes** programming with classes or modules, vectors at reading level, and basic understanding of threads. Recommended (optional) preparation: Algorithms and Computational Geometry.

| Skill | First use | Preparation |
| --- | --- | --- |
| Vectors and transforms | `world-and-scene-management` | Link `coordinate-systems-transformations/homogeneous-transforms` and `gfx/gfx-coordinate-spaces-mvp` |
| What the renderer needs from the engine | `render-submission-and-frame-phases` | Link `gfx/gfx-gpu-architecture-perf` |
| Explicit integration and step size | `fixed-step-simulation` | Link `numerical-methods/euler-and-runge-kutta` and `modeling-simulation/step-size` |
| Discrete-event versus time-stepped execution | `main-loop-and-frame-phases` | Link `modeling-simulation/discrete-events` and `distributed-simulation/step-and-event-execution` |
| Floating-point rounding | `deterministic-numerics` | Link `numerical-methods/binary-floating-point` and `hpc/hpc-floating-point-reproducibility` |
| Threads, races, atomics | `job-systems-and-task-graphs` | Link `concurrency-parallel-programming/conc-races-deadlocks-liveness` and `concurrency-parallel-programming/conc-work-stealing-thread-pools` |
| Cache behaviour | `data-oriented-layout` | Link `concurrency-parallel-programming/conc-cpu-caches-false-sharing` |
| Deadlines and jitter | `frame-budgets-and-pacing` | Link `emb/emb-priority-inversion-jitter` |
| Profiling | `profiling-a-frame` | Link `software-performance-engineering/sampling-and-flame-graphs` |
| Dead reckoning and lag | `lockstep-and-replay` | Link `distributed-simulation/latency-and-dead-reckoning` |
| Heaps, hashing, graph search | `pathfinding-and-ai-scheduling` | Optional link `algorithms-data-structures/heaps-and-priority-queues` and `algorithms-data-structures/shortest-paths` (Batch 10, provisional) |
| Spatial partitioning and collision queries | `collision-and-physics-integration` | Optional link `computational-geometry/quadtrees-grids-and-bvh-construction` and `computational-geometry/separating-axis-and-closest-points` (Batch 10, provisional) |
| Observer, state, command patterns | `events-and-messaging` | Link `software-design-patterns/pat-behavioral-observer-state` and `software-design-patterns/pat-behavioral-strategy-command` |

### 11.3 Proposed progression

**Group 1. Foundations: the runtime and its clock**

1. *What an engine is.* **I** `what-an-engine-does` · `engine-layers-and-subsystems` · `startup-shutdown-and-ownership` · review
2. *Time and the main loop.* **I** `why-time-is-hard-in-real-time` · `main-loop-and-frame-phases` · `fixed-step-simulation` (accumulator, interpolation α, spiral of death and clamping) · `input-sampling-and-latency` · `frame-budgets-and-pacing` · review

**Group 2. Core subsystem architecture**

3. *World data.* **I** `representing-a-world` · `entities-components-and-systems` (object hierarchies versus ECS, archetype and sparse-set storage) · `data-oriented-layout` · `world-and-scene-management` · review
4. *Memory and resources.* **I** `where-the-bytes-live` · `allocators-and-lifetimes` (stack, pool, frame arena) · `asset-pipelines-and-streaming` · `hot-reload-and-tooling` · review
5. *Subsystem integration.* **I** `many-subsystems-one-frame` · `events-and-messaging` · `collision-and-physics-integration` · `pathfinding-and-ai-scheduling` · `render-submission-and-frame-phases` · `audio-and-animation-updates` · review

**Group 3. Deterministic execution and engineering evidence**

6. *Determinism.* **I** `same-inputs-same-world` · `deterministic-numerics` (IEEE 754, FMA contraction, library transcendental functions, fixed point) · `ordered-iteration-and-seeded-randomness` · `lockstep-and-replay` · `job-systems-and-task-graphs` (deterministic reduction order) · review
7. *Performance and evidence.* **I** `how-you-know-the-engine-works` · `profiling-a-frame` · `save-load-and-versioning` · capstone

30 lessons including 7 introductions. If units run long, merge `startup-shutdown-and-ownership` into `engine-layers-and-subsystems` and `audio-and-animation-updates` into `many-subsystems-one-frame`.

### 11.4 Figures and labs

| Lab | Relationship shown | Controls | Lessons |
| --- | --- | --- | --- |
| Timestep | Variable-Δ*t* versus fixed-step with and without interpolation for a spring or projectile; energy drift, jitter and spiral of death with a slow frame | Render rate (Hz), tick rate (Hz), frame-time spike (ms), max steps per frame, integrator (explicit, semi-implicit Euler) | `fixed-step-simulation`, `frame-budgets-and-pacing` |
| Frame timeline | Gantt view of input, simulation ticks, render submission and present on main and worker threads against a 16.7 ms or 33.3 ms budget | Target rate, system costs (ms), worker count, dependency edges | `main-loop-and-frame-phases`, `job-systems-and-task-graphs`, `profiling-a-frame` |
| Component storage | Iteration cost proxy (cache lines touched) for array-of-structs, struct-of-arrays and archetype layouts | Entity count, component mix, fraction matching the query | `entities-components-and-systems`, `data-oriented-layout` |
| Determinism checker | Two simulated runs of the colony with a state hash per tick; divergence from unordered iteration, unseeded randomness, float reassociation or FMA | Toggle each hazard, seed, tick count | `ordered-iteration-and-seeded-randomness`, `deterministic-numerics`, `lockstep-and-replay` |
| Input latency | End-to-end latency from input sample to displayed frame for different loop orders and buffering | Sample point, buffered frames, rates | `input-sampling-and-latency` |

The determinism lab must model reassociation and FMA in JavaScript deterministically, for example by comparing `(a + b) + c` with `a + (b + c)` on chosen values and by emulating FMA with exact BigInt rational arithmetic, since JavaScript itself has no FMA. State this in the lab's model note.

**Static figures.** Engine layer stack, frame-phase sequence, accumulator timeline with interpolation α, ECS archetype table, allocator arenas, asset pipeline from source to runtime package, lockstep message flow.

### 11.5 Assessments and capstone

- Misconceptions: "multiplying by delta time makes physics frame-rate independent", "IEEE 754 guarantees identical results everywhere", "ECS is always faster", "more threads always shorten the frame", "the game loop is hard real time".
- **Capstone: deterministic colony simulation core.** Architect the runtime for the synthetic research colony: a fixed-tick simulation with interpolation, an ECS world, a job graph with a deterministic merge order, seeded randomness, a replay recorder and a save format with a version field. Evidence: an architecture diagram with subsystem ownership and frame phases, a per-tick state hash log showing identical hashes for two runs and a replay, a deliberate hazard showing where divergence first appears, a frame timeline within a stated budget, and a migration test from save version 1 to 2. Criteria: determinism scope is stated (same build and platform, or wider), the tick rate is independent of the render rate, the budget table sums correctly, and every subsystem has one owner.

### 11.6 High-risk claims (checked)

| Claim | Check |
| --- | --- |
| Frame budgets: 60 Hz → 16.67 ms, 30 Hz → 33.33 ms, 50 Hz tick → 20 ms. | Computed 2026-12-07 |
| Fixed step with accumulator: run whole ticks while the accumulator ≥ Δ*t*, then render with α = accumulator/Δ*t* blending the previous and current states. Interpolation adds up to one tick of display latency. Clamp the frame time or the number of ticks per frame to avoid the spiral of death. | Fiedler; Gregory "game loop" chapter. Confirmed (page exists), recheck wording. |
| Variable-Δ*t* explicit Euler produces results that depend on frame rate even when every update multiplies by Δ*t*. | Demonstrable in the timestep lab; Node test compares two frame rates. |
| Semi-implicit (symplectic) Euler keeps a harmonic oscillator's energy bounded for small Δ*t*, while explicit Euler gains energy. | Recalled; verify numerically in the lab test. |
| Cross-platform floating-point determinism is not guaranteed by IEEE 754 alone: compilers may contract to FMA or reorder under fast-math flags, x87 extended precision differs from SSE, and math library functions such as `sin` are not required to be correctly rounded. Same compiler, instruction set and settings can give determinism. | Fiedler "Floating Point Determinism" Confirmed (page exists); IEEE 754-2019 Recalled. |
| Iteration order of hash-based containers may vary between runs or implementations; deterministic simulations iterate in a defined order. | General; language-specific claims must cite that language's documentation. |
| Godot runs `_physics_process` at 60 ticks per second by default. | Confirmed (§6) |
| ECS archetype storage favours iteration; sparse-set storage favours adding and removing components. | Recalled from engine documentation (Unity Entities, Bevy, EnTT). Present as a trade-off, cite one documentation source per claim. |

### 11.7 Excluded and deferred

Excluded: recreation of any specific existing game, its characters, art, levels or mechanics as a branded design; cheat and anti-cheat circumvention techniques (title only). Deferred: rendering algorithms (Graphics owns), networked rollback netcode beyond lockstep concept, console certification, scripting VM implementation, editor UX, game design and monetisation, platform-specific APIs.

## 12. Illustration, interaction and assessment design across the batch

### 12.1 Lab architecture

- Each lab's model is a pure JavaScript module beside the lab, with Node tests for known values and limiting cases, as the brief requires. All stochastic labs take an explicit seed and use one shared small PRNG implementation inside each course folder (for example a 32-bit xorshift or SplitMix variant). Do not import across course folders.
- **Algorithm steppers** (Algorithms sort stepper, graph search, DP table; Geometry hull, sweep, Delaunay) share an interaction contract: a step button, a play control with a reduced-motion alternative, a "show invariant" toggle, and a text log of the current step so screen readers get each state. Keep each stepper's state in lab-local React state so reset is exact.
- **Exact arithmetic** in Geometry and Engine labs uses BigInt rationals. Test the sign-disagreement count in §9.4 and the determinism hazards in §11.4 against fixed expected outputs.
- **Monte Carlo** labs (Communications BER, Environment ensembles) show the sample count and a confidence statement and cap runtime so the 320 px mobile check stays responsive. Precompute heavy cases in a Node script only if the result is reproduced in a test.
- **Dragging points** (Geometry) needs a keyboard alternative: select a point with Tab, move with arrow keys, and show coordinates in a live region.
- Use PlotKit and theme tokens for every plot, as in earlier batches. The accent colour marks the primary quantity (transmitted signal, model prediction, current state), and green marks the secondary one (received signal, observation, previous state).

### 12.2 Figure plan

Each course needs 6 to 10 static figures. Concentrate them on structures and sequences (layer stacks, block diagrams, sweep states, control volumes, frame timelines) and leave definitional lessons without figures. Use `figureAfter` to place a figure beside the concept it explains.

### 12.3 Assessment pattern

| Level | Pattern |
| --- | --- |
| Lesson `knowledgeCheck` | Two to four items: one calculation with units, one interpretation, one misconception distractor. Link each to its lesson. |
| Unit `assessment` | Four to six items connecting at least three lessons in the unit, with one scenario item using the course's synthetic case. |
| Course `capstone` | Markdown task with reproducible evidence (seeded runs, test logs, plots) and concrete self-review criteria (§7.5, 8.5, 9.5, 10.5, 11.5). Closed questions check prerequisite understanding of the capstone; the score must not be presented as capstone evidence. |

Distractors must reflect the misconceptions listed for each course. Keep choices parallel in length and grammar. Stable assessment IDs: `<unit-id>-review` for units and `<course-short>-capstone` for capstones.

## 13. Verification handoff for Communications and Geometry

Gemini is assigned to verify these two courses independently. If its report arrives, reconcile it against this list and record agreements and disagreements in each worker's plan. If it does not arrive before authoring, the worker performs these checks directly.

**Communications**

1. Open Proakis–Salehi 5th ed. chapters 3, 4, 6, 7, 9 and 11 and record exact section numbers for signal space, optimum receivers, capacity, coding, band-limited channels and multicarrier.
2. Reproduce the BPSK, Shannon-limit, capacity and *kT* values in §8.6 in the lab's Node test.
3. Confirm the raised-cosine bandwidth statement and the baseband-versus-passband convention in the cited chapter.
4. Confirm the 5G NR channel coding assignment in the current TS 38.212 and keep release dates out of lesson text.
5. Confirm ITU-R P.525 and P.372 titles and current revisions before citing them.
6. Check that every RF link-budget refresher points to `rf-electromagnetic-engineering/link-budgets` or `receivers-and-noise` and introduces no conflicting symbol.

**Geometry**

1. Record de Berg et al. 3rd ed. chapter and theorem numbers for hull, sweep, triangulation, Voronoi bounds (Thm 7.3) and Delaunay counts (Thm 9.1). Correct §9.6 if the numbering differs.
2. Read Kettner et al. (journal version) and confirm the orientation example and its coordinate choice. Reproduce the 11 972 of 65 536 count.
3. Confirm Shewchuk's robustness notes on epsilon tests and the CGAL Epick documentation wording.
4. Confirm the O(√*n* + *k*) kd-tree bound and the 2*n* − 5 and 3*n* − 6 Voronoi bounds.
5. Confirm the Algorithms lesson IDs used as optional refreshers after Algorithms publishes, or replace them with in-lesson reminders.

## 14. Validated existing lesson IDs

Every published refresher ID in §§2, 7–11 was checked against the registered catalog (`src/courses.js`) at base `1a6075b` by loading each course manifest in Node. Course IDs that differ from their folder names are `gfx`, `gis`, `emb`, `os` and `hpc`; refresher links must use these course IDs. The validated set is:

- `applied-engineering-mathematics`: `exponentials-and-logarithms`, `complex-numbers`, `phasors-and-phase`, `vectors-and-projections`, `matrix-models`, `eigenvectors-and-modes`, `rates-and-derivatives`, `accumulation-and-balance`, `first-order-balances`
- `probability-statistics-data-analysis`: `conditional-probability`, `discrete-models`, `continuous-models`, `least-squares`, `regression-diagnostics`
- `numerical-methods`: `binary-floating-point`, `conditioning-and-stability`, `euler-and-runge-kutta`, `stiffness-and-stability`, `partial-differential-equations`
- `digital-signal-processing`: `sampling-and-aliasing`, `impulse-response-and-convolution`, `correlation-and-lag`, `dft-and-fft`
- `rf-electromagnetic-engineering`: `link-budgets`, `receivers-and-noise`
- `applied-cryptography`: `finite-fields-and-hardness`
- `coordinate-systems-transformations`: `homogeneous-transforms`
- `physics-for-engineers`: `units-and-dimensions`, `continuity-and-bernoulli`, `balance-and-closure`
- `modeling-simulation`: `discrete-events`, `step-size`, `verification-and-validation`
- `verification-validation-accreditation`: `sensitivity-analysis`, `uncertainty-quantification`, `calibration-and-holdout`
- `gis`: `gis-vector-raster-topology`, `gis-earth-models-datums-crs`, `gis-spatial-indexing-queries`
- `data-visualization-analysis`: `show-uncertainty`
- `gfx`: `gfx-coordinate-spaces-mvp`, `gfx-gpu-architecture-perf`, `gfx-scene-graphs-bvh`
- `concurrency-parallel-programming`: `conc-cpu-caches-false-sharing`, `conc-races-deadlocks-liveness`, `conc-work-stealing-thread-pools`, `conc-testing-sanitizers-determinism`
- `emb`: `emb-priority-inversion-jitter`, `emb-scheduling-rm-edf`, `emb-wcet-schedulability`
- `hpc`: `hpc-floating-point-reproducibility`, `hpc-complexity-dense-structures`
- `software-performance-engineering`: `sampling-and-flame-graphs`, `complexity-and-locality`
- `distributed-simulation`: `step-and-event-execution`, `latency-and-dead-reckoning`, `simulation-clocks`
- `software-design-patterns`: `pat-behavioral-observer-state`, `pat-behavioral-strategy-command`
- `optimization-operations-research`: `dynamic-programming`, `network-flow`, `branch-and-bound`
- `robotics-autonomous-systems`: `graph-search`, `configuration-space`

IDs prefixed `algorithms-data-structures/` and `computational-geometry/` in §§9.2 and 11.2 are **provisional Batch 10 IDs** and must be revalidated after those courses publish. The integration lead should add a test that every `lessonId` in a Batch 10 `overview.prerequisites` or `relevance` link resolves.

## 15. Worker plan checklist

1. Copy the brief's course-plan template and record every default applied, including the size target from this document.
2. Inspect at least the two spine sources per unit named here and replace every **Recalled** status with an access date and section reference, or drop the claim.
3. Keep the ownership boundaries in §2. When a lesson needs another course's concept, add a one-paragraph reminder plus a link to a validated ID.
4. Use only the link directions in §3. Add Batch 10 edges to the cycle test.
5. Start every unit with an explanation-only introduction and name it in the first practice lesson's `prerequisites`.
6. Put every computed value from §§8.6, 9.4, 10.6 and 11.6 that a lesson uses into a Node test.
7. Keep version-sensitive facts out of permanent lesson text (§6).
8. Label all synthetic data as synthetic, and keep the watershed and colony cases standalone (§5).
9. Record AI review and human subject-matter review separately. All five courses need human SME approval before being described as approved training.

## 16. Research method and limits

- Web searches on 7 December 2026 confirmed editions, publisher pages, standards status and course pages for the sources marked Confirmed. I did not read full texts, so section and theorem numbers remain guides.
- Numeric checks marked Computed used a short Python script with the formulas and inputs shown. They confirm arithmetic, not applicability.
- I extracted the live lesson catalog by importing `src/courses.js` in Node with third-party UI imports stubbed, which loads the same manifests the app validates.
- Not researched: current availability of Gregory 4th ed. in print, the latest TS 38.212 release, ITU-R revision numbers, the Unity fixed-timestep default, and whether NRCS has adopted *I*<sub>a</sub> = 0.05*S*. Each is flagged where used.
- Sources not found in this session: MIT 6.850 materials for Geometry (CS 274 replaces it as the university anchor), and the full text of Bruce Dawson's floating-point determinism article (Fiedler's article replaces it).
