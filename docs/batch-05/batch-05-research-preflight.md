# Fieldbook — Batch 5 Research and Curriculum Preflight

**Document Status:** Preflight Research & Curriculum Architecture Specification  
**Target Audience:** Multi-Agent Course Authoring, Implementation, and Verification Pipeline  
**Date of Research Baseline:** December 2026  
**Scope:** Five Batch 5 Courses — (1) Concurrency & Parallel Programming, (2) Software Design Patterns, (3) Database Engineering, (4) Requirements Engineering, (5) UX Design & Human-Computer Interaction  

---

## A. Executive Summary

### 1. Strategic Overview
Batch 5 expands Fieldbook's catalog from foundational STEM, systems, and distributed infrastructure topics into five high-leverage software and human-systems engineering disciplines. Together, these courses bridge low-level execution mechanics (Concurrency & Parallel Programming, Database Engineering), maintainable software structure (Software Design Patterns), rigorous problem definition (Requirements Engineering), and human-centered operational interfaces (UX Design & Human-Computer Interaction).

### 2. Recommended Course Scope & Sizing
Rather than artificially capping lesson counts, each course is scoped to achieve workplace-ready proficiency for practicing software engineers, systems engineers, and technical leads:
* **Concurrency & Parallel Programming (16–20 modules):** Spans hardware memory models, OS threading, synchronization primitives, structured concurrency, asynchronous I/O, SIMD/GPU data parallelism, and deterministic testing across Java (JDK 25 LTS / 26–28 preview-to-final structured concurrency), C++ (C++20/23/26), Python (3.13–3.15 free-threaded PEP 703 & `asyncio`), and JavaScript/TypeScript (event loop, Web Workers, `SharedArrayBuffer`).
* **Software Design Patterns (14–16 modules):** Reframes classical Gang of Four (GoF) and enterprise patterns through modern type systems, composition-first design, functional alternatives, and frontend component architecture, using Java 25+ and TypeScript 6.0/7.0.
* **Database Engineering (18–22 modules):** Covers relational theory, SQL:2023, B-Tree/LSM storage internals, MVCC/isolation anomalies, query optimization, replication/partitioning, and specialized engines (NoSQL, geospatial, time-series, vector) grounded in PostgreSQL 19, SQLite 3.54, and MongoDB 9.0/8.0 LTS.
* **Requirements Engineering (14–16 modules):** Aligns ISO/IEC/IEEE 29148:2018 and INCOSE Guide to Writing Requirements (GtWR v4) with Agile workflows and SysML v2.0 MBSE integration, emphasizing unclassified defense, aerospace, and scientific software applicability.
* **UX Design & Human-Computer Interaction (16–20 modules):** Grounds interface engineering in empirical cognitive psychology, ISO 9241-210:2019, WCAG 2.2 Level AA, Figma design systems, and high-consequence engineering interfaces (scientific visualization, uncertainty encoding, multi-monitor operator workstations, situation awareness, and ISA-18.2 alarm management).

### 3. Major Risks & Curriculum Decisions
* **Version Drift Risk (High):** Several target technologies underwent major shifts in 2025–2026: C++26 completed technical finalization in November 2026; Java Structured Concurrency transitioned through JEP 525 (JDK 26) and JEP 533 (JDK 27) toward JEP 543 (JDK 28); Python free-threaded builds (PEP 703) matured in Python 3.14/3.15; PostgreSQL 19 (Nov 2026) and MongoDB 9.0 (Sept 2026) shipped; OMG published formal SysML v2.0 (Sept 2025); and WCAG 3.0 remains a Working Draft (Sept 2026) while WCAG 2.2 is the enforceable standard. Authoring agents must pin lab runtimes and explicitly separate stable standards from preview/draft specifications.
* **Pseudoscience & Cargo-Culting Risk (High in UX & Design Patterns):** Both UX ("Miller's $7 \pm 2$ rule for menus", "3-click rule") and Design Patterns (over-engineering Singleton/Visitor in modern languages with first-class functions) suffer from pervasive industry myths. Courses must explicitly debunk these using primary literature.
* **Scope Overlap Risk (Medium):** Concurrency, Database Engineering, and existing *Distributed Systems* share locking, MVCC, and replication concepts. Requirements Engineering overlaps heavily with *Systems Engineering*, *Digital Engineering & MBSE*, and *Verification, Validation & Accreditation*. Clear ownership boundaries are defined in Section B.

---

## B. Shared Curriculum Coordination

### 1. Cross-Course Prerequisite Relationships
*Note: Existing Fieldbook courses are referenced by title only; no lesson IDs are assumed.*

| Batch 5 Course | Recommended Existing Fieldbook Prerequisites | Recommended Batch 5 Co-/Prerequisites |
| :--- | :--- | :--- |
| **Concurrency & Parallel Programming** | *Software Architecture & System Design* (basic), *Applied Engineering Mathematics* (for Amdahl/Gustafson scaling) | None (feeds into *Database Engineering*) |
| **Software Design Patterns** | *Software Architecture & System Design*, *Software Testing & Quality Engineering* | *Concurrency & Parallel Programming* (optional, for thread-safe patterns) |
| **Database Engineering** | *Software Architecture & System Design*, *Computer Networking* (for replication/RPC), *Distributed Systems* (recommended for sharding/consensus) | *Concurrency & Parallel Programming* (for locking/MVCC intuition) |
| **Requirements Engineering** | *Systems Engineering*, *Digital Engineering & MBSE* (helpful), *Verification, Validation & Accreditation* (helpful) | *UX Design & HCI* (complementary for user research & task analysis) |
| **UX Design & HCI** | *Probability, Statistics & Data Analysis* (for usability metrics & uncertainty viz) | *Requirements Engineering* (for stakeholder/task alignment), *Software Design Patterns* (for frontend component architecture) |

### 2. Shared Terminology Alignment
Authoring agents must enforce consistent definitions across courses:
* **Isolation vs. Consistency:** In *Database Engineering*, "Consistency" in ACID is an application-level invariant (C), distinct from "Consistency" in CAP/distributed memory models (linearizability/sequential consistency), which is owned by *Concurrency & Parallel Programming* and *Distributed Systems*.
* **Verification vs. Validation (V&V):** Must align with ISO/IEC/IEEE 29148 and existing *Verification, Validation & Accreditation*: **Verification** = "built the system right" (conformance to specified requirements); **Validation** = "built the right system" (fulfillment of stakeholder needs in operational context).
* **Concurrency vs. Parallelism:** *Concurrency* is the composition of independently executing computations (structure); *Parallelism* is the simultaneous execution of multiple computations on multiple hardware resources (execution).
* **Baseline vs. Snapshot:** In *Requirements Engineering*, a *baseline* is a formally reviewed and agreed-upon specification serving as the basis for change control. In *Database Engineering*, a *snapshot* is a point-in-time consistent view of database state (MVCC).

### 3. Overlapping Topics & Recommended Ownership

| Overlapping Topic | Primary Owner | Secondary / Cross-Referencing Courses | Boundary Guidance |
| :--- | :--- | :--- | :--- |
| **MVCC, Locking, Deadlocks, Isolation Levels** | *Database Engineering* (transactional isolation, phantom reads, SSI) | *Concurrency & Parallel Programming* (OS mutexes, lock-free atomics, Coffman deadlock conditions) | Concurrency owns OS/memory-level synchronization; Database owns transactional ACID semantics and storage-level locking. |
| **Replication, Sharding, CAP/PACELC, Consensus** | *Distributed Systems* (existing) | *Database Engineering* (PostgreSQL streaming/logical replication, MongoDB replica sets/sharding) | Database Engineering focuses on concrete DBMS replication/partitioning mechanics and cross-references *Distributed Systems* for Raft/Paxos theory. |
| **Frontend Component Patterns & Design Systems** | *UX Design & HCI* (design tokens, accessibility, component semantics, Figma) | *Software Design Patterns* (compound components, state reducers, headless UI code patterns) | UX owns visual/interaction/accessibility architecture; Design Patterns owns TypeScript code structure and state management patterns. |
| **Stakeholder Analysis, User Research & Task Analysis** | *Requirements Engineering* (elicitation, CONOPS, formal stakeholder needs) | *UX Design & HCI* (contextual inquiry, cognitive task analysis, personas, usability testing) | Requirements Engineering owns formal elicitation-to-specification traceability; UX owns empirical human-factors and cognitive task methods. |
| **MBSE / SysML v2 Requirements Traceability** | *Digital Engineering & MBSE* (existing) | *Requirements Engineering* (`satisfy`, `verify`, `deriveReqt` relationships in SysML v2) | Requirements Engineering teaches requirements modeling semantics and traceability workflows, deferring full SysML v2 language mastery to *Digital Engineering & MBSE*. |
| **Concurrency Testing & Property-Based Testing** | *Concurrency & Parallel Programming* (stress testing, linters, TSan, deterministic simulation) | *Software Testing & Quality Engineering* (existing) | Concurrency owns race detectors, model checking, and non-determinism mitigation. |

### 4. Potential Circular Dependencies & Resolution
* **Concurrency $\leftrightarrow$ Database Engineering:** Database transactions rely on concurrency concepts, while concurrent systems often use databases for coordination. **Resolution:** *Concurrency & Parallel Programming* is upstream; *Database Engineering* assumes basic familiarity with threads, locks, and deadlocks.
* **Requirements Engineering $\leftrightarrow$ UX Design & HCI:** User research informs requirements, and requirements constrain UX design. **Resolution:** Treat as **parallel/peer courses** with explicit cross-references rather than strict prerequisites.
* **Software Design Patterns $\leftrightarrow$ UX Design & HCI:** Design systems bridge code architecture and visual design. **Resolution:** Keep *Software Design Patterns* focused on code-level composition/state patterns and *UX Design & HCI* focused on interaction/visual/accessibility architecture.

---

## C. Individual Course Research Dossiers

---

### Course 1: Concurrency & Parallel Programming

