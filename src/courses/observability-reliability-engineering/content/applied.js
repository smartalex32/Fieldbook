import { lesson } from './lesson.js';
import { sources as s } from './sources.js';

export const telemetry = [
  lesson({
    id: 'collect-and-sample',
    title: 'Instrument, collect and sample',
    summary: 'Design a telemetry path that survives bounded export failures and keeps representative evidence.',
    outcome: 'Place instrumentation, processing and sampling, and specify the conditions under which telemetry can be lost.',
    minutes: 16,
    prerequisites: ['traces-and-dependencies', 'time-series-and-instruments'],
    figureAfter: 'Follow the data from code to storage',
    intuition: "When the connection to your monitoring store drops, the app may keep running and making measurements. A finite buffer can hold only a limited time’s worth. Decide what to keep and count what you lose.",
    concepts: [
      { title: 'Follow the data from code to storage', text: 'OpenTelemetry (OTel) application programming interfaces define how code records signals. A software development kit (SDK) provides implementation, aggregation, sampling and export. Automatic instrumentation can cover supported framework and library boundaries. Add manual instrumentation for application semantics, such as a reading rejected for staleness. Describe the emitter as a resource, using fields such as service name and deployment environment. Use common naming conventions and verify signal support for the language and version.' },
      { title: 'Make collection failure visible', text: 'The OpenTelemetry Protocol (OTLP) can carry signals from an SDK to a Collector. A Collector receiver accepts data, processors can filter or transform it, and exporters send it onwards. Configuration activates components in the service pipeline for each signal. Place source-side minimisation ahead of the first export. Batch where it reduces transport overhead, then bound the queue and retries. A local agent can forward to a shared gateway. A persistent sending queue can survive a restart within disk capacity and retry limits. Watch queue depth, drops, export failures and data age separately from service health.' },
      { title: 'Sample traces for the intended question', text: '**Head sampling** decides before the full request outcome is known, often using the trace identifier for a consistent probabilistic choice. **Tail sampling** waits for enough spans to make a content-based decision, such as keeping slow and failed requests. Route spans for a trace to the same decision point and budget memory and wait time. Late or dropped spans can change the decision. Tail sampling cannot recover a trace already discarded upstream. Use all eligible request counters, along with checks for data loss, when estimating user error ratios.' },
    ],
    applications: 'For OpenTelemetry tracing SDK specification 1.63.0, the default sampler is parent-based with an always-on root. The specification names ProbabilitySampler as the replacement for TraceIdRatioBased and marks ProbabilitySampler as Development. Confirm actual language SDK support. The Collector contrib tail processor is beta in its upstream documentation. Check availability and settings in your pinned distribution.',
    examples: [{ title: 'Set a buffer outage limit', text: 'At 2,000 spans/s, an empty sending queue with space for 20,000 spans covers 10 s of complete export interruption in a simplified span-count model. Real queues may be configured in batches, requests or bytes. Check your unit, retry expiry and sustained recovery export rate. A sender that resumes at exactly the incoming rate cannot drain the backlog.' }],
    questions: [{ prompt: 'A trace exporter filters for failures after the SDK applies a 10% head sampler. Can it retain every failed request?', answer: 'The downstream policy sees only traces that made it through the upstream selection. Remove or reconsider head selection if retaining every failure is a requirement. Size and monitor the downstream sampler and keep independent request counters.' }],
    check: ['sampling', 'A store retains all seen failed traces and 1% of successful traces. Which input estimates the request error fraction directly?', ['The stored trace error fraction', 'Complete request and failure counters for the same boundary', 'The mean duration of the stored spans'], 1, 'Outcome-based selection changes the composition of the trace set. The counters must cover both numerator and denominator.'],
    sources: [s.collector, s.collectorResilience, s.sampling, s.tracingSdk, s.tailProcessor, s.privacy],
  }),
  lesson({
    id: 'store-and-query-telemetry',
    title: 'Storage, queries and retention',
    summary: 'Choose where measurements, event records and traces should live and how much data you can afford to keep.',
    outcome: 'Build a cross-signal investigation path and choose a retention window for each dataset.',
    minutes: 22,
    prerequisites: ['collect-and-sample', 'latency-distributions'],
    concepts: [
      { title: 'Give each signal a destination', text: 'Prometheus scrapes metric endpoints, stores time series and evaluates Prometheus Query Language (PromQL) queries and rules. Its local retention and remote storage integrations solve different durability and query needs. Grafana presents queries and links across configured data sources. Loki is a log backend that indexes stream labels, with search over log content. Tempo stores distributed traces and can retrieve them by identifier. The OpenTelemetry Collector can route and transform signals. The backends set retention and provide query capability.' },
      { title: 'Read one filtered series, then pool the instances', text: `Carry forward the histogram from the latency lesson: 100 requests in a 5 min (300 s) window, 94 at or below 250 ms and six slower. Two instances of \`readings-api\` served them. The \`le="0.25"\` bucket counts requests at or below 0.25 s, and the \`_count\` series counts all requests. Start with one filtered series per instance and take its per-second rate (increase divided by 300 s).

| Series filter | Increase in 300 s | Rate (per second) |
| --- | ---: | ---: |
| \`_bucket{instance="a",le="0.25"}\` | 57 | 0.190 |
| \`_count{instance="a"}\` | 60 | 0.200 |
| \`_bucket{instance="b",le="0.25"}\` | 37 | 0.123 |
| \`_count{instance="b"}\` | 40 | 0.133 |

Instance a is at or below 250 ms for 57 ÷ 60 = 95.0% of requests and instance b for 37 ÷ 40 = 92.5%. Pool by adding numerators and denominators: (57 + 37) ÷ (60 + 40) = 94 ÷ 100 = 94%, the same share as before. Averaging the two shares gives 93.75%, which is wrong because instance a served more requests. The query \`sum(rate(..._bucket{le="0.25"}[5m])) / sum(rate(..._count[5m]))\` does the pooled calculation.

Now ask what the denominator is doing. Two windows below give no share. The slow service gives a low but measurable share. Check coverage across the whole window. A single failed scrape can leave enough samples to calculate a rate.

| Situation | Scrape success (\`up\`) | \`_count\` rate | Result for the share | Meaning |
| --- | --- | --- | --- | --- |
| Quiet window | 1 | 0 | 0 ÷ 0, undefined | Full coverage confirms no eligible requests, so latency is unknown |
| Scrape failed | 0 | No usable samples across the window | No result | Missing data: the question cannot be answered |
| Slow service | 1 | 0.33 | 0.10 ÷ 0.33 ≈ 30.3% | Traffic is present and few requests meet 250 ms |

A zero denominator makes the ratio undefined. A missing series leaves it unobserved. Report both separately from a measured low share.` },
      { title: 'Follow the evidence from aggregate to event', text: 'Start with a service-wide rate and error panel. For a classic histogram named `reading_duration_seconds`, the expression `sum(rate(reading_duration_seconds_bucket{service="readings-api",le="0.25"}[5m])) / sum(rate(reading_duration_seconds_count{service="readings-api"}[5m]))` estimates the recent share at or below 250 ms. All in-scope sources need that exact 0.25 s bucket and aligned sample coverage. Check scrape health before interpreting an empty or zero denominator. A latency-and-correctness objective additionally needs evidence of success. For a pooled 95th percentile, query `histogram_quantile(0.95, sum by (le) (rate(reading_duration_seconds_bucket{service="readings-api"}[5m])))`. A complete classic histogram includes a +Inf bucket. Preserve the bucket-bound label `le` so the function can estimate from the combined counts. Native histogram queries aggregate composite samples without grouping by `le`. Narrow by deployment or route, then open a representative trace from an exemplar when available. Join a log using the trace identifier. Label no traffic, scrape failures and absent samples distinctly.' },
      { title: 'Size for investigations and audit deletion', text: 'Set separate retention windows for high-volume raw signals and low-cardinality aggregates. At 100 events/s and 500 B/event, a day requires 4.32 GB raw using 86,400 s, before indexing, compression or replication. Seven days require 30.24 GB raw. Choose access roles, field allowlists, deletion rules and expiry tests. Remove unnecessary fields before any copy exists. Budget ingestion, active series, storage and query work as well as application overhead.' },
    ],
    questions: [
      {
      prompt: 'A station is scraped successfully but has zero eligible requests in a five-minute window. What latency share should the dashboard show?',
      answer: 'The measured denominator is zero. The latency share is undefined for that window.',
    },
      {
      prompt: 'A station has no samples after a scrape failure. What latency share can the dashboard infer?',
      answer: 'None. The traffic and the latency share are both unknown until measurement resumes.',
    },
      {
      prompt: 'A station has 40 eligible observed requests and four meet a 250 ms threshold. What latency share should the dashboard report?',
      answer: '4/40 = 10% of observed eligible requests met the threshold.',
    }, { prompt: 'If event size falls from 500 B to 250 B at the same rate, what is the seven-day raw volume?', answer: 'The rate remains 100 events/s. Each day needs $100 \\times 250 \\times 86{,}400=2.16$ GB. Over seven days the result is 15.12 GB raw. Measure retention overhead in the chosen backend.' }, { prompt: 'A station\'s 250 ms success-share panel is blank. Scrape health is 1, coverage is complete across the window and the request count rate is zero. What does the blank mean?', answer: 'With full coverage, the zero rate means no eligible requests arrived. The share is undefined because its denominator is zero.' },
      { prompt: 'A station\'s 250 ms success-share panel is blank and scrape health is 0. Can the blank hide a slow service?', answer: 'Yes. Scraping failed, so requests may be arriving unmeasured. Check for missing data independently of the plotted share.' },
    ],
    check: ['index', 'Which design lets an engineer find a request without creating a metric series for each identifier?', ['Add the request identifier to every metric label', 'Encode each request identifier as a new event name', 'Link a representative trace and query logs by its identifier'], 2, 'Keep metric dimensions bounded. An exemplar can link to a particular trace, and structured logs can carry approved correlation fields.'],
    sources: [s.storage, s.histograms, s.nativeHistograms, s.promql, s.quantile, s.grafana, s.loki, s.tempo, s.privacy],
  }),
];

