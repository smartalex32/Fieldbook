import { lesson } from './lesson.js';

export const transforms = lesson({
  id: 'de-transforms',
  title: 'Validate, transform and join sensor readings',
  summary: 'Normalise units and enforce the observation grain through the staging and serving steps.',
  outcome: 'Reconcile accepted, replayed and rejected deliveries and prevent a join from inflating a metric.',
  prerequisites: ['de-dimensional', 'de-ingestion'],
  lab: 'sensor-pipeline',
  labOptions: { initialStage: 'joined' },
  labPrompt: 'Enable Duplicate station A. Compare the accepted count with the candidate join count and observe why publication is blocked.',
  labModelNote: 'The lab treats the first valid payload as the observation and quarantines a conflicting reuse of its key. The capstone supplies a separate revision contract for legitimate corrections.',
  intuition: 'Station A resends an observation after a reconnect. Another delivery carries its sequence as text. Station B supplies a blank temperature.',
  concepts: [
    ['Stage before deriving the product', 'Staging prepares incoming records before they are used. It puts them in agreed types and units and gives each observation a consistent key. Convert degrees Celsius to kelvins by adding 273.15, preserve the input unit and original value for traceability, and quarantine rows that lack a valid measurement. Unit normalisation is conversion to a common unit. Relational normalisation separates attributes according to dependencies and solves a different design problem. Distinguish conversion from calibration and record which calibration version applies.'],
    ['Keep the identity and reconcile the dispositions', 'Use the station and sequence as a key when the device guarantees that the key persists across reconnects and resets. Validate that condition or add a generation identifier. Before forming a key, the lab requires the sequence to be a numeric integer from 1 through 9,007,199,254,740,991, the largest safe integer in JavaScript. It quarantines missing, null and text sequences, so the text "2" cannot match the numeric sequence 2. An exact repeated payload with a valid key is a replay. Different payloads with the same valid key require an explicit correction protocol or quarantine and investigation. Compare received count to the sum of accepted, replayed and quarantined attempts.'],
    ['Count facts across staging and lookup', `The staging input contains A/1 at 292 K, a replay of A/1, A/2 at 294 K and B/1 at 296 K. Staging keeps A/1, A/2 and B/1. With station A duplicated in the lookup, the join emits A/1–North, A/1–West, A/2–North, A/2–West and B/1–South. The replay was already removed and a separate issue created the extra rows. Restore one effective lookup per reading before grouping the joined results.

The example query uses a common table expression (CTE), a named intermediate result. When a transformation uses a window function, it can rank versions while keeping one output row per input row until you filter. [Review CTEs and windows](#course/database-engineering/db-modern-sql-ctes-windows).`],
    ['Check the cardinality and publish the result', 'A left join keeps facts with unmatched dimension keys so those missing lookups can be diagnosed. Matching two dimension rows yields two output rows for one fact. Test dimension uniqueness and mandatory relationships before publishing. In a dbt model, use SQL transformations built from declared dependencies and put uniqueness and relationship checks on the relevant tables. After a correction, recompute affected aggregates from accepted facts or replace the correct interval using versioned inputs.'],
  ],
  examples: [['Run the aggregation in SQL', `This fixture is already reconciled to three accepted observations. The query returns station A with count 2 and mean 293 K and B with count 1 and mean 296 K.

For the optional local exercises, start in an empty folder with Python 3.13 on macOS or Linux. On Windows you can follow the same commands in WSL with Python and any required JDK installed inside WSL. Create and activate a virtual environment. Run \`source .venv/bin/activate\` again when reopening this folder in a new shell.

\`\`\`sh
python3.13 -m venv .venv
source .venv/bin/activate
python -m pip install "duckdb==2.0.1"
\`\`\`

Save this query as \`aggregate.sql\`.

\`\`\`sql
WITH accepted(station, sequence, temperature_k) AS (
  VALUES ('A', 1, 292.0), ('A', 2, 294.0), ('B', 1, 296.0)
)
SELECT station, COUNT(*) AS accepted_count,
       AVG(temperature_k) AS mean_k
FROM accepted
GROUP BY station
ORDER BY station;
\`\`\`

Run it through the DuckDB Python package. It uses an in-memory connection.

\`\`\`sh
python -c 'from pathlib import Path; import duckdb; print(duckdb.sql(Path("aggregate.sql").read_text()).fetchall())'
\`\`\`

In a dbt (data build tool) project the bounded input might be a staging model referenced with \`ref('stg_readings')\`. Validate its grain before this aggregation. The release-gate lesson walks through the optional local dbt setup.`]],
  questions: [
    ['Convert a station reading of 22.00 °C to kelvins.', 'Add 273.15 to get 295.15 K.'],
    ['A transformation converts a station reading from Celsius to kelvins. What provenance lets a later run verify the result?', 'Keep the observation key, original value and unit, transformation or contract version and any calibration reference.'],
    ['The job receives eight attempts, rejects two and detects two exact replays. What should be available to the aggregate?', 'Four accepted facts under the mutually exclusive disposition rule. Verify dimension matching and check that the joined product still represents four distinct facts.'],
  ],
  check: ['Two different temperatures arrive with the same valid observation key and no correction protocol. What should happen?', ['Quarantine the conflict with both raw payloads traceable', 'Append both payloads as independent observations', 'Average both payloads into the original observation'], 0, 'The key promises one observation. A conflict needs explicit disposition that preserves evidence.'],
  sourceKeys: ['cmuSql', 'duckdbPython', 'kimballGrain', 'dbtTests', 'si'],
});

