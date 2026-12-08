# Batch 10 completion report

Batch 10 registers five courses on `fieldbook/batch-10`. The catalog grows from **49 courses and 1,156 lessons to 54 courses and 1,340 lessons**. The five courses have Foundations, Applied and Advanced groups, learning objectives, worked examples, glossaries, reference sheets, unit reviews and capstones. Each of the 39 units opens with an explanation-only lesson. Figure and lab counts refer to distinct assets, including assets reused on multiple lesson routes.

| Course and plan | Groups | Units | Lessons | Figures | Labs | Scored items |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Algorithms & Data Structures](../algorithms-data-structures-course-plan.md) | 3 | 8 | 38 | 6 | 7 | 38 |
| [Communications Engineering](../communications-engineering-course-plan.md) | 3 | 7 | 39 | 11 | 7 | 28 |
| [Computational Geometry](../computational-geometry-course-plan.md) | 3 | 8 | 33 | 12 | 10 | 32 |
| [Environmental Modeling & Engineering](../environmental-modeling-course-plan.md) | 3 | 8 | 39 | 7 | 9 | 32 |
| [Game & Simulation Engine Architecture](../game-simulation-engine-architecture-course-plan.md) | 3 | 8 | 35 | 7 | 8 | 32 |
| **Batch total** | **15** | **39** | **184** | **43** | **41** | **162** |

The 162 questions appear in 58 scored checks, unit reviews and capstones. The five courses specify 31 optional cross-course preparation links and use local refreshers for direct arrivals.

## Curriculum coverage

| Course | Coverage and depth |
| --- | --- |
| Algorithms | Correctness, complexity, data structures, sorting and selection, graph algorithms, design strategies, strings, streaming and memory. The scientific replay capstone compares scheduling choices, invariants and measurement. Full red–black deletion cases, lazy range updates, Johnson reweighting, the median-of-medians proof and advanced matching are deferred. |
| Communications | Information theory, analog and digital modulation, channel coding, receivers, multiplexing, OFDM, MIMO and civilian links. The watershed telemetry capstone closes a link, bit, airtime and energy ledger against a reliability screen. Detailed modern decoder implementations, stochastic fading, advanced MIMO and standards conformance are deferred. |
| Geometry | Primitives, robust predicates, intersection and containment, polygon construction, spatial queries, meshes, curves and fields. The capstone checks clearance and terrain interpolation with exact contact and independent reference cases. General Boolean kernels, constrained triangulators, continuous 3D collision and full volume-mesh or reconstruction solvers are deferred. |
| Environmental | Quantitative hydrology, atmosphere, ecology, contaminant transport, monitoring, uncertainty and decisions. Alder Creek and Willow Bend connect water budgets, terrain, habitat, observations and an engineering memo. Hydraulic inundation, geochemical reaction networks, operational weather workflows and field-calibrated habitat models are deferred. |
| Engines | Time, state and data layout, physics, graphics, terrain and agent execution, persistence, networking and profiling. Reedbank runs a deterministic fixed-step simulation with independent rendering, saved state, replay and a measured headless workload. Production rigid-body solvers, advanced rendering and audio, and live multiplayer transport are deferred. |

The [preflight](preflight.md) defines package boundaries, identifies prerequisite material and records the frozen target commit and validation. The [curriculum architecture](curriculum-architecture.md) reconciles independent course and textbook inventories, and the [research and lab design brief](gemini-research.md) records inspected sources and candidate references separately. Each final plan maps curriculum topics to lesson IDs, provides readiness assumptions and evidence, and records version and depth boundaries. The independent [plan review](plan-review.md) supplied corrections on preparation, source scope and gradeable inputs. All computation and scenarios use original synthetic fixtures. Public references supply technical evidence and context, and textbook inspection is limited to sections accessible to the authors and reviewers.

The Alder Creek and Willow Bend measurements, polygons, storm sequences, decision thresholds and figures are original Fieldbook material. No external dataset is redistributed, and the fixtures have no separate data licence. A final automated reachability pass returned HTTP 200 for 134 of 138 plan URLs. The remaining checks include a historical Memorial syllabus that returned 404, two publisher access restrictions and one CGAL fetch error. The live Memorial overview, Fenwick’s university preprint, Gregory’s author site and the public CGAL manual provide accessible supporting references. The source register records the passage each reviewer inspected.

## Agent assignments and independent review

Codex/Sol coordinated the repository, integrated the catalog, resolved findings and verified the assembled release. Claude Opus 5.5 prepared the curriculum brief. Gemini Carbon completed the primary standards research and lab design brief as `gemini-4-carbon-high`. Gemini availability had returned, so research proceeded without a provider fallback. Gemini Neon handled the independent communications review as `gemini-4-neon-high`, consistent with the preference to use Neon for future research. Codex independently reviewed all five plans. Five Codex implementation workers wrote their plans first and authored in separate T3 checkouts. Independent reviewers worked from pinned implementation snapshots.

