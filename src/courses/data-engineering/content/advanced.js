import { lesson } from './lesson.js';

export const orchestration = lesson({
  id: 'de-orchestration',
  title: 'Schedule, backfill and publish by interval',
  summary: 'Recover a failed interval while preserving dependency order and downstream consistency.',
  outcome: 'Design a directed acyclic graph with interval-specific tasks and a guarded backfill.',
  prerequisites: ['de-delivery', 'de-transforms'],
  illustration: true,
  figureAfter: 'Manage dependency order and data time',
  intuition: 'The daily roll-up query succeeded, but it read yesterday’s staging output because today’s input was incomplete.',
  concepts: [
    ['Manage dependency order and data time', 'A directed acyclic graph (DAG) represents tasks and precedence edges with no cycles. An orchestrator schedules task runs according to dependencies and resource limits. In Apache Airflow a DAG run uses a data interval, the slice of time its processing covers. A regular daily run is typically scheduled after its interval ends. A successful task process and a validated data interval are different facts. Make publication depend on validation.'],
    ['Keep retries within the interval’s contract', 'A retry repeats a failed task instance. A backfill creates or reprocesses historical intervals. In Airflow 3.1, catchup handles eligible past intervals when enabled and backfill lets an operator request runs over a date range with reprocessing rules. Use the scheduled interval boundaries instead of the current clock inside transformations. A run should record input identities, code version, validations and the exact target version it publishes.'],
    ['Coordinate simultaneous runs and promotion', 'Make each task write to interval-specific staging paths. For backfill across multiple intervals, define whether readers can see partial replacement. One option is to publish a single new serving snapshot after all affected intervals validate. If two runs target the same interval, guard publication with a lock or compare-and-swap on the expected version. Dagster assets offer another orchestration model centred on produced datasets; the publication and resource promises still belong to the system design.'],
  ],
  examples: [['Recover a corrected day', 'A correction affects 4 December [00:00, 24:00) UTC. Stage against the new approved input manifest, validate counts and keys, then replace that day under one versioned publication. A supervisor should be able to locate the parent daily run, its retry attempt, the input file identities and the downstream mart revision. An unchanged retry uses the same staged input revision.']],
  questions: [
    ['A team reprocesses 30 days with a query that filters for the server’s current date. What happens?', 'Each historical run risks working on the same current day. Use the run’s declared start and end timestamps as parameters and verify that adjacent half-open intervals cover each intended row once.'],
    ['A newer scheduled run publishes while an older backfill is validating. Why check the expected base version?', 'It prevents the outdated backfill from replacing the newer release without reconciliation. The backfill can rebase on current state or be retried with controlled ownership.'],
  ],
  check: ['Which dependency should protect the serving snapshot from a bad staged interval?', ['Publish can start as soon as the scheduler starts', 'Publish waits for that candidate’s validation to pass', 'Validate after publish and discard the run report'], 1, 'The gate uses evidence for the exact staged candidate and therefore prevents that candidate from being published early.'],
  sourceKeys: ['airflow', 'dagster', 'iceberg'],
});

