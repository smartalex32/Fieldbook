function question(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId: 'db-' + lessonId, prompt, choices, correct, explanation };
}

function review(unit, title, questions) {
  return { id: 'db-review-' + unit, title, questions };
}

export const reviews = {
  modeling: review('modeling', 'Review schema and query choices', [
    question('duplicate', 'relational-model-constraints', 'Two different probes in A may both submit a reading in the same second. How should identity change?',
      ['Use observed_s as the sole key', 'Include stable probe/event identity in the observation key', 'Use temperature_c as the tie-breaker'], 1,
      'Distinct events need distinct stable identifiers. Temperatures can coincide or be corrected later.'),
    question('empty', 'sql-joins-aggregates', 'The result must show stations without any observations after second 120. Where does that time restriction go?',
      ['In WHERE on the joined sample timestamp', 'In HAVING on COUNT(*)', 'In ON on the observation side of a left join'], 2,
      'Filtering before matching preserves an unmatched station. WHERE would discard its NULL timestamp.'),
  ]),
  storage: review('storage', 'Review indexes and execution work', [
    question('prefix', 'indexing-strategies-selectivity', 'A single query filters by station equality, then a narrow time range and orders by time. Which access path fits?',
      ['Hash on time', 'B-tree on (station_id, observed_s)', 'GIN on numeric temperature'], 1,
      'The leading equality and following range bound a contiguous ordered scan.'),
    question('loops', 'query-planning-explain', 'An inner node produces 2 rows per loop for 100 loops. How many rows did the node produce across all loops?',
      ['About 2', 'About 100', 'About 200'], 2,
      'EXPLAIN ANALYZE reports a per-loop average. The total is approximately 2 × 100.'),
  ]),
  transactions: review('transactions', 'Review concurrent decisions and recovery', [
    question('snapshot', 'acid-isolation-anomalies', 'Two Repeatable Read transactions count two reporting stations and each pauses a different station. What risk remains?',
      ['Write skew', 'Dirty read of each other’s uncommitted update', 'Loss of the station foreign key'], 0,
      'Disjoint updates can commit together even though their decisions contradict the shared invariant.'),
    question('durability', 'wal-crash-recovery', 'A commit record is durable although its modified page is not. What recovers the change after a restart?',
      ['A query planner estimate', 'Replay of the required write-ahead log records', 'Retrying only the client COMMIT'], 1,
      'WAL contains the records needed to bring the database page forward after a crash.'),
  ]),
  engines: review('engines', 'Review edge storage and document boundaries', [
    question('writer', 'sqlite-wal-embedded-patterns', 'Why move slow network delivery outside the SQLite write transaction?',
      ['The default WAL mode requires network access', 'The call would hold the single write slot', 'It disables foreign key enforcement'], 1,
      'Finish the short local write before waiting for delivery and use a stable key to reconcile retries.'),
    question('growth', 'mongodb-document-modeling', 'The dashboard must fetch the last 20 samples from years of readings. What avoids unbounded growth of the station document?',
      ['Append every sample to the station document', 'Discard all past samples after 20', 'Use separate observation records keyed by station and time'], 2,
      'Access the bounded recent subset by query rather than putting the entire history inside one document.'),
  ]),
  operations: review('operations', 'Review change, access and recovery evidence', [
    question('expand', 'migrations-backup-pitr', 'Old clients still omit the new quality field. What is safe during expansion?',
      ['Add a compatible nullable field and tolerate both client versions', 'Immediately require every value', 'Delete observations submitted by old clients'], 0,
      'A compatible expansion allows overlapping versions. Verify backfill and writers before enforcing the new contract.'),
    question('restore', 'backup-restore-dr', 'The primary and its replica both replayed a bad deletion. Which artefact can restore a verified pre-delete state?',
      ['The current replica snapshot after the deletion', 'A base backup and continuous WAL covering the required target', 'A pool of idle reader connections'], 1,
      'The backup and log can reconstruct the selected earlier recovery point.'),
  ]),
  scale: review('scale', 'Review placement and freshness', [
    question('lag', 'replication-ha-failover', 'A read requires position 50. The standby has flushed 62 and replayed 44. What is a sound action?',
      ['Treat 62 as proof of visibility', 'Read any secondary without checking', 'Wait for replay or use an authoritative route'], 2,
      'Durable receipt can precede replay. Verify applied state before serving a read that must include position 50.'),
    question('retain', 'partitioning-sharding', 'Which layout directly supports removing whole months of expired event data?',
      ['Station identifier hash slots alone', 'Monthly range partitions on event time', 'A spatial bounding-box index'], 1,
      'Month-aligned data pieces allow retention operations to target a whole range.'),
  ]),
  specialties: review('specialties', 'Review specialised workload choices', [
    question('distance', 'geospatial-postgis-rtrees', 'A bounding rectangle admits a candidate outside the circular search area. What should the query do?',
      ['Check exact distance', 'Treat every rectangle match as exact', 'Convert the station ID to a vector instead'], 0,
      'The box reduces candidates. The chosen distance predicate decides eligibility.'),
    question('retrieval', 'vector-search-hnsw', 'Three exact neighbours occur in a returned set of five. What is recall at 5?',
      ['Three percent', '40 percent', '60 percent'], 2,
      'There are three hits among five ground-truth neighbours, so the ratio is 3/5.'),
  ]),
};

