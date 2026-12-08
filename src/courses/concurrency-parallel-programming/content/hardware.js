import { code, cppCas, cppPublication, cppVector } from './examples.js';
import { lesson } from './lesson.js';

export const memory = [
  lesson({
    id: 'conc-cpu-caches-false-sharing',
    title: 'Locality, coherence and false sharing',
    summary: 'Trace cache-line ownership and reduce communication between cores updating independent data.',
    minutes: 23,
    prerequisites: ['conc-work-stealing-thread-pools', 'conc-mutual-exclusion-primitives'],
    outcome: 'Predict line invalidations for an access layout and design a fair layout comparison.',
    intuition: 'Each OpenSky worker writes its own counter. Performance still falls when both counters occupy adjacent addresses and both workers run on separate cores.',
    concepts: [
      ['Locality describes reuse', 'Caches hold fixed-size blocks called cache lines. Temporal locality means reusing the same data soon. Spatial locality means reading nearby data, which may already be in the cache because it arrived in the same block. A contiguous tile can reuse its lines, while scattered station updates may fetch a new line per item. On a multicore processor, coherence coordinates accesses to the same lines. Memory ordering across different addresses has a separate language-level contract.'],
      ['MESI and false sharing', 'In the MESI vocabulary, Modified means a private dirty copy, Exclusive a private clean copy, Shared a clean copy that may be present elsewhere, and Invalid a copy the core cannot use. Real hardware can implement richer protocols. When one core needs write ownership, other valid copies of that line are invalidated. Two independent counters can share a line and repeatedly move ownership despite never referring to the same counter. This is false sharing. Frequent access to the same counter is true sharing.'],
      ['Change ownership at useful granularity', 'Accumulate locally and merge less often, or place hot writable per-worker records on separate lines. A 64-byte example assumes a 64-byte line and suitable alignment and stride. Verify actual layout and target hardware. Adding padding increases memory footprint, so measure both throughput and locality. Comparing one adjacent counter per worker with one shared atomic counter confounds layout and ownership.'],
    ],
    examples: [['Separate adjacent per-worker counters', 'Two ingest workers alternate 8 writes starting with cold private caches. Their adjacent counters are at offsets 0 and 8 on one illustrative line. The first write obtains ownership without invalidating a valid peer copy. The next 7 writes each invalidate the other core. Align the storage and move the second counter to offset 64 with the model’s 64-byte lines. Neither writer needs the peer’s line; the model reports zero cross-invalidations.']],
    lab: 'cache-layout',
    labPrompt: 'Advance alternating writes and compare the invalidation count for adjacent and separated counters at the same write count.',
    labModelNote: 'The model starts cold and includes only Modified/Invalid transitions reached by writes. Counts are coherence events, with no timing or throughput prediction.',
    questions: [['Two workers read the same immutable line repeatedly after warmup. Does their sharing by itself cause the alternating-write invalidation pattern?', 'No. Both can hold readable copies. The simulated traffic requires a writer obtaining exclusive ownership of a line the peer holds.']],
    takeaways: ['A separate variable still shares coherence traffic if it lies on the same line.', 'Compare layouts under the same write pattern and report alignment.'],
    checks: [
      ['How many peer invalidations follow four alternating writes to one initially cold line in the toy model?', ['Two', 'Three', 'Four'], 1, 'The first write has no valid peer copy to invalidate. Each later write does.'],
      ['Which comparison isolates false sharing?', ['Two adjacent counters versus two separated counters', 'One shared atomic versus a private counter', 'Four workers versus two with different inputs'], 0, 'Both cases keep independent counters and use the same write pattern. Only the layout changes.'],
    ],
    sourceKeys: ['caches', 'align'],
  }),
  lesson({
    id: 'conc-memory-models-happens-before',
    title: 'Memory models, visibility and happens-before',
    summary: 'Explain why seeing a flag can let a reader safely see earlier changes to shared data.',
    minutes: 28,
    prerequisites: ['conc-cpu-caches-false-sharing', 'conc-races-deadlocks-liveness'],
    outcome: 'Trace the ordering chain from writing a payload to reading it in another thread.',
    intuition: 'A worker writes a snapshot and raises a flag. A reader needs a contract that makes the flag sufficient evidence that it may use the payload.',
    concepts: [
      ['A relation over events', 'Language-level happens-before is an ordering relation formed from within-thread ordering and specified cross-thread synchronization edges. It is transitive. It resembles distributed event ordering as a way to track partial order, but these edges come from the language’s memory model. Wall-clock order and cache coherence alone do not establish a language-level edge. In C++ an unordered conflicting pair with at least one non-atomic access, in different threads, is a data race with undefined behaviour.'],
      ['Trace four events without a language-specific API', `The writer and reader share the same payload object and atomic ready flag, initially false. Each has its own local variables. The writer finishes writing the payload once and leaves it alone afterward. In this possible trace, the reader polls before the publication arrives.

| Event | Pseudocode | Evidence |
| --- | --- | --- |
| 1 · Writer | write shared payload with count = 2, mean = 290 | Completes the payload before publishing it |
| 2 · Reader | seen = acquire-load ready → false | Waits and leaves the payload unread |
| 3 · Writer | release-store ready = true | Publishes its earlier payload write |
| 4 · Reader | seen = acquire-load ready → true | Acquires event 3. The reader can now use the shared payload |

The reader’s first load reads the initial flag value and gives no ordering edge from the writer. The second sees the actual release. Writer event 1 precedes 3 in its thread, 3 synchronizes with 4, and 4 precedes the reader’s use. The guarantees refer to those edges even if a clock records some events as simultaneous.`],
      ['Publish, then acquire the publication', 'In the one-writer C++ example, an ordinary payload write is sequenced before a release store to ready. A reader’s acquire load that reads that release store synchronizes with it. The payload write therefore happens before the ordinary payload read that follows the acquire. Reading false does not establish this publication edge. A relaxed access keeps the flag atomic but does not by itself publish the payload.'],
      ['Compare guarantees by language', 'Sequential consistency is the ideal of an interleaving respecting each participant’s program order. C++ seq_cst operations participate in a specified single total order subject to the language rules. Relaxed atomics still have per-object modification order without a general cross-object order. Java volatile write-to-read ordering can publish prior writes, but a volatile increment is a compound read and write. ECMAScript Atomics provide defined shared-memory operations for suitable typed arrays backed by shared memory. A normal postMessage with copied or transferred data avoids a shared-memory protocol.'],
    ],
    illustration: true,
    figureAfter: 'Publish, then acquire the publication',
    examples: [['Publish one C++20 snapshot', 'A flag with only relaxed accesses would leave the non-atomic payload unordered. Use the release/acquire pair and write the payload just once. The C++ lambdas capture the surrounding payload and ready flag by reference, so both refer to the same objects. The threads join before those objects are destroyed. This example uses a yielding spin for a tiny handoff demonstration. A blocking wait or higher-level channel is preferable when the wait may be long. Expected output is 2 290.\n\n' + code('cpp', cppPublication)],
      ['Send ownership or share an atomic counter', 'On the main thread, create an ArrayBuffer named packet and call worker.postMessage(packet, [packet]). The dedicated worker receives it and the sender’s packet.byteLength becomes 0. Transfer gives the worker ownership of the bytes. In a secure, cross-origin-isolated browser document, instead create new SharedArrayBuffer(4) and send it with worker.postMessage(shared) without a transfer list. In the worker’s message handler, run Atomics.add(new Int32Array(event.data), 0, 1) and send a completion message. After that message, Atomics.load(new Int32Array(shared), 0) on the main thread returns 1. Both agents still refer to shared bytes. The counter does not publish a separate payload by itself. This example is separate from Fieldbook’s static hosting configuration.']],
    applications: 'For a store-buffering thought experiment, use atomic x and y initially zero. A writes x = 1 and reads y; B writes y = 1 and reads x. With relaxed operations both reads may return zero. Under sequential consistency, both zeros would require a cycle in the total order. Use a language specification to reason about allowed results; a particular CPU run need never exhibit every allowed result.',
    questions: [['A writer sets shared limit = 12, then release-stores a ready flag. Reader A loads false and waits. Reader B’s acquire load reads that release store. Which reader has an ordering chain for using limit?', 'Reader B has acquired the publication. Its later read of limit observes the published 12 in this one-write example. Reader A still needs an acquire load that reads the release.'], ['Can the writer reuse the same payload object immediately after the reader checks ready once?', 'The first publication orders prior writes with the first read. A later writer could race with that read. Add a separate acknowledgement, mutex or immutable version lifetime before reuse.']],
    takeaways: ['Draw both ends of a synchronization edge and the dependent accesses.', 'Choose a publication protocol for lifetime as well as visibility.'],
    checks: [
      ['Which acquire load orders the one-shot payload read?', ['Any load issued after the write in wall time', 'The load that reads true from the release store', 'A load of an unrelated relaxed atomic'], 1, 'The reader must acquire the actual publication for this synchronization chain.'],
      ['Why can Java volatile count++ lose increments?', ['Visibility can be disabled by a cache miss', 'The increment executes only once per process', 'The read–modify–write has separate actions'], 2, 'Two threads can read the same old value and write the same newly incremented value.'],
    ],
    sourceKeys: ['races', 'order', 'jls', 'ecma', 'workers', 'sharedMemory'],
  }),
  lesson({
    id: 'conc-lock-free-atomics-aba',
    title: 'CAS, progress guarantees and ABA',
    summary: 'Update a value only when it still matches what you read, and check when that comparison can mislead you.',
    minutes: 24,
    prerequisites: ['conc-memory-models-happens-before'],
    outcome: 'Trace a CAS retry and explain why progress and memory safety require separate arguments.',
    intuition: 'Two workers record the largest quality score seen so far. Each reads the old peak before either writes, so a simple update can make the peak fall.',
    concepts: [
      ['Compare and exchange validates an expectation', 'CAS attempts to replace an atomic value if it matches the expected value. In C++, failure updates the expected argument to the observed value, and the weak form may fail spuriously. Recompute a candidate when its inputs change. For a peak counter, if another worker already installed a larger peak, exit instead of replacing it with a smaller value. A successful CAS can serve as an operation’s linearization point, the instant when it takes effect in an abstract sequential history.'],
      ['Walk a changed expectation through two attempts', `The peak starts at 20. Worker A wants to record 30, so its first proposed value is max(20, 30). Worker B publishes 25 after A reads 20 and before A’s first strong CAS.

| Attempt by A | Expected before | Observed shared peak | Proposed | Result |
| --- | --- | --- | --- | --- |
| 1 | 20 | 25 | 30 | Comparison fails. The shared peak stays 25 and the expected variable becomes 25 |
| 2 | 25 | 25 | 30 | Comparison succeeds and the shared peak becomes 30 |

For attempt 2, compute the candidate again from the changed expectation, max(25, 30) = 30. If the first failure had returned an observed peak of 35, the worker would stop because its sample could not improve that peak.`],
      ['Which participant must make progress?', 'A lock-free algorithm guarantees system-wide progress under its execution assumptions: continued steps imply operations complete, even if a particular caller repeatedly loses. A wait-free algorithm ensures each operation completes within a bounded number of its own steps. The runtime implementation of an atomic type may itself use a lock. A CAS loop alone proves neither algorithmic property. Contention and retries can make a simple mutex faster; measure the actual workload.'],
      ['ABA and object lifetime', 'A thread sees pointer A and is paused. Another thread removes A, changes the structure and puts address A back into the head position. A CAS checking only the address misses the intervening changes. A version tag can distinguish some A-to-A transitions, subject to wraparound and safe atomic representation. It does not keep a removed object alive while an older reader dereferences it. Hazard pointers and epoch-based schemes address when removed objects can be reclaimed; use proven implementations with a stated lifetime contract.'],
    ],
    illustration: true,
    examples: [['Maintain a monotonic peak', 'A naive load then store can overwrite 30 with 20. Both writers can read 0, then the smaller one stores last. If 30 wins the CAS first, the smaller writer observes 30 on failure and stops. The demo tracks a single integer without publishing extra data, so relaxed ordering suffices. It prints 30 after both writers join.\n\n' + code('cpp', cppCas)]],
    questions: [['A CAS attempts to change a peak from an expected 12 to 16, but another worker has already installed 18. Does the comparison succeed?', 'No. The observed value 18 differs from the expected value 12, so the CAS leaves the peak unchanged.'],
    ['A compare-exchange operation takes an in/out expected value. It fails when the observed peak is 18 and its expected value was 12. What expectation does it return?', 'The expected value becomes 18, the actual value observed by the failed comparison.'],
    ['A worker wants to update an atomic running maximum with a sample of 16. Its failed CAS reports a current value of 18. What should the worker propose next?', 'It should stop without proposing a write. The current maximum 18 already exceeds the sample.'], ['A CAS loop lets one update win every time, but the same caller can retry indefinitely. What guarantee is still possible?', 'This trace is compatible with lock-free progress because other operations complete. It rules out a bound on that caller’s own steps, which wait-freedom would require. A full proof must cover all permitted histories and underlying atomic operations.']],
    takeaways: ['Success criteria for progress, correctness and reclamation are independent.', 'CAS checks a value, not its history.'],
    checks: [
      ['What does wait-free progress add to a system-wide progress guarantee?', ['A per-operation bound on its own steps', 'A guarantee to beat a mutex in elapsed time', 'A guarantee that pointer tags never wrap'], 0, 'Wait-freedom rules out indefinite retries by a specific continuing operation.'],
      ['What can a version tag alone fail to protect?', ['Detection of any visible version mismatch', 'Lifetime of an object a reader still references', 'Comparison of the tag as part of the atomic value'], 1, 'Address/tag checks and safe reclamation solve different problems.'],
    ],
    sourceKeys: ['atomics', 'progress', 'caches'],
  }),
];