export const distributed = lesson({
  id: 'de-distributed',
  title: 'Distributed processing, shuffles and skew',
  summary: 'Estimate when a transformation can run locally and what distributed execution will move.',
  outcome: 'Diagnose an imbalanced stage by combining a query plan and per-task evidence.',
  prerequisites: ['de-columnar', 'de-orchestration'],
  illustration: true,
  figureAfter: 'A shuffle routes records to new workers',
  intuition: 'Adding workers makes the daily Spark job use more resources but barely changes its finish time. One station produces most of the events.',
  concepts: [
    ['Partition work at the scale where it helps', 'An execution partition is a chunk processed by a task. Its boundaries can differ from storage partitions and broker partitions. Projection and simple row filters can run independently per input partition. A single-host vectorised engine such as DuckDB can be a practical first measurement when a dataset fits its local resources. Spark adds distributed execution capacity and also introduces task scheduling, network exchange and possible spill.'],
    ['A shuffle routes records to new workers', 'A shuffle moves records between tasks to achieve a required distribution, such as putting equal keys together for a group or join. Spark can do partial aggregation before redistribution. A small dimension may be broadcast, meaning a copy goes to each participating worker so the fact input can stay put. Check actual size and worker memory before relying on a broadcast. If one key receives most data, one amount of work dominates the stage even when other tasks finish quickly.'],
    ['Use execution evidence to choose a remedy', 'Compare input bytes, shuffle bytes, task durations, spill and memory pressure. Skew is uneven work distribution. More partitions cannot split one group’s key by themselves. For an associative aggregation such as sums and counts, split a hot key into temporary buckets, compute partials, then combine by the original key. Spark Adaptive Query Execution can adjust some plans with runtime statistics. Evaluate the plan actually used and verify that any optimisation preserves semantics.'],
  ],
  examples: [['Diagnose a hot partition', 'Four stage tasks receive 10, 10, 10 and 70 MB. The last has seven times the input of a smaller task. If processing rate is similar and the last task also dominates duration, it supports a skew hypothesis. Pre-aggregate station counts per input partition, or divide a hot station into reproducible buckets and sum their counts. Compare original and revised counts and stage tails.']],
  questions: [
    ['Why can adding a worker leave an unsplit hot group nearly unchanged?', 'All rows with the hot key still land in the same group partition. The new worker can handle other work. Split and recombine an associative operation or use an engine-supported skew strategy for the appropriate join.'],
    ['A station fact stream is large but the dimension is only 16 KB. Which join plan is worth checking?', 'Check a broadcast of the small dimension so each worker can join its local fact rows. Verify dimension-key uniqueness, memory capacity and executed plan.'],
  ],
  check: ['One task spends much longer than its peers and receives most of the shuffle bytes. What should you inspect next?', ['Distribution of keys routed to the slow task', 'Average executor provisioning time across all jobs', 'Number of rows ultimately written to the serving mart'], 0, 'The disproportionate received bytes and duration suggest an imbalanced key or partition assignment.'],
  sourceKeys: ['sparkSql', 'duckdb'],
});

export const quality = lesson({
  id: 'de-quality',
  title: 'Data validation and release gates',
  summary: 'Test schema, identities, reference integrity and coverage against independent expectations.',
  outcome: 'Define pass, quarantine and block conditions for a measured interval.',
  prerequisites: ['de-transforms', 'de-schema'],
  lab: 'sensor-pipeline',
  labOptions: { initialStage: 'release' },
  labPrompt: 'Inspect the release summary. Add a duplicate station row, then switch to Validated observations and find which counts did not change.',
  labModelNote: 'All policy outcomes derive from six synthetic input attempts. In practice verify coverage against an independently established expectation.',
  intuition: 'A warehouse query returns 100 percent valid rows. One entire station may still be missing.',
  concepts: [
    ['Validate input meaning and output coverage', 'Schema checks can validate required fields, data types and supported units. Key checks enforce uniqueness at the declared grain. Relationship checks test expected references, and domain checks compare physical ranges, schedule coverage and allowed distributions. A fully valid subset can remain incomplete. Compare actual accepted keys and time intervals against an independent station schedule or source manifest. A missing dataset and an observed count of zero require different evidence.'],
    ['Place tests at the boundary that owns the decision', 'Validate source structure before transformation, reconcile dispositions at staging, then check grain and coverage of the candidate product. Quarantine invalid individual records with a reason, raw lineage and authorised access. Block a release for a systemic invariant such as a duplicated station dimension that would change the denominator. State which failures are tolerable and alert when rejection rates change.'],
    ['Use contracts and assertions together', 'A dbt model contract can enforce declared column names and types for supported materialisations and adapters. Data tests query the shaped data for failures such as null, duplicate or orphan keys. Confirm the constraints actually enforced by the chosen adapter and test a failing case. Separate source freshness, expected-input coverage and correctness of values rather than deriving all three from a green transformation status.'],
  ],
  examples: [['Define simple dbt data tests', `A station dimension may have one row per station. This dbt model property attaches generic tests for required and unique key values:

\`\`\`yaml
version: 2
models:
  - name: dim_station
    columns:
      - name: station_id
        data_tests:
          - not_null
          - unique
\`\`\`

A fact model can additionally test that station keys exist in the dimension. Test measurements and coverage separately. If two rows share A, the key tests cannot determine which one was historically correct.`]],
  questions: [
    ['Three accepted, one replayed and two quarantined account for six attempts. A seventh raw attempt turns up in the manifest. What should the gate do?', 'Report an unreconciled attempt and investigate before claiming completeness. Verify all dispositions using the manifest and stable attempt identities rather than assuming the seventh was a replay.'],
    ['All emitted fact keys have known stations, but one scheduled station never reported. Which test detects it?', 'Compare the expected station-and-interval population to accepted facts or to an authoritative dispatch manifest. A foreign key check only inspects facts that exist.'],
  ],
  check: ['The candidate joins duplicate dimension rows and increases the accepted fact count. Which gate fails directly?', ['Projection uses too few columns', 'Release preserves the declared grain', 'Measurement units are physically impossible'], 1, 'The dimension is not unique for the join key, so one observation appears more than once.'],
  sourceKeys: ['dbtTests', 'dbtContract', 'slo'],
});

