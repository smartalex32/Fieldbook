import { lesson } from './lesson.js';

export const workloads = lesson({
  id: 'de-workloads',
  title: 'From operational records to analytical products',
  summary: 'Trace who creates, stores, transforms and reads a sensor observation.',
  outcome: 'Assign capture, processing and serving responsibilities to a pipeline for two workloads.',
  figureAfter: 'Follow the record through its lifecycle',
  conceptFigures: {
    'Updates and scans ask different things of storage': 'edit-and-scan',
    'Separate promises at the interfaces': 'two-promises',
  },
  intuition: 'Think of a shop. The till has to serve each customer in seconds. The yearly accounts go through every receipt at once, and nobody does that at the till. Data systems have the same split: a technician changes one station’s calibration label while a scientist wants to scan every reading from last year.',
  concepts: [
    ['Updates and scans ask different things of storage', 'Online transaction processing (OLTP) is the everyday work of an app: insert one reading, or update one station. Many people do this at the same time. Each request is short, and the stored data must stay consistent.\n\nOnline analytical processing (OLAP) asks questions about many rows at once, such as the mean temperature per station over a year. It usually reads a few columns, called attributes, from a very large number of records.\n\nBefore you choose a store, measure the mix of requests, how long it takes to find one record by its key, and how many bytes a large query has to read.'],
    ['Follow the record through its lifecycle', 'A data pipeline takes data from where it is produced to where someone can use it. A station makes a reading. Ingestion, which means collecting data into the pipeline, brings in a copy. Keep the original in a raw store so you can rebuild the output if a release goes wrong.\n\nA transformation can check the reading, convert its units or calculate a new value. Save the checked result and make it available to readers.\n\nSometimes a prepared result goes back into an app that people use for everyday work. This is called reverse extract–transform–load, or reverse ETL.'],
    ['Separate promises at the interfaces', 'The station app can confirm a calibration edit within moments, even when the analytical summary is refreshed only once an hour. Make two separate promises. Latency measures how long a request takes. Freshness measures how current the published data is.\n\nRecord who owns the source, when an incoming reading counts as durable (safely stored, so that a restart cannot lose it), and which version of the output readers can see.\n\nThese duties often belong to different people. An operator may own the source, an analytics engineer the transformation, and a scientist the use of the result.'],
  ],
  examples: [['Two users, two budgets', 'The monitoring service accepts 20 readings/s. A year of steady operation at 365 days would generate about 631 million readings. A location edit still touches one station row. Choose a station table with an index for edits. An index leads straight to one row, much like the index of a book. Make a regular analytical copy for scans. How old that copy may be is a separate promise from how quickly the station service answers.']],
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
  figureAfter: 'A shape for each source',
  conceptFigures: {
    'Describe meaning alongside shape': ['meaning-of-empty', 'flattened-notes'],
    'Keep large objects independently addressable': 'photo-index',
  },
  intuition: 'A form, a letter and a photograph can all describe the same visit. The form has fixed boxes, the letter may mention extra things, and the photograph needs a note on the back before anyone can find it. A station inspection leaves the same three: a catalogue edit, a reading with optional diagnostics, and a photo.',
  concepts: [
    ['A shape for each source', 'Structured data follows a fixed record model, such as a station table with an identifier and typed columns. Semi-structured data can carry named or nested fields, and not every record has all of them. JavaScript Object Notation (JSON) is a common example.\n\nA photo is unstructured with respect to these table fields. Its bytes follow an image format, but no byte is called “station”. You can still store structured facts about it in a separate table row. Data that describes other data like this is called metadata.\n\nThe three terms describe how easily a particular user can get at the information they need.'],
    ['Describe meaning alongside shape', 'A schema says what fields exist and what kind of value each takes. A data contract adds the promises readers depend on: what identifies a record, the units, the accepted values, the timing, and how readers hear about changes. A number can pass its type check and still be unusable because the unit is missing.\n\nDefine what a missing field, an explicit null and the number zero mean. They are three different statements.\n\nNested parts need a decision too. If one reading carries two diagnostic notes, writing one row per note repeats its temperature. Keep one row per reading and put the notes in a child table, whose rows point back to their reading.'],
    ['Keep large objects independently addressable', 'Store the inspection image under an identifier that never changes. Link that identifier to the station, capture time, file type and size. Add an integrity digest, a short fingerprint calculated from the bytes that reveals any later change.\n\nUsers can then find images by station without opening a single one. If exposure or calibration details matter to an analysis, record and check them where the user can read them.'],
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

In this message the letter \`C\` stands for degrees Celsius. The \`assert\` lines stop the program if a check fails. A program in real use should report which check failed and keep the rejected raw input.`]],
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
  labOptions: { stages: ['received', 'validated'] },
  labPrompt: 'Change the pipeline step from Received to Validated. Trace A/2, its exact replay, the blank B/2 and the last delivery, whose sequence was sent as text.',
  labModelNote: 'A real job also needs raw input that is stored safely, a saved position (a checkpoint) and a rule for replays. Clocks and network retries are left out here.',
  figureAfter: 'Decide where transformations run',
  conceptFigures: {
    'A bounded collection can be published as a batch': ['complete-batch', 'tied-timestamps'],
    'A stream has no natural final record': 'stream-position',
    'Account for every delivery': 'deliveries-and-readings',
    'Stamp the ingest boundary': 'ingest-stamp',
  },
  intuition: 'Post can come once a day in a full bag, or a courier can ring whenever there is a letter. Either way you want to know that nothing is lost and that a letter delivered twice is only answered once. Here an upland gateway uploads a file each hour. A valley gateway sends readings continuously and repeats some after reconnecting.',
  concepts: [
    ['A bounded collection can be published as a batch', 'A batch is a finite set that is processed together, such as the closed files of one hour or a dated export from an application programming interface (API). A full snapshot captures the whole source as it was at one moment. An incremental extraction takes only what changed since a recorded point.\n\nThat point must be exact. A time alone may not be enough, because two edits can carry the same one. Add a unique number to it, or use a position in the source’s own log.\n\nYou also need to know that the batch is complete. An API often returns results page by page, so save the token that leads to the next page and respect its limits on retries. With files, check a list of what should arrive, or have the sender write a final “complete” marker. Otherwise an interrupted transfer can look like a small or empty batch.'],
    ['A stream has no natural final record', 'Streaming handles readings as they become available. A broker is a service that receives messages and keeps them until readers have collected them, so arrivals survive an interruption further on. Many streaming tools work in micro-batches: they process small groups of arrivals one after another, although the source never ends.\n\nChoose how often to collect data from the longest delay users accept, the space available for waiting data and the time needed to recover from a failure.\n\nA closed batch can be repeated from its manifest, the list of exactly which files belonged to it. A stream needs a saved position and enough stored history to go back to.'],
    ['Decide where transformations run', 'The order of three letters tells you where the work happens. With extract, transform, load (ETL), you convert a reading before saving it in the target store. With extract, load, transform (ELT), you save the incoming reading first and transform it inside the target.\n\nSome changes cannot wait. Private fields may have to be removed before the data leaves its site, even when an approved raw copy stays there. Loading raw data first makes it easier to process again later, if rules on location, storage time and access allow it.\n\nBefore you move on to the next input, record the time interval, the source file or position, and whether the run succeeded.'],
    ['Account for every delivery', 'An observation key identifies one measurement. This example uses the station and a sequence number, a positive whole number that the station counts up. A/2 is the second observation at A.\n\nA replay is a delivery of an observation you have already seen. An exact replay adds no new fact.\n\nQuarantine means setting an invalid record aside. Keep the reason and a reference to the raw delivery so that an authorised person can review it. Log every delivery, even when its key is already known or cannot be formed.'],
    ['Stamp the ingest boundary', 'Keep the producer’s `event_time` with the observation. It says when the measurement was made. Set `ingested_at` when this pipeline first stores a delivery safely. Log the times of later processing separately.\n\nA replay can have the original event time, a new ingestion time and several processing attempts. Write down which system sets each timestamp, which clock it uses and how precise it is.'],
  ],
  examples: [
    ['Predict the lab reconciliation', 'Expect 6 received = 3 accepted + 1 exact replay + 2 quarantined. Attempts 1–3 become facts A/1, A/2 and B/1. Attempt 4 repeats A/2 exactly. Attempt 5 is B/2 with a missing temperature. Attempt 6 reaches the known station A with sequence `"2"` as text. It is quarantined before it can form an observation key.'],
    ['Keep one hour reproducible', 'Select on ingestion time in the interval `[2026-12-04T12:00:00Z, 2026-12-04T13:00:00Z)`. The Z marks Coordinated Universal Time (UTC), the common time reference. The square bracket includes the start and the round bracket excludes the end. This is a half-open interval. A delivery stamped at 13:00:00Z belongs to the next interval.\n\nRecord the list of input files with a checksum for each, a number calculated from the bytes that shows whether a file has changed. Save the target version after a successful publication. Re-running the interval uses the agreed source revision even if a newer upload has appeared.'],
  ],
  questions: [
    ['A database export uses only updated_at > last_timestamp. Two edits share the last timestamp. How could rows be lost?', 'If a page ends between equal timestamps, the strict greater-than filter excludes the other edit. A deterministic composite boundary with a unique tie-breaker and a suitable consistency guarantee can avoid that gap. A source log position is stronger when source timestamps cannot uniquely order changes.'],
    ['Incoming records contain station contact details that may not leave the site. Where should the removal happen?', 'Filter the contact fields before transferring across the site’s trust boundary. Preserve any allowed raw copy inside that boundary according to policy and release only the authorised shape.'],
  ],
  check: ['A project loads the raw JSON it is allowed to keep into its target store without changing it, then transforms it there. Which workflow is this?', ['ELT, because transformation follows loading', 'ETL, because extraction happens before loading', 'Streaming, because JSON records have timestamps'], 0, 'The destination first receives permitted raw inputs and performs its transformations after loading.'],
  sourceKeys: ['beam', 'debezium', 'timestamp', 'berkeley', 'ingestion'],
});

