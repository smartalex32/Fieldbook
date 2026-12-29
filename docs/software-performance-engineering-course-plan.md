# Software Performance Engineering course plan

## Scope and preparation

Course ID `software-performance-engineering`, discipline `software`, entry level Applied. The audience is STEM professionals who can follow a short function, convert time units, compare rates, sort a sample and distinguish offered requests from successful responses. The lesson sequence refreshes the process, thread, database and probability concepts it uses. The core path works through paired timings, a small query fixture and a worker trace before optional software exercises. The editorial estimate reserves 419 minutes for 19 lessons including practice, 56 minutes for seven unit assessments, and 90 minutes for the capstone, for 565 minutes total. Content uses SI units and international English. Study uses a synthetic station readings dashboard and its backing application to follow a performance issue from a user requirement to a release decision.

The workflow is requirement → baseline → diagnosis → hypothesis → change → result → correctness. Preserve a correctness oracle from the beginning and apply it again after the change. Application performance is the centre of the course. Scientific kernels, speedup and locality are short refreshers. MPI, vector intrinsics, kernel tracing internals, formal queueing proofs and hardware-specific tuning are outside the course.

## Tool setup

Use CPython 3.10 or later for the local scripts and capstone. The Python SQLite example uses the standard sqlite3 module when present. Use Node.js 20 or later for the standalone Node examples and the repository’s required Node version when running Fieldbook checks. For the React exercise use a local React/Vite app with React and React DOM, initially with dev instrumentation. Use Chrome DevTools for browser traces and a production build for separate timing. JFR commands assume JDK 21 with java, javac and jfr on the path. The C++ fixture needs a C++17 compiler. CPU sampling with perf uses a Linux host or guest with perf installed and access to the selected event. The foundational Python profile works independently of Linux perf. Record tool versions, CPU, OS, storage location and isolation alongside the run data.

## Coverage map

The scope map uses the publicly available CMU syllabus and the Gregg publisher table of contents. The listed Gregg sections and printed page numbers identify curriculum coverage in that contents listing. The preface and Chapter 3 public excerpt were read separately. The operational analysis paper, Gregg’s USE and Flame Graphs pages, and the tool documentation supply direct evidence for the corresponding lessons.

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
| Ftrace, BPF and detailed system tunables (Gregg Chs. 6–11, 14–15) | Defer focused tracing and hardware tuning. `sampling-and-flame-graphs` introduces stack interpretation and the portable call profile. `complexity-and-locality` applies command-scoped sampling with perf. |

### Primary sources and access

Course prose, diagrams, code and fixture data are original teaching material. Public source access during original authoring and the instructional pass is recorded below.