export const columnar = lesson({
  id: 'de-columnar',
  title: 'Columnar storage, partitioning and interchange',
  summary: 'Distinguish Parquet files, Avro records and Arrow arrays and choose what a reader can skip.',
  outcome: 'Select a representation for transport or analytics and predict which parts of a file set a query may read.',
  prerequisites: ['de-transforms', 'de-platform-storage'],
  illustration: true,
  figureAfter: 'Skip files, then read selected columns',
  intuition: 'A weekly report needs time and temperature, but the same sensor archive stores device diagnostics and calibration references.',
  concepts: [
    ['File, event and memory representations solve different problems', 'Think of a table stored as one bundle per column. If a report needs only time and temperature, it can read those bundles and skip diagnostics. The format you choose depends on whether you are reading selected columns, receiving whole records, or sharing arrays in memory.\n\nApache Parquet is a column-oriented file format designed for analytical reads. Apache Avro encodes records with a writer schema that a reader uses to resolve the payload. Apache Arrow specifies columnar arrays with buffers and validity information for use in memory and provides an inter-process communication (IPC) format. Arrow enables compatible consumers to share buffers in some paths. Type conversion, decoding and a change of execution device can still require copies.'],
    ['Skip files, then read selected columns', 'A storage partition groups rows by a value or transform such as observation date, often into separate paths or files. Within a Parquet file a row group supplies a horizontal block of rows and contains one column chunk per column. Within a column chunk, pages store encoded data and can be compressed. Partition pruning skips files using a known partition value. Projection skips unneeded columns. A pushed-down filter can skip row groups when usable statistics prove no row can match.'],
    ['Measure bytes, requests and reader cost', 'An encoding represents values efficiently, for example using a dictionary for repeated station IDs. Compression further encodes byte sequences to reduce size, with decoding cost and codec support that depend on the reader. High-cardinality partition keys can create many tiny files and expensive listings. Compare selected file count, projected column width, usable statistics and read time on representative queries rather than optimising one compression ratio.'],
  ],
  examples: [
    ['Predict partition, column and row-group pruning', `Assume folders partitioned by UTC observation date, with one Parquet file per day. A query selects \`station, temperature_k\` and filters on 4 December 2026 and \`temperature_k >= 297\`. The 4 December file has two row groups with usable temperature min/max statistics.

| Step | What the reader could skip | What the reader still needs |
| --- | --- | --- |
| Partition pruning | The 3 December data file | Partition values and the 4 December file |
| Projection | \`event_time\` and \`diagnostics\` column chunks | \`station\` and \`temperature_k\`, plus metadata |
| Row-group pruning | Group 1, with range 290–295 K | Group 2, with range 294–302 K |

The second range overlaps the predicate, so evaluate individual values there. For example, 294 K fails and 302 K passes. This is a layout prediction. In a real scan, check whether the reader receives the filter and has usable statistics, and use execution metrics to check what it actually read.`],
    ['Write with Arrow and check the query in DuckDB', `In the Python 3.13 environment from the transformation lesson, run \`python -m pip install "pyarrow==26.0.1"\`. Save the code below as \`parquet_example.py\` and run \`python parquet_example.py\`. It creates and reads a temporary Parquet file. The assertions check interchange, row-group count and a query result. They provide no measurement of scan cost or pruning.

\`\`\`python
from pathlib import Path
from tempfile import TemporaryDirectory

import duckdb
import pyarrow as pa
import pyarrow.parquet as pq

table = pa.table({"station": ["A", "A", "B"],
                  "temperature_k": [292, 294, 296]})
with TemporaryDirectory() as directory:
    path = Path(directory) / "readings.parquet"
    pq.write_table(table, path, compression="snappy", row_group_size=2)
    assert pq.ParquetFile(path).metadata.num_row_groups == 2
    result = duckdb.execute(
        "SELECT count(*), avg(temperature_k) "
        "FROM read_parquet(?) WHERE station = 'A'",
        [str(path)]
    ).fetchone()
    assert result == (2, 293.0)
\`\`\``],
  ],
  questions: [
    ['A Parquet row group has temperature minimum 290 K and maximum 295 K. Can it contain a match for temperature ≥ 297 K?', 'No finite temperature in that recorded range meets the filter. When usable statistics cover the applicable values and the reader applies them, it can skip the group. For a filter ≥ 294 K, the range alone cannot determine how many records match.'],
    ['Why might partitioning a low-volume station dataset by station and minute reduce performance?', 'It may create many tiny files. A weekly cross-station scan pays more directory, open and metadata overhead while reading roughly the same useful rows. Test a coarser date partition and a useful within-file ordering.'],
  ],
  check: ['Which Parquet structure contains the encoded pages for one column within a particular block of rows?', ['An external date partition', 'A column chunk in a row group', 'An Arrow record-batch schema'], 1, 'A row group has one column chunk per column, and its column pages live within that chunk.'],
  sourceKeys: ['parquet', 'avro', 'arrow', 'arrowInstall', 'duckdb', 'duckdbHive'],
});