export const acceleration = [
  lesson({
    id: 'conc-simd-vectorization',
    title: 'SIMD and data-oriented layout',
    summary: 'Prepare a loop to do the same operation on several values at once while handling leftover values and checking accuracy.',
    minutes: 22,
    prerequisites: ['conc-parallel-decomposition-patterns', 'conc-cpu-caches-false-sharing'],
    outcome: 'Describe how a loop maps to lanes and verify both its vectorisation and result.',
    intuition: 'Every sample in a numerical field needs the same calibration. A continuous run of temperatures can feed multiple vector lanes at once.',
    concepts: [
      ['One operation over several lanes', 'Single instruction, multiple data (SIMD) executes the same operation on several elements of a vector. Independent element-wise loops suit SIMD. A loop-carried dependency, such as the previous element’s updated value, can prevent this mapping. Leftover elements need a scalar remainder or masked lanes. SIMD happens within a core and can be combined with chunk-level threads.'],
      ['Layout changes the load', 'An array of structures (AoS) interleaves fields of each sample. A structure of arrays (SoA) stores each field contiguously, so a calibration loop over only temperature values can load a set of adjacent elements. A layout used by a loop that consumes all fields might favour a different choice. Aliasing between input and output can require a runtime disjointness check, and alignment and stride affect the possible instructions.'],
      ['Verify generated code and results', 'For Clang, loop vectorisation remarks such as -Rpass=loop-vectorize and -Rpass-missed=loop-vectorize report decisions. Check generated code and benchmark representative lengths with a scalar comparison. Watch tails, alias cases and floating-point transformations. A vectorised reduction can change arithmetic order; validate with a tolerance backed by the numerical requirements.'],
    ],
    illustration: true,
    examples: [['Calibrate an atmospheric field', 'A loop over mixed station records repeatedly touches timestamps and quality fields alongside raw temperature. Separate the fields and calibrate contiguous arrays with an independent affine operation. This C++20 function accepts disjoint ranges in the example; exact or partially overlapping ranges require a deliberate contract. Expected values are 270, 280, 290 and 300 K. The compiler decides whether a particular build uses vector instructions.\n\n' + code('cpp', cppVector)]],
    questions: [['With four SIMD lanes and 18 samples, what work must a complete loop account for?', 'Four full vectors cover 16 samples. The remaining two need two scalar iterations or two enabled lanes in a masked vector. Verify those elements against the scalar result.']],
    takeaways: ['Match layout to the fields the data path touches.', 'Validate tail results and report actual vectorisation evidence.'],
    checks: [
      ['An operation reads only temperature from records containing four fields. Which representation provides contiguous temperature values?', ['An array of four-field records', 'A separate array for each record field', 'A linked list of per-observation records'], 1, 'The separate array keeps successive temperature elements adjacent.'],
      ['What evidence shows whether Clang vectorised a hot loop?', ['A report or disassembly from the actual build', 'The number of CPU workers in the pool', 'An array length divisible by four'], 0, 'Source structure makes vectorisation possible; the generated build shows the decision.'],
    ],
    sourceKeys: ['vector', 'caches'],
  }),
  lesson({
    id: 'conc-gpu-simt-architecture',
    title: 'GPU execution and heterogeneous pipelines',
    summary: 'Share numerical work across graphics processor threads and measure the cost of moving the data as well as doing the work.',
    minutes: 22,
    prerequisites: ['conc-simd-vectorization'],
    outcome: 'Estimate device end-to-end time and identify how a stencil layout affects grouped execution.',
    intuition: 'A GPU finishes the atmospheric filter kernel in less than a millisecond. The dashboard still waits longer for results than it did on the CPU.',
    concepts: [
      ['Independent logical threads, grouped execution', 'A GPU kernel is a function launched over many logical threads. In CUDA’s SIMT model, threads within a block are grouped into warps of 32. Data-dependent paths within a warp can require separate execution of different branches with only the relevant lanes active. Exact scheduling and subgroup sizes differ across devices and APIs. Use explicit synchronisation when a kernel needs it rather than assuming lanes always move in lockstep.'],
      ['Coalescing and stencil boundaries', 'Neighbouring threads accessing neighbouring addresses let hardware service many requests with fewer memory transactions, depending on alignment and architecture. Have adjacent threads index adjacent columns in row-major storage. A 2D atmospheric stencil reads a neighbourhood from an old grid and writes a new grid. Edges need a boundary rule. Separate a small boundary pass from the regular interior if the resulting lower divergence is worth its extra launch and bookkeeping.'],
      ['Measure CPU and GPU across the same boundary', 'Heterogeneous execution assigns work to devices with different capabilities. Add host preparation, transfers where required, launch, kernel and result synchronisation. Batched work and device-resident intermediates can amortise fixed costs. An asynchronous launch can return before the GPU finishes. Time completion, and verify numerical tolerance and boundary handling before comparing speeds.'],
    ],
    illustration: true,
    examples: [['Compare a GPU-filter path with CPU', 'A CPU filter finishes in 5 ms. The GPU kernel takes 0.8 ms but preparation and inbound transfer cost 3 ms, and return plus synchronisation cost 2 ms. With no overlap the device path takes 5.8 ms, slower than CPU. Retaining intermediate grids on the device across iteration can remove repeated transfers. A fair rerun still includes the initial upload and the required final result.']],
    questions: [['Two adjacent lanes access consecutive rows of a row-major array at the same column. Why might assigning them consecutive columns help?', 'Consecutive rows are separated by the row stride. Consecutive columns are adjacent in memory and can share transactions, provided the layout, alignment and hardware rules allow it.']],
    takeaways: ['Measure the device boundary as well as the kernel.', 'State the device’s grouping and memory assumptions.'],
    checks: [
      ['What does branch divergence within a warp typically reduce?', ['The number of values stored per byte', 'The number of cores visible to the host', 'The fraction of lanes doing useful work per issued path'], 2, 'Different paths can execute with different active-lane masks.'],
      ['Kernel time is 0.8 ms. Transfers and synchronisation take 5 ms without overlap. What end-to-end time should be compared?', ['0.8 ms', '5.0 ms', '5.8 ms'], 2, 'The comparison boundary includes both the kernel and its surrounding costs.'],
    ],
    sourceKeys: ['gpu', 'memory'],
  }),
  lesson({
    id: 'conc-testing-sanitizers-determinism',
    title: 'Concurrency testing and deterministic replay',
    summary: 'Control the order in which workers run, save an order that fails and interpret the evidence from a race detector.',
    minutes: 28,
    prerequisites: ['conc-memory-models-happens-before', 'conc-structured-concurrency', 'conc-work-stealing-thread-pools'],
    outcome: 'Record a failing schedule, reproduce it deterministically and distinguish the evidence from stress testing.',
    intuition: 'Two workers usually record both accepted observations. Once in a thousand runs the count is one. Capture the event schedule before reducing the failing case.',
    concepts: [
      ['Fix the inputs and the schedule', 'A seed can regenerate input data. OS scheduling, wall clock, I/O completion and task timing can still change the run. In a controlled state machine, record enabled operations and the operation selected at each step. Use virtual time or explicit barriers to drive the exact transition when testing timeouts. Replay a minimal trace with both the model version and fixture. In model checking, explore enabled interleavings only within a stated abstraction and bound.'],
      ['Safety and progress oracles', 'Assertions should check the property being protected. For a bounded queue, check admitted = succeeded + failed + cancelled after admission + queued + active at observation boundaries. Count rejection and cancellation while waiting for a slot separately, before admission. Check that closure wakes waiters and every admission eventually reaches one terminal outcome under the stated service and cancellation rules. A timeout alone detects a symptom. Record which event should have enabled progress.'],
      ['Stress and dynamic detection', 'Stress tests vary load and timing to increase the chances of seeing a defect. Instrumented ThreadSanitizer builds can report data races exercised in a run, with stacks that help reconstruct the conflicting accesses. Separate sanitizer runs from speed benchmarks and confirm tool/platform support. A clean run does not establish race freedom, and a race detector may miss a higher-level stale-result race or deadlock.'],
    ],
    examples: [['Make an interleaving a regression fixture', 'A stress fixture occasionally observes count = 1 after two increments. Capture read A, read B, write A, write B in the abstract counter model. Both read zero, both write one, and the trace exposes the lost update without sleeping or hoping for a timing window. Re-run the schedule in atomic mode, where each increment is one step, and check that the count is 2. Add a separate direct-runtime test of the actual API. For a shutdown replay, offer four observations. Cancel one while waiting for a slot and admit the other three. After drain, record two successful decodes, one failed decode, zero active, zero queued and zero cancelled after admission. The failed decode is one terminal outcome, and the cancellation before admission is a separate offered outcome.']],
    lab: 'interleavings',
    labOptions: { kind: 'race' },
    labPrompt: 'Use A, B, A, B to replay the lost increment. Select atomic mode and repeat. Compare the log and final count.',
    labModelNote: 'The toy atomic mode defines a different operation boundary. Replay demonstrates the abstract behavior, not language runtime conformance.',
    questions: [['Why might a simulation with a fixed random seed still produce different floating-point totals when run in parallel?', 'The seed fixes input only. Thread scheduling can change the merge order. Fix a reduction tree or validate results under a meaningful error bound and record the schedule or combination order.']],
    takeaways: ['Keep failure schedules and invariant checks together.', 'Use runtime detection, model traces and stress results as distinct evidence.'],
    checks: [
      ['What is sufficient to reproduce a deterministic model failure with the same model version?', ['The model fixture and choices of enabled steps', 'The input seed and elapsed wall time', 'The original CPU model and thread count'], 0, 'The initial state and operation choices determine a replay in the stated model.'],
      ['What does a clean ThreadSanitizer run establish?', ['All thread schedules are race-free', 'No race was reported in the instrumented run', 'No operation can wait indefinitely'], 1, 'A dynamic detector observes exercised behaviour under its instrumentation and tool limits.'],
    ],
    sourceKeys: ['systematic', 'tsan', 'races', 'locks'],
  }),
];