export const lineage = lesson({
  id: 'de-lineage',
  title: 'Lineage, provenance and access',
  summary: 'Make each data release discoverable, attributable and governed.',
  outcome: 'Record the evidence and access policies needed to trace a published observation.',
  prerequisites: ['de-quality', 'de-orchestration'],
  illustration: true,
  figureAfter: 'Link jobs, runs and datasets',
  intuition: 'Two dashboards disagree about last Tuesday’s average. You can trace one to a corrected table release, while the other only lists a file name.',
  concepts: [
    ['Link jobs, runs and datasets', 'Lineage tracks dependencies between data and transformation steps. Provenance records origin and the evidence of how a specific result came into being. OpenLineage represents a Job as a named process, a Run as its instance and a Dataset as an input or output. Facets carry metadata such as run parameters or dataset schema. Store run and output-version identities for each publication and retain input manifests under an appropriate policy.'],
    ['Make the evidence discoverable', 'A data catalogue indexes available datasets and metadata. Metadata can describe names and types, owners, access classifications, coordinate systems and quality status. A catalogue can surface lineage and version history, but record the actual links needed by people responding to an incident. W3C PROV describes provenance in terms of entities, activities and agents. A manifest, execution and accountable organisation are examples of each.'],
    ['Govern the use as well as the bytes', 'Governance assigns responsibilities and rules for use, access, retention, and incident response. Enforce least privilege by giving roles only the data and operations required. Separate raw access from curated access, filter restricted columns or rows where appropriate, audit grants and publication, and apply policy to snapshots and exports. A trace of a correction can retain approved metadata even if deletion policy requires the underlying raw data to expire.'],
  ],
  examples: [['Trace a corrected mart value', 'The report shows mart version 42. Its producing run R42 recorded code revision r7, the input station catalogue snapshot S12 and reading manifest M19. Data test results show 3 accepted readings. The dataset owner grants operations access to the mart only. A reviewer with authorised raw access can reopen M19 and reconcile the three recorded identities.']],
  questions: [
    ['What additional identifier should a lineage event contain if the input dataset name is stable but its contents change?', 'Include the consumed snapshot or manifest revision. A dependency on the dataset name alone cannot identify which contents were used.'],
    ['If operators need a station status count and no personal contact data, what access can their role have?', 'Grant the status mart or view containing approved aggregate fields. Keep the raw contact data restricted, audit the policy and apply the same boundary to export paths.'],
  ],
  check: ['Which entry most directly supports reproducing a particular publication?', ['A dashboard name and display timezone', 'A pipeline name and its regular cadence', 'A run identifier linked to input and output versions'], 2, 'The run and concrete data versions identify what was read and produced at the time.'],
  sourceKeys: ['openLineage', 'prov', 'architecture'],
});