export const schema = lesson({
  id: 'de-schema',
  title: 'Schema evolution and reader contracts',
  summary: 'Check which old and new readers can open each version of a record, and whether they interpret it correctly.',
  outcome: 'Build a compatibility matrix for one additive change and identify a breaking semantic change.',
  prerequisites: ['de-columnar', 'de-transforms'],
  lab: 'schema-readers',
  labPrompt: 'Read V1 with V2, then remove the reader default. Reverse the writer and reader and compare what each side sees.',
  labModelNote: 'The example follows Avro record resolution for a single added field. The lab does not encode bytes or model a schema registry.',
  intuition: 'A new gateway writes a calibration status. Existing readings are valuable, and several consumers deploy independently.',
  concepts: [
    ['Readers and writers have separate versions', 'Schema evolution means changing a record’s fields while stored records or some programs still use the old version. Backward compatibility here asks whether a new reader can read old writes. Forward compatibility asks whether an old reader can read new writes. State the versions and direction and test with representative records. Rolling migration usually needs a defined compatibility window spanning all supported consumers.'],
    ['Avro resolves a missing writer field from the reader', 'For this same-name record, Avro matches common fields by name under the resolution rules. A writer-only field is ignored by an older reader. A new reader supplies its declared default if an old writer omitted a field. Without a reader default, resolution fails for that missing field. A default for resolution does not permit a writer to omit a field from its own encoded record. Other systems use different correspondence rules. Iceberg uses stable field identifiers, and a DuckDB Parquet query can request union by name for a multi-file scan.'],
    ['A readable change can still violate the contract', 'A measurement kept as a numeric field can change from kelvins to degrees Celsius without a structural type difference. The mathematics of downstream thresholds changes. Publish a new unit field or versioned measure, provide an overlap period and compare converted results. Test consumers on archived and newly generated data and treat a model contract enforcing output names and types as one layer of evidence.'],
  ],
  examples: [['Roll out the quality field', 'Keep station_id, sequence and temperature_k unchanged. Add a string quality field with default “unknown” in V2. V1 writer → V2 reader gives “unknown”. V2 writer → V1 reader reads the base fields. V2 writer → V2 reader returns the stored “calibrated”. If you read old data with a V2 reader that requires quality without a default, the read fails.']],
  questions: [
    ['Can a V1 reader read the V2 writer in this example when V2 has no default for quality?', 'Yes. The V1 reader has no quality field to fill and ignores the writer-only field. V2 writers still supply a value as part of their own contract.'],
    ['An unchanged numeric column starts to contain degrees Celsius. What test exposes the semantic break?', 'Use paired fixtures such as 20.85 °C and 294 K, validate the declared unit, and verify the value after the documented conversion. A numeric type test alone accepts both.'],
  ],
  check: ['Which test checks backward compatibility of the added Avro field?', ['Read a V2 record with the V1 reader', 'Read a V2 record with the V2 reader', 'Read a V1 record with the V2 reader'], 2, 'A new reader must interpret old data. In this example it needs the reader default for the missing field.'],
  sourceKeys: ['avro', 'iceberg', 'duckdb', 'dbtContract', 'si'],
});