#### 1. Recommended Audience and Prerequisite Knowledge
* **Audience:** Mid-to-senior software engineers, systems programmers, backend/infrastructure engineers, and scientific computing developers.
* **Prerequisites:** Proficiency in at least one mainstream language (Java, C++, Python, or TypeScript/JavaScript); basic understanding of OS processes, memory layout (stack vs. heap), and asymptotic complexity. Recommended existing Fieldbook courses: *Software Architecture & System Design*, *Applied Engineering Mathematics*.

#### 2. Scope and Expected Depth
Comprehensive treatment from hardware memory hierarchies and cache coherence up to high-level structured concurrency, async runtimes, and SIMD/GPU data parallelism. Learners should be able to diagnose data races and false sharing, select appropriate synchronization primitives, reason about happens-before memory ordering, and benchmark parallel speedup rigorously.

#### 3. Authoritative Source Inventory

| Source ID | Title | Author or organization | Version/date | URL | Relevant sections | Accessibility | Verification status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `CONC-01` | *The Art of Multiprocessor Programming* | Maurice Herlihy, Nir Shavit, Victor Luchangco, Michael Spear | 2nd Ed. (2020) | https://www.elsevier.com/books/the-art-of-multiprocessor-programming/herlihy/978-0-12-415950-1 | Ch. 1–3 (Mutual Exclusion, Concurrent Objects), Ch. 7–10 (Spin Locks, Linked Lists, Queues) | Paywalled (Textbook) | Identified (not inspected directly) |
| `CONC-02` | *Java Concurrency in Practice* | Brian Goetz et al. | 1st Ed. (2006) | https://jcip.net/ | Ch. 2–3 (Thread Safety, Sharing Objects), Ch. 10 (Liveness), Ch. 16 (Java Memory Model) | Paywalled (Textbook) | Identified (classic baseline; note JDK 5 era) |
| `CONC-03` | *C++ Concurrency in Action* | Anthony Williams | 2nd Ed. (2019) | https://www.manning.com/books/c-plus-plus-concurrency-in-action-second-edition | Ch. 2–5 (Thread Mgmt, Memory Model, Atomics), Ch. 7 (Lock-free) | Paywalled (Textbook) | Identified |
| `CONC-04` | *JEP 543: Structured Concurrency* | OpenJDK (Alan Bateman, Viktor Klang, Ron Pressler) | Created Aug 2026, Updated Oct 2026 (JDK 28) | https://openjdk.org/jeps/543 | Summary, Goals, `StructuredTaskScope`, Joiners, cancellation semantics | Public | Inspected via search snippet |
| `CONC-05` | *PEP 703 – Making the Global Interpreter Lock Optional in CPython* | Sam Gross / Python Software Foundation | Jan 2023 (Implemented 3.13–3.15) | https://peps.python.org/pep-0703/ | Reference counting, Biased RC, GC changes | Public | Inspected via search snippet |
| `CONC-06` | *Python Support for Free Threading* | Python Software Foundation | Python 3.15.2 Docs (2026) | https://docs.python.org/3/howto/free-threading-python.html | `sys._is_gil_enabled()`, performance overhead (1–8%) | Public | Inspected via search snippet |
| `CONC-07` | *ISO/IEC 14882 (C++26) Working Draft / WG21 Trip Reports* | ISO/IEC JTC 1/SC 22/WG21; Herb Sutter | Nov 2026 (Finalized) | https://herbsutter.com/2026/11/21/c26-is-done-again-trip-report-november-2026-iso-c-standards-meeting-buzios-brazil/ | C++26 standardization status, `std::execution` (senders/receivers), SIMD | Public (Trip Report); ISO Standard Paywalled | Inspected via search snippet |
| `CONC-08` | *Is Parallel Programming Hard, And, If So, What Can You Do About It?* | Paul E. McKenney | 2nd Ed. (Continuous, 2023+) | https://mirrors.edge.kernel.org/pub/linux/kernel/people/paulmck/perfbook/perfbook.html | Ch. 3 (Hardware/Cache), Ch. 9 (Deferred Processing/RCU), Ch. 15 (Memory Ordering) | Public (Open Access PDF) | Identified |
| `CONC-09` | *Java Language Specification (JLS) — Chapter 17: Threads and Locks* | Oracle / OpenJDK | Java SE 25 (2025) | https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html | §17.4 Memory Model (happens-before) | Public | Identified |
| `CONC-10` | *ECMAScript Language Specification — Memory Model & Agent Clusters* | Ecma International (TC39) | ECMA-262 (2025/2026) | https://tc39.es/ecma262/ | SharedArrayBuffer, Atomics, Agent Clusters | Public | Identified |

#### 4. Comprehensive Curriculum Coverage Map

| Topic | Learning objective | Depth | Supporting source IDs | Prerequisites | Recommended course destination | Verification notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Concurrency vs. Parallelism & Hardware Fundamentals | Distinguish structural concurrency from hardware parallelism; analyze Amdahl's and Gustafson's laws | Foundational | `CONC-01`, `CONC-08` | Basic OS & math | Module 1 | Verify Amdahl/Gustafson equations and communication overhead extensions |
| OS Threads, Virtual Threads & Coroutines | Compare 1:1 OS threads, M:N virtual threads (Java Loom), and stackless coroutines (JS/Python `async`) | Foundational | `CONC-02`, `CONC-04`, `CONC-06` | Module 1 | Module 2 | Verify Java 25+ virtual thread pinning fixes (JEP 491) |
| Synchronization Primitives & Mutual Exclusion | Apply mutexes, semaphores, condition variables, read-write locks, and monitors safely | Foundational | `CONC-01`, `CONC-02`, `CONC-03` | Module 2 | Module 3 | Verify spurious wakeup handling across C++, Java, Python |
| Race Conditions, Deadlocks & Liveness Hazards | Diagnose data races, race conditions, Coffman deadlock conditions, livelock, and starvation | Foundational | `CONC-01`, `CONC-02` | Module 3 | Module 4 | Clarify distinction between data race (UB in C++) and logical race condition |
| CPU Caches, Coherence & False Sharing | Explain MESI coherence, cache lines, and mitigate false sharing via padding/alignment | Applied | `CONC-08`, `CONC-03` | Module 1 | Module 5 | Verify `std::hardware_destructive_interference_size` caveats in C++ |
| Memory Models & Happens-Before | Reason about instruction reordering, sequential consistency, acquire-release, and relaxed atomics | Advanced | `CONC-03`, `CONC-08`, `CONC-09`, `CONC-10` | Module 4, 5 | Module 6 | Verify C++ memory orders vs. Java `volatile`/`VarHandle` vs. JS `Atomics` |
| Lock-Free & Wait-Free Data Structures | Implement CAS loops and identify the ABA problem and memory reclamation challenges | Advanced | `CONC-01`, `CONC-03`, `CONC-08` | Module 6 | Module 7 | Verify C++26 hazard pointers / RCU status |
| Asynchronous Programming & Event Loops | Design non-blocking I/O systems using JS event loop, Python `asyncio`, and Java `CompletableFuture` | Applied | `CONC-06`, `CONC-10` | Module 2 | Module 8 | Verify microtask vs. macrotask queue semantics in JS |
| Structured Concurrency | Enforce lexical task lifetimes, cancellation propagation, and error containment | Applied | `CONC-04` | Module 2, 8 | Module 9 | Note Java JEP 525/533/543 evolution; compare Python `asyncio.TaskGroup` and C++ `std::jthread` |
| Python GIL & Free-Threaded Execution | Evaluate CPython GIL constraints, `multiprocessing`, and PEP 703 free-threaded builds | Applied | `CONC-05`, `CONC-06` | Module 2, 3 | Module 10 | Verify Python 3.14/3.15 free-threaded status and C-extension compatibility |
| Parallel Decomposition Patterns | Apply data parallelism, task parallelism, pipelines, map-reduce, and work-stealing | Applied | `CONC-01`, `CONC-08` | Module 1, 2 | Module 11 | Compare Java ForkJoinPool, C++ parallel algorithms, JS Web Workers |
| SIMD & GPU Computing Fundamentals | Vectorize numerical kernels (SIMD) and explain GPU SIMT execution, warp divergence, and memory coalescing | Advanced | `CONC-07`, `CONC-08` | Module 5, 11 | Module 12 | Keep vendor-neutral (CUDA/SYCL/WebGPU concepts) |
| Determinism, Testing & Verification | Detect concurrency bugs using ThreadSanitizer, stress testing, and deterministic simulation | Applied | `CONC-02`, `CONC-03` | Module 4, 6 | Module 13 | Cross-ref *Software Testing & Quality Engineering* |

#### 5. Recommended Foundational, Applied, and Advanced Topics
* **Foundational:** Concurrency vs. parallelism, threads/processes, mutexes/semaphores/condition variables, Coffman deadlock conditions, basic `async/await`.
* **Applied:** Structured concurrency (`StructuredTaskScope`, `TaskGroup`), thread pools and work-stealing, Python free-threading vs. multiprocessing, JS Web Workers + `SharedArrayBuffer`, cache-line false sharing, ThreadSanitizer/race detection.
* **Advanced:** C++/Java/ECMAScript memory models (acquire-release, relaxed atomics), lock-free CAS & ABA problem, RCU/hazard pointers, SIMD vectorization, GPU SIMT architecture and memory coalescing.

#### 6. Important Formulas, Algorithms, Standards, and Technical Conventions
* **Amdahl's Law (Fixed Problem Size):**
  $$S_{\text{latency}}(N) = \frac{1}{(1 - p) + \frac{p}{N}}$$
  where $p$ is the parallelizable fraction and $N$ is the number of processors.
* **Gustafson's Law (Scaled Problem Size):**
  $$S_{\text{scaled}}(N) = (1 - p) + p N = N - (1 - p)(N - 1)$$
* **Little's Law (Concurrency & Queueing):**
  $$L = \lambda W$$
  where $L$ is average concurrent items in system, $\lambda$ is arrival rate, and $W$ is average latency.
* **Coffman Deadlock Conditions:** Mutual exclusion, hold and wait, no preemption, circular wait.
* **Standards/Specs:** ISO/IEC 14882 (C++20/23/26), JLS §17 (Java SE 25), PEP 703 (Python), ECMA-262 Memory Model.

