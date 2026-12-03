# Fieldbook — Batch 5 Curriculum Architecture and Instructional Design

**Document Status:** Curriculum Architecture & Instructional Design Specification  
**Target Audience:** Autonomous Course Authoring, Interactive Lab Implementation, and QA/Integration Agents  
**Upstream Input:** `batch-05-research-preflight.md` (December 2026 baseline)  
**Repository Access Note:** Direct retrieval of `docs/authoring.md` and `docs/course-agent-brief.md` from `https://github.com/smartalex32/Fieldbook` was blocked in this environment. All structural decisions adhere strictly to the Fieldbook instructional philosophy specified in the project brief and are flagged for repository-aware schema/component validation by the engineering integration lead prior to implementation.

---

## 1. Executive Summary

This document translates the Batch 5 research preflight into an actionable, end-to-end curriculum architecture for five new Fieldbook courses:

1. **Concurrency & Parallel Programming (`conc`)** — 3 Groups, 7 Units, 18 Lessons (~22–26 hrs)
2. **Software Design Patterns (`pat`)** — 3 Groups, 6 Units, 16 Lessons (~18–22 hrs)
3. **Database Engineering (`db`)** — 3 Groups, 7 Units, 20 Lessons (~25–30 hrs)
4. **Requirements Engineering (`req`)** — 3 Groups, 6 Units, 15 Lessons (~17–21 hrs)
5. **UX Design & Human-Computer Interaction (`ux`)** — 3 Groups, 7 Units, 18 Lessons (~22–26 hrs)

**Key Architectural Decisions:**
* **Pedagogical Progression:** Every course strictly follows Fieldbook's **Course → Group → Unit → Lesson** hierarchy and progresses across **Foundations → Applied → Advanced** groups.
* **Selective Shared Case Study:** Rather than forcing a single synthetic application onto every lesson, we adopt a **federated shared scenario** (*OpenSky Atmospheric & Telemetry Monitoring Platform*) across four courses (Concurrency, Database, Requirements, UX) while giving *Software Design Patterns* a dual-track scenario (the telemetry ingestion/plugin core + a modular CAD/diagramming editor) so creational/behavioral/UI patterns remain authentic.
* **High-Leverage Interactive Labs:** We specify **18 deterministic, browser-executable interactive labs** (3–4 per course) designed around mathematical models, state-machine simulations, and query/code-execution visualizers—eliminating decorative widgets.
* **Risk Mitigation:** We identify and correct 7 gaps/assumptions from the research preflight (including premature hardware/memory-model complexity in Concurrency, missing migration/schema-evolution coverage in Database Engineering, and under-specified visual/accessibility labs in UX).

---

## 2. Research Critique

A critical instructional review of `batch-05-research-preflight.md` reveals strong technical breadth and up-to-date 2026 version awareness, alongside specific pedagogical and structural risks that this architecture resolves:

### 2.1 Coverage Gaps Identified
* **Concurrency & Parallel Programming:** The preflight omits **backpressure, bounded queues, and actor/CSP message-passing models** (e.g., Go-style channels / Erlang actors as conceptual contrasts to shared-memory locks). Engineers frequently default to locks when message passing is safer. **Resolution:** Added a dedicated lesson on message passing, bounded channels, and backpressure (`conc-message-passing-backpressure`).
* **Software Design Patterns:** The preflight under-emphasizes **dependency boundaries at system edges (Ports & Adapters / Hexagonal) and testing seams**. **Resolution:** Integrated testability and seam creation directly into the DI and Enterprise/Boundary units.
* **Database Engineering:** Missing **schema migrations, zero-downtime evolution (expand-contract), and backup/point-in-time recovery (PITR)**—critical workplace realities. **Resolution:** Added `db-migrations-backup-pitr` in the Applied/Operations unit.
* **Requirements Engineering:** Missing **requirements for AI/ML and stochastic/scientific systems** (where deterministic `shall` statements fail without statistical acceptance bounds). **Resolution:** Added explicit treatment in `req-nonfunctional-quality-attributes` and `req-verification-validation-acceptance`.
* **UX Design & HCI:** Under-specifies **data-table / high-density CRUD ergonomics** (filtering, sorting, keyboard-first workflows) and **accessibility testing with assistive technology (ARIA live regions for real-time operator alerts)**. **Resolution:** Embedded ARIA live-region semantics into `ux-accessibility-wcag-audit` and `ux-alert-prioritization-isa182`.

### 2.2 Questionable Assumptions & Excessive Introductory Complexity
* **Concurrency Sequencing Risk:** The preflight places *CPU Caches, Coherence & False Sharing* (Module 5) and *Memory Models & Happens-Before* (Module 6) **before** *Asynchronous Programming* (Module 8) and *Structured Concurrency* (Module 9). For most practicing engineers, jumping straight from mutexes into MESI coherence and C++ acquire-release atomics causes severe cognitive overload before they have mastered everyday async I/O and structured task lifetimes. **Resolution:** Re-sequenced *Async I/O* and *Structured Concurrency* into the **Applied** group, moving *Cache Coherence*, *Memory Models*, and *Lock-Free Data Structures* into the **Advanced** group.
* **Version Pinning Assumption:** The preflight cites Java JDK 28 (`JEP 543`), PostgreSQL 19, MongoDB 9.0, and TypeScript 6.0/7.0. While accurate for late-2026 release timelines, workplace teams often run LTS versions (Java 25 LTS, PostgreSQL 16–18, MongoDB 8.0 LTS, Python 3.13/3.14). **Resolution:** Authoring agents must teach **LTS-portable concepts first**, clearly badging 2026 bleeding-edge/preview APIs (e.g., Java `StructuredTaskScope` preview flags, Python free-threaded builds).

### 2.3 Unnecessary Duplication & Boundary Tightening
* **Replication & Sharding (`db`) vs. *Distributed Systems*:** Kept `db` strictly focused on concrete PostgreSQL/MongoDB operational mechanics (WAL streaming, read-replica lag, shard-key selection) and flagged *Distributed Systems* for Raft/Paxos consensus theory.
* **Frontend Patterns (`pat`) vs. Design Systems (`ux`):** Strictly separated TypeScript component/state code architecture (`pat-frontend-component-patterns`) from design tokens, Figma variables, and accessibility semantics (`ux-design-systems-tokens`).

### 2.4 Items Requiring Further Independent Verification
* Exact Java `StructuredTaskScope` API signatures in the target LTS/preview JDK used by Fieldbook's code-execution environment.
* Exact SysML v2.0 textual grammar for `requirement def`, `satisfy`, and `verify` against the published OMG SysML v2.0 formal specification.
* Exact WCAG 2.2 Level AA success criterion numbering (specifically 2.4.11 Focus Not Obscured, 2.5.8 Target Size Minimum).

---

## 3. Shared Curriculum Architecture Decisions

### 3.1 Hierarchy & Lesson Anatomy
All five courses follow Fieldbook's 4-level hierarchy:
`Course` $\rightarrow$ `Group` (Foundations / Applied / Advanced) $\rightarrow$ `Unit` (2–4 cohesive lessons) $\rightarrow$ `Lesson` (25–50 minutes study time).

Each lesson follows Fieldbook's flexible 9-step instructional sequence:
1. Orientation & Learning Objectives
2. Conceptual Intuition (concrete analogy or failure story)
3. Technical Concepts + Contextual Illustrations
4. Mathematical Foundations (where empirically/theoretically warranted—never forced)
5. Worked Examples (step-by-step trace or code/design walkthrough)
6. Interactive Exploration (linked interactive lab or structured mental simulation)
7. Engineering Applications & Trade-offs
8. Knowledge Checks (2–4 formative questions)
9. Takeaways & References (mapped to `CONC-*`, `PAT-*`, `DB-*`, `REQ-*`, `UX-*` source IDs)

### 3.2 Repository Integration & Naming Conventions
* **Proposed Lesson IDs:** Stable kebab-case prefixed by course slug (`conc-*`, `pat-*`, `db-*`, `req-*`, `ux-*`).
* **Existing Course Cross-References:** Because repository access was unavailable, cross-references to existing Fieldbook courses are written as `[XREF: <Course Name> — <Topic>]` and must be resolved to exact lesson slugs by the engineering integration lead.

---

## 4. Cross-Course Dependency Map

```text
[Existing: Software Architecture] ──► Concurrency (conc) ──► Database Engineering (db)
                                 ├──► Design Patterns (pat) ──► UX & HCI (ux) [Component/UI seam]
[Existing: Systems Engineering]  ──► Requirements Eng (req) ◄──► UX & HCI (ux) [Peer: Research/Task]
[Existing: Prob & Stats]         ──► UX & HCI (ux) [Usability/Uncertainty]
[Existing: Distributed Systems]  ──► Database Engineering (db) [Replication/Sharding]
[Existing: Digital Eng & MBSE]   ◄──► Requirements Eng (req) [SysML v2 Traceability]
```

* **Hard Upstream Dependencies within Batch 5:** None strictly mandatory to *start* any course, though `conc` Group 1 (threads, locks, deadlocks) is strongly recommended before `db` Unit 4 (Transactions & MVCC).
* **Peer Synergies:** `req` and `ux` reinforce each other around stakeholder research, task analysis, and validation; `pat` and `ux` meet at frontend component architecture.

---

## 5. Five Complete Curriculum Plans

### 5.1 Course 1: Concurrency & Parallel Programming (`conc`)
* **Intended Audience:** Mid-to-senior software engineers, backend/systems developers, and scientific computing engineers.
* **Entry Prerequisites:** Fluency in Java, C++, Python, or TypeScript; basic OS concepts (processes, stack/heap); basic algebra (`[XREF: Applied Engineering Mathematics — Asymptotic & Scaling Analysis]`).
* **Terminal Learning Objectives:**
  1. Diagnose and eliminate data races, race conditions, and liveness hazards (deadlock, livelock, starvation) across shared-memory and async systems.
  2. Architect concurrent applications using structured concurrency, non-blocking event loops, and bounded message-passing pipelines.
  3. Analyze parallel speedup limits using Amdahl's Law, Gustafson's Law, Little's Law, and CPU cache behavior.
  4. Reason about hardware/language memory models (happens-before, acquire-release) and verify concurrent code with sanitizers and deterministic tests.
* **Structure (3 Groups, 7 Units, 18 Lessons):**
  * **Group 1: Foundations — Execution Models & Synchronization**
    * *Unit 1.1: Concurrency, Parallelism & Scaling* (`conc-concurrency-vs-parallelism`, `conc-scaling-laws-amdahl-gustafson`, `conc-threads-virtual-coroutines`)
    * *Unit 1.2: Shared-Memory Synchronization & Hazards* (`conc-mutual-exclusion-primitives`, `conc-races-deadlocks-liveness`, `conc-condition-variables-monitors`)
  * **Group 2: Applied — Modern Concurrent Architectures**
    * *Unit 2.1: Message Passing, Async I/O & Structured Concurrency* (`conc-message-passing-backpressure`, `conc-async-event-loops`, `conc-structured-concurrency`)
    * *Unit 2.2: Language Runtimes & Parallel Decomposition* (`conc-python-gil-free-threading`, `conc-parallel-decomposition-patterns`, `conc-work-stealing-thread-pools`)
  * **Group 3: Advanced — Hardware Reality, Memory Models & Verification**
    * *Unit 3.1: Hardware Memory & Lock-Free Programming* (`conc-cpu-caches-false-sharing`, `conc-memory-models-happens-before`, `conc-lock-free-atomics-aba`)
    * *Unit 3.2: Data-Parallel Hardware & Deterministic Verification* (`conc-simd-vectorization`, `conc-gpu-simt-architecture`, `conc-testing-sanitizers-determinism`)