export const cdcLogs = lesson({
  id: 'de-cdc-logs',
  title: 'Change data capture and durable broker logs',
  summary: 'Bootstrap a point-in-time table and follow changes in a defined order.',
  outcome: 'Reconcile a snapshot and incremental changes, including deletes and restart positions.',
  prerequisites: ['de-schema', 'de-ingestion'],
  illustration: true,
  figureAfter: 'Pair the initial snapshot with a log position',
  intuition: 'A station moves while its catalogue is being copied into the analytical system. You need both its original entry and the edit that followed.',
  concepts: [
    ['Pair the initial snapshot with a log position', 'Change data capture (CDC) publishes inserts, updates and deletes from a changing source. A consistent initial snapshot establishes a base when the source log no longer contains all history. Capture an appropriate log position for transitioning to incremental changes. The Debezium connector for PostgreSQL uses a consistent initial snapshot and streams subsequent changes using positions in the write-ahead log (WAL). A lagging replication consumer also needs enough retained WAL to recover.'],
    ['Read each partition as an ordered log', 'A broker stores and delivers messages. In Apache Kafka a topic is divided into partitions, each with ordered offsets. Use a stable partitioning rule for station keys when per-station order is needed. There is no total order from comparing offsets across partitions. A consumer group typically splits partitions among its active members and saves progress as the next offset to read. Retention limits how far that consumer can replay.'],
    ['Interpret updates, deletes and replay at the sink', 'An after-image is the complete record after a change. Find the destination record by its key. Replace it only if the incoming version is current. An increment requires protection from repeated application. Translate a source delete to the target’s deletion semantics and keep enough metadata to prevent an older update from resurrecting the row. A connector may emit a delete event and then a tombstone, which is a keyed null used for compacted log handling. Preserve the difference between the two at the interface.'],
  ],
  examples: [['Follow a station through a cutover', 'Snapshot state at hypothetical log position 100 contains station A at site North. The ongoing log reports a move to West at position 105 and a deletion at 121. Apply changes after the snapshot boundary in source order. The final current-state table lacks A, while an approved history can record when it moved and was deleted. Positions illustrate ordering and need not be consecutive. Kafka is a read-along case here and in the delivery lesson. The browser labs run without a broker.']],
  questions: [
    ['Partition 0 has offset 50, and partition 1 has offset 9. Can you infer which event happened first?', 'No global chronology follows from partition offsets. Use the source ordering scope and event timestamps when appropriate, and document what concurrent records can prove.'],
    ['A saved restart position is older than retained log history. How do you regain a complete current-state product?', 'Take or locate an authoritative consistent snapshot, capture its transition position, rebuild from it and reconcile against the source before publishing. Missing historical intermediate changes may be unrecoverable.'],
  ],
  check: ['A station is removed from the application database. Which evidence lets a CDC target remove it deterministically?', ['The next unrelated station insert', 'A new broker page timestamp', 'A delete event with key and source order'], 2, 'The key identifies the row and source order allows the sink to apply the removal consistently with prior edits.'],
  sourceKeys: ['debezium', 'kafka'],
});

