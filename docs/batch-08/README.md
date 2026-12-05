# Batch 8 course expansion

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
| [Power Systems Engineering](../power-systems-engineering-course-plan.md) | 3 | 7 | 23 | 12 | 6 | 31 | 52 |
| [Renewable Energy & Energy Storage](../renewable-energy-engineering-course-plan.md) | 3 | 6 | 18 | 5 | 5 | 25 | 40 |
| [Applied Cryptography](../applied-cryptography-course-plan.md) | 3 | 6 | 20 | 8 | 6 | 27 | 42 |
| [Observability & Reliability Engineering](../observability-reliability-engineering-course-plan.md) | 3 | 7 | 18 | 3 | 6 | 26 | 41 |
| [Generative AI & Agentic Systems](../generative-ai-agentic-systems-course-plan.md) | 3 | 7 | 22 | 5 | 8 | 30 | 40 |
| **Batch 8** | **15** | **33** | **101** | **33** | **31** | **139** | **215** |

Fieldbook now has 44 registered courses and 902 lessons. Figure counts refer to static lesson illustrations. Labs are counted once per registration. Scored assessments include 101 lesson checks, 33 unit reviews and five capstones.

## Implementation and integration

Course workers own manifests, content, figures, labs, plans and model tests. The integration lead owns registration, preparation links, persisted ID compatibility and browser checks. Reuse Fieldbook's lazy media, StaticFigure, PlotKit, LabCard, SourceDocuments and assessment flows. AC and frequency-response labs in Electrical Engineering, schedule and feasibility labs in Optimization, the queue and capstone fixtures in Software Performance, and data-quality and retrieval preparation in Data Engineering provide teaching patterns.

Claude Sonnet 5.5 began preliminary research in two T3 worktrees. Both runs ended when the volume ran out of capacity, before either wrote a plan. The handoff included Power Systems source candidates, candidate tool versions requiring confirmation, and computing prerequisites. Codex took over independent primary-source checks and course planning before each implementation. Gemini had no assignment. An independent Codex reviewer checked public standards and version-sensitive sources in parallel with the course workers. See the [standards review](standards-review.md) and [integration verification](verification.md).


### Power Systems Engineering

The [course plan](../power-systems-engineering-course-plan.md) cross-checks MIT OpenCourseWare and IIT Kharagpur/NPTEL. The Cedar Research Station capstone connects AC loads, network solutions and control assumptions to a feeder and island study. The teaching models cover balanced phasors, a one-line, power compensation, loading, two-bus flow, frequency dynamics and island screening. The plan distinguishes model verification from measured behaviour, standards conformance and validation of a larger network.

### Renewable Energy & Energy Storage

The [course plan](../renewable-energy-engineering-course-plan.md) cross-checks a Cambridge engineering textbook and Arizona State University's EEE 498 syllabus. The registered course has three groups, six units, 18 lessons, five static figures and five interactive labs. It includes 18 lesson checks, six unit reviews and a microgrid project with four design candidates and two reproducible dispatch traces. The course worker planned and authored it in a Codex Sol worktree. The integration lead added a charge-current lab and used the requested course title with the reserved course ID.

Independent exact-fraction replay agreed with the capstone's stress shortfalls of 7.20, 0.99, 0.00 and 0.00 kWh for candidates A through D. Among the candidates meeting demand in both traces, 10 kW of PV, 4 kW of wind and 24 kWh of usable storage had the lowest present cost at 28,498.87 synthetic credits and an embodied inventory of 10,160 kg CO₂e. The exercise ranks those candidates under its stated model, load, weather and cost assumptions.

All eight scoped browser checks passed against the Chromium production build and the WebKit development build. They covered all 18 lesson routes at 320 and 1,280 px in both themes, scoring, persistence, source navigation and keyboard-controlled lab outputs. The production axe-core scan found no violations across 36 course views. All 124 recorded tab stops were reachable across the tested configurations, and 56 range endpoints and their resets produced no invalid readouts or overflow. The integration lead inspected the lesson at desktop width and the lab at 320 px in the shared browser.


