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

## Registered courses

| Course | Groups | Units | Lessons | Figures | Labs | State |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| [Electrical Engineering Fundamentals](../electrical-engineering-fundamentals-course-plan.md) | 3 | 6 | 20 | 14 | 5 | Registered. Technical and instructional review underway. |
| [Robotics & Autonomous Systems](../robotics-autonomous-systems-course-plan.md) | 3 | 6 | 27 | 6 | 4 | Registered. Technical and instructional review underway. |
| [Software Performance Engineering](../software-performance-engineering-course-plan.md) | 3 | 7 | 19 | 9 | 4 | Registered. Technical and instructional review underway. |
| [Optimization & Operations Research](../optimization-operations-research-course-plan.md) | 3 | 8 | 24 | 2 | 4 | Registered. Technical and instructional review underway. |
| [Data Engineering](../data-engineering-course-plan.md) | 3 | 7 | 19 | 9 | 4 | Registered. Technical and instructional review underway. |
| **Batch total** | **15** | **34** | **109** | **40** | **21** | **39 courses and 801 lessons across Fieldbook** |

Electrical Engineering and Software Performance passed 13 integrated Chromium and 13 WebKit tests at desktop and 320 px widths in both themes, including direct navigation, prerequisite links, curriculum search, keyboard controls, capstone feedback and progress. The integrated tests exposed a Software Performance lesson rendering error. The lesson application notes now use the manifest's Markdown string format, and the Batch 7 manifest test checks prose field types. The compatibility replay passed all 1,160 prior bookmarks and 710 assessment records after registration.


## Shared implementation changes

Registration uses the existing catalog and generated server index. Each course loads its media on demand and uses the existing lesson, assessment, reference and progress routes. Two semantic app changes address the automated accessibility scan. The workspace header supplies a landmark for the navigation toggle, theme switch and account controls. Scrollable Markdown tables retain their keyboard focus and label as groups, avoiding repeated landmarks on reference pages.

## Technical review and resolutions

| Scope | Verification performed | Corrections |
| --- | --- | --- |
| Electrical Engineering | Independent Codex review recalculated worked examples and 41 keyed items. A separate integration matched all 46 RLC lab resistances. The review reproduced 20 Ω critical damping, 124.26 Hz and 203.84 Hz half-power points, and the capstone’s filter, timing and ADC values. | The RLC question specifies zero initial voltage and current. The ADC question distinguishes reducing the analogue interferer from eliminating the alias. |
| Software Performance | Independent Codex review checked 43 keyed items and 180 FIFO control combinations against a separate event simulation. It ran Python, C++, Node, Java/JFR, DOM, SQLite and React exercises. The integration lead reran the revised Python and Java snippets. | The reference distinguishes amortised batch service cost from item response time. The React exercise resets the start state between trials. The cache replay labels assigned costs and logical timestamps. Python captures both clocks before printing. Java prints batch start instants beside monotonic durations. |

The [technical verification record](verification.md) includes additional independent reference cases. IEC and ISO catalogue checks establish public scope and edition. Live Linux profiling, safety conformance and native screen-reader evaluation remain separate from this evidence. Human subject-matter approval is pending.