#### 7. Common Misconceptions and Failure Modes
* **"Volatile makes operations atomic":** False in C++ (`volatile` is for MMIO, not thread synchronization) and partially false in Java (`volatile` guarantees visibility/ordering, not compound read-modify-write atomicity like `x++`).
* **"`async/await` makes CPU-bound code parallel":** False in single-threaded event loops (JS, Python `asyncio`); CPU-bound work blocks the event loop.
* **"Lock-free is always faster than mutexes":** False under high contention due to cache-line bouncing (CAS retry storms).
* **"Python cannot run threads in parallel":** Outdated blanket statement; I/O and C extensions (NumPy) already released the GIL, and PEP 703 free-threaded builds (Python 3.13–3.15) enable true multi-core Python bytecode execution.

#### 8. Recommended Illustrations and Interactive Labs
* **Illustrations:** MESI cache-coherence state transitions & false sharing diagram; Happens-Before graph for acquire-release; Structured concurrency lexical task tree vs. unstructured orphan threads; GPU warp divergence visualization.
* **Interactive Labs:** (1) False-sharing benchmark (padded vs. unpadded counters); (2) Deadlock reproduction and lock-ordering fix; (3) Structured concurrency fan-out with timeout and sibling cancellation; (4) Event-loop starvation visualizer.

#### 9. Recommended Engineering Applications and Case Studies
* High-throughput telemetry ingestion pipeline (bounded ring buffer + backpressure).
* Scientific numerical kernel optimization (scalar $\rightarrow$ SIMD $\rightarrow$ multi-threaded work-stealing).
* Real-time radar/sensor frame processing (cross-referencing *Digital Signal Processing* and *Radar Engineering*).

#### 10. Suggested Knowledge Checks and Practical Exercises
* Trace interleavings of two threads executing `count++` without synchronization to prove lost updates.
* Refactor an unstructured `ExecutorService` / `Promise.all` fan-out into structured concurrency with proper cancellation.
* Diagnose a subtle memory-ordering bug using Litmus tests (Store Buffering / Message Passing).

#### 11. Deferred or Excluded Topics
* Distributed consensus (Raft/Paxos) $\rightarrow$ *Distributed Systems*.
* Transactional MVCC & SQL isolation $\rightarrow$ *Database Engineering*.
* Formal model checking with TLA+ / Promela $\rightarrow$ Optional advanced track or future formal methods course.
* Deep CUDA kernel tuning / PTX assembly $\rightarrow$ Future GPU Computing specialist course.

#### 12. Technical Verification Checklist
* [ ] Verify Java `StructuredTaskScope` API syntax against JEP 525 (JDK 26) / JEP 543 (JDK 28) and note preview vs. final status.
* [ ] Verify Python free-threaded build flags (`python3.15t` / `--disable-gil`) and `sys._is_gil_enabled()`.
* [ ] Verify C++20/23/26 atomic/jthread examples compile cleanly with `-fsanitize=thread` under GCC 16 / Clang.
* [ ] Confirm all Amdahl/Gustafson/Little's Law numerical examples.

---

### Course 2: Software Design Patterns

#### 1. Recommended Audience and Prerequisite Knowledge
* **Audience:** Software engineers, technical leads, and frontend/backend developers who know OOP/FP syntax and want to design maintainable, evolvable systems.
* **Prerequisites:** Working knowledge of Java or TypeScript, basic OOP (interfaces, inheritance, generics), and unit testing. Recommended existing Fieldbook courses: *Software Architecture & System Design*, *Software Testing & Quality Engineering*.

#### 2. Scope and Expected Depth
Moves beyond rote memorization of 1994 GoF diagrams to practical, modern software design. Evaluates when classical patterns are essential, when modern language features (lambdas, records/sealed types, discriminated unions, modules) supersede them, and how to refactor toward patterns incrementally without over-engineering. Prioritizes Java 25+ and TypeScript 6.0/7.0.

#### 3. Authoritative Source Inventory

| Source ID | Title | Author or organization | Version/date | URL | Relevant sections | Accessibility | Verification status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `PAT-01` | *Design Patterns: Elements of Reusable Object-Oriented Software* | Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides (GoF) | 1st Ed. (1994) | https://www.informit.com/store/design-patterns-elements-of-reusable-object-oriented-9780201633610 | Ch. 1 (Intro, Composition over Inheritance), Ch. 3–5 (Creational, Structural, Behavioral) | Paywalled (Textbook) | Identified |
| `PAT-02` | *Patterns of Enterprise Application Architecture* | Martin Fowler | 1st Ed. (2002) | https://martinfowler.com/books/eaa.html | Domain Logic, Data Source (Repository, Unit of Work, Data Mapper), Web Presentation | Paywalled (Book); Catalog summaries Public | Identified |
| `PAT-03` | *Refactoring: Improving the Design of Existing Code* | Martin Fowler | 2nd Ed. (2018) | https://martinfowler.com/books/refactoring.html | Ch. 3 (Bad Smells), Ch. 6–12 (Refactoring Catalog in JS) | Paywalled (Book) | Identified |
| `PAT-04` | *Effective Java* | Joshua Bloch | 3rd Ed. (2018) | https://www.oreilly.com/library/view/effective-java-3rd/9780134686097/ | Items 1–2 (Builders/Static Factories), Item 18 (Composition over Inheritance), Items 42–44 (Lambdas) | Paywalled (Book) | Identified |
| `PAT-05` | *TypeScript 6.0 Documentation & Release Notes* | Microsoft | TypeScript 6.0 (2026) | https://www.typescriptlang.org/docs/handbook/release-notes/typescript-6-0.html | Strict defaults, discriminated unions, structural typing | Public | Inspected via search snippet |
| `PAT-06` | *Patterns.dev — Modern Web App Design Patterns* | Lydia Hallie, Addy Osmani | Continuous (2023–2026) | https://www.patterns.dev/ | React/Frontend patterns (Compound, Provider, Hooks, Container/Presentational) | Public | Identified |
| `PAT-07` | *A Philosophy of Software Design* | John Ousterhout | 2nd Ed. (2021) | https://web.stanford.edu/~ouster/cgi-bin/book.php | Deep vs. Shallow Modules, Information Hiding, Strategic Programming | Paywalled (Book) | Identified |

#### 4. Comprehensive Curriculum Coverage Map

| Topic | Learning objective | Depth | Supporting source IDs | Prerequisites | Recommended course destination | Verification notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Design Principles, Coupling, Cohesion & Deep Modules | Evaluate module boundaries using coupling, cohesion, and Ousterhout's deep-module principle | Foundational | `PAT-01`, `PAT-07` | Basic OOP | Module 1 | Contrast shallow boilerplate wrappers with deep abstractions |
| SOLID Principles & Critical Trade-offs | Apply SRP, OCP, LSP, ISP, DIP while recognizing over-abstraction failure modes | Foundational | `PAT-01`, `PAT-04` | Module 1 | Module 2 | Emphasize behavioral subtyping (Liskov & Wing) for LSP |
| Composition over Inheritance & Structural Typing | Replace fragile inheritance hierarchies with delegation, mixins, and TypeScript structural interfaces | Foundational | `PAT-01`, `PAT-04`, `PAT-05` | Module 1, 2 | Module 3 | Compare Java nominal typing vs. TypeScript structural typing |
| Dependency Injection & Inversion of Control | Decouple object creation from behavior using constructor injection and composition roots | Foundational | `PAT-02`, `PAT-04` | Module 2, 3 | Module 4 | Show plain-code DI before framework containers (Spring/NestJS) |
| Creational Patterns (Factory, Builder, Prototype, Singleton) | Select appropriate creation patterns; critique Singleton as global state | Applied | `PAT-01`, `PAT-04` | Module 3, 4 | Module 5 | Compare Java Builder vs. TypeScript options objects + `Partial<T>` |
| Structural Patterns (Adapter, Facade, Decorator, Proxy, Composite) | Adapt legacy/external boundaries and compose behavior dynamically | Applied | `PAT-01`, `PAT-04` | Module 3 | Module 6 | Distinguish Decorator, Proxy, and Adapter by intent, not UML shape |
| Behavioral Patterns (Strategy, Observer, Command, State, Chain of Responsibility) | Encapsulate varying algorithms, event propagation, and state transitions | Applied | `PAT-01`, `PAT-04`, `PAT-05` | Module 3 | Module 7 | Show modern functional equivalents (lambdas/closures) |
| Modern Language Features & Functional Alternatives | Replace boilerplate GoF patterns with Java sealed classes/pattern matching and TS discriminated unions | Applied | `PAT-04`, `PAT-05` | Module 5–7 | Module 8 | Verify Java 25 pattern matching `switch` vs. Visitor pattern |
| Enterprise & Data Access Patterns | Implement Repository, Unit of Work, DTO, Service Layer, and Domain Model boundaries | Applied | `PAT-02` | Module 4, 6 | Module 9 | Cross-ref *Database Engineering* for ORM/SQL implications |
| Frontend Component & State Patterns | Architect scalable UI components using Compound Components, Headless UI, State Reducers, and Providers | Applied | `PAT-06`, `PAT-05` | Module 3, 7 | Module 10 | Coordinate with *UX Design & HCI* on design systems |
| Refactoring Toward Patterns & Anti-Patterns | Identify code smells (God Object, Anemic Domain, Shotgun Surgery) and refactor safely with tests | Applied | `PAT-03`, `PAT-07` | Module 1–9 | Module 11 | Cross-ref *Software Testing & Quality Engineering* |
| Pattern Selection Trade-offs & Architectural Fit | Justify pattern adoption vs. YAGNI/KISS in real engineering reviews | Advanced | `PAT-01`, `PAT-07` | Module 1–11 | Module 12 | Include decision matrix and ADR (Architecture Decision Record) exercise |