export const reliability = lesson({
  id: 'de-reliability',
  title: 'Liveness, freshness and reliability evidence',
  summary: 'Diagnose stalled or incomplete outputs using indicators of user-visible data health.',
  outcome: 'Define an on-time publication objective and interpret operational signals against it.',
  prerequisites: ['de-quality', 'de-lineage', 'de-event-time'],
  intuition: 'The streaming task sends heartbeats and shows no errors, yet the newest accepted observation in the mart is an hour old.',
  concepts: [
    ['Measure distinct signals', 'Liveness checks indicate whether a process is responsive. Broker lag is commonly the gap between a partition’s current end position and committed consumption position. Data freshness measures the age of the data visible to the reader using an agreed timestamp, such as the newest expected observation that has been fully published. Completeness checks which eligible observations or intervals are missing. A low-lag stream may stay stale when the upstream source stops sending.'],
    ['Define a service-level indicator around user experience', 'A service-level indicator (SLI) is a measured fraction or other performance signal. A service-level objective (SLO) sets its target over a specified time period. Define an eligible interval as a scheduled output due during that period. Count an interval as good only if its validated version becomes visible by its deadline. The on-time fraction is good intervals divided by eligible intervals. If none are eligible, report the fraction as undefined and explain the schedule.'],
    ['Make the diagnosis operational', 'Instrument each boundary with input positions, last successful publication, event-time age, count discrepancies and time spent validating. Link those measurements and structured logs to the run and interval. If the source is healthy but consumer lag grows, check capacity or stuck partitions. If both the source and consumer look current but the mart is stale, check validation and publication. Recovery evidence should include restored coverage, checked duplicates and a visible corrected version.'],
  ],
  examples: [['Measure a day of on-time reports', 'Of 24 hourly outputs due, 22 were visible by deadline, one was late and one never published. The on-time fraction is 22 / 24 ≈ 91.7 percent. A successful retry tomorrow can recover coverage while the late interval still counts as a miss for the original deadline.']],
  questions: [
    ['The process is live, broker lag is zero and the newest reading is 60 minutes old. The source should send every minute. What check comes next?', 'Check source heartbeat or input traffic against the schedule. An empty broker cannot distinguish an idle healthy source from a pipeline that stopped receiving scheduled data.'],
    ['A dashboard says 24 tasks succeeded and the publication log shows 23 eligible intervals published on time. Which count is the numerator?', '23, provided those publications also satisfy the stated quality rule. The numerator counts on-time valid outputs, not successful processes.'],
  ],
  check: ['Which indicator best detects a pipeline producing partial intervals on time?', ['Percentage of expected station intervals represented', 'Time since the scheduler sent its last heartbeat', 'Number of input positions already acknowledged'], 0, 'Coverage compares present entries to a declared expected population rather than measuring run responsiveness or transport progress.'],
  sourceKeys: ['slo', 'kafka', 'airflow'],
});

