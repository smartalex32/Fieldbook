# Batch 5 preflight and integration

## Handoff

The [research preflight](batch-05-research-preflight.md) and [curriculum architecture](batch-05-curriculum-architecture.md) are the original Gemini chat deliverables supplied for this batch. Their source, verification and lab identifiers are preserved. Markdown hard breaks use the repository’s whitespace convention. They describe proposals. The five course plans and the [source verification record](source-verification.md) supply implementation and review evidence.

Batch 5 starts from `f6981ff`, the Batch 4 merge. The baseline catalog has 24 courses and 509 lessons. All 216 baseline Node tests, 157 Chromium tests, 157 WebKit tests and the production build passed. The compatibility snapshot covers 867 bookmarks and 451 assessment records. The baseline entry bundle is 1,106.96 kB compressed. Preserve the baseline routes, course and lesson IDs, defaults, and learning-record schema.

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

## Additional handoff references

These resolved lesson routes support optional reinforcement, examples and follow-up study. The prerequisite table above controls registration.

| Proposed refresher | Published destination | Use |
| --- | --- | --- |
| Applied Engineering Mathematics scaling | `#course/applied-engineering-mathematics/units-and-scaling` | Scaling and units vocabulary. Concurrency teaches the speedup functions. |
| Software Testing concurrency | `#course/software-testing-quality-engineering/concurrency-and-distribution` | Schedule-sensitive test evidence and independent replay. |
| Distributed Systems events and replication | `#course/distributed-systems/queues-streams-pubsub`, `#course/distributed-systems/replication-and-sharding` | Distributed messaging and distributed-storage mechanics beyond process-local patterns. |
| Security+ access controls | `#course/security-plus/objective-4-5` | Defensive identity and authorization vocabulary for database access control. |
| Coordinate Systems geospatial reference | `#course/coordinate-systems-transformations/geodetic-and-ecef` | Reference frames and coordinate assumptions for spatial queries. |
| AI and Machine Learning similarity and evaluation | `#course/ai-ml/genai-aa-rag`, `#course/ai-ml/genai-aa-eval` | Retrieval examples and evidence limits in human-AI interfaces. |
| Statistics uncertainty | `#course/probability-statistics-data-analysis/confidence-intervals` | Interval interpretation for usability and uncertainty displays. |

## Independent integration experiments

On 3 December 2026, two local sessions in PostgreSQL 17.12 read that two stations were active, then each deactivated a distinct station. At `REPEATABLE READ`, both committed and zero stations remained active. At `SERIALIZABLE`, one transaction failed with SQLSTATE `40001` and one station remained active. This verifies the write-skew scenario on the locally available version. [PostgreSQL 19 transaction isolation](https://www.postgresql.org/docs/19/transaction-iso.html)

Two SQLite 3.54.1 connections on the same host shared a temporary WAL-mode database. While the first held an uncommitted immediate write, the second read the old committed count and received `SQLITE_BUSY` on a competing immediate write. It read the new count after commit. [SQLite WAL concurrency](https://sqlite.org/wal.html#concurrency)

MongoDB Community 8.0.38 ran locally with temporary data on loopback. On a standalone deployment, a document aggregation returned the expected 4.2 m/s mean after excluding a suspect reading, and the server rejected a transactional write. On a single-node development replica set, a snapshot read inside a two-document transaction saw its own updates, an outside read saw the previous committed state, and the outside read saw the new state after commit. The single-node experiment establishes basic transaction behavior without testing sharded commits or replica failover. [MongoDB transaction production considerations](https://www.mongodb.com/docs/v8.0/core/transactions-production-consideration/)

The Requirements Engineering workflow can use GitLab issues, linked items and CI artifacts. The general `relates to` relationship is available in all tiers. Blocking links and GitLab's dedicated Requirements feature have separate tier requirements. Use revisions and linked test evidence to establish traceability beyond the presence of a linked item. [GitLab linked items](https://docs.gitlab.com/user/work_items/linked_items/), [requirements management](https://docs.gitlab.com/user/project/requirements/), [CI artifact reports](https://docs.gitlab.com/ci/yaml/artifacts_reports/)
