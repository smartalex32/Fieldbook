# Observability & Reliability Engineering course plan

## Audience and scope

The reserved course ID is `observability-reliability-engineering`, in the `infrastructure` discipline. Entry level is Applied. The default audience is STEM professionals who can read application code, use a shell, and interpret a basic distribution. The course refreshes request paths, processes, queues, and proportions as they are needed. Foundation lessons introduce measurements through a station readings service. Applied work turns those measurements into reliability decisions. Advanced work adapts the design to runtime, data and operational constraints.

Optional preparation for the integration registry includes Linux & Operating Systems, Software Performance Engineering, Distributed Systems, Computer Networking, Containerization & Orchestration, Data Engineering, Database Engineering, and DevSecOps. Suggested lesson anchors are `os-tracing-perf-ebpf`, `latency-throughput-utilisation`, `distributed-tracing`, `diagnosing-a-path`, `pods-and-probes`, `de-reliability`, `db-query-planning-explain` and `release-observability`, respectively. The course stands on its own with the stated background. The course-brief defaults are public authoritative sources, SI units and international English, and continuous delivery past the planning checkpoint. Scope uses two independent professional outlines and extends them with current primary standards. Exercises use original synthetic data, a deterministic distributed-service model and local replay. Allow 300 minutes for 18 lessons including the histogram, burn-rate and platform traces, 49 minutes for seven unit checks and 55 minutes for the capstone, for 404 minutes total.

## Sources

Inspected on 2026-12-05. Scope sources are independent editorial works. Chapter titles outside the selected readings establish coverage only.

