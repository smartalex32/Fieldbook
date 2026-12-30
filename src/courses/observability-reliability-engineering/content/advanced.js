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
    intuition: 'The phone waits longer after an update. Is the remote service doing more work?',
    conceptFigures: {
      'Bound impact and establish a timeline': 'matched-slices',
      'Pair every hypothesis with a discriminator': ['handler-gap','same-latency'],
      'Mitigate, validate and learn': 'incident-clock',
    },
    lab: 'call-gap',
    labPrompt: 'Hold the client at 260 ms. Increase handler time. How much delay remains outside it?',
    concepts: [
      { title: 'Bound impact and establish a timeline', text: 'Write down which task failed, where and when. Reduce harm as soon as you safely can. Diagnosis continues after mitigation. Check how many requests arrived and how many records are missing. Match a group seeing the fault to one under similar demand without it. If delays began just after an update, the update is one possible cause. A service it calls may have changed at the same time. Keep the times, observations and your reasoning together.' },
      { title: 'Pair every hypothesis with a discriminator', text: 'A useful check separates two possible causes. This is called a discriminator. Processor time, also called CPU time, measures execution. Elapsed time includes waiting. High CPU time in an application span suggests compute work. A long elapsed span with little CPU suggests waiting or a runtime pause. More memory left in use after each clean-up suggests that the program is keeping objects longer. A client call growing while the remote handler time holds steady shifts attention to queueing, connection setup or transport. A long database span can reflect pool wait, lock wait or query execution. Check the database’s plan for finding rows, the number it read and how many connections were busy. A fast explicit error across the dependency boundary points toward a different intervention from a slow query.' },
      { title: 'Mitigate, validate and learn', text: 'If a safe, reversible change can reduce harm now, make it before you know the cause. Save the evidence first if that is quick. When the team is large enough, appoint a coordinator, an operator for changes, a communicator to keep people informed and a recorder for decisions. Choose a small change you can undo, such as restoring the previous release or turning off the optional map. Compare correct readings, response times and side effects under similar demand. Confirm that telemetry is still arriving. In the review, distinguish the trigger, enabling conditions, contributing evidence and follow-up tasks. Give every action an owner and a date.' },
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
    intuition: 'A green health light stays on during a failed search. What did the light actually test?',
    conceptFigures: {
      'Choose the action that follows a probe': 'warm-reader',
      'Measure an entire path': 'blind-session',
      'Exercise one failure with a known expected result': 'controlled-fault',
    },
    lab: 'journey-check',
    labPrompt: 'The overlay is failing. Switch on fallback, then delay the reading itself. Which requests still pass?',
    concepts: [
      { title: 'Choose the action that follows a probe', text: 'A **probe** checks one condition. A **liveness** check asks whether the process should continue running. A **readiness** check asks whether it should receive new traffic. When configured, a **startup** probe must succeed before the liveness and readiness checks begin. A Kubernetes **Pod** groups one or more containers that run together. The **kubelet**, the agent on the node, kills a container that reaches the liveness failure threshold and applies its restart policy. A **Service** gives clients a stable endpoint for a set of pods. A readiness failure removes the pod from ordinary Service traffic. A process can be live while draining or warming up. Coupling liveness to a shared slow dependency can restart healthy processes and amplify a fault.' },
      { title: 'Measure an entire path', text: 'A **synthetic journey** repeats a known user task and checks its result. A monitor might open the page from a test phone and check that a current reading appears. It provides evidence during quiet periods and from known locations. **Real-user monitoring (RUM)** collects permitted measurements from actual client sessions and can expose browser, device and network differences. Its coverage depends on who receives and sends the instrumentation. A page that fails before measurement can leave no event. Compare real and synthetic coverage with edge traffic.' },
      { title: 'Exercise one failure with a known expected result', text: 'Use an isolated test service. Record a normal run. Choose a fixed request schedule, one small fault, a time limit and a reason to stop early. The reading is required. The map layer, or overlay, is optional. Delay the reading store to test the deadline and surface an explicit unavailable reading if retrieval cannot finish. In another run, fail every fifth overlay call. Test a **fallback**, an alternative response that keeps the current reading and tells the user the map is missing. Capture fault start, user impact, partial-service evidence and recovery. Restore the baseline between runs and verify the health probe behaviour separately.' },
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
    intuition: 'Visitors say the page feels slower. The server’s chart has barely moved.',
    conceptFigures: {
      'Follow the journey across the browser boundary': 'browser-shift',
      'Separate Java application, runtime and host evidence': ['post-collection', 'timeout-track'],
      'Interpret container constraints at their boundary': 'throttled-periods',
    },
    concepts: [
      { title: 'Follow the journey across the browser boundary', text: 'Compare requests seen at the service entrance, or edge, with real-user monitoring (RUM) events from phones displaying fresh readings. Largest Contentful Paint measures a loading milestone, Interaction to Next Paint estimates interaction responsiveness, and Cumulative Layout Shift describes visual instability. These Core Web Vitals support broad browser diagnosis. A station-specific event still needs its own success and freshness criteria. Compare distributions by bounded device or connection groups and control payload size, access and collection rate.' },
      { title: 'Separate Java application, runtime and host evidence', text: 'The Java virtual machine (JVM) runs the application. The **heap** is memory the program uses for objects. It normally grows as the program creates objects. Garbage collection reclaims space from objects it can discard. Compare what remains just after each similar clean-up. Check how long the program paused and how busy the machine was. For one slow request also time the waits, including any call that ran out of time. Java Flight Recorder (JFR) records runtime events subject to settings. In Java Development Kit 21, inspect a recording named `sample.jfr` with `jfr summary sample.jfr`. Run `jfr view all-views sample.jfr` to display all the predefined views. Compare instrumented and reference runs to measure observer overhead.' },
      { title: 'Interpret container constraints at their boundary', text: 'In Kubernetes, 1,000 millicores represent one CPU. A container can use its permitted share and have to wait for the next period. This is **throttling**. In this example a single thread has 20 ms of processor time per 100 ms period, equivalent to 200 millicores. Once that time is used up, the thread must wait even if it still has work. Periods and limits depend on the system configuration. The machine running it, called a node, can still be mostly idle. Compare container memory and CPU use against their limits. Check readiness and restart events for each Pod, then compare Pods running the same release. A node-level Collector agent can receive workload telemetry and forward to an authenticated gateway. Preserve the minimum service identity needed for this join.' },
    ],
    examples: [
      { title: 'Choose one platform and interpret its evidence', text: `These are four separate teaching examples. Each uses its own time window on 3 December 2026, in Coordinated Universal Time (UTC). Interpret one in depth, or read all four. For Kubernetes evidence, the optional refresher [Pods, probes and readiness](#course/containerization/pods-and-probes) explains probes and restarts.` },
      { title: 'Browser evidence: a release with an unchanged edge', text: `| Time | Source | Observation |
| --- | --- | --- |
| 07:55 | Real-user monitoring | Median interaction delay 180 ms |
| 08:00 | Deploy log | Frontend release v42 |
| 08:05 | Edge request metric | p95 still 90 ms |
| 08:05 | Real-user monitoring | Median interaction delay 340 ms |

The edge p95 stayed at 90 ms for the measured population. The browser timing rose after the frontend release. Inspect browser work such as main-thread script, then compare a group of similar requests to check whether the edge aggregate hid a smaller group’s slowdown. Next, replay the same interaction on a controlled device and compare v41 with v42.` },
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

The request rate was steady at 50 requests/s. The post-collection heap grows by about 110 to 120 MB every 10 min, which points to more live memory remaining after collection. Pauses lengthen and p95 rises. The observations support checking whether the program is keeping objects it no longer needs. Record a Java Flight Recorder capture and compare live objects before concluding that a leak exists.` },
      { title: 'Kubernetes evidence: a throttled container', text: `| Time | Source | Observation |
| --- | --- | --- |
| 11:02:10 | Container metrics | CPU use 150 millicores against a 200 millicore limit |
| 11:02:10 | Container metrics | 45% of scheduler periods throttled |
| 11:02:10 | Node metrics | Node CPU 30% |
| 11:03:00 | Pod status | Ready = false for 20 s |
| 11:03:20 | Pod status | Restart count 0 |

The container used 150 ÷ 200 = 75% of its CPU limit. Throttling was recorded in 45% of periods even though the node was mostly idle. The Pod briefly lost readiness with zero recorded restarts. These observations alone cannot tell us why. Check probe events to see whether responses timed out, then compare under the same load with an adjusted limit.` },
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
    intuition: 'The field station loses its connection. Did a job finish late, or did its report arrive late?',
    conceptFigures: {
      'Measure the job and its output': 'task-peak',
      'Make gaps explicit in a disconnected network': 'offline-gap',
      'Budget collector overhead and lag': 'buffer-volume',
    },
    lab: 'offline-drain',
    labPrompt: 'Export has resumed at the incoming rate. Double it. When does the buffer empty?',
    concepts: [
      { title: 'Measure the job and its output', text: 'In high-performance computing (HPC), a healthy node may host a late or incorrect job. Track scheduler wait, runtime, completion by deadline, failures and retries, plus validated output. Slurm’s `sacct --format=JobID,State,Elapsed,ExitCode,MaxRSS` reports job or job-step accounting when configured. Resident memory is the part held in physical memory. MaxRSS reports the largest task value recorded for the step, which is one stage of the job. The values available depend on the site’s accounting setup. Check which step you are reading and look for missing samples. Compare similar jobs. Keep individual job identifiers in logs to avoid creating a new series for every job.' },
      { title: 'Make gaps explicit in a disconnected network', text: 'A restricted site may keep records locally and forward only an approved summary. Limit storage, encrypt the records, control access and set an expiry time. Decide what to discard first. Include the original time, an approved site label and a sequence number so the receiver can spot gaps and duplicates. Measure the age of the latest accepted data. Record offline intervals as unknown at the remote dashboard and retain local indications of actual service health.' },
      { title: 'Budget collector overhead and lag', text: 'On a short calculation, sending reports can change the very time you want to measure. Compare equivalent runs with and without the proposed instrumentation. Use job-end aggregation where it fits, sample verbose events, and reserve full traces for diagnostics when the overhead is acceptable. Estimate a buffer from arrival volume and maximum disconnection, then check drain capacity and disk contention. Test expiry and delayed delivery with a small local replay. At 60 kilobytes per second, a link that returns at the same rate has no spare room for older reports.' },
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
    labOptions: { initialScenario: 'dependency' },
    labModelNote: 'Repeating the same settings gives the same example records. Use the downloaded case to compare the whole population against a separate expected-results file.',
    intuition: 'A failed request comes back faster than a good one. Can a speed chart tell you the release worked?',
    conceptFigures: {
      'Hold the workload and oracle fixed': 'fixed-offer',
      'Use the same user symptom to test different causes': 'five-causes',
      'Set an evidence boundary for the release': 'fast-errors',
    },
    lab: 'traces',
    labPrompt: 'In Dependency error, set Inspect span to Metadata handler. Apply mitigation, then switch Inspect span to Reading API. Which event now appears on the root? Has p95 changed?',
    concepts: [
      { title: 'Hold the workload and oracle fixed', text: 'The **oracle** is a separate answer sheet. Keep its expected readings and the request schedule unchanged as you compare runs. Start 100 station lookups, one every 400 ms. Allow 250 ms for a correct reading no more than 60 seconds old. A request must return the expected reading to be good. If the optional map overlay is missing, the user must see a notice. The answer sheet gives expected totals and values for each station. Keep it independent of the model. Compare the same request IDs and the same offered rate across runs.' },
      { title: 'Use the same user symptom to test different causes', text: 'Each fault affects 20 requests, starting at request zero and then every fifth start. Both excess computation and memory pressure slow the start phase. In the first case the processor spends more time computing. In the second there is a longer pause and the amount of memory held by the process rises. Network delay widens the gap between the metadata client and handler durations. Database scan inflates rows examined and database duration. An optional dependency error returns quickly and reduces correctness. Match the log event to its span by identifier. Compare that operation with the separate resource sample for the same time window. Check a healthy request too, then count how many requests passed. The replay uses a fixed 400 ms request interval and demonstrates individual delays, so use the queue lab for saturation under concurrent load.' },
      { title: 'Set an evidence boundary for the release', text: 'In the supplied dependency run, request zero fails with status 503 at 60 ms. Its handler reports metadata_failed at 25 ms. With fallback, the root operation reports overlay_unavailable at 60 ms and returns status 200. The metadata service is still failing. The fallback only protects the reading. A notice tells the user the map overlay is missing. Of 100 requests, 80 passed before and all 100 pass afterwards, including 20 with a notice. Rank 95 stays at 80 ms. Report denominators, all-request latency including fast errors, and outcomes by cause. Show whether the suspected signal moved with the intervention. Record rollback conditions, alert ownership and post-change checks. These are fixed cases, so 100 out of 100 does not show 99.9% reliability. Even with 100 independent real requests and no failures, the true failure rate could still be near 3% at a one-sided 95% confidence limit. Before releasing it, test real clients, network conditions and recovery under representative demand.' },
    ],
    examples: [{ title: 'Repeat the supplied comparison if you have Node.js', text: 'Download the runner, model and expected results from Sources. Save all three together under their original names. From that folder run `node station-replay.mjs dependency before` and `node station-replay.mjs dependency after`. Compare the good count, the missing map overlays and rank 95 with the figures above. Keep the map optional only if users can still see a correct, fresh reading and a clear notice.' }],
    questions: [{ prompt: 'The dependency scenario returns failures faster than the baseline. What evidence tells you that the change hurt the service?', answer: 'Compare exact response outcomes and correct readings within the deadline. The failed attempts enter the eligible denominator and reduce the good share even though their measured duration is short. Review the correlated dependency error event.' }],
    check: ['oracle', 'What makes the intervention evidence reproducible?', ['Change demand and accept a lower p95', 'Use matching offered demand and compare externally specified results plus the changed signals', 'Treat every fast response as a correct reading'], 1, 'Matched inputs isolate the proposed change and the oracle independently checks expected output.'],
    sources: [s.diagnosis, s.slo, s.test],
  }),
];