* **Optional Advanced Material:** TLA+ formal model checking for concurrent protocols; RCU and hazard pointers in C++26.

### 5.2 Course 2: Software Design Patterns (`pat`)
* **Intended Audience:** Software engineers and technical leads writing maintainable backend, full-stack, and library code in Java or TypeScript.
* **Entry Prerequisites:** Working proficiency in Java or TypeScript; basic OOP and unit testing (`[XREF: Software Architecture & System Design]`, `[XREF: Software Testing & Quality Engineering]`).
* **Terminal Learning Objectives:**
  1. Evaluate software module boundaries using coupling, cohesion, deep-module design, and SOLID principles without over-abstracting.
  2. Apply creational, structural, and behavioral patterns idiomatically in modern Java and TypeScript—substituting functional/ADT alternatives where superior.
  3. Architect testable application boundaries using Dependency Injection, Repository/Unit of Work, and modern frontend component patterns.
  4. Refactor legacy code smells incrementally toward appropriate patterns and document trade-offs via Architecture Decision Records (ADRs).
* **Structure (3 Groups, 6 Units, 16 Lessons):**
  * **Group 1: Foundations — Principles & Composition**
    * *Unit 1.1: Modularity & Design Principles* (`pat-coupling-cohesion-deep-modules`, `pat-solid-principles-tradeoffs`, `pat-composition-over-inheritance`)
    * *Unit 1.2: Inversion of Control & Boundaries* (`pat-dependency-injection-ioc`, `pat-creational-patterns-modern`)
  * **Group 2: Applied — Structural, Behavioral & Functional Patterns**
    * *Unit 2.1: Structural & Behavioral Design* (`pat-structural-adapter-facade-proxy`, `pat-structural-decorator-composite`, `pat-behavioral-strategy-command`, `pat-behavioral-observer-state`)
    * *Unit 2.2: Modern Type Systems & Functional Alternatives* (`pat-functional-alternatives-adts`, `pat-enterprise-data-boundaries`, `pat-frontend-component-patterns`)
  * **Group 3: Advanced — Evolution, Anti-Patterns & Trade-Offs**
    * *Unit 3.1: Refactoring & Code Smells* (`pat-code-smells-antipatterns`, `pat-refactoring-toward-patterns`)
    * *Unit 3.2: Architectural Fit & Selection* (`pat-extensible-plugin-architectures`, `pat-selection-tradeoffs-adrs`)
* **Optional Advanced Material:** Domain-Driven Design (DDD) tactical aggregates; CQRS/Event Sourcing (`[XREF: Distributed Systems]`).

### 5.3 Course 3: Database Engineering (`db`)
* **Intended Audience:** Backend engineers, data engineers, and systems architects designing reliable, high-performance data layers.
* **Entry Prerequisites:** Basic data structures (trees, hash tables), SQL familiarity, and basic concurrency concepts (`conc` Group 1 recommended; `[XREF: Computer Networking]`, `[XREF: Distributed Systems]`).
* **Terminal Learning Objectives:**
  1. Design normalized relational schemas and write performant SQL:2023 analytical and transactional queries.
  2. Explain B+Tree and LSM-Tree storage mechanics, select optimal indexes, and diagnose query plans via `EXPLAIN ANALYZE`.
  3. Prevent concurrency anomalies (lost updates, phantoms, write skew) using MVCC, locking, and appropriate isolation levels.
  4. Architect resilient, secure, and specialized database deployments across PostgreSQL, SQLite, and MongoDB (replication, partitioning, geospatial, time-series, vector).
* **Structure (3 Groups, 7 Units, 20 Lessons):**
  * **Group 1: Foundations — Relational Modeling & Querying**
    * *Unit 1.1: Data Modeling & Normalization* (`db-relational-model-normalization`, `db-modern-sql-ctes-windows`, `db-jsonb-hybrid-modeling`)
    * *Unit 1.2: Storage & Indexing Fundamentals* (`db-storage-pages-btrees-lsm`, `db-indexing-strategies-selectivity`, `db-query-planning-explain`)
  * **Group 2: Applied — Transactions, Recovery & Operations**
    * *Unit 2.1: Transactions & Concurrency Control* (`db-acid-isolation-anomalies`, `db-mvcc-locking-ssi`, `db-wal-crash-recovery`)
    * *Unit 2.2: Embedded, Document & Operational Engineering* (`db-sqlite-wal-embedded-patterns`, `db-mongodb-document-modeling`, `db-migrations-backup-pitr`, `db-pooling-security-rls`)
  * **Group 3: Advanced — Scale & Specialized Engines**
    * *Unit 3.1: High Availability & Horizontal Scale* (`db-replication-ha-failover`, `db-partitioning-sharding`, `db-vacuum-bloat-tuning`)
    * *Unit 3.2: Specialized Data Workloads* (`db-geospatial-postgis-rtrees`, `db-timeseries-storage-brin`, `db-vector-search-hnsw`, `db-polyglot-architecture-tradeoffs`)
* **Optional Advanced Material:** Columnar OLAP engines (Parquet/Iceberg); Distributed SQL consensus internals (`[XREF: Distributed Systems]`).

### 5.4 Course 4: Requirements Engineering (`req`)
* **Intended Audience:** Systems engineers, software engineers, technical leads, and V&V engineers in complex, regulated, scientific, or defense-adjacent domains.
* **Entry Prerequisites:** Basic familiarity with software/systems lifecycles (`[XREF: Systems Engineering]`, `[XREF: Verification, Validation & Accreditation]`, `[XREF: Digital Engineering & MBSE]`).
* **Terminal Learning Objectives:**
  1. Elicit stakeholder needs, model operational concepts (CONOPS), and translate them into unambiguous, verifiable requirements using ISO/IEC/IEEE 29148, INCOSE GtWR v4, and EARS syntax.
  2. Decompose, allocate, and maintain bidirectional traceability from mission needs through architecture to verification artifacts.
  3. Manage requirements baselines, Engineering Change Proposals (ECPs), quality metrics, and Agile-to-regulated compliance workflows.
  4. Model requirements and traceability relationships (`satisfy`, `verify`, `derive`) natively in SysML v2.0.
* **Structure (3 Groups, 6 Units, 15 Lessons):**
  * **Group 1: Foundations — Needs, Elicitation & Specification**
    * *Unit 1.1: Lifecycle & Elicitation* (`req-needs-vs-requirements`, `req-stakeholder-analysis-elicitation`, `req-conops-operational-scenarios`)
    * *Unit 1.2: Authoring High-Quality Requirements* (`req-iso29148-gtwr-quality`, `req-ears-syntax-patterns`, `req-nonfunctional-quality-attributes`)
  * **Group 2: Applied — Architecture, Traceability & V&V**
    * *Unit 2.1: Decomposition, Allocation & Specifications* (`req-decomposition-allocation-icds`, `req-specification-structures`, `req-bidirectional-traceability-rtm`)
    * *Unit 2.2: Prioritization, Verification & Change Control* (`req-prioritization-tradeoffs`, `req-verification-validation-acceptance`, `req-baselines-change-control`)
  * **Group 3: Advanced — Metrics, Agile & MBSE Integration**
    * *Unit 3.1: Governance & Modern Workflows* (`req-quality-metrics-reviews`, `req-agile-regulated-workflows`)
    * *Unit 3.2: Model-Based Requirements* (`req-mbse-sysmlv2-integration`)
* **Optional Advanced Material:** Formal requirements verification (LTL/temporal logic); Safety assurance cases (GSN).

### 5.5 Course 5: UX Design & Human-Computer Interaction (`ux`)
* **Intended Audience:** Software engineers, frontend developers, systems engineers, and technical leads building web apps, scientific dashboards, and real-time operator interfaces.
* **Entry Prerequisites:** Basic web/UI familiarity; introductory statistics (`[XREF: Probability, Statistics & Data Analysis]`) for usability testing and uncertainty visualization.
* **Terminal Learning Objectives:**
  1. Ground interface decisions in empirical cognitive psychology (perception, attention, working memory, cognitive load) while rejecting debunked UX folklore.
  2. Execute an ISO 9241-210 human-centered design lifecycle from cognitive task analysis and information architecture to Figma prototypes and WCAG 2.2 AA accessibility audits.
  3. Design high-density scientific visualizations and uncertainty displays using perceptually accurate visual encodings.
  4. Engineer real-time multi-monitor operator workstations that maximize Endsley's Situation Awareness (Levels 1–3) and prevent alarm fatigue per ANSI/ISA-18.2.
* **Structure (3 Groups, 7 Units, 18 Lessons):**
  * **Group 1: Foundations — Human Factors & HCD**
    * *Unit 1.1: Cognitive Psychology & Perception* (`ux-perception-gestalt-attention`, `ux-working-memory-cognitive-load`, `ux-hcd-iso9241-myths`)
    * *Unit 1.2: Research, Task Analysis & IA* (`ux-user-research-task-analysis`, `ux-information-architecture-nav`, `ux-visual-hierarchy-color-type`)
  * **Group 2: Applied — Interaction, Systems & Accessibility**
    * *Unit 2.1: Interaction Design & Design Systems* (`ux-interaction-fitts-hick-laws`, `ux-design-systems-tokens`, `ux-wireframing-prototyping-figma`)
    * *Unit 2.2: Accessibility & Empirical Evaluation* (`ux-accessibility-wcag-audit`, `ux-usability-testing-metrics`, `ux-data-dense-tables-workflows`)
  * **Group 3: Advanced — Scientific & Real-Time Operator Interfaces**
    * *Unit 3.1: Scientific & Uncertainty Visualization* (`ux-scientific-viz-marks-channels`, `ux-colormaps-perceptual-uniformity`, `ux-uncertainty-visualization`)
    * *Unit 3.2: Operator Workstations, SA & Alarm Management* (`ux-multimonitor-operator-consoles`, `ux-situation-awareness-endsley`, `ux-alert-prioritization-isa182`)
* **Optional Advanced Material:** Eye-tracking & pupillometry methods; Automation bias and human-AI teaming interfaces (`[XREF: AI and Machine Learning]`).

---

## 6. Lesson Planning Matrices

### 6.1 Concurrency & Parallel Programming (`conc`)

