import { lesson } from './lesson.js';

export const transforms = lesson({
  id: 'de-transforms',
  title: 'Validate, transform and join sensor readings',
  summary: 'Normalise units and enforce the observation grain through the staging and serving steps.',
  outcome: 'Reconcile accepted, replayed and rejected deliveries and prevent a join from inflating a metric.',
  prerequisites: ['de-dimensional', 'de-ingestion'],
  lab: 'sensor-pipeline',
  labOptions: { initialStage: 'joined' },
  labPrompt: 'Turn on Station A listed twice. Follow the lines and compare the number of accepted readings with the number of joined rows. Then change the pipeline step to Release.',
  labModelNote: 'The lab accepts sequences from 1 to 9,007,199,254,740,991, the largest whole number JavaScript can count to safely. It treats the first valid payload as the observation and quarantines a conflicting reuse of its key. The capstone supplies a separate revision contract for legitimate corrections.',
  figureAfter: 'Count facts across staging and lookup',
  conceptFigures: {
    'Stage before deriving the product': 'staged-reading',
    'Keep the identity and reconcile the dispositions': 'same-key-cases',
    'Check the cardinality and publish the result': 'match-counts',
  },
  intuition: 'In a kitchen, ingredients are washed, weighed and put in order before cooking starts. Staging does this for data. Station A resends an observation after a reconnect. Another delivery carries its sequence number as text. Station B supplies a blank temperature. All of that has to be sorted out first.',
  concepts: [
    ['Stage before deriving the product', 'Staging prepares incoming records before they are used. It puts them in agreed types and units and gives each observation a consistent key. Convert degrees Celsius to kelvins by adding 273.15. Keep the original value and unit so the step can be traced. Quarantine rows that lack a valid measurement.\n\nTwo different ideas share a name here. Unit normalisation converts values to a common unit. Relational normalisation splits tables so that each fact is stored once.\n\nConversion is also different from calibration, which corrects an instrument’s error. Record which calibration version applies.'],
    ['Keep the identity and reconcile the dispositions', 'Use station and sequence as the key if the device guarantees that they stay unique after reconnects and resets. If a reset can start the count again, add a number that identifies each restart.\n\nCheck the sequence before you form a key. The lab accepts whole numbers from 1 upwards. Missing, null and text sequences are quarantined, so the text “2” cannot match the number 2.\n\nAn exact repeated payload (the content of a delivery) with a valid key is a replay. Different payloads under the same key are a conflict. They need an agreed way to send corrections, or quarantine and investigation.\n\nEvery delivery ends with exactly one disposition, or outcome. To reconcile means to check the sum: received = accepted + replayed + quarantined.'],
    ['Count facts across staging and lookup', `The staging input contains A/1 at 292 K, A/2 at 294 K, a replay of A/2 and B/1 at 296 K. Staging keeps A/1, A/2 and B/1. With station A listed twice in the lookup, the join puts out A/1–North, A/1–West, A/2–North, A/2–West and B/1–South.

The replay was already removed, so it did not cause the extra rows. They come from the lookup. Make sure each reading finds one valid lookup row before you group the joined results.

The example query is written in Structured Query Language (SQL), the usual language for asking questions of tables. It uses a common table expression (CTE), a named intermediate result. You may also meet window functions. They can number the versions of each reading and still keep every row, so you can then filter for the newest. [Review CTEs and windows](#course/database-engineering/db-modern-sql-ctes-windows).`],
    ['Check the cardinality and publish the result', 'A left join keeps every fact, even when the dimension has no matching row, so you can see which lookups are missing. If two dimension rows match, one fact becomes two output rows. Before publishing, test that each station appears once in the dimension and that every required match exists.\n\nTools can run these tests for you. In dbt (data build tool), each transformation is a SQL query called a model. A model names the models it depends on, and you attach uniqueness and relationship tests to them.\n\nAfter a correction, recalculate the affected totals from the accepted facts, or replace the affected interval using inputs with recorded versions.'],
  ],
  examples: [['Run the aggregation in SQL', `This fixture is already reconciled to three accepted observations. The query returns station A with count 2 and mean 293 K and B with count 1 and mean 296 K.

For the optional local exercises, start in an empty folder with Python 3.13 on macOS or Linux. On Windows you can follow the same commands in Windows Subsystem for Linux (WSL), with Python installed inside it. A later exercise also needs a Java Development Kit (JDK), installed in the same place. Create and activate a virtual environment. Run \`source .venv/bin/activate\` again when reopening this folder in a new shell.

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
  figureAfter: 'Skip files, then read selected columns',
  conceptFigures: {
    'File, event and memory representations solve different problems': 'three-formats',
    'Measure bytes, requests and reader cost': ['short-codes', 'tiny-files'],
  },
  lab: 'blocks-read',
  labPrompt: 'Start with Row after row and note how much is read. Then choose Column after column. Two more controls appear, because this layout can skip more. Raise the lowest temperature wanted from 285 K to 297 K and watch which blocks are no longer read.',
  labModelNote: 'The sizes and ranges are invented. The lab assumes that the reader receives the filter and can use the stored ranges.',
  intuition: 'Imagine a phone book. To find one person you want each name beside its number. To count how many numbers start with 7, a sheet with only the numbers would be much quicker. A weekly report needs time and temperature, but the sensor archive also stores bulky device diagnostics.',
  concepts: [
    ['File, event and memory representations solve different problems', 'Think of a table stored as one bundle per column. If a report needs only time and temperature, it can read those bundles and skip diagnostics. The format you choose depends on whether you are reading selected columns, receiving whole records, or sharing arrays in memory.\n\nApache Parquet is a file format that stores data by column, designed for analytical reads. Apache Avro stores whole records one after another. It keeps the writer’s schema, which a reader uses to interpret the bytes.\n\nApache Arrow describes columns in memory. It stores the values in blocks called buffers and marks which values are missing. It also defines a format for passing these columns between programs, called inter-process communication (IPC). Some programs can share the same buffers without copying them. Converting types, decoding, or moving to another device can still need a copy.'],
    ['Skip files, then read selected columns', 'The cheapest data to read is the data you skip. There are three chances to skip.\n\nFirst, a storage partition groups rows by a value such as the observation date, often in separate folders. A reader that knows the date can ignore the other folders. This is partition pruning.\n\nSecond, a Parquet file is cut into row groups, which are blocks of rows. Within a row group each column has its own column chunk, made of smaller units called pages. Reading only the needed columns is called projection.\n\nThird, a row group can store the smallest and largest value of a column. If a filter cannot match anything in that range, the reader can skip the whole group. This only works when the reader receives the filter and the stored range can be used.'],
    ['Measure bytes, requests and reader cost', 'An encoding stores values in fewer bytes. A dictionary, for example, stores each station name once and then uses short codes. Compression then shrinks the resulting bytes further, using a method called a codec. The reader must support the codec and needs time to unpack the data.\n\nPartitioning too finely has a cost as well. A column with very many different values, such as the minute, has high cardinality. Using it as a partition key can create thousands of tiny files that take long to list and open.\n\nTest with typical queries. Compare the number of files, the columns read, the usable ranges and the reading time. A good compression ratio alone does not make queries fast.'],
  ],
  examples: [
    ['Predict partition, column and row-group pruning', `Assume folders partitioned by the observation date in Coordinated Universal Time (UTC), with one Parquet file per day. A query selects \`station, temperature_k\` and filters on 4 December 2026 and \`temperature_k >= 297\`. The 4 December file has two row groups with usable temperature min/max statistics.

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
  outcome: 'Build a compatibility table for one added field and identify a change of meaning that breaks readers.',
  prerequisites: ['de-columnar', 'de-transforms'],
  lab: 'schema-readers',
  labPrompt: 'The V2 reader opens a V1 record. Turn off its default and see what happens. Then set the writer to V2 and the reader to V1 and compare.',
  labModelNote: 'The lab follows Avro’s rules for one added field. It leaves out the encoded bytes and the schema registry, a service that stores the versions of a schema.',
  figureAfter: 'Avro resolves a missing writer field from the reader',
  conceptFigures: {
    'Readers and writers have separate versions': 'two-directions',
    'A readable change can still violate the contract': 'unit-drop',
  },
  intuition: 'When an office prints a new form with an extra box, old forms are still in the drawer and some staff still expect the old layout. Both have to be handled for a while. Here a new gateway starts to write a calibration status. Existing readings are still valuable, and the programs that read them are updated at different times.',
  concepts: [
    ['Readers and writers have separate versions', 'Schema evolution means changing a record’s fields while stored records or some programs still use the old version. Here, backward compatibility asks whether a new reader can read old data. Forward compatibility asks whether an old reader can read new data.\n\nState both versions and the direction, and test with typical records. When programs are updated one after another, old and new versions run side by side for a while. Agree how long both must work, for all supported readers.'],
    ['Avro resolves a missing writer field from the reader', 'Avro compares two schemas: the writer’s, used when the record was stored, and the reader’s. For this record it matches fields by name. An older reader ignores a field that only the writer has.\n\nIf an old writer omitted a field, a new reader fills it with the default value from its own schema. Without such a default the read fails. The default helps only when reading. A writer must still supply every field in its own schema.\n\nOther systems match fields differently. Iceberg gives each field a permanent number. DuckDB can combine several Parquet files by column name if you ask it to.'],
    ['A readable change can still violate the contract', 'A temperature column can switch from kelvins to degrees Celsius and still contain numbers. No type check fails, but a rule such as “above 290” no longer means the same thing. This is a semantic change, a change of meaning.\n\nPublish a new field with its unit or a new version of the measure. Offer old and new side by side for a time and compare the converted results.\n\nTest readers on stored data as well as new data. A model contract that enforces names and types is one layer of evidence and cannot see a change of meaning.'],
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
  summary: 'Start from a complete copy and follow the changes in a defined order.',
  outcome: 'Reconcile a snapshot and incremental changes, including deletes and restart positions.',
  prerequisites: ['de-schema', 'de-ingestion'],
  figureAfter: 'Pair the initial snapshot with a log position',
  conceptFigures: {
    'Read each partition as an ordered log': 'partition-order',
    'Interpret updates, deletes and replay at the sink': 'late-old-update',
  },
  lab: 'change-log',
  labPrompt: 'Move the slider to receive the changes one at a time and watch the copy. The fourth one is an old change that arrives again, and a new switch appears. Turn off Check the position first and see what happens to station A.',
  labModelNote: 'Positions are examples and have gaps, as real ones do. The lab applies one change at a time and has no broker.',
  intuition: 'To take over someone’s stock list, you copy it once and then follow their book of deliveries and sales. You must know which entry was the last one before your copy. Here a station moves while its catalogue is being copied into the analytical system. You need both its original entry and the edit that followed.',
  concepts: [
    ['Pair the initial snapshot with a log position', 'Change data capture (CDC) publishes the inserts, updates and deletes of a changing source. The source’s log rarely goes back to the beginning, so you start with a consistent snapshot, a copy of the whole table as it was at one moment.\n\nRecord the log position that belongs to the snapshot. Then apply every change after it. A position that is too late loses changes, and one that is too early repeats some.\n\nThe Debezium connector for PostgreSQL works this way. It takes a snapshot and then follows the write-ahead log (WAL), where the database records each change before it updates its own files. If the connector falls behind, the database must keep enough of the log for it to catch up.'],
    ['Read each partition as an ordered log', 'In Apache Kafka, a widely used broker, messages belong to a named topic. A topic is divided into partitions. Each partition is an ordered list, and an offset is a message’s place in that list. These partitions divide messages and are not the storage folders from the Parquet lesson.\n\nTo keep the changes of one station in order, always send that station’s key to the same partition. Offsets in different partitions cannot be compared.\n\nA consumer is a program that reads messages. A consumer group shares the partitions among its members and saves its progress as the next offset to read. Kafka keeps messages for a limited time, and that limits how far a consumer can go back.'],
    ['Interpret updates, deletes and replay at the sink', 'The sink is the place where changes are written. An after-image is the complete record as it looks after a change. Find the target row by its key and replace it only if the incoming version is newer. An instruction such as “add 1” is more dangerous, because applying it twice gives a wrong result.\n\nWhen the source deletes a row, remove it from the target too. Keep a note of the key and position, so an older update that arrives again cannot bring the row back.\n\nA connector may send a delete event and then a tombstone, a message with a key and an empty value. Kafka uses the tombstone when it compacts a log, which means keeping only the latest message for each key. Treat the two messages as different things.'],
  ],
  examples: [['Follow a station through a cutover', 'The snapshot at the example log position 100 contains station A at site North. The ongoing log reports a move to West at position 105 and a deletion at 121. Apply changes after the snapshot boundary in source order. The final current-state table lacks A, while an approved history can record when it moved and was deleted. Positions illustrate ordering and need not be consecutive. Kafka is a read-along case here and in the delivery lesson. The browser labs run without a broker.']],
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
  labPrompt: 'Go through the arrivals one by one with a 5 s delay and stop at the fifth. Then raise the delay to 15 s and see what happens to the reading from second 7.',
  labModelNote: 'The trace uses seconds from a common origin and a fixed arrival order. It omits ingestion and processing clocks, clock skew, time zones, idle partitions and triggers. Its whole-window closure uses the previous watermark. Spark’s state cleanup and output depend on the query.',
  figureAfter: 'Distinguish the three clocks',
  conceptFigures: {
    'Keep the offset with local times': 'repeated-hour',
    'Window membership follows the measurement clock': 'window-types',
    'A watermark is a progress estimate': 'watermark-steps',
  },
  intuition: 'A postcard sent on Monday may arrive after a letter sent on Wednesday. It still tells you about Monday. Sensor readings behave the same way: one taken at second 7 can arrive after another station’s reading from second 17 has been processed.',
  concepts: [
    ['Distinguish the three clocks', 'Event time $t_e$ is when the observation was made. Ingestion time $t_i$ is when a delivery is first received and stored by the pipeline. Processing time $t_p$ is the clock time when a step such as validation starts.\n\nIf the clocks agree, $t_i-t_e$ is the delay on the way and $t_p-t_i$ is the wait before validation. Clock skew is the difference between clocks at the same instant. A device clock ahead of the receiver can make the first difference negative, which is impossible in reality.\n\nKeep the time the source sent, flag differences that cannot be right, and watch how well the clocks agree before you trust these delays.'],
    ['Keep the offset with local times', 'Store each instant in Coordinated Universal Time (UTC), for example `2026-10-25T00:30:00Z`. UTC has no summer time, so its hours never repeat. An offset such as +02:00 says how far a local clock is ahead of UTC.\n\nWhen daylight saving time (DST) starts, some local times are skipped. When it ends, some occur twice. A local time without its offset is then unclear. Ask for the offset, or write down a rule for repeated and missing times.\n\nKeep the named time zone as well, such as Europe/Paris, if reports use local days. The Internet Assigned Numbers Authority (IANA) publishes these names and their changing rules. A local day can last 23 or 25 hours, so give each reporting day two explicit UTC bounds.'],
    ['Window membership follows the measurement clock', 'A window is a stretch of time whose readings are summarised together. A tumbling window has a fixed width, and each reading falls into exactly one. Sliding windows overlap, so a reading can count in several. A session window lasts until nothing arrives for a chosen time.\n\nWith ten-second tumbling windows from zero, second 10 belongs to [10, 20). The square bracket means the start is included, and the round one means the end is not. Readings can arrive in any order without changing the window they belong to.'],
    ['A watermark is a progress estimate', 'How long should you wait for late readings before you publish a window? A watermark is the system’s estimate that most readings up to a certain measuring time have now arrived. It is used to decide when to publish a result and when to discard the stored totals of an old window.\n\nIn the lab, $W=M-D$, where $M$ is the largest event timestamp seen in seconds and $D$ is a delay in seconds. Before the next arrival, a window is closed if its exclusive end is at or before $W$.\n\nA longer delay catches more late readings. It also keeps more windows open, needs more stored data (called state) and makes readers wait longer. Readings that come too late can go to a separate correction process, where each one is recorded. One reading with a time far in the future can push the watermark forward and close windows too early.'],
  ],
  examples: [
    ['Follow one late reading', 'A gateway measures at event second 7. The delivery reaches the receiver at second 19 and validation starts at processing second 20, so there are 12 s in transit and 1 s waiting. The reading belongs to [0, 10) because 0 ≤ 7 < 10. The preceding arrivals carried event seconds 2, 10, 8 and 17, so the maximum is 17. With delay 5 s the previous watermark is 17 − 5 = 12 s. The end of [0, 10) is at or before 12, so route the late reading to correction. With delay 15 s the previous watermark is 2 s, so the same reading updates the open window.'],
    ['Scope Spark’s promise to the relevant operation', 'Apache Spark is an engine that spreads data processing over several tasks or machines. Its Structured Streaming part handles data that keeps arriving, usually in small batches.\n\nIn Spark 4.0.1 Structured Streaming, a qualifying event-time aggregation with a watermark delay admits data whose event-time delay is strictly less than the configured threshold relative to the latest event time processed. Beyond that delay, it may or may not aggregate the record.\n\nUse the watermark on the same event-time column before the aggregation, and select an output mode supported for the desired operation. Append puts out a window once it is final, while Update can revise values that were already reported. Stored state, micro-batch boundaries, idleness and the rules for several inputs affect what you actually observe.\n\nWatermark-bounded deduplication can limit the number of stored identities. Once identity state is evicted, that state cannot provide a permanent uniqueness guarantee.'],
    ['Compare the lab trace with a Spark run', `For an optional run, use the Python 3.13 virtual environment from the transformation lesson. Spark needs Java. Install a Java Development Kit (JDK), here an OpenJDK 21 build, for your operating system and architecture. This example was checked on OpenJDK 21.0.13.1. Set \`JAVA_HOME\` to the installed JDK directory, add \`$JAVA_HOME/bin\` to \`PATH\` and check \`java -version\` reports 21. The download and first start can take several minutes.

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
  labPrompt: 'Each strategy opens at the moment of the crash. Look at the row and the saved position, then move on to see what the restarted worker does with them. Try all four strategies this way.',
  labModelNote: 'Only committed rows are visible in the Kafka transaction scenario. The model has one input, one crash and one restart. It leaves out several workers running at once, and fencing, which shuts out an old worker that comes back.',
  figureAfter: 'Kafka can commit output and offsets together',
  conceptFigures: {
    'Acknowledge a durable effect': 'two-saves',
    'External sinks need their own durability contract': 'outside-boundary',
  },
  intuition: 'You are ticking names off a list while phoning people, and you are interrupted between the call and the tick. Did you call the last person or not? A worker has the same doubt. It inserts a reading just before losing power, and the broker still says to start from the same place.',
  concepts: [
    ['Acknowledge a durable effect', 'Delivery rules describe what can go wrong when a worker stops mid-job. Ask two questions about the reading after recovery. Can it disappear? Can it arrive a second time?\n\nWith at-least-once delivery, a reading can be processed again after a failure. With at-most-once delivery, progress is saved before the result is written, so a reading can be lost.\n\nAn exactly-once effect lets the system retry, but makes the visible result happen only once within a stated area. One way to get there is idempotence: repeating an operation changes nothing further. Replacing a row under the same key with the same version is idempotent. Adding to a total twice is not.'],
    ['Kafka can commit output and offsets together', 'Some jobs read from Kafka, transform the data and write back to Kafka. A Kafka producer, the program that sends messages, can put the output and the reader’s next offsets into one transaction. Either both become visible or neither does.\n\nReaders with the setting `read_committed` see committed transactions and messages sent without a transaction. If a transaction is aborted, the worker goes back to the last committed position and tries again.\n\nKafka can also recognise when the producer resends the same request after a network problem. It cannot recognise the same measurement sent twice as two messages. For that you need the observation key.'],
    ['External sinks need their own durability contract', 'A Kafka transaction does not include a write to another database. There you have two choices. Use a transaction in the target that stores the result together with the identity of what was processed. Or replace a row by its key in a way that is safe to repeat and refuses older versions.\n\nSpark, the processing engine from the previous lesson, has a `foreachBatch` function. It hands each small batch to your own code, and by default it may do so more than once. A batch number can help you detect a repeat, if it belongs to one lasting query and is stored in the same transaction as the results. Spark’s own Kafka output is documented as at-least-once.'],
  ],
  examples: [['Trace one Kafka input position', `This Kafka 4.1 walkthrough is an optional read-along. Use the browser lab to compare committed visibility with a crash and replay. For one input at offset 12, a successful Kafka-only processing transaction writes its derived output and next offset 13 together. Set the worker consumer properties \`enable.auto.commit=false\` and \`isolation.level=read_committed\`, and set \`transactional.id\` on the producer. Read these Java client operations in execution order.

\`\`\`text
initTransactions()  # once per configured producer
beginTransaction()
send(output topic record)
sendOffsetsToTransaction({input partition: next offset}, group metadata)
commitTransaction()
\`\`\`

Pass \`consumer.groupMetadata()\` and the next offsets, including leader epochs when available. A leader epoch is a counter that goes up whenever another broker takes over a partition. It helps a reader notice that its position is out of date. Input offsets advance durably through the producer transaction alone. Do not call \`consumer.commitSync()\` or \`consumer.commitAsync()\`, the two calls with which a consumer saves its position by itself. Downstream consumers also use \`read_committed\` to hide aborted output.

For an abortable failure, complete \`abortTransaction()\` and discard the failed batch and any uncommitted processing state. Polling already advanced the local input positions, so before resuming, fetch the group's committed offsets with \`consumer.committed(...)\` and \`seek(...)\` for partitions still assigned, or recreate the consumer and rejoin to resume from committed positions. Establish a starting policy for partitions with no saved offset. After an ownership change, use the new assignment.

If \`commitTransaction()\` times out, the broker may still finish committing. Retry the same \`commitTransaction()\` on that producer, or close the producer if you stop retrying. Do not switch to \`abortTransaction()\` or start a new batch on that producer after the timeout. On restart, initialise the replacement producer with the same transactional ID and resume from the group's committed offsets. Fencing means that Kafka shuts out an old producer once a new one uses the same transactional ID. After fencing or a fatal error, close the failed producer. The sequence illustrates the Kafka boundary and excludes external side effects.`]],
  questions: [
    ['After output is durable but before offset 13 is saved, an append job crashes. How many rows can become visible after recovery?', 'Two rows for one input. The saved next offset is still 12, so recovery processes the input again. A unique identity and replacing or deduplicating effect avoids that duplicate.'],
    ['An alert email is sent by a processor inside the Kafka transaction function, then Kafka aborts. Has the email rolled back?', 'The email is external to the Kafka transaction. Use a durable dispatch record and receiver-side idempotency where available, and state any remaining delivery ambiguity.'],
  ],
  check: ['The chosen sink replaces an observation by key and version on retry. Which evidence best supports the advertised idempotent effect?', ['The broker reports an increasing offset', 'The producer ran with a short timeout', 'A crash-and-retry test leaves one correct visible record'], 2, 'A repeatable durable sink effect is demonstrated by the state readers actually see after replay.'],
  sourceKeys: ['kafka', 'kafkaProducer', 'kafkaConsumer', 'sparkStream'],
});