export const eventTime = lesson({
  id: 'de-event-time',
  title: 'Event time, windows and watermarks',
  summary: 'Decide where a late reading belongs and when an online aggregate may be finalised.',
  outcome: 'Trace a half-open event-time window and explain the limits of its online result.',
  prerequisites: ['de-cdc-logs'],
  lab: 'event-timeline',
  labPrompt: 'Move through the fifth arrival with a 5 s delay. Increase the delay to 15 s and compare the disposition of the event at 7 s.',
  labModelNote: 'The trace uses seconds from a common origin and a fixed arrival order. It omits ingestion and processing clocks, clock skew, time zones, idle partitions and triggers. Its whole-window closure uses the previous watermark. Spark’s state cleanup and output depend on the query.',
  intuition: 'A gateway sends a reading taken at second 7 after another station’s reading from second 17 has already been processed.',
  concepts: [
    ['Distinguish the three clocks', 'Event time $t_e$ is when the observation was made. Ingestion time $t_i$ is when a delivery reaches the declared receipt boundary. Processing time $t_p$ is the engine clock time at a defined step, such as when validation starts. With synchronised clocks, $t_i-t_e$ estimates delay to receipt and $t_p-t_i$ estimates the wait before validation. Clock skew is the difference between clocks at the same instant. A device clock ahead of the receiver can make the first difference negative, and a future-dated record can advance a max-based watermark prematurely. Keep the source stamp, flag implausible differences and track clock health before trusting those estimates.'],
    ['Window membership follows the measurement clock', 'A tumbling window groups each event into one fixed-width bucket. A sliding window can place a row in multiple overlapping buckets. Session windows group events by an inactivity gap. For ten-second tumbling windows from zero, second 10 belongs to [10, 20) because starts are inclusive and ends are exclusive. Arrival order can differ from event-time order without changing window membership.'],
    ['A watermark is a progress estimate', 'A watermark estimates how far the stream has progressed by the time the readings were taken. The engine can use it to decide when to publish a result or discard the stored totals for an old window. In the lab, $W=M-D$, where $M$ is the largest event timestamp seen in seconds and $D$ is a delay in seconds. Before the next arrival, a window is closed if its exclusive end is at or before $W$. Longer delay keeps more windows open, uses more state and may postpone final output. A policy can route rejected late rows to an auditable correction process.'],
  ],
  examples: [
    ['Follow one late reading', 'A gateway measures at event second 7. The delivery reaches the receiver at second 19 and validation starts at processing second 20, so there are 12 s in transit and 1 s waiting. The reading belongs to [0, 10) because 0 ≤ 7 < 10. The preceding arrivals carried event seconds 2, 10, 8 and 17, so the maximum is 17. With delay 5 s the previous watermark is 17 − 5 = 12 s. The end of [0, 10) is at or before 12, so route the late reading to correction. With delay 15 s the previous watermark is 2 s, so the same reading updates the open window.'],
    ['Anchor civil times to unambiguous instants', 'Represent instants in Coordinated Universal Time (UTC), for example `2026-10-25T00:30:00Z`, and retain the named IANA zone when local reporting or reconstruction matters. A numeric offset identifies the instant when paired with a local timestamp. A named zone supplies changing offset rules for a place. When daylight saving time (DST) starts, some local times are skipped. When it ends, some local times occur twice. Require an offset or documented disambiguation for repeated times and reject or resolve missing times by policy. A local calendar day can span 23 or 25 hours at a one-hour change. Use two explicit UTC bounds for a local reporting day.'],
    ['Scope Spark’s promise to the relevant operation', 'In Spark 4.0.1 Structured Streaming, a qualifying event-time aggregation with a watermark delay admits data whose event-time delay is strictly less than the configured threshold relative to the latest event time processed. Beyond that delay, it may or may not aggregate the record. Use the watermark on the same event-time column before the aggregation, and select an output mode supported for the desired operation. Append emits finalised window rows, while Update can revise previously reported values. State, micro-batch boundaries, idleness and multi-input policy affect actual observations. Watermark-bounded deduplication can limit the number of stored identities. Once identity state is evicted, that state cannot provide a permanent uniqueness guarantee.'],
    ['Compare the lab trace with a Spark run', `For an optional run, use the Python 3.13 virtual environment from the transformation lesson. Install an OpenJDK 21 build for your operating system and architecture. This example was checked on OpenJDK 21.0.13.1. Set \`JAVA_HOME\` to the installed JDK directory, add \`$JAVA_HOME/bin\` to \`PATH\` and check \`java -version\` reports 21. The download and first start can take several minutes.

\`\`\`sh
python -m pip install "pyspark==4.0.1"
\`\`\`

Save this as \`windows_example.py\` and run \`python windows_example.py\`. It reads one new JSON file at a time and drains the local query after each write. The temporary checkpoint and in-memory sink are sufficient to inspect append-mode results during this run.

\`\`\`python
import json
from pathlib import Path
from tempfile import TemporaryDirectory

from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = (SparkSession.builder.master("local[2]").appName("fieldbook-windows")
         .config("spark.sql.session.timeZone", "UTC")
         .config("spark.sql.shuffle.partitions", "2").getOrCreate())
try:
    with TemporaryDirectory() as directory:
        root = Path(directory)
        source = root / "inbox"
        source.mkdir()
        readings = (spark.readStream.schema("station STRING, event_time TIMESTAMP")
                    .json(str(source)))
        counts = (readings.withWatermark("event_time", "5 seconds")
                  .groupBy("station", F.window("event_time", "10 seconds"))
                  .count())
        query = (counts.writeStream.format("memory").queryName("window_counts")
                 .outputMode("append")
                 .option("checkpointLocation", str(root / "checkpoint")).start())
        try:
            for arrival, second in enumerate([2, 10, 8, 17, 7, 19, 16, 26]):
                packet = {"station": "A", "event_time": f"2026-12-04T00:00:{second:02d}Z"}
                pending = root / "pending.json"
                pending.write_text(json.dumps(packet) + "\\n", encoding="utf-8")
                pending.rename(source / f"{arrival}.json")
                query.processAllAvailable()
            spark.sql("SELECT station, window.start AS start, count "
                      "FROM window_counts ORDER BY start").show()
        finally:
            query.stop()
finally:
    spark.stop()
\`\`\`

Expect local append results of 2 for the window starting at 00:00:00Z and 4 for the one starting at 00:00:10Z. This run includes two extra arrivals at 16 and 26 s to exercise retention and advance the watermark. A production job needs a durable sink, recovery policy and tests for its own triggers and inputs.`],
  ],
  questions: [
    ['A reading stamped 20 s arrives during processing at 37 s. Which of [10, 20) and [20, 30) owns it?', 'The event belongs to [20, 30). Processing time can affect delivery or the state available to use it. It does not select the event-time bucket.'],
    ['In the lab, the largest observed event time is 24 s and the watermark delay is 4 s. Is [10, 20) closed for the next arrival?', 'Yes. The lab\'s watermark is 20 s. By its equality rule, that closes the window whose exclusive end is 20 s.'],
    ['The lesson\'s event-time lab closes a window at equality with its watermark. What does that observation establish about Spark at the same boundary?', 'It establishes only the lab\'s chosen boundary rule. Spark\'s documented guarantee concerns records strictly within the delay for the relevant aggregation, and an equality trace depends on runtime behavior.'],
  ],
  check: ['A Spark window aggregation receives a reading delayed by more than its configured watermark delay. What does the documented guarantee say?', ['It must be aggregated before the next trigger', 'It may be aggregated or dropped', 'It must be replayed automatically after the window'], 1, 'The guarantee is one-sided. Data beyond the threshold can be excluded, so plan separate correction evidence.'],
  sourceKeys: ['sparkStream', 'sparkInstall', 'beam', 'timestamp', 'tzdb'],
});

