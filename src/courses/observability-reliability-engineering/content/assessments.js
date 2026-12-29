import { scored } from './lesson.js';

function assessment(id, title, questions) {
  return { id, title, questions: questions.map(item => scored(...item)) };
}

export const assessments = {
  signals: assessment('signals-review', 'Measure and correlate a user symptom', [
    ['observe-a-service', 'scope', 'Successful API responses still show stale readings. Which pair tests the user goal and helps trace the cause?', ['Browser freshness and the reading-fetch trace', 'Process uptime and CPU clock speed', 'Application status and log volume'], 0, 'Measure freshness where the reading appears and inspect the corresponding request path.'],
    ['time-series-and-instruments', 'bound', 'Four routes, three outcomes and five instances are recorded. What happens if each also emits a unique label for every request?', ['The counter remains limited to 60 series', 'The count grows with distinct request labels', 'The label only changes the scrape interval'], 1, 'Labels are part of a time series identity. Put approved request identifiers on correlated events.'],
    ['structured-logs-and-context', 'context', 'A log arrives late from a downstream service. What best links it to the operation that produced it?', ['Its receiver’s timestamp alone', 'The delay between messages', 'Its propagated trace and span identifiers'], 2, 'The two identifiers provide the operation identity despite delayed observation.'],
  ]),
  'paths-and-distributions': assessment('paths-and-distributions-review', 'Interpret shared distributions and parallel waits', [
    ['latency-distributions', 'threshold', 'Two instances report 60 of 100 and 8 of 10 on time. What share of the 110 requests is on time?', ['70.0%', '61.8%', '68.0%'], 1, 'Add the 68 on-time requests and divide by all 110. The unweighted mean of percentages is 70%.'],
    ['traces-and-dependencies', 'overlap', 'Twenty of 100 otherwise valid requests miss an 80 ms deadline. Their matching trace spends 20 ms in serial work and waits for parallel branches of 70 and 30 ms. Which single change lets these 20 requests finish at or before the deadline?', ['Reduce the 70 ms branch to 60 ms', 'Reduce the 30 ms branch to 20 ms', 'Add a 10 ms deadline to the log collector'], 0, 'The slower branch controls the join. Reducing it to 60 ms makes the elapsed time 80 ms, so the 20 requests can meet the deadline.'],
  ]),
  'telemetry-pipeline': assessment('telemetry-pipeline-review', 'Design a bounded telemetry pipeline', [
    ['collect-and-sample', 'loss', 'After a 10% head sample, an exporter prioritises known failures. Which evidence measures the failure rate across all requests?', ['The exported error trace share', 'The average duration of exported traces', 'Aligned counters for all eligible and all bad outcomes'], 2, 'Head and tail selection limit the trace sample. Complete counters preserve the objective population.'],
    ['store-and-query-telemetry', 'retention', 'An edge recorder covers 100 requests/s. A head sampler retains one 500 B trace record for 10% of requests. At steady rates before overhead, how much raw trace storage is needed for three days?', ['1.296 GB', '12.96 GB', '0.432 GB'], 0, 'The retained rate is 10 records/s. Multiply by 500 B, 86,400 s/day and three days.'],
  ]),
  'service-levels': assessment('service-levels-review', 'Evaluate a service objective and its alerts', [
    ['reliability-and-availability', 'down', 'An alternating model has 49 h mean operating time and 1 h mean restoration time. What time share is available?', ['49.0%', '98.0%', '99.0%'], 1, 'The operating share is 49 h out of 50 h.'],
    ['service-levels-and-budgets', 'overspent', 'A 99.9% objective has 80,000 eligible attempts and 90 bad outcomes. What remains of its budget?', ['10 requests', '80 requests', '−10 requests'], 2, 'The budget permits 80 bad outcomes. Subtract the 90 observed bad outcomes.'],
    ['burn-and-alerting', 'condition', 'For a 99.9% objective, the long burn remains 15× and the latest 1,000 eligible requests include two bad outcomes. What happens to the 14.4× paired fast rule?', ['The fast page condition clears', 'The fast page condition fires', 'The short window is undefined'], 0, 'Short burn is (2/1000) divided by the allowed bad fraction of 0.001, or 2×. The pair requires both windows above threshold.'],
  ]),
  'resilient-operations': assessment('resilient-operations-review', 'Contain overload and verify recovery', [
    ['queues-and-cascades', 'amplification', 'Twelve fresh attempts face capacity 8 with zero waiting slots. Four drops retry once next interval. A graceful mode raises capacity to 14 attempts next interval. With 12 new attempts, what is headroom after counting retries?', ['+2 attempts', '0 attempts', '−2 attempts'], 2, 'The next interval sees 12 fresh attempts plus four retries. Capacity 14 minus offered demand 16 leaves −2 attempts of headroom.'],
    ['capacity-and-degradation', 'headroom', 'Three replicas each support 80 requests/s at target quality. What model headroom remains at 150 requests/s after one is lost?', ['10 requests/s', '80 requests/s', '90 requests/s'], 0, 'Two remaining replicas offer 160 requests/s if shared dependencies can sustain it.'],
    ['recovery-and-backups', 'restore', 'A disruption starts at 12:08. The point recovered is 12:00 and validation completes at 12:20. Which pair reports interruption and data-loss interval?', ['8 min and 12 min', '12 min and 8 min', '20 min and 8 min'], 1, 'Subtract outage onset from verification time, then subtract restore point from outage onset.'],
  ]),
  'diagnostic-practice': assessment('diagnostic-practice-review', 'Plan an investigation and a controlled drill', [
    ['diagnose-and-respond', 'wait', 'A 200 ms increase in client-call time leaves the remote handler steady. Which measurements best discriminate the likely waits?', ['Browser viewport size and server version', 'Pool wait and connection or transport timing', 'Cluster-wide request totals'], 1, 'Instrument the client queue and transport boundaries to account for the gap.'],
    ['probes-and-synthetic-tests', 'drill', 'A controlled probe disables an optional metadata service. The request trace shows its call failed and the main database span stayed healthy. Which additional observation verifies graceful service at the user boundary?', ['A completed user journey with an explicit degraded indicator', 'An unchanged liveness response by itself', 'A higher total retry volume at the gateway'], 0, 'Join the dependency trace with the synthetic user journey. Verify both the required reading and how the client sees the missing overlay.'],
  ]),
  'deployment-and-evidence': assessment('deployment-and-evidence-review', 'Interpret evidence across environments', [
    ['telemetry-for-apps-and-platforms', 'jvm', 'A Java application slows with high allocation. What strengthens the hypothesis that it retains memory?', ['Low browser paint time', 'A steady post-collection heap', 'Rising post-collection heap at matched demand'], 2, 'Compare comparable phases after garbage collection to distinguish transient allocation from possible retention.'],
    ['telemetry-for-jobs-and-isolated-networks', 'lag', 'An isolated site uploads confirmed records after a link recovers. What time should determine when a job completed?', ['Event time with recorded clock context', 'Time on the destination dashboard at query', 'Time when the transfer retried successfully'], 0, 'The buffered batch can arrive much later than the job event. Preserve both occurrence and ingestion times.'],
    ['reliability-evidence', 'quality', 'A restricted site replays delayed telemetry from before and after mitigation. Both runs report p95 80 ms. Which check detects recovery without confusing upload time with the incident window?', ['Compare all-request p95 by ingestion time', 'Compare good outcomes per 100 eligible attempts by original run and logical time', 'Compare bytes uploaded per minute after the link recovers'], 1, 'Pair the matched workload measurements by their original run and clock. Good outcomes include correctness and deadlines, so they detect fast errors that p95 masks.'],
  ]),
};