export const serviceLevels = [
  lesson({
    id: 'reliability-and-availability',
    title: 'Reliability and availability',
    summary: 'Distinguish making it through an entire job without interruption from being usable for most of the time.',
    outcome: 'Define failure and restoration boundaries and calculate availability for a repairable alternating-cycle model.',
    minutes: 16,
    prerequisites: ['observe-a-service'],
    lab: 'availability',
    labPrompt: 'Keep the operating interval at 99 h and increase restoration time from 1 h to 3 h. Compare availability and uptime.',
    labModelNote: 'The model averages alternating operating and downtime intervals. It does not estimate a lifetime distribution.',
    concepts: [
      { title: 'State what counts as functioning', text: '**Reliability** over a mission is the probability of continuing to perform the required function for that interval under given conditions. Losing a reading every hour could make an uninterrupted shift unlikely. **Availability** asks whether the function is usable when needed. A service that recovers promptly after each fault can still be usable for nearly all observed time. Measure against a defined function, population and window.' },
      { title: 'Keep the clocks separate', text: '**Mean time to failure (MTTF)** averages time to first failure in a non-repairable population. A repairable system can instead record operating intervals between failure events. In this course **mean time between failures (MTBF)** means mean operating time from return to service to the next failure. Other reporting conventions use elapsed calendar intervals between failure onsets. **Mean time to restore (MTTR)** here includes detection, mitigation and verified restoration from failure onset. Other teams use mean time to repair for a narrower work interval. State both endpoints and report variation around the mean.' },
      { title: 'Compute the long-run operating share', text: 'With comparable cycles of mean up time $U$ and mean down time $D$, both in hours, the long-run operating fraction is $A=U/(U+D)$. A 99 h operating mean and 1 h restoration mean give $99/(99+1)=0.99$. This model assumes complete alternating cycles with representative finite means. It gives a time fraction. The probability of an uninterrupted 8 h mission requires information about the failure-time distribution and starting state.' },
    ],
    questions: [{ prompt: 'If an intervention halves average downtime from 2 h to 1 h and up time averages 49 h, what changed?', answer: 'The model moves from $49/51 \\approx 96.08\\%$ to $49/50=98\\%$ availability. Mean operating time between failures stays 49 h under the stated convention.' }],
    check: ['repairable', 'Which observation can establish a first-failure MTTF for a complete non-repairable sample?', ['Operating lifetimes until first failure', 'Elapsed time to restore a running service', 'Share of successful requests during a window'], 0, 'Use first-failure operating lifetimes for the defined population. If some items are still running at study end, account for the incomplete observations.'],
    sources: [s.reliability, s.survival, s.recovery],
  }),
  lesson({
    id: 'service-levels-and-budgets',
    title: 'Service levels and error budgets',
    summary: 'Decide what counts as a good user outcome, what fraction must succeed and how many failures the target allows.',
    outcome: 'Define eligibility and what counts as good, and compute remaining budget within the specified window.',
    minutes: 17,
    prerequisites: ['reliability-and-availability', 'latency-distributions'],
    lab: 'objectives',
    labPrompt: 'Start with 35 bad requests and raise the count to 60. Compare the good share and the remaining budget.',
    labModelNote: 'The lab fixes a hypothetical eligible population. Use observed eligibility and explicit missing-data handling when evaluating an actual window.',
    concepts: [
      { title: 'Write the contract in observable terms', text: 'A **service-level indicator (SLI)** measures a quality at a named boundary. Count eligible reading attempts from supported clients and count a good event when it produces a correct current reading within 250 ms. Describe which events, such as invalid input, are outside the denominator and how missing telemetry is handled. A **service-level objective (SLO)** states the target for an indicator over a window. A **service-level agreement (SLA)** is an agreement with specified consequences for missing commitments. An engineering target and a contractual threshold can differ.' },
      { title: 'Calculate the available room for bad outcomes', text: 'If $N$ eligible requests contain $F$ bad requests, the measured good share is $(N-F)/N$. The **error budget** is the allowed bad fraction $1-S$, where $S$ is the target fraction. The corresponding budget is $N(1-S)$ requests. For $N=50{,}000$, $F=35$ and $S=0.999$, 99.93% of requests are good and 15 of 50 allowed bad outcomes remain. A negative remainder shows overspend. When a budget is fractional, the greatest allowed whole count is its floor.' },
      { title: 'Choose a window and a policy', text: 'A rolling 30-day objective drops the oldest observations as time moves forward. A calendar window resets at a boundary. A successful-time indicator weights busy and quiet minutes equally when each is eligible. A request indicator weights periods with more requests more heavily. Below the threshold, use a pre-agreed policy such as pausing riskier rollouts and prioritising repair. Mark a window with zero eligible events as having no measured request SLI. Keep missing instrumentation separate from zero demand.' },
    ],
    questions: [{ prompt: 'For a 99.95% request SLO and 20,000 eligible attempts, what budget remains after 12 bad attempts?', answer: 'The permitted error fraction is $1-0.9995=0.0005$. Multiply by 20,000 for 10 allowed outcomes. The service went two failures over budget. It missed the target with 19,988 good requests out of 20,000 (99.94%).' }],
    check: ['population', 'An observation window contains zero eligible requests. What does its request SLI report?', ['100% good outcomes', '0% good outcomes', 'No measured good-event fraction'], 2, 'Both numerator and denominator are zero. Use separate evidence for no demand and instrumentation health.'],
    sources: [s.slo, s.recovery],
  }),
  lesson({
    id: 'burn-and-alerting',
    title: 'Burn rate and actionable alerts',
    summary: 'Use paired error-rate windows to detect continuing user impact and choose who should act.',
    outcome: 'Calculate a burn rate and assign a page, ticket or investigation according to impact and urgency.',
    minutes: 22,
    prerequisites: ['service-levels-and-budgets'],
    lab: 'burn',
    labPrompt: 'Start with both windows above 14.4×. Lower the short-window count to 14 bad requests (1.4%) and observe what happens to the page condition.',
    labModelNote: 'Both rates describe hypothetical nested windows. Real rules use event counts and distinguish unavailable data from a clear short window.',
    intuition: "If your target allows one failure in a thousand attempts, ten failures in a thousand use the allowance ten times as fast. Compare a recent burst with a longer window before deciding someone needs to act now.",
    concepts: [
      { title: 'Express error rate relative to budget', text: 'A 99.9% service-level objective allows 0.1% bad events. The **burn rate** $B=(F/N)/(1-S)$ divides the measured bad fraction by the allowed fraction. With 2% errors, $B=0.02/0.001=20$. A burn of 1 spends budget at the planned proportional pace. If demand is uniform, a constant burn of 14.4 for 1 h spends $14.4/720=2\\%$ of the full 30-day budget. With uneven demand, multiply burn by the window’s fraction of eligible events to calculate its budget contribution.' },
      { title: 'Compare windows with unequal traffic', text: `Burn multiple compares an error share with the allowance. Budget contribution asks how much of the whole period’s allowance the window actually used. Take a 99.9% objective over 30 days and a period with 25,920,000 eligible requests, an average of 10 requests/s. The period allows 0.001 × 25,920,000 = 25,920 bad requests.

| Window | Eligible requests | Failures | Failure share | Allowance (0.1%) | Burn multiple | Period contribution |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Busy hour, 20 requests/s | 72,000 | 1,200 | 1.67% | 72 | 16.7× | 1,200 ÷ 25,920 = 4.63% |
| Quiet hour, 2 requests/s | 7,200 | 120 | 1.67% | 7.2 | 16.7× | 120 ÷ 25,920 = 0.46% |
| Latest 5 min, 2 requests/s | 600 | 12 | 2.00% | 0.6 | 20× | 12 ÷ 25,920 = 0.05% |

Read across each row. Allowance is the window’s eligible requests times 0.001, and burn multiple is failures divided by that allowance. The busy and quiet hours have the same burn multiple but the busy hour spends ten times as much of the period budget, because it carried ten times as many requests. The contribution equals the burn multiple times the window’s share of the period’s requests: 16.7 × (72,000 ÷ 25,920,000) = 4.63%. The short window’s contribution is tiny. Its job is to confirm that the burn is still happening, while the long window shows how much budget has been spent.` },
      { title: 'Pair windows to check that impact persists', text: 'An illustrative fast page uses burn strictly above 14.4 in both the most recent 1 h and most recent 5 min. The long window captures substantial impact and the short window checks that it continues. A separate slower pair can detect a persistent low burn. A low-volume service can page on only a few events, so evaluate traffic volume, synthetic confirmation and the cost of delayed detection. If a window has no data, distinguish absence from low burn and notify about measurement loss as appropriate.' },
      { title: 'Assign an action to every alert', text: 'A page interrupts a responder and should name an immediate action, an owner and an impact boundary. A ticket captures slower investigation. A statistical **anomaly** is a departure from a baseline, not a severity rating. Compare seasonality, rollout and traffic mix before acting. Group duplicate alerts, route to an owner, suppress known secondary symptoms during a diagnosed outage where justified, and review precision, detection delay and reset behaviour. **Alert fatigue** is declining attention after repeated low-value notifications.' },
    ],
    questions: [
      {
      prompt: 'A 99.9% service objective permits 2,000 failed requests over the full period. A five-minute window records 20 failures among 1,000 eligible requests. What is the window\'s burn multiple?',
      answer: 'The window\'s allowed failure count is one. Twenty failures give a burn multiple of 20×.',
    },
      {
      prompt: 'A 99.9% service objective permits 2,000 failed requests over the full period. A five-minute window records 20 failures among 1,000 eligible requests. What share of the full-period budget did the window consume?',
      answer: 'The 20 failures use 20/2,000 = 1% of the budget. This uses the full-period denominator.',
    }, { prompt: 'Burn is 15× over one hour and 10× over five minutes. Does the fast page fire?', answer: 'The long window crosses the 14.4× threshold. The short window does not. The fast page condition is clear. Evaluate any slower rule separately and retain evidence of the earlier impact.' },
    ],
    check: ['window', 'For 0.1% allowed errors, the long and short error shares are 1.5% and 2%. What does the fast pair do?', ['Pages because both burns exceed 14.4×', 'Clears because the long burn is below 20×', 'Waits because the window rates must match'], 0, 'Long burn is 15× and short burn is 20×. Both exceed the 14.4× threshold.'],
    sources: [s.burn, s.monitoring],
  }),
];