#### 5. Recommended Foundational, Applied, and Advanced Topics
* **Foundational:** Cohesion/coupling, deep modules, SOLID (with caveats), composition over inheritance, constructor-based dependency injection.
* **Applied:** GoF Creational/Structural/Behavioral patterns in Java 25 & TypeScript 6/7, functional replacements (first-class functions, algebraic data types/discriminated unions), Enterprise patterns (Repository, Unit of Work, DTO), Frontend component patterns.
* **Advanced:** Refactoring legacy monoliths toward patterns, anti-pattern remediation, trade-off analysis (indirection cost vs. extensibility), designing plugin/extensible architectures.

#### 6. Important Formulas, Algorithms, Standards, and Technical Conventions
* **Liskov Substitution Principle (Behavioral Subtyping):** If $S$ is a subtype of $T$, objects of type $T$ may be replaced with objects of type $S$ without altering any desirable properties (preconditions cannot be strengthened; postconditions cannot be weakened; invariants must be preserved).
* **TypeScript 6.0+ Conventions:** `strict: true`, `module: "esnext"`, discriminated unions with exhaustive `never` checks.
* **Java 25+ Conventions:** `record`, `sealed interface`, exhaustive `switch` expressions for sum types.

#### 7. Common Misconceptions and Failure Modes
* **"More patterns = better architecture":** Pattern-itis / over-engineering adds indirection, hurts readability, and creates "shallow modules" (Ousterhout).
* **"Singleton is a good default for shared services":** Singleton introduces hidden global state and breaks test isolation; prefer dependency injection with singleton *lifetime* managed at the composition root.
* **"Visitor is the best way to add operations to ASTs/hierarchies":** Largely superseded in Java 21–25 (`sealed` + pattern matching) and TypeScript (discriminated unions) when the set of types is closed.
* **"SOLID rules are absolute laws":** Blindly applying SRP or OCP leads to class explosion and premature abstraction.

#### 8. Recommended Illustrations and Interactive Labs
* **Illustrations:** Side-by-side UML vs. modern functional/ADT equivalents; Adapter vs. Decorator vs. Proxy intent comparison; Dependency graph before/after Inversion of Control; Refactoring "Before/After" diff maps.
* **Interactive Labs:** (1) Refactor a tangled `if/else` pricing/routing engine into Strategy + Factory (Java & TS); (2) Replace a fragile inheritance tree with Composition + Discriminated Unions; (3) Build a Headless/Compound UI component in TypeScript.

#### 9. Recommended Engineering Applications and Case Studies
* Telemetry parser plugin architecture (Strategy + Adapter + Factory).
* Undo/Redo command pipeline in an engineering CAD/diagramming tool (Command + Memento).
* Multi-backend persistence layer (Repository + Unit of Work + Dependency Injection).

#### 10. Suggested Knowledge Checks and Practical Exercises
* Given a 150-line legacy class with 4 code smells, identify the smells and propose a minimal refactoring sequence (explicitly rejecting unnecessary patterns).
* Compare implementing an expression evaluator via GoF Visitor vs. Java `sealed` records / TS discriminated unions.

#### 11. Deferred or Excluded Topics
* Microservices/distributed patterns (Saga, Circuit Breaker, CQRS/Event Sourcing) $\rightarrow$ *Software Architecture & System Design* and *Distributed Systems*.
* Low-level concurrency patterns (Active Object, Thread-Specific Storage) $\rightarrow$ *Concurrency & Parallel Programming*.

#### 12. Technical Verification Checklist
* [ ] Verify all TypeScript examples compile under TypeScript 6.0+ with `strict: true`.
* [ ] Verify all Java examples compile under Java 25 LTS using modern `record` and `sealed` syntax where appropriate.
* [ ] Confirm behavioral subtyping examples accurately reflect Liskov & Wing (1994).

---

### Course 3: Database Engineering

#### 1. Recommended Audience and Prerequisite Knowledge
* **Audience:** Backend engineers, data engineers, systems architects, and technical leads building data-intensive applications.
* **Prerequisites:** Proficiency in at least one programming language; basic familiarity with data structures (trees, hash tables) and concurrency concepts. Recommended existing Fieldbook courses: *Software Architecture & System Design*, *Computer Networking*, *Distributed Systems*.

#### 2. Scope and Expected Depth
Covers both logical data modeling (relational algebra, normalization, SQL:2023) and physical database internals (B+Trees, LSM-Trees, WAL, MVCC, query planners, isolation anomalies, replication, sharding), plus modern specialized workloads (document, geospatial, time-series, vector). Uses **PostgreSQL 19**, **SQLite 3.54**, and **MongoDB 9.0 / 8.0 LTS** as concrete reference implementations.

#### 3. Authoritative Source Inventory

| Source ID | Title | Author or organization | Version/date | URL | Relevant sections | Accessibility | Verification status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `DB-01` | *Database System Concepts* | Abraham Silberschatz, Henry F. Korth, S. Sudarshan | 7th Ed. (2019) | https://www.db-book.com/ | Ch. 2–7 (Relational/SQL/Normalization), Ch. 14–19 (Indexing, Query Opt, Transactions, Recovery) | Paywalled (Textbook); Slides Public | Identified |
| `DB-02` | *Designing Data-Intensive Applications* | Martin Kleppmann | 1st Ed. (2017; 2nd Ed. in progress) | https://dataintensive.net/ | Ch. 2–3 (Data Models, Storage), Ch. 5–7 (Replication, Partitioning, Transactions) | Paywalled (Book) | Identified |
| `DB-03` | *Database Internals* | Alex Petrov | 1st Ed. (2019) | https://www.databass.dev/ | Part I: Storage Engines (B-Trees, LSM-Trees, WAL, Compaction) | Paywalled (Book) | Identified |
| `DB-04` | *CMU 15-445/645: Intro to Database Systems* | Andy Pavlo (Carnegie Mellon University) | Fall 2024/2025/2026 | https://15445.courses.cs.cmu.edu/ | Full syllabus, lecture notes (Storage, Indexes, Query Execution, MVCC, ARIES) | Public | Identified |
| `DB-05` | *ISO/IEC 9075:2023 (SQL:2023)* | ISO/IEC JTC 1/SC 32 | June 2023 | https://blogs.oracle.com/sql/general-availability-of-the-sql2023-standard | Part 2 (Foundation), Part 16 (SQL/PGQ), JSON data type | Standard Paywalled; Summaries Public | Inspected via search snippet |
| `DB-06` | *PostgreSQL 19 Official Documentation* | PostgreSQL Global Development Group | PostgreSQL 19 (Nov 19, 2026) | https://www.postgresql.org/about/news/postgresql-19-released-3449/ | MVCC, EXPLAIN, Indexing (B-Tree, GIN, GiST, BRIN), Partitioning, Replication | Public | Inspected via search snippet |
| `DB-07` | *SQLite Official Documentation & Release History* | SQLite Consortium | SQLite 3.54.1 (Oct 2026) / 3.53.6 (Nov 2026) | https://www.sqlite.org/chronology.html | WAL mode, File Format, Query Planner, FTS5, R-Tree | Public | Inspected via search snippet |
| `DB-08` | *MongoDB Official Documentation & Lifecycle* | MongoDB, Inc. | MongoDB 9.0 (Sept 2026) / 8.0 LTS | https://www.mongodb.com/legal/support-policy/lifecycles | WiredTiger storage, Aggregation Pipeline, Replica Sets, Sharding, Vector Search | Public | Inspected via search snippet |
| `DB-09` | *A Critique of ANSI SQL Isolation Levels* | Hal Berenson, Phil Bernstein, Jim Gray, et al. | SIGMOD 1995 | https://www.microsoft.com/en-us/research/publication/a-critique-of-ansi-sql-isolation-levels/ | Snapshot Isolation, Write Skew, Lost Update anomalies | Public (Research Paper) | Identified |

#### 4. Comprehensive Curriculum Coverage Map

| Topic | Learning objective | Depth | Supporting source IDs | Prerequisites | Recommended course destination | Verification notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Relational Model & Normalization (1NF–BCNF) | Design relational schemas free of update/insertion/deletion anomalies; justify intentional denormalization | Foundational | `DB-01`, `DB-05` | Basic data structures | Module 1 | Clarify BCNF vs. 3NF trade-offs |
| Modern SQL (SQL:2023), CTEs & Window Functions | Write analytical and transactional queries using joins, recursive CTEs, window functions, and JSONB | Foundational | `DB-05`, `DB-06`, `DB-07` | Module 1 | Module 2 | Highlight PostgreSQL vs. SQLite SQL dialect differences |
| Storage Engines: Pages, B+Trees & LSM-Trees | Compare read/write/space amplification of B+Trees (PostgreSQL/SQLite/WiredTiger) vs. LSM-Trees | Applied | `DB-02`, `DB-03`, `DB-04` | Module 1 | Module 3 | Verify PostgreSQL heap + TID vs. SQLite clustered `WITHOUT ROWID` |
| Indexing Strategies (B-Tree, Hash, GIN, GiST, BRIN) | Select composite, covering, partial, and specialized indexes based on query selectivity | Applied | `DB-01`, `DB-06`, `DB-07` | Module 2, 3 | Module 4 | Verify leftmost-prefix rule and index-only scan visibility map in Postgres |
| Query Planning, Cost Models & `EXPLAIN ANALYZE` | Interpret execution plans (Seq/Index/Bitmap scans; Nested Loop, Hash, Merge joins) and fix regressions | Applied | `DB-01`, `DB-04`, `DB-06` | Module 2, 4 | Module 5 | Compare `EXPLAIN (ANALYZE, BUFFERS)` in Postgres vs. `EXPLAIN QUERY PLAN` in SQLite |
| Transactions, ACID & Isolation Anomalies | Diagnose dirty reads, non-repeatable reads, phantoms, lost updates, and write skew | Applied | `DB-01`, `DB-02`, `DB-09` | Module 2 | Module 6 | Emphasize Berenson et al. (1995): ANSI SQL-92 definitions are incomplete |
| Concurrency Control: 2PL, MVCC & SSI | Explain how PostgreSQL MVCC (tuple versions, `VACUUM`), SQLite WAL, and SSI prevent anomalies | Advanced | `DB-04`, `DB-06`, `DB-07` | Module 3, 6 | Module 7 | Note PostgreSQL `REPEATABLE READ` implements Snapshot Isolation |
| Crash Recovery & Write-Ahead Logging (WAL) | Trace WAL/ARIES redo-undo recovery, checkpoints, and fsync durability guarantees | Applied | `DB-01`, `DB-03`, `DB-04` | Module 3, 6 | Module 8 | Compare SQLite rollback journal vs. WAL mode |
| Replication & High Availability | Configure and reason about synchronous vs. asynchronous replication, replication lag, and failover | Applied | `DB-02`, `DB-06`, `DB-08` | Module 8 | Module 9 | Compare Postgres streaming/logical replication vs. MongoDB replica sets |
| Partitioning & Sharding | Design range/hash/list table partitioning and horizontal sharding; avoid hot shards and cross-shard joins | Advanced | `DB-02`, `DB-06`, `DB-08` | Module 4, 9 | Module 10 | Cross-ref *Distributed Systems* for consensus/2PC |
| Document & NoSQL Modeling (MongoDB) | Model embedded vs. referenced documents, schema validation, and multi-document transaction trade-offs | Applied | `DB-02`, `DB-08` | Module 1, 6 | Module 11 | Contrast MongoDB document atomicity with relational joins |
| Geospatial, Time-Series & Vector Databases | Apply PostGIS/R-Trees (spatial), chunked/BRIN time-series, and HNSW/IVFFlat vector search (`pgvector`, MongoDB) | Advanced | `DB-06`, `DB-08` | Module 4, 10 | Module 12 | Verify recall vs. latency trade-offs in ANN (HNSW) |
| Performance Tuning, Connection Pooling & Security | Mitigate SQL injection, enforce RBAC/RLS, encrypt data in transit/at rest, and size connection pools | Applied | `DB-06`, `DB-07`, `DB-08` | Module 2, 5 | Module 13 | Cross-ref *Security+* for defense-in-depth |

