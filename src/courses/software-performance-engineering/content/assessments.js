import { scored } from './lesson.js';

export const unitAssessments = {
  'define-performance': {
    title: 'Assess a performance baseline',
    questions: [
      scored('performance-contracts', 'contract', 'A requirement names p95 render latency under 100 requests/s. Which internal budget validates the requirement by itself?', ['Sequential stage p95s summing to 150 ms.', 'A mean database service time below 150 ms.', 'Neither stage measure alone. Measure end-to-end renders at the specified load.'], 2, 'Internal budgets guide diagnosis. End-to-end observations under the named workload test the actual boundary.'),
      scored('latency-throughput-utilisation', 'goodput', 'There are 525 completions in 5 s, including 25 errors. What is goodput?', ['100 successful responses/s.', '105 successful responses/s.', '5 successful responses/s.'], 0, 'There are 500 successful completions over 5 seconds.'),
      scored('reproducible-benchmarks', 'rank', 'Which observation is the nearest-rank p95 in 200 sorted successful requests?', ['The 180th observation.', 'The 190th observation.', 'The 195th observation.'], 1, 'The one-based rank is the ceiling of 0.95 × 200 = 190.'),
    ],
  },
  'diagnose-profiles': {
    title: 'Interpret execution and memory evidence',
    questions: [
      scored('sampling-and-flame-graphs', 'self', 'A parse frame has 60 inclusive samples. Its children have 30 and 15 inclusive samples. What is its self weight?', ['15 samples.', '45 samples.', '60 samples.'], 0, 'Subtract both child widths from the parent’s inclusive width.'),
      scored('allocations-gc-and-leaks', 'churn', 'After reducing temporary objects, collection frequency falls and post-GC heap is unchanged. Which diagnosis fits?', ['Increasing retention by rooted objects.', 'Reduced allocation pressure with similar retention.', 'Reduced disk utilisation from fewer cache misses.'], 1, 'The observations support reduced churn. The surviving live set can stay the same.'),
    ],
  },
  'reduce-work': {
    title: 'Test work and resource costs',
    questions: [
      scored('complexity-and-locality', 'bound', 'A sequential phase is 50% of baseline time and becomes twice as fast. Other work stays fixed. How much wall time remains?', ['25% of baseline time.', '50% of baseline time.', '75% of baseline time.'], 2, 'The accelerated half takes 25% of the original total. The other half still takes 50%.'),
      scored('disk-and-network-io', 'benchmark', 'Which comparison isolates a page-cache effect?', ['A first read and a repeated read of the same region with device bytes observed.', 'A small random write and a large sequential read with only CPU reported.', 'A local file and a remote API call with different payload sizes.'], 0, 'Keep the region and operation comparable and verify whether storage device traffic falls.'),
      scored('serialisation-costs', 'codec', 'A codec saves 160 kB per request at 20 MB/s and adds 3 ms of processing. What latency change does the serial model predict?', ['About 5 ms slower.', 'About 5 ms faster.', 'About 11 ms faster.'], 1, 'The transfer saving is 8 ms. Subtract the 3 ms of additional processing to obtain a 5 ms gain.'),
    ],
  },
  'manage-concurrency': {
    title: 'Reason about contention and overload',
    questions: [
      scored('blocking-and-async', 'overlap', 'Independent waits last 20 ms and 40 ms. What elapsed time follows for ideal overlap with simultaneous start?', ['20 ms.', '40 ms.', '60 ms.'], 1, 'The join finishes when the slower independent wait ends.'),
      scored('locks-and-pools', 'lock', 'A 10 ms serial lock hold occurs once per request. What ideal bound follows from this lock?', ['10 requests/s.', '50 requests/s.', '100 requests/s.'], 2, 'One exclusive owner for 0.010 s per job yields 100 requests/s at continuous occupancy.'),
      scored('batching-and-backpressure', 'fill', 'A batch of six items fills from regular arrivals 2 ms apart. With no time-based flush, how long does the first item wait to fill the batch?', ['10 ms.', '12 ms.', '14 ms.'], 0, 'Five gaps separate the first and sixth arrivals.'),
    ],
  },
  'optimise-data': {
    title: 'Validate caching and index changes',
    questions: [
      scored('caches-and-invalidation', 'miss', 'In 100 successful requests, 94 cache hits take 2 ms and six misses take 40 ms. What is nearest-rank p95?', ['2 ms.', '4.28 ms.', '40 ms.'], 2, 'Rank 95 is the first miss. The middle choice is the mean.'),
      scored('database-query-plans', 'tradeoff', 'What else belongs in a release test for a new read index?', ['Corresponding write maintenance cost and ordered query results.', 'A smaller connection pool with no read measurements.', 'A read-only plan plus a changed input fixture.'], 0, 'An index can change write cost. Ordered output equality and representative writes test the wider contract.'),
    ],
  },
  'interactive-runtimes': {
    title: 'Select the timing boundary and tool',
    questions: [
      scored('startup-and-warmup', 'jfr', 'Batch time falls during one JVM process. What evidence could support a JIT explanation?', ['An aligned compilation event and repeated warmed and cold trials.', 'A single warmed process with no event recording.', 'A separate browser’s load timeline.'], 0, 'JFR events can locate compilation in the timeline, and repetitions separate one run from the general pattern.'),
      scored('browser-rendering-and-vitals', 'phases', 'A traced interaction totals 120 ms with 70 ms input delay and 25 ms processing. What presentation delay remains?', ['25 ms.', '45 ms.', '95 ms.'], 0, 'The phases add to total latency, so 120 − 70 − 25 = 25 ms.'),
      scored('react-rendering', 'local', 'A React update renders much faster, but the browser interaction time stays constant. Which evidence is most useful next?', ['A percentile of production API response size.', 'Input and rendering phases in a matched Performance trace.', 'A second reading of React baseDuration alone.'], 1, 'The trace can locate the remaining delay elsewhere in the interaction.'),
    ],
  },
  'load-and-release': {
    title: 'Decide whether to release',
    questions: [
      scored('load-and-capacity', 'boundary', 'A stable service completes 150 requests/s with mean residence time 40 ms. What mean in-system count follows?', ['3.75 requests.', '6 requests.', '60 requests.'], 1, 'Multiply throughput by mean residence time in seconds, 150 × 0.040 = 6.'),
      scored('regression-and-tradeoffs', 'result', 'Three independent paired p95 changes are +3, +8 and +11 ms. A median gate blocks above +10 ms. What is the result?', ['It blocks because one pair is above +10 ms.', 'It fails because there are only three pairs.', 'It passes this gate at a median change of +8 ms.'], 2, 'The predeclared rule uses the median. Keep the range and check other release criteria separately.'),
      scored('performance-case-study', 'failure', 'Matching load and p95 pass but the change drops rows for stations with duplicate timestamps. What decision follows?', ['Hold release and add the duplicate case to the oracle.', 'Release because p95 is the only performance criterion.', 'Drop duplicate cases from both test samples.'], 0, 'A change that alters required output fails correctness regardless of latency.'),
    ],
  },
};