| Proposed lesson ID | Title | Learning objective | Prerequisites | Depth | Estimated study time | Illustration or lab | Practice strategy | Research source IDs |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `conc-concurrency-vs-parallelism` | Concurrency vs. Parallelism & Execution Basics | Distinguish structural concurrency from hardware parallelism and identify I/O- vs. CPU-bound bottlenecks | Basic OS | Foundations | 30m | Illustration: Single-core interleaving vs. multi-core execution | Classify 6 workload scenarios | `CONC-01`, `CONC-08` |
| `conc-scaling-laws-amdahl-gustafson` | Scaling Laws: Amdahl, Gustafson & Little's Law | Calculate theoretical speedup ceilings and queue concurrency limits | `conc-concurrency-vs-parallelism`; `[XREF: Applied Eng Math]` | Foundations | 35m | **Lab `LAB-CONC-01`:** Scaling & Queueing Explorer | Compute speedup for serial fractions $p=0.5, 0.9, 0.99$ | `CONC-01`, `CONC-08` |
| `conc-threads-virtual-coroutines` | OS Threads, Virtual Threads & Coroutines | Compare 1:1 OS threads, M:N virtual threads, and stackless coroutines by memory & scheduling cost | `conc-concurrency-vs-parallelism` | Foundations | 40m | Illustration: Stack memory & scheduler mapping | Select runtime model for 100k concurrent sockets | `CONC-02`, `CONC-04`, `CONC-06` |
| `conc-mutual-exclusion-primitives` | Mutual Exclusion: Mutexes, Semaphores & RW Locks | Apply mutexes, semaphores, and read-write locks to protect critical sections | `conc-threads-virtual-coroutines` | Foundations | 40m | Illustration: Critical section & lock contention timeline | Fix unsynchronized shared counter in Java/C++ | `CONC-01`, `CONC-02`, `CONC-03` |
| `conc-races-deadlocks-liveness` | Data Races, Deadlocks & Liveness Hazards | Diagnose data races, Coffman deadlock conditions, livelock, and starvation | `conc-mutual-exclusion-primitives` | Foundations | 45m | **Lab `LAB-CONC-02`:** Deadlock & Interleaving Simulator | Break circular wait via lock ordering | `CONC-01`, `CONC-02` |
| `conc-condition-variables-monitors` | Condition Variables, Monitors & Spurious Wakeups | Coordinate thread state transitions safely using condition predicates and `while` loops | `conc-mutual-exclusion-primitives` | Foundations | 35m | Illustration: Monitor entry/wait/signal queues | Implement bounded producer-consumer buffer | `CONC-01`, `CONC-03` |
| `conc-message-passing-backpressure` | Message Passing, Bounded Channels & Backpressure | Design lock-minimized pipelines using bounded queues and backpressure strategies | `conc-condition-variables-monitors` | Applied | 40m | Illustration: Unbounded OOM vs. bounded backpressure | Choose drop/block/shed policy for telemetry burst | `CONC-01`, `CONC-08` |
| `conc-async-event-loops` | Asynchronous Programming & Event Loops | Build non-blocking I/O flows in JS/TS and Python `asyncio` without starving the event loop | `conc-threads-virtual-coroutines` | Applied | 45m | **Lab `LAB-CONC-03`:** Event Loop & Microtask Visualizer | Debug event-loop starvation from synchronous JSON parse | `CONC-06`, `CONC-10` |
| `conc-structured-concurrency` | Structured Concurrency & Cancellation | Enforce lexical task lifetimes, sibling cancellation, and error propagation (`StructuredTaskScope`, `TaskGroup`) | `conc-async-event-loops`, `conc-races-deadlocks-liveness` | Applied | 45m | Illustration: Structured task tree vs. orphaned fire-and-forget | Refactor `Promise.all` / `ExecutorService` to structured scope | `CONC-04` |
| `conc-python-gil-free-threading` | Python GIL, Multiprocessing & Free-Threaded Builds | Evaluate CPython GIL constraints vs. PEP 703 free-threaded builds (`python3.15t`) and `multiprocessing` | `conc-threads-virtual-coroutines`, `conc-mutual-exclusion-primitives` | Applied | 35m | Illustration: GIL serialization vs. free-threaded bytecode | Benchmark CPU-bound loop across GIL vs. no-GIL | `CONC-05`, `CONC-06` |
| `conc-parallel-decomposition-patterns` | Parallel Decomposition: Data, Task & Pipelines | Decompose algorithms into map-reduce, fork-join, and staged pipelines | `conc-scaling-laws-amdahl-gustafson`, `conc-message-passing-backpressure` | Applied | 40m | Illustration: Task DAG & critical path span | Design parallel decomposition for sensor frame filter | `CONC-01`, `CONC-08` |
| `conc-work-stealing-thread-pools` | Thread Pools & Work-Stealing Schedulers | Size thread pools and explain deque-based work stealing (Java `ForkJoinPool`) | `conc-parallel-decomposition-patterns` | Applied | 35m | Illustration: Per-worker deque push/pop vs. steal | Diagnose pool starvation from nested blocking calls | `CONC-01`, `CONC-02` |
| `conc-cpu-caches-false-sharing` | CPU Caches, MESI Coherence & False Sharing | Explain cache-line invalidation and eliminate false sharing via padding/alignment | `conc-scaling-laws-amdahl-gustafson`, `conc-mutual-exclusion-primitives` | Advanced | 45m | **Lab `LAB-CONC-04`:** Cache Line & False Sharing Simulator | Predict throughput gain from 64-byte alignment | `CONC-08`, `CONC-03` |
| `conc-memory-models-happens-before` | Memory Models & Happens-Before Ordering | Reason about store buffers, sequential consistency, acquire-release, and relaxed atomics | `conc-cpu-caches-false-sharing`, `conc-races-deadlocks-liveness` | Advanced | 50m | Illustration: Store-buffering Litmus test & happens-before DAG | Verify message-passing release-acquire pair in C++/Java | `CONC-03`, `CONC-08`, `CONC-09`, `CONC-10` |
| `conc-lock-free-atomics-aba` | Lock-Free Atomics, CAS Loops & the ABA Problem | Implement CAS retry loops and diagnose ABA corruption and memory reclamation hazards | `conc-memory-models-happens-before` | Advanced | 45m | Illustration: ABA stack corruption timeline | Trace Treiber stack CAS failure and tagged-pointer fix | `CONC-01`, `CONC-03`, `CONC-08` |
| `conc-simd-vectorization` | SIMD Vectorization & Data-Oriented Layout | Contrast AoS vs. SoA layouts and vectorize numerical loops using SIMD lanes | `conc-cpu-caches-false-sharing`, `conc-parallel-decomposition-patterns` | Advanced | 40m | Illustration: AoS vs. SoA SIMD register packing | Refactor particle-update struct from AoS to SoA | `CONC-07`, `CONC-08` |
| `conc-gpu-simt-architecture` | GPU SIMT Execution, Warp Divergence & Coalescing | Explain warp scheduling, branch divergence penalties, and coalesced global memory access | `conc-simd-vectorization` | Advanced | 45m | Illustration: Warp lane masking & memory coalescing | Optimize divergent conditional in a 2D stencil kernel | `CONC-07`, `CONC-08` |
| `conc-testing-sanitizers-determinism` | Deterministic Testing, Sanitizers & Race Detection | Detect concurrency bugs systematically using ThreadSanitizer, stress harnesses, and deterministic seeds | `conc-memory-models-happens-before`, `conc-structured-concurrency`; `[XREF: Software Testing]` | Advanced | 40m | Illustration: Sanitizer vector-clock race detection | Write deterministic concurrency test for bounded queue | `CONC-02`, `CONC-03` |

### 6.2 Software Design Patterns (`pat`)

| Proposed lesson ID | Title | Learning objective | Prerequisites | Depth | Estimated study time | Illustration or lab | Practice strategy | Research source IDs |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `pat-coupling-cohesion-deep-modules` | Coupling, Cohesion & Deep Modules | Evaluate module interfaces using cohesion, coupling, and Ousterhout's deep-vs.-shallow criterion | Basic OOP | Foundations | 30m | Illustration: Deep module vs. shallow pass-through wrapper | Critique 3 API signatures for information hiding | `PAT-01`, `PAT-07` |
| `pat-solid-principles-tradeoffs` | SOLID Principles & Over-Abstraction Hazards | Apply SRP, OCP, LSP, ISP, DIP while identifying premature-abstraction failure modes | `pat-coupling-cohesion-deep-modules` | Foundations | 40m | Illustration: Behavioral subtyping (LSP) pre/postconditions | Fix an LSP violation in a shape/stream hierarchy | `PAT-01`, `PAT-04` |
| `pat-composition-over-inheritance` | Composition over Inheritance & Structural Typing | Replace fragile inheritance trees with delegation and TypeScript structural interfaces | `pat-solid-principles-tradeoffs` | Foundations | 35m | Illustration: Inheritance explosion vs. composed behaviors | Refactor 3-level inheritance hierarchy to composition | `PAT-01`, `PAT-04`, `PAT-05` |
| `pat-dependency-injection-ioc` | Dependency Injection & Composition Roots | Decouple construction from behavior using constructor injection and testable seams | `pat-composition-over-inheritance`; `[XREF: Software Testing]` | Foundations | 35m | Illustration: Dependency graph before/after DIP | Wire a 4-service app at a plain-code composition root | `PAT-02`, `PAT-04` |
| `pat-creational-patterns-modern` | Creational Patterns: Factory, Builder & Singleton Critique | Select Factory/Builder idioms in Java/TS and explain why Singleton global state harms testing | `pat-dependency-injection-ioc` | Foundations | 40m | Illustration: Java Builder vs. TS options object | Replace a global Singleton config with injected dependency | `PAT-01`, `PAT-04`, `PAT-05` |
| `pat-structural-adapter-facade-proxy` | Structural Boundaries: Adapter, Facade & Proxy | Distinguish Adapter, Facade, and Proxy by architectural intent rather than UML shape | `pat-composition-over-inheritance` | Applied | 35m | **Lab `LAB-PAT-01`:** Pattern Intent & Boundary Classifier | Wrap a legacy binary sensor SDK behind an Adapter | `PAT-01`, `PAT-04` |
| `pat-structural-decorator-composite` | Dynamic Composition: Decorator & Composite | Layer cross-cutting behavior (Decorator) and uniform tree hierarchies (Composite) | `pat-structural-adapter-facade-proxy` | Applied | 40m | Illustration: Decorator call stack & Composite tree | Build composable logging + retry + caching stream decorator | `PAT-01`, `PAT-04` |
| `pat-behavioral-strategy-command` | Behavioral Encapsulation: Strategy & Command | Encapsulate swappable algorithms (Strategy) and undoable operations (Command) | `pat-composition-over-inheritance` | Applied | 40m | **Lab `LAB-PAT-02`:** Command Stack & Undo/Redo Tracer | Implement undo/redo command history for CAD editor | `PAT-01`, `PAT-04` |
| `pat-behavioral-observer-state` | Event Propagation & State Machines: Observer & State | Decouple event publishers from subscribers and eliminate conditional soup with State | `pat-behavioral-strategy-command` | Applied | 40m | Illustration: State transition table vs. nested `if/else` | Refactor connection lifecycle into explicit State machine | `PAT-01`, `PAT-05` |
| `pat-functional-alternatives-adts` | Functional Alternatives & Algebraic Data Types | Replace boilerplate GoF patterns (Strategy, Visitor) with lambdas, Java `sealed` records, and TS unions | `pat-behavioral-observer-state`, `pat-creational-patterns-modern` | Applied | 45m | Illustration: GoF Visitor vs. exhaustive `switch` on ADT | Rewrite AST evaluator using TS discriminated unions + `never` | `PAT-04`, `PAT-05` |
| `pat-enterprise-data-boundaries` | Enterprise Boundaries: Repository, Unit of Work & DTO | Isolate domain logic from persistence details without creating anemic boilerplate | `pat-dependency-injection-ioc`, `pat-structural-adapter-facade-proxy` | Applied | 40m | Illustration: Hexagonal / Ports & Adapters boundary | Design Repository interface for dual SQLite/Postgres backend | `PAT-02` |
| `pat-frontend-component-patterns` | Frontend Component & State Patterns | Architect reusable UI primitives using Compound Components, Headless UI, and State Reducers | `pat-composition-over-inheritance`, `pat-behavioral-observer-state` | Applied | 45m | Illustration: Prop-drilling vs. Compound/Headless tree | Refactor monolithic `<DataTable>` into compound components | `PAT-06`, `PAT-05` |
| `pat-code-smells-antipatterns` | Code Smells & Anti-Patterns | Diagnose God Objects, Shotgun Surgery, Feature Envy, and Speculative Generality | `pat-enterprise-data-boundaries` | Advanced | 35m | Illustration: Smell-to-refactoring diagnostic map | Audit a 120-line service class and rank top 3 smells | `PAT-03`, `PAT-07` |
| `pat-refactoring-toward-patterns` | Incremental Refactoring Toward Patterns | Apply behavior-preserving refactorings under test coverage without big-bang rewrites | `pat-code-smells-antipatterns` | Advanced | 45m | **Lab `LAB-PAT-03`:** Refactoring Step-Diff & Coupling Analyzer | Execute 4-step refactoring from conditional logic to Strategy | `PAT-03`, `PAT-07` |
| `pat-extensible-plugin-architectures` | Designing Extensible Plugin Architectures | Combine Registry, Factory, Strategy, and Adapter to support third-party extensions safely | `pat-functional-alternatives-adts`, `pat-enterprise-data-boundaries` | Advanced | 40m | Illustration: Plugin lifecycle & sandboxing boundary | Design telemetry decoder plugin contract in TS/Java | `PAT-01`, `PAT-02` |
| `pat-selection-tradeoffs-adrs` | Pattern Selection Trade-Offs & ADRs | Justify when *not* to use a pattern (YAGNI/KISS) and document decisions in an ADR | `pat-refactoring-toward-patterns` | Advanced | 35m | Illustration: Complexity vs. change-frequency trade-off curve | Write an ADR rejecting Visitor in favor of sealed types | `PAT-01`, `PAT-07` |

