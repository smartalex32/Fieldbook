import { code, lesson, reference as ref } from './lesson.js';
import { patchObservation, qualityQuery, rowPolicy } from './sql.js';

export const engines = [
  lesson({
    id: 'db-sqlite-wal-embedded-patterns',
    title: 'SQLite at the monitoring station',
    summary: 'Save readings in a local queue so the station can send them after its network connection returns.',
    outcome: 'Explain snapshot readers, the single writer and busy handling in the station queue.',
    minutes: 16,
    prerequisites: ['db-wal-crash-recovery', 'db-mvcc-locking-ssi'],
    intuition: 'A corner shop has one notebook for orders. Several people can look at the page, but only one can hold the pen. That works very well as long as nobody keeps the pen during a long phone call.\n\nThe station samples while its network connection drops. Its ingest process and uploader share a local queue.',
    conceptFigures: {
      'Write-ahead logging on a local file': 'readers-and-writer',
      'Take the write slot early': 'short-write',
      'Enforce types and relationships explicitly': 'strict-types',
    },
    concepts: [
      ['Write-ahead logging on a local file', 'SQLite is a library that runs inside your program. There is no separate server, and all the data is in one file. In write-ahead logging (WAL) mode, a reader sees a snapshot and can coexist with a writer. Writers still take turns.\n\nA long read can hold an old WAL view and delay checkpoint progress. Enable WAL on a local filesystem where connections can share the coordination state.'],
      ['Take the write slot early', 'BEGIN IMMEDIATE takes the only writing place at the start of a transaction. If somebody else has it, a busy timeout says how long to wait before giving up.\n\nA transaction that began as a reader can also ask to write later. If somebody has written in the meantime, its view is out of date and SQLite refuses. Roll back and start again.\n\nKeep transactions short and send network requests after committing local changes.'],
      ['Enforce types and relationships explicitly', 'In an ordinary SQLite table a column type is only a preference, called type affinity. Text can end up in a number column. A STRICT table converts a value if nothing is lost and refuses it otherwise. Use INTEGER or REAL for numeric data and explicitly define units.\n\nForeign key enforcement should be enabled per connection.\n\nUse a stable event key for retries and require the receiver to recognise duplicates.'],
    ],
    example: ['Queue an observation exactly once per event key', 'Run in a disposable file-backed database with SQLite 3.37 or later for STRICT. The initial mode should report wal. Repeating the insert for A at second 60 leaves one queue row.' + code('sql', `
PRAGMA journal_mode = WAL;
PRAGMA busy_timeout = 2000;
PRAGMA foreign_keys = ON;
CREATE TABLE outbound (
  station_id TEXT NOT NULL, observed_s INTEGER NOT NULL,
  temperature_c REAL, PRIMARY KEY (station_id, observed_s)
) STRICT;
BEGIN IMMEDIATE;
INSERT INTO outbound VALUES ('A', 60, 10.0)
ON CONFLICT (station_id, observed_s) DO NOTHING;
COMMIT;`)],
    practice: ['The queue upload call sometimes takes 5 s. Where should it run relative to the local write transaction?', 'Commit the insert before sending. Use the stable key for repeat deliveries, then acknowledge the local queue row in a short follow-up write. The network wait otherwise keeps the single write slot occupied.'],
    check: ['How many simultaneous write transactions can modify one SQLite database file in this setup?', ['One', 'One per table', 'One per connection'], 0, 'WAL allows a writer alongside snapshot readers, while writes remain serialised per database.'],
    sources: [ref('DB-07', 'Isolation', 'isolation.html'), ref('DB-07', 'Write-Ahead Logging', 'wal.html'), ref('DB-07', 'STRICT Tables', 'stricttables.html')],
  }),
  lesson({
    id: 'db-mongodb-document-modeling',
    title: 'Model bounded documents in MongoDB',
    summary: 'Decide which facts the application reads and changes together, and how large a document can grow.',
    outcome: 'Decide which report data to embed and which to reference.',
    minutes: 16,
    prerequisites: ['db-jsonb-hybrid-modeling', 'db-acid-isolation-anomalies'],
    intuition: 'A letter and its enclosures go into one envelope, because they are read together. The address book stays on the shelf, because many letters use it. Nobody puts the whole archive into the envelope.\n\nA calibration report has up to eight diagnostics. The same station also has years of readings.',
    conceptFigures: {
      'Choose a document boundary': 'embed-or-reference',
      'Validate and version the shape': 'array-limit',
      'Place the transaction boundary deliberately': 'one-document-atomic',
    },
    concepts: [
      ['Choose a document boundary', 'A document is a nested record in a collection. To embed means to store something inside the document. Embed a small set of diagnostics that readers fetch and update as one report.\n\nReference independently changing stations and put unbounded readings in their own collection.\n\nA station document with every reading grows without limit, and every writer has to change the same document. An index on the referenced identifier and time helps the typical query.'],
      ['Validate and version the shape', 'MongoDB offers schema validation for a collection. Define required fields, data types and bounded array sizes.\n\nExisting documents need a transition plan as validators evolve. A record can be self-contained and still require application checks for relationships between collections.'],
      ['Place the transaction boundary deliberately', 'MongoDB writes are atomic at the single-document level. An operation affecting multiple documents is not collectively atomic by default.\n\nMulti-document transactions need a deployment with several copies (a replica set) or with data spread over machines (a sharded cluster), and they add work.\n\nDesign collections around common multi-field atomic changes and keep transactions for rules that genuinely span documents.\n\nWiredTiger is MongoDB’s default storage engine. Its document interface does not dictate the physical layout of every page.'],
    ],
    example: ['Create a bounded calibration report shape', 'Illustrative mongosh in an empty scratch database on MongoDB 8.0. A report with nine diagnostics fails the validator. The example leaves diagnostic item shape open, so add item constraints for a production contract.' + code('javascript', `
db.createCollection('calibration', {
  validator: { $jsonSchema: {
    bsonType: 'object',
    required: ['stationId', 'diagnostics'],
    properties: {
      stationId: { bsonType: 'string' },
      diagnostics: { bsonType: 'array', maxItems: 8 }
    }
  } }
});
db.calibration.insertOne({
  stationId: 'A', diagnostics: [{ kind: 'reference', passed: true }]
});
db.calibration.createIndex({ stationId: 1 });`)],
    practice: ['A station label is duplicated into 50,000 reports. When is that intentional?', 'Keep it if each report must preserve the label as of issue time. If all reports should display the current label, reference the station or refresh a clearly identified display copy with a defined lag.'],
    check: ['Which data fits naturally inside the calibration document?', ['Every historical observation from the station', 'A bounded set of diagnostics read with that calibration', 'A shared station record edited independently by other services'], 1, 'The set is bounded and changes with the rest of the report.'],
    sources: [ref('DB-08', 'Embedded Data', 'data-modeling/embedding/'), ref('DB-08', 'Schema Validation', 'core/schema-validation/'), ref('DB-08', 'Atomicity and Transactions', 'core/write-operations-atomicity/'), ref('DB-08', 'Transaction Production Considerations', 'core/transactions-production-consideration/')],
  }),
];