export const platformStorage = lesson({
  id: 'de-platform-storage',
  title: 'Marts, warehouses, lakes and lakehouses',
  summary: 'Distinguish storage roles and identify the boundary that makes a multi-file release consistent.',
  outcome: 'Choose a serving layout and identify how a reader binds to a coherent table version.',
  prerequisites: ['de-ingestion'],
  figureAfter: 'Readers need a publication boundary',
  conceptFigures: {
    'Separate logical use from physical location': 'lake-warehouse-mart',
    'Choose serving copies with explicit trade-offs': 'copy-ages',
  },
  lab: 'read-during-rewrite',
  labPrompt: 'The day of 4 December is being corrected. The reader first uses Every file while the first new part is there. Count the rows. Then choose Latest version, and move the slider to the end.',
  labModelNote: 'The day is written as two new part files here. The slider stands for four moments of one rewrite.',
  intuition: 'When a timetable changes, nobody swaps it one line at a time while passengers are reading. The new sheet is prepared first and then hung up in one go. A year of station files needs the same care. The operations team wants a dashboard that always shows one complete version, and everyone should know exactly which readings it counts.',
  concepts: [
    ['Separate logical use from physical location', 'A data warehouse is an analytical system for managed tables that many people query. A data mart serves one subject or audience, for example daily coverage for the operations team. A mart can be a view, which is a saved query, or a stored copy of selected data. It can live inside the warehouse.\n\nA data lake keeps files of many formats, often in object storage, a service that stores each file under a key. Someone still has to be responsible for access, table definitions and how long data is kept.\n\nThese names describe roles and need not be separate machines. A warehouse can read files in a lake. Draw what actually reads from what before you name the architecture.'],
    ['Readers need a publication boundary', 'If two jobs write different files at the same time, readers need to know which files belong together. A folder of files alone does not tell them.\n\nA lakehouse keeps files in lake storage and adds rules for publishing and reading them as tables. A table format such as Apache Iceberg keeps metadata that lists the files of each version. A snapshot is one such version. A reader asks for a version and does not have to search the folder.\n\nPublishing changes one reference, from the old version to the new one. The change is atomic: it happens completely or not at all, so no reader sees a half-finished table.'],
    ['Choose serving copies with explicit trade-offs', 'Keep the raw data you are allowed to keep, so it can be processed again. Publish checked readings, called curated facts, in a managed table. Add a mart for operations only when its queries or access rules justify a new view or copy.\n\nA copy can make one kind of query faster and keep it apart from others. It also adds another freshness promise and another place where old data must be deleted. Before several tools share the same storage, check that each one can read the table’s metadata and the features it uses.'],
  ],
  examples: [['Replace one partition as a release', 'Snapshot 41 is version 41 of the table. It points to two dates, 3 and 4 December, each with one data file. A correction rewrites the second file. The next commit publishes snapshot 42, referencing the unchanged first file and the corrected second file. A reader pinned to snapshot 41 still uses its original file set while those files are retained. Record which snapshot backed the report before expiring history.']],
  questions: [
    ['Two workers wrote new data files and one is still writing. What could a program see if it simply reads every file in the folder?', 'It could mix file sets representing different points in the rewrite, or include both old and replacement rows. A table commit or a verified immutable manifest tells readers which completed files to use.'],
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
  figureAfter: 'Stars and snowflakes change the join path',
  conceptFigures: {
    'Declare the measurement before the table': 'grain',
    'Write out a join before counting it': 'join-fan-out',
    'Counts and temperatures aggregate differently': 'two-means',
  },
  lab: 'station-history',
  labPrompt: 'Station A moves at noon. Match on Station and find the rows with the wrong site. Then match on Station and time. Last, choose Overwrite the row and see which reading loses its true site.',
  labModelNote: 'Three readings and two stations, with invented times. One row is right if it shows the site where the station stood when it measured.',
  intuition: 'If your address book lists a friend twice, an invitation to “everyone” sends that friend two letters. The guest list looks longer than it is. The same happens to an analyst who reports five observations when only three readings were accepted. The extra rows appeared when station details were joined to the readings.',
  concepts: [
    ['Declare the measurement before the table', 'A fact table stores observations or measured values. Its grain tells you what one row stands for. With one row per accepted reading, two readings from one station take up two rows. That is the finest grain in this course: one accepted reading per station and sequence number.\n\nA daily summary table has a different grain, one row per station and date. Keep each table’s keys and measures at its own grain, and never mix the two in one table.\n\nDesign in four steps. Choose the process you are measuring, declare the grain, then choose the dimensions (what describes a row) and the facts (what is measured).'],
    ['Write out a join before counting it', `A join combines two tables. It checks each reading against a lookup table, here the station list, and puts out one row per match. **Cardinality** here means how many rows match on each side. Readings are (A, 1, 292 K), (A, 2, 294 K) and (B, 1, 296 K), where each pair of station and sequence identifies a reading. The lookup contains (A, North), (A, West) and (B, South).

| Output station | Sequence | Temperature | Site |
| --- | --- | --- | --- |
| A | 1 | 292 K | North |
| A | 1 | 292 K | West |
| A | 2 | 294 K | North |
| A | 2 | 294 K | West |
| B | 1 | 296 K | South |

Joining by station alone gives 2 + 2 + 1 = 5 rows and 3 distinct observation keys. To keep one row per reading, choose the one lookup version that was valid for it. If A moved from North to West at noon and reading A/1 occurred at 11:55, its lookup must pick North. A/2 at 12:05 must pick West. The effective-time ranges must meet without overlap.

If tracing the matches or a GROUP BY is new, work through [Relational operations, joins and aggregates](#course/database-engineering/db-sql-joins-aggregates) before continuing.`],
    ['Stars and snowflakes change the join path', 'A dimension supplies descriptions such as the station’s location, its region or the type of instrument. In a star schema, every dimension connects directly to the fact table, and details such as site and region are repeated in each station row.\n\nA snowflake splits a dimension into linked tables, for example station → site → region. Each region is then stored once, at the cost of more joins and more keys to manage. Storing each fact in one place like this is called normalising.\n\nA station can move. To keep the location that applied when a reading was made, store one dimension row per version of the station and give each version its own generated key, called a surrogate key.'],
    ['Counts and temperatures aggregate differently', 'Counts add up across groups that do not overlap. Means do not. To combine group means into the mean of all readings, weight each one by its number of readings.\n\nA station that reports more often then contributes more. If the user wants every station to count equally, that is a different measure and needs its own name. Check the row count and the number of distinct observation keys before and after every join that should keep the grain.'],
  ],
  examples: [['Three readings and two station groups', 'Station A reports 292 K and 294 K. Station B reports 296 K once. The per-reading mean is (292 + 294 + 296) / 3 = 294 K. Averaging station means gives (293 + 296) / 2 = 294.5 K. If A matches two station records, a join on station alone returns five rows. The mean of those rows becomes (292 + 294 + 292 + 294 + 296) / 5 = 293.6 K.']],
  questions: [
    ['Three observations at station A each match two dimension versions during a join. How many rows result?', 'Each observation appears twice, so the join produces six rows.'],
    ['A dimension join duplicates each station reading when two versions match. What rule for the join keeps one row per reading?', 'Match each observation to exactly one version valid at its event time, and test for overlapping validity intervals. An unambiguous stored version key can preserve the same relationship.'],
    ['A daily table keeps only a station mean. Can it reconstruct a network-wide per-reading mean?', 'Only with additional information about accepted observation counts or equivalent sufficient statistics. Store the count and sum for each disjoint bucket so later aggregations can reconstruct the denominator.'],
  ],
  check: ['A daily mart stores one row per station and date in Coordinated Universal Time (UTC). Which key matches the declared mart grain?', ['Station identifier and observation sequence', 'Site identifier and region name', 'Station identifier and UTC date'], 2, 'The pair distinguishes stations on the same day and distinct days for the same station.'],
  sourceKeys: ['kimballGrain', 'kimballSnowflake', 'kimball', 'berkeley'],
});