| Course | Worker commits, plan then implementation | Review and disposition |
| --- | --- | --- |
| Algorithms | `c372c0b`, `910e207` | Claude checked AVL and hash traces, A* reopening, stability, knapsack and all authored score keys. Added a visible selection-sort stability witness, repaired feedback links and separated red–black variants. [Review](reviews/algorithms-data-structures.md) |
| Communications | `c48d4eb`, `ba6d728` | Gemini Neon recalculated rate, coding and error metrics and checked standards clauses. The OFDM comparison now exercises real wrap-around, the eye compares finite and worst-case timing, and all three constellations have analytic BER references. [Review](reviews/communications-engineering.md) |
| Geometry | `a29c7a5`, `c1bc07f` | Codex checked exact classifications, mesh incidence, nearest-neighbour queries, geometry figures and the scored work. Corrected sparse-face validation, certified contour pairing and clarified rounding and tie conventions. [Review](reviews/computational-geometry.md) |
| Environmental | `09c9f6d`, `2a4aedd` | Codex checked six storm ledgers, transport and population references and all authored score keys. Clarified runoff forcing, added the time-varying sensitivity witness and restored the threshold marker. [Review](reviews/environmental-modeling.md) |
| Engines | `6f94bfe`, `a773487` | Claude checked 7,776 clock cases, 9,800 route queries, 819 network settings and 14,750 colony ticks. Stable event identities survive an inserted command. The maximum save queue, visible terrain smoothing and both rollback effect policies now have regressions. [Review](reviews/game-simulation-engine-architecture.md) |

## Architecture and compatibility

The course registry adds five manifests and optional preparation links. The unpublished `game-engineering` roadmap reservation became `game-simulation-engine-architecture` before publication. All published course, lesson and assessment identifiers were preserved. A replay compared all **1,868 prior bookmarks** and **1,142 saved assessment records** with the frozen catalog. The registry checks 31 new preparation link destinations and the prerequisite graph stays acyclic.

Content uses the existing manifest, course-view, figure, plot, reset, source and assessment components. Each course owns its pure model and its lazy rendering modules. The engine's downloadable examples share the deterministic model with the browser lab. There are no new runtime dependencies. The new navigation and domain checks derive expected counts from the registered catalog.

## Technical verification

The [verification register](verification.md) records source checks, formulas, units, limiting cases, independent numerical witnesses and executed code samples. The integration checks include 5,040 AVL sequences, 5,832 sort and search cases, 1,458 exhaustive knapsack comparisons, 112 single-bit Hamming corrections, 6,561 segment classifications checked against Shapely and GEOS, 400 storm budgets, 256 transport cases and 2,100 colony ticks. The focused suites exercise deterministic seeds, edge inputs, degenerate geometry, convergence, stable replay and conservation.

### Release validation

The [preflight](preflight.md) records 552 passing baseline Node tests, 437 passing baseline Chromium cases and 427 of 437 baseline WebKit cases. The ten baseline WebKit failures reproduce in account feedback and guest-import focus, signed-in landing tab order, and the curator workspace.

| Check | Integrated result |
| --- | --- |
| PostgreSQL-backed Node suite | 615 passed. The suite covers the published catalog contract, content order and links, model reference values, adversarial data and persistence. |
| Type checking and production build | Passed. Source, figure and lab chunks compiled and loaded. |
| Platform browser and runtime | Four PostgreSQL-backed Chromium tests passed. The Node server and both Worker HTTP smoke checks passed. |
| Full repository Chromium | 499 of 499 passed. |
| Full repository WebKit | 488 of 499 passed in the parallel run. Ten failures match the frozen baseline. One Orbital Mechanics scoring click failed in the parallel run. Five serial reruns of that case passed on both the candidate and frozen baseline. |
| Production course acceptance | 62 of 62 passed in Chromium and WebKit. Every new lesson, figure, lab and Sources view was exercised at 320 and 1,280 px, in both themes. The suite includes Pixel 7 and iPhone 13 touch emulation, 200% text, reduced motion, keyboard and reset checks, catalog search and progress, scoped scoring and invalid-save recovery. |
| Automated accessibility | 816 Chromium axe-core scans with zero remaining violations and 1,372 tab stops exercised in the labs. The engine's download links gained larger activation areas, and the axial coordinate lesson's inline math wraps on narrow screens. |
| Visual and download checks | Inspected representative plots, controls and readouts at desktop and narrow mobile widths. Downloaded all four engine example files through both browsers and ran the headless program from the downloaded files. |

The initial hosted Chromium run timed out in three Sensors & Aerospace tests. Each test ran the introductory flow for all 12 courses at one viewport under a single 30-second limit. The timeout occurred at different steps. The spec now runs one flow per course and viewport, with the same assertions and timeout. The 40 focused checks passed locally in both Chromium and WebKit. The full browser matrix now contains 532 tests.