### 6.3 Database Engineering (`db`)

| Proposed lesson ID | Title | Learning objective | Prerequisites | Depth | Estimated study time | Illustration or lab | Practice strategy | Research source IDs |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `db-relational-model-normalization` | Relational Modeling & Normalization (1NF–BCNF) | Eliminate update/insertion/deletion anomalies and justify controlled denormalization | Basic data structures | Foundations | 40m | Illustration: Functional dependency & anomaly breakdown | Normalize a flat telemetry CSV into 3NF/BCNF tables | `DB-01`, `DB-05` |
| `db-modern-sql-ctes-windows` | Modern SQL:2023, CTEs & Window Functions | Write analytical queries using joins, recursive CTEs, and window frames (`OVER`) | `db-relational-model-normalization` | Foundations | 45m | Illustration: Window frame sliding partition diagram | Compute 5-minute rolling sensor averages via window functions | `DB-05`, `DB-06`, `DB-07` |
| `db-jsonb-hybrid-modeling` | Semi-Structured Data & JSONB Hybrid Modeling | Combine relational integrity with indexed `JSONB` attributes in PostgreSQL | `db-modern-sql-ctes-windows` | Foundations | 35m | Illustration: Relational columns vs. GIN-indexed JSONB | Decide which sensor metadata fields belong in columns vs. JSONB | `DB-05`, `DB-06` |
| `db-storage-pages-btrees-lsm` | Storage Engines: Pages, B+Trees & LSM-Trees | Compare read, write, and space amplification of B+Trees vs. LSM-Trees | `db-relational-model-normalization` | Foundations | 45m | **Lab `LAB-DB-01`:** B+Tree vs. LSM-Tree Storage Simulator | Calculate B+Tree height for 100M rows with 8KB pages | `DB-02`, `DB-03`, `DB-04` |
| `db-indexing-strategies-selectivity` | Indexing Strategies: Composite, Covering & Partial | Select optimal index types (B-Tree, GIN, GiST, BRIN) and column ordering based on selectivity | `db-storage-pages-btrees-lsm`, `db-modern-sql-ctes-windows` | Foundations | 45m | Illustration: Leftmost-prefix B-Tree scan vs. index-only scan | Design minimal index set for 4 production query patterns | `DB-01`, `DB-06`, `DB-07` |
| `db-query-planning-explain` | Query Planning, Join Algorithms & `EXPLAIN ANALYZE` | Interpret PostgreSQL/SQLite execution plans and resolve cardinality-estimation regressions | `db-indexing-strategies-selectivity` | Foundations | 45m | **Lab `LAB-DB-02`:** Interactive `EXPLAIN ANALYZE` Plan Explorer | Diagnose sequential scan caused by non-sargable predicate | `DB-01`, `DB-04`, `DB-06` |
| `db-acid-isolation-anomalies` | Transactions, ACID & Isolation Anomalies | Diagnose dirty reads, non-repeatable reads, phantoms, lost updates, and write skew | `db-modern-sql-ctes-windows`; `conc` Group 1 rec. | Applied | 45m | **Lab `LAB-DB-03`:** Transaction Isolation & Write-Skew Simulator | Identify minimum isolation level to stop write skew | `DB-01`, `DB-02`, `DB-09` |
| `db-mvcc-locking-ssi` | Concurrency Control: 2PL, MVCC & SSI | Trace PostgreSQL MVCC tuple visibility (`xmin`/`xmax`) and Serializable Snapshot Isolation | `db-acid-isolation-anomalies`, `db-storage-pages-btrees-lsm` | Applied | 50m | Illustration: MVCC tuple version chain & snapshot horizon | Resolve `40001` serialization failure with idempotent retry | `DB-04`, `DB-06`, `DB-07` |
| `db-wal-crash-recovery` | Write-Ahead Logging (WAL) & Crash Recovery | Trace ARIES redo/undo recovery, checkpoints, and `fsync` durability guarantees | `db-storage-pages-btrees-lsm`, `db-acid-isolation-anomalies` | Applied | 40m | Illustration: WAL append, dirty buffer pool, checkpoint | Trace recovery state after power loss mid-transaction | `DB-01`, `DB-03`, `DB-04` |
| `db-sqlite-wal-embedded-patterns` | SQLite Internals, WAL Mode & Edge Workloads | Configure SQLite WAL mode, `STRICT` tables, and single-writer concurrency patterns | `db-wal-crash-recovery`, `db-mvcc-locking-ssi` | Applied | 35m | Illustration: Rollback journal vs. WAL shared-memory index | Configure busy timeout & `BEGIN IMMEDIATE` for edge sync | `DB-07` |
| `db-mongodb-document-modeling` | Document Modeling & MongoDB Architecture | Model embedded vs. referenced documents, WiredTiger indexes, and multi-document transaction limits | `db-relational-model-normalization`, `db-acid-isolation-anomalies` | Applied | 40m | Illustration: Embedding 1:Few vs. referencing 1:Squillions | Design MongoDB schema for mission logs with bounded arrays | `DB-02`, `DB-08` |
| `db-migrations-backup-pitr` | Zero-Downtime Migrations, Backups & PITR | Execute expand-contract schema migrations and verify Point-in-Time Recovery (PITR) | `db-wal-crash-recovery`, `db-indexing-strategies-selectivity` | Applied | 35m | Illustration: Expand-contract 3-phase migration timeline | Plan lock-safe column rename & `CREATE INDEX CONCURRENTLY` | `DB-06`, `DB-07` |
| `db-pooling-security-rls` | Connection Pooling, SQL Injection & Row-Level Security | Size connection pools, enforce parameterized queries, and implement PostgreSQL RLS | `db-mvcc-locking-ssi`; `[XREF: Security+]` | Applied | 35m | Illustration: App threads $\rightarrow$ PgBouncer $\rightarrow$ Postgres backends | Write multi-tenant RLS policy and verify index usage | `DB-06`, `DB-08` |
| `db-replication-ha-failover` | Replication, Lag & High Availability | Compare sync vs. async streaming/logical replication and mitigate read-after-write anomalies | `db-wal-crash-recovery`; `[XREF: Distributed Systems]` | Advanced | 45m | Illustration: Primary-replica WAL shipping & lag window | Design read-your-own-writes routing for dashboard UI | `DB-02`, `DB-06`, `DB-08` |
| `db-partitioning-sharding` | Table Partitioning & Horizontal Sharding | Design range/hash partitioning and sharding keys while avoiding hot shards and cross-shard joins | `db-replication-ha-failover`, `db-indexing-strategies-selectivity` | Advanced | 45m | Illustration: Consistent hashing vs. range hot-spotting | Partition 1B-row telemetry table by month + device hash | `DB-02`, `DB-06`, `DB-08` |
| `db-vacuum-bloat-tuning` | MVCC Maintenance: `VACUUM`, Bloat & XID Wraparound | Diagnose dead-tuple bloat, autovacuum tuning, and transaction ID wraparound risks | `db-mvcc-locking-ssi`, `db-query-planning-explain` | Advanced | 40m | Illustration: Heap page dead-tuple fragmentation & HOT updates | Tune autovacuum thresholds for write-heavy sensor table | `DB-06` |
| `db-geospatial-postgis-rtrees` | Geospatial Databases: PostGIS & R-Tree / GiST | Execute spatial containment and k-NN queries using bounding boxes and SRID projections | `db-indexing-strategies-selectivity`; `[XREF: Coordinate Systems]` | Advanced | 40m | Illustration: R-Tree MBR hierarchy & 2-phase spatial filter | Write PostGIS query finding sensors within 5km geofence | `DB-06`, `DB-07` |
| `db-timeseries-storage-brin` | Time-Series Workloads, Chunking & BRIN Indexes | Optimize append-only telemetry ingestion using time partitioning, compression, and BRIN | `db-partitioning-sharding` | Advanced | 35m | Illustration: BRIN block-range min/max summary vs. B-Tree | Compare B-Tree vs. BRIN index size on monotonic timestamps | `DB-06`, `DB-08` |
| `db-vector-search-hnsw` | Vector Databases & Approximate Nearest Neighbor (HNSW) | Balance recall, latency, and memory in HNSW/IVFFlat vector search (`pgvector`, MongoDB) | `db-indexing-strategies-selectivity`; `[XREF: AI and ML]` | Advanced | 45m | **Lab `LAB-DB-04`:** HNSW Graph Traversal & Recall Explorer | Tune `ef_search` to hit 95% recall under 10ms p99 | `DB-06`, `DB-08` |
| `db-polyglot-architecture-tradeoffs` | Polyglot Persistence & Engine Selection Trade-Offs | Select PostgreSQL, SQLite, MongoDB, or specialized engines based on workload invariants | All prior `db` units | Advanced | 35m | Illustration: Engine capability & operational-cost matrix | Justify database architecture for OpenSky platform | `DB-02`, `DB-06`, `DB-07`, `DB-08` |

