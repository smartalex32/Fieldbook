# Software Performance Engineering course plan

## Scope and preparation

Course ID `software-performance-engineering`, discipline `software`, entry level Applied. The audience is STEM professionals who can read code, run a shell command, and interpret a mean and a percentile. The lesson sequence refreshes the process, thread, database and probability concepts it uses. Suggested registry links are Linux & Operating Systems, Concurrency & Parallel Programming, Distributed Systems, Database Engineering, Scientific & High-Performance Computing, and Software Testing & Quality Engineering. The integration branch owns the links. The editorial estimate reserves 408 minutes for 19 lessons including practice, 56 minutes for seven unit assessments, and 90 minutes for the capstone, for 554 minutes total. Content uses SI units and international English. Study uses a synthetic station readings dashboard and its backing application to follow a performance issue from a user requirement to a release decision.

The workflow is requirement → baseline → diagnosis → hypothesis → change → result → correctness. Preserve a correctness oracle from the beginning and apply it again after the change. Application performance is the centre of the course. Scientific kernels, speedup and locality are short refreshers. MPI, vector intrinsics, kernel tracing internals, formal queueing proofs and hardware-specific tuning are outside the course.

## Coverage map

The two spine sources were inspected on 2026-12-04. CMU provides the analytical lens and Gregg provides the empirical and operating-system lens. Public excerpts and tables of contents are identified below. The applications beyond either spine use their own primary references.

| Topic | CMU 18-687 | Gregg, Systems Performance, 2nd ed. | Lesson destinations or supplemental source |
| --- | --- | --- | --- |
| Performance requirements, latency, throughput, utilisation and trade-offs | Syllabus pp. 1–2, course description and operational laws | §§1.6–1.10 pp. 6–15, §§2.1–2.5 pp. 22–61 | `performance-contracts`, `latency-throughput-utilisation` |
| Reproducibility, uncertainty and tails | p. 2, empirical workloads and simulations | §§2.8–2.10 pp. 73–84, Ch. 12 | `reproducible-benchmarks`, `load-and-capacity` |
| Wall/CPU time, sampling, call trees and flame graphs | Performance metrics and modelling context | Chs. 4, 6 and 13 | `latency-throughput-utilisation`, `sampling-and-flame-graphs` and official Python/perf references |
| Memory, allocation/retention, GC, locality, complexity | Asymptotic bounds in operational laws | §§5.2–5.3 pp. 176–185, Chs. 6–7 | `allocations-gc-and-leaks`, `complexity-and-locality` and Chrome Heap snapshots |
| Disk/network I/O, blocking/async and serialisation | Chosen application domains in course description | Chs. 8–10 and §5.2 | `disk-and-network-io`, `serialisation-costs`, `blocking-and-async` and Node runtime |
| Lock contention, pools, batching, buffering and backpressure | pp. 2–3, queues and scheduling | §§2.2–2.3 pp. 23–36 and §5.2 | `locks-and-pools`, `batching-and-backpressure` |
| Caching, invalidation and database query plans | DBMS listed as an application domain | §§3.2.11 and 5.2, Ch. 8 | `caches-and-invalidation`, `database-query-plans`, RFC 9111 and SQLite |
| Startup, browser rendering, JS/React and JVM warm-up | Web servers listed as application domain | §5.3 pp. 182–185, Ch. 12 | `startup-and-warmup`, `browser-rendering-and-vitals`, `react-rendering` and runtime references |
| Load, capacity, regression and release trade-offs | pp. 2–3, open/closed models, server farms and capacity | §2.7 pp. 69–72, Chs. 12 and 16 | `load-and-capacity`, `regression-and-tradeoffs`, `performance-case-study` and k6 |

| Specialist source topics | Disposition |
| --- | --- |
| Markov chains, Poisson processes, general M/G/k analysis, transform methods, queue networks and formal scheduling policies (CMU pp. 2–3) | Defer analytical derivations. `batching-and-backpressure` and `load-and-capacity` use a deterministic FIFO replay, stable operational law and open/closed arrivals. |
| Empirical heavy tails and statistical workload fitting (CMU p. 2) | `reproducible-benchmarks` covers ranks and variation. Defer fitting analytical tail distributions and stochastic generators. |
| Power-aware routing, dynamic server farm power management (CMU pp. 2–3) | Defer infrastructure optimisation. `regression-and-tradeoffs` frames cost and resource changes at the application level. |
| Operating-system architecture and observability facilities (Gregg Chs. 3–4, 11) | Refer to Linux preparation. The clock and profile lessons retain the process, thread and resource context needed for diagnosis. Defer kernel and hypervisor implementation. |
| Ftrace, BPF and detailed system tunables (Gregg Chs. 6–11, 14–15) | Defer focused tracing and hardware tuning. `sampling-and-flame-graphs` introduces command-scoped perf sample interpretation. |

