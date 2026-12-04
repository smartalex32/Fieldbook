# Software Performance Engineering course plan

Status: Batch 7 preliminary plan (research and instructional design only). No course files, registry entries or roadmap rows were changed. Prepared 2026-12-04 by an AI research agent (Claude Sonnet 5.5). No Gemini source or handoff was used. Independent AI review and human subject-matter expert (SME) approval are both pending.

## Audience and scope

Course ID `software-performance-engineering` (roadmap row: P3, prerequisites "Programming and basic statistics", scope "Measurement, profiling, capacity and bottleneck analysis", dependencies "Statistics, concurrency"). Lesson IDs use the `spe-` prefix. Discipline key `software`, beside Software Architecture, Concurrency, Database Engineering and Software Testing. Difficulty `Applied`.

**Audience.** Software engineers and technical leads who build or operate general applications (web services, backends, data-processing programs, front ends) and need a disciplined way to make them fast and predictable. They can write code in at least one mainstream language, read a stack trace and recall mean, median and standard deviation. Heavier statistics is refreshed at first use and linked to Probability, Statistics & Data Analysis. **General applications only.** Scientific kernels, MPI and GPU roofline analysis stay in Scientific & High-Performance Computing, and embedded real-time timing stays in Embedded & Real-Time Systems.

**Defaults applied.** Audience, scope and exclusions follow the brief defaults, narrowed by the user's list: measurement, CPU and memory, runtimes, front end, profiling, I/O, queues, databases and capacity. SI units, with decimal prefixes for rates (MB/s) and binary prefixes (KiB, MiB, GiB) for memory, written explicitly. International English. Examples use language-neutral pseudocode plus short, runnable snippets in JavaScript or Python, and name Java, Go, .NET and C++ behaviour at concept level only. No specific vendor is required. Review checkpoint is `no`, so the plan runs to the end. A synthetic **Cascade Basin observation service** (an ingest API, a database, a cache and a dashboard) threads the course. It extends the shared scenario from earlier batches and has no real-world dependency.

### Boundaries with published courses

| Neighbour | Already owns | This course does |
| --- | --- | --- |
| Concurrency & Parallel Programming (`concurrency-parallel-programming/conc-scaling-laws-amdahl-gustafson`, `/conc-cpu-caches-false-sharing`, `/conc-simd-vectorization`, `/conc-work-stealing-thread-pools`, `/conc-message-passing-backpressure`) | Thread semantics, speedup laws, caches and false sharing, SIMD, pools | Measures their effects in applications and extends Amdahl to the Universal Scalability Law. Short refreshers at first use. |
| Linux & Operating Systems (`os/os-tracing-perf-ebpf`, `/os-diagnostics-use-method`, `/os-buffered-io-page-cache`, `/os-cpu-scheduling-context-switch`, `/os-virtual-memory-paging`) | Kernel mechanisms, USE method, perf and eBPF tooling | Uses those tools as instruments in an application workflow. Does not re-teach kernel internals. |
| Database Engineering (`database-engineering/db-query-planning-explain`, `/db-indexing-strategies-selectivity`, `/db-pooling-security-rls`, `/db-vacuum-bloat-tuning`, `/db-storage-pages-btrees-lsm`) | Plans, indexes, pooling, storage | Application-level query symptoms (N+1, chatty access, pool saturation) and how to confirm them with measurements. |
| Distributed Systems (`distributed-systems/latency-and-throughput`, `/backpressure-and-capacity`, `/deadlines-and-retries`, `/distributed-tracing`, `/queues-streams-pubsub`) | Distributed delivery, deadlines, tracing | Single-service and small-system performance. Retries as a load multiplier is reused. |
| Software Architecture & System Design (`software-architecture-system-design/capacity-and-bottlenecks`, `/observability`) | Quality-attribute reasoning, capacity at design level | Operational measurement, tuning and regression control after the design exists. |
| Software Testing & Quality Engineering (`software-testing-quality-engineering/performance-and-load`, `/flakes-and-root-cause`) | Test design including performance tests | Deeper statistics, workload models and benchmark validity. |
| Computer Networking (`computer-networking/latency-and-capacity`) | Link rate, throughput, goodput, latency components | Application cost of round trips, handshakes and serialization. |
| Probability, Statistics & Data Analysis (`probability-statistics-data-analysis/describing-data`, `/sampling-distributions`, `/confidence-intervals`, `/comparing-means`, `/rates-and-waiting`, `/variation-and-uncertainty`) | Inference | Applies it to timings, which are skewed, autocorrelated and often multimodal. |
| Scientific & High-Performance Computing (`hpc/hpc-roofline-bottlenecks`, `/hpc-strong-weak-scaling`, `/hpc-vectorization-cache-locality`) | Numerical-kernel performance, Roofline | Cross-link only. |
| Optimization & Operations Research (this batch: `or-queueing-birth-death-mm1`, `or-multi-server-erlang-staffing`) | Formal queueing models | This course owns Little's law and operational laws as measurement tools and the application of queueing intuition to software. OR owns derivations and staffing optimization. |
| Modeling & Simulation, VV&A | Experimental design and credibility | Replications and credibility of benchmark claims. |

