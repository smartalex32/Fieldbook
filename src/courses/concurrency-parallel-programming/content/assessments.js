import { item } from './lesson.js';

function review(id, title, questions) {
  return {
    id, title,
    questions: questions.map(([lessonId, ...check], index) => item('q' + (index + 1), lessonId, check)),
  };
}

export const executionReview = review('conc-execution-review', 'Review execution and scaling', [
  ['conc-concurrency-vs-parallelism', 'A network response takes 40 ms and two independent CPU tasks each take 10 ms. On one core, with the wait started first and zero overhead, when can all three finish?', ['At 20 ms', 'At 40 ms', 'At 60 ms'], 1, 'The two CPU tasks can run in sequence during the network wait.'],
  ['conc-threads-virtual-coroutines', 'A single Java virtual thread performs a long pure CPU operation. What change could reduce the operation’s elapsed time?', ['Give the thread more sockets to wait on', 'Create more idle virtual threads', 'Split independent work across available cores'], 2, 'Multiplexing waiting threads does not change the amount of compute available to this operation.'],
  ['conc-scaling-laws-amdahl-gustafson', 'The team splits the same CPU work across eight cores and holds input size fixed. The serial fraction is 25% of the one-core baseline. What ideal speedup should the team compare with?', ['About 2.91×', 'About 4.00×', 'About 6.25×'], 0, 'The normalized time is 0.25 + 0.75/8 = 0.34375, whose reciprocal is about 2.91.'],
]);

export const synchronisationReview = review('conc-synchronisation-review', 'Review shared-state coordination', [
  ['conc-mutual-exclusion-primitives', 'Two archive connections can write concurrently. A shared two-field receipt index must stay consistent. Which pair of controls fits?', ['One atomic per field and one permit', 'A two-permit limit and one shared index guard', 'Two index guards and an unbounded writer count'], 1, 'The permit budget limits connections; the single index guard preserves the compound invariant.'],
  ['conc-races-deadlocks-liveness', 'In the archive, two workers have one lock each. Only one is currently waiting for the other’s lock. Which extra step would close the wait cycle?', ['The other worker requests the first worker’s lock', 'The waiting worker releases its own lock', 'The other worker finishes and releases its lock'], 0, 'Now each worker needs the resource held by the other.'],
  ['conc-condition-variables-monitors', 'Later, two archive producers wait on a full queue and one slot becomes free. After a wakeup, a producer reacquires the monitor and sees the queue is full again. What should it do if the queue is open?', ['Force its item into the full queue', 'Treat the wakeup as a reserved slot', 'Wait again on the capacity predicate'], 2, 'Another producer may have consumed the slot. The predicate determines admission.'],
]);

export const asynchronousReview = review('conc-asynchronous-review', 'Review bounded asynchronous services', [
  ['conc-message-passing-backpressure', 'The archive serves 60 observations/s. A 90 observations/s burst lasts 3 s. What additional queue space avoids overflow if records flow in and out at constant rates and the queue starts empty?', ['30 observations', '90 observations', '180 observations'], 1, 'The excess is 30 observations/s for 3 s.'],
  ['conc-async-event-loops', 'The dashboard for the same archive queues a main-thread promise reaction that begins a 100 ms parse during the burst. What can the user observe?', ['Input tasks delayed during the parse', 'Immediate task preemption by a click', 'Automatic offload to a dedicated worker'], 0, 'The promise reaction executes on the same agent and synchronous work occupies its thread.'],
  ['conc-structured-concurrency', 'When the same pipeline closes, one fetch fails while its peer still holds a temporary file. What should the all-or-nothing parent do before reusing the file?', ['Return after logging the first failure', 'Free the file as soon as it sends a cancellation', 'Request cancellation and observe peer termination'], 2, 'The peer may still need the file during cleanup. Join before reuse.'],
]);