export const operations = [
  lesson({
    id: 'db-migrations-backup-pitr',
    title: 'Compatible schema migrations',
    summary: 'Change a live database structure while old and new versions still need to use it.',
    outcome: 'Plan expansion, backfill, verification and contraction with clear rollback points.',
    minutes: 18,
    prerequisites: ['db-indexing-strategies-selectivity', 'db-wal-crash-recovery'],
    figureAfter: 'Expand first and contract after verification',
    intuition: 'A town renames a street. For some months both signs hang on the wall, and letters with either name arrive. Only when nobody uses the old name is the old sign taken down. A change to a database that is in use goes the same way.\n\nThe ingest service must record a source quality code. Several station clients will keep sending the old format during deployment.',
    conceptFigures: {
      'Account for locks and workload': 'lock-queue',
      'Reconcile while writes continue': ['backfill-batches', 'unknown-or-good'],
    },
    concepts: [
      ['Expand first and contract after verification', 'A migration changes data structure or contents in a repeatable release.\n\nExpand by adding a compatible representation and deploying readers that tolerate both versions.\n\nTo backfill is to add the new value to rows that already exist. Do it in small batches that can be started again. Validate the new data and switch reads.\n\nContract means to remove the old form. Do this only when the old writers and readers are gone and you will not need to return to the old version. An old application rollback may be easy while both representations exist.'],
      ['Account for locks and workload', 'Schema operations can wait for or take strong locks even when mostly metadata changes. Test the operation on representative data and use bounded lock waits appropriate to the environment.\n\nPostgreSQL CREATE INDEX CONCURRENTLY reduces write blocking and cannot run in a transaction block. Failure can leave an invalid index that requires inspection and recovery.\n\nKeep deployment status and backfill progress separate.'],
      ['Reconcile while writes continue', 'If two columns represent one fact, choose an authority and use a transactional write or a reconciliation mechanism during the transition.\n\nSpecify how a backfill decides whether a row has already been handled.\n\nWith a newly observed quality code, distinguish historical unknown from verified good. Audit new and old writers before requiring the field.'],
    ],
    example: ['Record an explicit legacy quality state', 'Run on the PostgreSQL fixture. Add the column, then deploy writers that set it and readers that tolerate NULL. Run bounded batches in a worker. This small scratch fixture shows one bounded time range. Once old writers are gone, verify that the count is zero before enforcing NOT NULL.' + code('sql', `
ALTER TABLE observation ADD COLUMN source_quality TEXT;
UPDATE observation SET source_quality = 'legacy_unknown'
WHERE observed_s >= 0 AND observed_s < 600 AND source_quality IS NULL;
SELECT COUNT(*) FROM observation WHERE source_quality IS NULL;`)],
    practice: ['A backfill stopped after completing 9 of 20 ranges. What lets it resume safely?', 'Record completed ranges or rescan them using the same key boundaries and a predicate that only updates missing values. Verify the entire target population before switching read assumptions.'],
    check: ['When should the column become mandatory?', ['Before old writers have been replaced', 'After the remaining NULLs and writer compatibility are verified', 'As soon as one backfill batch starts'], 1, 'The new constraint has to agree with all writers and existing data.'],
    sources: [ref('DB-06', 'ALTER TABLE', 'sql-altertable.html'), ref('DB-06', 'Building Indexes Concurrently', 'sql-createindex.html')],
  }),
  lesson({
    id: 'db-backup-restore-dr',
    title: 'Backups, restore and disaster recovery',
    summary: 'Practise restoring data and measure how far back the backup goes and how long the service takes to return.',
    outcome: 'Choose recovery evidence for an accidental deletion and for loss of the primary host.',
    minutes: 19,
    prerequisites: ['db-wal-crash-recovery', 'db-migrations-backup-pitr'],
    intuition: 'You overwrite a photo on your phone, and the phone quickly copies the change to your tablet. Now the photo is gone from both. An album printed last month still has it. A copy that follows every change is not a backup.\n\nA station import deletes valid measurements and its change reaches the replica. The dashboard needs a point before the import.',
    conceptFigures: {
      'Capture the right kind of copy': 'recovery-timeline',
      'Set recovery objectives': 'rpo-rto',
      'Rehearse on an isolated destination': 'replica-copies-mistake',
    },
    concepts: [
      ['Capture the right kind of copy', 'A logical dump captures records and schema in a form that can be recreated.\n\nA physical backup captures the cluster’s on-disk representation.\n\nPostgreSQL point-in-time recovery (PITR) uses a suitable base backup plus an unbroken archive of write-ahead log records through a target. Logical dumps alone cannot replay to an arbitrary intervening time.\n\nUse SQLite’s online backup facilities for a live consistent database copy.'],
      ['Set recovery objectives', 'Recovery point objective (RPO) is the maximum acceptable data-loss interval for a scenario.\n\nRecovery time objective (RTO) is the maximum acceptable interval to resume the service.\n\nEstimate recovery from actual restorable checkpoints and measure time to locate, restore, verify and switch over.\n\nProtect backup copies and keys in independent failure domains and test that the recovery team can use them.'],
      ['Rehearse on an isolated destination', 'Restore away from live clients. Verify schema, sample counts, recent keys, application queries and role boundaries. Use the logs and timestamps to establish which changes are present.\n\nThen reconcile or re-ingest accepted events later than the target as appropriate.\n\nA replica can improve availability, but it can also reproduce a mistaken committed delete.'],
    ],
    example: ['Measure a logical restore', 'Use two disposable PostgreSQL databases, opensky_lab and opensky_restored, with the latter empty. Run on the fixture before intentionally changing anything. The restored count is 4. This proves a logical restore for this fixture; a PITR drill also needs a base backup and verified archived log continuity.' + code('sh', `
pg_dump -Fc --file=opensky.dump opensky_lab
pg_restore --exit-on-error --dbname=opensky_restored opensky.dump
psql opensky_restored -c 'SELECT COUNT(*) FROM observation;'`)],
    questions: [
      ['A service fails at 10:00 and its most recent verified recoverable point is 09:56. Does it meet a five-minute recovery point objective?', 'Yes. The potential loss window is four minutes.'],
      ['A service fails at 10:00 and resumes at 10:22. Does it meet a 20-minute recovery time objective?', 'No. Restoring service takes 22 minutes, missing the target by two minutes.'],
    ],
    check: ['Which evidence demonstrates point-in-time recovery?', ['A replica has the same row count as the primary', 'An isolated restore reached and verified the target using a base backup and archived WAL', 'A logical dump completed last week'], 1, 'A restore drill must exercise the actual reconstruction path and verify the resulting state.'],
    sources: [ref('DB-06', 'Backup and Restore', 'backup.html'), ref('DB-06', 'Continuous Archiving and PITR', 'continuous-archiving.html'), ref('DB-07', 'Online Backup API', 'backup.html')],
  }),
  lesson({
    id: 'db-pooling-security-rls',
    title: 'Data access, pooling and defensive controls',
    summary: 'Share database connections, keep related changes together and limit users to the rows they may read.',
    outcome: 'Review a data-access call for parameter binding, client lifetime and role scope.',
    minutes: 20,
    prerequisites: ['db-mvcc-locking-ssi', 'db-query-planning-explain'],
    intuition: 'A small post office has two counters. Customers queue, and each counter is free again after a short visit. One customer who stands at the counter and makes a phone call holds up everybody. A database also has only so many places to talk to it.\n\nA dashboard opens many connections and fetches one station at a time. A user should receive only rows their role permits.',
    conceptFigures: {
      'Inspect SQL from the object layer': 'n-plus-one',
      'Bound the pool and hold one connection for a transaction': 'pool-budget',
      'Separate values, permissions and identity': ['bound-value', 'row-policy'],
    },
    lab: 'lab-db-08',
    labPrompt: 'With two connections, find the last waiting request. Add connections until nobody waits. Then go back to two and shorten the time each request holds one. Which change helps more?',
    labModelNote: 'The thin amber bars show time in the queue. A program that keeps a connection during other work makes everybody behind it wait.',
    concepts: [
      ['Inspect SQL from the object layer', 'An object–relational mapper (ORM) maps application objects to tables and queries. Inspect generated SQL and transaction boundaries.\n\nN+1 queries occur when one query loads a collection and another runs for each item. Compare it with one query that loads everything together. If you join several lists at once, check that rows are not repeated.'],
      ['Bound the pool and hold one connection for a transaction', 'A connection pool reuses sessions and queues requests when all are busy.\n\nEight processes with a maximum of 12 connections each can consume 96 server sessions before maintenance traffic. Size the sum against a measured capacity budget and observe queue wait.\n\nAll statements of one transaction must use the same checked-out connection; release it in a finally block and discard an unusable session.'],
      ['Separate values, permissions and identity', 'Send what a user typed separately from the SQL text, as a bound parameter. The database then never reads it as part of the command. Choose field names and sort orders from an allowlist because identifiers cannot be supplied as ordinary values.\n\nThese rules help prevent SQL injection, in which somebody’s input changes your query.\n\nUse role-based grants and server-side row-level security (RLS) as distinct layers in PostgreSQL.\n\nTest as the actual application role: owners generally bypass RLS unless forced, and superusers and BYPASSRLS roles bypass it.\n\nUse protected credentials, authenticated encrypted transport, and protect backup copies at rest.\n\nSQLite applications use process and file permissions or a trusted service boundary for access control.'],
    ],
    example: ['Use bound values and a narrowly scoped reader', 'The first snippet uses node-postgres and an already configured writer pool with only the privileges needed to correct a missing temperature. The update is one statement. For a transaction, use one acquired client for BEGIN through COMMIT or ROLLBACK. For the reader exercise, start with a separate fresh fixture. As its database owner, create a non-owner role with `CREATE ROLE opensky_reporter_a;`, add this read policy and verify that SELECT as that role sees only A. Preserve schema USAGE where required. The reader has no write grant.' + code('javascript', `const result = await writerPool.query(
  \`${patchObservation.trim()}\`,
  [11.5, 'B', 180]
);
// A first successful correction returns one row. A repeat returns none.`) + code('sql', rowPolicy)],
    questions: [
      ['An ORM loads 80 stations in one query and performs one additional query per station. How many database calls does it make?', 'One initial call plus 80 subsequent calls gives 81 calls.'],
      ['A team batches an ORM\'s one-query-per-station loads. What measurements would establish whether the change improved the total database work?', 'Compare call count, rows transferred, connection pool wait and elapsed query time. The batched result should preserve station and observation grain.'],
    ],
    check: ['Which connection should issue COMMIT for a multi-statement transaction?', ['Any idle member of the pool', 'The one that executed BEGIN and the transaction statements', 'A separate read-only connection'], 1, 'Transaction state belongs to one database session.'],
    sources: [ref('DB-01', 'ch. 9 and 25, application development'), ref('DB-06', 'Row Security Policies', 'ddl-rowsecurity.html'), ref('DB-12', 'Queries', 'queries'), ref('DB-12', 'Transactions', 'transactions')],
  }),
  lesson({
    id: 'db-data-integrity-quality',
    title: 'Integrity and observation quality',
    summary: 'Separate what storage rules can reject from measurements that need investigation.',
    outcome: 'Write a quality reconciliation query and specify a response to a suspect batch.',
    minutes: 15,
    prerequisites: ['db-sql-joins-aggregates', 'db-migrations-backup-pitr'],
    intuition: 'A form can be filled in completely and still be wrong. The date is a real date and the phone number has the right length, but it belongs to somebody else. A database can check the form. Whether the content is true needs other checks.\n\nA batch passes all constraints, yet one station’s reported temperatures are implausibly flat and another sends late.',
    conceptFigures: {
      'A valid row can carry an unreliable measurement': 'stuck-sensor',
      'Reconcile at the intended grain': 'late-arrivals',
      'Keep an ingest ledger': 'batch-ledger',
    },
    concepts: [
      ['A valid row can carry an unreliable measurement', 'Integrity concerns whether data follows structural and business rules, such as unique event identity and a valid station reference. Quality asks further questions. Is the value close to the truth, is anything missing, did it arrive in time, and where does it come from?\n\nA valid numeric reading may be inaccurate because an instrument is stuck. Monitor these properties explicitly.'],
      ['Reconcile at the intended grain', 'Count expected versus received intervals by station, then separate missing measurements from missing rows.\n\nMeasure delay from observed to received time only under an agreed clock assumption.\n\nTreat repeated event keys with incompatible values as conflicts, keep the source evidence and define an authorised correction path.'],
      ['Keep an ingest ledger', 'At batch boundaries account for accepted, duplicate, rejected and quarantined events. A ledger is a list in which every event has to appear. Quarantine keeps questionable data away from authoritative results pending review.\n\nAssociate quality flags with the rule version and preserve originals when correcting.\n\nA person responsible for the data decides whether a late sample should revise an earlier rollup.'],
    ],
    example: ['Find readings more than 10 seconds late', 'Run on the untouched fixture. A has one late sample because its event at second 480 arrived at second 500. The delay for A at 180 is exactly 10 s and is outside the strict threshold. The query reports only groups with a late observation.' + code('sql', qualityQuery)],
    practice: ['A 1,000-event batch reports 970 accepted, 20 duplicate and 5 rejected with no quarantined rows. What remains open?', '970 + 20 + 5 = 995 accounted events. Reconcile the remaining 5 against the source IDs and batch ledger before certifying completeness.'],
    check: ['Which quality issue can pass a foreign key, uniqueness and temperature-range check?', ['A reading still referring to a station that does not exist', 'A plausible repeated value from a stuck sensor on distinct event keys', 'Two readings with the same declared primary key'], 1, 'All rows can satisfy structural rules even if the instrument repeatedly emits an incorrect but plausible value.'],
    sources: [ref('DB-06', 'Constraints', 'ddl-constraints.html'), ref('DB-01', 'ch. 9, application development and validation boundaries')],
  }),
];