### 6.4 Requirements Engineering (`req`)

| Proposed lesson ID | Title | Learning objective | Prerequisites | Depth | Estimated study time | Illustration or lab | Practice strategy | Research source IDs |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `req-needs-vs-requirements` | Needs vs. Requirements in the Engineering Lifecycle | Distinguish business/mission needs, stakeholder needs, and design-input requirements | Basic SE/SWE; `[XREF: Systems Engineering]` | Foundations | 30m | Illustration: Needs $\rightarrow$ Requirements $\rightarrow$ Design V-model | Classify 10 statements as need, requirement, or design | `REQ-01`, `REQ-02`, `REQ-03` |
| `req-stakeholder-analysis-elicitation` | Stakeholder Analysis & Elicitation Techniques | Map stakeholder power/interest and select structured interviews, workshops, or observation | `req-needs-vs-requirements` | Foundations | 35m | Illustration: Stakeholder power-interest & conflict map | Build stakeholder matrix for autonomous weather UAV | `REQ-01`, `REQ-03`, `REQ-04` |
| `req-conops-operational-scenarios` | CONOPS & Operational Scenarios | Author operational scenarios covering nominal, degraded, and off-nominal mission modes | `req-stakeholder-analysis-elicitation` | Foundations | 35m | Illustration: Mission phase timeline with off-nominal branches | Draft degraded-comms scenario for ground station | `REQ-01`, `REQ-03` |
| `req-iso29148-gtwr-quality` | Requirements Quality: ISO 29148 & INCOSE GtWR v4 | Apply ISO 29148 characteristics and INCOSE GtWR v4 rules to eliminate ambiguity and compound statements | `req-needs-vs-requirements` | Foundations | 45m | **Lab `LAB-REQ-01`:** Requirement Quality Linter & Refactorer | Audit and fix 8 defective requirements | `REQ-01`, `REQ-02` |
| `req-ears-syntax-patterns` | Structured Authoring with EARS Syntax | Author ubiquitous, event-driven, state-driven, unwanted-behavior, and optional requirements | `req-iso29148-gtwr-quality` | Foundations | 40m | Illustration: EARS pattern decision flowchart | Convert 6 prose paragraphs into EARS requirements | `REQ-05`, `REQ-02` |
| `req-nonfunctional-quality-attributes` | Non-Functional, Scientific & Stochastic Requirements | Specify measurable performance, reliability, safety, security, and statistical-bound NFRs | `req-ears-syntax-patterns` | Foundations | 40m | Illustration: Quality attribute scenario (stimulus $\rightarrow$ response measure) | Rewrite "system shall be fast and accurate" into testable NFRs | `REQ-01`, `REQ-04` |
| `req-decomposition-allocation-icds` | Decomposition, Allocation & Interface Control (ICDs) | Decompose system requirements to subsystems/software and define boundary ICDs | `req-nonfunctional-quality-attributes` | Applied | 45m | Illustration: System $\rightarrow$ Subsystem allocation tree & ICD | Allocate latency budget across sensor, bus, and UI | `REQ-01`, `REQ-03`, `REQ-07` |
| `req-specification-structures` | Specification Structures (StRS, SyRS, SRS) | Organize requirements baselines in documents or live databases per ISO/IEC/IEEE 29148 | `req-decomposition-allocation-icds` | Applied | 30m | Illustration: StRS $\rightarrow$ SyRS $\rightarrow$ SRS hierarchy | Map project artifacts to ISO 29148 clauses | `REQ-01`, `REQ-03` |
| `req-bidirectional-traceability-rtm` | Bidirectional Traceability & Impact Analysis | Construct Requirements Traceability Matrices (RTMs) to detect orphans and gold-plating | `req-decomposition-allocation-icds` | Applied | 40m | **Lab `LAB-REQ-02`:** Interactive RTM & Change-Impact Graph | Identify 2 orphan requirements and 1 unverified requirement | `REQ-01`, `REQ-03`, `REQ-07` |
| `req-prioritization-tradeoffs` | Prioritization & Trade-Off Analysis | Apply MoSCoW, Kano, and WSJF while respecting non-negotiable safety/regulatory constraints | `req-stakeholder-analysis-elicitation`, `req-decomposition-allocation-icds` | Applied | 35m | Illustration: Cost-value vs. safety-criticality matrix | Prioritize 10 backlog items under fixed schedule budget | `REQ-04` |
| `req-verification-validation-acceptance` | Verification, Validation & Acceptance Criteria | Map requirements to Test, Demonstration, Inspection, Analysis (TDIA) and BDD/Gherkin criteria | `req-bidirectional-traceability-rtm`; `[XREF: VV&A]` | Applied | 45m | Illustration: V&V method selection matrix | Write Gherkin acceptance criteria + TDIA mapping for 5 reqs | `REQ-01`, `REQ-03`, `REQ-04` |
| `req-baselines-change-control` | Baselines, Configuration & Change Control (ECP/CCB) | Execute Engineering Change Proposals (ECPs) with cost, schedule, and traceability impact analysis | `req-bidirectional-traceability-rtm` | Applied | 40m | Illustration: Baseline freeze & CCB decision workflow | Draft an ECP for a 2x sensor-sampling-rate increase | `REQ-01`, `REQ-03`, `REQ-04` |
| `req-quality-metrics-reviews` | Requirements Quality Metrics & Formal Reviews | Track volatility, defect density, and TBD/TBR burndown to gate design milestones | `req-baselines-change-control`, `req-iso29148-gtwr-quality` | Advanced | 35m | Illustration: Volatility spike vs. milestone readiness chart | Compute volatility metric and flag unstable subsystem | `REQ-02`, `REQ-03` |
| `req-agile-regulated-workflows` | Agile Requirements in Regulated & Safety-Critical Domains | Reconcile user stories and iterative sprints with ISO 29148 baselines and audit traceability | `req-verification-validation-acceptance`, `req-baselines-change-control` | Advanced | 40m | Illustration: Living backlog $\leftrightarrow$ living SRS baseline sync | Design sprint-level traceability workflow for medical/UAV team | `REQ-01`, `REQ-04` |
| `req-mbse-sysmlv2-integration` | MBSE Requirements Modeling in SysML v2.0 | Author SysML v2.0 textual requirements with `satisfy`, `verify`, and `derive` relationships | `req-bidirectional-traceability-rtm`; `[XREF: Digital Eng & MBSE]` | Advanced | 45m | **Lab `LAB-REQ-03`:** SysML v2.0 Requirements Graph Builder | Model 3 linked requirements + verification case in SysML v2 | `REQ-06`, `REQ-07` |

### 6.5 UX Design & Human-Computer Interaction (`ux`)

| Proposed lesson ID | Title | Learning objective | Prerequisites | Depth | Estimated study time | Illustration or lab | Practice strategy | Research source IDs |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `ux-perception-gestalt-attention` | Human Visual Perception, Gestalt & Selective Attention | Apply Gestalt grouping, preattentive attributes, and inattentional blindness to UI layout | None | Foundations | 35m | Illustration: Preattentive pop-out vs. conjunction search | Redesign a cluttered status panel using Gestalt proximity | `UX-01`, `UX-02` |
| `ux-working-memory-cognitive-load` | Working Memory, Cognitive Load & Mental Models | Design interfaces respecting Cowan's $4 \pm 1$ working-memory limit and Norman's gulfs | `ux-perception-gestalt-attention` | Foundations | 40m | Illustration: Intrinsic vs. extraneous cognitive load | Identify 4 sources of extraneous load in a config wizard | `UX-01`, `UX-02`, `UX-09` |
| `ux-hcd-iso9241-myths` | Human-Centered Design (ISO 9241-210) vs. UX Folklore | Execute iterative HCD and debunk myths (Miller $7 \pm 2$ menus, 3-click rule, universal 5-user rule) | `ux-working-memory-cognitive-load` | Foundations | 35m | Illustration: ISO 9241-210 iterative loop | Critique 5 popular UX heuristics against empirical evidence | `UX-03`, `UX-01` |
| `ux-user-research-task-analysis` | User Research, Contextual Inquiry & Task Analysis | Conduct Hierarchical Task Analysis (HTA) and Cognitive Task Analysis (CTA) for technical workflows | `ux-hcd-iso9241-myths` | Foundations | 40m | Illustration: HTA decomposition tree for fault triage | Build an HTA for an operator acknowledging a sensor outage | `UX-02`, `UX-03` |
| `ux-information-architecture-nav` | Information Architecture, Scent & Navigation | Structure complex applications using card sorting, information scent, and progressive disclosure | `ux-user-research-task-analysis` | Foundations | 35m | Illustration: Deep vs. broad IA & information scent | Reorganize a 40-item engineering menu via closed card sort | `UX-01`, `UX-09` |
| `ux-visual-hierarchy-color-type` | Visual Hierarchy, Typography, Color & Layout Grids | Apply typographic scale, OKLCH perceptual color, contrast ratios, and CVD-safe palettes | `ux-perception-gestalt-attention` | Foundations | 40m | Illustration: Typographic scale & CVD simulation | Fix low-contrast status badges for deuteranopia accessibility | `UX-01`, `UX-04`, `UX-06` |
| `ux-interaction-fitts-hick-laws` | Interaction Design: Fitts's Law, Hick-Hyman & Signifiers | Apply Fitts's Law, Hick-Hyman Law, and Norman's signifiers to responsive controls | `ux-visual-hierarchy-color-type`, `ux-working-memory-cognitive-load` | Applied | 45m | **Lab `LAB-UX-01`:** Fitts's Law & Hick-Hyman Interactive Lab | Measure personal $a, b$ parameters and optimize toolbar layout | `UX-01`, `UX-02`, `UX-09` |
| `ux-design-systems-tokens` | Design Systems, Tokens & Component Architecture | Architect semantic design tokens (color/spacing/elevation) and multi-state component specs | `ux-visual-hierarchy-color-type`, `ux-interaction-fitts-hick-laws` | Applied | 40m | Illustration: Primitive $\rightarrow$ Semantic $\rightarrow$ Component token tiers | Define light/dark semantic tokens for an engineering console | `UX-10`, `UX-04` |
| `ux-wireframing-prototyping-figma` | Wireframing, Prototyping & Figma Workflows | Build responsive Auto Layout wireframes and stateful interactive prototypes for user testing | `ux-information-architecture-nav`, `ux-design-systems-tokens` | Applied | 40m | Illustration: Low-fi wireframe $\rightarrow$ high-fi prototype fidelity | Construct interactive 3-screen alert-triage prototype flow | `UX-10`, `UX-03` |
| `ux-accessibility-wcag-audit` | Accessibility & WCAG 2.2 Level AA Engineering | Audit and remediate keyboard focus, ARIA landmarks/live regions, target size, and contrast | `ux-design-systems-tokens`, `ux-visual-hierarchy-color-type` | Applied | 45m | **Lab `LAB-UX-02`:** WCAG 2.2 Contrast, Focus & ARIA Auditor | Remediate 6 WCAG 2.2 AA defects in a live dashboard mock | `UX-04`, `UX-05` |
| `ux-usability-testing-metrics` | Usability Testing & Empirical Evaluation | Run moderated usability studies, compute task success & SUS scores, and interpret confidence intervals | `ux-wireframing-prototyping-figma`; `[XREF: Prob & Stats]` | Applied | 40m | Illustration: SUS score distribution & small-sample CI | Write a 5-task usability test script with success criteria | `UX-03`, `UX-02` |
| `ux-data-dense-tables-workflows` | Data-Dense Interfaces, Tables & Keyboard Ergonomics | Design high-density engineering tables with filtering, pinned columns, and keyboard shortcuts | `ux-interaction-fitts-hick-laws`, `ux-accessibility-wcag-audit` | Applied | 35m | Illustration: Information density vs. visual clutter spectrum | Design keyboard-navigable telemetry log table | `UX-01`, `UX-06` |
| `ux-scientific-viz-marks-channels` | Scientific Visualization: Marks, Channels & Expressiveness | Select perceptually accurate visual encodings using Munzner's channel effectiveness ranking | `ux-visual-hierarchy-color-type` | Advanced | 45m | Illustration: Munzner's magnitude/identity channel ranking | Replace a misleading 3D pie/dual-axis chart with small multiples | `UX-06`, `UX-01` |
| `ux-colormaps-perceptual-uniformity` | Perceptual Colormaps & Scientific Heatmaps | Explain why Rainbow/Jet distorts data and select Viridis, Cividis, or diverging perceptual maps | `ux-scientific-viz-marks-channels` | Advanced | 35m | Illustration: Luminance monotonicity of Jet vs. Viridis | Diagnose false contour artifact in a Jet thermal heatmap | `UX-06`, `UX-01` |
| `ux-uncertainty-visualization` | Uncertainty Visualization & Probabilistic Displays | Communicate error bounds and ensembles via HOPs, quantile dotplots, and gradient plots | `ux-scientific-viz-marks-channels`; `[XREF: Prob & Stats]` | Advanced | 45m | **Lab `LAB-UX-03`:** Uncertainty Encoding & HOPs Explorer | Choose uncertainty encoding for UAV trajectory cone | `UX-06` |
| `ux-multimonitor-operator-consoles` | Real-Time Operator Interfaces & Multi-Monitor Workstations | Design multi-monitor command consoles managing visual span, bezel boundaries, and dark-room ergonomics | `ux-data-dense-tables-workflows`, `ux-scientific-viz-marks-channels` | Advanced | 40m | Illustration: 3-monitor primary/secondary/reference ergonomic zones | Allocate map, telemetry, and alarm views across 3 displays | `UX-02`, `UX-07` |
| `ux-situation-awareness-endsley` | Situation Awareness (SA) & Automation Ergonomics | Design displays supporting Endsley's SA Levels 1–3 and mitigating out-of-the-loop complacency | `ux-multimonitor-operator-consoles`, `ux-working-memory-cognitive-load` | Advanced | 45m | Illustration: Endsley SA Levels 1 (Perceive) $\rightarrow$ 2 $\rightarrow$ 3 (Project) | Add Level 3 predictive trend envelope to a static gauge | `UX-02`, `UX-07` |
| `ux-alert-prioritization-isa182` | Alert Prioritization & Alarm Fatigue (ANSI/ISA-18.2) | Apply ISA-18.2 alarm rationalization, priority tiers, shelving, and flood suppression | `ux-situation-awareness-endsley`, `ux-accessibility-wcag-audit` | Advanced | 45m | **Lab `LAB-UX-04`:** ISA-18.2 Alarm Flood & Rationalization Simulator | Rationalize 15 raw alerts into 3 priority tiers + log-only | `UX-08`, `UX-02` |

