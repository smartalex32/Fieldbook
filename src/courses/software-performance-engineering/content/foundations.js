import { lesson } from './lesson.js';
import { code, timingPython, lookupPython, allocationsPython } from './examples.js';
import { clocks, flameGraph, heapSnapshots, memory, modelling, pythonProfile, systems, useMethod } from './sources.js';

export const definePerformance = [
  lesson({
    id: 'performance-contracts', title: 'Performance requirements and budgets', illustration: true,
    summary: 'State how fast the dashboard must respond, under what load and what counts as a correct result.',
    outcome: 'Specify a workload, observation boundary, success condition and latency budget.',
    intuition: 'The readings dashboard feels slow during a morning shift. Agree on which requests matter and what counts as a good response before timing code.',
    concepts: [
      { title: 'A requirement names a population', text: 'A **latency** is elapsed time from a named start to a named finish. An objective needs a request class, workload, environment and observation window. Make the success condition explicit. A timed-out lookup belongs in the error count even when percentile calculations use successful requests only. Record offered rate separately from completions so overload is visible.' },
      { title: 'Budget the critical path', text: 'A budget is a target used to allocate time among dependent operations. Sequential stages add. Two stages in parallel finish when the later one finishes, provided they have independent resources and both are required. Component percentiles usually come from different transactions. Use aligned traces to explain the end-to-end tail.' },
      { title: 'Seven-step performance workflow', text: '1. **Requirement** states who needs what under which load.\n2. **Baseline** records versions, inputs, measurements and expected outputs.\n3. **Diagnosis** traces the delay to a specific stage or resource.\n4. **Hypothesis** predicts an observable effect and a failure case.\n5. **Change** isolates one intervention.\n6. **Result** repeats the workload and measures gains and costs.\n7. **Correctness** compares results, ordering, freshness and errors against the original contract.' },
    ],
    examples: [{ title: 'Set a 150 ms budget', text: 'A synthetic test offers 100 station lookups/s for 10 minutes. The contract requires successful p95 ≤ 150 ms and errors < 1%. The 95th percentile is a latency at or below which about 95% of the sampled successful requests finish. Allocate design allowances of 35 ms in transit, 80 ms at the service and 35 ms for client work on a sequential path. Their 150 ms sum is a planning constraint for that path. For acceptance, take p95 over successful dispatch-to-render observations and divide errors by all offered requests. The allowances are per-path targets. Stage p95s may come from different requests and cannot establish the end-to-end p95.' }],
    applications: '**Specify correctness up front.** Record ordered station IDs, data revision and access rules alongside durations. Returning a cached result from the wrong station could improve measured latency while failing the contract.',
    questions: [{ prompt: 'Two requests start together and take 30 ms and 55 ms. A required sequential rendering step takes 20 ms after both finish. What is the elapsed budget?', answer: 'The slower parallel request determines the join time, 55 ms. Add 20 ms for rendering to get 75 ms.' }],
    check: ['population', 'Which evidence tests the dashboard contract?', ['Trace the database median at a single-user rate.', 'Measure rendered results and errors during the specified load.', 'Count the fastest successful responses during warm-up.'], 1, 'The contract names the rendered boundary, workload and error budget. All three belong in acceptance.'],
    sources: [modelling, systems('§§1.6–1.10, pp. 6–15 and §2.5, pp. 40–61')],
  }),
  lesson({
    id: 'latency-throughput-utilisation', title: 'Latency, throughput and utilisation', illustration: true,
    summary: 'Measure how long work takes, how much it completes and how much capacity it uses.',
    outcome: 'Compute response latency, successful throughput and capacity-normalised CPU utilisation.',
    prerequisites: ['performance-contracts'],
    concepts: [
      { title: 'Elapsed time and CPU time', text: 'Wall time includes running, sleeping, blocking and runnable time awaiting a CPU. Use a monotonic clock for elapsed intervals. Process CPU time sums execution across its threads. Two cores running for the same 100 ms can account for 200 ms of process CPU time in 100 ms of wall time. Per-thread CPU and process CPU answer different questions.' },
      { title: 'Keep rate denominators visible', text: 'Throughput counts completions per unit time. **Goodput** here counts correct, successful completions. If 900 of 1,000 completions succeed in 10 s, throughput is 100/s and goodput is 90/s. Rejected, failed and timed-out requests still matter for the contract.' },
      { title: 'Utilisation requires available capacity', text: 'For $m$ fully available logical CPUs over $t$ seconds, one CPU-utilisation convention is aggregate busy CPU-seconds divided by $mt$. A process using 1.5 CPU-seconds in 1 s consumes 150% of one CPU, or 37.5% of four. Quotas can lower the capacity actually available. Queue length and wait time show saturation that machine-wide averages can hide.' },
    ],
    examples: [
      { title: 'Observe a wait in Python', text: 'Run with Python 3. Wall time will typically be near or above 50 ms. Process CPU time covers the small amount of active work in the same interval. Record observed timings and repeat.' + code('python', timingPython) },
      { title: 'Triage a connection pool with USE', text: 'Apply the USE method (utilisation, saturation, errors) one resource at a time. A connection pool lends a fixed set of reusable database connections to requests. In one interval a 10-slot pool averages 9 occupied slots (90% utilisation), 4 waiting requests (saturation) and 12 acquisition timeouts (errors). Host CPU averages 35%. Align pool occupancy and wait with slow traces, then compare connection hold time and database activity. An average of 90% can include bursts at the full 10 slots. The USE observations locate the queue while the database evidence helps explain why connections stay busy.' },
    ],
    applications: '**Sample the delayed resource.** A service can be slow while CPU utilisation is low. Check I/O, pool admission and per-thread or per-core utilisation before adding CPU capacity.',
    questions: [
      { prompt: 'A process consumes 12 CPU-seconds during 10 s on a service with three fully available CPUs. What share of that capacity did it use?', answer: 'Three CPUs provide 30 CPU-seconds. Dividing 12 by 30 gives 0.40, or 40%.' },
      { prompt: 'On the same service one core is busy almost continuously and runnable work queues behind it. Which USE measurements expose this?', answer: 'Per-core busy fraction measures utilisation, runnable queue depth or scheduler wait measures saturation, and relevant resource failures should be counted separately. The host-wide CPU average can conceal the hot core.' },
    ],
    check: ['cpu', 'How can a process report 160 ms CPU time in a 100 ms wall interval?', ['The process executed simultaneously on multiple CPUs.', 'The process spent 60 ms blocked on storage.', 'The process converted monotonic time to civil time.'], 0, 'Summed execution across threads can exceed elapsed time when multiple CPUs run concurrently.'],
    sources: [clocks, useMethod, systems('§2.3, pp. 24–36 and Ch. 6, pp. 219–300')],
  }),
  lesson({
    id: 'reproducible-benchmarks', title: 'Reproducible benchmarks and tail latency', minutes: 28,
    summary: 'Compare two versions on the same work and use repeated runs to see how much the result varies.',
    outcome: 'Compute a nearest-rank percentile and report a paired comparison with its limits.',
    prerequisites: ['latency-throughput-utilisation'],
    intuition: 'An index might make a station lookup faster. The team measures both versions on the same inputs, then asks how much time the change actually saved across repeated comparisons.',
    concepts: [
      { title: 'Control the comparison', text: 'Write down CPU, OS, runtime, compiler flags, dataset, seed, concurrency, arrival pattern, warm-up, cache state and measurement boundary. A microbenchmark measures one small part under controlled conditions. A representative benchmark also matches what the service really sees, including common and unusual inputs, the mix of reads and writes, bursts and the initial state of the data. Alternate A/B and B/A runs to distribute drift and repeat on a fresh process when process startup is part of the target.' },
      { title: 'A tail is a rank', text: 'For $n$ sorted observations and percentile fraction $p$, **nearest rank** selects the 1-based observation at $\\lceil np\\rceil$. With 20 observations, p95 selects rank 19 and p99 selects rank 20. Quantile algorithms differ. Specify the method and sample count. Pool compatible observations or histogram counts to estimate an overall percentile. An average of per-host percentiles does not generally give the pooled value.' },
      {
        title: 'Calculate a saving within each pair',
        text: `Each row times a batch of the same 300 lookups once on the old scan (A) and once on the new indexed path (B). Alternate the order to balance effects of running first. Use A − B so a positive difference means time saved.

| Pair | Run order | A (ms) | B (ms) | A − B (ms) |
| ---: | --- | ---: | ---: | ---: |
| 1 | A then B | 12 | 9 | 3 |
| 2 | B then A | 20 | 18 | 2 |
| 3 | A then B | 22 | 19 | 3 |
| 4 | B then A | 16 | 12 | 4 |

Pair 2 saves $20-18=2$ ms. Sort the savings to get 2, 3, 3 and 4 ms. The middle two average to a 3 ms median saving, with an observed range of 2 to 4 ms. If a host background job was active through pairs 2 and 3, it could slow both variants within each pair. It could also make the two adjacent pairs dependent, and a change in host load between runs could distort a pair’s effect. Keep run order and host conditions in the record and repeat across independently scheduled sessions when estimating uncertainty. The 300 lookups inside each timed batch share process and host conditions.`,
        details: '**Optional extension: bootstrap matched pairs.** A bootstrap makes a new sample by drawing observed units with replacement, then recomputes the statistic. If four pairs were independently collected, one draw might select pair IDs 4, 2, 4, 1. Their savings are 4, 2, 4 and 3 ms, giving a sorted sample of 2, 3, 4 and 4 ms and a median of 3.5 ms. Repeat the draw many times, keeping A and B together every time. The 2.5th and 97.5th percentiles of the resulting medians form a 95% bootstrap percentile interval. Such an interval aims to cover the underlying median saving in 95% of repeated experiments under its sampling assumptions. Four pairs illustrate the mechanics. An interval estimated from so few pairs can have poor coverage. If pairs share a session-level disturbance, sample independently collected sessions or redesign the comparison.',
      },
    ],
    examples: [{ title: 'Compare two lookup paths', text: 'Save as bench.py and run with Python 3. Each variant must return the exact result for 300 fixed queries, including misses. Eight pairs are 16 timed variant runs. Each pair times A and B on the same 300 queries, then computes one saving. The script reports the median and range across the eight savings. The timed work includes building the index on each indexed run, as for a one-shot tool. Repeat with representative sizes and skew before using the result for a service.' + code('python', lookupPython) }],
    applications: '**Make excluded failures visible.** Report timeout and rejection rates beside the latency distribution. A system that rejects slow work can improve completed-only p95 while customers experience a worse result.',
    questions: [
      { prompt: 'Nineteen requests finish in 10 ms and one takes 200 ms. What is nearest-rank p95?', answer: 'The p95 rank is 19 of 20, which is still 10 ms.' },
      { prompt: 'Nineteen requests finish in 10 ms and one takes 200 ms. What is nearest-rank p99?', answer: 'The p99 rank is 20 of 20, which is 200 ms.' },
      { prompt: 'Nineteen requests finish in 10 ms and one takes 200 ms. What is the mean latency?', answer: '(19 × 10 + 200) / 20 = 19.5 ms.' },
      { prompt: 'Five A/B pairs each time 300 queries per variant. How many variant runs were timed?', answer: 'Five pairs give two runs apiece, for ten variant runs.' },
      { prompt: 'Five A/B pairs each time 300 queries per variant. How many query observations were collected?', answer: 'Ten runs times 300 queries per run gives 3,000 observations.' },
      { prompt: 'Five A/B pairs each time 300 queries per variant. How many paired effects can be used to estimate between-run variability?', answer: 'Five, one A/B difference per pair. Document how the pairs were collected.' },
      { prompt: 'Three measured A/B pairs give totals of 14/10, 15/12, and 22/20 ms. What is the median saving?', answer: 'The savings are 4 ms, 3 ms, and 2 ms, so the median is 3 ms.' },
      { prompt: 'Three measured A/B pairs give totals of 14/10, 15/12, and 22/20 ms. What is the observed range of the savings?', answer: 'The paired savings range from 2 ms to 4 ms.' },
      { prompt: 'Three measured A/B pairs give totals of 14/10, 15/12, and 22/20 ms. What analysis assumption should you revisit if CPU contention persisted through the last two pairs?', answer: 'The pairs might no longer be independent. The observed savings still describe those runs, but uncertainty estimates need genuinely independent sessions.' },
    ],
    check: ['pairs', 'Which uncertainty unit fits eight independently repeated A/B run pairs on one host?', ['Each request pooled across the two variants.', 'Each host-wide percentile averaged across runs.', 'Each matched before/after run pair.'], 2, 'Loads within one run can share environmental effects. A paired result preserves the comparison and is the declared independent unit.'],
    sources: [clocks, modelling, systems('§2.8, pp. 73–76 and Ch. 12, Benchmarking')],
  }),
];

