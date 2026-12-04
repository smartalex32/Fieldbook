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
    ['Stage before deriving the product', 'Staging gives raw records a canonical type, unit and identity. Convert degrees Celsius to kelvins by adding 273.15, preserve the input unit and original value for traceability, and quarantine rows that lack a valid measurement. Unit normalisation is conversion to a common unit. Relational normalisation separates attributes according to dependencies and solves a different design problem. Distinguish conversion from calibration and record which calibration version applies.'],
    ['Keep the identity and reconcile the dispositions', 'Use the station and sequence as a key when the device guarantees that the key persists across reconnects and resets. Validate that condition or add a generation identifier. Before forming a key, the lab requires the sequence to be a numeric integer from 1 through 9,007,199,254,740,991, the largest safe integer in JavaScript. It quarantines missing, null and text sequences, so the text "2" cannot match the numeric sequence 2. An exact repeated payload with a valid key is a replay. Different payloads with the same valid key require an explicit correction protocol or quarantine and investigation. Compare received count to the sum of accepted, replayed and quarantined attempts.'],
    ['Check the cardinality and publish the result', 'A left join keeps facts with unmatched dimension keys so those missing lookups can be diagnosed. Matching two dimension rows yields two output rows for one fact. Test dimension uniqueness and mandatory relationships before publishing. In a dbt model, use SQL transformations built from declared dependencies and put uniqueness and relationship checks on the relevant tables. After a correction, recompute affected aggregates from accepted facts or replace the correct interval using versioned inputs.'],
  ],
  examples: [['Run the aggregation in SQL', `This fixture is already reconciled to three accepted observations. Run the query in DuckDB. It returns station A with count 2 and mean 293 K and B with count 1 and mean 296 K.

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

In a dbt project the bounded input might be a staging model referenced with \`ref('stg_readings')\`. Validate its grain before this aggregation.`]],
  questions: [
    ['Convert 22.00 °C to kelvins. What provenance would let a later run check the result?', 'Add 273.15 to get 295.15 K. Preserve the original value and unit, observation key, contract or transformation version and any applied calibration reference.'],
    ['The job receives eight attempts, rejects two and detects two exact replays. What should be available to the aggregate?', 'Four accepted facts under the mutually exclusive disposition rule. Verify dimension matching and check that the joined product still represents four distinct facts.'],
  ],
  check: ['Two different temperatures arrive with the same valid observation key and no correction protocol. What should happen?', ['Quarantine the conflict with both raw payloads traceable', 'Append both payloads as independent observations', 'Average both payloads into the original observation'], 0, 'The key promises one observation. A conflict needs explicit disposition that preserves evidence.'],
  sourceKeys: ['berkeley', 'kimball', 'dbtTests', 'si'],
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
    ['File, event and memory representations solve different problems', 'Apache Parquet is a column-oriented file format designed for analytical reads. Apache Avro encodes records with a writer schema that a reader uses to resolve the payload. Apache Arrow specifies columnar arrays with buffers and validity information for use in memory and provides an inter-process communication (IPC) format. Arrow enables compatible consumers to share buffers in some paths. Type conversion, decoding and a change of execution device can still require copies.'],
    ['Skip files, then read selected columns', 'A storage partition groups rows by a value or transform such as observation date, often into separate paths or files. Within a Parquet file a row group supplies a horizontal block of rows and contains one column chunk per column. Within a column chunk, pages store encoded data and can be compressed. Partition pruning skips files using a known partition value. Projection skips unneeded columns. A pushed-down filter can skip row groups when usable statistics prove no row can match.'],
    ['Measure bytes, requests and reader cost', 'An encoding represents values efficiently, for example using a dictionary for repeated station IDs. Compression further encodes byte sequences to reduce size, with decoding cost and codec support that depend on the reader. High-cardinality partition keys can create many tiny files and expensive listings. Compare selected file count, projected column width, usable statistics and read time on representative queries rather than optimising one compression ratio.'],
  ],
  examples: [['Write with Arrow and check the query in DuckDB', `With PyArrow and DuckDB installed, this creates and reads a temporary Parquet file. The projection returns two rows for station A and a 293 K mean. The small fixture illustrates interchange. It gives no timing or skipping evidence.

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
\`\`\``]],
  questions: [
    ['A Parquet row group has temperature minimum 290 K and maximum 295 K. Can it contain a match for temperature ≥ 297 K?', 'No finite temperature in that recorded range meets the filter. When usable statistics cover the applicable values and the reader applies them, it can skip the group. For a filter ≥ 294 K, the range alone cannot determine how many records match.'],
    ['Why might partitioning a low-volume station dataset by station and minute reduce performance?', 'It may create many tiny files. A weekly cross-station scan pays more directory, open and metadata overhead while reading roughly the same useful rows. Test a coarser date partition and a useful within-file ordering.'],
  ],
  check: ['Which Parquet structure contains the encoded pages for one column within a particular block of rows?', ['An external date partition', 'A column chunk in a row group', 'An Arrow record-batch schema'], 1, 'A row group has one column chunk per column, and its column pages live within that chunk.'],
  sourceKeys: ['parquet', 'avro', 'arrow', 'duckdb'],
});