### Primary sources and access

Every URL below was inspected on 2026-12-04. Course prose, diagrams, code and fixture data are new teaching material.

- CMU Electrical & Computer Engineering, **18-687 Analytical Performance Modeling & Design of Computer Systems**, public syllabus, pp. 1–3. Supports performance contracts, operational laws, empirical workloads, open/closed systems and capacity. [CMU syllabus PDF](https://users.ece.cmu.edu/~oyagan/Course-Content/18687_Syllabus.pdf)
- Brendan Gregg, **Systems Performance: Enterprise and the Cloud**, second edition, Pearson, ISBN 9780136820154. Inspected publisher table of contents with printed page references and the public preface and Chapter 3 excerpt. Supports application and resource diagnosis, process context, caching layers and the scope of the benchmarking and profiling chapters. [Publisher contents](https://www.informit.com/store/systems-performance-9780136820154), [publisher sample](https://ptgmedia.pearsoncmg.com/images/9780136820154/samplepages/9780136820154_Sample.pdf), [Gregg’s Flame Graphs](https://www.brendangregg.com/flamegraphs.html)
- Linux perf documentation, **perf-record(1)** Options under event, frequency and call graph. [perf-record](https://man7.org/linux/man-pages/man1/perf-record.1.html)
- Oracle Java SE 21 tool specifications, **java** Flight Recorder and JIT options, **jfr** summary/print/view, and **jcmd** JFR.start. [java](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html), [jfr](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jfr.html), [jcmd](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html)
- Python 3, **time** clocks and **tracemalloc** snapshots. Node.js v26, **Performance measurement APIs** monotonic clock and event loop utilisation. LLVM, **Clang Compiler User’s Manual**, compiler options. [time](https://docs.python.org/3/library/time.html), [tracemalloc](https://docs.python.org/3/library/tracemalloc.html), [Node perf hooks](https://nodejs.org/api/perf_hooks.html), [Node Zlib](https://nodejs.org/api/zlib.html), [Clang](https://clang.llvm.org/docs/UsersManual.html)
- SQLite, **EXPLAIN QUERY PLAN**, §§1.1–1.2. IETF, **RFC 9111 HTTP Caching**, §§2, 4.2–4.4. [SQLite](https://www.sqlite.org/eqp.html), [RFC 9111](https://www.rfc-editor.org/rfc/rfc9111.html)
- Google, **Performance panel**, local and field evidence. Google, **Web Vitals**, current stable metrics and 75th percentile. React, **Profiler**, onRender callback and profiling overhead. [DevTools](https://developer.chrome.com/docs/devtools/performance/overview), [Heap snapshots](https://developer.chrome.com/docs/devtools/memory-problems/heap-snapshots), [Web Vitals](https://web.dev/articles/vitals), [React](https://react.dev/reference/react/Profiler)
- Grafana, **Open and closed models**, offered rates and coordinated omission. [k6](https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/)

## Curriculum

Each lesson has an outcome, prerequisite IDs where needed, substantive concepts, a worked example, an application or misconception, independent practice with a worked answer, a scored check with feedback, and specific sources.

| Group and unit | Lesson ID and observable outcome | Earlier lesson prerequisites |
| --- | --- | --- |
| Foundations · Define performance | `performance-contracts` Write a workload-specific latency, throughput and correctness contract and decompose a critical path. | Shell and programming familiarity |
| | `latency-throughput-utilisation` Calculate wall and CPU time, goodput and capacity-normalised utilisation. | performance-contracts |
| | `reproducible-benchmarks` Compute nearest-rank tails and report paired between-run variation under a representative workload. | latency-throughput-utilisation |
| Foundations · Diagnose with profiles | `sampling-and-flame-graphs` Read inclusive and self weight and select complementary wait evidence. | latency-throughput-utilisation |
| | `allocations-gc-and-leaks` Distinguish transient allocation pressure from growth in retained live bytes. | sampling-and-flame-graphs |
| Applied · Reduce the work | `complexity-and-locality` Choose a representation from scaling, access pattern and correctness evidence. | reproducible-benchmarks |
| | `disk-and-network-io` Separate device, page cache and network delays and preserve a durability contract. | sampling-and-flame-graphs |
| | `serialisation-costs` Compare transfer and encode/decode costs while preserving schema semantics. | disk-and-network-io |
| Applied · Manage concurrency | `blocking-and-async` Choose how to overlap waiting and identify event loop stalls. | disk-and-network-io |
| | `locks-and-pools` Bound storage or thread demand and identify a serial critical section. | blocking-and-async |
| | `batching-and-backpressure` Predict fill delay, overload rejections and tail effects with a bounded FIFO. | locks-and-pools, reproducible-benchmarks |
| Applied · Optimise the data path | `caches-and-invalidation` Compare hit/miss behaviour while preserving freshness and tenant separation. | reproducible-benchmarks |
| | `database-query-plans` Read a query plan and verify equal ordered results after indexing. | caches-and-invalidation, disk-and-network-io |
| Advanced · Optimise interactive runtimes | `startup-and-warmup` Separate process launch, readiness and warm transaction timing using JFR. | allocations-gc-and-leaks, reproducible-benchmarks |
| | `browser-rendering-and-vitals` Attribute an interaction delay in the Performance panel and distinguish local traces from field percentiles. | blocking-and-async, startup-and-warmup |
| | `react-rendering` Use profiler durations and browser trace evidence to reduce work while preserving behaviour. | browser-rendering-and-vitals |
| Advanced · Load and release | `load-and-capacity` Select a load model and choose SLO-compliant capacity from a rate sweep. | batching-and-backpressure, database-query-plans |
| | `regression-and-tradeoffs` Define a noisy CI gate, document uncertainty and make a release decision. | load-and-capacity, react-rendering |
| | `performance-case-study` Reconcile client, service and store evidence through the seven-step workflow. | regression-and-tradeoffs |

## Figures

Original diagrams with text captions. The remaining lessons use a lab or an explanation and runnable example.

| Lesson | Figure contents and check |
| --- | --- |
| performance-contracts | Seven workflow stages in order and a correctness loop back to requirements. |
| latency-throughput-utilisation | 100 ms lane with CPU 30 ms, wait 50 ms, CPU 20 ms. Total CPU 50 ms. |
| disk-and-network-io | Application, filesystem cache or socket, device or peer. Labels identify where observed completion occurs. |
| blocking-and-async | Two blocking tasks end at 12 ms versus two overlapped waits ending at 7 ms under fixed 5 ms waits and 1 ms serial dispatch each. |
| locks-and-pools | Four workers feed one serial lock owner. Instance count does not widen the exclusive region. |
| database-query-plans | Full scan examines all candidates. Indexed range lookup produces only matching candidates and may still visit the table. |
| startup-and-warmup | Launch, readiness, first response and warm measurements marked as different boundaries. |
| browser-rendering-and-vitals | Input delay 40 ms, processing 30 ms, presentation 20 ms. Total 90 ms. |
| load-and-capacity | Offered-load points versus goodput, with the admissible operating point constrained by tail and error budgets. |

## Lab specifications and independent oracles

- **Flame graph and call tree.** Choose a CPU or waiting dataset and a path using native controls. The CPU fixture totals 100 samples across four stacks. `request → decode` has inclusive 60 and self 10. Waiting stacks total 100 units and move the widest region to `socket`. Deselecting or resetting returns to the root. Width represents event count, sibling order carries no time information. Absence of a wait stack in a CPU profile cannot rule out waiting.
- **Allocation and retention.** Change cycles and bounded versus growing cache. Each cycle allocates eight 1 KiB records and only two can be added to the strongly reachable cache. One 1 KiB shared lookup remains rooted independently. Four cycles yield 32 KiB churn and either 5 KiB reachable (4-item cap) or 9 KiB reachable (growing). The cache’s retained size excludes the independently rooted lookup. This is explicit reachability accounting, with GC event cost, RSS and metadata outside the model.
- **Tails and queues.** Change interarrival spacing, queue slots and occasional long service. FIFO single server, zero-time admission at a completion, waiting limit excludes active work. Four jobs at 0, 2, 4, 6 ms with 5 ms service and two waiting slots yield latencies 5, 8, 11, 14 ms, p95 14 ms. With zero waiting slots only the first and fourth are admitted. Report rejected count alongside completed-only tails. No client retries, cancellations, scheduling cost or randomness.
- **Cache before and after.** Change TTL and invalidation, replay reads at 0, 2, 4, 6 ms and an origin update at 3 ms. Hits and misses carry assigned costs of 1 and 8 ms. Lookups and fills occur at logical event times, and the assigned costs leave the replay clock unchanged. An unbounded TTL gives one miss, three hits and two stale responses. Write invalidation gives two misses, two hits and zero stale responses. TTL expires at the age boundary. No network fan-out, concurrency or stampede.

## Assessments and capstone

Seven unit assessments test, in order, contract comparability and timing, attribution and memory diagnosis, a work-versus-wait trade-off, overload and bounded concurrency, correctness of cache and index changes, launch/React/browser evidence, and capacity and release decisions. Each question links to a relevant lesson. The cumulative project asks learners to benchmark the station dashboard lookup path, make one justified change, rerun at matching conditions, and preserve output, ordering, tenant boundaries and error semantics. Score the linked interpretation questions separately from project self-review. Criteria call for a contract and arrival schedule, rerunnable inputs and host information, timing and distribution evidence, a profile supporting a falsifiable hypothesis, matched comparison and uncertainty, correctness assertions, and a release or rollback decision.

## Tool and technical verification register

| Tool or claim | Verification baseline and limits |
| --- | --- |
| Python timers, statistics, allocation and SQLite examples | CPython 3.15.2 and SQLite 3.54.1 on arm64 macOS. The 50 ms sleep had positive elapsed time and negligible CPU time. All 300 lookup results matched in each of eight pairs. The allocation-site increase disappeared after clearing the list. The query switched from scan and temp sort to indexed search with the same ten ordered rows. |
| C++ locality and sampling workload | Apple clang 21.0.0 present. The optimised C++17 row and column traversals both produced checksum 1,660,522,336 over eight passes. Linux perf record target uses a Linux guest/host with an allowed event. The Linux syntax and unwind conditions are documentation-verified. macOS has no Linux perf runtime. |
| Java warm-up and JFR | Homebrew OpenJDK 21.0.13.1 at `/opt/homebrew/opt/openjdk@21/bin`. The published launch settings produced eight checksums of 350,000,000 and a readable JFR recording. One trial recorded 163 compilation events, 15 CPU samples and zero GC events. JIT, event counts and timings vary by run. |
| Node JS and browser | Node 26.14.0, local Chrome 158.0.8127.108. The Node fixture round-tripped all 1,024 records (23,851 plain bytes, 2,945 compressed). In Chrome both DOM paths verified 50,500 aggregate CSS px. The Chrome DevTools Protocol counted 501 layouts for interleaved reads/writes and 2 for the batched path in one trial. The DevTools UI procedure follows the official guide. The React snippet compiled and its callback reported mount work for a test subtree. A local interaction cannot establish a field p75. |
| Queue law | For stable flow using the same boundary, population and throughput, mean in-system count is throughput × mean time in system. A bounded transient replay needs no stationary distribution. |
| Benchmark oracles | Validate output equivalence independently of elapsed time. Treat repeat pairs as the uncertainty unit. Expose rank convention, sample count, observation window and errors. |
| HTTP cache and database | Staleness depends on freshness and invalidation contracts. A query plan describes access strategy. Verify actual timing and correctness separately. |

## Common misconceptions

Average response time hides tail changes. CPU usage needs a capacity denominator. An aggregate flame graph has no time axis. Allocation rate and retained size answer different questions. An async API can still leave an event loop CPU-bound. Extra workers do not widen a lock or database. A finite queue moves overload to admission or timeouts. A hit can return stale data. An index can add write cost. React render timing omits browser presentation. Warm steady-state timing cannot establish startup latency. Fast failures can raise completed request counts while reducing goodput.

## Preflight reconciliation

Independent plan prepared before content. Claude’s Batch 7 handoff was not present in the shared worktrees at the planning checkpoint. The course uses the Batch 7 integration brief’s environmental dashboard scenario. No researcher-specific departures were identified while authoring.


## Validation and review

- Six focused tests cover accounting across CPU and waiting flame frames, bounded and growing retention, FIFO and completion-boundary admission, the tail effect of slow service, invalidation and exact TTL expiry. Numeric checks were recalculated by the author using the fixed inputs. For example, a 50,000-element cycle of values 0–7 contributes 6,250 × 28 per Java call and 350,000,000 per batch. The report establishes correct execution of the fixture. Real timing and event counts are machine-dependent.
- A temporary registered production build and the production type check passed. Chromium and WebKit exercised all 19 lesson routes, nine figures and their expanded dialogs, the four lab controls, queue reuse, resets, Sources, reference, scoring and completion persistence, all seven unit assessments and the capstone at 320 px. A desktop route with both a figure and a lab was checked at 1,440 px. The integration checkout owns the registry and course-wide test fixtures.
- The author checked prerequisite order, lesson-to-source coverage and keyed arithmetic on 2026-12-04. Author-independent technical and instructional review and human subject-matter approval remain for the integration lead. Linux perf needs a target runtime; the teaching command and frame-pointer conditions were checked against its manual.
