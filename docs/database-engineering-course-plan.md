# Database Engineering course plan

## Audience and scope

For STEM professionals who can read a short program and a table, including backend and data engineers. Entry lessons teach SQL from populated OpenSky tables and an expected-output transcript. The left join and vector lessons let learners trace an intermediate result by hand before using the browser labs or database tools. Optional refreshers for trees, hash tables and concurrent execution appear in the lessons where those ideas first matter. PostgreSQL, SQLite, and extension requirements appear with the optional engine exercises. The default audience and no-checkpoint workflow apply. The provided Batch 5 handoffs set scope and ID preferences. Two public academic outlines establish the core. English and SI reporting are used. Temperatures in examples are in degrees Celsius, distances in metres, and event times in whole UTC seconds unless an example explicitly uses a PostgreSQL timestamp with time zone. OpenSky refers to a fictional civil atmospheric-monitoring workspace.

The seven units progress from building the schema to querying it, protecting writes, operating a deployment and choosing a storage system. The study estimate is the sum of lesson minutes plus 60 minutes for seven short reviews and a capstone sketch. Full engine drills and an extended capstone implementation can take longer.

## Sources

Public editions and sections listed below were consulted on 2026-12-03. Book coverage is based on public author material and the course schedule. No clause-level SQL conformance or full-text review of licensed works is asserted.