- Betsy Beyer, Chris Jones, Jennifer Petoff and Niall Richard Murphy, eds., *Site Reliability Engineering*, O’Reilly, 2016. Inspected [table of contents](https://sre.google/sre-book/table-of-contents/) and chapter bodies [4, Service Level Objectives](https://sre.google/sre-book/service-level-objectives/), [6, Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/), [12, Effective Troubleshooting](https://sre.google/sre-book/effective-troubleshooting/), and [22, Addressing Cascading Failures](https://sre.google/sre-book/addressing-cascading-failures/). Additional chapter bodies are identified by the contents, with no claims sourced to them. The selected chapters support measurement, objectives, diagnosis and overload mitigation.
- Microsoft Azure Well-Architected Framework, *Design review checklist for Reliability*, RE:01–10. Inspected the [checklist](https://learn.microsoft.com/en-us/azure/well-architected/reliability/checklist), [design principles](https://learn.microsoft.com/en-us/azure/well-architected/reliability/principles), [defining reliability targets](https://learn.microsoft.com/en-us/azure/well-architected/reliability/metrics) and [reliability testing strategy](https://learn.microsoft.com/en-us/azure/well-architected/reliability/reliability-test). Other linked how-to body sections are identified through the checklist. The inspected material supports failure modes, reliability design, recovery targets, and controlled drills. Teaching examples are platform-neutral.
- Betsy Beyer et al., eds., *The Site Reliability Workbook*, O’Reilly, 2018. Inspected [Ch. 5, Alerting on SLOs](https://sre.google/workbook/alerting-on-slos/), especially Tables 5-6 and 5-8 and multiwindow logic. The course implements one illustrative fast-burn pair and discusses other severities.
- NIST/SEMATECH, *e-Handbook of Statistical Methods*, inspected [§8.1.2.1 Repairable systems and non-repairable populations](https://www.itl.nist.gov/div898/handbook/apr/section1/apr121.htm) and [§8.1.2.2 Reliability or survival function](https://www.itl.nist.gov/div898/handbook/apr/section1/apr122.htm). Supplies the repairable versus first-failure distinction. The uptime convention and alternating-cycle calculation are explicit course assumptions.
- W3C, *Trace Context* Level 1 Recommendation, 23 November 2021, inspected [§3 headers and §4 processing](https://www.w3.org/TR/trace-context/). Level 1 is the course’s wire contract.
- CNCF OpenTelemetry, inspected the [Metrics API instrument definitions](https://opentelemetry.io/docs/specs/otel/metrics/api/), [Metrics Data Model](https://opentelemetry.io/docs/specs/otel/metrics/data-model/), [Logs Data Model fields](https://opentelemetry.io/docs/specs/otel/logs/data-model/), [Collector configuration](https://opentelemetry.io/docs/collector/configuration/), [Collector resiliency](https://opentelemetry.io/docs/collector/resiliency/), [sampling](https://opentelemetry.io/docs/concepts/sampling/) and [handling sensitive data](https://opentelemetry.io/docs/security/handling-sensitive-data/). The observed spec docs identify OTel 1.63.0. The [tracing SDK specification](https://opentelemetry.io/docs/specs/otel/trace/sdk/#built-in-samplers) shows the parent-based, always-on-root default and the Development status of ProbabilitySampler. The [Collector contrib tail sampler](https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/tailsamplingprocessor/README.md) documents beta status and trace-affinity requirements. Version-dependent APIs and Collector distribution component availability are deployment verification items. The course explains logical wiring and sampling semantics without pinning a production configuration.
- Prometheus project, inspected [instrumentation](https://prometheus.io/docs/practices/instrumentation/), [histograms and summaries](https://prometheus.io/docs/practices/histograms/) and [storage](https://prometheus.io/docs/prometheus/latest/storage/), and [query functions](https://prometheus.io/docs/prometheus/latest/querying/functions/). The course’s Prometheus queries assume classic cumulative buckets, and present [native histograms](https://prometheus.io/docs/specs/native_histograms/) as a distinct representation. The native specification records stable support from v3.8.0 and explicit scrape configuration from v3.9. Storage scope is local time-series retention and remote storage integration, with no release-default claims.
- Peter J. Denning and Jeffrey P. Buzen, *The Operational Analysis of Queueing Network Models*, ACM Computing Surveys 10(3), 1978, pp. 225–261. Inspected [§4](https://www.columbia.edu/~ww2040/8100S12/DenningBuzen1978.pdf) for the conditions and boundary accounting behind Little’s law.
- Brendan Gregg, inspected [The USE Method](https://www.brendangregg.com/usemethod.html). Tom Wilkie, inspected [The RED Method](https://grafana.com/blog/the-red-method-how-to-instrument-your-services/). Supports resource-centric versus service-centric diagnosis.
- Grafana Labs, inspected [Grafana Dashboards](https://grafana.com/docs/grafana/latest/visualizations/dashboards/), [dashboard practices](https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/best-practices/), [Loki](https://grafana.com/docs/loki/latest/), and [Tempo](https://grafana.com/docs/tempo/latest/). Supports distinct dashboard, log and trace roles.
- Kubernetes project, inspected [Pod probes](https://kubernetes.io/docs/concepts/workloads/pods/probes/). Google Chrome team, inspected [Web Vitals](https://web.dev/articles/vitals). Oracle Java SE 21, inspected [jfr command](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jfr.html). SchedMD, inspected [sacct command and MaxRSS](https://slurm.schedmd.com/sacct.html). These sources support probe actions, real-user measures, Flight Recorder inspection and job-step accounting.

## Coverage map

| Topic | Google SRE scope | Microsoft reliability scope | Lesson destination |
| --- | --- | --- | --- |
| Service purpose, critical flows, health models and telemetry | Chs. 1–2, 6 | RE:02, RE:10 | `observe-a-service`, `time-series-and-instruments`, `structured-logs-and-context` |
| Instrumentation, distributions and diagnostic correlation | Ch. 6 | RE:10 | `latency-distributions`, `traces-and-dependencies`, `collect-and-sample` |
| Risk, reliability and objectives | Chs. 3–4, App. A | RE:04 | `reliability-and-availability`, `service-levels-and-budgets` |
| Simplicity and operational burden | Chs. 5, 9, 18, 29–30 | RE:01 | `store-and-query-telemetry`, `reliability-evidence`. Organisational staffing is deferred. |
| Alert design and incident work | Chs. 10–16, Apps. C–D | RE:10 | `burn-and-alerting`, `diagnose-and-respond` |
| Failure analysis, load balancing, overload and cascades | Chs. 19–22 | RE:03, RE:05–07 | `traces-and-dependencies`, `queues-and-cascades`, `capacity-and-degradation` and `probes-and-synthetic-tests` for basic failure mapping. Load redistribution under skew and automated scaling policy design are deferred. |
| Persistent state, integrity, replication and recovery | Chs. 23, 26 | RE:05, RE:09 | `recovery-and-backups`. Distributed consensus algorithms are deferred. |
| Testing, release feedback and launches | Chs. 8, 17, 27, App. E | RE:08 | `probes-and-synthetic-tests`, `reliability-evidence`. Detailed release and launch processes are deferred. |
| Automation, batch processing, coordination and cron | Chs. 7, 23–25 | RE:06–07 | `telemetry-for-jobs-and-isolated-networks`, `probes-and-synthetic-tests`. Scheduler and coordination implementations are deferred. |
| Team growth, staffing, collaboration and engagement | Chs. 28–32, App. F | RE:01, RE:10 | `diagnose-and-respond` covers roles and handoffs. Organisational design is deferred. |
| Industry lessons and production practice synthesis | Chs. 33–34, App. B | RE:01–10 | `reliability-evidence`. Extended multi-industry case studies are deferred. |
| Modern platform and standards practice | Supplement to Ch. 6 | RE:10 | `collect-and-sample`, `store-and-query-telemetry`, `telemetry-for-apps-and-platforms`, `telemetry-for-jobs-and-isolated-networks` |

## Outline

| Group / unit | Lesson ID | Outcome | Prerequisite lessons | Media | Minutes |
| --- | --- | --- | --- | --- | --- |
| Foundations / Signals | `observe-a-service` | Choose an external symptom and a question for each signal | Entry background | Figure | 12 |
| Foundations / Signals | `time-series-and-instruments` | Match instruments and bound active series | observe-a-service | None | 15 |
| Foundations / Signals | `structured-logs-and-context` | Join events safely using context | observe-a-service | None | 14 |
| Foundations / Paths and distributions | `latency-distributions` | Merge compatible buckets and explain a percentile range | time-series-and-instruments | Histogram lab | 17 |
| Foundations / Paths and distributions | `traces-and-dependencies` | Identify required waits on a forked request path | structured-logs-and-context, latency-distributions | Trace lab | 16 |
| Applied / Telemetry pipeline | `collect-and-sample` | Place collection, processing and sampling with bounded loss | traces-and-dependencies, time-series-and-instruments | Figure | 16 |
| Applied / Telemetry pipeline | `store-and-query-telemetry` | Choose storage, cross-signal joins and retention | collect-and-sample, latency-distributions | None | 16 |
| Applied / Service levels | `reliability-and-availability` | Distinguish failure-free time from fraction available | observe-a-service | Availability lab | 16 |
| Applied / Service levels | `service-levels-and-budgets` | Specify a request contract and calculate budget | reliability-and-availability, latency-distributions | SLO lab | 17 |
| Applied / Service levels | `burn-and-alerting` | Evaluate paired windows and route an actionable alert | service-levels-and-budgets | Burn lab | 17 |
| Applied / Resilient operations | `queues-and-cascades` | Trace retry feedback and compare finite admission | traces-and-dependencies, burn-and-alerting | Cascade lab | 17 |
| Applied / Resilient operations | `capacity-and-degradation` | Evaluate headroom after a fault and design degradation | queues-and-cascades, reliability-and-availability | None | 15 |
| Applied / Resilient operations | `recovery-and-backups` | Check recovery time, data loss and restored correctness | capacity-and-degradation | Figure | 16 |
| Advanced / Diagnostic practice | `diagnose-and-respond` | Rank hypotheses and validate a mitigation | store-and-query-telemetry, queues-and-cascades | None | 15 |
| Advanced / Diagnostic practice | `probes-and-synthetic-tests` | Design a bounded exercise and separate kinds of health | diagnose-and-respond, recovery-and-backups | None | 15 |
| Advanced / Deployment and evidence | `telemetry-for-apps-and-platforms` | Compare browser, JVM and Kubernetes evidence | probes-and-synthetic-tests, collect-and-sample | None | 16 |
| Advanced / Deployment and evidence | `telemetry-for-jobs-and-isolated-networks` | Adapt evidence to batch work and bounded egress | telemetry-for-apps-and-platforms, store-and-query-telemetry | None | 15 |
| Advanced / Deployment and evidence | `reliability-evidence` | Produce a reproducible before/after reliability decision | telemetry-for-jobs-and-isolated-networks, capacity-and-degradation, burn-and-alerting | Trace lab | 16 |

## Figures and labs

- Service measurement boundary, telemetry pipeline and restore timeline use shared static figures.
- Trace and dependency replay switches between baseline, five seeded symptoms and recovery. Native selectors connect spans, parent relationships, log context and a selected critical-path explanation. This is a logical-time fan-out model with one API and two required branches on a normal request. It omits unsynchronised clocks and incomplete spans from its computation. Lessons teach both caveats.
- Histogram explorer changes the number of slow observations and switches between fine and coarse bounds. It compares raw nearest rank, the enclosing bucket and exact threshold share when the threshold is a boundary. Small synthetic samples and fixed latency values are inspectable.
- Availability explorer varies operating and restoration time in an alternating-cycle model. SLO explorer varies the target and observed bad-event count for a fixed eligible population. Burn explorer varies short and long window error fractions. No-traffic evaluation remains undefined. The burn model derives both windows from two disjoint input counts so the nested windows share the correct observations.
- Cascade replay models offered work, service capacity, finite queue, drops, backlog and optional one-time retry. Compare no retries and bounded queues at the same demand. Discrete intervals omit timeout distributions. The model reports attempted operations separately from user demand.

## Assessment and progressive case

Each lesson ends with a revealable worked exercise and a scored knowledge check. Each of seven units combines lesson decisions in a fresh scenario. The scored capstone uses a versioned, runnable Node fixture and an independent result oracle. The learner records before/after evidence for computation, memory pressure, transport wait, database work and dependency errors using matched offered demand and a fixed deadline. A correct diagnosis joins each trace and log by identifier, then checks the independently sampled resource interval and a healthy control. The oracle checks the exact expected reading, station and freshness from 0 to 60 seconds, including a 250 ms inclusive deadline. The capstone adds a release decision, paging rule, recovery check and a bounded telemetry design. Scored feedback measures closed questions and a rubric reviews the submitted evidence. Only benign synthetic failure scenarios are used.

## Misconception register

| Misconception | Teaching check |
| --- | --- |
| Green internal check implies good user experience | Contrast API success with freshness and browser completion. |
| One counter is one time series | Calculate the Cartesian label-space bound and explain actual series counts. |
| Mean, per-instance p95 and merged percentile are interchangeable | Compare raw order, pooled bucket counts and a threshold share. |
| Trace spans sum to request duration | Compare the parallel waterfall and elapsed critical path. |
| No logs, empty query or absent traces means no failures | Test loss and sampling and preserve an explicit missing state. |
| A tail-sampled trace set yields the request error rate | Keep the all-eligible counter independent of trace selection. |
| Mean time between failures includes downtime in every convention | Declare the operating-time convention and measure restoration separately. |
| Availability is reliability and an SLA is an SLO | Compare alternating cycles, failure-free probability and agreement outcomes. |
| Budget percentage is the same as a number of bad events | Multiply by eligibility and keep window and scope visible. |
| An anomalous metric always warrants a page | Compare alert completion, intervention and low-traffic confidence. |
| More replicas or retries always increase resilience | Model shared dependencies, lost headroom and attempted work. |
| A replica is a recoverable backup | Restore a known version and verify content, measured outage and loss. |
| Probes measure identical things | Separate liveness, readiness, startup, synthetic and real-user evidence. |
| More telemetry is always better | Compare what extra fields answer against collection and retention costs. |

## Numeric reference cases and verification

| Case | Reference outcome |
| --- | --- |
| 4 route templates × 3 outcomes × 5 instances | At most 60 series for one simple metric under the stated dimensions. |
| 100 observations with 94 at 90 ms and 6 at 350 ms | Nearest-rank p95 is observation 95, or 350 ms. Fine bounds at 100, 250 and 500 ms put it in (250, 500] ms. The fraction at or below 250 ms is 94%. |
| Baseline trace with 10 ms initial work, parallel 40 and 60 ms branches, 10 ms finishing work | 80 ms elapsed, 100 ms summed parallel wait. The dependency branch determines the normal critical path. |
| Repairable cycle with 99 h up, 1 h down | Model availability 99%. The cycle data alone do not establish failure-free survival over any fixed mission time. |
| 99.9% SLO, 50,000 eligible requests, 35 bad | 50 allowed, 15 remaining, 99.93% good. No eligible requests means no measured SLI. |
| 99.9% SLO, short error 2%, long 1.5%, fast threshold 14.4 | Burn rates 20× and 15×. Both cross the threshold. A 14.4× constant burn for 1 h spends 2% of a 720 h budget under uniform demand. |
| Demand 12/interval, capacity 8, waiting room 4 | First interval serves 8 and queues 4, second serves 8 and drops 4. One-time retries increase next-interval attempts. |
| Snapshot at 12:00, outage 12:08, verified recovery 12:20 | 12 min disruption, 8 min data-loss interval if committed data cannot be replayed. |
| 100 events/s × 500 B × 86,400 s/day | 4.32 GB/day raw or about 30.24 GB over seven days, before indexing and replication. |

Use $t$ for elapsed time, $U,D$ for mean up and down time, $A$ for availability, $N$ for eligible requests or population size, $F$ for bad requests, $S$ for the target fraction, $B$ for burn, $R$ for arrival rate, and $C$ for capacity. The lesson reference page will specify units and assumptions next to each equation.

Verify limiting cases and comparisons in focused Node tests, run the capstone fixture directly with a separate oracle, and exercise controls via targeted browser tests once registered. Run README checks and review equations, IDs, assessment keys and coverage against this plan. Record independent technical and instructional reviews separately from human approval.

## Preflight reconciliation

The Batch 8 integration brief identifies the fictional renewable-powered research station as an optional shared setting. The station replay uses its readings journey in a self-contained fixture. The integration record reports that the preliminary Claude runs exhausted disk space before a plan was saved. This course independently checked primary sources before the plan commit. The Batch 8 independent standards review corroborates the W3C Level 1 wire contract, OpenTelemetry 1.63.0 sampler defaults and maturity, Collector trace affinity, and classic versus native Prometheus aggregation. That review evaluated those standards, with no independent review of this course’s implementation or instruction recorded here.

## Implementation verification

Author review on 2026-12-05 checked lesson order, source mapping, rubric and scoring keys, units, duplicate aliases, and limiting cases. The delivered course has 3 groups, 7 units, 18 lessons, 3 diagrams, 6 labs, 53 glossary entries and 41 scored items across 26 assessments. Study time totals 385 min. Scope and current-tool checks are documented above. Independent instructional and technical review of the finished course and human subject-matter approval remain pending.

- Seven focused Node tests cover catalog contracts, histogram resolution, availability, no-traffic budget behaviour, nested burn, queue conservation with retries, and the full station oracle and trace accounting. The worktree Node suite had 404 passes and three PostgreSQL-dependent skips. Type checking and production compilation passed on Node.js 26.14.0 with the Batch 8 integration dependency tree, including TypeScript 7.0.2.
- Chromium and WebKit each passed eight course checks using local registration for verification. Those checks exercised every lesson route, lab and static figure, Sources and downloads, reference equations, glossary keyboard interaction, scoring, completion and reset at 320 and 1,280 px in light and dark. A separate Chromium run submitted all seven unit checks and verified each passing status.
- With the trace on Database scan, pressing Space on Apply mitigation changed Request elapsed from 280 ms to 80 ms. In the burn lab, six left-arrow presses changed the short burn from 20.00× to 14.00× and cleared the page while long burn remained above threshold at 14.50×.
- Twelve command-line runs from the production replay assets matched the independent oracle for baseline and all five faults before and after mitigation. A deliberately inconsistent oracle failed with an assertion. Each seeded fault reduced good outcomes from 100/100 to 80/100 in model time. The dependency fault left p95 at 80 ms and produced 20 fast failures. Its mitigated variant restored 100 good readings and explicitly marked 20 missing overlays. The exercise uses logical intervals and models CPU work, memory pressure, transport wait, database work and dependency failure. It leaves measurement in a deployed service for follow-on work.
- The full Chromium run recorded 318 passes and one navigation interruption in the existing Requirements Engineering viewport check while the local build was running. An isolated rerun of that exact check passed. Course registration and preparation used temporary local wiring for verification. Permanent preparation links and the independent AI review are recorded in the [Batch 8 report](batch-08/README.md).

## Future candidates

Formal survival and queueing inference, consensus, advanced storage administration, detailed capacity forecasting, SRE team design, multi-region certification and hands-on vendor deployments belong in follow-on material.

## Excluded topics

Intrusion, exploitation, evasion and disruptive tests against live systems.