#### 5. Recommended Foundational, Applied, and Advanced Topics
* **Foundational:** Relational modeling, 1NF–BCNF, SQL joins/CTEs/window functions, primary/foreign keys, basic B-Tree indexes, SQL injection prevention.
* **Applied:** `EXPLAIN ANALYZE` plan reading, composite/partial/covering indexes, ACID & isolation levels, WAL durability, SQLite WAL vs. PostgreSQL MVCC, MongoDB document modeling, connection pooling, Row-Level Security (RLS).
* **Advanced:** B+Tree vs. LSM-Tree write/read amplification, Serializable Snapshot Isolation (SSI) & write skew, `VACUUM`/transaction ID wraparound, logical replication, horizontal sharding, PostGIS/R-Tree spatial indexing, HNSW vector similarity search.

#### 6. Important Formulas, Algorithms, Standards, and Technical Conventions
* **B-Tree Height:** For $N$ keys and minimum degree (branching factor) $B$:
  $$h \le \log_B \left(\frac{N + 1}{2}\right)$$
* **Selectivity & Cardinality Estimation:**
  $$\text{Cardinality} = \text{Selectivity} \times |R|$$
* **Join Algorithms:** Nested Loop $O(|R|\cdot|S|)$, Hash Join $O(|R|+|S|)$ (when build table fits in memory), Sort-Merge Join $O(|R|\log|R| + |S|\log|S|)$.
* **Standards:** ISO/IEC 9075:2023 (SQL:2023), OGC Simple Features (for PostGIS/geospatial).

#### 7. Common Misconceptions and Failure Modes
* **"PostgreSQL `REPEATABLE READ` allows phantom reads":** False; PostgreSQL's `REPEATABLE READ` implements Snapshot Isolation, which prevents phantoms but still permits *write skew*.
* **"SQLite is only for toys/prototypes":** False; SQLite in WAL mode handles high-read embedded, edge, and single-node workloads reliably, though it serializes concurrent writers.
* **"NoSQL / MongoDB is schemaless, so you don't need data modeling":** False; schema-on-read shifts modeling responsibility to application code and access-pattern design.
* **"Adding more indexes always speeds up the database":** False; every index increases write amplification, storage footprint, and `VACUUM`/maintenance overhead.

#### 8. Recommended Illustrations and Interactive Labs
* **Illustrations:** B+Tree node split animation; MVCC tuple version visibility timeline (`xmin`/`xmax`); Write-skew anomaly timeline across two concurrent transactions; HNSW multi-layer graph search.
* **Interactive Labs:** (1) Diagnose and fix a slow query using `EXPLAIN (ANALYZE, BUFFERS)` in PostgreSQL; (2) Reproduce a write-skew anomaly under `REPEATABLE READ` and fix it with `SERIALIZABLE` or `SELECT FOR UPDATE`; (3) Benchmark SQLite rollback journal vs. WAL mode under concurrent readers + writer; (4) Build a hybrid relational + `pgvector` semantic search query.

#### 9. Recommended Engineering Applications and Case Studies
* High-frequency sensor telemetry storage (PostgreSQL time-series partitioning + BRIN vs. MongoDB time-series collections).
* Geospatial asset tracking (PostGIS GiST/R-Tree bounding-box + distance queries).
* Offline-first field engineering tool (SQLite WAL local store syncing to PostgreSQL).

#### 10. Suggested Knowledge Checks and Practical Exercises
* Given a schema and 3 query patterns, design the minimal composite/partial index set and justify column ordering.
* Identify which isolation level is the *minimum* required to prevent a given concurrency anomaly (lost update, dirty read, write skew).

#### 11. Deferred or Excluded Topics
* Distributed consensus algorithms (Paxos/Raft) $\rightarrow$ *Distributed Systems*.
* Data warehouse / OLAP columnar engines (Parquet, Iceberg, ClickHouse) $\rightarrow$ Optional advanced track or future Data Engineering course.
* Graph database internals (Neo4j/Cypher beyond SQL/PGQ overview) $\rightarrow$ Future specialist module.

#### 12. Technical Verification Checklist
* [ ] Verify PostgreSQL 19 `EXPLAIN` output format and default isolation/WAL behaviors.
* [ ] Verify SQLite 3.54 WAL mode concurrency behavior and `STRICT` tables syntax.
* [ ] Verify MongoDB 8.0/9.0 multi-document transaction limits and Vector Search syntax.
* [ ] Verify Berenson et al. (1995) isolation anomaly matrix accuracy.

---

### Course 4: Requirements Engineering

#### 1. Recommended Audience and Prerequisite Knowledge
* **Audience:** Systems engineers, software engineers, technical leads, product/program managers, and V&V engineers working in complex, regulated, scientific, or defense-adjacent domains.
* **Prerequisites:** Basic familiarity with software or systems development lifecycles. Recommended existing Fieldbook courses: *Systems Engineering*, *Digital Engineering & MBSE*, *Verification, Validation & Accreditation*.

#### 2. Scope and Expected Depth
Covers the complete requirements engineering lifecycle from stakeholder needs and CONOPS through elicitation, formal specification (ISO/IEC/IEEE 29148 & INCOSE GtWR v4), EARS syntax, allocation, bidirectional traceability, baselines, change control, and integration with both Agile workflows and SysML v2.0 MBSE. Grounded in public, unclassified defense (DoD/NASA) and scientific software practices.

#### 3. Authoritative Source Inventory

| Source ID | Title | Author or organization | Version/date | URL | Relevant sections | Accessibility | Verification status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `REQ-01` | *ISO/IEC/IEEE 29148:2018 — Systems and software engineering — Life cycle processes — Requirements engineering* | ISO / IEC / IEEE | 2018 (Current) | https://standards.ieee.org/standard/29148-2018.html | Clause 5 (Quality Characteristics), Clause 6 (Processes), Clause 7–9 (BRS, StRS, SyRS, SRS), Annex A (OpsCon) | Paywalled (Standard); Summaries Public | Inspected via search snippet |
| `REQ-02` | *INCOSE Guide to Writing Requirements (GtWR)* | INCOSE Requirements Working Group | Version 4 (June/July 2023) | https://portal.incose.org/Web/iCore/Store/StoreLayouts/Item_Detail.aspx?iProductCode=GUIDEWRITEREQ&Category=EBOOKS | 15 Characteristics (individual & set), 42 Rules (R1–R42), Needs vs. Requirements | Paywalled (Free to INCOSE Members; Summary Public) | Inspected via search snippet |
| `REQ-03` | *NASA Systems Engineering Handbook (NASA/SP-2016-6105)* | NASA | Rev 2 (2016/2017) | https://www.nasa.gov/reference/systems-engineering-handbook/ | Ch. 4.1 (Stakeholder Expectations), Ch. 4.2 (Technical Requirements Definition), Appendix C (How to Write a Good Requirement) | Public (Open Access PDF) | Identified |
| `REQ-04` | *Software Requirements* | Karl Wiegers, Joy Beatty | 3rd Ed. (2013) | https://www.microsoftpressstore.com/store/software-requirements-9780735679665 | Elicitation, Prioritization, Acceptance Criteria, Change Management, Agile RE | Paywalled (Textbook) | Identified |
| `REQ-05` | *Easy Approach to Requirements Syntax (EARS)* | Alistair Mavin, Philip Wilkinson, Adrian Harwood, Mark Novak | IEEE RE 2009 | https://ieeexplore.ieee.org/document/5328509 | Ubiquitous, Event-Driven, State-Driven, Optional, Unwanted Behavior patterns | Paywalled (IEEE); Patterns widely public | Inspected via search snippet |
| `REQ-06` | *OMG Systems Modeling Language (SysML) Version 2.0 Specification* | Object Management Group (OMG) | Version 2.0 (Formal, Sept 2025) | https://www.omg.org/spec/SysML/2.0/About-SysML | Requirements modeling, `satisfy`, `verify`, `derive`, API & Services (Part 3) | Public | Inspected via search snippet |
| `REQ-07` | *Guide to the Systems Engineering Body of Knowledge (SEBoK)* | INCOSE / IEEE / SERC (BKCASE) | Continuous (2024–2026) | https://sebokwiki.org/ | Part 3: Stakeholder Needs & Requirements, System Requirements | Public | Identified |

#### 4. Comprehensive Curriculum Coverage Map

