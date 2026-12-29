import { lesson } from './lesson.js';
import { sources as s } from './sources.js';

export const diagnosis = [
  lesson({
    id: 'diagnose-and-respond',
    title: 'Diagnose and respond to an incident',
    summary: 'Describe who is affected, then collect evidence that can tell two likely causes apart.',
    outcome: 'Rank plausible causes and document a mitigation with evidence of recovery.',
    minutes: 15,
    prerequisites: ['store-and-query-telemetry', 'queues-and-cascades'],
    concepts: [
      { title: 'Bound impact and establish a timeline', text: 'Start with the affected journey, time of onset, geography or deployment, demand and counts of missing data. Compare a healthy slice with a similarly loaded affected one. A rise after a rollout makes that change a candidate. An independent dependency shift could have started at the same time. Keep the timestamped evidence and the reasoning in an incident record.' },
      { title: 'Pair every hypothesis with a discriminator', text: 'CPU time measures execution on a processor. Elapsed time includes waiting. High CPU time in an application span suggests compute work. A long elapsed span with little CPU suggests waiting or a runtime pause. Rising post-collection heap suggests retention. A client call growing while the remote handler time holds steady shifts attention to queueing, connection setup or transport. A long database span can reflect pool wait, lock wait or query execution. Compare the plan, rows examined and pool occupancy. A fast explicit error across the dependency boundary points toward a different intervention from a slow query.' },
      { title: 'Mitigate, validate and learn', text: 'Appoint a coordinator, an operator for changes and a recorder for decisions when the team size permits. Choose a scoped, reversible mitigation such as rollback or optional-path shedding. Compare user quality and secondary effects before and after under comparable demand. Confirm that telemetry is still arriving. In the review, distinguish the trigger, enabling conditions, contributing evidence and follow-up tasks. Give every action an owner and a date.' },
    ],
    questions: [{ prompt: 'A caller’s span grows from 60 to 260 ms while its paired server span stays at 40 ms. What evidence do you seek next?', answer: 'The additional 200 ms lies outside the measured remote handler. Examine client-side admission and connection timings, transport evidence and whether the two spans align. Slow database execution is a weaker hypothesis until those boundaries are checked.' }],
    check: ['discriminator', 'Which evidence best separates blocked dependency calls from CPU-bound handler work?', ['Aggregate request count alone', 'Service response codes alone', 'Paired spans and handler CPU versus elapsed time'], 2, 'Local CPU time and downstream durations show distinct places where elapsed time can go.'],
    sources: [s.diagnosis, s.use, s.monitoring],
  }),
  lesson({
    id: 'probes-and-synthetic-tests',
    title: 'Probes, synthetic journeys and failure exercises',
    summary: 'Separate a process being alive from users getting the result they need, and test both under a controlled failure.',
    outcome: 'Specify a probe at the appropriate boundary and compare expected and measured outcomes during a local drill.',
    minutes: 15,
    prerequisites: ['diagnose-and-respond', 'recovery-and-backups'],
    concepts: [
      { title: 'Choose the action that follows a probe', text: 'A **liveness** check asks whether the process should continue running. A **readiness** check asks whether it should receive new traffic. A **startup** check allows startup to complete before normal periodic checks apply. A Kubernetes **pod** groups one or more containers that run together. The **kubelet**, the agent on the node, kills a container that reaches the liveness failure threshold and applies its restart policy. A **Service** gives clients a stable endpoint for a set of pods. A readiness failure removes the pod from ordinary Service traffic. A process can be live while draining or warming up. Coupling liveness to a shared slow dependency can restart healthy processes and amplify a fault.' },
      { title: 'Measure an entire path', text: 'A **synthetic monitor** runs a controlled transaction, for example opening a page from a known client and checking that a current reading appears. It provides evidence during quiet periods and from known locations. **Real-user monitoring (RUM)** collects permitted measurements from actual client sessions and can expose browser, device and network differences. Its coverage depends on who receives and sends the instrumentation. A page that fails before measurement can leave no event. Compare real and synthetic coverage with edge traffic.' },
      { title: 'Exercise one failure with a known expected result', text: 'Define steady-state behaviour, the smallest local fault, a fixed demand trace, an observation window and a stop condition. Map the station reading store and optional metadata overlay to user outcomes. Delay the reading store to test the deadline and surface an explicit unavailable reading if retrieval cannot finish. In a second run, fail selected overlay calls while requiring the current reading to remain available and the UI to show the degraded state. Capture fault start, user impact, partial-service evidence and recovery. Restore the baseline between runs and verify the health probe behaviour separately.' },
    ],
    questions: [{ prompt: 'A pod is warming a cache and can answer its health endpoint, but normal requests would exceed their deadline. Which signal should restrict traffic?', answer: 'Readiness should remain false until the pod can meet its admission condition. Startup covers the startup phase when appropriate, and liveness should avoid restarting an otherwise healthy warming process.' }],
    check: ['experiment', 'Which measurement provides the strongest evidence that a local metadata failure preserved the intended user outcome?', ['The process health endpoint alone', 'A synthetic journey that verifies the fresh reading and degradation marker', 'A count of completed metadata calls'], 1, 'The journey tests both the required function and the documented degraded state.'],
    sources: [s.k8s, s.monitoring, s.web, s.test],
  }),
];