export const diagnoseProfiles = [
  lesson({
    id: 'sampling-and-flame-graphs', title: 'Sampling, call trees and flame graphs', minutes: 22,
    summary: 'Read where the program spends time, including the work a function calls and the time it spends waiting.',
    outcome: 'Interpret CPU stack samples and identify the limit of CPU-only diagnosis.',
    prerequisites: ['reproducible-benchmarks'],
    lab: 'flame-graph', labPrompt: 'Select decode in the CPU call tree, then switch to waiting stacks. Compare its inclusive and self weights.',
    labModelNote: 'The views use deterministic example stacks. Width is weight, and horizontal position has no time meaning.',
    concepts: [
      { title: 'Select an event before reading a stack', text: 'A sampling profiler captures execution stacks at events such as CPU-clock ticks. Short functions can appear when repeated frequently. Blocked intervals need other evidence, such as scheduler events or instrumented wait durations. Sampling has uncertainty and overhead, and incomplete stacks may reflect unwinding, missing symbols or inlining.' },
      { title: 'Aggregate by path', text: 'A call tree preserves caller context. The inclusive weight of a frame sums terminal samples at that frame and its descendants. Self weight counts samples ending at that frame. A flame graph draws the root at the bottom, callers below callees and widths proportional to aggregate weights. A timeline flame chart instead preserves chronological placement.' },
      { title: 'Choose a portable function profile first', text: 'Python’s cProfile records call and return events. Sort by cumulative time to find a function and its callees, then by internal time to see where functions spend time themselves. The default timer measures elapsed time, so waiting inside a call can contribute. Instrumentation changes the workload cost. Keep timing trials separate and compare the event model before reading a sampling profile.' },
    ],
    examples: [
      { title: 'Trace a width to its samples', text: 'Of 100 CPU samples, 50 end in tokenise below decode and 10 end in decode. Decode is 60% inclusive and 10% self. Instrument the decode phase or inspect tokenise as a candidate, then compare full-request behaviour. This stack frequency alone provides no measured end-to-end speedup.' },
      { title: 'Find the lookup path in cProfile', text: 'Reuse bench.py from Reproducible benchmarks. Run it normally for paired timings and separately under CPython’s cProfile. Find scan and its generator expression in the cumulative report, then compare their internal times in the second report. Cumulative time includes child calls. This command profiles the whole script, including setup and assertions. Use the paired numbers from the unprofiled run.' + code('sh', 'python3 bench.py\npython3 -m cProfile -s cumulative bench.py\npython3 -m cProfile -s tottime bench.py') },
    ],
    applications: '**Measure the idle-looking request.** If p95 rises but the CPU call tree looks similar, compare per-request wall traces and pool waits before changing a computational hotspot.',
    questions: [
      { prompt: 'A call-tree node has 80 inclusive samples and its only child has 56. How many samples end at the parent?', answer: 'There are 80 − 56 = 24 self samples at the parent. The result is specific to this call path.' },
      { prompt: 'A profile shows 80 ms cumulative time in lookup and 5 ms internal time. Where should you look next?', answer: 'Inspect its callees for the remaining 75 ms. Check which events or clock the profiler uses before interpreting that time as CPU work.' },
    ],
    check: ['width', 'What does an 80% inclusive frame width establish in a CPU flame graph?', ['The frame consumed 80% of every request’s elapsed time.', 'The frame was on stacks carrying 80% of sample weight.', 'The frame needed 80% of the test’s configured memory.'], 1, 'The horizontal scale is the selected event weight. Inclusive width includes samples in descendants.'],
    sources: [flameGraph, pythonProfile, systems('§§6.6–6.8, pp. 254–293 and Ch. 13, perf')],
  }),
  lesson({
    id: 'allocations-gc-and-leaks', title: 'Allocation, garbage collection and retained objects', minutes: 22,
    summary: 'Use memory measurements to tell repeated allocation from memory the program keeps holding.',
    outcome: 'Distinguish allocation rate, live heap, retained size and process RSS.',
    prerequisites: ['sampling-and-flame-graphs'],
    lab: 'memory', labPrompt: 'Set eight cycles in the bounded model, then select the growing cache. Compare cumulative allocation and retained size.',
    labModelNote: 'Each live record contributes a fixed payload size. The model excludes allocator overhead, GC timing and process RSS.',
    concepts: [
      { title: 'Allocation and residency use different units', text: 'Allocation rate counts bytes or objects per unit time. Allocating 400 MiB/s can drive frequent GC even when the post-collection live heap stays at 40 MiB. **RSS** is resident process memory, including pages beyond the managed heap, and can remain high after objects become unreachable.' },
      { title: 'Reachability keeps objects alive', text: 'Managed runtimes generally collect heap objects unreachable from roots. A listener, global cache or unfinished task may retain an object graph that the application no longer needs. Shallow size describes one object. Retained size describes what becomes unreachable if that object becomes unreachable, using the observed graph. A second root can keep shared objects alive.' },
      { title: 'Look for growth at comparable points', text: 'Repeat equivalent work, let the process settle, then compare live heap and retaining paths after comparable collections. Correlate GC pauses or concurrent GC work with a trace. Allocations sampled during a burst describe sites of creation. Heap snapshots help answer why old objects are still reachable. In Chrome DevTools, record comparable Memory panel Heap snapshots and inspect the Retainers pane for an object that persists. Snapshot capture itself can affect timing.' },
    ],
    examples: [{ title: 'Compare Python allocation snapshots', text: 'Run the script with tracemalloc enabled by the code. Find the bytearray allocation line in the populated snapshot and compare it with the cleared phase. Snapshot overhead and entries from Python itself can appear in the results.' + code('python', allocationsPython) }],
    applications: '**Distinguish cache warm-up and growth.** Repeat until the expected working set is full and measure a fixed traffic mix. Bounded residency can be normal. Continuing retained growth by request exposes a different failure mode.',
    questions: [{ prompt: 'A cache has 4 MiB of private nodes and references a 1 MiB lookup table also held by a global. How much becomes unreachable when the cache is removed?', answer: 'The 4 MiB of private nodes become unreachable. The separately rooted 1 MiB lookup table remains reachable.' }],
    check: ['retention', 'Which observation most directly supports a retained-object leak?', ['A temporary spike at a heavily used allocation site.', 'A stable post-GC heap with more frequent collections.', 'A growing post-GC heap rooted in an unused cache.'], 2, 'Comparable post-GC measurements and a retaining path tie the growth to objects the application no longer needs.'],
    sources: [memory, heapSnapshots, systems('§§7.2, 7.4–7.5, pp. 305–349')],
  }),
];
