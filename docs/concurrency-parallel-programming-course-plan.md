# Concurrency & Parallel Programming

Course ID `concurrency-parallel-programming`. Applied entry with an execution refresher, then shared-state reasoning, asynchronous architecture and hardware/evidence. The audience is software developers and STEM professionals who can read functions and simple collections in one mainstream language and use elementary algebra. Processes and threads are introduced before use. The course uses SI units and international English. OpenSky is a fictional civil atmospheric monitoring workspace with synthetic station observations, timestamps and freshness rules. Numerical examples use atmospheric grids, station calibration and simulation steps that have no dependencies on a live system.

The course overview provides optional preparation links for state invariants, distributed event ordering, floating-point rounding and discrete events. Local memory-model happens-before, lock behaviour and speedup are taught here. Database transactions, network protocols and replicated-system agreement belong to their respective courses.

## Reviewable outcomes

1. Classify overlapping, simultaneous and asynchronous work from a schedule.
2. Assign ownership and ordering rules that protect shared data and identify progress failures from a trace.
3. Bound a message pipeline, specify overflow and shutdown outcomes, and maintain dashboard freshness.
4. Compare parallel architectures and substantiate correctness and performance claims with measured or reproducible evidence.

## Scope cross-check

The core is the intersection of local coordination and practical parallel performance. Wisconsin's [Operating Systems: Three Easy Pieces, version 1.10](https://pages.cs.wisc.edu/~remzi/OSTEP/) supplies the process and concurrency baseline. MIT [6.172, Fall 2018 calendar, lectures 1–22](https://ocw.mit.edu/courses/6-172-performance-engineering-of-software-systems-fall-2018/pages/calendar/) supplies an independent curriculum baseline for performance, scheduling, hardware and tooling. These content selections cover the portions that bear on the course objectives.

| Curriculum topics | Destination or disposition |
| --- | --- |
| OSTEP §§4–10, process abstraction, execution and scheduling | `conc-concurrency-vs-parallelism`, `conc-threads-virtual-coroutines`. Scheduling policies and kernel implementation details are OS-course depth. |
| OSTEP §§26–29, concurrency, thread API, locks and locked data structures | `conc-mutual-exclusion-primitives`, `conc-races-deadlocks-liveness`, `conc-lock-free-atomics-aba`. Use Java and C++ examples in place of a full POSIX API survey. |
| OSTEP §§30–32, conditions, semaphores and common concurrency bugs | `conc-condition-variables-monitors`, `conc-mutual-exclusion-primitives`, `conc-races-deadlocks-liveness`. |
| OSTEP §33, event-based concurrency | `conc-async-event-loops`, `conc-structured-concurrency`. The host and runtime examples use HTML and Python scheduling. |
| OSTEP address translation, virtual memory, persistence, distributed systems and security chapters | Outside local execution and coordination scope. |
| MIT 6.172 L1–L5, L9, L14–L15, profiling, vectorisation, architecture and caches | `conc-work-stealing-thread-pools`, `conc-cpu-caches-false-sharing`, `conc-simd-vectorization`. Matrix tiling and cache-oblivious algorithm design are deferred. Bit tricks and assembly programming are outside scope. |
| MIT 6.172 L6–L8, L13, L20, L22, multicore races, multithreaded analysis, runtime and graph parallelisation | `conc-races-deadlocks-liveness`, `conc-parallel-decomposition-patterns`, `conc-work-stealing-thread-pools`. Specific graph optimisations and speculative parallelism are deferred. |
| MIT 6.172 L10, L16–L17 and R7/R9, measurement, nondeterminism, lock-free synchronisation, dynamic analysis | `conc-work-stealing-thread-pools`, `conc-lock-free-atomics-aba`, `conc-testing-sanitizers-determinism`. |
| MIT 6.172 L11–L12, L18–L19, storage allocators, DSLs, autotuning and Leiserchess | Outside this course's scope. |

## Coverage map

Handoff identifiers match the Batch 5 research preflight. Supporting sources below include the public counterparts used for technical verification. The three commercial books remain provenance and further reading. Their full text was unavailable for direct verification.