---

## 7. Illustration and Interactive Lab Specifications

All 18 interactive labs below are designed for deterministic browser execution (TypeScript/Canvas/SVG/WASM) with zero backend dependency.

### 7.1 Concurrency & Parallel Programming Labs

* **`LAB-CONC-01` — Scaling & Queueing Explorer** (`conc-scaling-laws-amdahl-gustafson`, reused in `conc-parallel-decomposition-patterns`)
  * **Educational Purpose:** Build intuition for diminishing returns in parallel scaling and queue saturation.
  * **Concepts Demonstrated:** Amdahl's Law, Gustafson's Law, Little's Law ($L = \lambda W$), communication overhead.
  * **Learner Inputs:** Parallelizable fraction $p \in [0, 1]$, core count $N \in [1, 128]$, sync overhead $\alpha \in [0, 0.05]$, arrival rate $\lambda$, service latency $W$.
  * **Expected Visual Outputs:** Dual speedup curves (Amdahl vs. Gustafson) with asymptote marker $1/(1-p)$; queue-depth meter.
  * **Underlying Model:** $S_{\text{Amdahl}}(N) = \frac{1}{(1-p) + p/N + \alpha N}$ and $S_{\text{Gustafson}}(N) = (1-p) + pN$.
  * **Assumptions/Limitations:** Assumes uniform work division and linear overhead term $\alpha N$.
  * **Default Scenario:** $p = 0.90, N = 16, \alpha = 0$ (shows $S = 6.4\times$ ceiling).
  * **Validation Cases:** $p=0.5, N\to\infty \Rightarrow S \to 2.0$; $p=1.0, \alpha=0 \Rightarrow S = N$.

* **`LAB-CONC-02` — Deadlock & Interleaving Simulator** (`conc-races-deadlocks-liveness`, reused in `conc-testing-sanitizers-determinism`)
  * **Educational Purpose:** Demonstrate non-deterministic thread interleavings and Coffman deadlock cycles.
  * **Concepts Demonstrated:** Lost updates on `count++`, resource allocation graph cycles, lock-ordering fix.
  * **Learner Inputs:** Step-by-step thread scheduler selector (Thread A / Thread B), toggle "Consistent Lock Ordering".
  * **Expected Visual Outputs:** Live register/memory state table + Resource Allocation Graph highlighting deadlock cycle in red.
  * **Underlying Model:** Discrete-step state machine simulating 2 threads, 2 mutexes (`M1`, `M2`), and 1 shared variable.
  * **Assumptions/Limitations:** Pedagogical 2-thread model; abstracts OS preemption quantum.
  * **Default Scenario:** Thread A locks `M1` then `M2`; Thread B locks `M2` then `M1`.
  * **Validation Cases:** Interleaving `A:lock(M1) -> B:lock(M2) -> A:lock(M2)` enters deadlocked state; enabling lock ordering eliminates all reachable deadlock states.

* **`LAB-CONC-03` — Event Loop & Microtask Visualizer** (`conc-async-event-loops`)
  * **Educational Purpose:** Clarify JS/Python single-threaded event-loop scheduling and starvation.
  * **Concepts Demonstrated:** Call stack, microtask queue (`Promise.then`), macrotask queue (`setTimeout`), CPU-blocking starvation.
  * **Learner Inputs:** Preset code snippets (nested promises, blocking loop, `setTimeout(0)`), step/play speed.
  * **Expected Visual Outputs:** Animated Call Stack, Microtask Queue, Macrotask Queue, and console output log.
  * **Underlying Model:** Deterministic ECMAScript HTML event-loop turn simulator.
  * **Assumptions/Limitations:** Abstracts browser rendering/rAF timing to a simplified paint tick.
  * **Default Scenario:** `console.log` + `setTimeout(0)` + `Promise.resolve().then(...)`.
  * **Validation Cases:** Microtasks always drain completely before the next macrotask executes.

* **`LAB-CONC-04` — Cache Line & False Sharing Simulator** (`conc-cpu-caches-false-sharing`)
  * **Educational Purpose:** Visualize why two threads updating *different* variables on the same 64-byte cache line stall each other.
  * **Concepts Demonstrated:** 64-byte cache lines, MESI states (Modified, Exclusive, Shared, Invalid), padding fix.
  * **Learner Inputs:** Toggle "Adjacent Struct Fields (Unpadded)" vs. "64-Byte Padded", step through Core 0 / Core 1 writes.
  * **Expected Visual Outputs:** Core 0 & Core 1 L1 cache-line tiles flashing MESI states + simulated bus invalidation counter.
  * **Underlying Model:** 2-core MESI snooping coherence state machine.
  * **Assumptions/Limitations:** Simplified single-level L1 + bus model (omits L2/L3 directory latency details).
  * **Default Scenario:** Unpadded `{ int a; int b; }` updated alternately by Core 0 and Core 1.
  * **Validation Cases:** Unpadded produces 1 invalidation per alternating write; padded produces 0 cross-core invalidations.

### 7.2 Software Design Patterns Labs

* **`LAB-PAT-01` — Pattern Intent & Boundary Classifier** (`pat-structural-adapter-facade-proxy`)
  * **Educational Purpose:** Train learners to distinguish structurally similar patterns by architectural intent.
  * **Concepts Demonstrated:** Adapter (interface translation), Facade (subsystem simplification), Proxy (access/lifecycle control), Decorator (behavior layering).
  * **Learner Inputs:** Select architectural requirement cards and drag/connect wrapper components between Client and Target.
  * **Expected Visual Outputs:** Interactive call-flow diagram + immediate feedback contrasting interface change vs. behavior change.
  * **Underlying Model:** Rule-based intent-to-pattern mapping matrix.
  * **Assumptions/Limitations:** Focuses on canonical single-purpose wrappers; real code sometimes blends Proxy + Decorator.
  * **Default Scenario:** Legacy sensor SDK with incompatible method signatures (resolves to Adapter).
  * **Validation Cases:** Interface mismatch $\to$ Adapter; identical interface + caching/auth $\to$ Proxy; identical interface + composable wrapping $\to$ Decorator.

* **`LAB-PAT-02` — Command Stack & Undo/Redo Tracer** (`pat-behavioral-strategy-command`)
  * **Educational Purpose:** Demonstrate encapsulating mutations as reversible Command objects.
  * **Concepts Demonstrated:** Command pattern, `execute()`/`undo()`, Undo/Redo stacks, branching history truncation.
  * **Learner Inputs:** Canvas actions (Move, Resize, Recolor), Undo, Redo, Clear.
  * **Expected Visual Outputs:** Mini engineering diagram canvas synced with live Undo Stack and Redo Stack visualizations.
  * **Underlying Model:** Immutable state snapshots / inverse-delta command stack.
  * **Assumptions/Limitations:** Bounded stack depth (20 commands).
  * **Default Scenario:** 3 pre-populated shape commands ready to undo/redo.
  * **Validation Cases:** Executing a new command after Undo clears the Redo stack.

* **`LAB-PAT-03` — Refactoring Step-Diff & Coupling Analyzer** (`pat-refactoring-toward-patterns`)
  * **Educational Purpose:** Show how incremental refactoring reduces cyclomatic complexity and coupling without breaking tests.
  * **Concepts Demonstrated:** Extract Method, Replace Conditional with Polymorphism/Strategy, Dependency Injection.
  * **Learner Inputs:** Step slider (Step 0: Monolith $\to$ Step 4: Clean Strategy + DI), toggle Java / TypeScript view.
  * **Expected Visual Outputs:** Side-by-side highlighted code diff + live Cyclomatic Complexity and Afferent/Efferent Coupling gauges + green test-suite indicator.
  * **Underlying Model:** Pre-computed AST metrics across verified refactoring stages.
  * **Assumptions/Limitations:** Guided step-through rather than free-form IDE compiler.
  * **Default Scenario:** Pricing/routing engine with 5-branch nested `if/else`.
  * **Validation Cases:** Cyclomatic complexity monotonically decreases from 12 $\to$ 3 while test pass rate stays 100%.

