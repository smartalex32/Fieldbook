import { code, lesson, reference as ref } from './lesson.js';
import { partitionFixture } from './sql.js';

export const scale = [
  lesson({
    id: 'db-replication-ha-failover',
    title: 'Replication, read freshness and failover',
    summary: 'Follow an acknowledged record to another copy and check when that copy can safely answer a read or take over.',
    outcome: 'Choose a read routing and acknowledgement contract for a fresh dashboard.',
    minutes: 20,
    prerequisites: ['db-wal-crash-recovery', 'db-backup-restore-dr'],
    figureAfter: 'A replica can receive before it can serve',
    intuition: 'Ingest acknowledges a station update, but the next dashboard read still sees the previous value.',
    concepts: [
      ['A replica can receive before it can serve', 'Replication maintains copies on other database instances. PostgreSQL physical streaming ships write-ahead log (WAL) records and replays them on a compatible standby. Receipt, writing, durable flush and application are different milestones. Logical replication sends changes for selected tables based on identity and publications; plan schema changes on publisher and subscriber because schema changes are not generally replicated.'],
      ['Name the required acknowledgement', 'Asynchronous replication lets the primary commit without a standby acknowledgement. A lagging promotion can lose acknowledged writes. Synchronous replication can wait for a configured standby according to the selected policy. PostgreSQL remote_apply waits for replay on the designated synchronous standby, while a remote flush acknowledgement alone does not guarantee replica visibility. Replica reads may need the primary, a verified replay barrier or a displayed freshness watermark.'],
      ['Control failover and degraded behaviour', 'Failover promotes a suitable replica after a failure. Fence the old primary so it cannot continue to accept writes, route clients only after promotion, and verify which writes survived. Under MongoDB replica-set failover, write concern governs acknowledgements and read preference selects where to read. Secondary reads can be stale. Read concern and session semantics are separate inputs to the observed guarantee.'],
    ],
    example: ['Route a follow-up read', 'A report has a commit log position of 910 in an abstract ledger. The read replica has received through 930 but replayed only through 890. It cannot serve a read requiring position 910. Wait within the dashboard’s bound or route the follow-up to the authoritative primary. Use comparable positions on the correct timeline, then take a fresh read snapshot after the standby has crossed the barrier.'],
    practice: ['Replication stalled after a large analytics query. The standby received WAL but replay fell behind. Which backlog matters for dashboard freshness?', 'The replay backlog determines when these changes become visible in replica queries. Check replay conflicts and lag before changing network capacity.'],
    check: ['A query will take a fresh snapshot after the replay check. Which observation supports a read requiring replay through 910?', ['The standby received 930', 'The standby has applied 915 on the correct history', 'The primary generated 940'], 1, 'Replay past the required position on the correct history incorporates the changes before the new snapshot.'],
    sources: [ref('DB-06', 'Streaming and Synchronous Replication', 'warm-standby.html'), ref('DB-06', 'Logical Replication', 'logical-replication.html'), ref('DB-08', 'Read Preference', 'core/read-preference/')],
  }),
  lesson({
    id: 'db-partitioning-sharding',
    title: 'Partitioning and horizontal sharding',
    summary: 'Group time ranges and station records so common reads stay efficient, old data is easy to remove and writes spread across capacity.',
    outcome: 'Explain the retention and routing consequences of one partition and one shard key.',
    minutes: 19,
    prerequisites: ['db-indexing-strategies-selectivity', 'db-replication-ha-failover'],
    intuition: 'Most reads name a station and time range. Retention drops whole months, but today’s readings arrive far faster than old ones.',
    concepts: [
      ['Split one logical table', 'Partitioning divides rows into separately managed pieces behind one logical table. Range partitioning routes a span of time to one piece, list partitioning assigns enumerated values, and hash partitioning spreads hash buckets. Partition pruning removes pieces that cannot match. PostgreSQL uniqueness on a partitioned table must include all of its partition key columns, subject to documented restrictions.'],
      ['Route across machines', 'A shard is a horizontal slice placed on a separate database instance or replica group. A shard key determines location. A time-only increasing key can concentrate current writes. Hashing station IDs spreads many stations, but one very busy station still stresses its shard, and all-station time queries may fan out. MongoDB shard key choice weighs value diversity, frequency, monotonicity and common query predicates.'],
      ['Account for cross-shard coordination', 'When one request needs multiple shards it requires fan-out and result combination. Joins and multi-shard transactions can cost network rounds and add failure cases. Co-locate records that share a critical invariant and require an explicit plan for cross-shard updates and resharding. Measure skew rather than inferring balance from uniform key syntax.'],
    ],
    example: ['Use monthly range partitions in PostgreSQL', 'Create a scratch table with monthly UTC bounds. To add another month, make a sibling with the adjacent half-open range. The plan for December can scan that partition alone. Add partitions before data arrives and route errors without silently dropping events.' + code('sql', partitionFixture)],
    questions: [
      ['All observation records expire by month. Which design makes expired records removable as units?', 'Partition observations by time range so the expired month can be removed as one partition.'],
      ['A database needs to distribute simultaneous observation inserts across independent shards. What placement rule could spread inserts?', 'Hash by station key if the station workload is sufficiently distributed. Validate the traffic skew before relying on the distribution.'],
    ],
    check: ['What does a time range predicate directly enable with matching range partitions?', ['Partition pruning', 'Equal write load on all shards', 'Synchronous replication'], 0, 'The planner can remove partitions whose bounds cannot contain matching rows.'],
    sources: [ref('DB-04', 'lectures 23–24, Distributed Databases'), ref('DB-06', 'Declarative Partitioning and Pruning', 'ddl-partitioning.html'), ref('DB-08', 'Choose a Shard Key', 'core/sharding-choose-a-shard-key/')],
  }),
  lesson({
    id: 'db-vacuum-bloat-tuning',
    title: 'Diagnose PostgreSQL version buildup',
    summary: 'Find out why obsolete row versions build up and how they affect storage and query estimates.',
    outcome: 'Choose a safe next observation when a PostgreSQL table grows despite a stable live row count.',
    minutes: 18,
    prerequisites: ['db-mvcc-locking-ssi', 'db-query-planning-explain'],
    intuition: 'A derived dashboard table holds one row per station, yet its storage and query buffer counts keep growing.',
    concepts: [
      ['Old versions consume space', 'A report still reading an old snapshot can keep an older copy of an updated row in use. VACUUM can reclaim that space once no relevant snapshot can see that copy. Ordinary vacuum generally makes space reusable inside the relation. VACUUM FULL rewrites the table and takes a blocking lock. PostgreSQL heap-only tuple (HOT) updates can avoid new ordinary index entries when qualifying indexed columns are unchanged and there is space on the same heap page.'],
      ['Check multiple causes', 'Check dead-tuple estimates, relation size, autovacuum activity, long-running transactions and retained transaction horizons together. Figure out why a snapshot stays open before tuning thresholds. ANALYZE refreshes statistics used by the planner. Vacuum also removes old transaction ID dependence by freezing eligible row versions, protecting visibility as finite transaction IDs wrap.'],
      ['Scope the intervention', 'Start by establishing what grew, what queries slowed and whether normal maintenance can complete. Change table-specific settings against measured churn, I/O availability and backlog. A higher vacuum frequency cannot remove a tuple still needed by a snapshot. Report scale and observe whether the intervention reduces dead versions and repeated buffer work.'],
    ],
    example: ['Inspect a table and old transactions', 'On PostgreSQL 17, inspect the scratch schema. Tuple counts here are estimates; a tiny fresh fixture may show little activity. In a live investigation compare time-series snapshots and look at roles with visibility of the relevant sessions.' + code('sql', `
SELECT relname, n_live_tup, n_dead_tup, last_autovacuum, last_autoanalyze
FROM pg_stat_user_tables WHERE relname = 'observation';
SELECT pid, now() - xact_start AS transaction_age, backend_xmin
FROM pg_stat_activity WHERE xact_start IS NOT NULL
ORDER BY xact_start;`)],
    practice: ['The table has 30,000 live and an estimated 90,000 dead tuples. Vacuum runs but a report holds an old snapshot for hours. Which observation comes before changing vacuum settings?', 'Confirm the old transaction is holding the horizon and identify why the report remains open. Shortening that transaction can make dead versions eligible for cleanup. Then verify dead-tuple and relation-size trends separately.'],
    check: ['What does ordinary VACUUM typically do with reclaimed heap space?', ['Makes it available for reuse in the relation', 'Always returns all of it to the operating system', 'Rebuilds the database from backup'], 0, 'Standard vacuum ordinarily reclaims space in place. A rewrite has different costs and locking.'],
    sources: [ref('DB-06', 'Routine Vacuuming', 'routine-vacuuming.html'), ref('DB-06', 'Heap-Only Tuples', 'storage-hot.html')],
  }),
];