export const decompositionReview = review('conc-decomposition-review', 'Review runtime and decomposition choices', [
  ['conc-python-gil-free-threading', 'The work is a large pure-Python numerical loop, each input chunk is small to copy and GIL-enabled CPython is required. Which baseline is most promising for parallel CPU execution?', ['One thread per observation', 'One process-pool job per large chunk', 'One coroutine per observation on one loop'], 1, 'Separate processes run their own interpreters, and coarse chunks amortise dispatch costs.'],
  ['conc-parallel-decomposition-patterns', 'A 2 ms input precedes independent 7 and 9 ms tiles, then a 3 ms merge. What is the critical-path lower bound?', ['9 ms', '12 ms', '14 ms'], 2, 'The longest path contains the 2 ms input, 9 ms tile and 3 ms merge.'],
  ['conc-work-stealing-thread-pools', 'Which comparison best tests whether smaller tasks cause the pool’s slowdown?', ['Vary task size with workers and total input held fixed', 'Vary task size and input count together', 'Compare two pool sizes with different algorithms'], 0, 'Holding the other factors constant isolates granularity more directly.'],
]);

export const memoryReview = review('conc-memory-review', 'Review locality, publication and progress', [
  ['conc-cpu-caches-false-sharing', 'Each worker owns a counter, but two hot counters occupy one line. Which change targets coherence traffic without changing the algorithm?', ['Store both increments through one atomic', 'Make the counters sequentially consistent', 'Place hot counters on separate cache lines'], 2, 'Independent writes no longer invalidate the peer’s line in the example model.'],
  ['conc-memory-models-happens-before', 'A C++ publisher writes an ordinary field and performs a release store on ready. The reader uses a relaxed load of ready. What is missing?', ['A cross-thread edge from the publication', 'An indivisible read of the ready flag', 'An ordering between the publisher’s own statements'], 0, 'The relaxed load does not acquire the release, so it does not establish the required payload ordering.'],
  ['conc-lock-free-atomics-aba', 'A queue uses a tagged pointer in CAS. A reader can retain a reference to an old node. What still needs an explicit policy?', ['Which branch compares the tag', 'When the node can be reclaimed safely', 'Whether values are replaced indivisibly'], 1, 'The tag provides history information for comparison but does not preserve the node’s lifetime.'],
]);

export const accelerationReview = review('conc-acceleration-review', 'Review accelerated kernels and evidence', [
  ['conc-simd-vectorization', 'A vectorised calibration uses eight lanes on 33 observations. What regression is most directly relevant?', ['Verify an additional four full vectors', 'Verify the one remaining observation', 'Verify that a second process has started'], 1, 'Four full vectors handle 32 items and the remaining item needs a tail path.'],
  ['conc-gpu-simt-architecture', 'Two GPU implementations have the same kernel time. One returns each intermediate grid to the CPU. Which comparison captures the effect?', ['The total checked time for matching iteration counts', 'Only the number of logical threads launched', 'Only timing the first kernel after launch'], 0, 'The full boundary exposes transfer and synchronisation costs.'],
  ['conc-testing-sanitizers-determinism', 'A race detector is quiet, but late dashboard data still overwrites newer data. Which test directly checks the product invariant?', ['Run only a larger random benchmark', 'Compare CPU and GPU result lengths', 'Force the old response to arrive after the new response'], 2, 'The stale update is a logical race even if the accesses themselves are safely ordered.'],
]);