**Study time (planning basis).** 25 lessons at 40 min average is 1,000 min, 9 unit assessments at 25 min is 225 min, and a capstone of 600 min gives 1,825 min, about 30.4 h. The plan allows a staged release without ID changes: Release A is groups 1 and 2 (lessons 1–16), Release B adds group 3.

## Sources and provenance

Retrieval date for web sources is **2026-12-04**. Status vocabulary (Inspected, Inspected (partial), Search snippet, Identified, Blocked) is defined in the [Electrical Engineering Fundamentals plan](electrical-engineering-fundamentals-course-plan.md#sources-and-provenance) and used identically here.

| ID | Source and locator | Status | What was read | Supports |
| --- | --- | --- | --- | --- |
| SPE-S01 | MIT OpenCourseWare, *6.172 Performance Engineering of Software Systems*, Fall 2018, Charles Leiserson and Julian Shun. [Course home](https://ocw.mit.edu/courses/6-172-performance-engineering-of-software-systems-fall-2018/) with syllabus and lecture-slide pages | Inspected | Syllabus and list of 23 lecture slide titles | Independent curriculum 1: work optimisation, bit hacks, architecture and assembly, compilers, measurement and timing, storage allocation, caching and cache-efficient algorithms, multicore, synchronization, autotuning, dynamic languages |
| SPE-S02 | Brendan Gregg, *Systems Performance: Enterprise and the Cloud*, 2nd ed., Addison-Wesley, 2020. [Book page](https://www.brendangregg.com/systems-performance-2nd-edition-book.html); [The USE Method](https://www.brendangregg.com/usemethod.html), last updated 2017-08-24; [Flame Graphs](https://www.brendangregg.com/flamegraphs.html) | Inspected | Chapter list (Introduction, Methodology, OS, Observability tools, Applications, CPUs, Memory, File systems, Disks, Network, Cloud, Benchmarking, perf, Ftrace, BPF, case study); USE definitions; flame-graph axes | Independent curriculum 2: method-driven analysis across resources |
| SPE-S03 | Edward D. Lazowska, John Zahorjan, G. Scott Graham, Kenneth C. Sevcik, *Quantitative System Performance*, Prentice-Hall, 1984. [Author-hosted contents](https://homes.cs.washington.edu/~lazowska/qsp/) | Inspected (partial) | Chapter list only (fundamental laws ch. 3, bounds ch. 5, MVA appendices). Chapter text not read. | Operational laws and queueing network models |
| SPE-S04 | Betsy Beyer et al., *Site Reliability Engineering*, O'Reilly, 2016, ch. 6 "Monitoring Distributed Systems," Rob Ewaschuk. [sre.google](https://sre.google/sre-book/monitoring-distributed-systems/) | Inspected | Full chapter outline and text on four golden signals, percentiles and histograms | SLIs, golden signals, tail focus |
| SPE-S05 | Jeffrey Dean and Luiz André Barroso, "The Tail at Scale," *Communications of the ACM* 56(2), 74–80, 2013. [Research page](https://research.google/pubs/the-tail-at-scale/) | Inspected (partial) | Bibliographic data and abstract. Article body not read. | Tail latency in fan-out |
| SPE-S06 | Neil J. Gunther, *Guerrilla Capacity Planning*, Springer, 2007. [Universal Scalability Law page](http://www.perfdynamics.com/Manifesto/USLscalability.html) | Inspected | Equations for relative capacity C(N) and N_max, parameters α, β, γ | USL |
| SPE-S07 | web.dev, [Web Vitals](https://web.dev/articles/vitals) (updated 2024-10-31), [INP](https://web.dev/articles/inp) (updated 2025-09-02), [LCP](https://web.dev/articles/lcp) (updated 2025-09-04), [CLS](https://web.dev/articles/cls) | Inspected | Metric definitions, thresholds, 75th percentile, lifecycle (INP stable in 2024) | Front-end metrics |
| SPE-S08 | Google, [Chrome DevTools Performance](https://developer.chrome.com/docs/devtools/performance) (page states it is "based on Chrome 129"); [V8 sample-based profiler](https://v8.dev/docs/profile) | Inspected | Panel concepts, CPU throttling, `--prof` workflow; `--cpu-prof` not on this page | Browser and runtime profiling |
| SPE-S09 | Linux perf: [perf wiki](https://perfwiki.github.io/main/) (command names only) and [kernel.org perf security](https://www.kernel.org/doc/html/latest/admin-guide/perf-security.html) (`perf_event_paranoid` levels −1 to 2) | Inspected | As noted | CPU profiling and permissions |
| SPE-S10 | PostgreSQL documentation, [Using EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html) (header read "PostgreSQL 19.0 Documentation") | Inspected (partial) | Node names and example plans verbatim; parts of the page summarised | Plan reading for the database lesson |
| SPE-S11 | OpenTelemetry, [Signals](https://opentelemetry.io/docs/concepts/signals/) and [Specification 1.63.0](https://opentelemetry.io/docs/specs/otel/) | Inspected | Signals: traces, metrics, logs, baggage supported; events and profiles in development | Observability concepts |
| SPE-S12 | John D. C. Little, "A Proof for the Queuing Formula L = λW," *Operations Research* 9(3), 1961; Little and Graves, "Little's Law," in *Building Intuition*, Springer, 2008 | Identified | Not opened. A Wikipedia page was read as a secondary source for the formula and stationarity condition (L = λW, ergodic stationary system). | Little's law. **Cite the primary paper in lessons.** |
| SPE-S13 | Raj Jain, *The Art of Computer Systems Performance Analysis*, Wiley, 1991; Mor Harchol-Balter, *Performance Modeling and Design of Computer Systems*, Cambridge University Press, 2013; David J. Lilja, *Measuring Computer Performance*, Cambridge University Press, 2000; Andy Georges, Dries Buytaert and Lieven Eeckhout, "Statistically Rigorous Java Performance Evaluation," OOPSLA 2007; Todd Mytkowicz et al., "Producing Wrong Data Without Doing Anything Obviously Wrong!," ASPLOS 2009; Gil Tene, "How NOT to Measure Latency" (talk); Ulrich Drepper, "What Every Programmer Should Know About Memory," 2007; Connie U. Smith and Lloyd G. Williams, *Performance Solutions*, Addison-Wesley, 2002; Martin Kleppmann, *Designing Data-Intensive Applications*, ch. 1 on percentiles; Markus Winand, *SQL Performance Explained* | Identified | Bibliographic records only | Measurement validity, statistics for benchmarks, memory behaviour, coordinated omission, SPE as a method |

## Coverage map

Two independent curricula anchor the core: MIT 6.172 (SPE-S01) for code- and architecture-level optimisation and Gregg (SPE-S02) for system-level, method-driven analysis. Lazowska (SPE-S03), the SRE book (SPE-S04) and web.dev (SPE-S07) supply models, signals and front-end metrics.

| Topic | Reference | Destination |
| --- | --- | --- |
| Performance goals, SLIs, SLOs, percentiles | S04 ch. 6; S02 ch. 1–2 | `spe-performance-goals-slos` |
| Performance method and workflow | S02 ch. 2 Methodology; S01 early lectures | `spe-performance-workflow` |
| Operational laws, Little's law, bounds | S03 ch. 3, 5; S12 | `spe-little-law-operational-laws` |
| Measurement and timing, clocks, observer effect | S01 "Measurement and Timing"; S02 ch. 4 | `spe-timing-clocks-instrumentation` |
| Benchmarking validity, warm-up, noise | S02 ch. 12; S01 measurement lecture; S13 (identified) | `spe-benchmark-design-and-noise` |
| Latency distributions, percentiles, coordinated omission | S04; S13 Tene (identified) | `spe-latency-distributions-percentiles` |
| Comparing measurements statistically | S13 Georges et al., Lilja (identified) | `spe-comparing-measurements` |
| Profilers and flame graphs | S02 ch. 5, 13; flame-graph page; S09; S08 | `spe-profilers-flame-graphs` |
| CPU architecture effects, instruction-level cost | S01 assembly and architecture; S02 ch. 6 | `spe-cpu-performance-and-microarchitecture` |
| Memory hierarchy, caches, locality, allocation | S01 caching lectures, storage allocation; S02 ch. 7 | `spe-memory-hierarchy-locality` |
| Managed runtimes, garbage collection, JIT, dynamic languages | S01 "High Performance in Dynamic Languages"; S13 (identified) | `spe-managed-runtimes-gc-jit` |
| Work reduction, algorithmic and code-level optimisation | S01 "Bentley Rules for Optimizing Work", "Bit Hacks", compilers | `spe-language-level-optimization` |
| Core Web Vitals and front-end metrics | S07 | `spe-web-performance-core-web-vitals` |
| Browser rendering, main thread, network critical path | S07; S08 DevTools | `spe-browser-rendering-network-critical-path` |
| File systems, disks, I/O queues | S02 ch. 8–9 | `spe-io-storage-performance` |
| Network and serialization costs | S02 ch. 10 | `spe-network-and-serialization-costs` |
| Queueing, utilization and the latency knee | S03; S12; S02 ch. 2 | `spe-queueing-utilization-latency-knee` |
| Thread pools, backpressure, load shedding | S04 saturation; distributed systems | `spe-thread-pools-backpressure-load-shedding` |
| Multicore scaling, USL, synchronization | S01 multicore and synchronization lectures; S06 | `spe-concurrency-scaling-usl` |
| Database query performance | S10; S02 applications | `spe-database-query-performance` |
| Caching | S02; S13 Kleppmann (identified) | `spe-caching-and-data-access-patterns` |
| Tail latency and fan-out | S05; S04 | `spe-tail-latency-fan-out` |
| Load testing and workload models | S02 ch. 12; S13 (identified) | `spe-load-testing-and-workload-models` |
| Capacity planning | S02 ch. 2, 11; S03 ch. 12–14 | `spe-capacity-planning-headroom` |
| Continuous performance, CI budgets, observability | S11; S04 | `spe-performance-regressions-ci-observability` |
| Parallel algorithm analysis and Cilk-style work stealing | S01 multithreaded lectures | deferred to Concurrency, which owns it |
| Autotuning and domain-specific languages | S01 lecture | deferred as specialist |
| Kernel tracing in depth (ftrace, BPF programming) | S02 ch. 14–15 | deferred to Linux & OS (`os/os-tracing-perf-ebpf`). This course uses their outputs. |
| Mobile and embedded performance | not in the core syllabi | deferred |
| Hardware benchmarking as marketing; adversarial denial of service | n/a | excluded |

## Outline

Prerequisites point only backward. "Visual" names a static figure (F), a lab (L, see Labs) or none.

### Group 1. Measuring and modelling performance (Foundations)

Say what "fast" means, measure it without fooling yourself, and describe results with the right statistics.

**Unit 1. Framing performance**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `spe-performance-goals-slos` | What does fast mean? Turn a vague complaint into measurable goals. | none | Latency, throughput, utilization, saturation and errors; SLIs and SLOs; percentiles and why averages mislead; user-perceived versus resource metrics | F: goals tree |
| `spe-performance-workflow` | A performance workflow. Run a measure–model–change–verify loop with a budget. | `spe-performance-goals-slos` | Method versus random tuning; hypothesis and one change at a time; USE and golden signals as checklists; premature optimisation and "the 80% problem" | F: the loop |
| `spe-little-law-operational-laws` | Little's law and operational laws. Relate concurrency, throughput and latency and compute utilization. | `spe-performance-workflow` | L = λW under stationarity; utilization law U = X·S; bottleneck law; consistency checks on dashboards | L-01 |

**Unit 2. Trustworthy measurement**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `spe-timing-clocks-instrumentation` | Timing and instrumentation. Choose a clock and instrument code with known overhead. | `spe-performance-workflow` | Monotonic versus wall clock; clock resolution; timer overhead; sampling versus tracing; observer effect | F: instrumentation overhead |
| `spe-benchmark-design-and-noise` | Benchmark design. Control warm-up, noise sources and environment. | `spe-timing-clocks-instrumentation` | Steady state and warm-up (JIT, caches); frequency scaling and neighbours; dead-code elimination; repeat counts; environment capture; microbenchmarks versus workloads | L-03 |
| `spe-latency-distributions-percentiles` | Latency distributions. Read histograms and percentiles and avoid coordinated omission. | `spe-benchmark-design-and-noise` | Skewed and multimodal latency; percentile definitions differ; aggregating percentiles is invalid; histogram design; closed-loop versus open-loop load generators | L-02 |
| `spe-comparing-measurements` | Comparing two measurements. Decide whether a change helped with an interval and an effect size. | `spe-latency-distributions-percentiles` | Repeated runs; confidence interval of the mean (link `probability-statistics-data-analysis/confidence-intervals`); bootstrap and nonparametric alternatives; practical versus statistical significance; run-order effects | L-03 |

### Group 2. Where time and memory go (Applied)

Find hotspots with profilers and fix them at the CPU, memory, runtime, front-end and I/O levels.

**Unit 3. Profiling and the CPU**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `spe-profilers-flame-graphs` | Profilers and flame graphs. Collect a CPU profile and read a flame graph. | `spe-comparing-measurements` | Sampling versus instrumentation; stack aggregation; flame-graph axes (width is share, x-order is alphabetical, not time); off-CPU and differential views; permissions for perf (`perf_event_paranoid`) | L-04 |
| `spe-cpu-performance-and-microarchitecture` | CPU performance. Reason with instructions, cycles and stalls. | `spe-profilers-flame-graphs` | CPU time = instructions × cycles per instruction ÷ frequency; branch misprediction; pipeline stalls; hardware counters (`perf stat` idea); compiler optimisation effects | F: pipeline and stalls |
| `spe-memory-hierarchy-locality` | Memory hierarchy and locality. Predict miss behaviour from access patterns and data layout. | `spe-cpu-performance-and-microarchitecture` | Cache lines, spatial and temporal locality; array-of-structs versus struct-of-arrays; allocation cost and fragmentation; translation lookaside buffer and NUMA at concept level (link `conc-cpu-caches-false-sharing`) | L-05 |

**Unit 4. Runtimes and code**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `spe-managed-runtimes-gc-jit` | Managed runtimes. Explain garbage-collection and JIT effects on throughput and latency. | `spe-memory-hierarchy-locality` | Allocation rate; generational and concurrent collectors at concept level; pause versus throughput trade-off; JIT warm-up and deoptimisation; interpreter-based languages; profiling per runtime | F: heap and pause timeline |
| `spe-language-level-optimization` | Work reduction and code-level optimisation. Reduce work with better algorithms and data structures before micro-tuning. | `spe-managed-runtimes-gc-jit` | Big-O versus constants; avoid repeated work; batching, memoisation and precomputation; string and serialization hot spots; when low-level tricks are justified | F: before-and-after cost model |

**Unit 5. Web and front end**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `spe-web-performance-core-web-vitals` | Core Web Vitals. Interpret LCP, INP and CLS from lab and field data. | `spe-latency-distributions-percentiles` | Metric definitions; thresholds at the 75th percentile; field (real-user) versus lab data; INP replaced First Input Delay; CLS windows | L-06 |
| `spe-browser-rendering-network-critical-path` | Browser rendering and the critical path. Trace a page load and fix a slow main thread. | `spe-web-performance-core-web-vitals`, `spe-timing-clocks-instrumentation` | Critical rendering path; long main-thread tasks; script and image weight; caching and CDN effects; preload and priority hints; DevTools Performance panel | L-06 |

**Unit 6. I/O, storage and network**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `spe-io-storage-performance` | I/O and storage performance. Distinguish latency, throughput and IOPS and diagnose slow I/O. | `spe-little-law-operational-laws`, `spe-memory-hierarchy-locality` | Sequential versus random access; queue depth and Little's law; page cache and durable writes; write amplification; fsync cost (link `os-buffered-io-page-cache`) | F: I/O path |
| `spe-network-and-serialization-costs` | Network and serialization costs. Compute round-trip, handshake and payload costs and choose batching and compression. | `spe-io-storage-performance` | Round-trip time and bandwidth–delay product; connection reuse and handshakes; payload format and parse cost; batching; compression CPU versus bytes saved | L-01 variant |

### Group 3. Systems under load (Advanced)

Predict and control behaviour as load rises, and keep performance from regressing.

**Unit 7. Queues and contention**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `spe-queueing-utilization-latency-knee` | Queues and the latency knee. Predict how response time grows with utilization. | `spe-little-law-operational-laws`, `spe-comparing-measurements` | Waiting time and service time; M/M/1 R = S/(1 − U); variability (Kingman approximation); multi-server benefit; why headroom matters | L-07 |
| `spe-thread-pools-backpressure-load-shedding` | Pools, backpressure and load shedding. Size a pool and bound a queue. | `spe-queueing-utilization-latency-knee` | Pool size from Little's law; unbounded queues hide overload; timeouts and retries amplify load; load shedding and admission control (link `distributed-systems/backpressure-and-capacity`) | L-07 |
| `spe-concurrency-scaling-usl` | Scaling and the Universal Scalability Law. Fit contention and coherency and predict the scaling peak. | `spe-thread-pools-backpressure-load-shedding`, `spe-comparing-measurements` | Amdahl's limit; α (contention) and β (coherency); retrograde scaling; fit from measured throughput; limits of the model | L-08 |

**Unit 8. Data access and tail latency**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `spe-database-query-performance` | Database query performance from the application. Diagnose slow queries, N+1 patterns and pool saturation. | `spe-queueing-utilization-latency-knee` | Reading a plan (scan types, join nodes); estimated versus actual rows; N+1 and chatty access; connection pools as queues; indexes and selectivity (link `db-query-planning-explain`) | F: plan nodes |
| `spe-caching-and-data-access-patterns` | Caching and access patterns. Compute effective latency from a hit rate and manage invalidation and stampede. | `spe-database-query-performance`, `spe-memory-hierarchy-locality` | Effective access time = h·t_hit + (1 − h)·t_miss; cache sizing and working set; TTL and invalidation; stampede and request coalescing | L-05 |
| `spe-tail-latency-fan-out` | Tail latency and fan-out. Predict how many requests see a slow component and mitigate it. | `spe-latency-distributions-percentiles`, `spe-queueing-utilization-latency-knee` | Probability of at least one slow call in n calls; hedged and tied requests; timeouts and budgets; stragglers | L-09 |

**Unit 9. Capacity and continuous performance**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `spe-load-testing-and-workload-models` | Load testing and workload models. Build an open-loop workload and read the result honestly. | `spe-tail-latency-fan-out`, `spe-benchmark-design-and-noise` | Open versus closed models; arrival process, think time and mix; steady-state windows; avoiding coordinated omission; production similarity | L-02 |
| `spe-capacity-planning-headroom` | Capacity planning and headroom. Size a service for peak load with a utilization target and redundancy. | `spe-load-testing-and-workload-models` | Demand forecast; per-request resource cost; utilization targets; N+1 redundancy; cost versus latency | L-10 |
| `spe-performance-regressions-ci-observability` | Continuous performance. Detect regressions with budgets in CI and diagnose with telemetry. | `spe-capacity-planning-headroom`, `spe-comparing-measurements` | Performance budgets; benchmark noise in CI and thresholds; change-point idea; metrics, traces and logs (link OpenTelemetry signals); post-incident review | F: pipeline with gates |

Course `capstone`, id `spe-observation-service-capstone`: find and fix a performance problem in a provided synthetic service and defend the result. Task and criteria are in Assessment.

Lesson count: 25. Groups: 3. Units: 9. Unit assessments: 9. Capstone: 1.

### Notation

`λ` arrival or throughput rate (requests/s, `X` for measured system throughput); `W` or `R` time in system or response time (s); `S` mean service time (s); `U` utilization (0–1); `L` mean number in system; `N` concurrency or number of workers; `α`, `β` USL contention and coherency coefficients; `h` hit rate; `t_hit`, `t_miss` access times; `p50`, `p99` percentiles; `s` serial fraction in Amdahl's law; `n` sample size. Time in seconds with ms, µs and ns written out. Decimal prefixes for rates and binary prefixes for memory.

## Labs

All labs are deterministic pure JavaScript models. Randomised labs use a visible seed. Every lab states that it is a model, not a measurement of a real system.

| ID | Title | Relationship shown | Controls | Used by | Assumptions and limits |
| --- | --- | --- | --- | --- | --- |
| L-01 | Operational laws | Little's law, utilization law and bottleneck throughput from observed counts | Arrival rate, service time, workers, resources visited | `spe-little-law-operational-laws`, `spe-network-and-serialization-costs` | Stationary averages. Does not model bursts. |
| L-02 | Latency distribution and load model | Mean, percentiles and histogram for a mixture; closed-loop versus open-loop load and the coordinated-omission gap | Fast and slow populations, stall length, load model, percentile method | `spe-latency-distributions-percentiles`, `spe-load-testing-and-workload-models` | Synthetic data from a fixed mixture, seeded. |
| L-03 | Benchmark noise and intervals | Run-to-run variability, confidence intervals, effect size and false positives | Runs, noise level, true effect, interval method, seed | `spe-benchmark-design-and-noise`, `spe-comparing-measurements` | Simulated normal and skewed noise. Autocorrelation optional. |
| L-04 | Flame-graph builder | Aggregated stack samples as a flame graph; sampling error versus sample count | Sample count, hot function share, seed | `spe-profilers-flame-graphs` | Synthetic stacks. No real profiler overhead. |
| L-05 | Cache and locality | Miss rate for strides and layouts; effective access time versus hit rate | Stride, line size, array size, hit rate, miss penalty | `spe-memory-hierarchy-locality`, `spe-caching-and-data-access-patterns` | Single-level direct-mapped or set-associative simulation; no prefetcher or TLB. |
| L-06 | Page-load timeline | LCP, INP and CLS contributions from blocking resources, long tasks and layout shifts | Resource sizes, bandwidth, round-trip time, long-task length, shift size | `spe-web-performance-core-web-vitals`, `spe-browser-rendering-network-critical-path` | Simplified waterfall. Not a browser. Threshold bands shown from the inspected web.dev values. |
| L-07 | Queue and pool | Response time versus utilization; effect of variability, servers, pool size, queue bound and retries | Arrival rate, service mean and variability, servers, queue limit, retry rule, seed | `spe-queueing-utilization-latency-knee`, `spe-thread-pools-backpressure-load-shedding` | Analytic curves with a discrete-event check. Single stage. |
| L-08 | Scalability fit | Amdahl and USL curves; fit α and β from points; peak concurrency | Serial fraction, α, β, measured points | `spe-concurrency-scaling-usl` | Model fit, not a mechanism. Extrapolation warning displayed. |
| L-09 | Tail fan-out | Probability that a request sees a slow call as fan-out grows; hedging effect | Fan-out, per-call slow probability, hedge delay | `spe-tail-latency-fan-out` | Independent calls. Correlated slowness not modelled and flagged. |
| L-10 | Capacity planner | Servers needed for a peak demand, utilization target and redundancy; cost | Peak rate, CPU per request, utilization target, redundancy | `spe-capacity-planning-headroom` | Linear resource model, homogeneous servers. |

Static figures (F) are planned for the lessons marked F in the outline. Lessons without F or L are discussion-based.

## Independently solvable cases and edge checks

All numbers were recomputed by the research agent with a script on 2026-12-04.

| Case | Setup | Result | Edge exercised |
| --- | --- | --- | --- |
| Little's law | 200 requests/s, mean time in system 50 ms | L = 10 requests in the system | Applies to any stable boundary, including a thread pool. |
| Utilization law | 80 requests/s, 10 ms CPU each | U = 0.80 | Utilization above 1 means the numbers are inconsistent. |
| Latency knee | Mean service time 10 ms, M/M/1 | R = 20, 50, 100, 200 ms at U = 0.5, 0.8, 0.9, 0.95 | Doubling load from 0.45 to 0.9 multiplies latency about 5.5 times. |
| Multi-server | 4 servers, offered load 3 Erlang, M/M/4 | Probability of waiting 0.509. Mean wait in queue 0.509 service times | Pooled servers wait less than separate queues at equal utilization. |
| Variability | Kingman approximation, U = 0.8, arrival variability 1, service variability 4, mean service 10 ms | Mean queueing delay ≈ 100 ms | An approximation for general queues, not exact. |
| Amdahl | Serial fraction 0.05 | Speedup 5.93 at 8 workers, 15.4 at 64, limit 20 | Adding workers beyond the knee returns little. |
| USL | α = 0.05, β = 0.001 | Relative capacity 5.69 at 8, 8.04 at 16, 9.03 at 32, 7.82 at 64. Peak near N = 31 (capacity about 9.04) | Capacity falls past the peak (retrograde scaling). |
| Percentiles | 990 requests at 20 ms and 10 at 2,000 ms | Mean 39.8 ms. p99.9 = 2,000 ms. p99 is 20 ms by nearest rank and 39.8 ms by linear interpolation | The p99 sits on the boundary between populations. State the percentile method. The mean hides the 1% slow tail. |
| Fan-out | 100 parallel calls, each slow 1% of the time | 63.4% of requests see at least one slow call | A rare per-call event becomes common at the request level. |
| Sequential calls | 5 sequential calls, each slow 1% | 4.9% of requests are slow | Fan-out versus depth. |
| Confidence interval | 10 runs, mean 100 ms, standard deviation 5 ms, t(9, 97.5%) = 2.262 | Half-width 3.58 ms (96.4 to 103.6) | Interval for the mean, not for individual runs. |
| Capacity | Peak 1,200 requests/s, 80 ms CPU per request, 60% utilization target | 160 cores | Add redundancy for failure. |
| Cache | 64 B lines, 8 B elements, sequential, cold cache | 1 miss per 8 elements, 12.5% | Stride 8 elements misses on every access. |
| Copy time | 1 GB read plus 1 GB written at 10 GB/s | 0.2 s | Memory bandwidth, not CPU, can set the time. |
| Web Vitals bands | LCP ≤ 2.5 s good, > 4.0 s poor. INP ≤ 200 ms good, > 500 ms poor. CLS ≤ 0.1 good, > 0.25 poor. 75th percentile | Per web.dev | The bands are fixed at the 75th percentile of page loads. |

Additional edge checks: a benchmark that the compiler removes because its result is unused; a warm-up that never ends because of JIT recompilation; averaging percentiles across servers (invalid); a load generator that waits for each response before sending the next and hides a stall (coordinated omission); a queue with no bound that converts overload into unbounded latency; retries at 3 attempts tripling load during an outage; a flame graph read as a timeline; a profile taken in a debug build.

## Assessment and capstone strategy

- **Lesson checks.** Two scored items per lesson (about 50). Each assesses one skill: apply an operational law, compute a percentile or fan-out probability, read a plan, choose an instrument, or spot a measurement flaw. Distractors reveal common mistakes such as averaging percentiles or reading flame-graph width as time.
- **Unit assessments.** Nine cumulative assessments with an applied task and five to eight items using fresh numbers.
- **Capstone.** *Observation service performance review.* The learner receives synthetic artefacts: a request log or timing data, an application profile (collapsed stacks), a query plan, and a load test summary for a Cascade Basin ingest service whose p99 has doubled after a release. Required evidence: (1) a goal expressed as SLIs and SLOs; (2) a validity review of the supplied benchmark; (3) a hotspot identification from the profile with a stated confidence; (4) a plan-based diagnosis of one database issue; (5) a queueing or USL estimate of where the service saturates; (6) a capacity recommendation with headroom; (7) a regression-guard proposal for CI. Criteria: each claim traceable to an artefact, an explicit uncertainty statement, one independently recomputed number, a verified change-and-measure plan, and a list of what the evidence does not show.
- **Honesty about measurement.** Scored items measure reasoning on supplied data. They do not substitute for measurement on real systems.

## Misconceptions register

- Average latency describes user experience (the tail dominates perception and fan-out).
- The 99th percentile of a service equals the average of the 99th percentiles of its servers (aggregating percentiles is invalid).
- A faster function means a faster program (Amdahl; the hotspot may not be on the critical path).
- Profilers show where time passes (sampling profilers show where the program was when sampled; flame-graph x-order is not time).
- CPU at 100% means the CPU is the bottleneck, and CPU at 50% means all is well (saturation can occur elsewhere, and queueing delay rises long before 100%).
- More threads means more throughput (contention and coherency can reduce it).
- Caches always help (a low hit rate or invalidation storm hurts).
- Microbenchmarks predict application performance (layout, JIT and cache effects differ).
- The first run is representative (warm-up and caches).
- Retries only improve reliability (they multiply load during overload).
- Load testing with a closed-loop client measures the same thing as production (coordinated omission).
- Indexes always speed up queries (selectivity, write cost, plan choice).
- Core Web Vitals are lab numbers (the thresholds apply to field data at the 75th percentile).
- Optimising early is wasteful, or it is mandatory (it depends on evidence and goals).

## Technical and version verification register

| ID | Claim or number to verify | Status | Evidence so far | Action before authoring |
| --- | --- | --- | --- | --- |
| VER-B7-SPE-01 | Core Web Vitals thresholds: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1, all at the 75th percentile; poor boundaries 4.0 s, 500 ms and 0.25; INP stable since 2024 and replaced FID | Confirmed | SPE-S07 pages read verbatim, plus a search result | Re-read the web.dev pages at authoring in case thresholds or metrics change. |
| VER-B7-SPE-02 | CLS is the largest session window, not a sum; windows have under 1 s between shifts and a 5 s maximum | Confirmed | CLS page summary read | Quote from the CLS page at authoring. |
| VER-B7-SPE-03 | INP counts clicks, taps and key presses only | Confirmed | INP page | As above. |
| VER-B7-SPE-04 | Little's law L = λW holds for stationary, ergodic systems | Partly confirmed | Secondary source only (Wikipedia, last edited 2026-11-26) | Read Little (1961) or Little and Graves (2008) and cite them. |
| VER-B7-SPE-05 | USL formula C(N) = N / (1 + α(N − 1) + βN(N − 1)); N_max = √((1 − α)/β) | Confirmed | SPE-S06 verbatim | Cite equation numbers. |
| VER-B7-SPE-06 | Utilization guidance (for example "beyond about 70% can begin to be a problem") is a heuristic | Confirmed as a stated heuristic | USE page | Teach as a rule of thumb, with the queueing curve as the justification. |
| VER-B7-SPE-07 | Four golden signals: latency, traffic, errors, saturation | Confirmed | SPE-S04 | Cite chapter 6. |
| VER-B7-SPE-08 | `perf_event_paranoid` levels (−1 no restriction; 0, 1, 2 progressively restrict) | Confirmed | SPE-S09 | State that distributions set their own defaults and that settings vary. |
| VER-B7-SPE-09 | PostgreSQL EXPLAIN output and options (ANALYZE, VERBOSE, BUFFERS; whether ANALYZE enables BUFFERS by default in the current release) | Partly confirmed | The page header read "PostgreSQL 19.0 Documentation"; the BUFFERS default came from a summarised part | Verify the version and option defaults on the current docs page. Use version-neutral wording otherwise. |
| VER-B7-SPE-10 | Chrome DevTools Performance panel details ("based on Chrome 129" on the fetched page) | Stale | SPE-S08 | Re-check against the current DevTools documentation. Avoid UI-specific steps. |
| VER-B7-SPE-11 | Coordinated omission, percentile definitions and statistical rigor in benchmarking | Identified | Not opened | Inspect Tene's talk or write-up, and Georges et al. before authoring L-02 and L-03. |
| VER-B7-SPE-12 | OpenTelemetry signal status (traces, metrics, logs stable; profiles in development) | Partly confirmed | Signals page lists "supported" versus "in development" without version dates | Check the per-signal stability table in the specification. |
| VER-B7-SPE-13 | The Tail at Scale technique names (hedged and tied requests) | Identified | Abstract only | Read the article. |
| VER-B7-SPE-14 | Kingman approximation formula and application range | Author knowledge | Arithmetic checked | Cite Kingman (1961) or a queueing text. State it as an approximation for G/G/1 at high utilization. |

## Future candidates

Mobile and embedded application performance; GPU application tuning for general workloads; JVM, .NET and Go runtime-specific tuning courses; kernel-level tracing with eBPF programming; performance in serverless and cloud cost optimisation; database tuning for specific engines; energy efficiency of software; performance in game engines (see Game Engineering backlog).

## Excluded topics

Techniques whose main use is denial of service or resource exhaustion against third parties, and performance claims intended to mislead (benchmark gaming). Defensive load generation against systems the learner owns is in scope.

## Review record

| Review | Reviewer | Date | Scope | Disposition |
| --- | --- | --- | --- | --- |
| Research and plan authoring | AI research agent (Claude Sonnet 5.5) | 2026-12-04 | Source inspection, coverage map, outline, labs, case recomputation | Complete. Findings recorded in the verification register. |
| Technical review | Pending, author-independent | n/a | Whole plan | Pending |
| Instructional review | Pending, author-independent | n/a | Whole plan | Pending |
| Human SME approval | Pending | n/a | Whole course | Pending |