export const deployment = [
  lesson({
    id: 'telemetry-for-apps-and-platforms',
    title: 'Telemetry across applications and runtimes',
    summary: 'Follow one slow request through the browser, app, language runtime and infrastructure.',
    outcome: 'Choose one measurement per boundary and explain what each can establish about a slow reading.',
    minutes: 24,
    prerequisites: ['probes-and-synthetic-tests', 'collect-and-sample'],
    concepts: [
      { title: 'Follow the journey across the browser boundary', text: 'Pair edge request metrics with a real-user monitoring (RUM) event for a displayed fresh reading. Largest Contentful Paint measures a loading milestone, Interaction to Next Paint estimates interaction responsiveness, and Cumulative Layout Shift describes visual instability. These Core Web Vitals support broad browser diagnosis. A station-specific event still needs its own success and freshness criteria. Compare distributions by bounded device or connection groups and control payload size, access and collection rate.' },
      { title: 'Separate Java application, runtime and host evidence', text: 'For an application on a Java virtual machine (JVM), pair request timings with allocation rate, live heap after garbage collection, pause duration and host CPU utilisation. A rising heap during a normal allocation cycle is expected. Compare equivalent post-collection points for retention. Java Flight Recorder (JFR) records runtime events subject to settings. In Java Development Kit 21, inspect a recording named `sample.jfr` with `jfr summary sample.jfr`. Run `jfr view all-views sample.jfr` to display all the predefined views. Compare instrumented and reference runs to measure observer overhead.' },
      { title: 'Interpret container constraints at their boundary', text: 'In Kubernetes, separate container CPU demand and throttling, memory use and limits, pod readiness and restart events, and node pressure. A container can be throttled while the node appears underused. Joining a deployment revision and bounded workload identity with per-pod investigation helps distinguish fleet changes from individual restarts. A node-level Collector agent can receive workload telemetry and forward to an authenticated gateway. Preserve the minimum service identity needed for this join.' },
    ],
    examples: [
      { title: 'Choose one platform and interpret its evidence', text: `Each of the four evidence sets below is small and timestamped (UTC, 3 December 2026). Interpret one in depth, or read all four. For Kubernetes evidence, the optional refresher [Pods, probes and readiness](#course/containerization/pods-and-probes) explains probes and restarts.` },
      { title: 'Browser evidence: a release with an unchanged edge', text: `| Time | Source | Observation |
| --- | --- | --- |
| 07:55 | Real-user monitoring | Median interaction delay 180 ms |
| 08:00 | Deploy log | Frontend release v42 |
| 08:05 | Edge request metric | p95 still 90 ms |
| 08:05 | Real-user monitoring | Median interaction delay 340 ms |

The edge p95 stayed at 90 ms for the measured population. The browser timing rose after the frontend release. Inspect browser work such as main-thread script, then compare a matched requests cohort to check whether the edge aggregate hid a smaller group’s slowdown. Next, replay the same interaction on a controlled device and compare v41 with v42.` },
      { title: 'Application server evidence: one slow request', text: `| Time | Event | Elapsed since the previous event |
| --- | --- | ---: |
| 09:10:01.200 | Request received | |
| 09:10:01.210 | Handler starts | 10 ms |
| 09:10:01.230 | Metadata call starts | 20 ms |
| 09:10:01.430 | Metadata call times out | 200 ms |
| 09:10:01.440 | Response 504 sent | 10 ms |

The request took 240 ms. The handler was active for 20 ms before the metadata call, after 10 ms in the worker queue. Another 200 ms elapsed through the metadata timeout. Start with the dependency trace to investigate that interval. Use a CPU profile if the handler interval warrants it.` },
      { title: 'Java runtime evidence: heap after collection', text: `| Time | Live heap after collection (MB) | Longest pause (ms) | Request p95 (ms) |
| --- | ---: | ---: | ---: |
| 10:00 | 410 | 12 | 110 |
| 10:10 | 520 | 15 | 112 |
| 10:20 | 640 | 40 | 150 |
| 10:30 | 760 | 95 | 230 |

The request rate was steady at 50 requests/s. The post-collection heap grows by about 110 to 120 MB every 10 min, which points to more live memory remaining after collection. Pauses lengthen and p95 rises. The observations support investigation of retention. Record a Java Flight Recorder capture and compare live objects before concluding that a leak exists.` },
      { title: 'Kubernetes evidence: a throttled container', text: `| Time | Source | Observation |
| --- | --- | --- |
| 11:02:10 | Container metrics | CPU use 198 millicores against a 200 millicore limit |
| 11:02:10 | Container metrics | 45% of scheduler periods throttled |
| 11:02:10 | Node metrics | Node CPU 30% |
| 11:03:00 | Pod status | Ready = false for 20 s |
| 11:03:20 | Pod status | Restart count 0 |

The container used 198 ÷ 200 = 99% of its CPU limit. Throttling was recorded in 45% of periods even though the node was mostly idle. The Pod briefly lost readiness with zero recorded restarts. These observations alone cannot tell us why. Check probe events to see whether responses timed out, then compare under the same load with an adjusted limit.` },
    ],
    questions: [{ prompt: 'The edge request p95 stays at 90 ms, but median browser interaction timing worsens after a frontend release. Where do you look?', answer: 'Use permitted browser measurements and a controlled interaction replay. Check main-thread work and the time to present the updated view. The edge p95 measures another population and excludes the browser work around the response.' }],
    check: ['boundary', 'Which evidence most directly tests memory retention in an otherwise comparable JVM workload?', ['Heap levels at equivalent post-collection points', 'The browser’s layout shift count', 'The mean age of successful database queries'], 0, 'Post-collection observations reduce variation from normal allocation cycles. Compare steady workload and examine live-object evidence before assigning a cause.'],
    sources: [s.web, s.java, s.k8s, s.collectorResilience, s.use],
  }),
  lesson({
    id: 'telemetry-for-jobs-and-isolated-networks',
    title: 'Telemetry for HPC and restricted networks',
    summary: 'Choose evidence you can keep locally when jobs or sites cannot send everything to a central store.',
    outcome: 'Design a job-level health contract and a bounded offline telemetry path.',
    minutes: 15,
    prerequisites: ['telemetry-for-apps-and-platforms', 'store-and-query-telemetry'],
    concepts: [
      { title: 'Measure the job and its output', text: 'In high-performance computing (HPC), a healthy node may host a late or incorrect job. Track scheduler wait, runtime, completion by deadline, failures and retries, plus validated output. Slurm’s `sacct --format=JobID,State,Elapsed,ExitCode,MaxRSS` reports job or job-step accounting when configured. MaxRSS reflects the maximum resident set size across tasks for the reported step, subject to the collection implementation. Inspect step scope and missing values. Compare like job classes and keep job identifiers out of per-job metric label sets with unbounded churn.' },
      { title: 'Make gaps explicit in a disconnected network', text: 'A restricted site may keep a local store and forward a minimal allowlisted summary via approved channels. Budget bounded local buffering, encryption and access control, expiry, and a policy for what to discard first. Carry source timestamps, site identity at approved granularity, and sequence or batch metadata sufficient to detect gaps and duplicates. Measure the age of the latest accepted data. Record offline intervals as unknown at the remote dashboard and retain local indications of actual service health.' },
      { title: 'Budget collector overhead and lag', text: 'On a short scientific kernel, exporter activity can distort measured runtime. Compare equivalent runs with and without the proposed instrumentation. Use job-end aggregation where it fits, sample verbose events, and reserve full traces for diagnostics when the overhead is acceptable. Estimate a buffer from arrival volume and maximum disconnection, then check drain capacity and disk contention. Test expiry and delayed delivery using a bounded local fixture.' },
    ],
    questions: [{ prompt: 'An isolated monitor buffers 200 records/s at 300 B each. How much raw space does 20 min require?', answer: 'Use 1,200 s. Volume is $200 \\times 300 \\times 1{,}200=72{,}000{,}000$ B, or 72 MB raw. Allow for metadata, operational headroom, and bursts when testing the actual buffer.' }],
    check: ['offline', 'A gateway sees no job reports for 15 min during a site link outage. What can its remote dashboard conclude?', ['Every job succeeded', 'The remote job outcome is unknown for that interval', 'Every job failed on the compute nodes'], 1, 'The transport gap establishes loss of remote visibility. Local accounting can later establish job outcomes and event timing.'],
    sources: [s.slurm, s.collectorResilience, s.privacy, s.storage],
  }),
  lesson({
    id: 'reliability-evidence',
    title: 'Build before-and-after reliability evidence',
    summary: 'Use the same workload before and after a change to check both user outcomes and whether the evidence explains them.',
    outcome: 'Give a reproducible release decision supported by aggregate, trace, log and recovery evidence.',
    minutes: 16,
    prerequisites: ['telemetry-for-jobs-and-isolated-networks', 'capacity-and-degradation', 'burn-and-alerting'],
    lab: 'traces',
    labOptions: { initialScenario: 'dependency' },
    labPrompt: 'Compare the Dependency error trace before and after mitigation. Find the changed status and the explicit degraded-mode event.',
    labModelNote: 'Timings and fields are deterministic model outputs. Use the downloaded case to compare the whole population against a separate expected-results file.',
    concepts: [
      { title: 'Hold the workload and oracle fixed', text: 'Use the same 100 eligible station lookups, offered schedule and 250 ms deadline in baseline and intervention runs. A request must return the expected reading to be good. Optional overlay absence is allowed only when explicit. The fixture oracle lists expected aggregate results and the values returned for each station. Keep it independent of the model. Compare the same request IDs and the same offered rate across runs.' },
      { title: 'Use the same user symptom to test different causes', text: 'The station case seeds 20 affected requests per scenario. Both excess computation and memory pressure slow the start phase. In the first case the processor spends more time computing. In the second there is a longer pause and the amount of memory held by the process rises. Network delay widens the gap between the metadata client and handler durations. Database scan inflates rows examined and database duration. An optional dependency error returns quickly and reduces correctness. Compare the exemplar spans and named log event with the separate resource sample for the matching time window, then check a healthy control and score the request-level objective. The replay uses a fixed 400 ms request interval and demonstrates individual delays, so use the queue lab for saturation under concurrent load.' },
      { title: 'Set an evidence boundary for the release', text: 'A correct mitigation restores the reading and deadline in this fixture, and the dependency fallback shows an explicit overlay-unavailable state. Report denominators, all-request latency including fast errors, and outcomes by cause. Show whether the suspected signal moved with the intervention. Record rollback conditions, alert ownership and post-change checks. Logical time gives reproducible comparisons. A real release additionally needs representative measurement, transport and runtime validation and a checked recovery path.' },
    ],
    questions: [{ prompt: 'The dependency scenario returns failures faster than the baseline. What evidence tells you that the change hurt the service?', answer: 'Compare exact response outcomes and correct readings within the deadline. The failed attempts enter the eligible denominator and reduce the good share even though their measured duration is short. Review the correlated dependency error event.' }],
    check: ['oracle', 'What makes the intervention evidence reproducible?', ['Change demand and accept a lower p95', 'Use matching offered demand and compare externally specified results plus the changed signals', 'Treat every fast response as a correct reading'], 1, 'Matched inputs isolate the proposed change and the oracle independently checks expected output.'],
    sources: [s.diagnosis, s.slo, s.test],
  }),
];