### 7.3 Database Engineering Labs

* **`LAB-DB-01` — B+Tree vs. LSM-Tree Storage Simulator** (`db-storage-pages-btrees-lsm`, reused in `db-indexing-strategies-selectivity`)
  * **Educational Purpose:** Contrast in-place B+Tree page splits against append-only LSM-Tree MemTable flushes and SSTable compaction.
  * **Concepts Demonstrated:** B+Tree node splitting, tree height, LSM MemTable, SSTable levels, read/write amplification.
  * **Learner Inputs:** Insert/Lookup key, workload preset (Sequential Insert vs. Random Insert vs. Point Read), node order $B$.
  * **Expected Visual Outputs:** Side-by-side animated B+Tree and LSM-Tree (MemTable + L0/L1 SSTables) with I/O page-read/write counters.
  * **Underlying Model:** Deterministic B+Tree ($B=4$) and 2-level LSM-Tree simulator.
  * **Assumptions/Limitations:** Small branching factor ($B=4$) for visual clarity; real 8KB pages hold hundreds of keys.
  * **Default Scenario:** 12 random key insertions showing B+Tree split vs. LSM sequential flush.
  * **Validation Cases:** B+Tree lookup visits $\le h$ nodes; LSM point read checks MemTable then Bloom filters/SSTables.

* **`LAB-DB-02` — Interactive `EXPLAIN ANALYZE` Plan Explorer** (`db-query-planning-explain`)
  * **Educational Purpose:** Teach engineers to read PostgreSQL execution trees and spot cost/cardinality mismatches.
  * **Concepts Demonstrated:** Seq Scan vs. Index Scan vs. Bitmap Heap Scan; Hash Join vs. Nested Loop; estimated vs. actual row skew.
  * **Learner Inputs:** Toggle index presence, toggle `ANALYZE` statistics staleness, switch predicate sargability (`WHERE year(ts) = 2026` vs. range).
  * **Expected Visual Outputs:** Interactive execution plan tree highlighting bottleneck node, buffers read, and estimated-vs.-actual row ratio.
  * **Underlying Model:** Deterministic cost-model simulator calibrated to PostgreSQL 19 `EXPLAIN (ANALYZE, BUFFERS)` structure.
  * **Assumptions/Limitations:** Simulated 1M-row table statistics (no live Postgres server required).
  * **Default Scenario:** Non-sargable date function forcing Seq Scan (450ms) $\to$ range predicate enabling Index Scan (2ms).
  * **Validation Cases:** Adding index on non-sargable query still yields Seq Scan; rewriting to range switches to Index Scan.

* **`LAB-DB-03` — Transaction Isolation & Write-Skew Simulator** (`db-acid-isolation-anomalies`, reused in `db-mvcc-locking-ssi`)
  * **Educational Purpose:** Make abstract isolation anomalies concrete through step-by-step dual-transaction interleaving.
  * **Concepts Demonstrated:** Dirty Read, Non-Repeatable Read, Phantom Read, Write Skew, Snapshot Isolation vs. `SERIALIZABLE` (SSI).
  * **Learner Inputs:** Isolation level selector (`READ COMMITTED`, `REPEATABLE READ` [Postgres SI], `SERIALIZABLE`), transaction step buttons.
  * **Expected Visual Outputs:** Timeline lanes for `T1` and `T2`, MVCC tuple version table (`xmin`/`xmax`), invariant-violation alert banner.
  * **Underlying Model:** MVCC snapshot visibility rules + SSI rw-antidependency cycle detector.
  * **Assumptions/Limitations:** Models PostgreSQL's MVCC semantics (where `READ UNCOMMITTED` behaves as `READ COMMITTED`).
  * **Default Scenario:** Two on-call engineers concurrently checking `COUNT(*) >= 2` and going off-call under `REPEATABLE READ` (triggers write skew).
  * **Validation Cases:** Under `REPEATABLE READ`, both commit and invariant breaks; under `SERIALIZABLE`, `T2` aborts with `SQLSTATE 40001`.

* **`LAB-DB-04` — HNSW Graph Traversal & Recall Explorer** (`db-vector-search-hnsw`)
  * **Educational Purpose:** Build intuition for hierarchical approximate nearest neighbor search and recall/latency trade-offs.
  * **Concepts Demonstrated:** Multi-layer HNSW graph, greedy descent from top layer, `ef_search` candidate queue, recall@k.
  * **Learner Inputs:** Click query point in 2D space, adjust `ef_search` ($1 \dots 32$), toggle exact brute-force ground truth overlay.
  * **Expected Visual Outputs:** 3-layer 2D graph showing traversal path, visited nodes count, and live Recall@5 percentage.
  * **Underlying Model:** Deterministic 2D HNSW graph (100 synthetic vectors, 3 layers).
  * **Assumptions/Limitations:** 2D Euclidean space for visualizability (real embeddings are 384–1536D cosine/inner-product).
  * **Default Scenario:** `ef_search = 8`, showing 90%+ recall while visiting $<15\%$ of nodes.
  * **Validation Cases:** Increasing `ef_search` monotonically increases or maintains Recall@5 and visited node count.

### 7.4 Requirements Engineering Labs

* **`LAB-REQ-01` — Requirement Quality Linter & Refactorer** (`req-iso29148-gtwr-quality`, reused in `req-ears-syntax-patterns`)
  * **Educational Purpose:** Give immediate feedback on requirement defects per ISO 29148 and INCOSE GtWR v4.
  * **Concepts Demonstrated:** Ambiguous/vague words ("fast", "user-friendly"), compound statements ("and/or"), passive voice, missing units/tolerances, EARS structure.
  * **Learner Inputs:** Edit requirement text or select EARS template slots (`<trigger>`, `<system>`, `<response>`).
  * **Expected Visual Outputs:** Inline defect highlights mapped to GtWR v4 rule IDs + quality score checklist.
  * **Underlying Model:** Deterministic rule-based lexical/structural linter (regex + EARS slot parser).
  * **Assumptions/Limitations:** Lexical linting catches syntactic/ambiguity defects, not domain correctness (explicitly noted to learner).
  * **Default Scenario:** *"The system should quickly process sensor data and display it nicely to the user."* (flags 4 defects).
  * **Validation Cases:** Rewriting to *"When a telemetry packet arrives, the Ingestion Service shall persist the record within 50 ms at p99."* passes all syntactic checks.

* **`LAB-REQ-02` — Interactive RTM & Change-Impact Graph** (`req-bidirectional-traceability-rtm`, reused in `req-baselines-change-control`)
  * **Educational Purpose:** Visualize bidirectional traceability and automated blast-radius calculation during change control.
  * **Concepts Demonstrated:** Forward/backward traceability, orphan requirements, unverified requirements, ECP impact propagation.
  * **Learner Inputs:** Click any Stakeholder Need, System Requirement, Design Element, or Test Case to simulate a modification or deletion.
  * **Expected Visual Outputs:** Directed traceability graph highlighting upstream rationale and downstream impacted design/V&V nodes + orphan warning badges.
  * **Underlying Model:** Directed Acyclic Graph (DAG) traversal (BFS upstream/downstream).
  * **Assumptions/Limitations:** Static 15-node OpenSky UAV dataset.
  * **Default Scenario:** Modifying `SYS-REQ-04` (telemetry rate 1 Hz $\to$ 10 Hz) highlights 2 software reqs, 1 DB schema element, and 3 test cases.
  * **Validation Cases:** Removing link to Stakeholder Need triggers "Orphan Requirement" flag; removing link to Test Case triggers "Unverified" flag.

* **`LAB-REQ-03` — SysML v2.0 Requirements Graph Builder** (`req-mbse-sysmlv2-integration`)
  * **Educational Purpose:** Connect SysML v2.0 textual notation directly to its underlying traceability graph.
  * **Concepts Demonstrated:** `requirement def`, `subject`, `require constraint`, `satisfy`, `verify`.
  * **Learner Inputs:** Toggle or edit constrained SysML v2.0 textual blocks (`satisfy` / `verify` bindings).
  * **Expected Visual Outputs:** Live synchronized graphical requirements diagram showing `«requirement»`, `«part»`, and `«verification»` nodes and typed edges.
  * **Underlying Model:** Lightweight constrained parser for SysML v2.0 requirement subset.
  * **Assumptions/Limitations:** Supports requirements subset only, not full SysML v2 behavioral modeling.
  * **Default Scenario:** `TelemetryLatencyReq` satisfied by `IngestionPipeline` and verified by `LatencyBenchTest`.
  * **Validation Cases:** Deleting `verify` statement updates node status badge to "Unverified" in diagram.

### 7.5 UX Design & HCI Labs

* **`LAB-UX-01` — Fitts's Law & Hick-Hyman Interactive Lab** (`ux-interaction-fitts-hick-laws`)
  * **Educational Purpose:** Let engineers empirically measure their own motor/decision-time curves and verify both laws.
  * **Concepts Demonstrated:** Fitts's Law $MT = a + b \log_2(D/W + 1)$, Index of Difficulty (ID), Hick-Hyman Law $RT = a + b \log_2(n+1)$.
  * **Learner Inputs:** Click 12 alternating target pairs of varying distance $D$ and width $W$; toggle Menu Size $n \in \{2, 4, 8, 16\}$.
  * **Expected Visual Outputs:** Real-time scatter plot of $MT$ vs. $ID$ with ordinary-least-squares regression line ($a, b, R^2$).
  * **Underlying Model:** Browser high-resolution timer (`performance.now()`) + linear regression.
  * **Assumptions/Limitations:** Mouse/trackpad vs. touch input yields different $a, b$ slopes (highlighted as an ergonomic takeaway).
  * **Default Scenario:** 12-trial Fitts calibration followed by menu-size comparison.
  * **Validation Cases:** Regression slope $b > 0$ for valid trials; $ID = \log_2(D/W + 1)$ matches analytical formula.

* **`LAB-UX-02` — WCAG 2.2 Contrast, Focus & ARIA Auditor** (`ux-accessibility-wcag-audit`)
  * **Educational Purpose:** Provide hands-on practice calculating WCAG luminance contrast and fixing keyboard/ARIA barriers.
  * **Concepts Demonstrated:** WCAG 2.2 relative luminance contrast ratio ($4.5:1$ / $3:1$), Target Size Minimum ($24\times24$ px), Focus Visible, `aria-live`.
  * **Learner Inputs:** Foreground/background color pickers, button size slider, toggle keyboard-only navigation mode + simulated screen-reader log.
  * **Expected Visual Outputs:** Live contrast ratio badge (Fail / AA / AAA), simulated deuteranopia/protanopia preview, and screen-reader announcement stream.
  * **Underlying Model:** Exact W3C WCAG 2.2 sRGB relative luminance formula + SVG color-matrix CVD filters.
  * **Assumptions/Limitations:** Screen-reader log simulates ARIA tree semantics rather than native OS voice engines.
  * **Default Scenario:** Dark-mode dashboard card with `#666` text on `#222` background (fails AA at $3.1:1$) and $16\times16$ px close icon.
  * **Validation Cases:** `#FFFFFF` on `#000000` $= 21.0:1$; `#767676` on `#FFFFFF` $\approx 4.54:1$ (passes AA normal text).