The [independent renewable-energy review](reviews/renewable-energy-engineering.md) reproduced 27 dispatch cases and verified the original 40 assessment keys. The integration revision gives each unit a cross-lesson problem, works a reserve decision from forecast errors, and supplies a capstone ledger starter. It also corrects the clipping diagram, names the PV capacity boundary, states the flywheel energy difference in squared speeds, and aligns the cost question with its present-value comparison.


### Applied Cryptography

The [course plan](../applied-cryptography-course-plan.md) maps two textbook curricula, primary specifications and standards updates to 20 lessons across three groups and six units. The registered course has eight figures, six labs, 42 scored questions across 27 assessments, and a signed-reading capstone. Verification reproduced the inverse of 7 modulo 26, the transition to a non-invertible 6, HMAC and HKDF RFC vectors, a published AES-GCM vector, and the capstone’s three Web Crypto signature outcomes.

The [independent review](reviews/applied-cryptography.md) also reproduced the RFC Argon2id vector and an ML-KEM-768 encapsulation round trip, and checked course sequencing and assessment design. The integration revision distinguishes new-protocol TLS defaults from the remaining TLS/DTLS 1.2 profile, dates the NIST PQC transition, separates legacy record processing and new protection, and distinguishes algorithm validation, module validation and deployed controls. The AEAD lab verifies the same sealed record twice with different header inputs. The capstone calls for a two-hop design, a replay ledger and a concrete, testable backup and rollback plan.

### Observability & Reliability Engineering

The [course plan](../observability-reliability-engineering-course-plan.md) compares the Google SRE book with the Microsoft Azure Well-Architected reliability checklist. Primary documentation establishes trace propagation, sampling and histogram semantics. The capstone replays a synthetic station readings service under CPU, memory, network, database and dependency faults. In the dependency scenario p95 alone stays at 80 ms as good outcomes drop from 100/100 to 80/100. The published runner, model and oracle provide reproducible before-and-after cases.

### Generative AI & Agentic Systems

The [course plan](../generative-ai-agentic-systems-course-plan.md) cross-checks Stanford CS336 and Berkeley's LLM Agents syllabus. The registered course has three groups, seven units, 22 lessons, five figures and eight labs. It builds on the existing AI/ML material and applies inference, retrieval and controller decisions to a fictional bench knowledge assistant. The capstone includes a starter ledger, revision-bound evidence, denial and restart cases, and a scored check of deployment decisions.

The [independent review](reviews/generative-ai-agentic-systems.md) recalculated cache, ranking and evaluation cases and ran the offline fixtures. The integration revision fixes the exact top-p cutoff, normalises verified response and failure cases, rejects malformed legacy MCP parameters, and charts the in-flight record before dispatch. The lesson contrasts MCP 2026-07-28 with the older offline fixture, distinguishes A2A's 1.0 protocol from its v1.0.1 release, and cites versioned vLLM cache controls. The production Sources view exposes the offline JavaScript and Python examples as downloads. Hosted and local model adapter evidence comes from injected responses. Live inference and networked MCP/A2A execution await separate evaluation.


Across these three courses, 23 scoped checks passed in Chromium against production and in WebKit against the development preview at 320 and 1,280 px in both themes. Two additional Chromium checks confirmed that the same sealed record releases five bytes for the correct header and zero for the mismatched header, and that the toy 90% sampling cutoff retains exactly two tokens. The computing-course production scan found no axe-core violations across 88 views. All 252 recorded tab stops were reachable and 76 range endpoints and their resets produced no invalid readouts or overflow. The three emitted example files ran after being saved under the documented names. The catalog replay preserved all 39 prior course IDs, 801 lessons, 1,368 bookmarks and 858 saved assessment records.
