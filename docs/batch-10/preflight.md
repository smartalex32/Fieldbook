# Batch 10 preflight

The integration branch `fieldbook/batch-10` starts at the fetched `origin/main` commit `43bc6dd`, the merge of PR 82. The local `main` pointer was two commits behind at `1a6075b`. The workspace already held the unrelated untracked file `docs/openui-adoption-evaluation.md`. It is outside the batch. The target catalog has **49 registered courses and 1,156 lessons**. The published-identifier replay covers **1,868 bookmarks and 1,142 saved assessment records**, including older Radar routes and progress migration.

Earlier expansion checkpoints and reports cover the 49-course catalog through Batch 9. The target contains the integrated Batch 9 work as well as later landing, validation and browser-runner changes. Baseline checks use a detached copy of the exact target and its own databases and ports. Treat the historic Batch 9 test counts and bundle sizes as historical comparisons.

## Course ownership and preparation

All cross-course preparation is optional. An orientation or a point-of-use refresher supplies the minimum needed for a direct arrival. Course plans identify the first lesson that needs each skill and the earlier explanation, bridge or direct refresher that prepares it.

| Workstream | Entry and ownership | Reuse and boundary |
| --- | --- | --- |
| Algorithms & Data Structures | Programming with arrays and algebra. Owns correctness, complexity, general data structures and algorithm design, including graph algorithms. | Reuse Applied Engineering Mathematics for units and scale, Statistics for probability in sampling and hashing, and Software Performance Engineering for measurement and profiling. Spatial queries and real-time system design are applications here and receive specialist treatments downstream. |
| Communications Engineering | Algebra, logarithms and elementary probability. Owns information theory and how a physical link carries, protects and recovers symbols. | DSP supplies sampling and convolution, RF supplies link budgets and receiver noise, and Electrical Engineering supplies RMS and phasors. Networking owns packet protocols and Applied Cryptography owns channel authenticity. The case uses civilian synthetic telemetry. |
| Computational Geometry | Programming and vectors. Owns geometric predicates, constructions, spatial indexing, robustness and degeneracies. | Coordinate Systems supplies coordinate frames, Numerical Methods supplies floating-point diagnostics, and Graphics and GIS supply mesh and spatial-query applications. Refresh graph and tree concepts locally, with optional links to Algorithms. |
| Environmental Modeling & Engineering | Algebra, graph reading, basic statistics and programming. Owns quantitative watershed, atmospheric, ecological and transport models. | Physics supplies mass and energy balances, GIS supplies terrain and remote sensing, Numerical Methods owns discretisation and solver stability, and Statistics, M&S and VV&A supply uncertainty and validation. Optimization and Renewable Energy support decision trade-offs. |
| Game & Simulation Engine Architecture | Programming and vectors. Owns deterministic, real-time subsystem integration, the simulation and presentation boundary, and interactive execution. | M&S and Distributed Simulation supply model time and ordering. Software Architecture, Physics, Graphics, Concurrency and Software Performance supply subsystem preparation. Algorithms and Geometry provide optional links for pathfinding and spatial queries. |

Within the batch, optional preparation can point from Engines to Geometry and Algorithms, and from Geometry to Algorithms. Communications and Environmental Modeling have no new-course prerequisites. These links permit a path from general algorithms through spatial algorithms to real-time engines.

A fictional watershed and conservation area provide the environmental case. Communications can transmit synthetic gauge records, Geometry can index synthetic terrain, and an engine can display a model snapshot. Each example supplies stand-alone inputs. The [curriculum architecture](curriculum-architecture.md) and [standards and lab design brief](gemini-research.md) record the research and visual checks behind the workstreams. The engine's colony case has its own state, replay and validation contract. Both settings support instructional decisions from synthetic inputs. Operational prediction requires site observations and independent validation.

## Reusable Fieldbook patterns