| Handoff ID | Authority and applicable scope | Implemented destinations and verification source |
| --- | --- | --- |
| CONC-01 | Herlihy, Shavit, Luchangco and Spear, [The Art of Multiprocessor Programming](https://www.elsevier.com/books/the-art-of-multiprocessor-programming/herlihy/978-0-12-415950-1), 2nd ed., coordination, shared objects and queues | `conc-concurrency-vs-parallelism`, `conc-mutual-exclusion-primitives`, `conc-races-deadlocks-liveness`, `conc-condition-variables-monitors`, `conc-message-passing-backpressure`, `conc-lock-free-atomics-aba`. Verified against OSTEP, language contracts, and identified public runtime sources. |
| CONC-02 | Goetz et al., [Java Concurrency in Practice](https://jcip.net/), 2006, thread safety, publication, liveness and executors | `conc-threads-virtual-coroutines`, `conc-mutual-exclusion-primitives`, `conc-races-deadlocks-liveness`, `conc-work-stealing-thread-pools`, `conc-testing-sanitizers-determinism`. Public evidence from Java SE, OSTEP and concurrency testing research. |
| CONC-03 | Williams, [C++ Concurrency in Action](https://www.manning.com/books/c-plus-plus-concurrency-in-action-second-edition), 2nd ed., threads, atomics and lock-free algorithms | `conc-mutual-exclusion-primitives`, `conc-condition-variables-monitors`, `conc-cpu-caches-false-sharing`, `conc-memory-models-happens-before`, `conc-lock-free-atomics-aba`, `conc-testing-sanitizers-determinism`. C++ working-draft clauses and LLVM tooling documentation provide the claim-level checks. |
| CONC-04 | OpenJDK, [JEP 543, Structured Concurrency](https://openjdk.org/jeps/543), handoff proposal | `conc-structured-concurrency`, `conc-threads-virtual-coroutines`. Compare the Java SE 25 scope concept and CPython TaskGroup. See VER-01 for the exact published Java API evidence. |
| CONC-05 | Gross, PEP 703, making the GIL optional, specification and backwards compatibility | `conc-python-gil-free-threading`. Distinguish supported builds from active runtime state and extension compatibility. |
| CONC-06 | Python Software Foundation, free-threading how-to | `conc-python-gil-free-threading`. For `conc-async-event-loops` and `conc-threads-virtual-coroutines`, use the Python asyncio documentation and HTML Standard separately. The free-threading how-to addresses a different execution mechanism. |
| CONC-07 | Handoff C++26 and trip report, SIMD and senders/receivers | `conc-simd-vectorization`, `conc-gpu-simt-architecture`. Use the LLVM and NVIDIA primary manuals for engineering mechanisms. Stable C++20 scalar source is the reproducible baseline. See VER-03. |
| CONC-08 | McKenney, Is Parallel Programming Hard?, v2026.06.21a index, hardware, coherence, memory ordering and deferred processing | `conc-cpu-caches-false-sharing`, `conc-memory-models-happens-before`, `conc-lock-free-atomics-aba`, `conc-simd-vectorization`. Adjacent topics `conc-scaling-laws-amdahl-gustafson` and `conc-parallel-decomposition-patterns` use original Amdahl, Gustafson, Little and Blumofe/Leiserson papers. |
| CONC-09 | JLS SE 25, Chapter 17, monitors and Java memory model | `conc-mutual-exclusion-primitives`, `conc-races-deadlocks-liveness`, `conc-condition-variables-monitors`, `conc-memory-models-happens-before`. |
| CONC-10 | ECMA-262, memory model and Promise objects | `conc-async-event-loops`, `conc-memory-models-happens-before`, `conc-structured-concurrency`. HTML supplies browser tasks, worker messaging and microtask checkpoints. DOM supplies the abort protocol. |

## Outline

The 18 lessons total 423 minutes. Add 45 minutes for six unit reviews with revisiting and 90 minutes for a first capstone prototype and evidence pass. The overview's 558 minutes (9 h 18 min) is an editorial estimate. The optional larger benchmark and extended reading can take longer.

- **Execution and coordination.** Trace scheduling decisions and protect shared program state. Units: Execution and scaling and Shared state and synchronisation.
- **Concurrent architectures.** Bound a telemetry pipeline and decide where independent work should execute. Units: Bounded asynchronous architectures and Runtime and parallel decomposition.
- **Hardware and evidence.** Reason about cache lines, language guarantees and accelerator costs, then build a reproducible case for the result. Units: Memory, visibility and progress and Acceleration and evidence.

| Lesson | Outcome | Earlier lessons | Media | Minutes |
| --- | --- | --- | --- | ---: |
| `conc-concurrency-vs-parallelism` | Classify execution and trace CPU dispatch and waiting. | Entry background | F conc-concurrency-vs-parallelism, process-and-threads, overlap-or-together, block-or-overlap; L execution-timeline | 18 |
| `conc-scaling-laws-amdahl-gustafson` | Compute speedup for fixed and scaled work and mean occupancy. | `conc-concurrency-vs-parallelism` | F conc-scaling-laws-amdahl-gustafson, fixed-ceiling, larger-batch, work-in-flight; L scaling | 24 |
| `conc-threads-virtual-coroutines` | Identify who schedules work and what resources remain occupied. | `conc-concurrency-vs-parallelism` | F conc-threads-virtual-coroutines, loop-turns, two-budgets | 19 |
| `conc-mutual-exclusion-primitives` | Preserve a two-field invariant and assign permits. | `conc-threads-virtual-coroutines` | F conc-mutual-exclusion-primitives, four-permits, publish-snapshot; L pair | 23 |
| `conc-races-deadlocks-liveness` | Trace lost updates and distinguish wait cycles from other progress failures. | `conc-mutual-exclusion-primitives` | F conc-races-deadlocks-liveness, lost-update, lost-progress; L interleavings | 25 |
| `conc-condition-variables-monitors` | Recheck a wait predicate and define close-and-drain. | `conc-races-deadlocks-liveness` | F conc-condition-variables-monitors, monitor-room, close-and-drain; L monitor | 22 |
| `conc-message-passing-backpressure` | Assign ownership and overflow handling to a bounded stage. | `conc-condition-variables-monitors`, `conc-scaling-laws-amdahl-gustafson` | F conc-message-passing-backpressure, one-owner, burst-budget, freshest-or-every; L queue | 24 |
| `conc-async-event-loops` | Trace browser task and microtask execution and diagnose CPU blocking. | `conc-threads-virtual-coroutines` | F conc-async-event-loops, result-handle, click-waits; L event-loop | 25 |
| `conc-structured-concurrency` | Define cancellation and join behaviour for child work. | `conc-async-event-loops`, `conc-races-deadlocks-liveness` | F conc-structured-concurrency, ask-then-end, late-answer; L scope | 26 |
| `conc-python-gil-free-threading` | Select a Python execution model and compare matched baselines. | `conc-threads-virtual-coroutines`, `conc-mutual-exclusion-primitives` | F conc-python-gil-free-threading, cost-of-sending, matched-runs; L runtime | 20 |
| `conc-parallel-decomposition-patterns` | Bound elapsed time with a dependency graph and safe reduction. | `conc-scaling-laws-amdahl-gustafson`, `conc-message-passing-backpressure` | F conc-parallel-decomposition-patterns, pipeline-overlap, tile-edges, weighted-mean; L span | 24 |
| `conc-work-stealing-thread-pools` | Repair unavailable worker dependencies and set up a benchmark. | `conc-parallel-decomposition-patterns`, `conc-python-gil-free-threading` | F conc-work-stealing-thread-pools, pool-and-queue, steal-far-end, core-time; L pool | 26 |
| `conc-cpu-caches-false-sharing` | Predict two-counter line invalidations. | `conc-work-stealing-thread-pools`, `conc-mutual-exclusion-primitives` | F conc-cpu-caches-false-sharing, line-together, separate-lines; L cache-layout | 23 |
| `conc-memory-models-happens-before` | Prove a one-shot payload publication is ordered. | `conc-cpu-caches-false-sharing`, `conc-races-deadlocks-liveness` | F conc-memory-models-happens-before, flag-without-order, both-read-zero; L publish | 28 |
| `conc-lock-free-atomics-aba` | Trace CAS and distinguish progress from reclamation. | `conc-memory-models-happens-before` | F conc-lock-free-atomics-aba, check-then-swap, two-attempts, who-finishes; L peak | 24 |
| `conc-simd-vectorization` | Map independent numerical operations to SIMD lanes and validate tails. | `conc-parallel-decomposition-patterns`, `conc-cpu-caches-false-sharing` | F conc-simd-vectorization, four-lanes, tail-of-two, sum-order; L lanes | 22 |
| `conc-gpu-simt-architecture` | Account for branch divergence, coalescing and transfers. | `conc-simd-vectorization` | F conc-gpu-simt-architecture, neighbour-columns, old-and-new-grid, whole-trip; L offload | 22 |
| `conc-testing-sanitizers-determinism` | Capture a replay and qualify dynamic detection evidence. | `conc-memory-models-happens-before`, `conc-structured-concurrency`, `conc-work-stealing-thread-pools` | F conc-testing-sanitizers-determinism, every-offer, quiet-run; L interleavings | 28 |

## Labs and handoff dispositions

| Lab | What it runs, and where it opens |
| --- | --- |
| `execution-timeline` | One or two cores, 1 to 5 ms of work in thread B. Opens on one core after 5 ms. One millisecond at a time, with no dispatch cost. |
| `scaling` | Three questions: same batch, larger batch, work in flight. Opens on the same batch, 16 cores, 90% divisible and no extra cost. The overhead is α(N−1), so one core keeps a speedup of 1. Little's Law gives a mean for a steady boundary. |
| `pair` | Four writer and reader steps with no lock, a lock for each field, or one lock for both. Opens after the order R, W, W, R without a lock, which shows a mean that no set of samples has. |
| `interleavings` | Finite steps, free choice of the next thread and undo. Opens after A and B have each taken one lock. The tests explore every enabled schedule for both lock orders. The testing lesson opens on the counter after both threads have read 0. |
| `monitor` | One producer and two consumers. A consumer that wakes either looks again or takes at once. Opens after step 6, before C1 takes the only packet. |
| `queue` | One-second ticks with service first and no hidden retries. Opens with 8 places, 6 offers and 4 writes each second, after 4 s. The capstone uses the same numbers. |
| `event-loop` | One scripted task source and no paint. Promise reactions finish before the timer. The long parse keeps the thread. |
| `scope` | North fails and South works. Three policies: stop and wait, stop without waiting, do nothing. Opens at a failure after 300 ms and a clean-up of 200 ms. |
| `runtime` | Four equal tasks in threads with the lock, threads without it, or processes. Opens on two threads with the lock and 20 ms of calculation. Turns of 5 ms, and no other overhead except the sending cost for processes. |
| `span` | A greedy schedule of a small task graph on 1 to 4 cores, beside the two lower bounds. Opens on two tiles and one core. |
| `pool` | Parents that wait for a child on their own worker, or free it. Opens on two workers and two parents, which gets stuck. |
| `cache-layout` | Two cores write in turn. The line is Modified or Invalid. It starts cold, so N writes to a shared line take a copy away N−1 times. An event count, not a speed. |
| `publish` | The happens-before links of one publication, with release and acquire or relaxed order, and a reader that looks early. |
| `peak` | Compare-and-swap or a plain store on one shared maximum, in any order of steps. Opens after A has read 20 and B has stored 25. |
| `lanes` | 1 to 32 readings in 1, 2, 4 or 8 lanes, with separate arrays or an array of records. Counts instructions and loads. |
| `offload` | CPU 5 ms a round. GPU 0.8 ms a round plus 3 ms to send and 2 ms to return, once or in every round. Opens on one round. |

The handoff narrative counts seven units but enumerates six. The manifest follows the six named units and all 18 handoff lesson IDs. It includes 36 formative questions, 18 unit review questions, eight cumulative capstone questions and a project rubric. The project and cumulative questions use the existing untimed assessment route. A separate timed exam is deferred. The four original lab ideas are retained as pure models, with visible bounds on what their results establish.

The Java sample uses stable JDK 21 APIs. Python owns the runnable structured-cancellation example, with a direct Java lifecycle comparison. Assembly SIMD intrinsics, full lock-free queues, formal model checking, RCU and hazard pointer implementations, CUDA kernel execution, and C++26 library availability matrices are deferred beyond the core. ABA and reclamation responsibilities are taught conceptually. JavaScript runs as JavaScript with a TypeScript signature comparison for the request owner. Course-local examples use no external station, network or sensor dependency.

## Verification register

- **VER-01, Java scopes and virtual threads.** Compared the [Java SE 25 Joiner API](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/StructuredTaskScope.Joiner.html) with the [Java SE 26 Joiner API](https://docs.oracle.com/en/java/javase/26/docs/api/java.base/java/util/concurrent/StructuredTaskScope.Joiner.html). Under the respective previews, `allSuccessfulOrThrow` yields a stream of subtasks in 25 and a list of results in 26. The Java SE 26 core guide still shows the older stream signature, so the versioned API contract is used for the comparison. Preview code requires a matching preview-enabled compiler and runtime. JDK 28 proposal status is outside the runnable target. Java SE 25's virtual-thread guide documents native and foreign-function pinning. The JDK 21 demo holds no monitor across blocking I/O.
- **VER-02, CPython.** The [3.14 release notes](https://docs.python.org/3.14/whatsnew/3.14.html#free-threaded-python) and how-to distinguish optional supported free-threaded builds from runtime GIL state. Check build configuration and query the process after loading extensions. The runnable examples validate standard TaskGroup and ProcessPoolExecutor. They do not benchmark a free-threaded build or C-extension/GIL compatibility.
- **VER-03, C++.** The [WG21 committee index](https://www.open-std.org/jtc1/sc22/wg21/) and the current draft identify evolving standard material. The examples target C++20, with compiler and library availability checked locally. The curriculum does not depend on C++26 senders/receivers, SIMD APIs or reclamation features.
- **Technical and instructional review.** Author pass on 2026-12-03 checked model calculations, sequencing, knowledge checks, demo output and the capstone accounting. Author-independent technical and instructional review is owned by integration and remains pending. Human subject-matter approval also remains pending.
- **Integration.** The parent workstream owns registry, preparation links and integrated browser evidence. It should check direct lesson and assessment routes, lab keyboard/reset behaviour, figures and math at narrow and desktop widths in both themes, and persistent learner records.

## Reproduction evidence

Use `node --test test/concurrency-parallel-programming.test.js` for isolated manifest, route, KaTeX, lab and JavaScript checks. The lock test explores every enabled finite schedule. The queue test checks conservation and the capstone's exact default counts. All 11 focused tests and all 227 repository Node tests passed. The ordinary production build passed. The course was also built as a temporary Vite entry to compile its lazy figure, source and lab chunks before registry integration.

For the language checks, copy each complete code block into the file appropriate to its runtime. These are single-run output checks, apart from the Node model coverage. They do not stand in for runtime conformance or performance measurement.

| Runtime used | Reproduction | Observed evidence |
| --- | --- | --- |
| Node 26.14.0 | Run either JavaScript example as an ES module. The focused test feeds it through `node --input-type=module`. | Packet start/end, promise reaction, then timer task. Only the most recent station data is published. |
| OpenJDK 21.0.13.1 | Use `java StationDemo.java` for the snapshot and `java BufferDemo.java` for the bounded monitor. | Snapshot count 2 and sum 580 K. Monitor output 41 and 42 in order, then clean exit. |
| CPython 3.15.2, GIL enabled | Save the TaskGroup and process-pool examples as separate files and run with `python3 <file>`. | Failed station and cancelled sibling both clean up before batch failure. Process-pool reduction returns 30. |
| Apple Clang 21.0.0 and its libc++ | Compile each C++ snippet with `clang++ -std=c++20 -O3 -pthread -Rpass=loop-vectorize <file> -o <program>` and run the executable. | Publication prints 2 and 290. CAS prints 30. Calibration prints 270, 280, 290, 300 K, and the compiler reports vector width 4 for the loop. |

## Independent review

An author-independent Codex Sol session reviewed the technical and instructional content on 3 December 2026. It recalculated scheduling, speedup, queue and memory examples and reran the Java, Python and C++ examples. The lab fixture admitted 36 observations and completed 28 before draining eight. Integration fixed reentrant abort ownership and verified that a request started by an abort listener publishes the latest result. The queue ledger now makes successful, failed and cancelled admissions distinct. The control-flow diagrams show predicate rechecks, closure, cancellation and cleanup. The virtual-thread comparison distinguishes JDK 21 scheduling from the JDK 24 monitor change. The async review uses one pipeline scenario and the memory lesson contrasts transfer and shared-worker atomics. In Chromium under cross-origin isolation, a dedicated worker received the eight-byte packet while the sender’s buffer became detached, and the shared integer reached one. Human subject-matter expert approval is pending.

## Primary bibliography

Retrieved 2026-12-03. [WHATWG HTML structured serialization and shared-memory rules](https://html.spec.whatwg.org/multipage/structured-data.html#structuredserializeinternal). Lesson-level references point to the relevant section or contract. Historical handoff references appear in the coverage table.

- [Arpaci-Dusseau and Arpaci-Dusseau, OSTEP §§4, 7, 26, processes, scheduling and threads](https://pages.cs.wisc.edu/~remzi/OSTEP/)

- [Arpaci-Dusseau and Arpaci-Dusseau, OSTEP §§28–32, locks, condition variables, semaphores and concurrency bugs](https://pages.cs.wisc.edu/~remzi/OSTEP/)

- [Amdahl (1967), Validity of the single processor approach, pp. 483–485](https://www.cs.cmu.edu/~18742/papers/Amdahl1967.pdf)

- [Gustafson (1988), Reevaluating Amdahl’s Law, pp. 532–533](https://web2.qatar.cmu.edu/~mhhammou/15346-s13/resources/GB/Reevaluating%20Amdahl%27s%20law%20-gustafson.pdf)

- [Little (1961), A Proof for the Queuing Formula, pp. 383–387](https://doi.org/10.1287/opre.9.3.383)

- [Oracle Java SE 25, Virtual Threads, scheduling and pinned virtual threads](https://docs.oracle.com/en/java/javase/25/core/virtual-threads.html)

- [Oracle Java SE 25, Structured Concurrency, preview scope and join policies](https://docs.oracle.com/en/java/javase/25/core/structured-concurrency.html)

- [JLS SE 25 §§17.1–17.5, monitors, wait sets and memory model](https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html)

- [Java SE 21, java.util.concurrent, queues, executors, synchronizers and memory effects](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html)

- [Java SE 21, ForkJoinPool class description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ForkJoinPool.html)

- [PEP 703, specification and backwards compatibility](https://peps.python.org/pep-0703/)

- [CPython 3.14, Python support for free threading, runtime GIL and thread safety](https://docs.python.org/3.14/howto/free-threading-python.html)

- [CPython 3.14, Coroutines and tasks, cancellation, task groups and timeouts](https://docs.python.org/3.14/library/asyncio-task.html)

- [CPython 3.14, concurrent.futures, executor and process pool contracts](https://docs.python.org/3.14/library/concurrent.futures.html)

- [WHATWG HTML, Event loops, processing model and microtask checkpoints](https://html.spec.whatwg.org/multipage/webappapis.html#event-loops)

- [WHATWG HTML, Web workers, dedicated worker communication and examples](https://html.spec.whatwg.org/multipage/workers.html)

- [WHATWG DOM, Aborting ongoing activities](https://dom.spec.whatwg.org/#aborting-ongoing-activities)

- [ECMAScript, Control Abstraction Objects, Promise objects](https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-promise-objects)

- [ECMAScript, Memory Model, shared memory and ordering](https://tc39.es/ecma262/multipage/memory-model.html)

- [Erlang System Documentation, Processes, signals and receiving messages](https://www.erlang.org/doc/system/ref_man_processes.html)

- [McKenney, Is Parallel Programming Hard?, Hardware and its Habits and Hardware View of Memory Ordering](https://mirrors.edge.kernel.org/pub/linux/kernel/people/paulmck/perfbook/perfbook.html)

- [C++ working draft [intro.races], data races and happens-before](https://eel.is/c++draft/intro.races)

- [C++ working draft [atomics.order], ordering and release sequences](https://eel.is/c++draft/atomics.order)

- [C++ working draft [atomics.types.operations], compare/exchange contract](https://eel.is/c++draft/atomics.types.operations)

- [C++ working draft [intro.progress], forward progress](https://eel.is/c++draft/intro.progress)

- [C++ working draft [basic.align], alignment](https://eel.is/c++draft/basic.align)

- [Blumofe and Leiserson (1999), Scheduling Multithreaded Computations by Work Stealing, pp. 720–748](https://cilk.mit.edu/publications/)

- [LLVM, Auto-Vectorization in LLVM, loop vectorizer and diagnostics](https://llvm.org/docs/Vectorizers.html)

- [NVIDIA CUDA Programming Guide §1.2, programming model, SIMT and thread hierarchy](https://docs.nvidia.com/cuda/archive/13.3.0/cuda-programming-guide/01-introduction/programming-model.html)

- [NVIDIA CUDA Programming Guide §2.3, writing SIMT kernels, global memory accesses](https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/writing-cuda-kernels.html)

- [Clang, ThreadSanitizer, usage and limitations](https://clang.llvm.org/docs/ThreadSanitizer.html)

- [Musuvathi et al. (2008), Finding and Reproducing Heisenbugs in Concurrent Programs, pp. 267–280](https://www.usenix.org/conference/osdi-08/finding-and-reproducing-heisenbugs-concurrent-programs)
