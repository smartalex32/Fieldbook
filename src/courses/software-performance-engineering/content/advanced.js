import { lesson } from './lesson.js';
import { code, javaExample, webExample } from './examples.js';
import { devtools, jfr, launch, loadModels, modelling, react, sqlite, systems, vitals } from './sources.js';

export const interactiveRuntimes = [
  lesson({
    id: 'startup-and-warmup', title: 'Startup, JVM warm-up and JFR', minutes: 24, illustration: true,
    summary: 'Separate process launch, readiness, first-use latency and steady state.',
    outcome: 'Record a Java Flight Recorder profile and distinguish warm-up effects from steady work.',
    prerequisites: ['allocations-gc-and-leaks', 'reproducible-benchmarks'],
    concepts: [
      { title: 'Startup has several endpoints', text: 'Measure process launch to readiness and to the first successful response separately. Loading modules, initialising configuration, allocating caches and opening pools can happen before or after a ready signal. Shifting work to the first request moves the cost. For steady state, choose a declared warm-up and analyse the measured phase separately.' },
      { title: 'A JVM adapts to observed execution', text: 'HotSpot can collect execution profiles, compile frequently executed methods at different tiers, inline calls, and deoptimise code if assumptions fail. Class loading, compilation, caches and GC can all change timing over a process lifetime. Use fresh processes for cold measurements and state how warm-up was chosen.' },
      { title: 'Record first, interpret event coverage', text: 'Java Flight Recorder (JFR) records configured JVM and application events. Inspect event counts before interpreting lack of activity. Compare execution samples, compilation and GC events with the batch timeline. Recording configuration and startup overhead can change the measurement, so use independent unprofiled trials for the final timing.' },
    ],
    examples: [{ title: 'Record repeated Java batches', text: 'Save as Warmup.java. The checksum is 350,000,000 per batch because 50,000 terms contain 6,250 complete cycles of 0 through 7 and there are 2,000 calls. Use the JDK 21 commands below, which request compilation events even for short compiles. In the output look for Warmup.sum or Warmup.main and note whether the GC event count is zero. The batch timings start inside main. To measure process startup, use an external monotonic boundary.' + code('java', javaExample) + code('sh', 'javac Warmup.java\njava "-XX:StartFlightRecording=filename=warmup.jfr,settings=profile,dumponexit=true,jdk.Compilation#enabled=true,jdk.Compilation#threshold=0ms" Warmup\njfr summary warmup.jfr\njfr print --events jdk.Compilation,jdk.GarbageCollection warmup.jfr') }],
    applications: '**Choose the performance population.** For a short-lived command, fresh process time may dominate. For an always-on service, record both deployment readiness and steady-state contention. Label JVM build, flags, collector, heap settings and cache state.',
    questions: [{ prompt: 'The first response takes 600 ms and warmed responses take 40 ms. Which number fits a cold-triggered job budget?', answer: 'Measure from trigger to first successful completion on fresh processes. If the 600 ms starts at first dispatch, add any pre-dispatch startup time that is inside the trigger-to-completion contract.' }],
    check: ['warmup', 'Which procedure tests process cold-start performance?', ['Use the fastest batch in a warmed JVM.', 'Reuse a warmed process for every trial.', 'Launch fresh processes and time to a declared readiness or success endpoint.'], 2, 'Cold startup concerns the initial path experienced before state and code become warm.'],
    sources: [launch, jfr, systems('§5.3, pp. 182–185 and Ch. 12, Benchmarking')],
  }),
  lesson({
    id: 'browser-rendering-and-vitals', title: 'Browser rendering and Core Web Vitals', illustration: true, minutes: 24,
    summary: 'Use DevTools to attribute frontend delays and interpret loading, interaction and stability metrics.',
    outcome: 'Record a browser interaction trace and distinguish processing duration from interaction delay.',
    prerequisites: ['blocking-and-async', 'startup-and-warmup'],
    concepts: [
      { title: 'The main thread shares the frame budget', text: 'Input handlers, JavaScript, style and layout can contend for the main thread. Painting and compositing contribute to presentation, and some work can run elsewhere. Reading geometry after a layout-affecting DOM write can force synchronous layout. Batch reads and writes where their dependencies allow.' },
      { title: 'Core Web Vitals describe different effects', text: 'Largest Contentful Paint (LCP) represents visible loading, Interaction to Next Paint (INP) measures interaction responsiveness over a visit, and Cumulative Layout Shift (CLS) tracks unexpected layout instability. Google’s good thresholds are LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1, evaluated at the 75th percentile of the field population segmented by device class.' },
      { title: 'Read a trace at the interaction boundary', text: 'Inspect an interaction’s input delay, processing time and presentation delay. Select the main-thread entry and use its call tree or bottom-up view to identify work; compare traces with the same device, CPU configuration, page data and interaction. Local DevTools evidence explains a scenario. Field reports test the population target.' },
    ],
    examples: [{ title: 'Record and compare two DOM update paths', text: 'Open this local HTML file in Chrome. In DevTools open Performance, record, click one button, stop, then repeat for the other button. Inspect the interaction and Layout entries on the Main track. Both paths verify the same width sum for the same width. Alternate the first mode across fresh page loads to avoid order bias.' + code('html', webExample) }],
    applications: '**Locate the delay before changing the code.** An input delayed by an unrelated long task needs a different fix from an expensive handler. Large images can hurt loading or cause layout shifts without making handler CPU time large.',
    questions: [{ prompt: 'An interaction waits 40 ms, runs handlers for 30 ms, then waits 20 ms for presentation. What is its interaction latency?', answer: 'Under these sequential intervals it is 40 + 30 + 20 = 90 ms. This is one interaction duration. A field INP aggregate requires the visit and population procedure.' }],
    check: ['field', 'Which evidence tests the Core Web Vitals field target for mobile users?', ['One mobile-emulated trace of the fastest click.', 'The 75th percentile of the relevant mobile field measurements.', 'The average handler duration in a local Node benchmark.'], 1, 'Local scenarios are diagnostic. The recommended target is evaluated across the field population using p75.'],
    sources: [devtools, vitals],
  }),
  lesson({
    id: 'react-rendering', title: 'React rendering and JavaScript work',
    summary: 'Use React and browser profiles to distinguish render costs from browser and network costs.',
    outcome: 'Test a targeted React optimisation and check data updates, keyboard behaviour and browser presentation.',
    prerequisites: ['browser-rendering-and-vitals'],
    concepts: [
      { title: 'Work can start above the visible component', text: 'State changes cause React to evaluate affected component trees. Look for state placed too high, unstable object or callback identity, expensive derived data and unbounded lists. A smaller subtree or windowed list can reduce work. Windowing must preserve keyboard focus, item identity and access to the full data set.' },
      { title: 'Use the measure that answers the question', text: 'React’s Profiler onRender callback reports actualDuration for rendering that update and baseDuration as an estimate of the subtree render cost without optimisation. Use repeated comparable commits and account for instrumentation overhead. Production deployments require the profiling-enabled build for production profiling.' },
      { title: 'Optimise after you locate cost', text: 'Memoisation can avoid repeated pure computation when inputs have stable identities. Creating an object anew each render can invalidate identity-based caching. Browser layout or presentation may still dominate the wall time. Preserve functional tests and confirm the whole interaction in a normal production build.' },
    ],
    examples: [{ title: 'Instrument an existing dashboard subtree', text: 'In a React project import Profiler and wrap the readings subtree. On a fixed fixture, set a starting filter and then apply a different filter as the measured transition. Restore the starting filter before every recorded trial, and repeat the same transition after narrowing the state update. Compare equivalent committed updates and record the browser interaction separately.' + code('jsx', 'import { Profiler } from "react";\n\nexport function ProfileReadings({ children }) {\n  return (\n    <Profiler id="Readings" onRender={(id, phase, actual, base) => {\n      console.table({ id, phase, actualMs: actual, baseMs: base });\n    }}>\n      {children}\n    </Profiler>\n  );\n}') }],
    applications: '**Test list identity.** After memoisation or windowing, change filters and sort order, edit a reading and navigate with the keyboard. Check that the right row updates and stays associated with the correct stable key.',
    questions: [{ prompt: 'The React profile shows 5 ms actualDuration but the browser trace shows 80 ms from input to paint. Where can the remaining delay occur?', answer: 'Input queueing, handler work outside rendering, DOM updates, style/layout, painting and presentation can contribute. Compare the interaction phases in the browser trace.' }],
    check: ['both', 'Which pair of measurements could validate a memoisation change?', ['React render duration and the browser input-to-paint trace.', 'Bundle file count and one idle-network measurement.', 'Total heap size and the database connection count.'], 0, 'The React metric tests the local change, and the browser trace tests its effect on actual interaction latency.'],
    sources: [react, devtools],
  }),
];

