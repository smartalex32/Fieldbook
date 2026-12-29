# Observability & Reliability Engineering · visual and language plan

18 lessons. Drawings 3 → 55. Lessons with a lab 7 → 15.

## Live errors and misleading results

Corrected in this change. The original findings below refer to `42227862`. Each fix gives the updated lines relative to this course. Checked the affected lessons at 390 and 1280 px in light and dark.

- `labs/models.js:19–20` and `labs/HistogramLab.jsx:73,104–107`. Select coarse and zero slow. The pure model returns counts 100 and 0 but null for the deadline share. Every reading is ≤100 ms, so the 250 ms share is exactly 100%. Collapse equal lower and upper bounds. At six slow show the 94–100% interval inferred only from stored counts. The first panel shows differences between cumulative counts. Correct “disjoint counts each bucket stores” and call the result the on-time share. Good readings also require correctness.
  - **Corrected.** `labs/models.js:14–24`, `labs/HistogramLab.jsx:52,73,83–84,105–108`. Tested coarse bounds with 0, 6 and 100 slow readings. The on-time result is 100%, 94–100% or 0–100% respectively. The caption distinguishes interval and cumulative counts, and timing from correctness.
- `labs/TraceLab.jsx:181` says the trace ID locates a specific span. All six spans in `capstone/station-model.mjs:86–96` belong to the same trace. Select Database scan and change selection from root to Database read. The span ID picks the event’s operation. The trace ID alone leaves all six candidates.
  - **Corrected.** `labs/TraceLab.jsx:181`. Checked the [OpenTelemetry span field](https://opentelemetry.io/docs/specs/otel/logs/data-model/#field-spanid) against the event and selected Database read in both lessons. Only the span ID singles out the operation in this trace.
- `applied.js:45–53`. There are two unmeasurable cases and one measured result. 0.10/0.33≈30.3% is a valid share. Qualify the failed scrape row as “No usable samples across the window”. One failed scrape need not erase the range. Likewise `applied.js:69` needs confirmed coverage before concluding no traffic from the latest scrape and a zero observed rate.
  - **Corrected.** `content/applied.js:45–53,69`. The table now has two gaps and a measured 30.3%. The example requires coverage across the window. Checked [Prometheus rate and missed scrapes](https://prometheus.io/docs/prometheus/latest/querying/functions/#rate).
- `applied.js:112`. At 99.95%, 12 failures against 10 allowed gives 19988/20000=99.94%. Say “Two failures over budget. The service missed its target.” The current answer says the window exceeded the target.
  - **Corrected.** `content/applied.js:112`. The worked answer now reports a miss. Recomputed 19988/20000 = 99.94%, two failures beyond the budget.
- `labs/ServiceLevelLabs.jsx:7,87–105`. At 51 bad out of 50000 and target 99.90%, good share 99.898% rounds to 99.90% beside “Over budget”. Use three decimals and the exact count. Switch traffic off and the slider can still claim 51 bad despite zero eligible. Disable it and show no active count. Replace “No data” with “No eligible requests” for known zero traffic.
  - **Corrected.** `labs/models.js:28–31`, `labs/ServiceLevelLabs.jsx:89–106`. Verified 49, 50 and 51 failures give 99.902%, 99.900% and 99.898%. Removing traffic hides the slider, shows no eligible requests and preserves the setting for the next measured window.
- `advanced.js:49`. The command name alone is incomplete for the suggested aggregation. Give `jfr view all-views sample.jfr` with a supplied recording. `advanced.js:81–87` reports use at the limit, but 198/200=99%. Say “Near its limit. Throttling was recorded in 45% of periods.” This does not establish the cause of lost readiness.
  - **Corrected.** `content/advanced.js:49,87`. Checked the [JDK 21 view syntax](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jfr.html). The example now names the recording. It reports 99% use and 45% of periods throttled without inferring a cause for lost readiness.

**Scored items.** Corrected only “inside” to “at or before” in `content/assessments.js:15`. The explanation and key still hold because 20+max(60,30)=80 ms exactly. Flag for review only at `content/assessments.js:14`. The explanation calls the 68 on-time responses “good outcomes” without evidence of correctness. The key is sound because 68/110 ≈ 61.8% were on time. Left unchanged.

## Sequence and shared parts

Assume a rate, a short program and a ranked list are familiar. In 1 introduce the phone’s freshness test before naming the signals. At 2 show one counter before multiplying labels. At 3 use the span reminder before header fields. At 4 distinguish ranked waits from cumulative counters. At 6 follow the same trace into storage. Before 7 read le as “less than or equal to” and convert 250 ms to 0.25 s. At 8 switch from requests to hours, then return to eligible attempts in 9. At 10 mark which denominator belongs to which time window. At 11 count attempts separately from people. At 14 use the earlier forked request. At 16 keep the four observation windows separate. Before 18 offer supplied output alongside the optional Node exercise.

Share rank markers, cumulative points, request tracks, missing intervals, paired threshold bars, reset and a disclosure for exact values. Use PlotKit for scales and SystemPlot at narrow widths. Keep a fixed axis across before/after traces and label genuine scale changes. Separate counts, percentages and percentage points. Use decimal GB and binary MiB.

### Shared replay for lessons 5 and 18

Keep `capstone/station-model.mjs`. Scenario choices Baseline, CPU work, Memory pressure, Network delay, Database scan and Dependency error. Mitigation off/on. Select root Reading API, Prepare reading, Database read, Metadata client, Metadata handler or Return reading. Outline the selected component and span, show its parent and attach the event marker by both IDs. Distinguish the longest required branch from the selected one. The first request is the illustrated example. All times below are logical milliseconds.

- Prepare = CPU + pause. Start database and metadata together. Metadata = transport + handler. Start handler halfway through transport time after the branch starts. Finish 10 after the longer branch ends. Baseline CPU 10, pause 0, database 40, transport 20, handler 40. Event reading_returned on root at 80.
- For affected slots change just the named inputs. CPU 210 gives encoding_work_high at 210. Pause 220 and resident memory 96→480 MiB give memory_pause at 230. Transport 220 gives metadata_transport_wait at 270. Database 260 and rows 1→5000 give database_scan at 270. Each event marks the affected span’s end.
- Dependency uses transport 10 and handler 10. Failure event metadata_failed at 10+5+10=25. Both branches still finish. Mitigation keeps those short times and changes the response and event as specified in 18. Other mitigations restore baseline. Show a matching resource window by time and component, separate from the trace ID.
- Slots 0–99 start every 400 ms. Change every fifth starting at zero except in baseline. Even slots north 18.4 °C age 30 s, odd south 21.1 °C age 42 s. Require status 200, correct station and temperature, age 0–60 s, elapsed 0–250 ms inclusive and explicit indication of any omitted overlay. Check that indication separately as in the oracle. Rank 95 includes errors. No overlapping requests, queue saturation, sampling or clock skew. I evaluated the six unmitigated pure model cases, the coarse histogram edge, budget rounding case and three queue settings directly. No command-line fixture suite was run.

## Public checks and limits

Read 29 December 2026. Unnumbered references are rolling web editions.

- 1–5. [W3C Trace Context Level 1](https://www.w3.org/TR/trace-context/) specifies version 00 and the parent update. [Prometheus histograms](https://prometheus.io/docs/practices/histograms/) give inclusive cumulative classic buckets. Nearest rank in 4 uses raw requests, distinct from a query estimate.
- 6–7. [OpenTelemetry tracing SDK 1.63.0](https://raw.githubusercontent.com/open-telemetry/opentelemetry-specification/v1.63.0/specification/trace/sdk.md) gives ParentBased with AlwaysOn root and marks ProbabilitySampler Development. [Contrib tail sampling main](https://raw.githubusercontent.com/open-telemetry/opentelemetry-collector-contrib/main/processor/tailsamplingprocessor/README.md) labels traces beta. [Collector resiliency](https://opentelemetry.io/docs/collector/resiliency/) covers queue loss. [Prometheus functions](https://prometheus.io/docs/prometheus/latest/querying/functions/) describe rate extrapolation and reset handling. [Native histogram specification](https://prometheus.io/docs/specs/native_histograms/) records stability in 3.8.0 and explicit scraping from 3.9. No language implementation, distribution defaults, storage multiplier or query output verified.
- 8–13. [Google SRE Workbook chapter 5](https://sre.google/workbook/alerting-on-slos/) supports the 14.4× pair and 2% illustration. Cycle endpoints, deadlines, rates, admission order and loss targets are case assumptions. No survival probability or production paging threshold inferred.
- 14–18. [Kubernetes v1.38 probes](https://kubernetes.io/docs/concepts/workloads/pods/probes/) distinguish startup, readiness and liveness. [Web Vitals](https://web.dev/articles/vitals) describes interaction responsiveness. [Oracle Java SE 21 jfr](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jfr.html) requires a view and recording. [Slurm sacct](https://slurm.schedmd.com/sacct.html) defines MaxRSS per step across tasks. Actual sensor coverage, scheduler accounting plugins, recordings and live cause of any symptom remain unconfirmed.

## Reading the plan

Read with the [course plan](observability-reliability-engineering-course-plan.md) and [visual guide](visualization-design-language.md). Line references use ea3499c7 under [the course](../src/courses/observability-reliability-engineering), with bare lesson filenames relative to content/. Keep published routes, order, lesson, question and choice IDs and all answer keys. Use each opening as a lead or keep an equivalent one. Expand abbreviations on first use in each lesson. Add any extra example inputs beside the drawing as illustrative assumptions.

Each bullet is one inline StaticFigure directly after the quoted concept. Keep retains the subject and ID with the specified refinements. Replace redraws under the same ID. Follow Security+ and Photonics with a local diagram catalogue, conceptFigures, FigureKit and pure model functions shared with the lab. Use the named quantities as short direct labels, the calculation in accessible text or an adjacent table and the final observation in the caption. Draw requests in accent, replies in teal, commands dashed, limits dotted, failures crossed and unknowns hollow. Use ink and theme tokens. Avoid sentences in artwork.

Lab controls use whole steps unless specified. Parentheses give defaults. Show the stated comparison while paused. Use LabBench, keyboard controls and reset. For sequences, show the full path with a single cursor, step and pause. Recompute every readout before rounding. Keep zero distinct from missing. Unlisted lessons use the fixed comparisons. At 320 and 375 px stack subject, aligned plot, controls and reading. Keep the deciding tick visible. For implementation, verify the cases below and extremes, then check both themes there and at 1280 px with touch, keyboard, reduced motion, 200% text, zoom and focus return. These are handoff checks. This plan used source inspection and arithmetic without running the app or test suites.

## Observe a service

### 1. What can you observe? · `observe-a-service`

The dashboard says every reading arrived. Your phone shows yesterday’s temperature.

`foundations.js:14` “Draw a line around the step you measure. A successful reply at the edge only tells you what reached that line.”

- Keep `observe-a-service` after “Begin at the user boundary”. Extend the browser, edge, reading service and source ladder through display. End two measurement brackets at reply and render. Of 2000 successful replies 120 show stale data, 120/2000=6%. The last check matters.

- Add `one-slow-reading` after “Three views of one request”. Align one highlighted 350 ms request with a counter increment, a warning event and a timed span. Three views of one reading, one addition to the request count.

- Add `idle-queue` after “Compare service demand with resource pressure”. Draw eight database connections busy with four waiting and two of eight web workers busy. 8/8 versus 2/8=25%. A quiet web tier can hide a full pool.

### 2. Time series, instruments and cardinality · `time-series-and-instruments`

A shop’s till counts all sales since opening. How many happened in the last minute?

`foundations.js:31` “A label is a short name and value attached to the measurement. A counter normally rises or stays flat until it resets.”

- Add `signed-gauge` after “Choose the instrument by the question”. Use four event ticks acquire, acquire, release, acquire. Completed acquisitions 1,2,2,3 versus occupied 1,2,1,2. Three taken minus one returned leaves two in use.

- Add `reset-trace` after “Turn cumulative counts into rates”. Plot (0 s,400), (60,520), restart at 60 after the sample, (120,30). First rate (520−400)/60=2/s. Next 30/60=0.5/s if counted from the known reset. The fall is no negative work rate.

- Add `label-lattice` after “Every label combination has a cost”. Draw four route columns by three outcome rows on five instance sheets. 4×3×5=60 intersections. Adding 200 station values gives 12000 possibilities. Separate possible from observed.

**Lab `series-count`** “Add a station label. How many combinations could one metric now have?” Routes 1–8 (4), outcomes 1–5 (3), instances 1–10 (5), station dimension off/200 (off). Show active grid against a ghost 200-sheet stack, bound=product of selected counts. Default 60, enabled 12000, one instance enabled 2400. No churn, sparse combinations or bucket series.

### 3. Structured logs and request context · `structured-logs-and-context`

Two calls share one order number. Which one wrote the warning?

`foundations.js:48` “A trace follows the whole request. A span is one timed part of it. Carry the trace number forward and identify the current part separately.”

- Add `buffered-log` after “Make events queryable”. Mark event at 200 ms and collector observation at 260 ms on aligned clocks. 260−200=60 ms delay. Keep the event time alongside the observation.

- Add `parent-change` after “Pass the operation identity”. Draw two successive outgoing traceparent strips for version 00. Use schematic fields 2,32,16,2 hexadecimal characters plus three separators=55. Hold trace T fixed and change parent A→B. The immediate caller changes.

- Add `join-record` after “Correlate with limits”. Draw two database spans A and B under T. Lead a metadata_timeout event labelled T/B to the second only. Two matches by trace become one with the span.

## Paths and distributions

### 4. Latency distributions and histograms · `latency-distributions`

Most people get their reading quickly. How slow is the person near the back of the queue?

`foundations.js:70` “Sort the waits shortest first. Round 95% of the count up to a whole position and read that wait.”

- Add `ranked-tail` after “Give the tail a population”. Plot latency by rank 1–100. Ranks 1–94 at 90 ms, 95–100 at 350. Mean (94×90+6×350)/100=105.6 ms. Mark rank 95 at 350, well above the mean.

- Add `bucket-differences` after “Preserve bucket counts across instances”. Draw cumulative points at 100/94, 250/94 and 500/100 (ms/count) plus +Inf/100. Adjacent differences 94,0,6,0 give the individual counts.

- Add `hidden-threshold` after “Match precision to the decision”. Shade (100,500] over the 250 ms line. Move the six points from 350 to 200. Same coarse counts, 94% versus 100% within target. Positions were lost.

**Reuse `histograms`** “Move from six slow readings to five. Return to six and hide the 250 ms edge. What can you still say?” Slow s 0–100 (6), fine/coarse (fine). Plot 100−s at 90 and s at 350. Keep the raw staircase apart from stored inclusive points at 100, optional 250, 500. Rank 95 jumps from 350 at six to 90 at five, shares 94%,95%. Coarse six gives (100,500] and share bounded 94–100%. With none slow both bounds are 100%. No interpolation or failures. Infer only from counts in the stored view.

### 5. Trace a request and its dependencies · `traces-and-dependencies`

Two people look up different records at the same time. Must you add both waits?

`foundations.js:89` “Read the bars from left to right on one clock. A child bar can lie entirely inside its parent.”

- Add `nested-lookup` after “Follow parentage and elapsed time”. Draw the baseline 0–80 ms root and metadata client 10–70 enclosing handler 20–60. 60−40=20 ms outside the handler. Nested time is already included.

- Add `parallel-finish` after “Look for the branch that must finish last”. Plot preparation 0–10, database 10–50, metadata 10–70, finish 70–80. 10+max(40,60)+10=80 ms. Shortening the first lookup by 20 changes nothing.

- Add `shifted-join` after “Separate wait from work”. Extend the database bar to 270. Finish 270+10=280 ms, 30 beyond the 250 deadline. The critical branch swaps.

**Reuse `traces`** “Select Database read. Switch from Baseline to Database scan. Which branch sets the finish now?” Use the shared replay below, Baseline and Reading API initially, mitigation off. Lock both views to 0–300 ms for comparison. Baseline 80 ms, database 40, one row examined. Scan 280 ms, database 260, 5000 rows. Mitigation restores 80 and one row. Compare the event marker at 270 with the parent end at 280.

## Telemetry pipeline

### 6. Instrument, collect and sample · `collect-and-sample`

The service is still answering but its reports stop reaching the dashboard. How long before evidence is lost?

`applied.js:15` “Instrumentation is code that records what happens. The software development kit gathers those records and sends them on.”

- Replace `collect-and-sample` after “Follow the data from code to storage”. Draw three distinct streams, metric points, log lines and nested spans, entering separate enabled pipelines. Mark one trace queue with 3 of 5 equal segments filled, 3×4000=12000 spans. Do not mix signal units.

- Add `export-fill` after “Make collection failure visible”. Plot depth against seconds at 2000 spans/s with a 20000 ceiling. At 10 s full, 12 s produces 4000 drops. Reopening at 2000/s leaves depth unchanged.

- Add `selection-bias` after “Sample traces for the intended question”. Draw 10000 requests as two scaled bands for 100 failures and 9900 successes. Retain all failures and exactly 1% of successes here. 100/(100+99)=50.25% versus 1% overall. The selected set cannot estimate prevalence directly.

**Lab `export-buffer`** “Interrupt export for twelve seconds. Restore it at the arrival rate, then double it.” Interruption t 0–20 s (12), resumed rate r 0–6000 by 500 spans/s (2000). Plot queued=min(20000,2000t), drops=max(0,2000t−20000). After restart add 2000−r per second, clamp to 0–20000 and count overflow. Default 4000 lost and 20000 held, 4000/s clears in 10 s, t=5 at 4000/s loses none and clears in 5 s. Ignore batching, expiry and disk limits.

### 7. Storage, queries and retention · `store-and-query-telemetry`

A chart is blank this morning. Did nobody visit, or did the recorder stop?

`applied.js:33` “A scrape is a scheduled collection of measurements. A dashboard asks a data store for results.”

- Add `pooled-latency` after “Read one filtered series, then pool the instances”. Draw strips of 60 and 40 attempts with 57 and 37 within 250 ms. 57/60=95%, 37/40=92.5%. Pool 94/100=94% instead of averaging to 93.75%.

- Add `absent-rate` after “Follow the evidence from aggregate to event”. Align 5 min strips for complete idle, absent samples and 4 timely of 40. Mark undefined 0/0, unseen denominator and measured 10% separately. Only the last gives a point.

- Add `raw-retention` after “Size for investigations and audit deletion”. Plot bytes retained over days before expiry. 100×500×86400=4.32 GB/day. Day 7 gives 30.24 GB, half-sized records 15.12. Slope depends on record size.

**Lab `pool-sources`** “Hide the second instance. What can you still report about the whole service?” A fixed 57/60. B timely 0–40 (37), coverage complete/missing/idle (complete). Stack counts and keep full-scope result separate from observed. Default 94%, missing observed 95% and full unknown, idle confirmed zero B traffic gives full 95%. No counter resets or rate extrapolation.

## Service levels

### 8. Reliability and availability · `reliability-and-availability`

A lift is out for only an hour in a hundred. Will it run through an entire shift without stopping?

`applied.js:89` “A mission is the stretch of time you need the service to keep working without a break.”

- Add `interrupted-shift` after “State what counts as functioning”. Show the same 1 h outage at hour 4 or 90 of a 100 h record. Both give 99/100 available. Only the second leaves the first eight hours uninterrupted.

- Add `clock-endpoints` after “Keep the clocks separate”. Mark failure at hour 99, diagnosis 99.25, verified return 100. Restore time 100−99=1 h includes 0.25 h before diagnosis. State the operating-time convention.

- Add `cycle-fraction` after “Compute the long-run operating share”. Plot 99/(99+D) for D 0–48 h. Mark D=1 at 99% and D=3 at 97.06%. Longer repairs change the time share.

**Reuse `availability`** “Keep 99 hours of operation. Extend restoration from one hour to three. Which interval stays fixed?” Up U 0–200 h (99), down D 0–48 h (1). Draw the cycle against a pinned 100 h reference and the fraction U/(U+D). Default 99/100, then 99/102≈97.06%, both zero undefined. Complete representative cycles, no survival distribution.

### 9. Service levels and error budgets · `service-levels-and-budgets`

How many late or wrong readings can the team afford this month?

`applied.js:108` “An eligible attempt belongs in the count even when it fails. To pass, the reading must be correct, current and arrive in at most 250 ms.”

- Add `qualifying-events` after “Write the contract in observable terms”. Draw a current reply at 250 ms, a late one at 251 and a stale one at 90. 1/3 qualifies. The fastest still fails.

- Add `budget-ledger` after “Calculate the available room for bad outcomes”. Draw 50 allowance marks against 35 filled. 50000×0.001=50, 50−35=15 left. A denominator of 50000 makes one mark 0.002 percentage points.

- Add `rolling-edge` after “Choose a window and a policy”. Slide a 30-day window one day. Three failures leave, one enters, 35−3+1=33. A rolling window can improve without a calendar reset.

**Reuse `objectives`** “Raise failures from 35 to 60. Turn off eligible traffic. Is this a perfect result?” Bad F 0–200 (35), target 99.50–99.99% by 0.01 (99.90), traffic on/off (on). With N=50000 draw allowance N×(1000000−target in parts per million)/1000000, subtract F, good=(N−F)/N. Default +15 and 99.930%, 60 gives −10 and 99.880%. Off N=0, no measurement, disable bad control. All outcomes known, fixed population.

### 10. Burn rate and actionable alerts · `burn-and-alerting`

Last hour’s errors are still on the chart. Should someone be woken now?

`applied.js:128` “A burn of one means errors are using the allowance at the planned rate. A page asks someone to act immediately.”

- Add `budget-pace` after “Express error rate relative to budget”. Draw 720 hourly widths under a 30-day allowance. 14.4/720=2% spent in one hour at uniform demand. A burn multiple is not a percentage.

- Add `uneven-demand` after “Compare windows with unequal traffic”. Plot busy and quiet hour failures 1200 and 120 against 72000 and 7200 attempts. Both burn 16.67×. Shares of 25920 failures allowed are 4.63% and 0.46%. Traffic changes the cost.

- Add `nested-burn` after “Pair windows to check that impact persists”. Draw 55 min with 160 failures and final 5 with 20 inside a single hour. 20/1=20×, (160+20)/12=15×. Both exceed the 14.4 line.

**Reuse `burn`** “Reduce recent failures from 20 to 14. Does the hour still cross the line? Does anyone get paged?” Recent s 0–100 (20) of 1000, preceding e 0–500 (160) of 11000. Display aligned bars s and (s+e)/12. Page only when both strictly exceed 14.4. Default 20/15 on. At 14 get 14/14.5 off. At 15 and 157 get 15/14⅓ off. Complete traffic only, one rule, no notification delay.

## Resilient operations

### 11. Queues, backpressure and cascading failure · `queues-and-cascades`

Twelve people arrive every minute. Eight get served. What happens when those turned away come straight back?

`applied.js:168` “Backpressure asks callers to slow down. Count waiting people separately from repeat attempts.”

- Add `waiting-room` after “A buffer holds work the service cannot yet do”. Draw eight service positions and four chairs. In interval one 12−8=4 wait. Next interval starts with 4, so 4+12−8−4=4 turned away.

- Add `retry-wave` after “Retries can increase dependency load”. With no chairs show eight served, four returned to next interval. 12+4=16 attempts, still eight served. Attempts grow without new customers.

- Add `stable-work` after “Decide where excess work stops”. Plot a steady ten completions/s and mean time 0.4 s through the same boundary. Shade 10×0.4=4 in the system on average. Contrast the rising queue outside this steady assumption.

**Reuse `cascade`** “Turn on one retry. Remove the waiting room. Which bar grows while completions stay flat?” Eight intervals, fresh d 0–20 (12), capacity c 0–20 (8), waiting w 0–12 (4), retry off/on (off). Start q=r=0. Show attempts d+r, free=c+w−q, admit=min(d+r,free), serve=min(c,q+admit), drop=d+r−admit. Next q=q+admit−serve. Next r=max(0,d−free) if on, else 0. Existing work first, then fresh before retries. Totals attempts/served/dropped/end queue 96/64/28/4, retry 120/64/52/4, then w=0 gives 124/64/60/0. No timeouts or retries after interval eight.

### 12. Capacity, redundancy and graceful degradation · `capacity-and-degradation`

One checkout closes at the busiest time. Is there room for the extra customers elsewhere?

`applied.js:187` “Useful capacity counts work that still meets the deadline and gives the right answer.”

- Add `useful-throughput` after “Measure useful capacity”. Plot good requests/s against offered 80,150,180 for a hard 160/s ceiling. Points 80,150,160. At 180 the last 20/s cannot meet the goal in this example.

- Add `shared-limit` after “Budget capacity after a loss”. Three 80/s tributaries feed a shared database. Cross one. 2×80−150=10 spare before the database, min(160,140)−150=−10 after it. A shared limit can erase the reserve.

- Add `degraded-screen` after “Plan the degraded service before an incident”. Show two phone screens at the same timestamp with fresh 18.4 °C, age 30 s. Remove the overlay on one, mark unavailable. Two valid readings, one overlay. State the contract.

**Lab `useful-capacity`** “Lose one replica. Lower database capacity to 140. Will bringing the replica back fix the deficit?” Live copies 1–4 (2), database 100–320 by 10 requests/s (240), demand 100–250 by 10 (150). Mark min(80×copies,database)−demand. Default +10, database 140 gives −10, three copies still −10. Even spread and instant switching only.

### 13. Backups and verified recovery · `recovery-and-backups`

The service reopened at 12:20, but the last recorded reading is from noon. Which deadline did it miss?

`applied.js:204` “Count backwards from the interruption for data loss and forwards for time without service.”

- Keep `recovery-and-backups` after “Measure the two recovery intervals”. Keep copy 12:00, loss 12:08 and verified return 12:20. Bracket 8 min back against 5, 12 min forward against 15. Only the time target passes.

- Add `replay-point` after “Replication and backups address different losses”. Draw committed marks from 12:00 to 12:07 with a separate replay log. Replaying through 12:05 cuts age from 8 to 3 min. Show the missing two latest writes.

- Add `restore-check` after “Verify the restored function”. Place the 12:07 record on the original timeline and leave an empty spot on the recovered one. A successful read at 12:20 cannot prove this record survived.

**Lab `restore-clocks`** “Replay to 12:05. Delay verification to 12:24. Which target now fails?” Point minute 0–8 (0), verified minute 8–30 (20), noon origin, failure minute 8. Draw 8−point≤5 and verified−8≤15. Default 8/12 fail/pass. Point 5 gives 3/12 pass/pass, verified 24 gives 3/16 pass/fail. Verified commits assumed, no replay cost model.

## Diagnostic practice

### 14. Diagnose and respond to an incident · `diagnose-and-respond`

The phone waits longer after an update. Is the remote service doing more work?

`advanced.js:14` “A useful check separates two possible causes. Processor time counts execution. Elapsed time also includes waiting.”

- Add `matched-slices` after “Bound impact and establish a timeline”. Align 100 attempts in the affected group and 100 controls. Mark 20 late versus 0. Difference 20/100−0/100=20 percentage points. Timing alone cannot identify the cause.

- Add `handler-gap` after “Pair every hypothesis with a discriminator”. Plot nested 40 ms handler inside 60 and 260 ms client bars. Outside time 20→220, increase 200 ms. Look beyond the handler.

- Add `same-latency` after “Mitigate, validate and learn”. Compare 280 ms CPU and transport cases. Preparation 210 versus 10, metadata 60 versus 260. Both total 280. Different measurements point to different work.

**Lab `call-gap`** “Hold the client at 260 ms. Increase handler time. How much delay remains outside it?” Client 60–300 ms by 20 (260), handler 20–client by 20 (40), clamp on client change. Draw centred inner span and gap client−handler. Default 220, handler 240 leaves 20, equal leaves zero. Gap includes all unmeasured waits, centred for illustration, aligned clocks assumed.

### 15. Probes, synthetic journeys and failure exercises · `probes-and-synthetic-tests`

A green health light stays on during a failed search. What did the light actually test?

`advanced.js:29` “A probe checks one condition. A synthetic journey repeats a known user task and checks its result.”

- Add `warm-reader` after “Choose the action that follows a probe”. Show startup success at 5 s, readiness at 20 and continuous liveness after startup. 20−5=15 s alive but warming. No restart needed.

- Add `blind-session` after “Measure an entire path”. Draw ten starts reaching the edge, nine browser reports and one lost event. 10−9=1 unknown outcome. Real-user data can omit early failures.

- Add `controlled-fault` after “Exercise one failure with a known expected result”. Split required reading and optional overlay. Seed 20 of 100 failures. Explicit fallback preserves 100/100 readings with 20 omissions. Show the missing map on the screen.

**Lab `journey-check`** “Fail the overlay and switch on fallback. Now delay the reading itself.” Fault none/overlay/reading (overlay), explicit fallback off/on (off). Mark every fifth of 100. Normal 80 ms, overlay failure 503 at 60 ms or marked 200 at 60 with fallback. Delayed read 280 ms. Require correct reading ≤250 ms. Default 80 good, fallback 100 with 20 marked, delayed read 80 even with fallback. No real probes, random traffic or cascading delays.

## Deploy and verify

### 16. Telemetry across applications and runtimes · `telemetry-for-apps-and-platforms`

Visitors say the page feels slower. The server’s chart has barely moved.

`advanced.js:49` “The heap is memory the program uses for objects. Compare what remains just after each clean-up.”

- Add `browser-shift` after “Follow the journey across the browser boundary”. Align 07:55 and 08:05 around v42 at 08:00. Browser median 180→340 ms, increase 160. Edge p95 remains 90. Use separate tracks for different populations.

- Add `post-collection` after “Separate Java application, runtime and host evidence”. Plot 10:00/10/20/30 at 50 requests/s. Heap 410,520,640,760 MB above pauses 12,15,40,95 ms and p95 110,112,150,230 ms. Gains 110,120,120 MB suggest retention.

- Add `timeout-track` after “Separate Java application, runtime and host evidence”. At 09:10:01.200 start a strip with widths 10,20,200,10 ms, ending .440 with status 504. Timeout takes 200/240≈83.3% of elapsed time. The wait dominates.

- Add `throttled-periods` after “Interpret container constraints at their boundary”. Align 198/200=99% of the container limit with 45/100 periods throttled and 30% node use. Keep scales separate. The node average hides a local constraint.

### 17. Telemetry for HPC and restricted networks · `telemetry-for-jobs-and-isolated-networks`

The field station loses its connection. Did a job finish late, or did its report arrive late?

`advanced.js:101` “Resident memory is the part held in physical memory. MaxRSS reports the largest task value recorded for the step.”

- Add `task-peak` after “Measure the job and its output”. Draw three task peaks of 300, 500, 200 MiB for one step. Maximum 500, sum 1000. The reported maximum is no job-wide sum.

- Add `offline-gap` after “Make gaps explicit in a disconnected network”. Plot local completions at minutes 5 and 10, remote receipt together at 15. Delays 10 and 5 min. Leave a visible remote gap until receipt.

- Add `buffer-volume` after “Budget collector overhead and lag”. Plot bytes over disconnection. 200×300=60000 B/s, 20×60×60000=72 MB. At minute 10 only 36 MB has arrived.

**Lab `offline-drain`** “Restore export at the incoming rate. Double it. When does the buffer empty?” Outage 0–30 min (20), capacity 36–108 MB by 6 (72), resumed export 0–180 kB/s by 30 (60). Fill at 3.6 MB/min capped at capacity. Mark excess lost. Drain at 0.06×(export−60) MB/min if positive. Default 72 stays full. Export 120 drains in 20 min. Outage 30 loses 108−72=36 MB. No framing, expiry or competing disk work.

### 18. Build before-and-after reliability evidence · `reliability-evidence`

A failed request comes back faster than a good one. Can a speed chart tell you the release worked?

`advanced.js:121` “The oracle is a separate answer sheet. Keep its expected readings and the request schedule unchanged as you compare runs.”

- Add `fixed-offer` after “Hold the workload and oracle fixed”. Draw 100 ticks, 400 ms apart starting at zero. Mark 0,5,…,95. 100/5=20 affected, 80 controls. Last start 99×400=39600 ms. Keep identical ticks after intervention.

- Add `five-causes` after “Use the same user symptom to test different causes”. Align five affected waterfalls on 0–300 ms. CPU 210+60+10=280, memory 230+60+10=300, network and scan 10+260+10=280 each, dependency 10+40+10=60 with 503. Label the changed span. Duration cannot uniquely diagnose.

- Add `fast-errors` after “Set an evidence boundary for the release”. Plot sorted latency before and after fallback with status glyphs. Twenty at 60 ms, eighty at 80, rank 95 stays 80. Good outcomes rise 80→100, with 20 missing overlays explicitly marked.

**Reuse `traces`** “Inspect the metadata handler in Dependency error. Apply mitigation. Which event moves to the root? Has p95 changed?” Same controls and rules as 5, initial Dependency error, Reading API, mitigation off. Pair request zero with the population strip. Before 503 at 60 ms, metadata_failed at 25 ms, 80/100 good. After 200 at 60 ms, overlay_unavailable at 60 ms, 100/100 good and 20 degraded. Baseline 80 ms, 100 good, none degraded. No real incident timings or sampling.