* **`LAB-UX-03` — Uncertainty Encoding & HOPs Explorer** (`ux-uncertainty-visualization`)
  * **Educational Purpose:** Demonstrate how different uncertainty encodings alter human probability judgment.
  * **Concepts Demonstrated:** Error bars (within-the-bar bias), gradient/fan plots, quantile dotplots, Hypothetical Outcome Plots (HOPs).
  * **Learner Inputs:** Switch encoding mode (Error Bar, Fan Plot, Quantile Dotplot, Animated HOPs), adjust mean $\mu$ and standard deviation $\sigma$, set threshold line $T$.
  * **Expected Visual Outputs:** Synchronized visual display + learner probability-estimation check against true $P(X > T) = 1 - \Phi((T-\mu)/\sigma)$.
  * **Underlying Model:** Normal distribution CDF $\Phi$ and seeded Monte Carlo draws for HOPs.
  * **Assumptions/Limitations:** Univariate Gaussian model for clarity.
  * **Default Scenario:** UAV wind-drift forecast ($\mu = 12\text{ m/s}, \sigma = 3\text{ m/s}$, safety threshold $T = 15\text{ m/s}$, true exceedance $15.9\%$).
  * **Validation Cases:** Animated HOPs draw frequency converges to $1 - \Phi((T-\mu)/\sigma)$.

* **`LAB-UX-04` — ISA-18.2 Alarm Flood & Rationalization Simulator** (`ux-alert-prioritization-isa182`)
  * **Educational Purpose:** Let engineers experience alarm fatigue firsthand and measure how ISA-18.2 rationalization restores operator response time.
  * **Concepts Demonstrated:** Alarm flood ($>10$ alarms / 10 min), chattering alarms, priority tiers, shelving/suppression, operator missed-event rate.
  * **Learner Inputs:** Toggle "Raw Unrationalized Stream" vs. "ISA-18.2 Rationalized (Deadbands + Priority Tiers + Shelving)"; click to acknowledge critical faults.
  * **Expected Visual Outputs:** Live scrolling alarm console, alarms/min gauge, and operator detection latency/miss-rate scorecard.
  * **Underlying Model:** Discrete-event telemetry generator injecting 1 critical fault amidst configurable chattering/low-priority noise.
  * **Assumptions/Limitations:** Compressed 60-second simulation timescale representing a 10-minute operational window.
  * **Default Scenario:** Unrationalized flood (40 alerts/min) masking a Critical Battery Thermal Runaway alert.
  * **Validation Cases:** Enabling rationalization drops active operator-facing rate to $<1$ critical/high alert per window and reduces detection latency.

---

## 8. Assessment and Capstone Strategies

Each course separates **conceptual understanding** (recall, tracing, diagnosing) from **applied engineering competence** (designing, implementing, optimizing, justifying trade-offs).

* **Formative Knowledge Checks (Every Lesson):** 2–4 targeted items (predict-the-output traces, anomaly identification, trade-off multiple-choice with distractor explanations).
* **Worked Example Strategy:** Every Applied/Advanced lesson includes a *broken-first* or *naive-first* worked example followed by a step-by-step engineered remediation.
* **Unit-Level Assessments:** 1 scenario-based synthesis problem per unit requiring learners to combine 2–3 lessons (e.g., reading an `EXPLAIN` plan + designing an index + verifying write amplification).
* **Cumulative Assessment:** End-of-course timed diagnostic exam (25–30 scenario questions mapped 1:1 to Terminal Learning Objectives).
* **Recommended Capstone Projects:**
  * **Concurrency (`conc`):** *High-Throughput Telemetry Ingestion Pipeline* — Design and benchmark a bounded, backpressure-aware multi-stage pipeline with structured cancellation, false-sharing elimination, and a deterministic concurrency test suite.
  * **Design Patterns (`pat`):** *Extensible Telemetry Decoder & Command-Stack Editor* — Refactor a provided legacy monolith into a modular plugin architecture (Adapter + Strategy + Factory + DI) with an ADR justifying rejected patterns.
  * **Database Engineering (`db`):** *OpenSky Hybrid Data Platform* — Design the normalized PostgreSQL 19 schema, BRIN/PostGIS/`pgvector` indexes, SQLite WAL edge-sync cache, and SSI-safe transaction workflow for a 10M-row sensor workload.
  * **Requirements Engineering (`req`):** *OpenSky Autonomous Weather UAV Specification Package* — Deliver a CONOPS, 20 EARS/GtWR-compliant requirements, bidirectional RTM, V&V TDIA matrix, SysML v2.0 model snippet, and an ECP impact analysis.
  * **UX Design & HCI (`ux`):** *OpenSky Ground Control & Telemetry Workstation* — Deliver an end-to-end HCD package: HTA/CTA, IA, Figma design tokens, WCAG 2.2 AA audit, uncertainty-aware trajectory display, and ISA-18.2 rationalized alarm console.

---

## 9. Progressive Engineering Case Studies

### 9.1 Evaluation of the Shared Scenario: *OpenSky Atmospheric & Telemetry Monitoring Platform*
* **Verdict:** **Recommended as a federated anchor**, not a rigid straitjacket.
  * **Strong Natural Fit (`conc`, `db`, `req`, `ux`):** An unclassified network of autonomous atmospheric sensor drones/stations streaming high-frequency telemetry to a ground-control workstation naturally unites concurrent ingestion (`conc`), time-series/geospatial/vector storage (`db`), formal mission-to-software requirements (`req`), and real-time operator dashboards (`ux`).
  * **Partial Fit (`pat`):** OpenSky works well for backend ingestion plugins (Adapter, Strategy, Repository, DI), but forcing UI undo/redo (Command) or complex document trees (Composite) onto a telemetry pipeline feels artificial. Therefore, `pat` uses OpenSky for backend/enterprise units and a **Modular Engineering Diagram Editor** for Command/Composite/Frontend units.

### 9.2 UX & HCI End-to-End Progressive Design Case Study (*OpenSky Ground Control Station*)
1. **Unit 1.1–1.2 (Research & IA):** Conduct contextual inquiry and HTA with weather-station operators; map cognitive load during storm-event triage; structure 3-tier navigation IA.
2. **Unit 2.1 (Interaction & Design Systems):** Apply Fitts's Law to emergency-abort vs. routine controls; define dark-room semantic design tokens in Figma; build stateful Auto Layout wireframes.
3. **Unit 2.2 (Accessibility & Evaluation):** Run WCAG 2.2 AA contrast/keyboard/ARIA-live audit; execute a 5-task moderated usability test and compute SUS score.
4. **Unit 3.1 (Scientific & Uncertainty Viz):** Replace Jet radar heatmaps with Viridis; add HOPs/fan-plot uncertainty cones to UAV flight-path projections.
5. **Unit 3.2 (Operator Console, SA & Alarms):** Allocate map, telemetry, and alerts across a 3-monitor console; add Level 3 predictive battery-depletion envelopes; rationalize 40 raw alerts/min into ISA-18.2 tiers.

---

## 10. Course-Specific Quality Rubrics

Every course must pass a 10-dimension review gate (scored 1–4; minimum 3.5 average, zero 1s) prior to merge:

| Dimension | Pass Criteria (Score $\ge 3$) | High-Risk Technical Areas Requiring Independent SME Review |
| :--- | :--- | :--- |
| **1. Curriculum Completeness** | All mapped lessons, objectives, and prerequisites present; zero unaddressed preflight gaps | `conc`: C++26/Java 25–28/Python 3.15 runtime parity |
| **2. Prerequisite Sequencing** | Strict DAG ordering; no forward references to untaught concepts | `conc`: Async/Structured before Memory Models |
| **3. Technical Accuracy** | 100% verified formulas, code snippets, and standard citations | `db`: Postgres MVCC/SSI; `req`: SysML v2.0 grammar |
| **4. Instructional Clarity** | Intuition precedes formalism; jargon defined on first use | `conc`: Happens-before; `ux`: Cognitive load & SA |
| **5. Visual Effectiveness** | Every figure/lab directly teaches a mechanism (zero decorative art) | `ux`: Perceptual colormaps & CVD-safe illustrations |
| **6. Lab Correctness** | All validation cases pass deterministically; assumptions stated | `db`: `EXPLAIN` cost model; `ux`: WCAG luminance math |
| **7. Assessment Alignment** | Every TLO mapped to formative + unit + capstone assessments | `pat`: Evaluating trade-off judgment, not rote UML |
| **8. Accessibility** | All lessons & labs meet WCAG 2.2 AA (keyboard, alt text, contrast) | `ux`: Interactive labs themselves must be AA-compliant |
| **9. Workplace Relevance** | Examples reflect production LTS tooling and unclassified STEM domains | `req`: Defense/scientific realism without restricted info |
| **10. Source Traceability** | Every technical claim cites a stable `CONC/PAT/DB/REQ/UX-*` source ID | `ux`: Primary literature for debunked folklore |

---

## 11. Implementation Recommendations

1. **Phased Authoring Order:** Author `conc` and `req` first (they establish upstream terminology for `db` and `ux`), followed by `pat` and `db`, and finally `ux` (which integrates component patterns and operator-console requirements).
2. **Shared Lab Engine Primitives:** Build reusable UI components for (a) step-by-step timeline/interleaving players (`LAB-CONC-02`, `LAB-CONC-03`, `LAB-DB-03`), (b) interactive DAG/graph explorers (`LAB-DB-02`, `LAB-DB-04`, `LAB-REQ-02`, `LAB-REQ-03`), and (c) real-time metric/chart canvases (`LAB-CONC-01`, `LAB-UX-01`, `LAB-UX-03`).
3. **LTS-First Code Blocks:** Pin code examples to Java 25 LTS, TypeScript 6.0+, Python 3.14/3.15, C++20/23 (with C++26 badges), PostgreSQL 18/19, SQLite 3.54, and MongoDB 8.0 LTS.

---

## 12. Unresolved Decisions and Verification Requirements

* **Repository Authoring Schema Reconciliation (CRITICAL):** Because `docs/authoring.md` and `docs/course-agent-brief.md` could not be fetched in this environment, the engineering integration lead must validate:
  1. Exact JSON/MDX/YAML frontmatter schema for Course → Group → Unit → Lesson definitions.
  2. Exact interactive lab registration/embedding API and accessibility harness.
  3. Exact lesson IDs for all `[XREF: ...]` placeholders referencing existing Fieldbook courses.
* **Technical Verification Gates:** All items `VER-01` through `VER-11` from `batch-05-research-preflight.md` remain active pre-publication gates, with highest priority on Java `StructuredTaskScope` preview flags, SysML v2.0 formal syntax, and WCAG 2.2 AA compliance of all newly built interactive labs.