export function unitAssessment(id) {
  return { id: id + '-assessment', ...unitAssessments[id] };
}

export const capstone = {
  id: 'station-dashboard-capstone',
  title: 'Capstone: Optimise the station dashboard',
  description: 'Use the seven-step workflow to evaluate one performance change. Scored questions assess interpretation. Use the criteria below to review your reproducibility package.',
  task: `Use the runnable station lookup fixture from Reproducible benchmarks or the SQLite fixture from Database queries. Extend it with an explicit duplicate policy, late updates, hits, misses and at least two tenants with overlapping station identifiers. Record the fixture or generator so someone else can replay it.

1. Define the result and timing boundaries, offered workload and a latency and error budget. Choose whether the task represents a one-shot index build or an always-on service.
2. Run and retain the baseline. Use a scheduled arrival sequence for a service. Account for all arrivals, admitted work, completions and failures. Hold input, initial cache state, configuration and limits constant between variants.
3. Capture diagnostic evidence for one bottleneck with a profiler, query plan plus timing, or aligned wait spans.
4. Predict what one change will improve, what extra cost it could add, and which observation would disprove your explanation.
5. Implement the change and alternate at least five before/after run pairs. Capture timing outside the profiler for the release comparison.
6. Report p50, p95, sample counts, goodput, errors, observed between-run variation and the trade-off you monitored.
7. Verify ordered results, latest revision, tenant scope and error behaviour against independent expected outputs. Give a release decision and rollback trigger.`,
  criteria: [
    'A clean run can reproduce the exact workload and result oracle from the recorded generator, environment and commands.',
    'The baseline and candidate use the same offered arrivals and measurement definitions, including rejection, error and timeout accounting.',
    'A specific diagnostic observation supports a falsifiable hypothesis and the isolated change addresses that hypothesis.',
    'The report shows raw run pairs, rank convention, sample count, a central paired change and a range or justified uncertainty interval.',
    'The oracle verifies results, ordering, revisions, tenant isolation and failure behaviour separately from timing.',
    'The release decision follows the budgets, acknowledges observed trade-offs and gives a measurable rollback trigger.',
  ],
  questions: [
    scored('performance-contracts', 'requirement', 'Which measurement best fits a requirement on the time to see correct station data?', ['Time spent in the database engine.', 'Time from user action to correct result on screen.', 'Time between CPU samples for the lookup handler.'], 1, 'The user-visible result defines the measurement boundary.'),
    scored('sampling-and-flame-graphs', 'cpu-vs-wait', 'A CPU profile omits database delay, but slow wall traces spend most time awaiting a connection. Which change is best supported for testing?', ['An experiment on pool admission and connection hold time.', 'A replacement for the widest unrelated CPU frame.', 'A smaller profiler sampling interval with the same event.'], 0, 'Connection acquisition is the measured wait. CPU stacks alone do not capture it.'),
    scored('reproducible-benchmarks', 'comparison', 'What supports a claim that a new index helps under a morning burst?', ['One warmed candidate run compared with a cold baseline.', 'One mean across unrelated host and workload configurations.', 'Matched burst replays with raw paired results and equivalent outputs.'], 2, 'The workload and state need to match, with uncertainty and correctness accounted for.'),
    scored('load-and-capacity', 'capacity', 'Goodput plateaus as offered load rises. p95 and drops increase. Which operating target follows?', ['A tested lower load meeting both budgets with headroom.', 'The first point with the largest queue depth.', 'The maximum offered load regardless of errors.'], 0, 'Capacity is the load sustainable within the contract.'),
    scored('performance-case-study', 'correctness', 'A stale cache improves p95 but fails the latest-revision requirement. What should happen?', ['Accept stale reads whenever timing improves.', 'Fix freshness, validate results and rerun the comparison.', 'Report the stale rows as cache misses and release.'], 1, 'The timing advantage is relevant only after the result satisfies the application contract.'),
  ],
};
