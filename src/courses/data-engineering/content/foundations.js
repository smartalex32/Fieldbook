import { lesson } from './lesson.js';

export const workloads = lesson({
  id: 'de-workloads',
  title: 'From operational records to analytical products',
  summary: 'Trace who creates, stores, transforms and reads a sensor observation.',
  outcome: 'Assign capture, processing and serving responsibilities to a pipeline for two workloads.',
  illustration: true,
  figureAfter: 'Follow the record through its lifecycle',
  intuition: 'A technician wants to change one station’s calibration label while a scientist wants to scan every reading from last year. Their work uses the same station identity and has very different access patterns.',
  concepts: [
    ['Updates and scans ask different things of storage', 'Online transaction processing (OLTP) handles operational changes such as inserting one reading or updating one station. Many concurrent users depend on short requests and consistent writes. Online analytical processing (OLAP) groups and compares many rows across time or stations. Analytical requests often scan a few attributes across many records. Measure the query mix, key lookup latency and scan bytes before picking a physical design.'],
    ['Follow the record through its lifecycle', 'A data pipeline takes data from where it is produced to where someone can use it. A station makes a reading, and ingestion brings a copy into the pipeline. Keep the original in a raw store so you can rebuild the output if a release goes wrong. A transformation can check it, convert its units or calculate a new value. Save the checked result and make it available to readers. A reverse extract–transform–load workflow takes a prepared result back to an app that people use for everyday work.'],
    ['Separate promises at the interfaces', 'The station application can acknowledge a calibration edit quickly even when the analytical roll-up refreshes hourly. Set two separate promises. Latency measures how long a request takes. Freshness measures how current the published data is. Record who owns the source, when input becomes durable, and which output version readers can see. An analytics engineer may own the transformation while an operator owns the source and a scientist owns the use of the result.'],
  ],
  examples: [['Two users, two budgets', 'The monitoring service accepts 20 readings/s. A year of steady operation at 365 days would generate about 631 million readings. A location edit still touches one station row. Choose an indexed station table for edits and a periodic analytical copy for scans. The copy’s hourly refresh tolerance is separate from the station service’s response target.']],
  questions: [
    ['Where would you compute the average temperature for each station over 365 days if the source is busy accepting writes?', 'Compute it against a suitable analytical copy. Document the cut-off through which the copy is complete. The aggregator scans many readings, while the source continues its short writes.'],
    ['The copy becomes unavailable for 15 minutes but live station edits succeed. Which product promise is affected first?', 'Check the analytical product’s expected delivery time and freshness. Successful edits demonstrate that the operational write path works and give no evidence that the copy is current.'],
  ],
  check: ['An analyst filters a year of readings to calculate one regional mean. Which measurement best characterises that workload?', ['Time to commit a single station edit', 'Bytes read to evaluate the annual filter', 'Time to poll an empty input queue'], 1, 'The mean scans and aggregates history. Bytes read under its actual filter characterise the storage work.'],
  sourceKeys: ['cmuStorage', 'berkeley', 'lifecycle'],
});