export const schema = lesson({
  id: 'de-schema',
  title: 'Schema evolution and reader contracts',
  summary: 'Test producer and consumer versions in both directions and preserve semantic meaning.',
  outcome: 'Build a compatibility matrix for one additive change and identify a breaking semantic change.',
  prerequisites: ['de-columnar', 'de-transforms'],
  lab: 'schema-readers',
  labPrompt: 'Read V1 with V2, then remove the reader default. Reverse the writer and reader and compare what each side sees.',
  labModelNote: 'The example follows Avro record resolution for a single added field. The lab does not encode bytes or model a schema registry.',
  intuition: 'A new gateway writes a calibration status. Existing readings are valuable, and several consumers deploy independently.',
  concepts: [
    ['Readers and writers have separate versions', 'Schema evolution changes the shape of records while old data or old software may remain. Backward compatibility here asks whether a new reader can read old writes. Forward compatibility asks whether an old reader can read new writes. State the versions and direction and test with representative records. Rolling migration usually needs a defined compatibility window spanning all supported consumers.'],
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
    ['Interpret updates, deletes and replay at the sink', 'Applying a full after-image by key can replace an older state when the source version is current. An increment requires protection from repeated application. Translate a source delete to the target’s deletion semantics and keep enough metadata to prevent an older update from resurrecting the row. A connector may emit a delete event and then a tombstone, which is a keyed null used for compacted log handling. Preserve the difference between the two at the interface.'],
  ],
  examples: [['Follow a station through a cutover', 'Snapshot state at hypothetical log position 100 contains station A at site North. The ongoing log reports a move to West at position 105 and a deletion at 121. Apply changes after the snapshot boundary in source order. The final current-state table lacks A, while an approved history can record when it moved and was deleted. Positions illustrate ordering and need not be consecutive.']],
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
  labModelNote: 'The plot uses a deterministic rule for closing whole windows based on the previous watermark. Spark’s documented guarantee is one-sided, and its state cleanup and output depend on the query.',
  intuition: 'A gateway sends a reading taken at second 7 after another station’s reading from second 17 has already been processed.',
  concepts: [
    ['Window membership follows the measurement clock', 'Event time $t_e$ is when the observation was made. Processing time $t_p$ is the clock time of the engine while handling it. Use a common time base before subtracting these timestamps to estimate delay. Arrival order can differ from event-time order. A tumbling window groups each event into one fixed-width bucket. A sliding window can place a row in multiple overlapping buckets. Session windows group events by an inactivity gap. For ten-second tumbling windows from zero, second 10 belongs to [10, 20) because starts are inclusive and ends are exclusive.'],
    ['A watermark is a progress estimate', 'A watermark expresses progress in event time so the engine can decide when to emit a result or reclaim state. In the lab, $W=M-D$, where $M$ is the largest event timestamp seen in seconds and $D$ is a delay in seconds. Before the next arrival, a window is closed if its exclusive end is at or before $W$. Longer delay keeps more windows open, uses more state and may postpone final output. A policy can route rejected late rows to an auditable correction process.'],
    ['Scope Spark’s promise to the relevant operation', 'In Spark 4.0.1 Structured Streaming, a qualifying event-time aggregation with a watermark delay admits data whose event-time delay is strictly less than the configured threshold relative to the latest event time processed. Beyond that delay, it may or may not aggregate the record. Use the watermark on the same event-time column before the aggregation, and select an output mode supported for the desired operation. Append emits finalised window rows, while Update can revise previously reported values. State, micro-batch boundaries, idleness and multi-input policy affect actual observations. Watermark-bounded deduplication can limit the number of stored identities. Once identity state is evicted, that state cannot provide a permanent uniqueness guarantee.'],
  ],
  examples: [['Separate the teaching trace from Spark configuration', `After arrival order 2, 10, 8, 17 s, the model’s maximum is 17 s. With a 5 s delay its watermark is 12 s and an event at 7 s targets the closed window [0, 10). With a 15 s delay its watermark is 2 s and the lab keeps that window open.

In PySpark 4.0.1, for a streaming DataFrame named \`readings\` whose \`event_time\` column is a timestamp:

\`\`\`python
from pyspark.sql import functions as F

counts = (readings.withWatermark("event_time", "5 seconds")
          .groupBy("station", F.window("event_time", "10 seconds"))
          .count())
\`\`\`

A runnable streaming query also needs a source, supported sink, output mode and checkpoint. A static calculation checks membership and does not exercise watermarks.`]],
  questions: [
    ['A reading stamped 20 s arrives during processing at 37 s. Which of [10, 20) and [20, 30) owns it?', 'The event belongs to [20, 30). Processing time can affect delivery or the state available to use it. It does not select the event-time bucket.'],
    ['The lab has observed 24 s and the delay is 4 s. Is [10, 20) closed for the next arrival? What can you infer about Spark?', 'The lab closes it because W = 20 s equals its exclusive end. That equality rule defines this lab. Spark’s published guarantee covers records strictly within its delay for the relevant aggregation, and the exact trace depends on runtime behaviour.'],
  ],
  check: ['A Spark window aggregation receives a reading delayed by more than its configured watermark delay. What does the documented guarantee say?', ['It must be aggregated before the next trigger', 'It may be aggregated or dropped', 'It must be replayed automatically after the window'], 1, 'The guarantee is one-sided. Data beyond the threshold can be excluded, so plan separate correction evidence.'],
  sourceKeys: ['sparkStream'],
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
    ['Acknowledge a durable effect', 'At-least-once delivery allows replay after a failure. At-most-once delivery permits loss when progress advances before the effect. An exactly-once effect combines retries with a persistent mechanism that makes the visible effect occur once within its stated scope. Idempotence is repeatability of an operation with unchanged outcome. Replacing a row under a stable key can be idempotent for the same version, whereas adding to a total twice is not.'],
    ['Kafka can commit output and offsets together', 'For Kafka-to-Kafka consume–transform–produce, a Kafka producer transaction can include output records and the consumer group’s source offsets. A downstream reader using read_committed sees committed transaction output and non-transactional messages. After an abort a processor re-fetches the committed input position before reprocessing. Producer retry idempotence handles transport retries of producer requests, while repeated business events with different offsets need an application key.'],
    ['External sinks need their own durability contract', 'A Kafka transaction does not atomically commit an external database write. Use a transaction in the target that couples the result with the processed identity, or use a repeatable replacement protected against stale versions. Spark’s foreachBatch provides at-least-once writes by default. A batch ID can support an exactly-once effect only when scoped to a stable query/checkpoint and recorded atomically with its effects. The Spark Kafka sink itself is documented as at-least-once.'],
  ],
  examples: [['Trace one Kafka input position', `For one input at offset 12, a successful Kafka-only processing transaction writes its derived output and next offset 13 together. Set the worker consumer properties \`enable.auto.commit=false\` and \`isolation.level=read_committed\`, and set \`transactional.id\` on the producer. The Java client operations have this shape:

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