export const features = lesson({
  id: 'de-features',
  title: 'Features and point-in-time training data',
  summary: 'Build a predictive input using only observations that were available when the decision was made.',
  outcome: 'Specify a feature join and its time, quality and version constraints.',
  prerequisites: ['de-reliability', 'de-dimensional'],
  intuition: 'A predictor uses temperature summaries to flag a future calibration outage. A corrected reading looks historical because its event timestamp predates the prediction.',
  concepts: [
    ['Make the prediction boundary explicit', 'A feature is an input to a model. A label describes the outcome to learn or predict. Data leakage happens when a training input uses information that would not be available at prediction time. Record an entity ID, prediction time and feature definition. A point-in-time join selects feature history up to that prediction time within a stated lookback. Observed time and availability time can differ.'],
    ['Use a version the live system could actually read', 'Feast historical retrieval finds past feature values for an entity as of its timestamp, with the configured time-to-live. For a late-corrected source, the product must also retain or constrain availability metadata if it needs to reproduce what the live system could know. Exclude corrections first published after the prediction. Timestamps need consistent zone and precision, and equal timestamps should use a deterministic version and boundary convention.'],
    ['Choose offline evidence and online serving deliberately', 'Offline feature tables support historical training and evaluation. Online stores may serve the latest feature quickly, with their own freshness and fallback policies. Record transformations and version snapshots to detect training-serving skew, which is a difference in feature computation or representation across environments. For an artificial intelligence product serving document chunks or embeddings, track origin, content version, access and regeneration with the same discipline.'],
  ],
  examples: [['Pick the admissible feature', `At 12:00, an on-device model could see a 286 K feature stamped 11:50 and published at 11:52. A revised 288 K value for the same timestamp was published at 12:04. This query uses minutes after midnight and a 15-minute lookback. It returns 286 K for station A.

\`\`\`sql
WITH features(station, event_min, available_min, revision, mean_k) AS (
  VALUES ('A', 710, 712, 1, 286), ('A', 710, 724, 2, 288)
)
SELECT mean_k FROM features
WHERE station = 'A' AND event_min BETWEEN 705 AND 720
  AND available_min <= 720
ORDER BY event_min DESC, available_min DESC, revision DESC
LIMIT 1;
\`\`\`

An as-corrected retrospective product could report 288 K for 11:50 under a separate contract. For a table of prediction decisions, perform the lookup separately per entity and decision timestamp.`]],
  questions: [
    ['A feature published at 10:00 comes from observations in [09:55, 10:00). The prediction log also records 10:00. Is that enough to prove availability?', 'No. Define inclusive equality only if the feature commit was available by the prediction decision. Record a more precise timestamp or order marker and use a conservative boundary when ties cannot be resolved.'],
    ['A five-minute lookback contains no valid reading for station B. What should the serving contract say?', 'State whether the store returns missing, uses a documented fallback or declines prediction. Use the same rule in training and monitor the rate of missing inputs.'],
  ],
  check: ['Which corrected feature can reproduce a prediction made at 12:00?', ['A 12:01 observation published at 12:03', 'An 11:59 observation published at 12:02', 'An 11:58 observation published at 11:59'], 2, 'Both the observation and its usable publication precede the decision time.'],
  sourceKeys: ['feast', 'berkeley', 'prov'],
});

export const scientific = lesson({
  id: 'de-scientific',
  title: 'Scientific, geospatial and time-series data products',
  summary: 'Preserve coordinates, clocks, units and quality flags when observations cross tools.',
  outcome: 'Write an interchange contract for a station series and a computed scientific grid.',
  prerequisites: ['de-columnar', 'de-lineage'],
  intuition: 'A scientist overlays station temperatures on a gridded simulation and sees a plausible pattern displaced from the sampling sites.',
  concepts: [
    ['Define the coordinates before the join', 'A geospatial coordinate reference system (CRS) gives coordinates their location and axis meaning. Record station coordinate order, units and spatial reference before any overlay. Decide whether a point at a cell or region boundary may match more than once. A consistent reprojection and a documented match rule help keep observation grain intact. Attach a station coordinate revision to the reading when stations can move.'],
    ['Support irregular time series without inventing samples', 'A time series orders measurements in time, and practical sensor series can have irregular gaps. Preserve event time, origin, precision and a quality flag. A resampled series needs an explicit window boundary, aggregation, valid count and missing-value policy. NetCDF Climate and Forecast (CF) conventions describe time with units tied to a reference instant and calendar metadata, and can describe station time series using discrete sampling geometries. Calendar assumptions matter when comparing observed and simulated series.'],
    ['Choose array and table formats by access pattern', 'A scientific grid is often queried by rectangular spatial or temporal subsets and can be stored in an array-oriented system with chunk shapes designed for those reads. A station fact table suits columnar queries over station and time. Preserve coordinate variables, grid mapping, calibration revision and missing-data flags. Publish a tiny read-back fixture including a known coordinate, an expected value and an explicitly missing value so consumers can verify axis and mask handling.'],
  ],
  examples: [['Define three checks for a two-cell grid', 'A synthetic grid has two adjacent cells and one time slice. The first cell at its declared centre holds 292 K. The adjacent cell is masked. A reader should recover the declared reference time and calendar, locate the first cell centre in the stated CRS, and return a missing flag for the second cell. A station measurement can then be assigned to a cell using the documented boundary policy.']],
  questions: [
    ['A gridded field stores “days since 2000-01-01” with a 360-day model calendar. Should you parse it as an ordinary Gregorian sequence?', 'Use the declared calendar and units. A 360-day calendar uses twelve 30-day months, so the same elapsed day indexes can correspond to different calendar dates. Decide how to align a simulation with observation time.'],
    ['An hourly station mean is present, but the station sampled only once in that hour. What additional fields make the result interpretable?', 'Include the valid observation count, expected coverage or quality status, interval boundaries and applied rule. The mean and the completeness metric describe different features of the product.'],
  ],
  check: ['What allows a different reader to locate a grid sample at the intended physical position?', ['A checksum of all compressed file bytes', 'Coordinates plus their axis and reference system metadata', 'A report of how many stations were read'], 1, 'Coordinate values require axis and reference semantics before a reader can place them.'],
  sourceKeys: ['cf', 'parquet', 'prov'],
});

