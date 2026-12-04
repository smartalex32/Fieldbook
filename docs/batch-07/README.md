# Batch 7 course expansion

## Repository preflight

Batch 7 starts from the clean account-backed platform head `a95b4ef`, with 34 registered courses and 692 lessons. The repository contains the courses recorded in the [Batch 2–6 integration history](../course-roadmap.md), including the five Batch 6 IDs `gfx`, `gis`, `emb`, `hpc`, and `os`. The original courses and first expansion are indexed in the roadmap and [expansion checkpoint](../course-expansion-checkpoint.md). The integration checkout uses `fieldbook/course-expansion-batch-7`.

The [Batch 5 handoff](../batch-05/README.md) and [Batch 6 retrospective](../batch-06/README.md#retrospective-and-suggested-batch-7-priorities) inform this expansion. Use primary sources to resolve version claims and retain separate evidence for synthetic checks, tool execution and physical validation. The Batch 6 follow-up records a lazy-loading failure on missing assets and small GIS tap targets. The current baseline includes subsequent platform and responsive layout changes.

The initial Node run passed 344 tests and skipped three suites that require dedicated PostgreSQL databases. The run with PostgreSQL 17.12 passed 367 tests. All four live platform browser tests passed. Type checking and production build passed. The eager JavaScript entry measured 4,580.31 kB, or 1,539.08 kB gzip. The catalog replay inventoried 1,160 bookmarks and 710 saved assessment records.

The frozen baseline passed all 265 Chromium tests. WebKit passed 259 of 265 on a separate server. The six reproducible failures concern focus restoration in account import and curator editing, and opening curator suggestions at four viewport sizes. These behaviours were already failing at `a95b4ef`. HTTP smoke passed for Node and the private and public Worker asset policies with an explicit PostgreSQL username in the local Hyperdrive connection string.

## Curriculum boundaries

| Workstream | Owns | Preparation and reuse |
| --- | --- | --- |
| Electrical Engineering Fundamentals | Lumped-circuit models, electronics, conversion and measurement. Uses virtual circuits and low-voltage educational examples. | Refresh Mathematics phasors and DSP sampling. RF Engineering extends circuit approximations to distributed waves. Embedded Systems explains digitiser configuration and firmware. Radar and EO/IR provide downstream signal-chain examples. |
| Robotics & Autonomous Systems | Civilian robotic bodies, sensing and localization, collision-free planning, behaviour and operational verification. | Coordinate Systems owns frame algebra, GNC the general closed-loop theory, Sensor Fusion estimator derivations, Embedded firmware, M&S model credibility, and Graphics scene geometry. |
| Software Performance Engineering | General application requirements, comparative measurement, profiling, bottleneck diagnosis, and validation under load. | Linux covers resource internals, Concurrency synchronisation semantics, Distributed Systems cross-service failure, Database Engineering query mechanics, HPC scientific scaling and numerical kernels, and Testing quality evidence. |
| Optimization & Operations Research | Decision modelling, solver choice, bounds and certificates, practical scheduling, allocation and uncertainty. | Mathematics and Numerical Methods own calculus, conditioning and numerical algorithms. Statistics supplies inference, AI/ML supplies model fitting, and M&S supplies experiment design. |
| Data Engineering | Recoverable batch and event processing, analytical data models, contracts, governed data and operational trade-offs. | Database Engineering owns transaction and index fundamentals, Distributed Systems message delivery, Networking transport, DevSecOps deployment evidence, AI/ML model evaluation and HPC parallel scientific I/O. |

Each course stands on prior published courses for optional refreshers. Sibling courses can serve as follow-up study. Electrical owns sensor conditioning and power conversion while Robotics owns actuator and sensor integration. Robotics uses graph search and configuration spaces for collision-aware motion while Optimization owns general mathematical formulations and solver bounds. Optimization models resource assignment and scheduling, and Performance measures the actual behaviour under load. Performance diagnoses latency, throughput and memory constraints, and Data Engineering applies the evidence to replay, partitioning and serving architecture. Data Engineering teaches the versioned data and provenance that make AI/ML experiments reproducible.

A synthetic environmental monitoring scenario can connect a low-voltage station, a civil survey robot, charging and visit schedules, event-time sensor aggregation, and a dashboard with a latency budget. Course exercises use self-contained fixtures.

## Integration ownership

Each course worktree owns its Node-importable manifest, content, lazy media, model tests and course plan. The integration checkout owns preparation links, registration, compatibility checks, browser flows and this report. Reuse StaticFigure, PlotKit, LabCard, SourceDocuments, native controls and the assessment routes. Prior examples such as covariance ellipses, queue backpressure, schedule grids, validation gates and sample quantisation offer teaching patterns and prerequisite links. Course models should state their own assumptions and be testable without React.

Claude Sonnet is assigned preliminary research and curriculum planning. Five independent Codex Sol worktrees own course authoring and implementation. Their first step is completing the plan and checking source or model details. The integration lead registered the five courses. Independent Codex technical reviews and author-independent Claude instructional reviews followed authoring. The [verification record](verification.md) captures the integration lead's independent calculations, tool checks, and primary documentation spot checks.

The five archived proposals come from Claude Sonnet's local commit `e6086df`. Each preserves the original retrieval date, inspected and blocked sources, proposed lesson IDs and verification register. The authors completed their own plans before implementation. Some started before the Claude handoff was available. Electrical Engineering and Robotics incorporated parts of the proposal during authoring. The final manifests keep their published-on-branch IDs and the course plans in the registration table describe the implemented sequences.

- [Electrical Engineering preliminary plan](preliminary/electrical-engineering-fundamentals-course-plan.md)
- [Robotics preliminary plan](preliminary/robotics-autonomous-systems-course-plan.md)
- [Software Performance preliminary plan](preliminary/software-performance-engineering-course-plan.md)
- [Optimization preliminary plan](preliminary/optimization-operations-research-course-plan.md)
- [Data Engineering preliminary plan](preliminary/data-engineering-course-plan.md)

| Workstream | Author commit | Integration commit |
| --- | --- | --- |
| Electrical Engineering | `69693e6` | `6352454` |
| Robotics | `d5930a9`, review follow-up `d405697` | `969dd69`, `b3b6ad5` |
| Software Performance | `da61557`, review follow-up `e3af8df` | `272ea23`, `a80fd4d` |
| Optimization | `08fc3b2`, review follow-up `4e62a4e` | `8a327ea`, `f99f433` |
| Data Engineering | `b9e64e1`, review follow-up `30ba535` | `cd6f5ea`, `7fac37b` |

Codex Sol integrated the catalog and owned shared component, application and browser-test changes. The two independent Codex technical reviews used separate worktrees. Two further Codex worktrees reviewed repository standards and acceptance coverage from `48b1307`. Claude Sonnet independently reviewed instructional quality. Codex authors supplied preliminary source and curriculum work where Claude’s handoff arrived after their planning checkpoint. Gemini was excluded from provider assignments.

## Registered courses

| Course | Groups | Units | Lessons | Figures | Labs | State |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| [Electrical Engineering Fundamentals](../electrical-engineering-fundamentals-course-plan.md) | 3 | 6 | 20 | 14 | 5 | Registered. Independent technical and instructional findings addressed. |
| [Robotics & Autonomous Systems](../robotics-autonomous-systems-course-plan.md) | 3 | 6 | 27 | 6 | 4 | Registered. Independent technical and instructional findings addressed. |
| [Software Performance Engineering](../software-performance-engineering-course-plan.md) | 3 | 7 | 19 | 9 | 4 | Registered. Independent technical and instructional findings addressed. |
| [Optimization & Operations Research](../optimization-operations-research-course-plan.md) | 3 | 8 | 24 | 2 | 4 | Registered. Independent technical and instructional findings addressed. |
| [Data Engineering](../data-engineering-course-plan.md) | 3 | 7 | 19 | 9 | 4 | Registered. Technical and instructional review underway. |
| **Batch total** | **15** | **34** | **109** | **40** | **21** | **39 courses and 801 lessons across Fieldbook** |

The batch contains 148 scored assessments, including one check per lesson, one per unit and five capstones. Figure counts refer to lesson-level illustrations. Lab counts refer to distinct registered activities.

Electrical Engineering and Software Performance passed 13 integrated Chromium and 13 WebKit tests at desktop and 320 px widths in both themes, including direct navigation, prerequisite links, curriculum search, keyboard controls, capstone feedback and progress. The integrated tests exposed a Software Performance lesson rendering error. The lesson application notes now use the manifest's Markdown string format, and the Batch 7 manifest test checks prose field types. The compatibility replay passed all 1,160 prior bookmarks and 710 assessment records after registration.

The registered snapshot passed 409 PostgreSQL-backed Node tests, type checking, the production build, four live platform browser tests, and the Node/private Worker/public Worker HTTP smoke checks. After the lab accessibility refinements, all 39 Batch 7 Chromium checks passed against the production build and axe-core 4.14.1 found zero automated violations across 164 views. The scan covered the overview, reference, expanded Sources, capstone and one route per distinct lab at 320 and 1,280 px in both themes.


## Release validation

The integrated release candidate at `7fac37b` passed all 413 Node tests with fresh PostgreSQL databases, type checking and production compilation. The four live platform browser checks and the Node, private Worker and public Worker smoke checks passed on the same code. The production build includes both downloadable Software Performance capstone files. The eager entry is 5,100.39 kB, or 1,721.17 kB gzip, compared with 1,539.08 kB gzip at preflight. Lesson media remains on demand. The existing bundle-size and Lucide module-directive warnings remain.

## Curriculum sources and deferred depth

| Course | Curriculum anchors actually inspected | Depth deferred |
| --- | --- | --- |
| Electrical Engineering | MIT 6.002 syllabus, calendar and lecture index. OpenStax *University Physics Volume 2* chapter and section outlines. MIT power notes and device documentation support specific examples. | Detailed device design, power-system protection, instrument certification, EMC compliance and physical bench checks. |
| Robotics | Lynch and Park's *Modern Robotics* contents and selected sections. MIT *Robotic Manipulation* outline and supporting chapters. LaValle supports planning and UPC documents the standard DH convention. | Formal safety certification, hardware and middleware qualification, large-scale SLAM and full 3D contact or motion stacks. |
| Software Performance | CMU 18-687 syllabus and Gregg's publisher table of contents and accessible excerpt. Official language, runtime and tool documentation supplies procedure-level evidence. | Linux capture permission and stack unwinding on a target, OS internals and production workloads. HPC retains scientific scaling and kernels. |
| Optimization | MIT 15.053 lecture plan and Boyd and Vandenberghe's *Convex Optimization* contents and selected sections. Official solver documentation verifies status and API claims. | Large-scale algorithm implementation, detailed convergence proofs, and production solver and data-model assurance. |
| Data Engineering | Berkeley DATASCI 204 public curriculum, the *Fundamentals of Data Engineering* chapter outline, and ten CMU 15-445/645 lecture notes cross-checked against the Fall 2025 schedule. Engine and format claims have separate versioned specifications and experiments. | Engine internals, cluster failover, external transactional sinks and production governance approval. |

## Shared implementation changes

Registration uses the existing catalog and generated server index. Each course loads its media on demand and uses the existing lesson, assessment, reference and progress routes. Two semantic app changes address the automated accessibility scan. The workspace header supplies a landmark for the navigation toggle, theme switch and account controls. Scrollable Markdown tables retain their keyboard focus and label as groups, avoiding repeated landmarks on reference pages.

## Technical review and resolutions

| Scope | Verification performed | Corrections |
| --- | --- | --- |
| Electrical Engineering | Independent Codex review recalculated worked examples and 41 keyed items. A separate integration matched all 46 RLC lab resistances. The review reproduced 20 Ω critical damping, 124.26 Hz and 203.84 Hz half-power points, and the capstone’s filter, timing and ADC values. | The RLC question specifies zero initial voltage and current. The ADC question distinguishes reducing the analogue interferer from eliminating the alias. |
| Software Performance | Independent Codex review checked 43 keyed items and 180 FIFO control combinations against a separate event simulation. It ran Python, C++, Node, Java/JFR, DOM, SQLite and React exercises. The integration lead reran the revised Python and Java snippets. | The reference distinguishes amortised batch service cost from item response time. The React exercise resets the start state between trials. The cache replay labels assigned costs and logical timestamps. Python captures both clocks before printing. Java prints batch start instants beside monotonic durations. |

| Robotics | Independent matrix composition, 360 inverse-arm/Jacobian checks, 256 independent breadth-first search comparisons, and recalculation of the control, localisation and trajectory examples. | Cited the taught standard DH convention and added a nonzero twist example. Fixed occupied-set distance and predictive likelihood language. Linked the capstone route and observation frames and added text route cells. |
| Optimization | Independent LP vertex, dual and KKT calculations, 70 enumerated workshop fixtures, Pareto comparisons and tournament bound. SciPy HiGHS, OR-Tools, Pyomo and paired Monte Carlo examples ran locally. | The storage exercise now compares two stated endpoint policies and allows intermediate charge decisions in its continuous model. |
| Data Engineering | Independent reviewer ran JSON, DuckDB, PyArrow, Avro, dbt, Spark 4.0.1 and Kafka 4.1.2 cases. Spark reached the close boundary and exercised a late event and equality case. Kafka aborted one output and offset transaction, then replay committed one output and the next offset. | The worker uses committed reads, transaction-owned offsets and documented retry or close behaviour. The lab rejects invalid sequence identities. A runnable versioned correction changes the mean from 294 K to 296 K, and retry retains 296 K across three readings. |

The [technical verification record](verification.md) includes additional independent reference cases. IEC and ISO catalogue checks establish public scope and edition. Live Linux profiling, safety conformance and native screen-reader evaluation remain separate from this evidence. Human subject-matter approval is pending.

## Implementation and curriculum review

- **Instructional review.** Electrical Engineering added quantitative device, filter, bandwidth, slew, ripple and ADC material. Its capstone now states where the reference error enters and asks for residual aliased amplitude. Software Performance now publishes a runnable scan/index benchmark, versioned input and correctness oracle. It includes a scheduled single-worker replay, portable profiling and more exercise depth. The fixture establishes local workload evidence. Application or fleet capacity needs a representative target workload.
- **Robotics instructional follow-up.** The arm lab now visualises both Jacobian columns, including lost directions. The course adds statics, clearer footprint and discretisation evidence, frame and arm transfer practice, and a scoped stop-and-separation case. Zero failures in 30 independent synthetic runs yields a 9.5% upper bound under the stated binomial model. The capstone binds the route, map, mission clock and arm reach to the same fixture.
- **Optimization instructional follow-up.** Added runnable setup at first use, more worked examples for sensitivity, flow, search, tournaments and queues, and a technician roster with a priced disruption in the capstone. Separate enumeration confirmed 5 h and 7 h nominal optima and a 30-credit recourse witness covering both room and staff extensions. The plan identifies specialist topics left for later study.
- **Standards review.** Corrected the Sensors navigation expectation, added text output for the loaded divider, fixed portable arrowhead colour and duplicate SVG marker IDs, and improved small-screen plot labels. The Robotics frame chart identifies the sensor by shape, and the Optimization chart uses coefficients from the solver model.
- **Acceptance review.** The Robotics capstone defines its map from the route grid to the frame used by the observation. Both Robotics route geometry and Electrical overshoot have text equivalents. The Data Engineering follow-up added the CMU curriculum cross-check and a concrete, replayable correction fixture.

The remaining instructional review covered the whole Robotics, Optimization and Data Engineering manuscripts, plans, assessments, media and models. The reviewer recalculated the keyed examples and exercises and replayed the pure model cases. Of 80 source URLs, 74 responded to the review check. The publisher and three ISO pages denied that automated request, and two SciPy requests timed out. The course plans and integration verification record distinguish those access results from the public catalogue, source and API text inspected in separate checks.

## Learning paths

- **Build a monitoring station.** Start with electrical sensing and low-voltage supply budgets, then use DSP and Embedded Systems to configure acquisition and preserve units and timing. Data Engineering carries those measurements through validation, recovery, history and analytical serving.
- **Survey the environment.** Coordinate Systems, Sensor Fusion and GNC prepare learners for Robotics. Use Robotics to plan and verify a local route, then Optimization to allocate charging time, visits and shared instruments across a whole mission.
- **Serve trustworthy readings on time.** Database Engineering and Distributed Systems supply query and delivery foundations. Data Engineering defines freshness and replay guarantees. Software Performance measures whether the analytical endpoint and dashboard meet their budgets under a realistic load.
- **Evaluate decisions with evidence.** Applied Mathematics and Numerical Methods lead into Optimization. Modeling & Simulation and Software Testing help distinguish a feasible plan, a solver certificate, and evidence that the plan meets engineering needs.

## Retrospective

Agreeing on course boundaries and optional preparation links let all five authors work independently. The preliminary research and independently inspected sources serve different needs. Research offers candidate sequences and references, while author-side source checks tie claims to the exact examples, versions, and assumptions in use. Keep a dated research handoff and record departures once the course is implemented.

The integrated browser suite caught a prose field mismatch that did not fail manifest import or production compilation. Exercise the actual lesson document, its interactive outputs, and published routes early. Use frozen checkouts and separate ports for concurrent regression runs. This made it possible to distinguish six existing WebKit failures in the account and curator UI from batch regressions.

## Recommended Batch 8 priorities

1. **Power Systems Engineering.** Build on balanced AC circuits, transformers, losses, protection concepts and network models.
2. **Renewable Energy Engineering.** Connect conversion and storage to uncertainty, dispatch and system-level trade-offs.
3. **Observability & Reliability Engineering.** Extend performance budgets and pipeline health checks into telemetry, incident response, release signals and service-level evidence.
4. **Physics for Engineers.** Give mechanics, energy, waves and fields a shared preparation path for electrical and robotic systems.
5. **Data Visualization & Analysis.** Teach uncertainty-aware interpretation of validated analytical datasets, with accessible graphics and reproducible analytical provenance.