- Radar sets the prose depth. The opening definition and echo timing lessons each have three concepts and two questions. Pulse and echo has four concepts and four questions, including pulse-width and repetition-rate experiments. I/Q has three concepts and three questions, with the phasor and spectrum explanation carrying the practice.
- [Sampling and aliasing](../../src/courses/digital-signal-processing/course.js), [link budgets](../../src/courses/rf-electromagnetic-engineering/course.js), [floating-point representation](../../src/courses/numerical-methods/course.js), [model time and stepping](../../src/courses/modeling-simulation/course.js), [terrain and spatial indexing](../../src/courses/gis/course.js), and [scene graphs and meshes](../../src/courses/gfx/course.js) supply terminology and precedent for the new examples.
- [StaticFigure](../../src/components/StaticFigure.jsx), [PlotKit](../../src/components/lab/PlotKit.jsx), [LabCard](../../src/app/LabCard.jsx) and [SourceDocuments](../../src/components/SourceDocuments.jsx) supply theme-aware figures, named controls, reset behaviour and expandable references. Models remain in pure course-owned modules with lazy renderers.
- The [browser course fixture](../../browser/fixtures/course-experience.js) exercises the course overview, links, search, scoring, saved completion, reference sheets and lazy media. [Catalog tests](../../test/catalog.test.js) check schema and KaTeX. The [catalog replay script](../batch-06/compare-catalogs.mjs) verifies identifiers and persisted records across revisions.

## Corrections carried forward

| Prior finding | Batch 10 action |
| --- | --- |
| Batch 7's prose shape passed compilation but failed the actual lesson view. | Run the renderer and follow every new lesson route. Include assessment feedback and source disclosures. |
| Batch 8's domain expansion exposed stale navigation assertions. | Check changed domain and landing counts from the integrated catalog and replay the frozen existing data. |
| Batch 9 added most orientation readings during integration. | Require an explanation-only opening and point-of-use preparation in every initial course plan, then validate their implemented order. |
| Primary-source inspection and link availability were conflated, and independent calculations uncovered implicit assumptions. | Record the inspected section and status, verify approximations and versions against primary materials, and add independent reference calculations and degenerate cases. |
| WebKit account and curator failures predated the course work. | Run both engines on the frozen target and record reproduced failures separately from Batch 10 changes. |
| Late media shifts and sticky headers affected narrow keyboard flows. | Wait for lazy media, exercise keyboard focus and reset at 320 px with larger text, and check real touch emulation and reduced motion. |
| Eager prose dominated initial startup cost even with lazy media. | Compare compressed entry bytes, fresh catalog load and the first lazy lesson load with the actual target. Inspect control interaction cost at bounded workloads. |

See the [expansion checkpoints](../course-expansion-checkpoint.md) and the [Batch 5](../batch-05/README.md), [Batch 6](../batch-06/README.md), [Batch 7](../batch-07/README.md), [Batch 8](../batch-08/README.md) and [Batch 9](../batch-09/README.md) reports.

## Baseline validation

Node 26.14.0, Playwright 1.65.2 and PostgreSQL 17.12. All **552 Node tests** passed with dedicated PostgreSQL databases. Type checking and the production build passed. All four database-backed account browser tests and the Node, private Worker and public Worker HTTP smoke checks passed. The main JavaScript entry is **6,724.59 kB**, or **2,278.60 kB gzip**. The first WebKit launch encountered Vite's same-project development lock while Chromium was using the detached checkout. Its separate server runs with the Vite command lock bypassed. All **437 baseline Chromium checks** passed with Chromium 159.0.8154.6. The second browser engine is WebKit 27.2.

WebKit passed **427 of 437** baseline checks. Seven failures recur from earlier reports: feedback and guest-import focus, curator-edit focus, and the curator suggestions page at 320, 390, 900 and 1,440 px. Three additional failures exercise the signed-in landing navbar's keyboard order at 320, 390 and 1,280 px on the fetched target. All ten reproduced in a focused serial rerun. This establishes the comparison set for the integrated WebKit regression.