export const platforms = lesson({
  id: 'de-platforms',
  title: 'Cloud, site, restricted and HPC deployments',
  summary: 'Choose a realistic deployment from latency, locality, policy, cost and recovery constraints.',
  outcome: 'Defend a pipeline placement with a measured trade-off and a recovery plan.',
  prerequisites: ['de-distributed', 'de-reliability', 'de-features', 'de-scientific'],
  intuition: 'Station data can be processed at the site, on managed cloud infrastructure or on a shared high-performance computing (HPC) resource. Some raw data can leave the site only after approval.',
  concepts: [
    ['Compare the complete operating paths', 'Managed cloud infrastructure can provide elastic capacity and operational services. Include transfer, request, compute and storage costs, and consider where identity and service dependencies terminate. An on-premises system might offer predictable locality and control. Include hardware, staffing, upgrades, failure domains and spare capacity. Compare total cost and recovery at the required throughput rather than extrapolating from a benchmark under a different workload.'],
    ['Make trust and resource boundaries explicit', 'A restricted environment can require local processing, approved packages and a controlled release path. Plan a local raw manifest and an export limited to approved fields. An HPC allocation can suit a large bounded compute job near a scientific archive but its scheduler queue and shared filesystem change recovery and throughput assumptions. Slurm’s sbatch submits a batch job for execution after resources become available. It can be invoked from an orchestration workflow, while data validation and publication still need their own gates.'],
    ['Retain portable evidence', 'Carry versioned schema, checked representative files, an expected output fixture, and run records across environments. A service-level latency budget includes queue, transfer, execution and publication. A multi-zone deployment may reduce some failure exposure and introduce network cost or a more complex consistency model. If a managed platform cannot preserve an essential boundary, keep the stage where the contract can be implemented and measure the resulting end-to-end budget.'],
  ],
  examples: [['Fit a restricted export and nightly scientific computation', 'Local ingestion and validation can publish a sanitised station dataset by its hourly deadline. A separate approved batch job derives a scientific archive. If its queue, staging, computation and promotion take 40, 15, 30 and 5 minutes, respectively, the archive latency is 90 minutes before additional variability. Compare that to the archive’s deadline, while the independent hourly product stays governed by its own objective.']],
  questions: [
    ['A cloud engine has a 5-minute compute benchmark but raw records cannot leave the site. Which part of the trade-off takes priority?', 'Place restricted raw processing and validation inside the approved boundary. Compare a site-native engine with an explicitly approved cloud workflow over allowed exports, including transfer and promotion.'],
    ['A 60-minute delivery window includes 35 minutes of queue, 10 of transfer and 20 of computation. Can that path meet the deadline before publication?', 'Those phases already take 65 minutes. Change placement, workload or scheduling before promising 60 minutes. Then measure representative execution and include publication time.'],
  ],
  check: ['Which comparison supports a deployment choice for an hourly product?', ['End-to-end latency, policy fit and cost using matched inputs', 'Best compute time with transfer and queue removed', 'Highest available core count from each environment'], 0, 'A comparable workload and the complete delivery path expose whether it meets the deadline and constraints.'],
  sourceKeys: ['architecture', 'slurm', 'slo'],
});