export const delivery = lesson({
  id: 'de-delivery',
  title: 'Delivery guarantees and idempotent effects',
  summary: 'Trace the gap between writing to a sink and recording consumer progress.',
  outcome: 'Choose a repeatable write contract and state what an exactly-once claim covers.',
  prerequisites: ['de-cdc-logs', 'de-event-time'],
  lab: 'delivery-replay',
  labPrompt: 'Simulate a crash in Append before saving progress. Compare keyed replacement, progress-first and the Kafka transaction boundary.',
  labModelNote: 'Only committed rows are visible in the Kafka transaction scenario. The model is one input, one crash and one restart, and excludes concurrency and fencing.',
  intuition: 'The sink inserts a reading just before the worker loses power. The broker still says to start from the same offset.',
  concepts: [
    ['Acknowledge a durable effect', 'Delivery rules describe what can go wrong when a worker stops mid-job. Ask two questions about the reading after recovery. Can it disappear? Can it arrive a second time?\n\nAt-least-once delivery allows replay after a failure. At-most-once delivery permits loss when progress advances before the effect. An exactly-once effect combines retries with a persistent mechanism that makes the visible effect occur once within its stated scope. Idempotence is repeatability of an operation with unchanged outcome. Replacing a row under a stable key can be idempotent for the same version, whereas adding to a total twice is not.'],
    ['Kafka can commit output and offsets together', 'For Kafka-to-Kafka consume–transform–produce, a Kafka producer transaction can include output records and the consumer group’s source offsets. A downstream reader using read_committed sees committed transaction output and non-transactional messages. After an abort a processor re-fetches the committed input position before reprocessing. Producer retry idempotence handles transport retries of producer requests, while repeated business events with different offsets need an application key.'],
    ['External sinks need their own durability contract', 'A Kafka transaction does not atomically commit an external database write. Use a transaction in the target that couples the result with the processed identity, or use a repeatable replacement protected against stale versions. Spark’s foreachBatch provides at-least-once writes by default. A batch ID can support an exactly-once effect only when scoped to a stable query/checkpoint and recorded atomically with its effects. The Spark Kafka sink itself is documented as at-least-once.'],
  ],
  examples: [['Trace one Kafka input position', `This Kafka 4.1 walkthrough is an optional read-along. Use the browser lab to compare committed visibility with a crash and replay. For one input at offset 12, a successful Kafka-only processing transaction writes its derived output and next offset 13 together. Set the worker consumer properties \`enable.auto.commit=false\` and \`isolation.level=read_committed\`, and set \`transactional.id\` on the producer. Read these Java client operations in execution order.

\`\`\`text
initTransactions()  # once per configured producer
beginTransaction()
send(output topic record)
sendOffsetsToTransaction({input partition: next offset}, group metadata)
commitTransaction()
\`\`\`

Pass \`consumer.groupMetadata()\` and the next offsets, including leader epochs when available. Input offsets advance durably through the producer transaction alone. Do not call \`consumer.commitSync()\` or \`consumer.commitAsync()\`. Downstream consumers also use \`read_committed\` to hide aborted output.

For an abortable failure, complete \`abortTransaction()\` and discard the failed batch and any uncommitted processing state. Polling already advanced the local input positions, so before resuming, fetch the group's committed offsets with \`consumer.committed(...)\` and \`seek(...)\` for partitions still assigned, or recreate the consumer and rejoin to resume from committed positions. Establish a starting policy for partitions with no saved offset. After an ownership change, use the new assignment.

If \`commitTransaction()\` times out, the broker may still finish committing. Retry the same \`commitTransaction()\` on that producer, or close the producer if you stop retrying. Do not switch to \`abortTransaction()\` or start a new batch on that producer after the timeout. On restart, initialise the replacement producer with the same transactional ID and resume from the group's committed offsets. Handle fencing and fatal errors by closing the failed producer. The sequence illustrates the Kafka boundary and excludes external side effects.`]],
  questions: [
    ['After output is durable but before offset 13 is saved, an append job crashes. How many rows can become visible after recovery?', 'Two rows for one input. The saved next offset is still 12, so recovery processes the input again. A unique identity and replacing or deduplicating effect avoids that duplicate.'],
    ['An alert email is sent by a processor inside the Kafka transaction function, then Kafka aborts. Has the email rolled back?', 'The email is external to the Kafka transaction. Use a durable dispatch record and receiver-side idempotency where available, and state any remaining delivery ambiguity.'],
  ],
  check: ['The chosen sink replaces an observation by key and version on retry. Which evidence best supports the advertised idempotent effect?', ['The broker reports an increasing offset', 'The producer ran with a short timeout', 'A crash-and-retry test leaves one correct visible record'], 2, 'A repeatable durable sink effect is demonstrated by the state readers actually see after replay.'],
  sourceKeys: ['kafka', 'kafkaProducer', 'kafkaConsumer', 'sparkStream'],
});