| Topic | Learning objective | Depth | Supporting source IDs | Prerequisites | Recommended course destination | Verification notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Needs vs. Requirements & Lifecycle Context | Distinguish mission/business needs, stakeholder needs, and design-input system/software requirements | Foundational | `REQ-01`, `REQ-02`, `REQ-03` | Basic SE/SWE | Module 1 | Align with INCOSE GtWR v4 Integrated Set of Needs vs. DIRs |
| Stakeholder Analysis & Elicitation Techniques | Conduct structured interviews, workshops, observation, and CONOPS/OpsCon modeling | Foundational | `REQ-01`, `REQ-03`, `REQ-04` | Module 1 | Module 2 | Cross-ref *UX Design & HCI* for contextual inquiry |
| Writing Well-Formed Requirements & EARS Syntax | Author unambiguous, singular, verifiable statements using ISO 29148, INCOSE GtWR v4, and EARS patterns | Foundational | `REQ-01`, `REQ-02`, `REQ-05` | Module 1 | Module 3 | Enforce separation of requirement statement from rationale attribute |
| Non-Functional Requirements (Quality Attributes) | Specify measurable performance, reliability, safety, security, and maintainability requirements | Applied | `REQ-01`, `REQ-04` | Module 3 | Module 4 | Avoid untestable adjectives ("fast", "user-friendly") |
| Requirements Decomposition & Allocation | Decompose system requirements to subsystems/software/hardware and allocate to architectural elements | Applied | `REQ-01`, `REQ-03`, `REQ-07` | Module 3, 4 | Module 5 | Include derived requirements and interface requirements (ICDs) |
| Specification Structures (BRS, StRS, SyRS, SRS) | Organize requirements documents and live-item repositories per ISO/IEC/IEEE 29148 | Applied | `REQ-01`, `REQ-03` | Module 3, 5 | Module 6 | Note ISO 29148 superseded IEEE 830-1998 |
| Bidirectional Traceability & Impact Analysis | Build Requirements Traceability Matrices (RTMs) linking needs $\leftrightarrow$ requirements $\leftrightarrow$ design $\leftrightarrow$ V&V | Applied | `REQ-01`, `REQ-03`, `REQ-07` | Module 5 | Module 7 | Highlight orphan requirements and gold-plating detection |
| Prioritization & Trade-off Analysis | Apply MoSCoW, Kano, Weighted Shortest Job First (WSJF), and cost-value prioritization | Applied | `REQ-04` | Module 2, 5 | Module 8 | Compare regulated safety-critical vs. commercial product prioritization |
| Verification, Validation & Acceptance Criteria | Map requirements to V&V methods (Test, Demonstration, Inspection, Analysis) and write BDD/Gherkin criteria | Applied | `REQ-01`, `REQ-03`, `REQ-04` | Module 3, 7 | Module 9 | Cross-ref *Verification, Validation & Accreditation* and *Software Testing* |
| Baselines, Configuration & Change Management | Manage requirements baselines, Engineering Change Proposals (ECPs), and Change Control Boards (CCBs) | Applied | `REQ-01`, `REQ-03`, `REQ-04` | Module 7 | Module 10 | Emphasize impact analysis before approving scope changes |
| Requirements Quality Metrics & Reviews | Measure requirements volatility, defect density, completeness, and TBDs/TBRs | Applied | `REQ-02`, `REQ-03` | Module 3, 10 | Module 11 | Include formal peer-review checklist based on GtWR v4 |
| Agile Requirements Engineering | Reconcile user stories, epics, and living backlogs with formal traceability and compliance | Applied | `REQ-01`, `REQ-04` | Module 3, 9 | Module 12 | Note ISO 29148 explicitly permits user stories when quality criteria are met |
| MBSE Integration with SysML v2.0 | Model requirements as first-class elements with `satisfy`, `verify`, and `derive` relationships in SysML v2 | Advanced | `REQ-06`, `REQ-07` | Module 5, 7 | Module 13 | Cross-ref *Digital Engineering & MBSE*; use SysML v2.0 (Sept 2025) textual/graphical notation |

#### 5. Recommended Foundational, Applied, and Advanced Topics
* **Foundational:** Needs vs. requirements, stakeholder analysis, elicitation, EARS syntax, ISO 29148 quality characteristics, functional vs. non-functional requirements.
* **Applied:** Decomposition and allocation, bidirectional traceability (RTM), V&V method mapping (T/D/I/A), acceptance criteria (Gherkin/BDD), baselines and CCB change control, Agile-to-regulated-compliance bridging.
* **Advanced:** Set-level consistency/completeness analysis, requirements quality metrics & volatility tracking, SysML v2.0 requirements modeling and API-driven traceability, safety/scientific software assurance cases.

#### 6. Important Formulas, Algorithms, Standards, and Technical Conventions
* **EARS Syntax Patterns:**
  * *Ubiquitous:* `The <system> shall <system response>.`
  * *Event-Driven:* `When <trigger>, the <system> shall <system response>.`
  * *State-Driven:* `While <precondition/state>, the <system> shall <system response>.`
  * *Unwanted Behavior:* `If <unwanted condition>, then the <system> shall <system response>.`
  * *Optional Feature:* `Where <feature is included>, the <system> shall <system response>.`
* **Requirements Volatility Metric:**
  $$\text{Volatility} = \frac{N_{\text{added}} + N_{\text{modified}} + N_{\text{deleted}}}{N_{\text{baseline}}} \times 100\%$$
* **Standards:** ISO/IEC/IEEE 29148:2018 (9 individual + 5 set characteristics), INCOSE GtWR v4 (15 characteristics, 42 rules), OMG SysML v2.0 (Sept 2025).

#### 7. Common Misconceptions and Failure Modes
* **"Requirements specify *how* to build the system":** Premature design constraints ("The system shall use a PostgreSQL database") strip architectural freedom unless driven by a genuine external interface/constraint.
* **"Agile means no requirements documentation":** False; Agile changes *cadence and granularity*, not the need for unambiguous, testable acceptance criteria and traceability in regulated domains.
* **"Mixing rationale into the requirement statement":** Violates singularity and creates ambiguity about what is contractually binding vs. explanatory.
* **"Citing IEEE 830 as the current standard":** Outdated; ISO/IEC/IEEE 29148 superseded IEEE 830 in 2011 (current edition 2018).

#### 8. Recommended Illustrations and Interactive Labs
* **Illustrations:** Requirements decomposition & allocation tree (Mission $\rightarrow$ System $\rightarrow$ Subsystem $\rightarrow$ Software); Bidirectional RTM showing orphan/unverified requirements; EARS syntax decision flowchart; SysML v2 requirements traceability graph.
* **Interactive Labs:** (1) Requirement linter/refactor lab: rewrite 10 defective requirements into EARS + GtWR v4 compliant statements; (2) Build a bidirectional RTM and perform an impact analysis on a simulated Engineering Change Proposal (ECP); (3) Write SysML v2 textual requirement blocks with `satisfy` and `verify` links.

#### 9. Recommended Engineering Applications and Case Studies
* Unclassified autonomous weather-monitoring UAV / CubeSat payload (decomposition from mission need to software/sensor requirements, V&V mapping, and ECP impact analysis).
* Scientific data processing pipeline (reproducibility, numerical accuracy, and latency NFRs).

#### 10. Suggested Knowledge Checks and Practical Exercises
* Classify 8 requirement defects (ambiguous, compound/non-singular, design-constrained, unverifiable, missing boundary condition).
* Assign appropriate V&V methods (Test, Demonstration, Inspection, Analysis) to a mixed set of functional and reliability requirements and justify each choice.

#### 11. Deferred or Excluded Topics
* Full SysML v2 language mastery $\rightarrow$ *Digital Engineering & MBSE*.
* Detailed V&V test execution & accreditation frameworks $\rightarrow$ *Verification, Validation & Accreditation*.
* Proprietary defense acquisition regulations (FAR/DFARS legal contracting) $\rightarrow$ Excluded (keep unclassified and engineering-focused).

#### 12. Technical Verification Checklist
* [ ] Verify ISO/IEC/IEEE 29148:2018 individual (9) vs. set (5) characteristics.
* [ ] Verify INCOSE GtWR v4 (June 2023) count of 15 characteristics and 42 rules.
* [ ] Verify SysML v2.0 (Sept 2025) textual syntax for `requirement def`, `satisfy`, and `verify`.

---

### Course 5: UX Design & Human-Computer Interaction

#### 1. Recommended Audience and Prerequisite Knowledge
* **Audience:** Software engineers, frontend developers, systems engineers, human-factors engineers, and technical leads designing web applications, engineering dashboards, scientific tools, and real-time operator workstations.
* **Prerequisites:** Basic familiarity with web/UI development or engineering systems. Recommended existing Fieldbook course: *Probability, Statistics & Data Analysis* (for usability metrics and uncertainty visualization).