export const records = lesson({
  id: 'de-records',
  title: 'Records, documents and unstructured data',
  summary: 'Choose how to store a station record, a reading with optional fields, and an inspection photo.',
  outcome: 'Choose a storage representation and state what consumers can validate.',
  prerequisites: ['de-workloads'],
  illustration: true,
  figureAfter: 'A shape for each source',
  intuition: 'A station inspection produces a catalogue edit, a reading with optional diagnostics, and a photo. All three describe the same station.',
  concepts: [
    ['A shape for each source', 'Structured data follows an explicit record model, such as a station table with a stable identifier and typed columns. Semi-structured data, such as JavaScript Object Notation (JSON), can carry named or nested fields whose presence varies. A photo is unstructured with respect to these table fields. It has an encoding and can still have structured metadata in a sidecar row. The three terms describe how easily a particular consumer can address the information it needs.'],
    ['Describe meaning alongside shape', 'A schema says what fields exist and what kind of value each takes. A data contract adds the promises readers depend on, including what identifies a record, the units, accepted values, timing, and how readers hear about changes. A numeric reading can pass its type check while being unusable because the unit is missing. Define what a missing field, an explicit null and the number zero mean. For nested diagnostics, decide whether to keep one observation row or create a dependent child table with multiple rows.'],
    ['Keep large objects independently addressable', 'Store the inspection image at a durable object identifier. Link it to station, capture time, content type, byte size and an integrity digest. This lets users find images by station without decoding image bytes. If exposure or calibration metadata is important to an analysis, record and validate that metadata where the consumer can read it.'],
  ],
  examples: [['Decode a record and check its contract', `JSON decoding in Python checks the representation. Additional checks match the source’s declared unit and numeric type.

\`\`\`python
import json
import math

row = json.loads('{"station":"A","value":20.85,"unit":"C"}')
value = row["value"]
assert type(value) in (int, float) and math.isfinite(value)
assert row["unit"] == "C"
assert math.isclose(value + 273.15, 294)
\`\`\`

Here the exercise uses the wire token \`C\` for degrees Celsius. A production parser should return an explicit validation error and preserve rejected raw input.`]],
  questions: [
    ['One reading includes two diagnostic messages. What happens if you flatten the array into the fact table and average temperatures there?', 'That reading contributes two rows. Keep diagnostics in a child table or aggregate them to one row per observation before joining to preserve the reading’s weight.'],
    ['A valid JSON packet contains temperature: null. What is safe to infer?', 'The producer supplied an explicit null. Interpret it using the contract, for example as unavailable. Zero is a distinct value and should only be used when physically observed or defined by a documented rule.'],
  ],
  check: ['A user needs to find inspection photos by station and date without decoding them. What should the product expose?', ['An image directory with captured file order', 'A table with just the image extensions', 'An index of image identifiers, stations and capture times'], 2, 'The structured index gives those search keys and resolves to the image object.'],
  sourceKeys: ['berkeley', 'json', 'si'],
});

export const ingestion = lesson({
  id: 'de-ingestion',
  title: 'Batch ingestion, streams and transformation boundaries',
  summary: 'Choose how to collect readings and where to transform them.',
  outcome: 'Specify a restartable ingestion boundary and explain a choice of ETL or ELT.',
  prerequisites: ['de-records'],
  lab: 'sensor-pipeline',
  labPrompt: 'Switch from Received observations to Validated observations. Trace A/2, its exact replay, the blank B/2 and the final delivery with a text sequence.',
  labModelNote: 'The fixture is six deliveries in memory. It omits clocks, persistence and network retries. A real ingestion job needs durable raw input, a checkpoint and a replay policy.',
  intuition: 'An upland gateway uploads a file each hour. A valley gateway sends readings continuously, including repeated deliveries after reconnecting.',
  concepts: [
    ['A bounded collection can be published as a batch', 'A batch is a finite set processed together, such as closed hourly files or a dated export from an application programming interface (API). A full snapshot captures source state as of one boundary. An incremental extraction selects changes since a recorded boundary. With an API, keep pagination tokens and handle retry limits. With files, write a completion marker or verify an expected inventory so an incomplete transfer cannot be mistaken for an empty batch.'],
    ['A stream has no natural final record', 'Streaming consumes observations as they become available. A durable broker can retain arrivals through downstream interruptions. Micro-batching processes small groups of arrivals, so streaming can internally execute batches while serving an unbounded source. Pick ingestion frequency using maximum tolerated delay, available buffer and failure recovery. A closed batch can be replayed from a manifest. A stream needs a position and enough retained history.'],
    ['Decide where transformations run', 'With extract, transform, load (ETL), convert a reading before saving it in the target store. With extract, load, transform (ELT), save the incoming reading first and transform it in the target environment. The distinction is relative to the target. Redaction may have to happen before transfer even when an approved raw copy is kept locally. Loading raw data first helps reprocessing if location, retention and access permit it. Record the time interval, source object or position, and run status before advancing progress.'],
    ['Account for every delivery', 'An observation key identifies one measurement. This fixture uses station and positive numeric integer sequence, so A/2 describes the second observation at A. A replay is a delivery of a previously seen observation. An exact replay adds no new fact. Quarantine holds invalid records with a reason and a reference to the raw attempt for authorised review. Log each delivery even when its observation key is already known or cannot be formed.'],
    ['Stamp the ingest boundary', 'Keep the producer’s `event_time` with the observation. Set `ingested_at` when this pipeline first durably receives each delivery. Log processing timestamps separately. A replay can have the original event time, a new ingestion time and multiple processing attempts. Define which system assigns each timestamp and record it with its clock and precision in the contract.'],
  ],
  examples: [
    ['Predict the lab reconciliation', 'Expect 6 received = 3 accepted + 1 exact replay + 2 quarantined. Attempts 1–3 become facts A/1, A/2 and B/1. Attempt 4 repeats A/2 exactly. Attempt 5 is B/2 with a missing temperature. Attempt 6 reaches the known station A with sequence `"2"` as text. It is quarantined before it can form an observation key.'],
    ['Keep one hour reproducible', 'Select on ingestion time in the half-open Coordinated Universal Time (UTC) interval `[2026-12-04T12:00:00Z, 2026-12-04T13:00:00Z)`. A delivery stamped at 13:00:00Z belongs to the next interval. Record the input manifest with its checksum and save the target version after a successful publication. Re-running the interval uses the agreed source revision even if a newer upload has appeared.'],
  ],
  questions: [
    ['A database export uses only updated_at > last_timestamp. Two edits share the last timestamp. How could rows be lost?', 'If a page ends between equal timestamps, the strict greater-than filter excludes the other edit. A deterministic composite boundary with a unique tie-breaker and a suitable consistency guarantee can avoid that gap. A source log position is stronger when source timestamps cannot uniquely order changes.'],
    ['Incoming records contain station contact details that may not leave the site. Where should the removal happen?', 'Filter the contact fields before transferring across the site’s trust boundary. Preserve any allowed raw copy inside that boundary according to policy and release only the authorised shape.'],
  ],
  check: ['A project loads permitted immutable JSON into its warehouse, then runs SQL there. Which workflow describes the warehouse boundary?', ['ELT, because transformation follows loading', 'ETL, because extraction happens before loading', 'Streaming, because JSON records have timestamps'], 0, 'The destination first receives permitted raw inputs and performs its transformations after loading.'],
  sourceKeys: ['beam', 'debezium', 'timestamp', 'berkeley', 'ingestion'],
});