export const specialties = [
  lesson({
    id: 'db-geospatial-postgis-rtrees',
    title: 'Spatial filtering and distance',
    summary: 'Use a quick rectangle check to find candidates and then measure each candidate’s distance correctly.',
    outcome: 'Explain the units and candidate check for a 5 km station search.',
    minutes: 16,
    prerequisites: ['db-indexing-strategies-selectivity'],
    figureAfter: 'Spatial bounds select candidates',
    intuition: 'A circular reporting area fits inside a rectangle. A station near a corner can pass the rectangle test yet be too far from its centre.',
    concepts: [
      ['Spatial bounds select candidates', 'An R-tree organises spatial objects using bounding rectangles. PostgreSQL with PostGIS commonly uses GiST (generalised search tree) index support for spatial predicates. SQLite offers an R*Tree virtual table. A rectangle test filters candidates and an exact predicate checks the actual distance or geometry.'],
      ['Choose coordinates and units deliberately', 'A spatial reference identifier (SRID) labels a coordinate system. Longitude and latitude in the World Geodetic System 1984 coordinate system are angular coordinates. For PostGIS geography, distance arguments to ST_DWithin are metres. For geometry they use the coordinate system’s units and the two geometries must use the same SRID. In ST_MakePoint pass longitude first, latitude second. Setting an SRID labels data; a transformation changes coordinates.'],
      ['Keep the access path usable', 'Use the index-aware within-distance predicate and a matching indexed type or expression. If filtering globally, inspect behaviour near date-line crossings and validate expected cases. A local planar approximation needs a suitable projection and an error budget.'],
    ],
    example: ['Calculate eligibility for a radius query', 'Illustrative PostGIS SQL with the extension installed. Use an indexed geography column for the table version. The centre point matches at distance zero, and the example point roughly 11 km north falls outside the 5,000 m radius.' + code('sql', `
SELECT ST_DWithin(
  ST_SetSRID(ST_MakePoint(0, 0.1), 4326)::geography,
  ST_SetSRID(ST_MakePoint(0, 0), 4326)::geography,
  5000
);`)],
    practice: ['A candidate is 4 km east and 4 km north of a centre in an appropriate planar projection. Does a 5 km square prefilter prove it lies in the 5 km radius?', 'It passes a square extending 5 km along both axes. Its distance is √(4² + 4²) km ≈ 5.66 km, so the exact test rejects it.'],
    check: ['Which units does ST_DWithin use for geography?', ['Degrees', 'Metres', 'Pixels'], 1, 'The geography overload uses metres. The geometry overload uses the coordinate system’s units.'],
    sources: [ref('DB-10', 'ST_DWithin geography and geometry signatures'), ref('DB-07', 'SQLite R*Tree Module', 'rtree.html')],
  }),
  lesson({
    id: 'db-timeseries-storage-brin',
    title: 'Time-series ingestion, rollups and retention',
    summary: 'Store and summarise readings by when they were taken, even when some arrive later.',
    outcome: 'Explain when a block range summary can skip data and how late events affect results.',
    minutes: 16,
    prerequisites: ['db-modern-sql-ctes-windows', 'db-partitioning-sharding'],
    figureAfter: 'Physical order makes block ranges useful',
    intuition: 'Most weather readings arrive in time order. A station returning after a long outage uploads yesterday’s events into storage being written today.',
    concepts: [
      ['Physical order makes block ranges useful', 'A block range index (BRIN) summarises groups of physically adjacent pages, for example with minimum and maximum time. A query can skip ranges whose summaries do not overlap its filter. Qualifying ranges still require row rechecks. Correlation between event time and physical placement improves skipping. Late or scattered writes can widen summaries and reduce it.'],
      ['Separate operational time from event time', 'Group atmospheric readings by observed time when answering questions about weather, and by received time when monitoring ingest. Define a lateness watermark, the boundary before which reported aggregates are treated as complete for a stated policy. Values arriving after it can trigger revision, a separate late correction, or a quality flag. Track sample counts as well as sums to merge means correctly.'],
      ['Manage retention and cold data', 'Partition by time when whole-range expiry or time pruning matters. Compress older data where the engine and workload support it, and bound raw versus aggregate retention. A transactional row store serves recent mutable records, while a physical columnar store can scan a few measures across many rows efficiently. MongoDB time-series collections organise measurements around time and metadata, with engine-specific limitations.'],
    ],
    example: ['Count rows in half-open minute buckets', 'On the shared fixture observed_s is a nonnegative integer, so integer division works in PostgreSQL and SQLite. The A rows fall in buckets 1, 3 and 8. B’s bucket 3 counts an observation even though its temperature is missing.' + code('sql', `
SELECT station_id, observed_s / 60 AS minute_bucket,
       COUNT(*) AS samples, COUNT(temperature_c) AS temperatures
FROM observation
GROUP BY station_id, observed_s / 60
ORDER BY station_id, minute_bucket;`)],
    practice: ['A rollup averages 10 °C from 2 samples and 20 °C from 8 samples. What is the combined sample mean?', '(2 × 10 °C + 8 × 20 °C) / 10 = 18 °C. The two bucket means have different weights.'],
    check: ['When is a min/max BRIN strategy likely to prune many ranges for a narrow event-time query?', ['Each block range spans nearly the full timeline', 'Rows tend to be physically ordered by event time', 'Every sensor writes exactly once'], 1, 'Narrow, mostly non-overlapping summaries let the engine exclude irrelevant page ranges.'],
    sources: [ref('DB-06', 'BRIN Introduction', 'brin-intro.html'), ref('DB-06', 'Declarative Partitioning', 'ddl-partitioning.html'), ref('DB-08', 'Time Series Collections', 'core/timeseries-collections/')],
  }),
  lesson({
    id: 'db-vector-search-hnsw',
    title: 'Vector similarity and approximate search',
    summary: 'Find similar records quickly, then compare the matches with an exact search to see what you missed.',
    outcome: 'Calculate recall at k and propose a reproducible recall and latency benchmark.',
    minutes: 21,
    prerequisites: ['db-indexing-strategies-selectivity'],
    lab: 'lab-db-04',
    labPrompt: 'Keep East selected. Compare recall at two and five expansions with the exact top three. Repeat at West and explain why the same budget can give a different result.',
    labModelNote: 'The browser uses a fixed single-layer graph to show candidate discovery. Its work count does not represent HNSW timing.',
    intuition: 'A scientist wants historical weather windows with similar patterns, even when individual readings differ.',
    concepts: [
      ['Define similarity before indexing', 'An embedding represents an item as a list of numbers, called a vector. Here each weather window has two features, temperature and wind-speed offsets from a reference window. For an exact comparison on a common scale, calculate Euclidean distance by subtracting each coordinate from the query coordinate, squaring the differences, adding them and taking the square root.\n\nUse $q=(0,0)$, $A=(0,1)$ and $B=(2,1)$, the signatures in the SQL exercise below. The squared distances are $0^2+1^2=1$ for A and $2^2+1^2=5$ for B. Taking the square roots gives distances 1 and about 2.24, so A ranks first. Ranking every eligible item this way gives the exact baseline.\n\nEach feature’s scale determines how much difference it contributes. If B’s first coordinate is a 2 °C offset, expressing it as 3.6 °F while leaving the second axis fixed raises B’s computed distance to $\\sqrt{3.6^2+1^2}\\approx 3.74$. The weather stayed the same. Put features on chosen comparable scales before scoring and record that choice with the feature definition. Fix eligibility and break ties consistently, for example by ID.'],
      ['Explore fewer candidates', 'An approximate nearest-neighbour search (ANN) looks at fewer candidates to save work. It can skip a record that an exact search would return. Hierarchical Navigable Small World (HNSW) connects nearby vectors in several layers. It uses the sparse upper layers to reach a promising area and the denser lower layers to look for matches. IVFFlat groups vectors into lists and searches selected lists. Higher candidate budgets can improve recall with more work. Index construction, memory and filter handling can change results.'],
      ['Measure the query population', 'Recall at k is the number of returned exact top-k IDs divided by k when at least k eligible items exist. Compare identical query and filter sets, record the feature version, and report latency distributions such as the 99th percentile (p99). A vector index cannot make the embedding scientifically meaningful on its own. pgvector supports exact and approximate search. MongoDB Vector Search availability and controls depend on deployment.'],
    ],
    example: ['Compare an ANN result with ground truth', 'For k = 5, exact IDs A, B, C, D, E and approximate IDs B, C, D, F, G have three in common. Recall at 5 is 3/5 = 60%.\n\n**Optional database exercise.** In a scratch PostgreSQL database with pgvector enabled, the exact query below returns A, as in the hand calculation. The `<->` operator uses Euclidean distance. Add the HNSW index and compare against the exact baseline on a larger dataset. This two-row table is for checking distances and may still be scanned after indexing.' + code('sql', `
CREATE TABLE weather_window (id TEXT PRIMARY KEY, signature vector(2));
INSERT INTO weather_window VALUES ('A', '[0,1]'), ('B', '[2,1]');
SELECT id FROM weather_window ORDER BY signature <-> '[0,0]' LIMIT 1;
CREATE INDEX weather_window_hnsw ON weather_window
USING hnsw (signature vector_l2_ops);`)],
    applications: '**Optional extension: use direction when magnitude matters less.** Cosine distance measures the difference in direction. Signatures (2, 0) and (7, 0) point the same way, so their cosine distance is zero even though their Euclidean distance is five. Cosine distance needs nonzero vectors. Choose and document a metric before generating the exact baseline or building its index.',
    questions: [
      ['For query (0, 2), candidates are A = (0, 1) and B = (2, 1). Which is the exact nearest neighbour under Euclidean distance?', 'A is one unit away. B is $\\sqrt{2^2+(-1)^2}=\\sqrt 5$ units away, so A is nearer.'],
      ['An exact search ranks A first. An approximate search returns B first. What is recall at 1?', 'The approximate first result misses the one exact target, giving recall at 1 of 0/1 = 0%. A benchmark should define how to count queries with fewer than the requested number of eligible results.'],
    ],
    check: ['What makes a valid ground-truth set for an ANN query?', ['The same query, filters and metric with exact ranking', 'Another approximate result with a larger index', 'The first k items in arrival order'], 0, 'Recall measures overlap with exact eligible neighbours for the same query conditions.'],
    sources: [ref('DB-11', 'Indexing, HNSW, IVFFlat and filtering'), { label: 'DB-08 · MongoDB Vector Search overview', url: 'https://www.mongodb.com/docs/atlas/atlas-vector-search/vector-search-overview/' }],
  }),
  lesson({
    id: 'db-polyglot-architecture-tradeoffs',
    title: 'Choose a database by workload and guarantees',
    summary: 'Choose where each kind of record lives, how it is queried and how each store would be restored.',
    outcome: 'Defend a storage choice for each required OpenSky workload.',
    minutes: 20,
    prerequisites: ['db-backup-restore-dr', 'db-pooling-security-rls', 'db-data-integrity-quality', 'db-mongodb-document-modeling', 'db-timeseries-storage-brin', 'db-vector-search-hnsw', 'db-geospatial-postgis-rtrees'],
    intuition: 'The platform needs edge buffering, a canonical observation record, monthly statistics and optional pattern exploration. More engines also mean more restoration and reconciliation work.',
    concepts: [
      ['Start with the contract', 'List writer and reader access patterns, the authoritative owner of each fact, cardinality, time bounds, invariants and failure scenarios. A relational engine is a strong match for joined data with constraints and multi-row rules. PostgreSQL offers server roles, concurrent transactions and extensible types. SQLite fits embedded local storage with one writer. MongoDB suits bounded nested access patterns and offers transactions on supported deployments.'],
      ['Match the representation to the dominant access', 'A key-value store retrieves by key. Use it for a rebuildable station status cache with expiry and documented staleness. A graph model treats relationships as explicit edges, useful for variable-depth instrument lineage. A wide-column store organises sparse rows by partition key with ordered columns or clustering keys within a partition. It suits known targeted access patterns. A physical columnar analytic store reads selected columns and compresses similar values for scans, useful for multi-year summaries. These are two distinct meanings of column-oriented storage.'],
      ['Why add a specialised system?', 'A time-series engine can simplify time windows and retention. A spatial engine adds geographic predicates. A vector index serves similarity candidates. First measure whether the existing engine or an extension satisfies the workload. Every additional authoritative copy adds permissions, backup, observability and reconciliation responsibilities. A derived copy needs a rebuild procedure, lag contract and an owner.'],
    ],
    example: ['Sketch a minimal OpenSky data path', 'A station queues events in local SQLite. The ingest service deduplicates stable keys into authoritative PostgreSQL with a station foreign key. Monthly summaries start as PostgreSQL queries. If scan pressure warrants a derived columnar store, add a checkpointed feed and rebuild from retained records; verify count and time bounds after replay. A bounded calibration report could use relational JSONB until access patterns justify a separate document system.'],
    practice: ['Operations wants to show the latest dashboard value from a cache that can lag 30 s. A calibration decision needs the committed value. Which reads use the cache?', 'Use the cache for the dashboard only if its 30 s lag matches the agreed contract and the UI shows stale state as needed. Route the calibration decision to the authoritative path with the required transaction isolation.'],
    check: ['Which workload best justifies a graph store?', ['A single lookup by station_id', 'Repeated variable-depth traversal of instrument lineage and shared dependencies', 'A simple count per UTC day'], 1, 'Traversal makes relationships first-class query data. Key lookup and fixed-grain aggregation usually need a simpler access path.'],
    sources: [ref('DB-04', 'lectures 6 and 23–24, storage models and distribution'), ref('DB-01', 'ch. 8 and 10–11, complex data and analytics'), ref('DB-08', 'Embedded Data', 'data-modeling/embedding/')],
  }),
];