- **DB-01** · Silberschatz, Korth and Sudarshan, *Database System Concepts*, 7th ed., 2019. [Author chapter slides and contents](https://www.db-book.com/slides-dir/index.html), ch. 1–32. Relational theory, disk organisation, execution, transactions and recovery.
- **DB-02** · Martin Kleppmann, *Designing Data-Intensive Applications*, 1st ed., 2017. [Author site](https://dataintensive.net/), ch. 2–3, 5–7. Handoff background for data models, storage, replication, partitioning and transactions. Implementation claims use public engine docs and CMU.
- **DB-03** · Alex Petrov, *Database Internals*, 2019. [Author site](https://www.databass.dev/), part I. Handoff background for page trees, log-structured storage and recovery. Public CMU notes support the treatment.
- **DB-04** · Carnegie Mellon University, 15-445/645, *Intro to Database Systems*, Fall 2025. [Schedule and lecture materials](https://15445.courses.cs.cmu.edu/fall2025/schedule.html), lectures 1–25.
- **DB-05** · ISO/IEC 9075-2:2023 [Foundation catalogue entry](https://www.iso.org/standard/76584.html) and ISO/IEC 9075-16:2023 [publication listing](https://committee.iso.org/files/live/sites/isoorg/files/news/magazine/ISOupdate/EN/2023/ISOupdate-July-2023.pdf#page=18). Identifies the standard family and property graph part. Public engine manuals support executable SQL syntax.
- **DB-06** · PostgreSQL Global Development Group, *PostgreSQL 17 documentation*. [Data definition](https://www.postgresql.org/docs/17/ddl.html), [queries](https://www.postgresql.org/docs/17/queries.html), [window tutorial](https://www.postgresql.org/docs/17/tutorial-window.html), [JSON types](https://www.postgresql.org/docs/17/datatype-json.html), [page layout](https://www.postgresql.org/docs/17/storage-page-layout.html), [indexes](https://www.postgresql.org/docs/17/indexes.html), [plans](https://www.postgresql.org/docs/17/using-explain.html), [isolation](https://www.postgresql.org/docs/17/transaction-iso.html), [locking](https://www.postgresql.org/docs/17/explicit-locking.html), [system columns](https://www.postgresql.org/docs/17/ddl-system-columns.html), [WAL](https://www.postgresql.org/docs/17/wal-intro.html), [index creation](https://www.postgresql.org/docs/17/sql-createindex.html), [row policies](https://www.postgresql.org/docs/17/ddl-rowsecurity.html), [partitioning](https://www.postgresql.org/docs/17/ddl-partitioning.html), [vacuum](https://www.postgresql.org/docs/17/routine-vacuuming.html), [standbys](https://www.postgresql.org/docs/17/warm-standby.html), [logical replication](https://www.postgresql.org/docs/17/logical-replication.html), [backup and restore](https://www.postgresql.org/docs/17/backup.html), [continuous archiving and recovery](https://www.postgresql.org/docs/17/continuous-archiving.html), [BRIN](https://www.postgresql.org/docs/17/brin.html).
- **DB-07** · SQLite project, *SQLite documentation*. [SELECT](https://www.sqlite.org/lang_select.html), [window functions](https://www.sqlite.org/windowfunctions.html), [foreign keys](https://www.sqlite.org/foreignkeys.html), [STRICT tables](https://www.sqlite.org/stricttables.html), [WITHOUT ROWID](https://www.sqlite.org/withoutrowid.html), [query plans](https://www.sqlite.org/eqp.html), [isolation](https://www.sqlite.org/isolation.html), [WAL](https://www.sqlite.org/wal.html), [online backup](https://www.sqlite.org/backup.html), [R*Tree](https://www.sqlite.org/rtree.html).
- **DB-08** · MongoDB, *MongoDB 8.0 manual*. [Embedding](https://www.mongodb.com/docs/v8.0/data-modeling/embedding/), [validation](https://www.mongodb.com/docs/v8.0/core/schema-validation/), [atomic writes](https://www.mongodb.com/docs/v8.0/core/write-operations-atomicity/), [read preference](https://www.mongodb.com/docs/v8.0/core/read-preference/), [shard key choice](https://www.mongodb.com/docs/v8.0/core/sharding-choose-a-shard-key/), [time series](https://www.mongodb.com/docs/v8.0/core/timeseries-collections/). [MongoDB Vector Search documentation](https://www.mongodb.com/docs/atlas/atlas-vector-search/vector-search-overview/) covers deployment-specific capabilities separately.
- **DB-09** · Berenson, Bernstein, Gray, Melton, E. O’Neil and P. O’Neil, *A Critique of ANSI SQL Isolation Levels*, SIGMOD 1995. [Research publication](https://www.microsoft.com/en-us/research/publication/a-critique-of-ansi-sql-isolation-levels/), phenomena and snapshot isolation.
- **DB-10** · PostGIS Project, *PostGIS Reference*, [ST_DWithin](https://postgis.net/docs/ST_DWithin.html), coordinate systems, the geography metre unit and spatial prefiltering.
- **DB-11** · pgvector contributors, *pgvector README*, [Indexing, query options and filtering](https://github.com/pgvector/pgvector#indexing), exact search, HNSW and IVFFlat.
- **DB-12** · Brian Carlson and contributors, *node-postgres documentation*, [parameterised queries](https://node-postgres.com/features/queries), [transactions](https://node-postgres.com/features/transactions) and [pool sizing](https://node-postgres.com/guides/pool-sizing).

## Coverage map

| Topic | Source and section | Lesson destination |
| --- | --- | --- |
| Database purpose, relations, entities, key and constraint semantics | DB-01 ch. 1–2, 6; DB-04 #01; DB-06 Data Definition; DB-07 Foreign Keys | db-relational-model-constraints |
| Dependencies, normal forms, lossless joins, controlled redundancy | DB-01 ch. 7, 28; DB-02 ch. 2 | db-relational-model-normalization |
| Selection, projection, product, union, difference, joins; SQL bags and NULL | DB-01 ch. 2–4, 27; DB-04 #01–02; DB-07 SELECT | db-sql-joins-aggregates |
| Subqueries, recursive and non-recursive CTEs, windows | DB-01 ch. 3–5, 11; DB-04 #02; DB-05 Foundation (bibliographic); DB-06 Queries and Window Tutorial; DB-07 Window Functions | db-modern-sql-ctes-windows |
| Semistructured fields, JSONB and GIN; data types | DB-01 ch. 8; DB-06 JSON Types; DB-02 ch. 2 | db-jsonb-hybrid-modeling |
| Files, pages, buffer pool, row storage, sorted runs and compaction | DB-01 ch. 12–14; DB-02 ch. 3; DB-03 part I; DB-04 #03–06, #08–09; DB-06 Database Page Layout; DB-07 WITHOUT ROWID | db-storage-pages-btrees-lsm |
| Ordered and hash access, composite/partial/covering indexes and filters | DB-01 ch. 14, 24; DB-04 #07–10 (index trade-offs; latch implementation deferred); DB-06 Indexes; DB-07 Query Plans | db-indexing-strategies-selectivity |
| Sort, aggregation, joins, execution and optimisation; cardinality, buffers, loops | DB-01 ch. 15–16, 22; DB-04 #11–16; DB-06 Using EXPLAIN; DB-07 Query Plans | db-query-planning-explain |
| Transactions, anomalies, isolation and interleavings | DB-01 ch. 17; DB-02 ch. 7; DB-04 #17; DB-06 Transaction Isolation; DB-09 snapshot isolation | db-acid-isolation-anomalies |
| Two-phase locking, deadlocks, snapshots, retry and serializable snapshot isolation | DB-01 ch. 18; DB-04 #18–20; DB-06 Explicit Locking, Transaction Isolation and System Columns; DB-07 Isolation | db-mvcc-locking-ssi |
| WAL, flush, checkpoint and ARIES-style recovery | DB-01 ch. 19; DB-03 part I; DB-04 #21–22; DB-06 WAL Introduction; DB-07 WAL | db-wal-crash-recovery |
| Embedded engine, type enforcement, snapshot readers and serialized writes | DB-07 Isolation, WAL and STRICT Tables | db-sqlite-wal-embedded-patterns |
| Documents, embedding, references, validation and atomic boundary | DB-02 ch. 2; DB-08 Embedding, Schema Validation and Atomic Writes | db-mongodb-document-modeling |
| Compatible schema evolution, validation, batch updates and index rollout | DB-01 ch. 9, 25; DB-06 Data Definition and CREATE INDEX | db-migrations-backup-pitr |
| Restore drills, backup methods, recovery objectives and PITR | DB-06 Backup and Restore and Continuous Archiving; DB-07 Online Backup | db-backup-restore-dr |
| Application integration, pools, ORM, least privilege, bound values and row policies | DB-01 ch. 9, 25; DB-06 Row Security; DB-12 Queries, Transactions and Pool Sizing | db-pooling-security-rls |
| Data integrity, observational quality, reconciliation and provenance | DB-01 ch. 5, 9; DB-06 Data Definition | db-data-integrity-quality |
| Replication, failover and client freshness; system topology | DB-01 ch. 20–21; DB-02 ch. 5; DB-04 #23–24; DB-06 Standbys and Logical Replication; DB-08 Read Preference | db-replication-ha-failover |
| Data placement, routing and fan-out; distributed transaction trade-offs | DB-01 ch. 21–23; DB-02 ch. 6; DB-04 #23–24; DB-06 Table Partitioning; DB-08 Choose a Shard Key | db-partitioning-sharding |
| Vacuum, table and index reuse, freezing, stale statistics | DB-06 Routine Vacuuming and Heap-Only Tuples | db-vacuum-bloat-tuning |
| Spatial bounds and exact geometry | DB-01 ch. 8, 24; DB-07 R*Tree; DB-10 ST_DWithin | db-geospatial-postgis-rtrees |
| Time buckets, retention, late data and BRIN range summaries | DB-04 #06; DB-06 BRIN and Table Partitioning; DB-08 Time Series | db-timeseries-storage-brin |
| Vector metrics, graph/list ANN, recall and filtering | DB-01 ch. 31 (retrieval context only); DB-08 Vector Search; DB-11 Indexing | db-vector-search-hnsw |
| Selection across relational, document, key-value, graph, wide-column and analytic columnar models | DB-01 ch. 8, 10–11; DB-02 ch. 2; DB-04 #06; DB-05 Property Graph Queries (bibliographic) | db-polyglot-architecture-tradeoffs |
| PostgreSQL case study and specialised academic topics | DB-01 ch. 26, 29–30, remaining ch. 31, [online ch. 32](https://www.db-book.com/online-chapters-dir/index.html); DB-04 #25 | Practical PostgreSQL behavior appears across planning, transactions and recovery. The textbook case study’s implementation detail and the wider survey are deferred. |

## Outline

### Foundations

Design an observation schema, query it and inspect the work behind the result.

#### Relational modelling and SQL

| Lesson ID | Title | Minutes | Earlier prerequisites | Media |
| --- | --- | ---: | --- | --- |
| db-relational-model-constraints | Relations, keys and constraints | 20 | — | 4 figures |
| db-relational-model-normalization | Normalise a telemetry export | 19 | db-relational-model-constraints | 4 figures |
| db-sql-joins-aggregates | Relational operations, joins and aggregates | 23 | db-relational-model-constraints | 4 figures + LAB-DB-05 |
| db-modern-sql-ctes-windows | Subqueries, common table expressions and windows | 20 | db-sql-joins-aggregates | 3 figures + LAB-DB-06 |
| db-jsonb-hybrid-modeling | Relational columns and JSONB | 14 | db-modern-sql-ctes-windows | 4 figures |

#### Storage, indexes and execution

| Lesson ID | Title | Minutes | Earlier prerequisites | Media |
| --- | --- | ---: | --- | --- |
| db-storage-pages-btrees-lsm | Pages, B+ trees and sorted runs | 18 | db-relational-model-constraints | 5 figures + LAB-DB-01 |
| db-indexing-strategies-selectivity | Choose an index for a query | 18 | db-storage-pages-btrees-lsm, db-sql-joins-aggregates, db-jsonb-hybrid-modeling | 6 figures + LAB-DB-01 |
| db-query-planning-explain | Read and troubleshoot execution plans | 22 | db-indexing-strategies-selectivity | 4 figures + LAB-DB-02 |

### Applied

Protect changes from concurrency, interruptions and incompatible clients.

#### Transactions and crash recovery

| Lesson ID | Title | Minutes | Earlier prerequisites | Media |
| --- | --- | ---: | --- | --- |
| db-acid-isolation-anomalies | Transactions and isolation anomalies | 22 | db-sql-joins-aggregates | 5 figures + LAB-DB-03 |
| db-mvcc-locking-ssi | Row versions, locks and transaction retries | 20 | db-acid-isolation-anomalies, db-storage-pages-btrees-lsm | 4 figures + LAB-DB-03 |
| db-wal-crash-recovery | Write-ahead logging and crash recovery | 18 | db-storage-pages-btrees-lsm, db-acid-isolation-anomalies | 3 figures + LAB-DB-07 |

#### Embedded and document databases

| Lesson ID | Title | Minutes | Earlier prerequisites | Media |
| --- | --- | ---: | --- | --- |
| db-sqlite-wal-embedded-patterns | SQLite at the monitoring station | 16 | db-wal-crash-recovery, db-mvcc-locking-ssi | 3 figures |
| db-mongodb-document-modeling | Model bounded documents in MongoDB | 16 | db-jsonb-hybrid-modeling, db-acid-isolation-anomalies | 3 figures |

#### Schema changes, access and recovery

| Lesson ID | Title | Minutes | Earlier prerequisites | Media |
| --- | --- | ---: | --- | --- |
| db-migrations-backup-pitr | Compatible schema migrations | 18 | db-indexing-strategies-selectivity, db-wal-crash-recovery | 4 figures |
| db-backup-restore-dr | Backups, restore and disaster recovery | 19 | db-wal-crash-recovery, db-migrations-backup-pitr | 3 figures |
| db-pooling-security-rls | Data access, pooling and defensive controls | 20 | db-mvcc-locking-ssi, db-query-planning-explain | 4 figures + LAB-DB-08 |
| db-data-integrity-quality | Integrity and observation quality | 15 | db-sql-joins-aggregates, db-migrations-backup-pitr | 3 figures |

### Advanced

Reason about data placement, specialised workloads and the cost of operating multiple stores.

#### Replication, placement and maintenance

| Lesson ID | Title | Minutes | Earlier prerequisites | Media |
| --- | --- | ---: | --- | --- |
| db-replication-ha-failover | Replication, read freshness and failover | 20 | db-wal-crash-recovery, db-backup-restore-dr | 3 figures + LAB-DB-09 |
| db-partitioning-sharding | Partitioning and horizontal sharding | 19 | db-indexing-strategies-selectivity, db-replication-ha-failover | 3 figures + LAB-DB-10 |
| db-vacuum-bloat-tuning | Diagnose PostgreSQL version buildup | 18 | db-mvcc-locking-ssi, db-query-planning-explain | 3 figures + LAB-DB-11 |

#### Specialised data workloads

| Lesson ID | Title | Minutes | Earlier prerequisites | Media |
| --- | --- | ---: | --- | --- |
| db-geospatial-postgis-rtrees | Spatial filtering and distance | 16 | db-indexing-strategies-selectivity | 4 figures + LAB-DB-12 |
| db-timeseries-storage-brin | Time-series ingestion, rollups and retention | 16 | db-modern-sql-ctes-windows, db-partitioning-sharding | 4 figures + LAB-DB-13 |
| db-vector-search-hnsw | Vector similarity and approximate search | 21 | db-indexing-strategies-selectivity | 4 figures + LAB-DB-04 |
| db-polyglot-architecture-tradeoffs | Choose a database by workload and guarantees | 20 | db-backup-restore-dr, db-pooling-security-rls, db-data-integrity-quality, db-mongodb-document-modeling, db-timeseries-storage-brin, db-vector-search-hnsw, db-geospatial-postgis-rtrees | 4 figures |

## Figures

All 91 drawings live in `figures/modeling.jsx`, `storage.jsx`, `transactions.jsx`, `operations.jsx`, `scale.jsx` and `specialties.jsx`, with titles and captions in `content/diagrams.js`. They reuse the station and observation tables of the SQL fixture. Row counts, join results, window means, page counts and distances come from the lab models or from the numbers in the lesson text. Any other data is described as an example in its caption. `parts.jsx` records the one meaning that each colour has in this course.

## Labs

| Handoff and manifest IDs | Lessons, controls and opening state | Meaning and scope |
| --- | --- | --- |
| LAB-DB-01, `lab-db-01` | Storage and indexing. Rows (1,000) and one key or a range of 400 keys. Storage opens with one key and compares sorted runs. Indexing opens with a range and compares a hash index. | Computes packed tree levels and page visits from 200 entries per leaf and 100 children per internal page. Draws the path through the tree beside four overlapping runs or five hash buckets. Omits page splits, physical I/O and compaction scheduling. |
| LAB-DB-02, `lab-db-02` | Query planning. Predicate (computed), broad match, index (available) and outdated statistics. | Chooses between a table scan and an index scan with disclosed cost units on one million rows. Draws the plan, both costs and the pages read. Omits expression indexes, bitmap scans and other alternatives. |
| LAB-DB-03, `lab-db-03` | Isolation (Repeatable Read) and MVCC (Serializable). Previous and next step. | Replays two station pauses on two lifelines with a lamp for each station. Shows pending writes, committed coverage and a scripted abort and retry. Does not implement engine conflict detection. |
| LAB-DB-04, `lab-db-04` | Vector search. Query (East) and expansion budget (2). | A connected, single-layer graph over nine 2D points. Draws the followed links, the returned points and the exact top three. Separate from a production HNSW implementation. |
| LAB-DB-05, `lab-db-05` | Joins. Inner join, cutoff 120 s and, for a left join, the place of the time test. | Draws the matches as lines and the joined rows as a table before grouping. Separates a supplied NULL from a reading that arrived without a temperature. |
| LAB-DB-06, `lab-db-06` | Windows. RANGE or ROWS, frame of 300 s, third reading at 480 s. | Trailing mean over three readings of station A. The reading on the edge at 180 s leaves the frame when the third reading moves to 481 s. |
| LAB-DB-07, `lab-db-07` | Crash recovery. Moment (3 of 6), power cut and an answer before the flush. | Follows two updates through memory, log and data file and computes what readers see after a restart. Omits full-page images, group commit and log segments. |
| LAB-DB-08, `lab-db-08` | Pooling. Connections (2) and holding time (40 ms). | Ten requests arrive every 10 ms and wait in order for a free connection. |
| LAB-DB-09, `lab-db-09` | Replication. Acknowledgement (primary only), time (6 s), one-way delay (0.5 s) and replay time (1.5 s). | One commit a second. Shows what is committed, answered, stored and readable, and which answered changes a failover would lose. |
| LAB-DB-10, `lab-db-10` | Sharding. Placement (time), machines (4) and writes of station A (10 a minute). | Eight stations with a capacity of 100 writes a minute for each machine. The hash is a teaching function. |
| LAB-DB-11, `lab-db-11` | Version build-up. Minutes (6), long report from minute 2 and vacuum. | Three rows replaced once a minute on pages with six places. Omits HOT updates, fill factor and autovacuum thresholds. |
| LAB-DB-12, `lab-db-12` | Spatial search. Radius (5 km) and centre. | Thirteen stations in four index boxes on a flat map. Counts opened boxes, candidates in the square and matches in the circle. |
| LAB-DB-13, `lab-db-13` | BRIN. Late rows (0) and start of the wanted 15 s (125 s). | Six ranges of 120 one-second rows. A late row widens the stored minimum of the range that receives it. |

Notation in the reference sheet uses (s=m/n), where (m) and (n) are matching and total row counts, and (r_k=|A_k∩E_k|/k), where (A_k) and (E_k) are returned and exact top-k ID sets at the same filter and metric. Counts are dimensionless. Event and receipt times use the suffix `_s`, and temperature uses `_c` in °C. Log positions are illustrative ordering positions, with no direct time conversion.

## Handoff decisions

- Retained all 20 proposed lesson IDs and the four proposed lab IDs in lowercase. Added `db-relational-model-constraints`, `db-sql-joins-aggregates`, `db-backup-restore-dr` and `db-data-integrity-quality`, plus `LAB-DB-05` for joins. The inherited `db-migrations-backup-pitr` retains its proposed ID and teaches compatible migrations, with a separate dedicated recovery lesson. Reorganised the units around seven distinct assessment points and moved document storage before scaling.
- Used the locally installed PostgreSQL 17 family and 8.0 MongoDB documentation. SQL:2023 identifies the standard family. Engine documentation, fixture tests and the versioned runtime observations support SQL behaviour. No PostgreSQL 19 or MongoDB 9 behaviour is inferred.
- Used a four-row relational fixture, a deterministic 100,000-row PostgreSQL plan fixture, and smaller, independent browser models. The proposed million-row fixture was unnecessary for the query contrast. No engine timing or target recall comes from the interactive models. Index access replaces animated insert/compaction, the plan lab focuses on one scan choice, and the vector lab illustrates a single-layer search rather than simulating HNSW.
- The course estimate is 508 minutes, including 448 lesson minutes. It covers the core route, short checks, reviews and a capstone sketch. The full deployment and benchmark work suggested by the handoff is outside that estimate.
- Registry and cross-course preparation, integrated browser checks, and bundle comparisons belong to the integration lead. The course assumes programming and reading tables, and teaches SQL syntax at entry. Linked preparation can support architecture, concurrency, distributed placement and networking without becoming mandatory.

## Validation and review record

| Check | Evidence and scope |
| --- | --- |
| Author review, 2026-12-03 | Checked all lesson and assessment IDs, key reasoning, fixture results, figure labels, model limits, citations and ownership. Applied Radar’s three-concept, two-practice entry pacing as calibration from `what-is-radar` and `how-an-echo-measures-distance`; used the explicit assumptions and worked engineering reasoning of `pulse-echo` and `iq-phasors-spectra` for advanced lessons. |
| Course model and catalog | Seven focused Node tests passed, including the catalog index, source-map and prerequisite alignment, one test per interactive model, and SQLite CLI fixture queries and constraint failures. The full worktree suite passed 223 tests. |
| Visual rebuild, 2026-12-24 | All 91 drawings and 13 labs were rendered and inspected at 1280 px light, 375 px light and 320 px dark. No label problems were found at those sizes or with wide letters. Node tests check the lab models, and Chromium checks every lab at its low, middle and high settings. |
| Production compilation | The baseline app build passed with existing chunk-size and dependency directive warnings. A Vite build using the course as its own entry compiled the manifest, lazy illustrations, labs and Sources view before registry integration. |
| PostgreSQL SQL examples | Disposable PostgreSQL 17.12 database ran the schema, join, missing and recursive queries, numeric RANGE window, quality report, JSONB with GIN, composite lookup, migration, metadata queries, minute buckets and partition creation. The defensive reader policy returned only A; the parameter-bound correction returned B once; logical dump/restore brought back four observations. |
| PostgreSQL plan drill | On the supplied 100,000-row fixture, the computed predicate produced Seq Scan, the direct range produced Index Only Scan. Both returned 100 rows with one loop. Estimates and buffers are version-, cache- and data-dependent. |
| VER-05 · isolation | PostgreSQL 17.12 local two-session experiment. Both reads returned 2. Repeatable Read permitted both commits and left 0 reporting. Serializable produced one 40001 and left 1 reporting. The abort victim and timing depend on the schedule. PostgreSQL 19 remains outside the runtime check. |
| VER-06 · SQLite | SQLite CLI 3.54.0 ran the STRICT/WAL creation example and returned SEARCH in EXPLAIN QUERY PLAN for the station/time predicate. SQLite 3.54.1 via Python ran a two-connection WAL snapshot and separate competing writer, which returned SQLITE_BUSY. An existing reader saw one row through the writer commit and a new read saw two. |
| VER-07 · MongoDB | Confirmed supported replica set/sharded cluster topology and standalone limits against the MongoDB 8.0 manual’s [Transaction Production Considerations](https://www.mongodb.com/docs/v8.0/core/transactions-production-consideration/). A local MongoDB Community 8.0.38 standalone accepted the bounded calibration report and rejected nine diagnostics with document-validation error 121. An isolated development replica set committed two related document updates. MongoDB Vector Search, PostGIS and pgvector coverage uses documentation. |
| Additional operational evidence | A local PostgreSQL 17.12 point-in-time recovery drill restored two observation IDs from a physical base backup and archived WAL to a restore point before a deletion. The primary’s post-deletion count was zero. The earlier logical restore remains a separate check. Crash injection, multi-node failover, live workload tuning and HNSW benchmarking remain design or interpretation exercises. Plan counts and model traces should not be extrapolated to performance targets. |
| Browser integration | Chromium passed all five course experience checks and the write-skew and Serializable retry replay. The course experience checks cover all 24 lesson routes and their media at 320 and 1280 px in both themes. |
| Independent technical review, 2026-12-03 | A separate Codex Sol reviewer recalculated the five lab results, reviewed 42 scored items, checked figure labels and reproduced the SQL results and scan paths on PostgreSQL 17.12. Integration added a SQL guard and reran the exact example. Repeatable Read left zero stations active, while Serializable rejected one transaction and its retry changed zero rows. The strict SQLite fixture now rejects text and fractional seconds. The access-control snippets now specify separate fresh fixtures and the replay guidance calls for a fresh snapshot after the applicable barrier. |
| Independent instructional review, 2026-12-03 | The same independent reviewer checked lesson order, assessment alignment, practice and source coverage. The unit reviews now ask linked questions about shared cases, the plan and vector prompts expose the intended contrasts, and the PostgreSQL textbook case study has an explicit coverage disposition. Human subject-matter expert approval is pending. |

## Future candidates

- Isolation protocol implementation, index latching and distributed query and commit algorithms. This course uses their practical consequences; the implementation merits a dedicated systems module.
- A full clustered PostgreSQL failover and archived-WAL recovery exercise. It needs multiple isolated engine instances, a persistent archive and timed restore evidence.
- Columnar warehouse and lakehouse operations, object databases, XML, information retrieval and blockchain databases. These have separate access and operational models beyond the central course.
- Graph engine internals, SQL/PGQ syntax, and specialised geospatial and HNSW performance studies. Teach these with representative data and a configured runtime.
- CMU’s final review and systems survey. Covered ideas appear in the core lessons; the wider survey remains outside the course.

## Excluded topics

- Offensive database exploitation and access-control bypass.