export const platformStorage = lesson({
  id: 'de-platform-storage',
  title: 'Marts, warehouses, lakes and lakehouses',
  summary: 'Distinguish storage roles and identify the boundary that makes a multi-file release consistent.',
  outcome: 'Choose a serving layout and identify how a reader binds to a coherent table version.',
  prerequisites: ['de-ingestion'],
  illustration: true,
  figureAfter: 'Readers need a publication boundary',
  intuition: 'One year of station files includes raw payloads, corrected tables and large images. The operational team wants a dashboard with one documented denominator.',
  concepts: [
    ['Separate logical use from physical location', 'A data warehouse is an analytical system for managed, queryable datasets. A data mart serves a subject or audience, for example daily coverage for the operations team, and can be a view or a materialised subset in the same warehouse. A data lake retains files across diverse formats, often on object storage. Responsibility for access, table definitions and retention still has to be assigned. A warehouse can read lake data, so draw actual dependencies before naming the architecture.'],
    ['Readers need a publication boundary', 'A lakehouse keeps files in lake storage and adds rules for publishing and reading them as tables. A reader can ask for one published version of a table without listing every file. A table format such as Apache Iceberg tracks files through metadata, manages snapshots and coordinates publication through an atomic change of the current metadata reference. If two jobs write different subsets of files, readers need to know which set constitutes one coherent table version. A folder of Parquet files alone provides no such table commitment.'],
    ['Choose serving copies with explicit trade-offs', 'Retain allowed raw captures for replay and publish curated facts in a managed table. Add an operations mart only when its query patterns or access requirements justify a new view or copy. A serving copy speeds or isolates one workload but introduces another freshness promise and another retention path. Check whether each reader can follow the table metadata and supported features before sharing storage with it.'],
  ],
  examples: [['Replace one partition as a release', 'Snapshot 41 points to two date ranges, each with one data file. A correction rewrites the second file. The next commit publishes snapshot 42, referencing the unchanged first file and the corrected second file. A reader pinned to snapshot 41 still uses its original file set while those files are retained. Record which snapshot backed the report before expiring history.']],
  questions: [
    ['Two workers wrote new Parquet files and one is still writing. What could a recursive file glob expose?', 'It could mix file sets representing different points in the rewrite, or include both old and replacement rows. A table commit or a verified immutable manifest tells readers which completed files to use.'],
    ['Should a daily operations mart contain every high-resolution image?', 'Serve approved image references and the measurements the operations users need. Keep the images in a suitable archive with separate access controls if the consumers need them. Avoid copying raw objects without a lifecycle reason.'],
  ],
  check: ['Which mechanism lets a reader repeat an analytical query over the file set used last week?', ['Selecting the latest modified directory', 'Pinning a retained table snapshot', 'Picking a lossless compression codec'], 1, 'The retained snapshot identifies the logical file set for that table version.'],
  sourceKeys: ['architecture', 'lakehouse', 'iceberg'],
});