### Performance and scalability

Lab execution uses bounded synchronous traces and explicit keyboard or pointer updates. The 41 labs run without recurring animation loops. The widest geometry sample window is 25 × 25. The communications scatter draws a bounded subset of the 2,048 deterministic trials, and the eye computes shared pulse weights before drawing. The colony benchmark measures 240 fixed ticks per repetition and excludes drawing, scene loading and device frame pacing. Figures, course references and lab renderers retain on-demand loading.

The production entry grew from 6,724.59 to 7,308.41 kB, or from **2,278.60 to 2,482.07 kB gzip**. Compressed growth was 8.9% while lesson count grew 15.9%. The entry still includes prose from the entire catalog. A cold move from the catalog into the Radar lab loaded 44.7 kB of additional compressed JavaScript in both builds. The landing page already preloaded the equation renderer for this measurement.

Seven alternating fresh Chromium contexts per build used a 390 × 844 viewport, a compressed local server and 4× CPU throttling. The network profile adds 40 ms of latency and limits transfer to 20 Mbps. Search timing runs from entering a term through the first rendered results. These local medians describe the tested workload.

| Median timing | Frozen target | Batch 10 |
| --- | ---: | ---: |
| Catalog first contentful paint, loopback | 476 ms | 520 ms |
| Catalog first contentful paint, shaped network | 1,524 ms | 1,600 ms |
| Radar lesson and lab ready, loopback | 422 ms | 411 ms |
| Radar lesson and lab ready, shaped network | 433 ms | 419 ms |
| First curriculum search, loopback | 47 ms | 45 ms |
| First curriculum search, shaped network | 49 ms | 51 ms |

The five-course addition has a visible cold-entry cost. Lazy assets and first search stayed close to the baseline, so eager lesson prose remains the scaling constraint. The measured regression is in the initial catalog payload. The lesson, figure and lab entry points retain their existing lazy boundaries.

An instrumented Chromium pass exercised 295 keyboard changes and resets across all 41 labs at 390 × 844 with 4× CPU throttling. From keydown to the second animation frame, the median was 24.4 ms, the 95th percentile 32.8 ms and the maximum 37.6 ms. The observer reported zero long tasks after lab readiness. Five headless benchmark activations took a median 45.0 ms to reach the second frame, with a 75.8 ms maximum and zero reported long tasks. The last activation measured 0.037 ms per fixed tick. These are local interaction observations and a simulation measurement. Product responsiveness on physical devices remains unmeasured.

## Human review and deployment boundaries

Independent technical and instructional reviews were AI reviews. Human subject-matter approval, physical-device and screen-reader sessions are pending. Communications demonstrations assume ideal synchronisation and synthetic channel conditions. Field applications require local RF measurements and conformance evidence. Geometry examples use a stated finite domain and input policy. The CGAL example was checked against the API and independent arithmetic. No CGAL toolchain was available for a compile, and the MATLAB-style example was cross-checked in Python. The watershed examples require field monitoring and independent validation before prediction. Engine validation covers the bounded colony and a synthetic transport model. Networked builds and production physics need target-specific performance and correctness testing.

## Cross-course paths

- Start with Algorithms, then study Computational Geometry and Engine Architecture. Follow shortest-path invariants into spatial search, collision queries and deterministic scheduling.
- Take DSP and RF Engineering into Communications, then use the worksheet to pass a synthetic gauge record into Networking. The Gaussian nearest-symbol decision regions also connect to the Geometry lesson on Voronoi cells.
- Pair Environmental Modeling with Numerical Methods and VV&A. Use matched rain and gauge observations to evaluate the Alder Creek model and rehearse a monitoring trigger.
- A later digital-twin exercise could join a virtual terrain query, watershed state, synthetic gauge messages and a visual snapshot in the engine. The current colony and watershed cases each supply their own complete datasets and assumptions.

## Retrospective and Batch 11 priorities

Requiring explanation-only openings in the initial plans avoided a late insertion pass. Fixed counterexamples improved the final checks for instability, contour degeneracy, cyclic wrap-around, runoff timing and rollback effects. The independent reviews also found attractive visuals and plausible metrics that concealed incorrect assumptions. Future reviews should start with visible controls and verify that the plotted action produces the contrast described in the lesson. Freeze browser runs against the static build when lesson files are changing. Record which source edition and clause support each claim, even when a newer edition is already available.

Engineering Economics, Risk Management & Decision Analysis and Technical Writing & Communication are the recommended next professional-practice priorities. They build on the engineering comparisons, uncertainty and monitoring decisions already present in the catalog. Kubernetes & Orchestration is a candidate for an infrastructure-focused batch after Containerization and Infrastructure & Cloud Architecture. Track compressed catalog entry size and cold-load time against the frozen target before authoring the next large set. Batch 11 work has not started.