- CMU Electrical & Computer Engineering, **18-687 Analytical Performance Modeling & Design of Computer Systems**, public syllabus, pp. 1–3. Supports performance contracts, operational laws, empirical workloads, open/closed systems and capacity. [CMU syllabus PDF](https://users.ece.cmu.edu/~oyagan/Course-Content/18687_Syllabus.pdf)
- Brendan Gregg, **Systems Performance: Enterprise and the Cloud**, second edition, Pearson, ISBN 9780136820154. Inspected publisher table of contents with printed page references and the public preface and Chapter 3 excerpt. Use the contents for coverage and the inspected excerpt for OS context and cache layers (§3.2.11). The benchmark and perf chapter body text was outside the inspected excerpt. [Publisher table of contents](https://www.informit.com/store/systems-performance-9780136820154#:~:text=Table%20of%20Contents), [Chapter 3 I/O stack and caching layers](https://ptgmedia.pearsoncmg.com/images/9780136820154/samplepages/9780136820154_Sample.pdf#page=59)
- Brendan Gregg, **The USE Method** and **Flame Graphs**. These author pages support the resource checklist and stack interpretation. [USE Method](https://www.brendangregg.com/usemethod.html), [Flame Graphs](https://www.brendangregg.com/flamegraphs.html)
- Peter J. Denning and Jeffrey P. Buzen, **The Operational Analysis of Queueing Network Models**, ACM Computing Surveys 10(3), 1978, §§1 and 4. Covers utilisation, Little’s law, visit ratios and bottleneck analysis. [Paper](https://www.columbia.edu/~ww2040/8100S12/DenningBuzen1978.pdf)
- Linux perf documentation, **perf-record(1)** Options under event, frequency and call graph. [perf-record](https://man7.org/linux/man-pages/man1/perf-record.1.html)
- Oracle Java SE 21 tool specifications, **java** Flight Recorder and JIT options, **jfr** summary/print/view, and **jcmd** JFR.start. [java](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html), [jfr](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jfr.html), [jcmd](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html)
- Python 3, **time** clocks, **tracemalloc** snapshots, **The Python Profilers** and **os.fsync**. Node.js, **Performance measurement APIs** including monotonic clocks and the event-loop delay histogram. LLVM, **Clang Compiler User’s Manual**, compiler options. [time](https://docs.python.org/3/library/time.html), [tracemalloc](https://docs.python.org/3/library/tracemalloc.html), [cProfile](https://docs.python.org/3.14/library/profile.html), [fsync](https://docs.python.org/3/library/os.html#os.fsync), [Node perf hooks](https://nodejs.org/api/perf_hooks.html), [Node Zlib](https://nodejs.org/api/zlib.html), [Clang](https://clang.llvm.org/docs/UsersManual.html)
- SQLite, **EXPLAIN QUERY PLAN**, §§1.1–1.2. IETF, **RFC 9111 HTTP Caching**, §§2, 4.2–4.4. [SQLite](https://www.sqlite.org/eqp.html), [RFC 9111](https://www.rfc-editor.org/rfc/rfc9111.html)
- Google, **Performance panel**, local and field evidence. Google, **Web Vitals**, current stable metrics and 75th percentile. React, **Profiler** and **useMemo**, render instrumentation and caching a pure calculation. [DevTools](https://developer.chrome.com/docs/devtools/performance/overview), [Heap snapshots](https://developer.chrome.com/docs/devtools/memory-problems/heap-snapshots), [Web Vitals](https://web.dev/articles/vitals), [React Profiler](https://react.dev/reference/react/Profiler), [React useMemo](https://react.dev/reference/react/useMemo)
- Grafana, **Open and closed models**, offered rates and coordinated omission. [k6](https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/)

## Curriculum

Each lesson has an outcome, prerequisite IDs where needed, substantive concepts, a worked example, an application or misconception, independent practice with a worked answer, a scored check with feedback, and specific sources.

| Group and unit | Lesson ID and observable outcome | Earlier lesson prerequisites |
| --- | --- | --- |
| Foundations · Define performance | `performance-contracts` Write a workload-specific latency, throughput and correctness contract and decompose a critical path. | Shell and programming familiarity |
| | `latency-throughput-utilisation` Calculate wall and CPU time, goodput and capacity-normalised utilisation. | performance-contracts |
| | `reproducible-benchmarks` Compute nearest-rank tails and report paired between-run variation under a representative workload. | latency-throughput-utilisation |
| Foundations · Diagnose with profiles | `sampling-and-flame-graphs` Read inclusive and self weight and select complementary wait evidence. Reuse the Python lookup benchmark for a portable call profile. | reproducible-benchmarks |
| | `allocations-gc-and-leaks` Distinguish transient allocation pressure from growth in retained live bytes. | sampling-and-flame-graphs |
| Applied · Reduce the work | `complexity-and-locality` Choose a representation from scaling, access pattern and correctness evidence. Sample the C++ fixture with perf on Linux. | reproducible-benchmarks, sampling-and-flame-graphs |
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

All 65 drawings live in `figures/measure.jsx`, `profile.jsx`, `waiting.jsx` and `release.jsx`, with titles and captions in `content/diagrams.js`. Heap curves, cache-line walks, lock schedules, queues, percentiles and the saturation curve come from `labs/models.js`. Other numbers come from the lesson text or are called an example in the caption. `parts.jsx` records the one meaning that each colour has in this course.

| Lesson | Figures | Lab |
| --- | --- | --- |
| performance-contracts | performance-contracts, critical-path, predict-then-measure |  |
| latency-throughput-utilisation | latency-throughput-utilisation, goodput-count, cores-busy, hot-core |  |
| reproducible-benchmarks | drift-in-order, nearest-rank, pooled-tail, paired-savings |  |
| sampling-and-flame-graphs | sampling-ticks, stacks-to-flame, cumulative-internal | flame-graph |
| allocations-gc-and-leaks | heap-sawtooth, reachable-graph, after-collection | memory |
| complexity-and-locality | growth-doubling, cache-lines, system-benefit | locality |
| disk-and-network-io | disk-and-network-io, small-or-large, download-budget |  |
| serialisation-costs | wire-bytes, compress-or-not, lost-in-format | codec |
| blocking-and-async | blocking-and-async, loop-blocked, loop-delay | event-loop |
| locks-and-pools | locks-and-pools, shorter-hold, queue-moves, slots-bound | lock |
| batching-and-backpressure | batch-cost, fill-wait, burst-or-overload, long-job-first | queue |
| caches-and-invalidation | key-needs-tenant, stale-window, hits-and-tail | cache |
| database-query-plans | database-query-plans, scan-or-seek, round-trips |  |
| startup-and-warmup | startup-and-warmup, warm-batches, recording-lanes |  |
| browser-rendering-and-vitals | browser-rendering-and-vitals, frame-budget, layout-thrash, three-vitals |  |
| react-rendering | state-too-high, render-in-interaction, unstable-identity |  |
| load-and-capacity | load-and-capacity, open-closed, worker-trace, little-law, visits-busy, saturation-curve | load |
| regression-and-tradeoffs | count-or-clock, median-gate, tradeoff-gates | gate |
| performance-case-study | case-baseline, case-round-trips, case-result |  |

## Lab specifications and independent oracles

- **Flame graph (`flame-graph`).** CPU or waiting stacks and one call path, chosen in the list or in the picture. The CPU fixture totals 100 samples across four stacks. `request → decode` has inclusive 60 and self 10. Waiting stacks total 100 ms, and `socket` holds 75 of them. Width is weight and the order carries no time.
- **Allocation and retention (`memory`).** Request cycles (4) and a cache of at most four records or without a limit. Each cycle creates eight 1 KiB records and caches two. One 1 KiB lookup table is rooted separately. Four cycles create 32 KiB and leave 5 KiB reachable (limit of four) or 9 KiB (no limit). Collector cost, RSS and metadata are outside the model.
- **Locality (`locality`).** Reading order (rows), cached rows (2) and playback over 64 reads (opens at 16). Least recently used replacement. Rows need 8 fetches. Columns need 64 until the cache holds all eight rows, then 8. No times are shown.
- **Compression (`codec`).** Payload (200 kB), compressed size (30%), link speed (5 MB/s) and codec work (40 ms for each MB, split 3 to 1 between encoding and decoding). All steps are serial. The opening state gives 40 ms against 20 ms and a break-even speed of 17.5 MB/s.
- **Event loop (`event-loop`).** Job length (120 ms) and pieces (1). Five presses of 5 ms each go before the next piece. The slowest press takes 87 ms with one piece and 7 ms with twelve, and the job ends at 140 and 150 ms.
- **Lock (`lock`).** Workers (2), hold time (5 ms) and own work (15 ms) with fixed rounds. The long-run rate is the smaller of workers / round and 1 / hold time.
- **Tails and queues (`queue`).** Arrival spacing (2 ms), waiting slots (2) and an occasional 15 ms job. FIFO single server, a completion frees its place before a simultaneous arrival, and the waiting limit excludes active work. Jobs at 0, 2, 4, 6 ms with 5 ms service and two slots take 5, 8, 11, 14 ms. With zero slots only the first and fourth are admitted. No retries, cancellations or randomness.
- **Cache replay (`cache`).** Time to live (10 ms) and invalidation on write (off). Reads at 0, 2, 4, 6 ms and a change at 3 ms. Assigned costs of 1 and 8 ms leave the clock unchanged. The opening state gives one miss, three hits and two stale reads. Invalidation gives two misses, two hits and none stale. An entry expires at the age boundary. No concurrent fills.
- **Load (`load`).** Arrival rate (50 a second), run number and fixed or varied work. Poisson arrivals at one worker for 20 s, with a mean of 10 ms of work and every request admitted. Seeded, so a run repeats exactly.
- **Release rule (`gate`).** True change (0 ms), noise of one pair (8 ms standard deviation) and pairs (1). A sum of six uniform numbers approximates bell-shaped noise. Two hundred repeated tests show how often the median crosses the limit of 10 ms.

## Assessments and capstone

Seven unit assessments test, in order, contract comparability and timing, attribution and memory diagnosis, a work-versus-wait trade-off, overload and bounded concurrency, correctness of cache and index changes, launch/React/browser evidence, and capacity and release decisions. Each question links to a relevant lesson. The cumulative project compares two implementations of a station lookup path, first predicting the effect of one change and then testing at matched conditions. The assessed concepts and answer keys remain comparable with the original scores. The project instructions and self-review are independent of the scored questions. Score the linked interpretation questions separately from project self-review. Criteria call for a contract and arrival schedule, rerunnable inputs and host information, timing and distribution evidence, a profile supporting a falsifiable hypothesis, matched comparison and uncertainty, correctness assertions, and a release or rollback decision.

### Runnable capstone

Download station.py and station-v1.json from the course Sources page. In a checkout, the same files are under `src/courses/software-performance-engineering/capstone/`. Keep them in one directory.

```sh
python3 station.py scan one-shot --repeats 1 --details
python3 station.py index one-shot --repeats 1 --details
python3 station.py scan replay --repeats 20 --rate 500 --deadline-ms 50 --details
python3 station.py index replay --repeats 20 --rate 500 --deadline-ms 50 --details
python3 -m cProfile -s cumulative station.py scan one-shot
python3 -m cProfile -s cumulative station.py index one-shot
```

The versioned v1 fixture generates 10,000 background stations per tenant with a fixed formula and includes six explicit initial records and four late commits. The scan keeps all records and searches by tenant and station on each lookup. The index materialises only the winner for each key, incurring initial construction and per-commit maintenance. Both choose the maximum committed revision, break equal-revision ties by commit order, retain query order and repeated station arguments, and distinguish missing stations and unknown tenants. The JSON holds literal expectations for the reads on each side of the update phase. The older timestamp on the newer ridge revision and the subsequently committed lower revision exercise the difference between event time, revision and commit order. Oracle verification occurs after timing and fails the process on any mismatch.

With `--repeats 1`, the fixture starts with 20,006 records, checks 10 lookups (8 normal results and 2 expected unknown-tenant responses) and commits 4 updates. The defaults repeat each set of five lookups 20 times on its side of the update phase, for 200 reads and 4 commits. This deliberately includes 20% unknown-tenant queries to test failure semantics. Report these separately from runtime failures.

One-shot mode reports store construction, one-shot total through the final event, and successful lookup service-time percentiles. Fixture parsing and generation precede setup, and verification and JSON output follow the timed path. Replay reports setup separately and schedules all lookup and update events at evenly spaced offsets, independent of prior completion. A single local worker starts overdue events immediately in schedule order. Response time starts at the scheduled offset, so it includes dispatch lag as well as execution. Dispatch lag combines backlog with harness and OS wake-up delay. Use the indexed run or a deliberately low-rate run to gauge timer noise before attributing lag to scan cost.

Replay drains every event, has no admission drops, and counts deadline misses after completed work. The worker completes the work even after the deadline. Goodput counts correct, on-time, normal lookups divided by time from the first scheduled arrival through drain. Nearest-rank p50/p95 use that same on-time normal population and are null when it is empty. Lookup deadline misses can overlap expected unknown-tenant events. Inspect raw events to measure an error budget on a declared population. The single process has no HTTP transport, external load-generator host, concurrency, or authentication layer. It is a finite lookup-path replay suited to studying setup, algorithmic cost and backlog. Production service capacity, data-access security, and dashboard rendering each need evidence at their respective boundaries.

## Tool and technical verification register

| Tool or claim | Verification baseline and limits |
| --- | --- |
| Python timers, statistics, allocation and SQLite examples | CPython 3.15.2 and SQLite 3.54.1 on arm64 macOS. The 50 ms sleep had positive elapsed time and negligible CPU time. All 300 lookup results matched in each of eight pairs. The allocation-site increase disappeared after clearing the list. The query switched from scan and temp sort to indexed search with the same ten ordered rows. |
| C++ locality and sampling workload | Apple clang 21.0.0 present. The optimised C++17 row and column traversals both produced checksum 1,660,522,336 over eight passes. Linux perf record target uses a Linux guest/host with an allowed event. The Linux syntax and unwind conditions are documentation-verified. macOS has no Linux perf runtime. |
| Java warm-up and JFR | Homebrew OpenJDK 21.0.13.1 at `/opt/homebrew/opt/openjdk@21/bin`. The published launch settings produced eight checksums of 350,000,000 and a readable JFR recording. One trial recorded 163 compilation events, 15 CPU samples and zero GC events. JIT, event counts and timings vary by run. |
| Node JS and browser | Node 26.14.0, local Chrome 158.0.8127.108. The Node fixture round-tripped all 1,024 records (23,851 plain bytes, 2,945 compressed). In Chrome both DOM paths verified 50,500 aggregate CSS px. The Chrome DevTools Protocol counted 501 layouts for interleaved reads/writes and 2 for the batched path in one trial. The DevTools UI procedure follows the official guide. The original React instrumentation snippet compiled and reported mount work. The revised exercise compares equivalent before and after updates. A local interaction cannot establish a field p75. |
| Queue law | For stable flow using the same boundary, population and throughput, mean in-system count is throughput × mean time in system. A bounded transient replay needs no stationary distribution. |
| Benchmark oracles | Validate output equivalence independently of elapsed time. Treat repeat pairs as the uncertainty unit. Expose rank convention, sample count, observation window and errors. |
| HTTP cache and database | Staleness depends on freshness and invalidation contracts. A query plan describes access strategy. Verify actual timing and correctness separately. |

## Common misconceptions

Average response time hides tail changes. CPU usage needs a capacity denominator. An aggregate flame graph has no time axis. Allocation rate and retained size answer different questions. An async API can still leave an event loop CPU-bound. Extra workers do not widen a lock or database. A finite queue moves overload to admission or timeouts. A hit can return stale data. An index can add write cost. React render timing omits browser presentation. Warm steady-state timing cannot establish startup latency. Fast failures can raise completed request counts while reducing goodput.

## Preflight reconciliation

Independent plan prepared before content. Claude’s Batch 7 handoff was not present in the shared worktrees at the planning checkpoint. The course uses the Batch 7 integration brief’s environmental dashboard scenario. No researcher-specific departures were identified while authoring.


## Validation and review

- The follow-up checked both station implementations and modes against the v1 fixture, confirmed that a contradictory oracle fails the process, and ran replay at 250, 500 and 1,500 scheduled events/s. Separate cProfile runs exposed each variant’s lookup path. A Chromium run downloaded both files from the production build and executed the downloaded harness. Observed delays and deadline misses describe the local host.
- CPython 3.15.2 executed the portable profiler and storage snippet, including the sync and payload checks. Node 26.14.0 executed both loop-delay cases. In one observation the busy case produced a 124 ms maximum interval versus 16 ms in the waiting case. The measurement concerns the local timer probe. Chromium exercised mount, highlight toggle, filter invalidation and keyboard operation in both React variants and verified identical ordered list output. The C++ and Java examples were rerun with matching checksums and a readable JFR summary.
- IDs, scoring keys and assessment revisions were compared with 48b1307, and all lesson prerequisites point earlier in the sequence. Linux perf event permissions and sampling output remain target-runtime checks. The storage example verifies the program’s file boundary and bytes. Device throughput and crash durability depend on the test environment.

- Six focused tests cover accounting across CPU and waiting flame frames, bounded and growing retention, FIFO and completion-boundary admission, the tail effect of slow service, invalidation and exact TTL expiry. Numeric checks were recalculated by the author using the fixed inputs. For example, a 50,000-element cycle of values 0–7 contributes 6,250 × 28 per Java call and 350,000,000 per batch. The report establishes correct execution of the fixture. Real timing and event counts are machine-dependent.
- A temporary registered production build and the production type check passed. Chromium and WebKit exercised all 19 lesson routes, nine figures and their expanded dialogs, the four lab controls, queue reuse, resets, Sources, reference, scoring and completion persistence, all seven unit assessments and the capstone at 320 px. A desktop route with both a figure and a lab was checked at 1,440 px. The integration checkout owns the registry and course-wide test fixtures.
- The author checked prerequisite order, lesson-to-source coverage and keyed arithmetic on 2026-12-04. The instructional follow-up on integrated base 48b1307 addressed the runnable workload and independent oracle, lesson sequence, worked examples, terminology, source evidence and assessment wording. Independent technical and instructional review and integrated browser validation are complete. Human subject-matter approval remains pending. Linux perf needs a target runtime; the teaching command and frame-pointer conditions were checked against its manual.