export const loadAndRelease = [
  lesson({
    id: 'load-and-capacity', title: 'Load testing and capacity', illustration: true, minutes: 22,
    summary: 'Match an arrival model to a workload and find its SLO-compliant capacity.',
    outcome: 'Estimate a sustainable load from a rate sweep with latency, goodput and failures.',
    prerequisites: ['batching-and-backpressure', 'database-query-plans'],
    lab: 'queue', labOptions: { initialSpacing: 5 }, labPrompt: 'Start with arrivals every 5 ms. Reduce the spacing and compare admitted p95 and rejected requests.',
    labModelNote: 'A deterministic queue illustrates overload. Use a representative workload and a sustained steady window to establish real capacity.',
    concepts: [
      { title: 'Open arrivals and closed users', text: 'An **open** test schedules arrivals independently of the server’s replies. A **closed** test with a fixed client population starts the next iteration after the previous one finishes and may add think time. Closed workloads can reflect interactive usage. Using a closed driver to infer open-load tails can hide arrivals that would have happened during a stall, a form of coordinated omission.' },
      { title: 'Find the operating point', text: 'Sweep offered rate at fixed workload mix and capacity. Record goodput, errors, utilisation, queue depth and latency distributions over sustained intervals. Check that the generator achieved its schedule. The sustainable operating point is limited by the first violated contract, and capacity planning includes headroom for bursts and failover.' },
      { title: 'Apply Little’s law with one boundary', text: 'In stable long-run flow, $L=XW$ relates mean in-system count $L$, throughput $X$ in jobs/s and mean time $W$ in seconds. Use the same population and system boundary for all three. At 100 completed lookups/s and 0.080 s mean residence time, 8 lookups are in the system on average. Do not substitute p95 for the mean.' },
    ],
    examples: [{ title: 'Select capacity by the requirement', text: 'At 80, 100 and 120 offered requests/s, the observed goodput is 80, 99.5 and 109/s, p95 is 70, 130 and 280 ms, and errors are 0%, 0.5% and about 9.2%, respectively. With p95 ≤ 150 ms and errors < 1%, 100/s is the highest passing rate tested. Repeat around the boundary and reserve headroom.' }],
    applications: '**Account for missed scheduled arrivals.** Log planned and actual starts, achieved rate and missed iterations. A generator that falls behind or waits for the server changes the workload. Record failures even when throughput and tail charts omit them.',
    questions: [{ prompt: 'Under stable flow, a service completes 200 requests/s with 25 ms mean residence. What mean in-flight count follows?', answer: 'Multiply 200/s by 0.025 s to obtain a mean of five requests. The two measures must describe the same population inside the same boundary.' }],
    check: ['arrivals', 'Which setup tests tolerance for external arrivals that continue through a slowdown?', ['A fixed user who resubmits immediately after a reply.', 'A fixed pool with no record of missed starts.', 'An independent arrival schedule with start and drop accounting.'], 2, 'Independent scheduling represents the offered work during a stall. Start and drop counters reveal generator or admission limits.'],
    sources: [loadModels, modelling, systems('§2.7, pp. 69–72 and Ch. 12, Benchmarking')],
  }),
  lesson({
    id: 'regression-and-tradeoffs', title: 'Performance regressions and release decisions',
    summary: 'Use repeatable performance gates and make resource and correctness trade-offs visible.',
    outcome: 'Define a regression gate with a practical effect threshold and evidence for adjudicating noisy trials.',
    prerequisites: ['load-and-capacity', 'react-rendering'],
    concepts: [
      { title: 'Separate fast signals and release evidence', text: 'Use stable CI fixtures to detect changes in algorithmic work, payload bytes or query count. Use controlled performance runners for wall-time gates. Document reference commit, environment, repetition and tolerance. Check aged caches, data growth and representative devices before release.' },
      { title: 'Define a rule before testing', text: 'Choose a practical effect size, such as a p95 increase of more than 10 ms, and a repeat protocol. Keep run-level data, so a repeated large shift can be distinguished from one noisy observation. Compare under matched offered load and equivalent success rates. A new baseline should be intentional and reviewable.' },
      { title: 'Treat regressions as multi-metric changes', text: 'Reducing p95 by adding memory, raising cost or lowering freshness is a trade-off. Include the resources and guarantees named in the contract. Validate correctness separately. Canary acceptance can use the same symptom metrics with a rollback threshold and comparable workload segments.' },
    ],
    examples: [{ title: 'Apply a paired gate', text: 'Three independent A/B pairs show p95 changes of +1, +13 and +14 ms. A predeclared gate that blocks when the median rises more than 10 ms blocks at +13 ms. Record the range [+1, +14] ms, and inspect for host contention and workload mismatch before attributing the result to the patch.' }],
    applications: '**Record a rollback trigger.** If a cache change meets latency and cost goals, watch revision lag and error rates in the canary. Keep the previous behaviour available until field evidence supports the decision.',
    questions: [{ prompt: 'A release lowers p95 by 20 ms but raises errors from 0.2% to 1.4%. The budget allows at most 1%. What is the decision?', answer: 'The candidate fails the error budget. Investigate the source of failures and repeat under matched load before release. The lower p95 is conditional on the chosen success population.' }],
    check: ['noise', 'What is the most useful result for investigating a 2 ms CI regression on a noisy host?', ['A repeated paired comparison with host evidence and a practical threshold.', 'A new baseline chosen from the best candidate run.', 'An isolated absolute duration from a single trial.'], 0, 'Paired repetitions and host evidence make drift and effect size visible.'],
    sources: [modelling, systems('§2.8, pp. 73–76 and Chs. 12 and 16')],
  }),
  lesson({
    id: 'performance-case-study', title: 'Case study: a slow station dashboard', minutes: 22,
    summary: 'Run the seven-step workflow from a synthetic baseline to a justified release decision.',
    outcome: 'Produce a diagnosis, test a falsifiable change and report result and correctness evidence.',
    prerequisites: ['regression-and-tradeoffs'],
    concepts: [
      { title: 'State the requirement and baseline', text: 'The dashboard must render p95 ≤ 150 ms for 100 offered lookups/s with <1% errors and display the right station’s latest committed revision. Baseline under the target workload is p95 205 ms, 0.4% errors and 3 MiB/s allocated in the service. Record the client distribution and trace selected slow responses across the client, service and store.' },
      { title: 'Diagnose and predict', text: 'Aligned slow-request spans show repeated database query round trips. CPU stacks are widely distributed. Hypothesise that a bulk station lookup with equivalent filtering removes 19 of 20 round trips in this request path. Predict a falling database wait subtotal with equivalent results. Consider a larger single response or more database work as possible countereffects.' },
      { title: 'Change, measure and verify', text: 'Implement the bulk query without changing cache expiry, schema or arrival schedule. Run the same fixture after the change. Record request count, p95, goodput, errors and resource use. Assert the same ordered station rows, revision, tenancy and error behaviour, including empty, missing and cross-tenant lookups.' },
    ],
    examples: [{ title: 'Interpret a synthetic report', text: 'Three matched runs move p95 from [201, 205, 210] ms to [138, 140, 143] ms. Paired reductions are [63, 65, 67] ms. With 0.4% errors and passing output checks, these runs pass the stated contract. Report the range of paired improvements and the cost of the larger bulk response. A synthetic report is practice for an actual reproducibility package.' }],
    applications: '**Escalate a failed prediction.** If the query count drops without a drop in request latency, check database time, response size and rendering on comparable traces. Update the hypothesis rather than declaring success from the proxy metric.',
    questions: [{ prompt: 'After batching, a tenant with no readings receives a neighbouring tenant’s result. Can the p95 improvement support release?', answer: 'The candidate fails the identity and authorisation contract. Fix the query’s tenant scope, add this fixture to the correctness suite and repeat the matched measurements.' }],
    check: ['cause', 'Which evidence supports the round-trip diagnosis?', ['Only a smaller average payload after the change.', 'Fewer query spans and less aligned wait under matched load.', 'Only higher CPU utilisation before release.'], 1, 'The change and diagnosis predict fewer query spans and less wait on the slow path. End-to-end and correctness results still belong in acceptance.'],
    sources: [sqlite, modelling, systems('§2.5, pp. 40–61 and Ch. 16, Case Study')],
  }),
];