export const capstone = {
  id: 'db-opensky-capstone',
  title: 'Design and troubleshoot the OpenSky data path',
  description: 'The scored questions check four engineering decisions. Use the criteria to review your design and evidence separately.',
  task: `OpenSky has 40 monitoring stations, each targeting one observation per minute. Stations can lose the uplink for 20 minutes and replay the backlog. A dashboard must show stations with no recent observations. A regional pause must preserve one reporting station. The recovery objectives for loss of the primary are a maximum 5 minutes of data loss and 30 minutes to resume service.

1. Extend the fixture with a clear event identity and a way to account for duplicate, missing and late observations. Write a station freshness query and a five-minute mean.
2. Compare two plans for a common time-filtered report. Capture parameters, counts and plan work using a disposable engine, or trace the model and label the weaker evidence.
3. Reproduce or trace the two-session pause race. Justify the transaction and retry policy, including a lost commit acknowledgement.
4. Propose edge buffering, an authoritative store, minimum service privileges and a schema rollout. Rehearse a restore on a disposable copy or produce a precise drill with explicit gaps. Record your recovery point and time.
5. Decide whether a separate store is justified for monthly summaries or similarity exploration. Specify authority, freshness and rebuild requirements for derived data.`,
  criteria: [
    'The schema states keys, timestamp units, event grain and provenance. Replaying a backlog leaves one authoritative row per event and has a defined conflict outcome.',
    'Query output includes silent stations and distinguishes missing samples from missing values. Plan evidence identifies engine or teaching model, predicate shape, estimates and observed or simulated result counts.',
    'The two-session schedule and correction preserve the coverage invariant. The design retries the transaction decision and accounts for uncertain acknowledgement.',
    'Privilege scope, migration compatibility and backup locations are stated. Recovery evidence identifies the target, restored data and timing, with any untested steps clearly marked.',
    'Each database or extension has a stated workload and owner. Any derived system has a freshness contract, rebuild path and reconciliation check.',
  ],
  questions: [
    question('event', 'data-integrity-quality', 'Replay sends a different temperature for an existing event identity. What should the ingest ledger record?',
      ['Silently overwrite the authoritative value', 'A conflict routed for review with source evidence', 'A new timestamp chosen by the receiver'], 1,
      'One stable identity protects deduplication; a contradictory payload needs an explicit correction path.'),
    question('rule', 'mvcc-locking-ssi', 'The regional pause decision gets SQLSTATE 40001. What must be recomputed?',
      ['Only the final UPDATE statement', 'Nothing, because the old count is stable across retries', 'The entire transaction including the coverage count'], 2,
      'The new snapshot can show fewer reporting stations and change the decision.'),
    question('budget', 'backup-restore-dr', 'A verified restore recovers to three minutes before failure and the service resumes 35 minutes after failure. Which objective was missed?',
      ['Only the 30-minute recovery time', 'Only the five-minute recovery point', 'Both objectives'], 0,
      'Potential data loss is three minutes, within the RPO. Recovery takes 35 minutes, exceeding the RTO.'),
    question('authority', 'polyglot-architecture-tradeoffs', 'If a derived columnar dashboard is added, where are raw event conflicts settled?',
      ['Independently in the dashboard cache', 'In the authoritative ingest store', 'In whichever replica answers first'], 1,
      'One canonical path decides event identity and correction. Derived stores follow its reconciled history.'),
  ],
};