export const operations = [
  lesson({
    id: 'queues-and-cascades',
    title: 'Queues, backpressure and cascading failure',
    summary: 'Follow a build-up of waiting work and compare ways to limit what enters at each step.',
    outcome: 'Use demand, attempts, capacity and backlog to identify retry amplification and select a control.',
    minutes: 17,
    prerequisites: ['traces-and-dependencies', 'burn-and-alerting'],
    lab: 'cascade',
    labPrompt: 'Hold demand at 12 and capacity at 8 per interval. Enable one-time retries, then reduce the waiting room to zero and compare attempts, backlog and drops.',
    labModelNote: 'Only fresh requests dropped at admission may retry once in the next interval. The model observes a finite run with work still queued at its end.',
    concepts: [
      { title: 'A buffer holds work the service cannot yet do', text: 'When demand exceeds effective capacity, work waits unless the system sheds it. A **queue** holds pending work and **backpressure** tells producers to slow or stop when capacity shrinks. In a stable system with consistent boundaries, Little’s law relates average work in system to throughput multiplied by average time in system. A transient or continuously growing queue needs separate accounting. Measure oldest-item age and useful completions alongside queue length.' },
      { title: 'Retries can increase dependency load', text: 'A **cascade** occurs when one component failing or slowing makes other components fail or slow. For example, an API waiting on metadata ties up workers. Callers retry, adding load to the component already struggling and spreading the problem to other routes. At 12 new requests and eight service slots per interval, four requests need a waiting slot or rejection. With four waiting slots, the first interval queues four, then each comparable interval would reject four if there were no retries.' },
      { title: 'Decide where excess work stops', text: 'Bound queues and concurrency around scarce resources. Carry deadlines so work can be abandoned when the caller has left. Retry only eligible operations within a shared attempt budget, and spread permitted retries with jitter, a random variation in delay. A **circuit breaker** can temporarily stop calls to a failing dependency and admit probes later. Shed low-value work or return an explicitly degraded response. Count rejected and degraded outcomes under the user objective where applicable.' },
    ],
    questions: [
      { prompt: 'Twelve new requests arrive each interval, service capacity is eight, and waiting room is zero. Every newly rejected request retries once in the next interval. How many attempts occur in the first interval?', answer: 'There are 12 initial attempts and no retries from a previous interval. Four are rejected.' },
      { prompt: 'Twelve new requests arrive each interval, service capacity is eight, and waiting room is zero. Every newly rejected request retries once in the next interval. How many attempts occur in the second interval?', answer: 'The 12 new attempts and four retries make 16 offered attempts. Useful service capacity is still eight.' },
    ],
    check: ['saturation', 'A growing dependency queue persists even though edge CPU is idle. Which action addresses overload at the constrained component?', ['Add edge workers until edge CPU rises', 'Bound admission to the dependency and propagate backpressure', 'Increase retry count for every failed call'], 1, 'Limiting concurrent in-flight dependency work contains queueing and cuts load amplification.'],
    sources: [s.cascades, s.queues, s.use],
  }),
  lesson({
    id: 'capacity-and-degradation',
    title: 'Capacity, redundancy and graceful degradation',
    summary: 'Count how much work surviving resources can handle and preserve the important features first.',
    outcome: 'Estimate one-fault headroom and identify why a shared resource can invalidate the estimate.',
    minutes: 15,
    prerequisites: ['queues-and-cascades', 'reliability-and-availability'],
    concepts: [
      { title: 'Measure useful capacity', text: 'Capacity is the sustained offered rate at which the service meets its latency, correctness and loss criteria for a named workload. Measure offered requests, admitted requests and good completions. Test changing demand separately from concurrency so a client that slows down with the server cannot hide overload. **Headroom** is spare capacity at an observed demand. Report both steady and burst conditions and measure time to recover after the burst.' },
      { title: 'Budget capacity after a loss', text: 'Three replicas each support 80 good requests/s at the target quality. At peak offered demand of 150 requests/s, naïve summed capacity is 240 requests/s. One replica down leaves 160 requests/s, just 10 requests/s spare. This assumes evenly spread demand and enough capacity in common dependencies. If the shared database sustains 140 requests/s, adding replicas cannot supply the missing 10 requests/s. A **failure domain** is the set of components that can be taken out by one underlying failure. Redundancy across domains reduces exposure to certain common failures.' },
      { title: 'Plan the degraded service before an incident', text: '**Graceful degradation** preserves the highest-priority user work with documented reductions. The station dashboard could skip optional map overlays while returning current readings and marking the overlay unavailable. A cached reading serves the critical goal only while it remains within its freshness bound. Isolate optional dependency pools from required reads. Test how quickly load is redirected, whether the remaining resources retain headroom, and whether clients and operators can tell what was omitted.' },
    ],
    questions: [{ prompt: 'Can each of two independent 100 requests/s replicas support an offered peak of 130 requests/s after loss of the other?', answer: 'One replica remains with 100 requests/s capacity. There is a deficit of 30 requests/s at peak. Provide more post-fault capacity or a tested degraded mode that removes at least that much work while preserving the critical goal.' }],
    check: ['common-mode', 'Three API replicas all use one database that reaches its useful limit. Which change should you evaluate first?', ['Increase API replica count alone', 'Increase retries on database timeouts', 'Reduce required database work or increase tested database capacity'], 2, 'The shared database governs useful throughput. The intervention must change load or capacity at that boundary.'],
    sources: [s.resilience, s.cascades, s.recovery],
  }),
  lesson({
    id: 'recovery-and-backups',
    title: 'Backups and verified recovery',
    summary: 'Measure how long service takes to return and how much recent data you lose from the chosen restore point.',
    outcome: 'Compare a drill’s elapsed recovery and recoverable point with both recovery objectives.',
    minutes: 16,
    prerequisites: ['capacity-and-degradation'],
    figureAfter: 'Measure the two recovery intervals',
    concepts: [
      { title: 'Measure the two recovery intervals', text: 'The **recovery time objective (RTO)** sets the maximum acceptable service interruption. The **recovery point objective (RPO)** sets how far back from the disruption the recovered data may fall. If a failure begins at 12:08 and verified service resumes at 12:20, measured disruption is 12 min. If the latest recoverable write is at 12:00, the loss interval is 8 min, assuming later data cannot be replayed. These are two independent results.' },
      { title: 'Replication and backups address different losses', text: 'A healthy replica can reduce interruption if another copy disappears. It may also replicate erroneous writes and deletions. A backup preserves recoverable state at a point in time. Keep versions isolated from correlated failures and govern access and expiry. A snapshot copied every hour meets a 1 h loss bound only if creation, transfer and recoverability stay within that budget. Restoring logs after a snapshot can move the recoverable point forward.' },
      { title: 'Verify the restored function', text: 'Inventory prerequisites such as schema, keys, service identities, networking and upstream data. Restore to an isolated destination. Check integrity against known checksums or reading records, verify freshness and observe an end-to-end operation. Record timestamps for incident declaration, data restore, validation and traffic acceptance. Run the exercise again after changing the data path so the team can compare the actual interruption and loss limits.' },
    ],
    questions: [{ prompt: 'The service returns within its 15 min RTO. A known 12:07 committed reading is absent, and recovery can only reach 12:00. With failure at 12:08 and a 5 min RPO, what is the result?', answer: 'The time objective was met. The restored point is 8 min before disruption and misses the 5 min point objective. Test whether an isolated replay can advance the restore point and verify the recovered reading.' }],
    check: ['restore-proof', 'Which drill result is needed to evaluate RPO?', ['Time between declare and restart', 'Latest verified recoverable committed timestamp', 'Duration of the backup upload'], 1, 'Compare the latest verified recoverable data time with the disruption time.'],
    sources: [s.recovery, s.resilience, s.test],
  }),
];
