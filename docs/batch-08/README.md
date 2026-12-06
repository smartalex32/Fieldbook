# Batch 8 course expansion

Integration branch `fieldbook/course-expansion-batch-8` · 5 December 2026

## Repository preflight

Batch 8 uses the separate integration worktree `Fieldbook-batch-8` and branch `fieldbook/course-expansion-batch-8`, based on `origin/main` at `8c87b56`. The existing Radar branch was at `75cc012`, 14 commits behind its own remote, with tracked and untracked feedback and platform changes. The integration worktree started clean. The baseline includes the five [Batch 7 courses](../batch-07/README.md#registered-courses), giving Fieldbook 39 courses and 801 lessons before Batch 8 registration.

The [Batch 5 handoff](../batch-05/README.md), [Batch 6 retrospective](../batch-06/README.md#retrospective-and-suggested-batch-7-priorities) and [Batch 7 report](../batch-07/README.md) informed the preflight. Baseline regression runs use the README commands. Mathematical checks, software runs and physical evidence each support different verification claims.

The PostgreSQL 17.12 run passed all 421 Node tests. The full Chromium baseline passed all 313 tests. Type checking, production compilation, and all four live account and learning-path browser tests passed. Node, private Worker and public Worker HTTP smoke checks passed. The build's eager entry was 5,191.63 kB, or 1,754.35 kB gzip. The catalog replay recorded 1,368 bookmarks and 858 assessment records across the 39 courses. WebKit passed 306 of 313 tests. The seven failures on the frozen baseline concern focus after feedback, focus after guest progress review, focus during curator editing, and opening curator suggestions at four widths. A serial recheck of the account and curator specs reproduced all seven.

The machine ran out of disk space during the first baseline browser and Worker runs. The initial WebKit process exited on ENOSPC and the Worker build could not write its sourcemap. Clearing npm's regenerable download cache freed about 6 GB. WebKit and Worker baselines were restarted.

## Course boundaries and prerequisites

| Course and reserved ID | Owns | Preparation and reuse |
| --- | --- | --- |
| Power Systems Engineering · `power-systems-engineering` | Electrical network representations, AC system behaviour, grid operations, protection and stability | Electrical Engineering for phasors and transformers, Numerical Methods for nonlinear solvers, Optimization for constrained decisions, M&S for model credibility, Distributed Simulation for time coordination, HPC for computational scale |
| Renewable Energy & Energy Storage · `renewable-energy-engineering` | Renewable generation, storage technology, energy balances, dispatch and sizing | Electrical Engineering for conversion, Statistics for forecasts, Optimization for dispatch constraints, M&S for reproducible studies. Power Systems is optional study for network limits and islanding. |
| Applied Cryptography · `applied-cryptography` | Primitives, trust, keys and safe cryptographic implementation | Applied Mathematics for discrete arithmetic, Security+ for controls, Networking for transport, Distributed Systems for service trust, DevSecOps for artifact provenance |
| Observability & Reliability Engineering · `observability-reliability-engineering` | Telemetry, production diagnosis, reliability targets, mitigation and recovery | Linux for resource behaviour, Software Performance for profiling, Distributed Systems and Networking for dependencies, Data Engineering for pipeline health, Containerization for deployment. Database Engineering and DevSecOps provide additional context. |
| Generative AI & Agentic Systems · `generative-ai-agentic-systems` | Inference and serving, prompt and context engineering, retrieval, agent architecture and AI-specific evaluation | AI/ML for model foundations, Statistics for evaluation evidence, Data Engineering and Database Engineering for retrieval inputs, Software Architecture for interfaces, HPC for execution resources, Security+ for permission boundaries |

Preparation is nonblocking. A fictional renewable-powered research station provides a shared setting when it helps learners connect network state, energy schedules, authenticated readings, service telemetry and AI-assisted analysis. Each course's exercises use self-contained fixtures.

## Registered curriculum

| Course plan | Groups | Units | Lessons | Figures | Labs | Scored assessments | Scored items |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Power Systems Engineering](../power-systems-engineering-course-plan.md) | 3 | 7 | 23 | 12 | 7 | 31 | 52 |
| [Renewable Energy & Energy Storage](../renewable-energy-engineering-course-plan.md) | 3 | 6 | 18 | 5 | 5 | 25 | 40 |
| [Applied Cryptography](../applied-cryptography-course-plan.md) | 3 | 6 | 20 | 8 | 6 | 27 | 42 |
| [Observability & Reliability Engineering](../observability-reliability-engineering-course-plan.md) | 3 | 7 | 18 | 3 | 6 | 26 | 41 |
| [Generative AI & Agentic Systems](../generative-ai-agentic-systems-course-plan.md) | 3 | 7 | 22 | 5 | 8 | 30 | 40 |
| **Batch 8** | **15** | **33** | **101** | **33** | **32** | **139** | **215** |

The original Batch 8 integration had 44 registered courses and 902 lessons. Figure counts refer to static lesson illustrations. Labs are counted once per registration. Scored assessments include 101 lesson checks, 33 unit reviews and five capstones.

## Implementation and integration

Course workers own manifests, content, figures, labs, plans and model tests. The integration lead owns registration, preparation links, persisted ID compatibility and browser checks. The five courses reuse Fieldbook’s lazy media, StaticFigure, PlotKit, LabCard, SourceDocuments and assessment flows. Shared application changes consist of the course registry and optional preparation links. The integration also extends the published ID fixture and uses the existing coverage and download components. AC and frequency-response labs in Electrical Engineering, schedule and feasibility labs in Optimization, the queue and capstone fixtures in Software Performance, and data-quality and retrieval preparation in Data Engineering provide teaching patterns.

Claude Sonnet 5.5 began preliminary research in two T3 worktrees. Both runs ended when the volume ran out of capacity, before either wrote a plan. The handoff included Power Systems source candidates, candidate tool versions requiring confirmation, and computing prerequisites. Codex took over independent primary-source checks and course planning before each implementation. Gemini had no assignment. An independent Codex reviewer checked public standards and version-sensitive sources in parallel with the course workers. See the [standards review](standards-review.md) and [integration verification](verification.md).

### Power Systems Engineering

The [course plan](../power-systems-engineering-course-plan.md) cross-checks MIT OpenCourseWare and IIT Kharagpur/NPTEL. The Cedar Research Station capstone connects AC loads, network solutions and control assumptions to a feeder and island study. The teaching models cover balanced and unbalanced three-phase waveforms and phasors, an interactive one-line, power compensation, loading, two-bus flow, frequency dynamics and island screening. The plan distinguishes model verification from measured behaviour, standards conformance and validation of a larger network.

The [independent review](reviews/power-systems-engineering.md) reproduced all 52 original assessment keys and swept 264 power-flow lab configurations. It found 211 real-equilibrium cases, and Newton selected the upper branch in all of them. Gauss–Seidel hit its iteration limit in three feasible settings. The revision adds a net generator-Q example, names the assumptions behind the island’s active and reactive dispatch, reports separate power and steady-frequency outcomes, and supplies a worked co-simulation exchange. Cumulative unit questions link electrical quantities and engineering decisions. The integration lead also ran an external AC and DC solver cross-check. [Technical verification](verification.md#local-solver-and-instrumentation-cross-checks)

### Renewable Energy & Energy Storage

The [course plan](../renewable-energy-engineering-course-plan.md) cross-checks a Cambridge engineering textbook and Arizona State University's EEE 498 syllabus. The registered course has three groups, six units, 18 lessons, five static figures and five interactive labs. It includes 18 lesson checks, six unit reviews and a microgrid project with four design candidates and two reproducible dispatch traces. The course worker planned and authored it in a Codex Sol worktree. The integration lead added a charge-current lab and used the requested course title with the reserved course ID.

Independent exact-fraction replay agreed with the capstone's stress shortfalls of 7.20, 0.99, 0.00 and 0.00 kWh for candidates A through D. Among the candidates meeting demand in both traces, 10 kW of PV, 4 kW of wind and 24 kWh of usable storage had the lowest present cost at 28,498.87 synthetic credits and an embodied inventory of 10,160 kg CO₂e. The exercise ranks those candidates under its stated model, load, weather and cost assumptions.

All eight scoped browser checks passed against the Chromium production build and the WebKit development build. They covered all 18 lesson routes at 320 and 1,280 px in both themes, scoring, persistence, source navigation and keyboard-controlled lab outputs. The production axe-core scan found no violations across 36 course views. All 124 recorded tab stops were reachable across the tested configurations, and 56 range endpoints and their resets produced no invalid readouts or overflow. The integration lead inspected the lesson at desktop width and the lab at 320 px in the shared browser.

The [independent renewable-energy review](reviews/renewable-energy-engineering.md) reproduced 27 dispatch cases and verified the original 40 assessment keys. The integration revision gives each unit a cross-lesson problem, works a reserve decision from forecast errors, and supplies a capstone ledger starter. It also corrects the clipping diagram, names the PV capacity boundary, states the flywheel energy difference in squared speeds, and aligns the cost question with its present-value comparison.

### Applied Cryptography

The [course plan](../applied-cryptography-course-plan.md) maps two textbook curricula, primary specifications and standards updates to 20 lessons across three groups and six units. The registered course has eight figures, six labs, 42 scored questions across 27 assessments, and a signed-reading capstone. Verification reproduced the inverse of 7 modulo 26, the transition to a non-invertible 6, HMAC and HKDF RFC vectors, a published AES-GCM vector, and the capstone’s three Web Crypto signature outcomes.

The [independent review](reviews/applied-cryptography.md) also reproduced the RFC Argon2id vector and an ML-KEM-768 encapsulation round trip, and checked course sequencing and assessment design. The integration revision distinguishes new-protocol TLS defaults from the remaining TLS/DTLS 1.2 profile, dates the NIST PQC transition, separates legacy record processing and new protection, and distinguishes algorithm validation, module validation and deployed controls. The AEAD lab verifies the same sealed record twice with different header inputs. Chromium released five bytes for the authentic header and zero for the mismatched header. The capstone calls for a two-hop design, a replay ledger and a concrete, testable backup and rollback plan.

### Observability & Reliability Engineering

The [course plan](../observability-reliability-engineering-course-plan.md) compares the Google SRE book with the Microsoft Azure Well-Architected reliability checklist. Primary documentation establishes trace propagation, sampling and histogram semantics. The capstone replays a synthetic station readings service under CPU, memory, network, database and dependency faults. In the dependency scenario p95 alone stays at 80 ms as good outcomes drop from 100/100 to 80/100. The published runner, model and oracle provide reproducible before-and-after cases.

The [independent review](reviews/observability-reliability-engineering.md) reproduced reliability, burn, latency and queueing arithmetic and all 12 original replay runs. Its deliberately incorrect memory signal exposed a gap in the original oracle. The revision verifies the offered schedule and exact fresh readings, joins the log to the expected span, and checks separately sampled resource evidence for healthy and affected windows. Unit reviews combine skills, and the release rubric distinguishes paper recovery timings from a restore drill. Histogram examples now require aligned coverage and the exact bucket bound on each participating source. The integration lead also ran a local OpenTelemetry propagation test. [Technical verification](verification.md#local-solver-and-instrumentation-cross-checks)

### Generative AI & Agentic Systems

The [course plan](../generative-ai-agentic-systems-course-plan.md) cross-checks Stanford CS336 and Berkeley's LLM Agents syllabus. The registered course has three groups, seven units, 22 lessons, five figures and eight labs. It builds on the existing AI/ML material and applies inference, retrieval and controller decisions to a fictional bench knowledge assistant. The capstone includes a starter ledger, revision-bound evidence, denial and restart cases, and a scored check of deployment decisions.

The [independent review](reviews/generative-ai-agentic-systems.md) recalculated cache, ranking and evaluation cases and ran the offline fixtures. The integration revision retested the 90% top-p threshold retaining exactly two tokens, normalises verified response and failure cases, rejects malformed legacy MCP parameters, and charts the in-flight record before dispatch. The lesson contrasts MCP 2026-07-28 with the older offline fixture, distinguishes A2A's 1.0 protocol from its v1.0.1 release, and cites versioned vLLM cache controls. The production Sources view exposes the offline JavaScript and Python examples as downloads. Hosted and local model adapter evidence comes from injected responses. Live inference and networked MCP/A2A execution await separate evaluation.

## Final validation

### Maintainability review

Validation ran on Node 26.14.0, Playwright 1.65.2 and PostgreSQL 17.12. The catalog validates course ownership, prerequisites, lesson order and scoring data. The published identifier fixture now records the five new courses and the replay preserves all prior 39 course IDs, 801 lesson IDs, 1,368 bookmarks and 858 saved assessment records. The new courses own their local models and lazy media. The Sources views use the existing source document renderer and publish the executable examples as downloads. The production eager JavaScript entry is 5,666.94 kB uncompressed and 1,919.64 kB gzip, compared with 5,191.63 kB and 1,754.35 kB at baseline. Vite continues to flag the entry for its size.

| Check | Result |
| --- | --- |
| Node and PostgreSQL integration suite | 477 passed, zero skipped |
| TypeScript and Vite production build | Passed |
| Runtime HTTP smoke | Node, private local Worker and public local Worker passed |
| PostgreSQL browser flows | Four passed on a fresh test database. The initial run timed out while waiting for the last lesson to sync in the existing guest-to-account learning-path case. The same case and the other three passed on rerun. |
| Batch 8 against production | 42 Chromium checks and 42 WebKit checks passed |
| Full Chromium development regression | 355 passed |
| Full WebKit development regression | 348 passed. All seven failures match the frozen account and curator baseline. |

### Desktop acceptance

At 1,280 px in both themes, the browser checks traversed every new lesson and its fixture, including prerequisites, search results, glossary focus, expanded figures, unit and capstone scoring, saved progress, missed-question links and Sources. They exercised pointer and keyboard interaction through the learner routes. The shared-browser inspection included station diagrams, lab readouts and the assessment path.

### Mobile acceptance

At 320 px in both themes, the browser checks exercised the same curriculum, media and reference routes and verified that content fit the viewport. Supported browser input covered keyboard-operated sliders and toggles, named controls and dismissal of expanded figures. Chromium Pixel 7 emulation at 412 × 839 px and WebKit iPhone 13 emulation at 390 × 664 px passed 20 touch interactions and resets, covering a lab in every course in both themes. Physical devices and assistive-technology sessions remain untested.

### Adversarial UI testing

Boundary checks covered the minimum and maximum slider settings, resetting controls, figure expansion, 200% text sizing, missing or rejected data, and interrupted or denied tool flows within the teaching fixtures. The mobile check identified small axis labels in two power plots. The course enlarges labels and ticks in its square plots at narrow widths while preserving their geometry. The final scan covered 208 production views with zero axe-core 4.14.1 violations, all 612 recorded lab tab stops reachable and 232 slider endpoint checks with valid readouts and resets. The new three-phase lab reproduced balanced neutral current of 0.00 A, 10.00 A with phase C current set to zero and 5.00 A with phase C set to 15 A. In both themes and widths, keyboard interaction also changed the switched one-line’s accessible description.

The first full Chromium regression surfaced four stale assertions for a six-domain catalog. The updated navigation test verifies that the seventh domain is Energy & environment and checks its route. The six WebKit navigation checks passed in the development server after that correction. Static previews were used for learner content. WebKit timed out connecting to the Vite production listener, so the production run used a separate loopback static server with an empty public configuration response. Platform account behaviour was verified through the dedicated PostgreSQL browser suite and local runtime smoke tests.

## Coverage and deferred depth

Each course has a Foundations, Applied and Advanced sequence with objectives, worked practice, a glossary and reference, a source-backed coverage map, cumulative checks and a capstone. Course plans mark inspected sources, partial inspection and unresolved or inaccessible references. The standards review records the date and scope of the current source checks. Public IEEE and IEC catalogue inspection supports edition and scope. Clause-level application requires access to the relevant text.

| Course | Implemented scope | Deferred specialist work |
| --- | --- | --- |
| Power Systems | AC and three-phase quantities, machines, transformers, lines, balanced and asymmetric fundamentals, network equations, AC/DC flow, dispatch, control, stability, faults, protection, contingencies and grid-edge modelling | Detailed converter and winding design, EMT and harmonics, site protection coordination and a coupled HELICS/GridPACK/OpenDSS validation |
| Renewable Energy | Solar, wind, hydro, ocean, geothermal and biomass conversion, battery and other storage, forecasts, dispatch, system sizing, economics and lifecycle trade-offs | Bankable site yield, detailed thermal and fluid design, jurisdictional tariffs and permitting, and lifecycle conclusions from real inventories |
| Applied Cryptography | Mathematics, primitives, authenticated encryption, identity and key agreement, TLS, storage, lifecycle, assurance and PQ migration | Specialist proofs, threshold and multiparty constructions, formal protocol verification, hardware validation and implementation-specific leakage measurements |
| Observability | Instrumentation, metric and trace semantics, SLOs, diagnosis, reliability and recovery, platform deployment and synthetic fault replay | Skewed multi-region load redistribution, full autoscaling policy experiments, live Collector/Grafana/Prometheus validation and executed restore drills |
| Generative AI | Generation, inference resources, serving, retrieval, context, tools, bounded agents, coordinated review, evaluation and restricted deployments | Trainer and kernel implementation, model-specific benchmarking, live multi-provider inference and MCP/A2A interoperability trials |

## Implementation and review assignments

| Workstream | Codex author plan / implementation | Independent Codex review |
| --- | --- | --- |
| Power Systems | `be53839` / `50ad980` | [Review](reviews/power-systems-engineering.md) |
| Renewable Energy | `64f86dc1` / `c1e96880` | [Review](reviews/renewable-energy-engineering.md) |
| Applied Cryptography | `82b16811` / `1f98ea34` | [Review](reviews/applied-cryptography.md) |
| Observability | `da1fc7d` / `84941c6` | [Review](reviews/observability-reliability-engineering.md) |
| Generative AI | `f082220` / `f158d24` | [Review](reviews/generative-ai-agentic-systems.md) |

The commit pairs identify the workers’ isolated checkouts. The lead integrated the plans, content and review records on the Batch 8 branch and resolved findings there. The [standards review](standards-review.md) was also independent of the authors. All five course reviews and integration verification are AI work. Human subject-matter approval remains pending for each course, especially for protection and interconnection, storage safety and field assumptions, cryptographic deployment, recovery procedures and model deployment claims.

## Cross-course learning paths

- Start with AC power in Electrical Engineering, then compare network loading and island stability in Power Systems with generation and storage sizing in Renewable Energy. Use Numerical Methods or Optimization to reproduce one solved decision.
- Use the renewable station’s recorded readings as the setting for Applied Cryptography’s signed-reading capstone. Move to Observability’s independent workload fixture to define freshness and reliability, then evaluate how stale or missing evidence should appear to the Generative AI assistant.
- Pair Distributed Systems tracing and Software Performance with the Observability incident exercise, then use the Generative AI course to compare a deterministic incident checklist with an evaluated, read-only assistant.

These are suggested study sequences. The catalog links resolve independently, and there is no required cross-course cycle.

## Retrospective and suggested Batch 9 priorities

The disk-pressure recovery preserved the five isolated implementation workstreams. Plan-first commits and independent reviews gave integration a traceable basis for resolving sign conventions, current standards, fixture assumptions and assessment quality. The review mutation on memory evidence was especially valuable because matching aggregate outcomes alone allowed an incorrect causal signal to pass. The two-bus analytic solution and the separate dispatch, crypto and AI reference fixtures provided comparable checks with inexpensive local runs. Versioned links proved particularly important when the documentation and release listings disagreed.

For a future batch, prioritise the catalog backlog in this order.

1. **Engineering Economics** for discounting, uncertainty and verifiable decision models that build on renewable-system sizing.
2. **Infrastructure & Cloud Architecture** and **Kubernetes & Orchestration** for deployment trade-offs and a version-pinned observability exercise.
3. **Secure Software Engineering** for defensive design, trust boundaries and artifact verification across the cryptography and AI learning paths.
4. **Data Visualization & Analysis** for uncertainty, engineering dashboards and the interpretation of telemetry and evaluation results.

Schedule human review and maintenance of the version-sensitive examples alongside any approved expansion. Batch 9 work has not started.

## Renewable energy and storage follow-up

The renewable-energy course grew from 18 to 31 lessons with two new units and two interactive labs. It now includes dedicated engineering coverage of land-based and offshore wind, photovoltaics and solar process heat, conventional and engineered geothermal, wave and other marine energy, and run-of-river, reservoir and pumped hydro. The new storage unit covers lithium and sodium chemistries, lead-acid, flow and metal–air batteries, gravity, flywheels, supercapacitors, compressed and liquid air, thermal storage, hydrogen, and multi-day sizing. The course retains its existing research-station capstone and published IDs. The extended Fieldbook catalog has 44 courses and 915 lessons. [Expanded course plan](../renewable-energy-engineering-course-plan.md) · [Source notes](../renewable-storage-source-notes.md)

The extension passed 478 PostgreSQL-backed Node tests, type checking and the production build. Nine course-specific production browser checks passed in each of Chromium and WebKit, covering all 31 routes at 320 and 1,280 px in both themes. Touch emulation exercised an outage control, reset and Sources on Chromium Pixel 7 and WebKit iPhone 13 in both themes. Across 44 production views, axe-core reported zero violations. All 180 lab tab stops were reachable and 88 slider endpoints and resets produced valid readouts. These checks address the follow-up, with the full repository browser results recorded above for the original integration.
