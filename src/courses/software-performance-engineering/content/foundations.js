import { lesson } from './lesson.js';
import { code, timingPython, lookupPython, allocationsPython } from './examples.js';
import { clocks, flameGraph, heapSnapshots, memory, modelling, pythonProfile, systems, useMethod } from './sources.js';

export const definePerformance = [
  lesson({
    id: 'performance-contracts', title: 'Performance requirements and budgets',
    summary: 'State how fast the dashboard must respond, under what load and what counts as a correct result.',
    outcome: 'Specify a workload, observation boundary, success condition and latency budget.',
    intuition: 'At a bakery, “the queue is slow” can mean many things. How many minutes, at what time of day, and does it count if somebody gave up and left? You need the same agreement before you can call a program slow or fast.\n\nThe readings dashboard feels slow during a morning shift. Agree on which requests matter and what counts as a good response before timing code.',
    conceptFigures: {
      'Budget the critical path': 'critical-path',
      'Seven-step performance workflow': 'predict-then-measure',
    },
    figureAfter: 'A requirement names a population',
    concepts: [
      { title: 'A requirement names a population', text: '**Latency** is the time from a named start to a named finish, for example from a click until the picture is on the screen. A useful requirement says which requests you measure, how many arrive, on what kind of system, and for how long.\n\nNot all requests take equally long, so a requirement usually names a percentile. The 95th percentile, written **p95**, is a time that about 95 of 100 requests stay within.\n\nAlso say what counts as a success. A lookup that gets no reply in time belongs in the error count, even if the percentile uses only the successful requests. Write down how many requests were sent as well as how many were answered. Otherwise nobody notices when the system is overloaded.' },
      { title: 'Budget the critical path', text: 'A time budget divides the allowed time between the steps. Steps that follow one another add up. If two steps run at the same time and both are needed, the later one decides when the work can go on. This assumes that they do not compete for the same processor or disk.\n\nThe chain of steps that decides the total is called the **critical path**. Making anything else faster does not help.\n\nDo not add up the p95 of each step to get the p95 of the whole. The slow cases of different steps usually belong to different requests. To explain a slow request, follow that one request through all its steps. Such a record is called a **trace**.' },
      { title: 'Seven-step performance workflow', text: '1. **Requirement** states who needs what under which load.\n2. **Baseline** records how the system behaves now: versions, inputs, times and correct results.\n3. **Diagnosis** finds the step or the part of the system that causes the delay.\n4. **Hypothesis** says what the change should improve, and what result would prove you wrong.\n5. **Change** alters one thing only.\n6. **Result** repeats the same work and measures gains and costs.\n7. **Correctness** checks that the answers, their order, their age and the errors still meet the requirement.' },
    ],
    examples: [{ title: 'Set a 150 ms budget', text: 'A synthetic test offers 100 station lookups/s for 10 minutes. The contract requires successful p95 ≤ 150 ms and errors < 1%. The 95th percentile is a latency at or below which about 95% of the sampled successful requests finish.\n\nAllocate design allowances of 35 ms in transit, 80 ms at the service and 35 ms for client work on a sequential path. Their 150 ms sum is a planning constraint for that path.\n\nFor acceptance, take p95 over successful dispatch-to-render observations and divide errors by all offered requests. The allowances are per-path targets. Stage p95s may come from different requests and cannot establish the end-to-end p95.' }],
    applications: '**Say first what a correct answer is.** Record the station numbers in their order, the version of the data and who may see it, together with the times. A stored answer for the wrong station would be very fast and still wrong.',
    questions: [{ prompt: 'Two requests start together and take 30 ms and 55 ms. A required sequential rendering step takes 20 ms after both finish. What is the elapsed budget?', answer: 'The slower parallel request determines the join time, 55 ms. Add 20 ms for rendering to get 75 ms.' }],
    check: ['population', 'Which evidence tests the dashboard contract?', ['Trace the database median at a single-user rate.', 'Measure rendered results and errors during the specified load.', 'Count the fastest successful responses during warm-up.'], 1, 'The contract names the rendered boundary, workload and error budget. All three belong in acceptance.'],
    sources: [modelling, systems('§§1.6–1.10, pp. 6–15 and §2.5, pp. 40–61')],
  }),
  lesson({
    id: 'latency-throughput-utilisation', title: 'Latency, throughput and utilisation',
    summary: 'Measure how long work takes, how much it completes and how much capacity it uses.',
    outcome: 'Compute response latency, successful throughput and capacity-normalised CPU utilisation.',
    prerequisites: ['performance-contracts'],
    intuition: 'Three different numbers describe a supermarket checkout: how long you stand there, how many customers are served in an hour, and how much of the time the cashier is busy. Programs have the same three numbers, and they can move in different directions.',
    conceptFigures: {
      'Keep rate denominators visible': 'goodput-count',
      'Utilisation requires available capacity': ['cores-busy', 'hot-core'],
    },
    figureAfter: 'Elapsed time and CPU time',
    concepts: [
      { title: 'Elapsed time and CPU time', text: '**Elapsed time**, also called wall time, is what a stopwatch shows. It includes everything: running, sleeping, waiting for a disk, and being ready but waiting for a free processor.\n\n**CPU time** counts only the time in which a processor works on your program. A program can have several **threads**, which are parts that run independently. Their CPU times are added. Two processors that both run for the same 100 ms give 200 ms of CPU time in 100 ms of elapsed time.\n\nMeasure elapsed time with a monotonic clock. This is a clock that only moves forward. The normal clock of the computer can be corrected in the middle of a measurement.' },
      { title: 'Keep rate denominators visible', text: '**Throughput** is the number of requests finished in each second. **Goodput** here counts only those that finished correctly.\n\nIf 1,000 requests finish in 10 s and 900 of them are correct, throughput is 100 a second and goodput is 90 a second. Always say what you divide by. Requests that were refused, failed or ran out of time still matter for the requirement.' },
      { title: 'Utilisation requires available capacity', text: '**Utilisation** is the part of the available time in which something is busy. For $m$ processors that are fully available for $t$ seconds, divide the busy time of all of them by $mt$.\n\nA program that uses 1.5 seconds of CPU time in 1 second uses 150% of one processor, or 37.5% of four. If the program is allowed only part of the machine, divide by that part.\n\nAn average can hide a problem. One processor may be full, with work waiting for it, while the others rest. So also look at how much work waits, and for how long. Such waiting is called **saturation**.' },
    ],
    examples: [
      { title: 'Observe a wait in Python', text: 'Run with Python 3. Wall time will typically be near or above 50 ms. Process CPU time covers the small amount of active work in the same interval. Record observed timings and repeat.' + code('python', timingPython) },
      { title: 'Triage a connection pool with USE', text: 'Apply the USE method (utilisation, saturation, errors) one resource at a time. A connection pool lends a fixed set of reusable database connections to requests.\n\nIn one interval a 10-slot pool averages 9 occupied slots (90% utilisation), 4 waiting requests (saturation) and 12 acquisition timeouts (errors). Host CPU averages 35%.\n\nAlign pool occupancy and wait with slow traces, then compare connection hold time and database activity. An average of 90% can include bursts at the full 10 slots. The USE observations locate the queue while the database evidence helps explain why connections stay busy.' },
    ],
    applications: '**Measure the part that is waited for.** A service can be slow although the processors have little to do. Before you add processors, look at disk and network waits, at the queue for database connections and at each processor on its own.',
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
    intuition: 'You want to know which of two routes to work is faster. One trip on each tells you little, because one of them may have met heavy rain. You would drive both on several days and compare them day by day.\n\nAn index might make a station lookup faster. The team measures both versions on the same inputs, then asks how much time the change actually saved across repeated comparisons.',
    conceptFigures: {
      'Control the comparison': 'drift-in-order',
      'A tail is a rank': ['nearest-rank', 'pooled-tail'],
      'Calculate a saving within each pair': 'paired-savings',
    },
    concepts: [
      { title: 'Control the comparison', text: 'A **benchmark** is a repeatable measurement of speed. Others can repeat it only if you write down the conditions: computer, operating system, versions, data, how many requests run at the same time, and what is already in memory.\n\nA small benchmark measures one part on its own. A representative benchmark is closer to real use. It has common and unusual inputs, the real mix of reads and writes, and sudden crowds.\n\nComputers change while you measure. They become warmer, or another program starts. So take turns: first A then B, next time first B then A. Both versions then get about the same share of the good and bad moments. If starting the program is part of what you want to know, start it fresh every time.' },
      { title: 'A tail is a rank', text: 'The slowest replies are called the **tail**. To find a percentile, sort all the times and count from the fastest. With $n$ times and the fraction $p$, the **nearest rank** method takes the time at place $\\lceil np\\rceil$. The brackets mean “round up”.\n\nWith 20 times, the p95 is number 19 and the p99 is number 20. Programs use slightly different methods, so state yours and the number of measurements.\n\nFor the percentile of several computers together, put all their times together and sort again. The average of their percentiles usually gives a wrong value.' },
      {
        title: 'Calculate a saving within each pair',
        text: `Each row times a batch of the same 300 lookups once on the old scan (A) and once on the new indexed path (B). Alternate the order to balance effects of running first. Use A − B so a positive difference means time saved.

| Pair | Run order | A (ms) | B (ms) | A − B (ms) |
| ---: | --- | ---: | ---: | ---: |
| 1 | A then B | 12 | 9 | 3 |
| 2 | B then A | 20 | 18 | 2 |
| 3 | A then B | 22 | 19 | 3 |
| 4 | B then A | 16 | 12 | 4 |

Pair 2 saves $20-18=2$ ms.

Sort the savings to get 2, 3, 3 and 4 ms. The middle two average to a 3 ms median saving, with an observed range of 2 to 4 ms.

If a background job was active through pairs 2 and 3, it could slow both variants within each pair. It could also make the two adjacent pairs dependent, and a change in host load between runs could distort a pair’s effect.

Keep run order and host conditions in the record and repeat across independently scheduled sessions when estimating uncertainty. The 300 lookups inside each timed batch share process and host conditions.`,
        details: '**Optional extension: bootstrap matched pairs.** A bootstrap makes a new sample by drawing observed units with replacement, then recomputes the statistic. If four pairs were independently collected, one draw might select pair IDs 4, 2, 4, 1. Their savings are 4, 2, 4 and 3 ms, giving a sorted sample of 2, 3, 4 and 4 ms and a median of 3.5 ms. Repeat the draw many times, keeping A and B together every time. The 2.5th and 97.5th percentiles of the resulting medians form a 95% bootstrap percentile interval. Such an interval aims to cover the underlying median saving in 95% of repeated experiments under its sampling assumptions. Four pairs illustrate the mechanics. An interval estimated from so few pairs can have poor coverage. If pairs share a session-level disturbance, sample independently collected sessions or redesign the comparison.',
      },
    ],
    examples: [{ title: 'Compare two lookup paths', text: 'Save as bench.py and run with Python 3. Each variant must return the exact result for 300 fixed queries, including misses. Eight pairs are 16 timed variant runs. Each pair times A and B on the same 300 queries, then computes one saving.\n\nThe script reports the median and range across the eight savings.\n\nThe timed work includes building the index on each indexed run, as for a one-shot tool. Repeat with representative sizes and skew before using the result for a service.' + code('python', lookupPython) }],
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
    lab: 'flame-graph', labPrompt: 'Select decode in the CPU stacks and compare its inclusive and its own part. Then switch to the waiting stacks. Which function would you look at first now?',
    labModelNote: 'The stacks are made-up examples and always the same. Width is weight, and the place from left to right does not show time.',
    intuition: 'Look into a workshop every ten minutes and note what each person is doing. After a day you know quite well where the hours went, although you watched only for moments. A sampling profiler studies a program in the same way.',
    conceptFigures: {
      'Select an event before reading a stack': 'sampling-ticks',
      'Aggregate by path': 'stacks-to-flame',
      'Choose a portable function profile first': 'cumulative-internal',
    },
    concepts: [
      { title: 'Select an event before reading a stack', text: 'When one function calls another, the list of calls that are still open is the **stack**. A **sampling profiler** interrupts the program at regular moments, for example every 10 ms of CPU time, and notes the stack.\n\nFunctions that take much time are caught often. A very short function also appears if it runs often enough. A single short run may never be seen.\n\nIf the profiler counts CPU time, it does not see a program that waits. For that you need other records, such as measured waiting times. Some stacks can also be incomplete, for example when function names are missing.' },
      { title: 'Aggregate by path', text: 'Now put equal stacks together. The **inclusive** weight of a function counts all samples in which it was open, also when it had called something else. Its **self** weight counts only the samples in which the function itself was running.\n\nA **flame graph** draws these weights as widths. The first function is at the bottom, and each function stands on the one that called it. The order from left to right has no meaning.\n\nSome tools show a similar picture called a flame chart. There, left to right is time.' },
      { title: 'Choose a portable function profile first', text: 'Python has a profiler built in, **cProfile**. It does not take samples. It records every call and every return.\n\nSort its table by cumulative time to find a function that is slow together with everything it calls. Then sort by internal time to see which functions spend the time in their own code.\n\nIts normal clock measures elapsed time, so waiting inside a call counts too. Recording every call also makes the program slower. Take your final times in a separate run without the profiler.' },
    ],
    examples: [
      { title: 'Trace a width to its samples', text: 'Of 100 CPU samples, 50 end in tokenise below decode and 10 end in decode. Decode is 60% inclusive and 10% self. Instrument the decode phase or inspect tokenise as a candidate, then compare full-request behaviour. This stack frequency alone provides no measured end-to-end speedup.' },
      { title: 'Find the lookup path in cProfile', text: 'Reuse bench.py from Reproducible benchmarks. Run it normally for paired timings and separately under CPython’s cProfile. Find scan and its generator expression in the cumulative report, then compare their internal times in the second report.\n\nCumulative time includes child calls. This command profiles the whole script, including setup and assertions. Use the paired numbers from the unprofiled run.' + code('sh', 'python3 bench.py\npython3 -m cProfile -s cumulative bench.py\npython3 -m cProfile -s tottime bench.py') },
    ],
    applications: '**Look for the waiting.** If the p95 rises but the CPU profile looks the same, the time is probably spent waiting. Follow single slow requests before you rewrite the busiest function.',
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
    lab: 'memory', labPrompt: 'Set eight request cycles with at most four cached records. Then let the cache keep everything. Which of the two curves changes?',
    labModelNote: 'Every record has a fixed size of 1 KiB. The model leaves out the extra memory and the time that a real memory system needs.',
    intuition: 'A kitchen that uses many bowls and washes them at once stays tidy. A kitchen that keeps every bowl “just in case” runs out of space, even if it uses only a few each day. Programs have both kinds of memory problem, and they need different cures.',
    conceptFigures: {
      'Allocation and residency use different units': 'heap-sawtooth',
      'Reachability keeps objects alive': 'reachable-graph',
      'Look for growth at comparable points': 'after-collection',
    },
    concepts: [
      { title: 'Allocation and residency use different units', text: 'To **allocate** memory is to ask for a piece of it, for example for a new object. The area where objects live is the **heap**. In languages such as Java, Python and JavaScript, a **garbage collector** (GC) finds objects that are no longer used and frees their memory.\n\nHow much is created and how much is kept are two different numbers. A program can create 400 MiB of objects every second and still keep only 40 MiB after each collection. The collector then has much work, but memory does not grow. One MiB is 1,048,576 bytes.\n\nThe operating system reports a third number, the **resident set size** (RSS). It is all the memory the process holds in the computer’s main memory. It can stay high even after the objects are gone.' },
      { title: 'Reachability keeps objects alive', text: 'The collector starts at a few fixed places, called **roots**, such as global variables and running functions. It follows every link from there. Whatever it can reach stays. The rest can be removed.\n\nA forgotten listener or a global cache can therefore keep objects alive that nobody needs any more. This is a **memory leak**.\n\nThe **shallow size** is the memory of one object alone. The **retained size** is everything that would become free together with it. Objects that can also be reached another way do not count, because they would stay.' },
      { title: 'Look for growth at comparable points', text: 'Memory goes up and down all the time, so compare equal moments. Repeat the same work, let a collection finish, and note how much is left. Growth after every round is a warning sign.\n\nA record of allocations tells you where objects are created. A **heap snapshot** lists the objects that exist at one moment and helps you see why old ones are still there.\n\nIn Chrome DevTools, take two snapshots in the Memory panel and open the Retainers pane of an object that should be gone. It shows what still leads to it. Taking a snapshot stops the program for a while, so do not measure times then.' },
    ],
    examples: [{ title: 'Compare Python allocation snapshots', text: 'Run the script with tracemalloc enabled by the code. Find the bytearray allocation line in the populated snapshot and compare it with the cleared phase. Snapshot overhead and entries from Python itself can appear in the results.' + code('python', allocationsPython) }],
    applications: '**Let the cache fill first.** A cache that fills up and then stays the same size is normal. Repeat the same work until it should be full. If memory still grows with every request, look for a leak.',
    questions: [{ prompt: 'A cache has 4 MiB of private nodes and references a 1 MiB lookup table also held by a global. How much becomes unreachable when the cache is removed?', answer: 'The 4 MiB of private nodes become unreachable. The separately rooted 1 MiB lookup table remains reachable.' }],
    check: ['retention', 'Which observation most directly supports a retained-object leak?', ['A temporary spike at a heavily used allocation site.', 'A stable post-GC heap with more frequent collections.', 'A growing post-GC heap rooted in an unused cache.'], 2, 'Comparable post-GC measurements and a retaining path tie the growth to objects the application no longer needs.'],
    sources: [memory, heapSnapshots, systems('§§7.2, 7.4–7.5, pp. 305–349')],
  }),
];
