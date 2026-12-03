# Batch 5 preflight and integration

## Handoff

The [research preflight](batch-05-research-preflight.md) and [curriculum architecture](batch-05-curriculum-architecture.md) are the original Gemini chat deliverables supplied for this batch. Their source, verification and lab identifiers are preserved verbatim. They describe proposals. The five course plans and the verification record supply implementation and review evidence.

Batch 5 starts from `f6981ff`, the Batch 4 merge. The baseline catalog has 24 courses and 509 lessons. All 216 baseline Node tests and the production build passed. Preserve the baseline routes, course and lesson IDs, defaults, and learning-record schema.

## Prerequisite and terminology agreements

Preparation links belong to the integration registry and are optional. A direct lesson route introduces the vocabulary it uses. The course plans own within-course sequencing and source coverage.

| Course | Preparation and reuse | Course scope |
| --- | --- | --- |
| Concurrency & Parallel Programming | Distributed Systems `happens-before`; Software Architecture `state-and-invariants`; Numerical Methods `binary-floating-point`; M&S `discrete-events` | Local execution, synchronization and speedup. Qualify happens-before by language memory model or distributed event ordering. |
| Software Design Patterns | Software Architecture `modules-and-dependencies`; Software Testing `doubles-and-isolation`; Concurrency `conc-mutual-exclusion-primitives` | Object and component responsibilities, seams and trade-offs. Architecture owns service decomposition and deployment. |
| Database Engineering | Software Architecture `state-and-invariants`; Distributed Systems `replication-and-sharding`; Networking `latency-and-capacity`; Concurrency `conc-races-deadlocks-liveness` | Database transactions and durability. Qualify consistency as invariant validity, an isolation guarantee or a replica read guarantee. |
| Requirements Engineering | Systems Engineering `measurable-requirements`; MBSE `requirements-and-traceability`; VV&A `acceptance-and-traceability`; Software Testing `traceability` | Evidence from stakeholder need to approved baseline, verification and acceptance. |
| UX Design & Human-Computer Interaction | Requirements Engineering `req-stakeholder-analysis-elicitation`; Software Architecture `software-contracts`; Software Testing `ui-and-accessibility`; Statistics `randomised-experiments` | Research and evaluation of human use, interface design and accessible implementation. Qualify verification of a criterion, validation in intended use and acceptance decisions. |

Use OpenSky as a synthetic civil atmospheric monitoring workspace with observations, station identifiers, timestamps and freshness, and no real operational dependencies. Requirements and UX can trace an operator need through a measurable acceptance criterion and then evaluate it in an operator task. Concurrency and Database Engineering can trace a concurrent update from shared state to a database invariant. Requirements has no reverse preparation dependency on UX. The two downstream concurrency links have no reciprocal dependency.

## Repository decisions

- Use the existing Node-importable ES module manifests, lazy React entry points and hash routes. Retain the roadmap's `human-computer-interaction` backlog ID for the combined UX/HCI course. Keep the handoff lesson IDs where appropriate and record differences in the individual plans.
- Reuse StaticFigure, PlotKit, LabCard, SourceDocuments, native controls and existing assessment routes. Keep model code independent of React. Share new presentation code only when multiple courses need the same behavior.
- Use the handoff's progression, source IDs and lab cases where they fit. Lesson and media counts follow instructional need. Running a browser model establishes its stated scenario. Engine, runtime, standard and human-performance claims require separate evidence.
- Prefer stable runnable examples and explicitly scoped advanced API comparisons. Check the verification register against primary documentation. Record excluded or untested APIs, and preserve the distinction between accessibility criteria demonstrated by automated tests and audited conformance.
- Apply the prior batches' review lessons. Give figures a teaching purpose, expose deterministic lab assumptions, verify calculation boundaries and scored keys, link missed questions to focused lessons, preserve published records and exercise direct routes at narrow and desktop widths in both themes. Measure bundle growth against the existing eager entry.
- Human subject-matter expert approval remains pending. Technical Project Management remains in the backlog.