#### 2. Scope and Expected Depth
Bridges mainstream digital product UX (human-centered design, information architecture, visual hierarchy, Figma design systems, WCAG 2.2 accessibility, usability testing) with high-consequence engineering HCI (cognitive load, scientific visualization, data-dense interfaces, real-time multi-monitor operator workstations, Endsley's situation awareness, uncertainty visualization, and ISA-18.2 alarm management). Explicitly separates empirically validated human-factors science from popular UX folklore.

#### 3. Authoritative Source Inventory

| Source ID | Title | Author or organization | Version/date | URL | Relevant sections | Accessibility | Verification status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `UX-01` | *Designing with the Mind in Mind* | Jeff Johnson | 3rd Ed. (2020) | https://www.elsevier.com/books/designing-with-the-mind-in-mind/johnson/978-0-12-818202-4 | Gestalt perception, attention, working memory, color vision, reading | Paywalled (Textbook) | Identified |
| `UX-02` | *An Introduction to Human Factors Engineering* | Christopher D. Wickens, Justin G. Hollands, Simon Banbury, Raja Parasuraman | 2nd/3rd Ed. (2015/2021) | https://www.routledge.com/Engineering-Psychology-and-Human-Performance/Wickens-Helton-Hollands-Banbury/p/book/9781032007311 | Attention, Multiple Resource Theory, Displays, Situation Awareness, Automation | Paywalled (Textbook) | Identified |
| `UX-03` | *ISO 9241-210:2019 — Ergonomics of human-system interaction — Part 210: Human-centred design for interactive systems* | ISO (TC 159/SC 4) | 2019 (Current) | https://www.nist.gov/itl/iad/human-centered-technologies/human-factors-human-centered-design | HCD principles, iterative lifecycle, user involvement | ISO Paywalled; NIST summary Public | Inspected via search snippet |
| `UX-04` | *Web Content Accessibility Guidelines (WCAG) 2.2* | W3C | W3C Recommendation (Oct 2023; EN 301 549 v4.1.1 Sept 2026) | https://www.w3.org/TR/WCAG22/ | POUR principles, Level A/AA criteria, Focus Appearance, Target Size | Public | Inspected via search snippet |
| `UX-05` | *W3C Accessibility Guidelines (WCAG) 3.0 Working Draft* | W3C | Working Draft (Sept 10, 2026) | https://www.w3.org/blog/2026/crafting-wcag-3-for-more-accessible-user-experiences/ | Scope expansion, core/supplemental requirements, non-normative status | Public | Inspected via search snippet |
| `UX-06` | *Visualization Analysis and Design* | Tamara Munzner | 1st Ed. (2014) | https://www.cs.ubc.ca/~tmm/vadbook/ | Marks & Channels, Effectiveness/Expressiveness, Color, Uncertainty | Paywalled (Textbook) | Identified |
| `UX-07` | *Toward a Theory of Situation Awareness in Dynamic Systems* | Mica R. Endsley | *Human Factors* 37(1), 1995 | https://journals.sagepub.com/doi/10.1518/001872095779049543 | SA Levels 1 (Perception), 2 (Comprehension), 3 (Projection); SAGAT | Paywalled (Journal) | Identified |
| `UX-08` | *ANSI/ISA-18.2-2016 — Management of Alarm Systems for the Process Industries* | International Society of Automation (ISA) | 2016 (Current) | https://www.isa.org/products/ansi-isa-18-2-2016-management-of-alarm-systems-for | Alarm lifecycle, rationalization, prioritization, alarm flood metrics | Paywalled (Standard); Lifecycle guides Public | Inspected via search snippet |
| `UX-09` | *The Design of Everyday Things* | Don Norman | Revised & Expanded Ed. (2013) | https://mitpress.mit.edu/9780465050659/the-design-of-everyday-things/ | Affordances, Signifiers, Conceptual Models, Gulfs of Execution/Evaluation | Paywalled (Book) | Identified |
| `UX-10` | *Figma Official Documentation (Variables, Auto Layout, Dev Mode)* | Figma | Continuous (2025–2026) | https://help.figma.com/ | Design tokens/variables, component properties, prototyping | Public | Identified |

#### 4. Comprehensive Curriculum Coverage Map

| Topic | Learning objective | Depth | Supporting source IDs | Prerequisites | Recommended course destination | Verification notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Cognitive Psychology & Human Factors Foundations | Apply empirical models of visual perception (Gestalt), attention, working memory (Cowan $4 \pm 1$), and cognitive load | Foundational | `UX-01`, `UX-02`, `UX-09` | None | Module 1 | Debunk Miller's $7 \pm 2$ misapplication to UI menus |
| Human-Centered Design (ISO 9241-210) | Execute iterative HCD lifecycles: context of use, user requirements, prototyping, and evaluation | Foundational | `UX-03`, `UX-09` | Module 1 | Module 2 | Align with ISO 9241-210:2019 |
| User Research & Cognitive Task Analysis | Conduct contextual inquiry, Hierarchical Task Analysis (HTA), and Cognitive Task Analysis (CTA) | Applied | `UX-02`, `UX-03` | Module 2 | Module 3 | Cross-ref *Requirements Engineering* for elicitation |
| Information Architecture & Navigation | Structure complex hierarchies using card sorting, mental models, and progressive disclosure | Foundational | `UX-01`, `UX-09` | Module 1, 3 | Module 4 | Debunk the "3-click rule" myth |
| Visual Hierarchy, Typography, Color & Layout | Apply typographic scale, grid systems, perceptual color spaces (CIELAB/OKLCH), and contrast ratios | Foundational | `UX-01`, `UX-04`, `UX-06` | Module 1 | Module 5 | Include color-vision deficiency (CVD) safe palettes |
| Interaction Design, Fitts's/Hick's Laws & Responsive UI | Design responsive layouts and controls grounded in Fitts's Law, Hick-Hyman Law, and Norman's signifiers | Applied | `UX-01`, `UX-02`, `UX-09` | Module 1, 5 | Module 6 | Verify empirical bounds of Hick's Law (structured vs. unstructured lists) |
| Design Systems & Component Architecture | Architect design tokens, component variants, and Figma-to-code handoff workflows | Applied | `UX-10`, `UX-04` | Module 5, 6 | Module 7 | Coordinate with *Software Design Patterns* (Frontend Component Patterns) |
| Accessibility & WCAG 2.2 Level AA | Audit and remediate interfaces for keyboard navigation, ARIA semantics, focus management, and contrast | Applied | `UX-04`, `UX-05` | Module 5, 6 | Module 8 | Clearly state WCAG 2.2 is normative; WCAG 3.0 is Working Draft |
| Wireframing, Prototyping & Figma Workflows | Build interactive prototypes using Auto Layout, Variables, and component states for rapid validation | Applied | `UX-10`, `UX-03` | Module 4, 7 | Module 9 | Keep tool-agnostic concepts separable from Figma-specific steps |
| Usability Testing & Empirical Evaluation | Design moderated/unmoderated usability tests, compute task success/SUS scores, and avoid small-sample overclaiming | Applied | `UX-03`, `UX-02` | Module 2, 9 | Module 10 | Nuance Nielsen's "5 users" rule (qualitative discovery vs. quantitative power) |
| Scientific Visualization & Engineering Dashboards | Select perceptually accurate visual encodings (Munzner's channel ranking) for high-density engineering data | Applied | `UX-06`, `UX-01` | Module 5 | Module 11 | Warn against rainbow/jet colormaps; recommend Viridis/Cividis |
| Uncertainty Visualization | Communicate confidence intervals, ensembles, and error bounds using HOPs, gradient plots, and error bars | Advanced | `UX-06` | Module 11; *Probability & Stats* | Module 12 | Cross-ref *Probability, Statistics & Data Analysis* and *Sensor Fusion* |
| Real-Time Operator Interfaces & Multi-Monitor Workstations | Design low-latency command/control consoles managing visual span, bezel boundaries, and spatial consistency | Advanced | `UX-02`, `UX-07` | Module 1, 11 | Module 13 | Cover dark-mode/low-ambient-light ergonomics |
| Situation Awareness (SA) & Cognitive Ergonomics | Design displays supporting Endsley's SA Levels 1–3 and mitigating out-of-the-loop automation complacency | Advanced | `UX-02`, `UX-07` | Module 1, 13 | Module 14 | Include SAGAT / SART evaluation concepts |
| Alert Prioritization & Alarm Fatigue (ISA-18.2) | Implement alarm rationalization, priority tiers, shelving/suppression, and flood prevention | Advanced | `UX-08`, `UX-02` | Module 13, 14 | Module 15 | Reference ANSI/ISA-18.2-2016 lifecycle and EEMUA 191 benchmarks |

#### 5. Recommended Foundational, Applied, and Advanced Topics
* **Foundational:** Visual perception (Gestalt), working memory & cognitive load, Norman's affordances/signifiers, ISO 9241-210 HCD, information architecture, typography/color/layout, WCAG 2.2 basics.
* **Applied:** Task analysis (HTA/CTA), Fitts's & Hick-Hyman Laws, Figma design tokens & prototyping, WCAG 2.2 AA auditing, usability testing & SUS, Munzner's visualization marks/channels, data-dense dashboards.
* **Advanced:** Uncertainty visualization (HOPs, quantile dotplots), real-time multi-monitor operator workstations, Endsley's Situation Awareness (Levels 1–3), automation bias/out-of-the-loop syndrome, ANSI/ISA-18.2 alarm rationalization and flood mitigation.

#### 6. Important Formulas, Algorithms, Standards, and Technical Conventions
* **Fitts's Law (Shannon Formulation):**
  $$MT = a + b \log_2 \left( \frac{D}{W} + 1 \right)$$
  where $MT$ is movement time, $D$ is distance to target, and $W$ is target width along the axis of motion.
* **Hick-Hyman Law:**
  $$RT = a + b \log_2(n + 1)$$
  for $n$ equally probable choices (generalized to entropy $H = -\sum p_i \log_2 p_i$ for unequal probabilities).
* **WCAG 2.2 Relative Luminance & Contrast Ratio:**
  $$CR = \frac{L_1 + 0.05}{L_2 + 0.05}$$
  Minimum $4.5:1$ for normal text, $3:1$ for large text and UI components (Level AA).
* **Standards:** ISO 9241-210:2019, WCAG 2.2 (Oct 2023), ANSI/ISA-18.2-2016.

#### 7. Common Misconceptions and Failure Modes
* **"Miller's $7 \pm 2$ rule dictates maximum menu items":** False; Miller (1956) studied short-term recall of chunks, not visual scanning of persistent menus; modern working memory capacity is closer to $4 \pm 1$ chunks (Cowan).
* **"The 3-Click Rule":** Empirically debunked; users tolerate more clicks if information scent is strong and each step feels unambiguous.
* **"5 users find 85% of all usability problems":** Oversimplified; Nielsen's formula $1 - (1 - p)^n$ assumes a uniform discovery probability $p \approx 0.31$ for a single homogeneous user group and only applies to qualitative formative testing, not quantitative benchmarking.
* **"Rainbow/Jet colormaps are good for scientific heatmaps":** False; they are not perceptually uniform, introduce artificial luminance bands, and fail for color-vision-deficient users.
* **"More alarms = safer system":** False; un-rationalized alarms cause alarm floods and alarm fatigue, leading operators to miss critical events.

#### 8. Recommended Illustrations and Interactive Labs
* **Illustrations:** Munzner's visual channel effectiveness ranking; Endsley's 3-level Situation Awareness model; Rainbow vs. Viridis perceptual luminance comparison; Multi-monitor operator console ergonomic layout; ISA-18.2 alarm rationalization state machine.
* **Interactive Labs:** (1) Fitts's Law interactive target-acquisition experiment measuring learner's own $a, b$ parameters; (2) WCAG 2.2 contrast & keyboard-trap remediation lab; (3) Uncertainty visualization comparison (error bars vs. gradient vs. Hypothetical Outcome Plots); (4) Alarm flood simulator demonstrating rationalization and priority shelving.

#### 9. Recommended Engineering Applications and Case Studies
* Satellite / UAV ground control station (multi-monitor layout, SA Levels 1–3, uncertainty cones for trajectory projection, ISA-18.2 alarm tiers).
* Scientific telemetry & anomaly-detection dashboard (high data density, perceptually uniform colormaps, progressive disclosure).

#### 10. Suggested Knowledge Checks and Practical Exercises
* Audit a dense engineering dashboard screenshot for WCAG 2.2 AA violations, perceptual encoding flaws, and cognitive load hazards.
* Rationalize a list of 15 raw system alerts into ISA-18.2 priority tiers (Critical, High, Medium, Log-Only) with documented operator action and consequence.

#### 11. Deferred or Excluded Topics
* Marketing/growth-hacking UX, brand identity, and graphic illustration $\rightarrow$ Excluded (out of STEM engineering scope).
* Physical industrial ergonomics / anthropometry (seat/desk hardware) $\rightarrow$ Deferred (focus on software/display human factors).
* AR/VR/Spatial computing HCI $\rightarrow$ Future specialist course.

#### 12. Technical Verification Checklist
* [ ] Verify WCAG 2.2 Level AA contrast ratio formula and 2.2-specific criteria (e.g., 2.5.8 Target Size Minimum: $24 \times 24$ CSS px).
* [ ] Verify WCAG 3.0 is explicitly labeled as a non-normative W3C Working Draft (Sept 2026).
* [ ] Verify ANSI/ISA-18.2-2016 lifecycle stages and alarm-rate benchmarks (e.g., EEMUA 191 / ISA-18.2 target $< 1$ alarm per 10 minutes in steady state).
* [ ] Verify Cowan's working memory citation ($4 \pm 1$) vs. Miller's (1956) $7 \pm 2$.

---

## D. Technical Verification Register

Implementation and verification agents **must** independently verify the following high-risk, version-sensitive, or frequently misstated items before publishing lessons:

| ID | Course | Claim / Specification / Formula | Risk Type | Verification Action Required |
| :--- | :--- | :--- | :--- | :--- |
| `VER-01` | Concurrency | Java `StructuredTaskScope` API (`open()`, `Joiner`, `allSuccessfulOrThrow()` returning `List`) | Version-sensitive | Verify exact JDK version targeted by Fieldbook labs (JDK 25 LTS vs. JDK 26 JEP 525 / JDK 28 JEP 543) and flag `--enable-preview` if pre-JDK 28. |
| `VER-02` | Concurrency | Python PEP 703 free-threaded build (`--disable-gil`, `sys._is_gil_enabled()`) | Version-sensitive | Verify exact Python runtime version in lab container (3.13/3.14/3.15) and confirm C-extension behavior. |
| `VER-03` | Concurrency | C++26 standardization & compiler support (`std::execution`, contracts, SIMD) | Version-sensitive | Pin lab compiler (GCC 16+ or Clang) and distinguish C++20/23 stable features from C++26 newly finalized features. |
| `VER-04` | Design Patterns | TypeScript 6.0+ defaults (`strict: true`, `module: "esnext"`, `target: "es2025"`) | Version-sensitive | Verify `tsconfig.json` in lab harness matches TypeScript 6.0 or 7.0 compiler behavior. |
| `VER-05` | Database | PostgreSQL 19 `REPEATABLE READ` implements Snapshot Isolation (prevents phantoms, allows write skew) | Commonly misstated | Reproduce write skew in PostgreSQL 19 lab and verify `SERIALIZABLE` throws SQLSTATE `40001` (`serialization_failure`). |
| `VER-06` | Database | SQLite 3.54 WAL mode allows concurrent readers with one writer, but still serializes writers | Commonly misstated | Verify `PRAGMA journal_mode=WAL;` and `SQLITE_BUSY` behavior in lab harness. |
| `VER-07` | Database | MongoDB 8.0/9.0 multi-document ACID transactions vs. single-document atomicity | Version-sensitive | Verify replica-set requirement for multi-document transactions in lab setup. |
| `VER-08` | Requirements | ISO/IEC/IEEE 29148:2018 (9 individual, 5 set characteristics) vs. INCOSE GtWR v4 (15 characteristics, 42 rules) | Standard accuracy | Cross-check exact characteristic names so lessons do not conflate the two taxonomies. |
| `VER-09` | Requirements | OMG SysML v2.0 (Sept 2025) textual syntax for `requirement def`, `satisfy`, `verify` | Version-sensitive | Validate all SysML v2 code snippets against the formal SysML v2.0 specification (not pre-2025 pilot drafts). |
| `VER-10` | UX & HCI | WCAG 2.2 (Oct 2023) is normative; WCAG 3.0 (Sept 2026) is Working Draft | Standard accuracy | Ensure no lesson claims WCAG 3.0 conformance or legal applicability. |
| `VER-11` | UX & HCI | Empirical vs. folklore UX claims (Miller $7 \pm 2$, 3-click rule, 5-user usability test) | Contested / Folklore | Cite primary literature (Cowan 2001; Nielsen 2000 caveats) and avoid stating folklore as law. |

---

## E. Implementation Handoff

### 1. High-Value Teaching Sequences
* **Concurrency:** Start with a *broken* multi-threaded counter (lost updates + false sharing) $\rightarrow$ fix with mutex $\rightarrow$ measure contention $\rightarrow$ introduce atomics/memory ordering $\rightarrow$ scale up to structured concurrency and SIMD.
* **Design Patterns:** Always teach the *pain* (rigid, duplicated, untestable code) **before** naming the pattern, then immediately show the modern functional/ADT alternative alongside the classical OOP version.
* **Database Engineering:** Pair every logical concept with a physical inspection (e.g., teach indexing alongside `EXPLAIN (ANALYZE, BUFFERS)`; teach MVCC alongside inspecting PostgreSQL `xmin`/`xmax` system columns).
* **Requirements Engineering:** Run a single unclassified running scenario (e.g., an Autonomous Atmospheric Sensor Drone) across all modules—from stakeholder interviews $\rightarrow$ EARS requirements $\rightarrow$ RTM $\rightarrow$ SysML v2 $\rightarrow$ ECP change control.
* **UX & HCI:** Pair cognitive principles directly with engineering failures (e.g., perceptual luminance $\rightarrow$ misread thermal/radar heatmap; working memory + alarm floods $\rightarrow$ missed critical fault in an operator console).

### 2. Concepts Deserving Additional Explanation
* **Memory Ordering (Acquire-Release vs. Sequential Consistency):** Learners struggle without concrete Litmus-test diagrams showing store buffers and CPU reordering.
* **Write Skew under Snapshot Isolation:** Requires a clear 2-transaction timeline diagram (e.g., on-call doctor scheduling or dual-sensor threshold check).
* **Needs vs. Requirements (INCOSE GtWR v4):** Engineers frequently conflate stakeholder desires with verifiable design-input requirements.
* **Endsley's Situation Awareness Level 3 (Projection):** Most dashboards stop at Level 1 (raw telemetry); show concrete examples of predictive trend/envelope displays.

### 3. Recommended Lab Validation Cases & Synthetic Datasets
* **Concurrency:** Synthetic 10M-element sensor array for SIMD/work-stealing speedup curves; simulated multi-service RPC fan-out with injected 500ms latency and 10% failure rate for structured concurrency.
* **Design Patterns:** Synthetic telemetry-packet decoder supporting 3 legacy binary/JSON formats (Adapter + Strategy + Factory); synthetic CAD canvas command stack (Command + Memento).
* **Database Engineering:** Synthetic 1M-row `sensor_readings(device_id, ts, lat, lon, payload_json, embedding)` dataset for PostgreSQL 19 (B-Tree, BRIN, PostGIS, `pgvector`) and SQLite 3.54; synthetic nested mission-log documents for MongoDB.
* **Requirements Engineering:** Unclassified "OpenSky Weather UAV" specification package (30 intentionally flawed requirements for linting, 15-item RTM, 2 Engineering Change Proposals).
* **UX & HCI:** Synthetic real-time telemetry stream with 50 alerts/minute (for ISA-18.2 alarm rationalization lab) and a 2D Gaussian trajectory uncertainty dataset (for uncertainty visualization lab).

### 4. Areas Requiring Specialist Human Review
* **Concurrency:** Lock-free memory reclamation (RCU/hazard pointers) and C++26 memory model nuances.
* **Database Engineering:** PostgreSQL 19 SSI internals and `VACUUM` freeze/wraparound operational guidance.
* **Requirements Engineering:** SysML v2.0 formal textual notation conformance.
* **UX & HCI:** WCAG 2.2 screen-reader/ARIA behavioral accuracy and ISA-18.2 alarm rationalization realism.

### 5. Unresolved Research Gaps
* **Paywalled Primary Texts:** Several canonical textbooks (`CONC-01`–`03`, `PAT-01`–`04`, `DB-01`–`03`, `UX-01`–`02`, `UX-06`) and ISO/ISA standards (`REQ-01`, `UX-03`, `UX-08`) were identified but not directly inspected in full text during this preflight. Authoring agents with licensed access or human SMEs should verify exact clause numbers before citing specific sub-clauses.
* **Existing Fieldbook Lesson IDs:** Because repository access was not provided in this preflight, cross-course links are specified by course title and topic only; integration agents must map these to exact lesson slugs during authoring.