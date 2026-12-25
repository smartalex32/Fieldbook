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
    intuition: 'You post a message on a notice board, and a colleague copies it to the board in the next building. Somebody who reads that board a minute too early does not see it. Your message is safe, but it has not arrived everywhere.\n\nIngest acknowledges a station update, but the next dashboard read still sees the previous value.',
    conceptFigures: {
      'Name the required acknowledgement': 'when-to-answer',
      'Control failover and degraded behaviour': 'fence-old',
    },
    lab: 'lab-db-09',
    labPrompt: 'Find the moments when the client has its answer but the standby still shows the old value. Then let the primary wait until the standby has applied the change. Compare what is safe if the primary is lost.',
    labModelNote: 'The times are chosen so that the steps can be seen. Real delays are often much shorter and change from moment to moment.',
    concepts: [
      ['A replica can receive before it can serve', 'Replication keeps copies of a database on other machines. The primary accepts the changes. In PostgreSQL’s physical streaming it sends its write-ahead log (WAL) to a standby, which repeats the changes from it.\n\nReceipt, writing, durable flush and application are different milestones.\n\nLogical replication sends changes for selected tables instead of the whole log. It does not generally send changes to the table structure, so plan those on both sides.'],
      ['Name the required acknowledgement', 'An acknowledgement is the message “I have it”. With asynchronous replication the primary answers its client without waiting for one. If the standby is behind when it takes over, writes that were confirmed can be lost.\n\nSynchronous replication can wait for a configured standby according to the selected policy. PostgreSQL remote_apply waits for replay on the designated synchronous standby, while a remote flush acknowledgement alone does not guarantee replica visibility.\n\nIf a read must be fresh, send it to the primary, or wait until the replica has applied the change. Otherwise show the reader how old the data may be.'],
      ['Control failover and degraded behaviour', 'Failover promotes a suitable replica after a failure. Fence the old primary, which means to block it, so it cannot continue to accept writes, route clients only after promotion, and verify which writes survived.\n\nUnder MongoDB replica-set failover, write concern governs acknowledgements and read preference selects where to read. Secondary reads can be stale.\n\nRead concern and session semantics are separate inputs to the observed guarantee.'],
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
    intuition: 'A filing cabinet with one drawer for each month makes two jobs easy. You open only the drawer you need, and you empty an old drawer in one go. But today’s papers all go into the same drawer, and if ten people are filing, they queue in front of it.\n\nMost reads name a station and time range. Retention drops whole months, but today’s readings arrive far faster than old ones.',
    conceptFigures: {
      'Split one logical table': ['monthly-partitions', 'partition-or-shard'],
      'Account for cross-shard coordination': 'shard-fan-out',
    },
    lab: 'lab-db-10',
    labPrompt: 'The lab opens with placement by time. See which machine takes every new reading. Switch to the hash of the station and compare the bars. Then let station A send 120 readings a minute.',
    labModelNote: 'Placement by hash spreads the stations. It cannot split the work of one very busy station.',
    concepts: [
      ['Split one logical table', 'Partitioning divides rows into separately managed pieces behind one logical table. Range partitioning routes a span of time to one piece, list partitioning assigns enumerated values, and hash partitioning uses a number calculated from the key.\n\nPartition pruning removes pieces that cannot match.\n\nPostgreSQL uniqueness on a partitioned table must include all of its partition key columns, so that each piece can check it alone.'],
      ['Route across machines', 'A shard is a horizontal slice placed on a separate database instance or replica group. A shard key determines location.\n\nA time-only increasing key can concentrate current writes.\n\nHashing station IDs spreads many stations, but one very busy station still stresses its shard, and all-station time queries may fan out.\n\nMongoDB shard key choice depends on how many different values there are, how often each occurs, whether the values only ever grow, and what the queries ask for.'],
      ['Account for cross-shard coordination', 'When one request needs multiple shards it requires fan-out and result combination. Joins and multi-shard transactions can cost network rounds and add failure cases.\n\nCo-locate records that share a critical invariant and require an explicit plan for cross-shard updates and resharding.\n\nMeasure skew rather than inferring balance from uniform key syntax.'],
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
    intuition: 'You write every new shopping list on a fresh sheet and leave the old ones on the table. There is only one current list, but the pile grows. Somebody has to clear away the old sheets, and must not take the one that a flatmate is still reading.\n\nA derived dashboard table holds one row per station, yet its storage and query buffer counts keep growing.',
    conceptFigures: {
      'Old versions consume space': ['pile-or-reuse', 'hot-update'],
      'Check multiple causes': 'held-by-snapshot',
    },
    lab: 'lab-db-11',
    labPrompt: 'Clear “Long report from minute 2” and watch what vacuum can do now. Then tick it again and move through the minutes. How do the page count and the old versions differ?',
    labModelNote: 'Every minute updates each row once. Look at the pages the table needs, and compare them with the few rows that are current.',
    concepts: [
      ['Old versions consume space', 'A report still reading an old snapshot can keep an older copy of an updated row in use. VACUUM can reclaim that space once no relevant snapshot can see that copy.\n\nOrdinary vacuum generally makes space reusable inside the relation. VACUUM FULL rewrites the table and takes a blocking lock.\n\nPostgreSQL heap-only tuple (HOT) updates can avoid new ordinary index entries when qualifying indexed columns are unchanged and there is space on the same heap page.'],
      ['Check multiple causes', 'PostgreSQL calls an unneeded version a dead tuple. Look at several things together: the estimated number of dead tuples, the size of the table, when automatic vacuum last ran, and which transactions have been open for a long time.\n\nFigure out why a snapshot stays open before tuning thresholds. ANALYZE refreshes statistics used by the planner.\n\nVacuum has a second task. Transaction numbers run out and start again. Vacuum therefore marks very old row versions as frozen, which means visible to everybody whatever their number is.'],
      ['Scope the intervention', 'Start by establishing what grew, what queries slowed and whether normal maintenance can complete. Then change the settings of one table, based on how fast its rows change and how much disk work the machine can still take.\n\nA higher vacuum frequency cannot remove a tuple still needed by a snapshot. Report scale and observe whether the intervention reduces dead versions and repeated buffer work.'],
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
    intuition: 'You look for a café within 5 km. First you glance at the part of the map around you, and most of the city is out of question at once. Only for the few cafés left do you measure the distance.\n\nA circular reporting area fits inside a rectangle. A station near a corner can pass the rectangle test yet be too far from its centre.',
    conceptFigures: {
      'Spatial bounds select candidates': 'box-tree',
      'Choose coordinates and units deliberately': 'degrees-shrink',
      'Keep the access path usable': 'date-line',
    },
    lab: 'lab-db-12',
    labPrompt: 'Compare the stations inside the square with those inside the circle. Then move the centre until the search opens fewer boxes. When does the index save the most work?',
    labModelNote: 'The dashed square is the quick test. The circle is the exact one, and only stations in opened boxes are looked at.',
    concepts: [
      ['Spatial bounds select candidates', 'An R-tree organises spatial objects using bounding rectangles.\n\nPostgreSQL with PostGIS commonly uses GiST (generalised search tree) index support for spatial predicates. SQLite offers an R*Tree virtual table.\n\nA rectangle test filters candidates and an exact predicate checks the actual distance or geometry.'],
      ['Choose coordinates and units deliberately', 'A spatial reference identifier (SRID) labels a coordinate system. Longitude and latitude are angles, not lengths. The usual system for them is the World Geodetic System 1984, with SRID 4326.\n\nFor PostGIS geography, distance arguments to ST_DWithin are metres. For geometry they use the coordinate system’s units and the two geometries must use the same SRID.\n\nIn ST_MakePoint pass longitude first, latitude second.\n\nSetting an SRID labels data; a transformation changes coordinates.'],
      ['Keep the access path usable', 'Use the index-aware within-distance predicate and a matching indexed type or expression.\n\nIf filtering globally, inspect behaviour near date-line crossings and validate expected cases.\n\nA local planar approximation treats a small area as flat. It needs a map projection that suits the place, and a limit on the error you accept.'],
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
    intuition: 'A diary is written in order of dates, so the first and last date on each page are enough to find a day. If you tuck in letters that arrive months later, those two dates soon span half a year. Then they tell you very little.\n\nMost weather readings arrive in time order. A station returning after a long outage uploads yesterday’s events into storage being written today.',
    conceptFigures: {
      'Separate operational time from event time': ['two-clocks', 'weighted-mean'],
      'Manage retention and cold data': 'rows-or-columns',
    },
    lab: 'lab-db-13',
    labPrompt: 'With no late rows, count the page groups that are read. Then add late rows one at a time and watch the ranges grow. Which wanted times still open few groups?',
    labModelNote: 'One late row is enough to widen the range of its whole group. The query then has to open that group for times it hardly contains.',
    concepts: [
      ['Physical order makes block ranges useful', 'A block range index (BRIN) summarises groups of physically adjacent pages, for example with minimum and maximum time.\n\nA query can skip ranges whose summaries do not overlap its filter. Qualifying ranges still require row rechecks.\n\nCorrelation between event time and physical placement improves skipping. Late or scattered writes can widen summaries and reduce it.'],
      ['Separate operational time from event time', 'Group atmospheric readings by observed time when answering questions about weather, and by received time when monitoring ingest.\n\nDefine a lateness watermark, the boundary before which reported aggregates are treated as complete for a stated policy. Values arriving after it can trigger revision, a separate late correction, or a quality flag.\n\nTrack sample counts as well as sums to merge means correctly.'],
      ['Manage retention and cold data', 'Partition by time when whole-range expiry or time pruning matters.\n\nCompress older data where the engine and workload support it, and bound raw versus aggregate retention.\n\nA transactional row store serves recent mutable records, while a physical columnar store can scan a few measures across many rows efficiently.\n\nMongoDB time-series collections organise measurements around time and metadata, with engine-specific limitations.'],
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
    labPrompt: 'Keep East selected. Compare recall at two and five expansions with the exact top three. At East the full recall needs all nine distances, so nothing is saved. Now try Central with four expansions and West with one. How many of the nine distances does each of them compute?',
    labModelNote: 'The browser uses a fixed single-layer graph to show candidate discovery. Its work count does not represent HNSW timing.',
    intuition: 'You ask people in a village for somebody who looks like the person in your photo. Each one sends you to a neighbour who looks more like it. You arrive quickly without meeting the whole village. You may also miss the best match, who lives in a side street.\n\nA scientist wants historical weather windows with similar patterns, even when individual readings differ.',
    conceptFigures: {
      'Define similarity before indexing': ['feature-distance', 'scale-changes-order'],
      'Explore fewer candidates': 'graph-layers',
      'Measure the query population': 'recall-overlap',
    },
    concepts: [
      ['Define similarity before indexing', 'An embedding represents an item as a list of numbers, called a vector. Here each weather window has two features, temperature and wind-speed offsets from a reference window. For an exact comparison on a common scale, calculate Euclidean distance by subtracting each coordinate from the query coordinate, squaring the differences, adding them and taking the square root.\n\nUse $q=(0,0)$, $A=(0,1)$ and $B=(2,1)$, the signatures in the SQL exercise below. The squared distances are $0^2+1^2=1$ for A and $2^2+1^2=5$ for B. Taking the square roots gives distances 1 and about 2.24, so A ranks first. Ranking every eligible item this way gives the exact baseline.\n\nEach feature’s scale determines how much difference it contributes. If B’s first coordinate is a 2 °C offset, expressing it as 3.6 °F while leaving the second axis fixed raises B’s computed distance to $\\sqrt{3.6^2+1^2}\\approx 3.74$. The weather stayed the same. Put features on chosen comparable scales before scoring and record that choice with the feature definition. Fix eligibility and break ties consistently, for example by ID.'],
      ['Explore fewer candidates', 'An approximate nearest-neighbour search (ANN) looks at fewer candidates to save work.\n\nIt can skip a record that an exact search would return.\n\nHierarchical Navigable Small World (HNSW) connects nearby vectors in several layers. It uses the sparse upper layers to reach a promising area and the denser lower layers to look for matches.\n\nIVFFlat groups vectors into lists and searches selected lists.\n\nHigher candidate budgets can improve recall with more work. Index construction, memory and filter handling can change results.'],
      ['Measure the query population', 'Recall at k is the number of returned exact top-k IDs divided by k when at least k eligible items exist.\n\nCompare identical query and filter sets, record the feature version, and report latency distributions such as the 99th percentile (p99).\n\nA vector index cannot make the embedding scientifically meaningful on its own. pgvector supports exact and approximate search. MongoDB Vector Search availability and controls depend on deployment.'],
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
    intuition: 'A kitchen can have a pan for everything, and each one cooks its dish a little better. Each one also has to be washed, stored and replaced. A cook with one good pan and one good pot gets a long way.\n\nThe platform needs edge buffering, a canonical observation record, monthly statistics and optional pattern exploration. More engines also mean more restoration and reconciliation work.',
    conceptFigures: {
      'Start with the contract': 'data-path',
      'Match the representation to the dominant access': ['two-column-meanings', 'lineage-walk'],
      'Why add a specialised system?': 'one-correction',
    },
    concepts: [
      ['Start with the contract', 'Write down who writes and who reads, and how often. Say which store has the version that counts for each fact. Then note how many rows there are, how fresh they must be, which rules must always hold, and what may fail.\n\nA relational engine is a strong match for joined data with constraints and multi-row rules. PostgreSQL offers server roles, concurrent transactions and extensible types.\n\nSQLite fits embedded local storage with one writer. MongoDB suits bounded nested access patterns and offers transactions on supported deployments.'],
      ['Match the representation to the dominant access', 'A key-value store retrieves by key. Use it for a rebuildable station status cache with expiry and documented staleness.\n\nA graph model treats relationships as explicit edges, useful for variable-depth instrument lineage.\n\nA wide-column store organises sparse rows by partition key with ordered columns or clustering keys within a partition. It suits known targeted access patterns.\n\nA physical columnar analytic store reads selected columns and compresses similar values for scans, useful for multi-year summaries.\n\nThese are two distinct meanings of column-oriented storage.'],
      ['Why add a specialised system?', 'A time-series engine can simplify time windows and retention. A spatial engine adds geographic predicates. A vector index serves similarity candidates.\n\nFirst measure whether the existing engine or an extension satisfies the workload.\n\nEvery additional authoritative copy needs its own access rights, backups, monitoring and comparison with the others. A derived copy needs a way to rebuild it, a limit on how old it may be, and somebody who is responsible for it.'],
    ],
    example: ['Sketch a minimal OpenSky data path', 'A station queues events in local SQLite. The ingest service deduplicates stable keys into authoritative PostgreSQL with a station foreign key. Monthly summaries start as PostgreSQL queries. If scan pressure warrants a derived columnar store, add a checkpointed feed and rebuild from retained records; verify count and time bounds after replay. A bounded calibration report could use relational JSONB until access patterns justify a separate document system.'],
    practice: ['Operations wants to show the latest dashboard value from a cache that can lag 30 s. A calibration decision needs the committed value. Which reads use the cache?', 'Use the cache for the dashboard only if its 30 s lag matches the agreed contract and the UI shows stale state as needed. Route the calibration decision to the authoritative path with the required transaction isolation.'],
    check: ['Which workload best justifies a graph store?', ['A single lookup by station_id', 'Repeated variable-depth traversal of instrument lineage and shared dependencies', 'A simple count per UTC day'], 1, 'Traversal makes relationships first-class query data. Key lookup and fixed-grain aggregation usually need a simpler access path.'],
    sources: [ref('DB-04', 'lectures 6 and 23–24, storage models and distribution'), ref('DB-01', 'ch. 8 and 10–11, complex data and analytics'), ref('DB-08', 'Embedded Data', 'data-modeling/embedding/')],
  }),
];