export const capstone = {
  ...review('conc-opensky-capstone', 'Capstone · A bounded OpenSky observation pipeline', [
    ['conc-concurrency-vs-parallelism', 'The dashboard waits on a feed while it formats a previous report on one thread. Which property did it exploit?', ['Parallel CPU execution', 'Overlapping lifetimes with asynchronous I/O', 'Shared-memory mutual exclusion'], 1, 'The network wait overlaps separate work without requiring two CPU execution streams.'],
    ['conc-message-passing-backpressure', 'The synthetic burst offers 64 observations, of which 43 complete, 8 are still queued and none were cancelled. How many were rejected in an interval with no starting work and no active items at the end?', ['13', '21', '56'], 0, 'There were 51 admissions in total, since 43 completed and 8 remain. The remaining 13 offers were rejected.'],
    ['conc-structured-concurrency', 'A timeout is requested while a station write holds an owned resource. What does a structured owner record next?', ['That the write was necessarily rolled back', 'That the child has already terminated', 'Cancellation requested, then the observed outcome'], 2, 'A request to stop does not determine whether an operation already committed or cleaned up.'],
    ['conc-parallel-decomposition-patterns', 'One partition contains a quarter of the samples and another contains three quarters. Which worker result supports a correct global mean?', ['A sum and count per partition', 'The partition mean alone', 'The partition maximum alone'], 0, 'The sum and count preserve the weights needed for the combined mean.'],
    ['conc-memory-models-happens-before', 'A C++ single-use result publishes the payload via a flag. What explains the reader’s ordered access?', ['Physical time between the two threads’ logs', 'The acquire load reading the matching release', 'A relaxed load of an unrelated progress counter'], 1, 'The release/acquire pair establishes synchronization for the dependent ordinary reads and writes.'],
    ['conc-work-stealing-thread-pools', 'A candidate triples throughput but doubles p95 age of accepted observations. What evidence is needed to decide if it meets the dashboard goal?', ['Only the higher throughput', 'The number of created threads', 'The stated freshness target and the measured age distribution'], 2, 'A throughput gain may coexist with unacceptable freshness. Evaluate the measured tail against the criterion.'],
    ['conc-cpu-caches-false-sharing', 'Which result is evidence for a false-sharing explanation?', ['A higher p95 from doubling input arrival rate', 'Lower coherence traffic after isolating identical hot counters', 'A faster GPU kernel after changing stencil weights'], 1, 'The layout intervention changed sharing while preserving the independent access pattern.'],
    ['conc-testing-sanitizers-determinism', 'Which artifact lets a second learner replay a shutdown bug in the model?', ['The median latency and allocation chart', 'A screenshot of the exception', 'The model version, initial fixture and ordered steps'], 2, 'The fixture and step choices reconstruct the model execution.'],
  ]),
  description: 'Build and evaluate a local prototype on synthetic civil atmospheric observations. The score covers the closed questions. Use the criteria to review the prototype and experimental evidence.',
  task: [
    'Build a single-process or local process-pool prototype. Use synthetic observations with station identifier, sequence, timestamp in seconds and temperature in kelvin. Define an archive outcome ledger and a live view that retains the freshest accepted observation for each station.',
    '1. Use the lab fixture first: 8 one-second intervals, 6 offers per interval, service up to 4 old observations per interval, queue capacity 8, empty start. Service runs before admission. Record offered, admitted, completed successfully, queued and rejected items. Close admission after the last interval, then drain. Using this fixture, the first eight intervals complete 28, admit 36 and reject 12. The drain completes the 8 queued observations.',
    '2. Add a bounded decoder and structured shutdown. Use a deterministic test harness with a failure in one decoder, cancellation while waiting on capacity, and one late result with an older sequence. Define exactly when an item becomes admitted. Record one terminal outcome per admission as succeeded, failed or cancelled after admission. Keep cancellations while waiting for capacity outside the admitted ledger. Use ordinary messages, immutable snapshots or a stated locking/publication protocol.',
    '3. Compare a serial baseline with at least two worker counts on a fixed batch. Choose and state a synthetic input generator, then measure elapsed time, throughput, p95 observation age and maximum occupancy. Separate warmup and repeated trials. Discuss the measured limits, the chosen overflow policy, and one measured layout change or a reason it is irrelevant in this design.',
  ].join('\n\n'),
  criteria: [
    'A runnable fixture accounts for every offer and shows the expected queue conservation counts before and after drain.',
    'There is one terminal outcome per admitted item and each buffer stays within its configured bound under overload.',
    'The shutdown design states who owns each task, who signals cancellation and when cleanup is complete.',
    'A replay includes initial state and exact event choices for a failure, a waiting cancellation and late-response rejection.',
    'The experiment records timing boundaries, hardware, runtime, workload, repetitions, latency statistics and equivalent outputs.',
    'The final design explains any speedup ceiling and links an improvement or trade-off to measured evidence.',
  ],
};