export const capstone = {
  ...assessment('station-reliability-capstone', 'Investigate and recover the station readings service', [
    ['reliability-evidence', 'baseline', 'The database scenario has 20 late and zero error responses out of 100 eligible requests. How many meet the fixture objective?', ['100', '80', '20'], 1, 'The objective requires the expected reading within 250 ms. Twenty attempts miss that deadline.'],
    ['diagnose-and-respond', 'network', 'Client metadata time grows to 260 ms while the handler remains 40 ms. Which measurement discriminates a transport symptom in the fixture?', ['The client-to-handler gap rises to 220 ms', 'The database examines 5,000 rows', 'The local runtime spends 220 ms paused'], 0, 'The model locates the extra delay outside the remote handler. Verify client and transport evidence on a real system.'],
    ['reliability-evidence', 'degraded', 'After the dependency mitigation, 20 requests report the alternate overlay state. What validates recovery?', ['Every response uses the normal overlay', 'The sampling rate rises above the error rate', 'All expected readings meet deadline and the missing overlay is explicit'], 2, 'The permitted degraded response preserves the critical function and tells the client what was omitted.'],
    ['burn-and-alerting', 'action', 'A 99.9% objective has short and long burns of 20× and 15×. Which immediate action fits the example?', ['Investigate a page with an owned, reversible mitigation', 'Raise the objective to remove the alert', 'Close the alert because the long window is below the short one'], 0, 'Both windows exceed 14.4×. Investigate impact and invoke the named, reversible action when evidence confirms the fault.'],
    ['recovery-and-backups', 'proof', 'A restore completes in 12 min but the latest verifiable data is 8 min old at disruption. What can it meet with a 15 min RTO and 5 min RPO?', ['Both objectives', 'Only the restoration time objective', 'Only the recovery point objective'], 1, 'Twelve is within the time objective and eight exceeds the tolerable data-loss interval.'],
  ]),
  description: 'Replay the same station workload under five seeded faults, verify the mitigations and document a service-level decision.',
  task: `### Run the paired investigation

Download the runner, model and expected-results file from [Sources](#course/observability-reliability-engineering/sources). Save them together. The runner uses Node.js 24 and its standard library. It does not start a service or send any traffic.

\`\`\`sh
node station-replay.mjs baseline before > baseline-before.json
for scenario in cpu memory network database dependency; do
  node station-replay.mjs "$scenario" before > "$scenario-before.json" || exit
  node station-replay.mjs "$scenario" after > "$scenario-after.json" || exit
done
\`\`\`

Capture the Node version and oracle version. The replay schedules 100 eligible lookups at 400 ms intervals and marks every fifth request, starting at index 0, as the fault cohort. Each report checks totals, per-request outcomes, trace and log linkage, and resource samples against a separate oracle. The report includes an affected request and a healthy control, plus resource observations in fixed 400 ms logical windows. Requests never overlap in this fixture. The separate queue lab supplies the saturation experiment.

1. Specify the objective. A good request returns HTTP 200, the correct station and value, and an age between 0 and 60 s within 250 ms inclusive. The overlay is optional when its absence is explicit. Report the boundary, the latency population and the count of bad outcomes.
2. Make a paired evidence table for all five scenarios. Include eligible and good counts, errors, late responses, p95, and the discriminator that supports the diagnosis. For every fault, select a trace exemplar and join its log by trace and span ID. Join a resource sample by component and logical time window, then repeat the join for the unaffected request. For CPU compare host CPU-time delta with the prepare span. For memory compare the GC pause and resident MiB. For network separate client transport wait from handler time. For database compare rows examined with the database span. For dependency errors compare failure count, status, trace event and degradation. Name one conflicting observation that would weaken each diagnosis.
3. Explain a plausible engineering intervention for each model branch, such as reducing encoding work, bounding retained memory, correcting a transport bottleneck, indexing a selective lookup or shedding an optional overlay. The replay applies corresponding idealised changes. Describe one confirming and one contradictory observation to seek in a real implementation.
4. Specify a page condition and action using the paired-window example. The 100-request replay is a quality exercise with a separate time scale. State the production denominator, owner, mitigation, evidence to recheck and rollback trigger.
5. Evaluate a recovery drill with disruption at 12:08, verified service at 12:20, and a recoverable point at 12:00. Use objectives of 15 min for time and 5 min for data loss. Describe a second restore with a newer recoverable point and an independent integrity check.
6. Choose three telemetry destinations and one retention limit per signal. Quantify raw volume for one signal and describe how to find a sampled trace and its matching log from a bounded metric view. State how you would recognise a missing sample or export gap.

Your release decision should cite before/after evidence and name what still requires measurement on a deployed service.`,
  criteria: [
    'A replay command, version and complete five-row evidence table make all comparisons repeatable.',
    'Good outcomes count correct, fresh responses within the deadline. Fast errors and explicit degradation are accounted for.',
    'Each fault decision joins a trace and log to a separately sampled resource window, compares an unaffected request and names an observation that would weaken the diagnosis.',
    'The page rule has two windows, a named responder action and a rollback condition.',
    'Recovery compares the supplied recovery-time and data-loss intervals against their objectives and proposes an independent content check.',
    'The telemetry design bounds labels, collection volume, data exposure and retention and calls out export gaps.',
  ],
};
