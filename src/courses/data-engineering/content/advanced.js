import { lesson } from './lesson.js';

export const orchestration = lesson({
  id: 'de-orchestration',
  title: 'Schedule, backfill and publish by interval',
  summary: 'Recover a failed interval while preserving dependency order and downstream consistency.',
  outcome: 'Design a directed acyclic graph with interval-specific tasks and a guarded backfill.',
  prerequisites: ['de-delivery', 'de-transforms'],
  figureAfter: 'Manage dependency order and data time',
  conceptFigures: {
    'Keep retries within the interval’s contract': 'retry-and-backfill',
    'Coordinate simultaneous runs and promotion': ['own-staging', 'guarded-publish'],
  },
  lab: 'failed-task',
  labPrompt: 'Let Stage fail and count the tasks that have to wait. Then let Upload B fail and compare. Turn on Fixed: retry it to see which tasks run again.',
  labModelNote: 'Each task is shown as finished, failed or waiting. Times, resources and repeated failures are left out.',
  intuition: 'You cannot ice a cake before it is baked, and baking has to wait for the mixing. A daily data job has the same kind of order. This time the daily summary query succeeded, but it read yesterday’s staging output because today’s input was incomplete.',
  concepts: [
    ['Manage dependency order and data time', 'A directed acyclic graph (DAG) shows tasks and arrows that say what must finish before what. It has no loops, so a task cannot end up waiting for itself. An orchestrator is the program that starts the tasks in the right order and within the available resources.\n\nIn Apache Airflow, a widely used orchestrator, each run has a data interval, the slice of time its data covers. A daily run usually starts after its day has ended.\n\n“The program finished” and “the data is correct” are different facts. Make publication depend on the check of the data.'],
    ['Keep retries within the interval’s contract', 'A retry repeats a failed task of one run. A backfill creates or repeats runs for past intervals. In Airflow 3.1, catchup is a setting that creates missed past runs automatically, and a backfill is requested by an operator for a range of dates.\n\nInside the transformation, use the start and end of the run’s interval and never the current clock. A run should record its inputs, the code version, the results of its checks and the exact version it publishes.'],
    ['Coordinate simultaneous runs and promotion', 'Give each run its own staging area, so two intervals cannot overwrite each other. If a backfill covers several days, decide whether readers may see some days replaced before others. One option is to publish a single new version after all days have passed their checks.\n\nTwo runs can also try to publish the same interval. Use a lock, or check that the published version is still the one your run started from and replace it only then. This check-and-replace step is called compare-and-swap.\n\nDagster is an orchestrator built around the datasets that tasks produce, which it calls assets. Whichever tool you use, publishing safely remains part of your own design.'],
  ],
  examples: [['Recover a corrected day', 'A correction affects one day in Coordinated Universal Time (UTC), the interval `[2026-12-04T00:00:00Z, 2026-12-05T00:00:00Z)`. Stage against the new approved input manifest, validate counts and keys, then replace that day under one versioned publication. A supervisor should be able to locate the parent daily run, its retry attempt, the input file identities and the downstream mart revision. An unchanged retry uses the same staged input revision.']],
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
  figureAfter: 'A shuffle routes records to new workers',
  conceptFigures: {
    'Partition work at the scale where it helps': 'split-the-work',
    'Follow the rows in two physical plans': 'broadcast-or-shuffle',
    'Use execution evidence to choose a remedy': 'partial-counts',
  },
  lab: 'busy-key',
  labPrompt: 'Add tasks and watch the busiest one. Then turn on Split station A into 4 parts and add tasks again.',
  labModelNote: 'The lab gives each group to the least busy task. Real engines often assign keys by a calculated number, so their spread can be less even. The last step that adds the parts is not included.',
  intuition: 'Four people sort a pile of letters by town. If nearly all letters go to one town, three people soon stand idle while the fourth is buried. More helpers do not change that. In the same way, extra workers make the daily Spark job use more resources but barely shorten it. One station produces most of the events.',
  concepts: [
    ['Partition work at the scale where it helps', 'An execution partition is the piece of data that one task processes. It need not match a storage folder or a Kafka partition. Tasks that only select columns or filter rows can work on their pieces independently.\n\nStart by measuring on one machine. DuckDB is an analytical engine that runs on a single computer and is often enough when the data fits. Spark spreads the work over several machines. That adds capacity, but also the effort of starting tasks and sending data across the network. When a task runs out of memory, it writes temporary data to disk, which is called spill.'],
    ['A shuffle routes records to new workers', 'A shuffle moves records between tasks so each task gets the right group. To group readings by station, send all readings with the same station key to the same task. Spark can add up parts of the result first, so less data has to move.\n\nThere is another way when one table is small, such as a station list. Broadcast it: send a full copy to each worker and leave the large table where it is. Check its real size and the memory of each worker first.\n\nIf most of the data belongs to one key, the task with that key takes much longer than the others, and the whole stage has to wait for it.'],
    ['Follow the rows in two physical plans', `Join four readings to two station labels. Each A reading matches North and each B reading matches South. A worker is one of the machines or processes that share the job. In the shuffling plan, worker 1 collects everything for key A and worker 2 everything for key B.

| Stage | Worker 1 | Worker 2 |
| --- | --- | --- |
| Input | readings A/1, B/1 and lookup B–South | readings A/2, B/2 and lookup A–North |
| Shuffle both inputs by station | A/1, A/2 and A–North | B/1, B/2 and B–South |
| Broadcast only the lookup | original A/1, B/1 and both labels | original A/2, B/2 and both labels |

In a **SortMergeJoin** with exchanges on both inputs, B/1 and A/2 cross workers, and both labels cross to the worker that owns their key. Each worker sorts its rows by key and then walks through both lists together.

In a **BroadcastHashJoin** building on the lookup, each worker receives a full copy of the two labels and builds a lookup by key. No reading needs to move for the join. Both plans yield the same four pairings. The output order can differ.`],
    ['Use execution evidence to choose a remedy', 'Compare the bytes read, the bytes shuffled, the time per task, spill and memory use. Skew means that work is spread unevenly. Adding more partitions does not help on its own, because all rows with one key still go to one task.\n\nSums and counts can be calculated in parts. Split the busy key into temporary groups, total each group, then add the partial results for the original key. This works because the order of adding does not matter.\n\nSpark’s Adaptive Query Execution can change some plans while they run, using what it has measured. Look at the plan that was actually used, and check that a faster version still gives the same answer.'],
  ],
  examples: [
    ['Diagnose a hot partition', 'Four stage tasks receive 10, 10, 10 and 70 MB. The last has seven times the input of a smaller task. If the tasks work at a similar speed and the last one also takes far longer, uneven keys are the likely cause. Pre-aggregate station counts per input partition, or divide the busy station into fixed groups and sum their counts. Compare the counts before and after, and the time of the slowest task.'],
    ['Read an adaptive join plan', 'Suppose a Spark 4.0.1 join on equal keys starts with a `SortMergeJoin`, with exchanges and sorts for both inputs. The station side filters down to 2 MB at runtime, below this job’s 10 MB adaptive broadcast threshold. With Adaptive Query Execution (AQE) enabled, an eligible join can finish as a `BroadcastHashJoin` that builds its lookup table on the station side.\n\nInspect the initial and final physical plans for the same executed query in the Spark SQL UI. Check which side the lookup was built from, the shuffle bytes already written and the output row count. The conversion can avoid sorting both sides even when some shuffle work has already happened, and size alone does not guarantee the conversion.'],
  ],
  questions: [
    ['Why can adding a worker leave an unsplit hot group nearly unchanged?', 'All rows with the hot key still land in the same group partition. The new worker can handle other work. Split and recombine an associative operation or use an engine-supported skew strategy for the appropriate join.'],
    ['Worker 1 holds C/1 and D/1, and worker 2 holds C/2. The shuffle assigns key C to worker 1 and D to worker 2. Which readings move?', 'D/1 moves to worker 2 and C/2 moves to worker 1. C/1 is already with its owner.'],
    ['Worker 1 holds C/1 and D/1, and worker 2 holds C/2. If a unique C and D dimension lookup is broadcast to both workers, where are the readings joined?', 'Each reading is joined on the worker that already holds it. Both workers receive the lookup, and the join still emits three matched readings.'],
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
  labPrompt: 'The pipeline step is Release and the gate is open. Turn on Station A listed twice and see why the gate closes. Then go back to Validated and check whether the counts of accepted, replayed and quarantined deliveries have changed.',
  labModelNote: 'All policy outcomes derive from six synthetic input attempts. In practice verify coverage against an independently established expectation.',
  figureAfter: 'Place tests at the boundary that owns the decision',
  conceptFigures: {
    'Validate input meaning and output coverage': 'valid-but-missing',
    'Use contracts and assertions together': 'contract-and-tests',
  },
  intuition: 'A teacher checks the homework that was handed in and finds no mistakes. That says nothing about the pupil who handed in nothing. A query can report 100 percent valid rows while one entire station is missing.',
  concepts: [
    ['Validate input meaning and output coverage', 'Ask different kinds of questions. Schema checks look at required fields, types and units. Key checks confirm that each key appears once at the declared grain. Relationship checks confirm that every reference points to something that exists. Domain checks compare values with what is physically possible or usual.\n\nAll of these look only at rows that arrived. To find what is missing, compare the accepted keys and time intervals with a separate station schedule or file list.\n\n“We received no data” and “we counted zero” are different statements and need different evidence.'],
    ['Place tests at the boundary that owns the decision', 'Check fields and types before you change the data. During staging, count what happened to each incoming record. In the candidate product, the version that is waiting to be published, check what each row stands for and whether all expected data is there.\n\nSet a single bad record aside with its reason and origin, and limit who can see it. Stop the whole release when something is wrong with the table itself. A station listed twice, for example, would change every count.\n\nWrite down which failures you can live with, and raise an alert when the share of rejected records changes.'],
    ['Use contracts and assertions together', 'In dbt (data build tool) each transformation is a query called a model. A dbt model contract can enforce the names and types of the columns, for supported kinds of tables and databases. Data tests then query the rows for problems, such as empty or repeated keys, or orphan keys that point to nothing. A key that points to a row in another table is called a foreign key.\n\nNot every database enforces every rule. Check what yours really does, and run a case that should fail to see that it does.\n\nFreshness, completeness and correct values are three separate questions. A green “succeeded” on the transformation answers none of them.'],
  ],
  examples: [['Define simple dbt data tests', `A station dimension may have one row per station. To run the example optionally, create a fresh project folder and a separate Python 3.13 virtual environment for dbt. The profile uses an in-memory DuckDB database and the model is ephemeral, meaning it is never stored as a table of its own, so each test can run on its own.

\`\`\`sh
python3.13 -m venv .venv
source .venv/bin/activate
python -m pip install "dbt-core==1.12.8" "dbt-duckdb==1.11.1" "duckdb==2.0.1"
mkdir -p models
\`\`\`

Save this as \`dbt_project.yml\` in the project folder.

\`\`\`yaml
name: fieldbook_station
version: "1.0.0"
config-version: 2
profile: fieldbook_station
model-paths: ["models"]
\`\`\`

Save the local profile as \`profiles.yml\` in the same folder.

\`\`\`yaml
fieldbook_station:
  target: dev
  outputs:
    dev:
      type: duckdb
      path: ":memory:"
      threads: 1
\`\`\`

Save the synthetic dimension as \`models/dim_station.sql\`.

\`\`\`sql
{{ config(materialized='ephemeral') }}
select 'A' as station_id
union all
select 'B' as station_id
\`\`\`

Save the required-key and unique-key tests as \`models/schema.yml\`.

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

Run \`dbt test --profiles-dir . --select dim_station\` from the project folder. Both tests should pass. Replace B with a second A in the SQL file and rerun. The unique test should fail while the non-null test still passes. A fact model can additionally test that station keys exist in the dimension. Test measurements and coverage separately.`]],
  questions: [
    ['Three accepted, one replayed and two quarantined account for six attempts. A seventh raw attempt turns up in the manifest. What should the gate do?', 'Report an unreconciled attempt and investigate before claiming completeness. Verify all dispositions using the manifest and stable attempt identities rather than assuming the seventh was a replay.'],
    ['All emitted fact keys have known stations, but one scheduled station never reported. Which test detects it?', 'Compare the expected station-and-interval population to accepted facts or to an authoritative dispatch manifest. A foreign key check only inspects facts that exist.'],
  ],
  check: ['The candidate joins duplicate dimension rows and increases the accepted fact count. Which requirement does that candidate violate?', ['The projection includes all required columns', 'The release preserves the declared grain', 'The measurements use supported units'], 1, 'The join key matches more than one dimension row, so one observation appears more than once.'],
  sourceKeys: ['dbtTests', 'dbtContract', 'dbtDuckdb', 'slo'],
});

export const lineage = lesson({
  id: 'de-lineage',
  title: 'Lineage, provenance and access',
  summary: 'Make each data release discoverable, attributable and governed.',
  outcome: 'Record the evidence and access policies needed to trace a published observation.',
  prerequisites: ['de-quality', 'de-orchestration'],
  figureAfter: 'Link jobs, runs and datasets',
  conceptFigures: {
    'Make the evidence discoverable': 'who-used-what',
    'Govern the use as well as the bytes': 'access-view',
  },
  lab: 'trace-a-number',
  labPrompt: 'Trace the dashboard back to its files. Then choose On to the results: Tuesday’s file list M19 turns out to be wrong. Which results have to be made again?',
  labModelNote: 'The names stand for recorded versions. A real graph would also record the code version and the test results.',
  intuition: 'A food label with a batch number lets a shop trace one bad jar back to its factory and day. Data needs batch numbers too. Two dashboards disagree about last Tuesday’s average. You can trace one to a corrected table release, while the other only lists a file name.',
  concepts: [
    ['Link jobs, runs and datasets', 'Lineage shows which inputs and processing steps produced a dataset. It lets you follow a dashboard value back to the table and job that produced it. Provenance is the evidence of where one specific result came from and how it was made.\n\nOpenLineage is a shared format for recording this. A Job is a named process, a Run is one execution of it, and a Dataset is an input or output. Extra details, such as settings or a schema, are attached as facets.\n\nFor each publication, store the run and the version of its output. Keep the input lists for as long as your rules require.'],
    ['Make the evidence discoverable', 'A data catalogue is a searchable list of datasets and their metadata: names and types, owners, access rules, coordinate systems and quality status. It can also show lineage and earlier versions. Make sure it holds the links that people will need when something goes wrong.\n\nPROV, short for provenance, is a general model for describing origin. It comes from the World Wide Web Consortium (W3C). It has three parts: entities (things), activities (what was done) and agents (who is responsible). A file list, a run and a team are one example of each.'],
    ['Govern the use as well as the bytes', 'Governance decides who is responsible for data and sets the rules for use, access, storage time and incidents. Least privilege means that each role gets only the data and actions it needs.\n\nSeparate access to raw data from access to checked data. Filter restricted columns or rows where needed. Keep a record of who was given access and who published what. Apply the same rules to old versions and exports.\n\nWhen a policy requires raw data to be deleted, you may still be allowed to keep an approved record that a correction took place.'],
  ],
  examples: [['Trace a corrected mart value', 'The report shows mart version 42. Its producing run R42 recorded code revision r7, the input station catalogue snapshot S12 and reading manifest M19. Data test results show 3 accepted readings. The dataset owner grants operations access to the mart only. A reviewer with authorised raw access can reopen M19 and reconcile the three recorded identities.']],
  questions: [
    ['What additional identifier should a lineage event contain if the input dataset name is stable but its contents change?', 'Include the consumed snapshot or manifest revision. A dependency on the dataset name alone cannot identify which contents were used.'],
    ['If operators need a station status count and no personal contact data, what access can their role have?', 'Grant the status mart or view containing approved aggregate fields. Keep the raw contact data restricted, audit the policy and apply the same boundary to export paths.'],
  ],
  check: ['Which entry most directly supports reproducing a particular publication?', ['A dashboard name and display timezone', 'A pipeline name and its regular cadence', 'A run identifier linked to input and output versions'], 2, 'The run and concrete data versions identify what was read and produced at the time.'],
  sourceKeys: ['openLineage', 'prov', 'leastPrivilege', 'architecture'],
});

export const reliability = lesson({
  id: 'de-reliability',
  title: 'Liveness, freshness and reliability evidence',
  summary: 'Diagnose stalled or incomplete outputs using indicators of user-visible data health.',
  outcome: 'Define an on-time publication objective and interpret operational signals against it.',
  prerequisites: ['de-quality', 'de-lineage', 'de-event-time'],
  figureAfter: 'Define a service-level indicator around user experience',
  conceptFigures: {
    'Measure distinct signals': 'four-signals',
    'Make the diagnosis operational': 'where-it-stops',
  },
  lab: 'stalled-table',
  labPrompt: 'The table is an hour old. Switch between the causes and compare the four signals. Find two causes that look the same when you only ask “are you alive?” and “is anything waiting?”.',
  labModelNote: 'One reading is due each minute and everything was up to date when the fault began. The 15-minute limit is an example.',
  intuition: 'A bus driver answers the radio at once, but the bus has been standing still for an hour. Asking “are you there?” is not enough. In the same way, a streaming task can send heartbeats and show no errors while the newest accepted observation in the mart is an hour old.',
  concepts: [
    ['Measure distinct signals', 'A liveness check tells you whether a process still responds. It can pass even when no new reading has reached the dashboard. Broker lag counts the messages that are waiting: the distance between the end of a partition and the position the reader has saved.\n\nData freshness is the age of what the reader sees, measured with an agreed timestamp. Completeness asks which expected readings or intervals are missing.\n\nThe signals can disagree. If the source stops sending, nothing is waiting, so lag is low, and yet the data grows older every minute.'],
    ['Define a service-level indicator around user experience', 'A service-level indicator (SLI) is a measured value that describes how well users are served, often a fraction. A service-level objective (SLO) sets its target over a specified time period.\n\nHere an interval is eligible if its output was due in that period. It counts as good only if its checked version was visible by the deadline. The on-time fraction is good intervals divided by eligible intervals.\n\nIf nothing was due, report the fraction as undefined and explain the schedule. Do not report 100%.'],
    ['Make the diagnosis operational', 'Measure at every handover: the input position, the last successful publication, the age of the newest reading, differences in counts and the time spent checking. Link these numbers and the logs to the run and its interval.\n\nThen you can narrow down the cause. If the source is healthy but lag grows, look for too little capacity or a stuck partition. If source and reader are both up to date but the table is old, look at checking and publishing.\n\nBefore you call it fixed, show that the missing data is back, that nothing is doubled and that readers can see the corrected version.'],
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
  figureAfter: 'Make the prediction boundary explicit',
  conceptFigures: {
    'Use a version the live system could actually read': 'two-dates',
    'Choose offline evidence and online serving deliberately': 'same-recipe',
  },
  lab: 'known-at-the-time',
  labPrompt: 'Predict at 12:00. Turn off Must be published by then and see which value slips in. Turn it on again and move the prediction to 12:04.',
  labModelNote: 'Three versions of one feature for station A. The lab uses the rule of the worked example: newest measuring time first, then newest publication.',
  intuition: 'To test a weather forecast fairly, you may only use what was known when it was made. Tomorrow’s newspaper is not allowed. Here a model uses temperature summaries to flag a future calibration outage. A corrected reading looks old because of its measuring time, although it was published after the prediction.',
  concepts: [
    ['Make the prediction boundary explicit', 'A feature is information a model uses, such as the latest temperature summary. A label is the outcome it learns to predict, such as whether calibration later failed. The entity is the thing the prediction is about, here a station.\n\nData leakage happens when training uses information that would not have been available at prediction time. The model then looks good in tests and disappoints in use. To prevent this, record the entity, the time of the prediction and the definition of the feature.\n\nA point-in-time join picks, for each prediction, the newest feature value up to that moment within a stated lookback, the oldest age you accept. A reading can be made at one time and become available later, so both times matter.'],
    ['Use a version the live system could actually read', 'A feature store keeps feature values together with their times. Feast is one example. It can look up the value for an entity as of a given time and ignores values older than the configured time-to-live.\n\nCorrections need extra care. A value may be corrected later but keep its old measuring time. To rebuild what the live system knew, also store when each version was published, and leave out versions published after the prediction.\n\nUse one time zone and one precision. Decide in advance which version wins when two timestamps are equal.'],
    ['Choose offline evidence and online serving deliberately', 'Offline tables hold the history used for training and testing. Online stores return the latest value quickly. They need their own promise about freshness, and a rule for what happens when a value is missing.\n\nTraining-serving skew is a difference between how a feature is calculated in training and in live use. Record the transformation and its version in both places so you can detect it.\n\nThe same care applies to systems that serve pieces of documents, or embeddings, the lists of numbers that represent them. Track where they came from, which version they are, who may see them and when to create them again.'],
  ],
  examples: [['Pick the admissible feature', `At 12:00, an on-device model could see a 286 K feature stamped 11:50 and published at 11:52. A revised 288 K value for the same timestamp was published at 12:04. The query uses minutes after midnight, so 12:00 is 720, and a 15-minute lookback. It returns 286 K for station A.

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

A report that looks back with today’s knowledge could show 288 K for 11:50, as a separate product with its own contract. For a table of prediction decisions, perform the lookup separately per entity and decision timestamp.`]],
  questions: [
    ['A feature published at 10:00 comes from observations in [09:55, 10:00). The prediction log also records 10:00. Is that enough to prove availability?', 'No. Define inclusive equality only if the feature commit was available by the prediction decision. Record a more precise timestamp or order marker and use a conservative boundary when ties cannot be resolved.'],
    ['A five-minute lookback contains no valid reading for station B. What should the serving contract say?', 'State whether the store returns missing, uses a documented fallback or declines prediction. Use the same rule in training and monitor the rate of missing inputs.'],
  ],
  check: ['Which corrected feature can reproduce a prediction made at 12:00?', ['A 12:01 observation published at 12:03', 'An 11:59 observation published at 12:02', 'An 11:58 observation published at 11:59'], 2, 'Both the observation and its usable publication precede the decision time.'],
  sourceKeys: ['feast', 'duckdbPython', 'prov'],
});

export const scientific = lesson({
  id: 'de-scientific',
  title: 'Scientific, geospatial and time-series data products',
  summary: 'Preserve coordinates, clocks, units and quality flags when observations cross tools.',
  outcome: 'Write an interchange contract for a station series and a computed scientific grid.',
  prerequisites: ['de-columnar', 'de-lineage'],
  figureAfter: 'Define the coordinates before the join',
  conceptFigures: {
    'Support irregular time series without inventing samples': 'two-calendars',
    'Choose array and table formats by access pattern': 'chunk-shape',
  },
  lab: 'fill-or-leave-empty',
  labPrompt: 'Look at the gap between minutes 27 and 71. Change the window width and then set the readings needed per window to 2. Last, turn on Draw a line across the gap and decide whether you would trust it.',
  labModelNote: 'The eleven readings are invented. Windows include their start and exclude their end.',
  intuition: 'If two maps are laid on top of each other with a small shift, everything looks right until you check one house. A scientist overlays station temperatures on a gridded simulation. The pattern looks plausible, but it is displaced from the places where the stations stand.',
  concepts: [
    ['Define the coordinates before the join', 'A coordinate reference system (CRS) tells you how a set of coordinates points to a place, including which axis comes first and what its units mean. Record the order, units and reference system of the station coordinates before you overlay anything.\n\nConverting coordinates from one system to another is called reprojection. Convert all of them the same way, and write down the rule for matching a point to a cell. A station exactly on an edge could otherwise match two cells and be counted twice.\n\nStations can move. Record which version of the station’s coordinates belongs to each reading.'],
    ['Support irregular time series without inventing samples', 'A time series is a set of measurements in order of time. Real sensors leave gaps. Keep the time of each reading, its origin and precision, and a quality flag, a code that marks doubtful values.\n\nTo get regular steps, you resample: collect the readings of each window and summarise them. State the window boundaries, the method, the number of valid readings and what happens when there are none.\n\nNetCDF is a common file format for scientific arrays. The Climate and Forecast (CF) conventions say how to label its contents. Time is stored as a number with a unit, a starting instant and a calendar. The conventions also cover station series. The calendar matters, because some climate models use years of 360 days.'],
    ['Choose array and table formats by access pattern', 'A scientific grid is an array, for example temperature by time, latitude and longitude. People usually read a rectangular part of it. Array formats store it in blocks called chunks, and the shape of a chunk decides which questions are cheap. A table of station readings suits columnar files.\n\nKeep the coordinates, the reference system, the calibration version and the missing-data flags with the values.\n\nPublish a tiny test file as well. Include a known place, its expected value and one value marked as missing. Users can then check that their tool reads the axes and the gaps correctly.'],
  ],
  examples: [['Read CF metadata for a two-cell grid', `This synthetic example describes a NetCDF file in Common Data form Language (CDL). It has one latitude, two longitudes and one time slice. The grid mapping describes the ellipsoid, the slightly flattened ball used as the shape of the Earth. The coordinate arrays give the cell centres.

\`\`\`text
netcdf station_grid {
dimensions:
  time = 1;
  lat = 1;
  lon = 2;
variables:
  double time(time);
    time:standard_name = "time";
    time:units = "seconds since 2026-12-04 00:00:00 +00:00";
    time:calendar = "proleptic_gregorian";
  double lat(lat);
    lat:units = "degrees_north";
  double lon(lon);
    lon:units = "degrees_east";
  int crs;
    crs:grid_mapping_name = "latitude_longitude";
    crs:semi_major_axis = 6378137.0;
    crs:inverse_flattening = 298.257223563;
    crs:longitude_of_prime_meridian = 0.0;
  float temperature(time, lat, lon);
    temperature:standard_name = "air_temperature";
    temperature:units = "K";
    temperature:grid_mapping = "crs";
    temperature:_FillValue = -9999.0f;

  :Conventions = "CF-1.12";
data:
  time = 3600;
  lat = 45.0;
  lon = -122.0, -121.5;
  temperature = 292.0, _;
}
\`\`\`

A reader should recover 01:00:00Z on 4 December 2026, return 292 K at (45.0° N, 122.0° W), and mask the neighbouring value, that is treat it as missing, at 121.5° W. The fill value encodes a missing sample. To assign a station to a cell by containment, add cell bounds and declare how points on shared edges are assigned.`]],
  questions: [
    ['A gridded field stores “days since 2000-01-01” with a 360-day model calendar. Should you parse it as an ordinary Gregorian sequence?', 'Use the declared calendar and units. A 360-day calendar uses twelve 30-day months, so the same elapsed day indexes can correspond to different calendar dates. Decide how to align a simulation with observation time.'],
    ['An hourly station mean is present, but the station sampled only once in that hour. What additional fields make the result interpretable?', 'Include the valid observation count, expected coverage or quality status, interval boundaries and applied rule. The mean and the completeness metric describe different features of the product.'],
  ],
  check: ['What allows a different reader to locate a grid sample at the intended physical position?', ['A checksum of all compressed file bytes', 'Coordinates plus their axis and reference system metadata', 'A report of how many stations were read'], 1, 'Coordinate values require axis and reference semantics before a reader can place them.'],
  sourceKeys: ['cfTime', 'cfGrid', 'cfSampling', 'cfMissing', 'parquet', 'prov'],
});

export const platforms = lesson({
  id: 'de-platforms',
  title: 'Cloud, site, restricted and HPC deployments',
  summary: 'Choose a realistic deployment from latency, locality, policy, cost and recovery constraints.',
  outcome: 'Defend a pipeline placement with a measured trade-off and a recovery plan.',
  prerequisites: ['de-distributed', 'de-reliability', 'de-features', 'de-scientific'],
  figureAfter: 'Make trust and resource boundaries explicit',
  conceptFigures: {
    'Compare the complete operating paths': 'capacity-and-demand',
    'Retain portable evidence': 'latency-budget',
  },
  lab: 'link-after-outage',
  labPrompt: 'With 5,000 stations, a ten-minute outage takes 40 minutes to clear. Add stations until the backlog never clears. Then choose a compression and compare.',
  labModelNote: 'A steady feed of 200 B per station each second over a 10 Mbit/s link, as in the worked example. Bursts and protocol overhead are left out.',
  intuition: 'You can cook at home, order in or rent a large kitchen for a day. The best choice depends on the time, the cost and who is allowed into the kitchen. Station data can be processed at the site, on rented cloud machines or on a shared high-performance computer. Some raw data can leave the site only after approval.',
  concepts: [
    ['Compare the complete operating paths', 'Managed cloud infrastructure can add or remove computing capacity as demand changes. The provider can also run services on your behalf. Count the cost of transfer, requests, computing and storage. Note which login and other services you would depend on.\n\nYour own machines, called on-premises, can keep data close and give you control. Count hardware, staff, upgrades and spare capacity. Look for failure domains, sets of parts that would fail together.\n\nCompare total cost and recovery at the amount of data you really have. A benchmark with a different workload cannot tell you.'],
    ['Make trust and resource boundaries explicit', 'In a restricted environment, data may have to be processed on site with approved software and leave only through a controlled path. Keep the list of raw inputs inside and export only approved fields.\n\nA high-performance computing (HPC) system is a large shared computer. It suits a big, limited job close to a scientific archive. But jobs wait in a queue and share storage, which affects how fast you can finish or recover. Slurm is a common scheduler for such systems. Its `sbatch` command submits a job that starts when resources are free.\n\nAn orchestrator can submit the job for you. Checking and publishing the result still need their own steps.'],
    ['Retain portable evidence', 'Take the same evidence to every environment: the schema with its version, small test files, the expected output and the records of each run. You can then tell whether a move changed the results.\n\nAdd up the whole wait when you make a promise about time. It includes queueing, transfer, computing and publishing.\n\nRunning in several data centres, often called zones, can protect against some failures. It can also add network cost and make it harder to keep copies in step. If a managed platform cannot respect an essential boundary, keep that step where it can be respected and measure the whole path again.'],
  ],
  examples: [
    ['Size the monitoring network and its uplink', `Scale the synthetic network to 5,000 stations at one 200 B record per station each second. Use decimal prefixes here (1 MB = 10⁶ B, 1 GB = 10⁹ B) and 8 bits per byte.

| Quantity | Calculation |
| --- | --- |
| Ingest rate | 5,000 records/s × 200 B/record = 1,000,000 B/s = 1 MB/s |
| Raw daily volume | 1 MB/s × 86,400 s/day = 86.4 GB/day |
| Link load | 1 MB/s × 8 bits/B = 8 Mbit/s, or 80% of a 10 Mbit/s link before overhead |
| Seven days at three full raw copies | 86.4 GB/day × 7 days × 3 = 1,814.4 GB |
| Compressed transfer | At a measured 4:1 raw-to-compressed ratio, 86.4 ÷ 4 = 21.6 GB/day and 8 ÷ 4 = 2 Mbit/s on average |

An uncompressed feed accumulates 600 MB during a ten-minute outage. If the restored link can deliver the full 10 Mbit/s as payload, 2 Mbit/s remains for catch-up while new readings arrive. That is 0.25 MB/s, so the backlog needs 600 ÷ 0.25 = 2,400 s (40 minutes) to drain in this ideal case.

With hypothetical unit charges of USD 0.02 per GB-month for retained raw storage and USD 0.05 per GB for transfer in the billed direction, steady-state storage costs about 1,814.4 × 0.02 = USD 36.29/month. A 30-day month transfers 21.6 × 30 = 648 GB and costs USD 32.40. These two items total USD 68.69/month under the assumptions. Budget separately for processing, requests and any additional copies. Measure goodput (the useful data that really gets through), bursts, protocol overhead and catch-up after an outage before making a delivery promise.`],
    ['Fit a restricted export and nightly scientific computation', 'Local ingestion and validation can publish a sanitised station dataset by its hourly deadline. A separate approved batch job derives a scientific archive. Suppose waiting in the queue, copying the input, computing and publishing take 40, 15, 30 and 5 minutes. The archive is then ready after 90 minutes on a normal night. Compare that to the archive’s deadline, while the independent hourly product keeps its own objective.\n\nThe same placement reasoning applies to a synthetic hospital facilities dataset containing refrigerator temperatures. Local staff can receive a device-status alert while a central facilities team receives approved hourly counts.'],
  ],
  questions: [
    ['A cloud engine has a 5-minute compute benchmark but raw records cannot leave the site. Which part of the trade-off takes priority?', 'Place restricted raw processing and validation inside the approved boundary. Compare a site-native engine with an explicitly approved cloud workflow over allowed exports, including transfer and promotion.'],
    ['A 60-minute delivery window includes 35 minutes of queue, 10 of transfer and 20 of computation. Can that path meet the deadline before publication?', 'Those phases already take 65 minutes. Change placement, workload or scheduling before promising 60 minutes. Then measure representative execution and include publication time.'],
  ],
  check: ['Which comparison supports a deployment choice for an hourly product?', ['End-to-end latency, policy fit and cost using matched inputs', 'Best compute time with transfer and queue removed', 'Highest available core count from each environment'], 0, 'A comparable workload and the complete delivery path expose whether it meets the deadline and constraints.'],
  sourceKeys: ['siPrefixes', 'cloud', 'slurm', 'slo', 'architecture'],
});