export const dimensional = lesson({
  id: 'de-dimensional',
  title: 'Fact grain and dimensional models',
  summary: 'Declare what one fact row represents before defining a star or snowflake.',
  outcome: 'Write a grain declaration, choose facts and dimensions, and test a join’s cardinality.',
  prerequisites: ['de-platform-storage'],
  illustration: true,
  figureAfter: 'Stars and snowflakes change the join path',
  intuition: 'The analyst reports five observations after you can account for only three accepted sensor readings. The discrepancy appeared when station metadata joined the facts.',
  concepts: [
    ['Declare the measurement before the table', 'A fact table stores observations or measures. Its grain tells you what one row stands for. For example, one row per accepted reading means two readings from one station should occupy two rows. In this course the atomic grain is one accepted reading per station and sequence. A daily summary table would have one row per station and date. Keep their keys and measures at their own grains. Follow the four-step dimensional process by choosing the business process, declaring grain and then identifying the dimensions and facts.'],
    ['Write out a join before counting it', `A join checks each reading against the lookup and emits one row per match. **Cardinality** here means how many rows match on each side. Readings are (A, 1, 292 K), (A, 2, 294 K) and (B, 1, 296 K), where each pair of station and sequence identifies a reading. The lookup contains (A, North), (A, West) and (B, South).

| Output station | Sequence | Temperature | Site |
| --- | --- | --- | --- |
| A | 1 | 292 K | North |
| A | 1 | 292 K | West |
| A | 2 | 294 K | North |
| A | 2 | 294 K | West |
| B | 1 | 296 K | South |

Joining by station alone gives 2 + 2 + 1 = 5 rows and 3 distinct observation keys. To preserve the grain, choose one valid lookup version for each reading. If A moved from North to West at noon and reading A/1 occurred at 11:55, its lookup must pick North. A/2 at 12:05 must pick West. The effective-time ranges must meet without overlap.

If tracing the matches or a GROUP BY is new, work through [Relational operations, joins and aggregates](#course/database-engineering/db-sql-joins-aggregates) before continuing.`],
    ['Stars and snowflakes change the join path', 'A dimension supplies descriptive context such as station location, region or instrument family. In a star schema, dimensions connect directly to the fact and typically contain flattened attributes. A snowflake normalises parts of a dimension into linked tables, for example station → site → region. It reduces repeated hierarchies at the cost of more joins and stronger key management. If a station moves, a dimension with versioned surrogate keys can preserve the location that applied at the observation time.'],
    ['Counts and temperatures aggregate differently', 'A count of accepted events adds across disjoint buckets. An arithmetic mean across all accepted readings weights each bucket’s mean by its accepted count. If a station reports more frequently it contributes more readings. Use a different metric when the user wants each station equally weighted. Check the row count and distinct observation keys before and after every joining step that should preserve the fact grain.'],
  ],
  examples: [['Three readings and two station groups', 'Station A reports 292 K and 294 K. Station B reports 296 K once. The per-reading mean is (292 + 294 + 296) / 3 = 294 K. Averaging station means gives (293 + 296) / 2 = 294.5 K. If A matches two station records, the naïve join returns five rows and the per-row mean becomes (292 + 294 + 292 + 294 + 296) / 5 = 293.6 K.']],
  questions: [
    ['Three observations at station A each match two dimension versions during a join. How many rows result?', 'Each observation appears twice, so the join produces six rows.'],
    ['A dimension join duplicates each station reading when two versions match. What join contract preserves one row per observed event?', 'Match each observation to exactly one version valid at its event time, and test for overlapping validity intervals. An unambiguous stored version key can preserve the same relationship.'],
    ['A daily table keeps only a station mean. Can it reconstruct a network-wide per-reading mean?', 'Only with additional information about accepted observation counts or equivalent sufficient statistics. Store the count and sum for each disjoint bucket so later aggregations can reconstruct the denominator.'],
  ],
  check: ['A daily mart stores one row per station and UTC date. Which key matches the declared mart grain?', ['Station identifier and observation sequence', 'Site identifier and region name', 'Station identifier and UTC date'], 2, 'The pair distinguishes stations on the same day and distinct days for the same station.'],
  sourceKeys: ['kimballGrain', 'kimballSnowflake', 'kimball', 'berkeley'],
});
