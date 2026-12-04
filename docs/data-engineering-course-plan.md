# Data Engineering course plan

## Audience and scope

Data Engineering (`data-engineering`) belongs to Modeling & data science. The default audience is STEM practitioners, including software engineers learning to deliver trustworthy data products. Entry preparation is reading basic Python, working with files and understanding simple Structured Query Language (SQL) selections and joins. Foundations provides the models and terms needed for later sections. Applied assumes the learner can specify keys and follow an ordered trace. Advanced assumes the learner can interpret a run log, reason about retries and compare deployment constraints. All browser exercises use synthetic temperature monitoring records. Use SI quantities and international English. The course brief’s default scope is the shared introductory core followed by recurring engineering applications. No additional exclusions are needed for this civilian scenario. The review checkpoint defaults to continuous implementation.

The same monitoring network progresses from a station catalogue and hourly uploads to a product that survives evolution, late arrivals and failures. Provide optional preparation references through integration for Database Engineering (queries, joins and transactions), Distributed Systems (failure, ordering and delivery), Computer Networking (connections and flow), DevSecOps & CI/CD (reproducible delivery and least privilege), AI and Machine Learning (features and leakage), and Scientific & High-Performance Computing (partitioned work and scientific I/O). Teach the pipeline-specific contract in this course. Leave deeper engine internals, model fitting and numerical methods with those courses.

Editorial workload is 930 minutes. Budget 570 minutes for 19 lessons at 30 minutes each including practice, 140 minutes for seven unit tasks and 220 minutes for the project. External tool installation and cluster queues vary independently.

## Source inventory

Accessed 2026-12-04 unless indicated otherwise. “Inspected” describes the public material used. Chapters without open text are mapped using publisher-provided contents.

| Key | Authority and precise material | Access |
| --- | --- | --- |
| Berkeley | UC Berkeley School of Information, DATASCI 204, *Applied Data Engineering*, catalogue course description, preparation and student learning outcomes 1–8. | Inspected [catalogue entry](https://undergraduate.catalog.berkeley.edu/courses/1685541/overview-aoYks). A detailed syllabus is identified through the placement guide but was inaccessible. |
| RH | Joe Reis and Matt Housley, *Fundamentals of Data Engineering*, O’Reilly, first edition, June 2022, ISBN 9781098108298, chapters 1–11 and appendices A–B. | Inspected [publisher’s table of contents and index preview](https://www.oreilly.com/library/view/fundamentals-of-data/9781098108298/ix01.html). Full chapters require access. |
| CMU | Carnegie Mellon University, 15-445/645, *Intro to Database Systems*, Fall 2025. The course focuses on database system design and implementation. | Inspected the [syllabus objectives](https://15445.courses.cs.cmu.edu/fall2025/syllabus.html), [schedule topics and assigned reading ranges](https://15445.courses.cs.cmu.edu/fall2025/schedule.html), and specified sections of the ten public lecture-note PDFs linked below. Textbook chapter ranges come from the schedule. Videos, assignments, projects and the assigned textbook chapters were outside this review. |
| Kimball | Ralph Kimball and Margy Ross, *The Data Warehouse Toolkit*, third edition techniques companion, 2013, Fundamental Concepts and Basic Fact and Dimension Table Techniques. | Inspected [techniques index](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/) and [four-step process](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/four-4-step-design-process/). |
| SI | Bureau International des Poids et Mesures, *SI Brochure*, ninth edition, 2026 update, p. 130, Celsius and thermodynamic temperatures. | Inspected [brochure](https://www.bipm.org/en/publications/si-brochure). |
| Lakehouse | Michael Armbrust, Ali Ghodsi, Reynold Xin and Matei Zaharia, *Lakehouse: A New Generation of Open Platforms that Unify Data Warehousing and Advanced Analytics*, CIDR 2021. | Inspected [proceedings abstract](https://www.vldb.org/cidrdb/2021/lakehouse-a-new-generation-of-open-platforms-that-unify-data-warehousing-and-advanced-analytics.html) and [architecture section](https://15721.courses.cs.cmu.edu/spring2024/papers/01-modern/armbrust-cidr21.pdf#page=2). |
| Python | Python Software Foundation, Library Reference, `json`, particularly `loads` and decoding numbers. | Inspected [JSON encoder and decoder](https://docs.python.org/3/library/json.html). |
| Parquet | Apache Parquet, *File Format*, file layout diagram, metadata and data page compression links. | Inspected [file format](https://parquet.apache.org/docs/file-format/). |
| Avro | Apache Avro specification 1.12.0, Records and Schema Resolution. | Inspected [schema resolution](https://avro.apache.org/docs/1.12.0/specification/#schema-resolution). |
| Arrow | Apache Arrow 26.0.1 documentation, Columnar Format specification v1.5, physical layout and inter-process communication (IPC). | Inspected [columnar format](https://arrow.apache.org/docs/format/Columnar.html). |
| DuckDB | DuckDB, *Reading and Writing Parquet Files*, Partial Reading and reader options, plus Hive Partitioning. | Inspected [Parquet reader](https://duckdb.org/docs/data/parquet) and [Hive partitioning](https://duckdb.org/docs/current/data/partitioning/hive_partitioning). |
| Iceberg | Apache Iceberg table specification, *Overview*, *Optimistic Concurrency* and *Table Metadata*. | Inspected [table specification](https://iceberg.apache.org/spec/#overview). |
| dbt | dbt Labs, resource data tests and contract configuration. | Inspected [data tests](https://docs.getdbt.com/reference/resource-properties/data-tests) and [model contracts](https://docs.getdbt.com/reference/resource-configs/contract). |
| Debezium | Debezium 3.3 PostgreSQL connector, *Snapshots*, *Change events* and source log positions. | Inspected [connector documentation](https://debezium.io/documentation/reference/3.3/connectors/postgresql.html#postgresql-snapshots). |
| Kafka | Apache Kafka 4.1 Design, *Message Delivery Semantics*. KafkaProducer Java API 4.1.2 transaction methods and KafkaConsumer Java API 4.1.2 positions. | Inspected [design boundaries and worker recovery](https://kafka.apache.org/41/design/design/#message-delivery-semantics), [`sendOffsetsToTransaction` and transaction completion methods](https://kafka.apache.org/41/javadoc/org/apache/kafka/clients/producer/KafkaProducer.html), and [consumer offset semantics](https://kafka.apache.org/41/javadoc/org/apache/kafka/clients/consumer/KafkaConsumer.html). |
| Spark-S | Apache Spark 4.0.1 *Structured Streaming Programming Guide*, event-time windows, semantic guarantees, deduplication, output modes and `foreachBatch`. | Inspected [streaming APIs](https://spark.apache.org/docs/4.0.1/streaming/apis-on-dataframes-and-datasets.html). |
| Spark-P | Apache Spark 4.0.1 *SQL Performance Tuning*, join strategies, partition sizing and Adaptive Query Execution. | Inspected [performance tuning](https://spark.apache.org/docs/4.0.1/sql-performance-tuning.html). |
| Airflow | Apache Airflow 3.1.0 *Dag Runs*, Data Interval, Catchup and Backfill. | Inspected [DAG runs](https://airflow.apache.org/docs/apache-airflow/3.1.0/core-concepts/dag-run.html). |
| Dagster | Dagster documentation, *Assets*, design, dependency and check guides. | Inspected [asset guides](https://dagster.io/docs/guides/build/assets). |
| Lineage | OpenLineage 1.55.0 *Object Model*, Run, Job, Dataset and facets. W3C Recommendation 30 April 2013, PROV-DM §2.1. | Inspected [OpenLineage object model](https://openlineage.io/docs/spec/object-model/) and [PROV data model](https://www.w3.org/TR/prov-dm/#section-prov-overview). |
| SRE | Google, *The Site Reliability Workbook*, ch. 2 *Implementing SLOs*. | Inspected [indicator definitions and data processing examples](https://sre.google/workbook/implementing-slos/). |
| Feast | Feast v0.43 documentation, *Point-in-time joins*, historical retrieval and time-to-live. | Inspected [point-in-time joins](https://docs.feast.dev/v0.43-branch/getting-started/concepts/point-in-time-joins). |
| CF | Climate and Forecast Metadata Conventions 1.12, §§4.4, 5.6 and 9, time coordinate, grid mapping and discrete sampling geometry. | Inspected [time-coordinate material](https://cfconventions.org/cf-conventions/DOI/cf-conventions.pdf#page=42) and [conformance requirements](https://cfconventions.org/cf-conventions/DOI/conformance.html). |
| Slurm | SchedMD, `sbatch` manual, DESCRIPTION and dependencies. | Inspected [batch submission](https://slurm.schedmd.com/sbatch.html). |

## Coverage map

The Berkeley catalogue supplies the published outcomes, and the Reis–Housley textbook supplies a lifecycle cross-check. The independent CMU syllabus checks the database topics that underpin the pipeline. Supporting specifications supply behaviour for named implementations.

| Reference topic | Lesson destinations or scope decision |
| --- | --- |
| Berkeley outcome 1, lifecycle for analytics, modelling and deployment | `de-workloads`, `de-features`, `de-platforms` |
| Berkeley outcome 2, ingestion from APIs, files, databases and streams | `de-ingestion`, `de-cdc-logs` |
| Berkeley outcome 3, data types and models for scale | `de-records`, `de-dimensional`, `de-scientific` |
| Berkeley outcome 4, reproducible transformation and normalisation | `de-transforms`, `de-orchestration` |
| Berkeley outcome 5, source integration, joins, schema and quality | `de-transforms`, `de-schema`, `de-quality` |
| Berkeley outcome 6, scalable analytics and machine learning storage | `de-platform-storage`, `de-columnar`, `de-features` |
| Berkeley outcome 7, infrastructure and tool selection | `de-distributed`, `de-platforms` |
| Berkeley outcome 8, reliable machine learning inputs | `de-quality`, `de-features` |
| RH ch. 1, role, maturity, collaborators and lifecycle | `de-workloads`, `de-platforms`. Organisational maturity models deferred. |
| RH ch. 2, lifecycle and cross-cutting responsibilities | `de-workloads`, `de-ingestion`, `de-orchestration`, `de-lineage`, `de-reliability` |
| RH ch. 3, architecture, failures, scaling, coupling, event-driven design, stores | `de-workloads`, `de-platform-storage`, `de-cdc-logs`, `de-event-time`, `de-platforms`. Data mesh organisation and named framework comparisons are deferred. |
| RH ch. 4, location, cost, interoperability and operation | `de-platforms`, `de-distributed`, `de-orchestration`. Blockchain variants and managed-service product comparisons are deferred. |
| RH ch. 5, generation, files, interfaces, operational/analytical sources, logs, clocks | `de-workloads`, `de-records`, `de-ingestion`, `de-cdc-logs`, `de-event-time` |
| RH ch. 6, storage media and abstractions, partitioning, sharing, retention, catalogue | `de-platform-storage`, `de-columnar`, `de-lineage`, `de-platforms`. Device and storage-engine internals stay with Database Engineering and Linux. |
| RH ch. 7, bounded/unbounded ingestion, extraction, migration, schema, delay, replay | `de-ingestion`, `de-schema`, `de-cdc-logs`, `de-event-time`, `de-delivery`. Special-purpose transports and electronic data interchange are deferred. |
| RH ch. 8, queries and optimisation, models, batch/stream transformation | `de-dimensional`, `de-transforms`, `de-event-time`, `de-distributed`. Query federation and specialised optimizer internals are deferred. |
| RH ch. 9, serving data for analytics and machine learning, product trust and access | `de-dimensional`, `de-features`, `de-scientific`, `de-lineage`. Reverse ETL is introduced in scope at `de-workloads`; connector delivery and semantic layers are deferred. |
| RH ch. 10, least privilege, backup, access and logging | `de-lineage`, `de-reliability`, `de-platforms`. Full identity, patching and network design remain preparation. |
| RH ch. 11, streaming analytics and feedback | `de-event-time`, `de-features`, `de-platforms`. Forecasts and organisational predictions are deferred. |
| RH appendix A, serialisation and compression | `de-records`, `de-columnar`, `de-schema` |
| RH appendix B, cloud topology, locality, egress | `de-platforms`. Detailed cloud networking remains preparation. |
| Kimball, grain, facts, dimensions, stars and snowflakes | `de-dimensional`, `de-transforms` |
| Named technology boundaries and application extensions | `de-columnar`, `de-schema`, `de-cdc-logs`, `de-event-time`, `de-delivery`, `de-orchestration`, `de-distributed`, `de-quality`, `de-lineage`, `de-reliability`, `de-features`, `de-scientific`, `de-platforms` |

### CMU lecture and reading cross-check

Assigned readings refer to *Database System Concepts*, seventh edition, as listed by CMU. The links point to the specific lecture notes used to check overlap. Remaining lecture entries are scope decisions based on schedule topics. Fieldbook’s Database Engineering course provides the database-specific treatments named here. CMU’s database focus leaves ingestion contracts, stream watermarks, pipeline orchestration and governance to the other references in this plan.

| CMU lecture and assigned reading | Inspected topic and Fieldbook destination |
| --- | --- |
| [01 Relational model and algebra](https://15445.courses.cs.cmu.edu/fall2025/notes/01-relationalmodel.pdf), chs. 1–2 | Notes §4 distinguishes primary keys, foreign keys and constraints. `de-dimensional` uses identity and grain, and `de-quality` checks uniqueness and relationships. Relational algebra and normalization are deferred to Database Engineering. |
| [02 Modern SQL](https://15445.courses.cs.cmu.edu/fall2025/notes/02-modernsql.pdf), chs. 3–5 | Notes §4 groups an explicit join before computing `AVG`. `de-transforms` applies the same operations to accepted observations and tests join cardinality. Database Engineering owns the deeper SQL treatment. |
| 03–05 Storage and memory management, §§12.1–12.4, 13.2–13.5, 14.8.1 and 24.2 | Schedule topics on pages, storage and memory management are deferred to Database Engineering’s storage module. Buffer-pool implementation is beyond this pipeline course. |
| [06 Storage models and compression](https://15445.courses.cs.cmu.edu/fall2025/notes/06-storage3.pdf), §§11.2 and 13.6 | Notes §§1–3 contrast transactional and analytical access, row and column layouts, and compression. `de-workloads` and `de-columnar` apply those choices to station edits and projected scans. The hybrid page layout and database codec internals are deferred. |
| 07–10 Hash tables, indexes, filters and index concurrency, §§14.1–14.5, 18.10.2, 24.1 and 24.5 | Schedule topics are deferred to Database Engineering’s storage and transaction modules. The pipeline course does not implement access methods. |
| [11 Sorting and aggregation](https://15445.courses.cs.cmu.edu/fall2025/notes/11-sorting.pdf) and [12 Joins](https://15445.courses.cs.cmu.edu/fall2025/notes/12-joins.pdf), §§15.4–15.6 | Notes 11 §3 distinguishes sort and hash grouping. Notes 12 §2 defines output per matching pair. `de-transforms` checks join expansion and grouped counts and means. `de-distributed` connects grouping and joining by key to pipeline shuffles. Engine operator implementations are deferred to Database Engineering’s query-planning treatment and further study. |
| 13–16 Query execution and optimization, §§15.1–15.3, 15.7 and chs. 16 and 22 | Schedule topics on engine execution and optimization are deferred to Database Engineering’s execution-plan lesson. `de-distributed` covers pipeline stage costs and skew. |
| [17 Concurrency control theory](https://15445.courses.cs.cmu.edu/fall2025/notes/17-concurrencycontrol.pdf) and 18–20 Locking, timestamps and multiversion concurrency, ch. 18 | Notes 17 §§3–4 define atomicity and commit or abort. `de-delivery` uses that boundary when reasoning about retries. Isolation algorithms and anomalies are deferred to Database Engineering’s transaction lessons. |
| [21 Database logging](https://15445.courses.cs.cmu.edu/fall2025/notes/21-logging.pdf) and [22 Database crash recovery](https://15445.courses.cs.cmu.edu/fall2025/notes/22-recovery.pdf), §§19.1–19.9 | Notes 21 §6 explains write-ahead logging and notes 22 §5 describes analysis, redo and undo. `de-cdc-logs` starts from a connector’s exposed snapshot and change positions. Engine logging, checkpoints and recovery are deferred to Database Engineering’s write-ahead logging lesson. |
| [23 Distributed databases I](https://15445.courses.cs.cmu.edu/fall2025/notes/23-distributed1.pdf) and [24 Distributed databases II](https://15445.courses.cs.cmu.edu/fall2025/notes/24-distributed2.pdf), §§20.4–20.5, 20.7, 22.9, 23.1–23.4 and ch. 21 | Notes 23 §4 discusses partition keys and load balance. Notes 24 §§2 and 4 discuss atomic commit and contrast broadcast with shuffle joins. `de-distributed` applies partitioning and join choices to pipeline costs, and `de-delivery` scopes atomic effects to Kafka or a cooperating sink. Database sharding and replication are deferred to Database Engineering. Two-phase commit and consensus mechanics are deferred to Distributed Systems. |
| 25 Final review and additional database systems topics | Schedule lists a wrap-up without an assigned chapter. No separate pipeline objective. |

## Outline

Foundations traces a sensor record to a useful analytical table. Applied makes the pipeline repeatable under schema change, failure and distributed execution. Advanced defines trustworthy releases and serves them to specialist consumers on suitable infrastructure. Each unit title states the object of its assessment and the outcome specifies the evidence to produce.

| Group and unit | Lesson ID and outcome | Backward preparation | Visual |
| --- | --- | --- | --- |
| Foundations · Workloads and sources (`workloads-and-sources`), trace capture to delivery | `de-workloads` distinguish operational writes from analytical scans and draw the lifecycle. | Entry | Source → raw → curated → consumers diagram |
| Same unit | `de-records` choose representations for sensor metadata, nested readings and inspection images. | Workloads | Three representations figure |
| Same unit | `de-ingestion` choose a snapshot, incremental batch or stream and locate ETL/ELT boundaries. | Records | Pipeline lab |
| Foundations · Analytical stores and models (`analytical-models`), defend a serving shape | `de-platform-storage` explain what marts, warehouses, lakes and lakehouses store and commit. | Ingestion | Table metadata and snapshot figure |
| Same unit | `de-dimensional` declare fact grain and compare a star and snowflake join. | Platform storage | Fact/station/site figure |
| Applied · Storage and transformation contracts (`storage-contracts`), read both versions and reconcile inputs | `de-transforms` standardise units, deduplicate and join without silently multiplying facts. | Dimensional, ingestion | Pipeline lab |
| Same unit | `de-columnar` choose file and memory representations and reason about partition skipping. | Transforms, platform storage | Row group and chunk figure |
| Same unit | `de-schema` test old/new reader and writer directions and a semantic unit change. | Columnar, transforms | Schema lab |
| Applied · Change and time (`change-and-time`), trace a late and repeated edit | `de-cdc-logs` replay a consistent snapshot and keyed changes, including deletes. | Schema, ingestion | Snapshot/log handoff figure |
| Same unit | `de-event-time` predict window membership and reason about watermark limits. | CDC and logs | Event timeline lab |
| Same unit | `de-delivery` use a stable write identity and scope Kafka transaction guarantees. | CDC and logs, event time | Replay lab |
| Advanced · Execution and operation (`execution-and-operation`), recover an interval and find the bottleneck | `de-orchestration` schedule a dependency graph, backfill and publish safely after retry. | Delivery, transforms | Interval/dependency figure |
| Same unit | `de-distributed` identify a shuffle and diagnose skew before choosing parallel execution. | Columnar, orchestration | Key routing figure |
| Advanced · Trusted releases (`trusted-releases`), provide error evidence and stewardship | `de-quality` reconcile outcomes and apply contract and data tests. | Schema, transforms | Pipeline lab |
| Same unit | `de-lineage` link provenance, catalogue ownership and access decisions to a release. | Quality, orchestration | Job/run/dataset figure |
| Same unit | `de-reliability` distinguish liveness, lag, freshness, completeness and on-time delivery. | Quality, lineage, event time | Failure diagnosis table in prose |
| Advanced · Downstream products and infrastructure (`downstream-products`), defend a portable deployment choice | `de-features` design a point-in-time-safe feature and version the training extract. | Reliability, dimensional | Observation/availability example in prose |
| Same unit | `de-scientific` publish time-series, grid and station records with coordinate and quality metadata. | Columnar, lineage | Comparison table in prose |
| Same unit | `de-platforms` compare cloud, on-premises, restricted and HPC operation under cost and policy constraints. | Distributed, reliability, features, scientific | Decision matrix in prose |

## Labs and verification

| Lab and controls | Independent verification and model boundary |
| --- | --- |
| `sensor-pipeline`: pick a stage and toggle a duplicate dimension row. | Six delivery attempts yield three accepted, one exact replay and two quarantined. B/2 has a blank temperature, and attempt 6 sends A’s sequence `"2"` as text. The sequence must be numeric and in the safe integer range from 1 through `Number.MAX_SAFE_INTEGER` before it can form an identity. Accepted temperatures 292, 294 and 296 K average 294 K. Station A has two readings and B has one. A duplicate A dimension adds two matching rows, taking the join from three to five and blocking release. The lab retains raw attempts and labels their outcomes in memory. |
| `schema-readers`: choose writer, reader and reader policy. | Same record name, unchanged scalar fields. V1→V2 with default yields `unknown`, with a required field rejects, V2→V1 omits writer-only field. V2→V2 reads stored `calibrated`. Compare both directions. Model is the single added field example of Avro resolution. No binary decoding, aliases, promotions or general schema registry. |
| `event-timeline`: select arrival step and watermark delay. | Ten-second windows with origin zero. Arrival-order event times 2, 10, 8, 17, 7, 19 s. With delay 5 s, the watermark before record 5 is 12 s, closing [0, 10), so 7 s is routed to correction in the model. Timestamp 10 belongs to [10, 20). With delay 15 s, record 5 is accepted. Equality closes a window in this model when its exclusive end equals the previous watermark. One bounded trace, no clock skew, no trigger simulation, simplified window closure rather than Spark's operator guarantee. |
| `delivery-replay`: choose write strategy and crash point; compare attempts, visible rows and committed offset. | One input at offset 12. Crash after sink commit and before saving progress duplicates an append, giving two rows. Keyed replacement yields one row. Commit progress first and crash before writing yields zero rows. Kafka-mode atomic visibility stages a Kafka output plus next offset then commits or aborts together. It does not simulate producer fencing, group rebalances, sink connectors or external stores. |

## Misconceptions, assessment and capstone

Use distinct diagnostics for physical measurement time versus processing time, analytical grain versus physical partition, data type versus semantic validity, compression versus encoding, catalogue versus governance, successful run versus fresh or complete output, and broker progress versus sink effects. Include unequal group sizes when comparing a mean of means to a weighted average.

Each lesson has a worked scenario, two independent revealable prompts and one scored item. Each cumulative assessment combines a small evidence task with scored diagnostics linked to two or more lessons. The capstone asks the learner to reproduce the sensor release, inject drift and retries, show corrected versus original output, and defend deployment. Its scored prompts diagnose taught skills. Review criteria assess input version and interval, expected counts and join cardinality, lateness and replay, lineage and access, and observable recovery. A closed-question score measures reasoning about the supplied case. The project needs the learner’s independently inspectable evidence.

The runnable capstone example corrects A/2 from 294 K at revision 1 to 300 K at revision 2. The overall mean changes from 294 K to 296 K with three readings in each release. The highest valid revision per key determines the served reading. The same revision with the same value is a replay, an older revision is ignored and a conflicting value at the current revision is rejected. Retrying revision 2 preserves the corrected aggregate. The example computes one bounded hour in memory. The learner must show durable replacement in the chosen sink.

## Technical and version register

- For Kafka-to-Kafka processing, set `enable.auto.commit=false` and `isolation.level=read_committed` on the worker consumer. The producer transaction alone commits input offsets alongside output. After an abort, explicitly rewind assigned partitions or rejoin from committed positions. KafkaProducer 4.1 allows retrying the same `commitTransaction()` after a timeout, or closing the producer and recovering from committed positions. An external write requires its own coordinated transaction or idempotent contract. Producer idempotence alone does not deduplicate upstream business events.
- Spark 4.0.1 micro-batch Structured Streaming teaches the documented one-sided lateness guarantee for applicable event-time aggregation. Beyond the threshold an event may or may not be processed. Avoid promising equality behaviour, cross-stream policy or operator cleanup from the toy model. Append-mode window aggregation declares its event-time watermark before aggregation. `foreachBatch` is at-least-once by default and checkpoint-scoped batch identity needs durable sink coordination.
- Avro 1.12.0 defaults resolve absent writer fields for the reader. Arrow format 1.5 distinguishes in-memory and IPC representation from storage codecs; readers can have different conversion and copying behaviour. Parquet describes column chunks and page compression, not safe multi-file table commits. Iceberg examples use common snapshot, metadata and field-ID concepts; engine and catalogue support must be checked.
- Airflow 3.1 examples use data intervals and distinguish backfill from catchup. dbt tests and contracts use supported SQL/YAML conventions, with adapter-dependent constraint enforcement. Debezium 3.3/PostgreSQL illustrates initial snapshot, log position and delete, with replay and retention caveats.
- Domain examples pin Feast documentation v0.43 and CF conventions 1.12. Slurm illustrates resource allocation and queue time. These are representative interfaces, not feature or performance comparisons between releases.

## Notation

| Symbol | Meaning |
| --- | --- |
| $t_e,t_p$ | Event and processing timestamps in seconds on a common time base when subtracted |
| $D, M, W$ | Watermark delay in seconds, maximum observed event timestamp, model watermark in seconds from the same origin |
| $T, k$ | Window width in seconds and dimensionless integer window index |
| $T_{\mathrm{K}}, T_{\mathrm{C}}$ | Thermodynamic temperature in kelvins and numerical Celsius value in degrees Celsius |
| $n_i, \bar{x}_i$ | Accepted count and sample mean in kelvins for bucket $i$ |
| $f_{on}, n_{on}, n_{due}$ | Dimensionless on-time fraction and count of on-time valid publications and eligible publications due in a defined period |

## Deferred and excluded topics

Defer reverse-ETL connector implementation, data mesh operating models, vendor-specific certification, custom codecs, engine-level query planning, deeper streaming joins and session-window implementation, multi-cluster Kubernetes tuning, and cloud networking internals. The introductory progression uses one pipeline and motivates these specialisations through contracts and observed bottlenecks. No topics from the requested civilian scope are excluded.

## Review record

The plan draws on public primary sources inspected on 2026-12-04. Batch 6’s HPC plan provides the model for source verification, catalogue conventions and technology boundaries. Record preliminary research reconciliation and executed examples with implementation evidence below.

The follow-up review checked the Kafka abort and commit-timeout walkthrough against the Kafka 4.1 design and Java API. The Kafka broker run below records the original abort and recovery experiment. The follow-up checked timeout handling in the Java API. Node v26.14.0 ran the published correction example from the capstone Markdown and exercised the sequence boundaries, the string identity collision and the original valid and replay outcomes. Headless Chromium checked the quarantine display and capstone example at 320 and 1280 px in both themes.

## Implementation evidence

The manifest contains three groups, seven units, 19 lessons, nine static figures and four lab models. The pipeline lab appears in three lessons with different initial stages. Every lesson has one scored check, two revealable questions and source links. Seven unit assessments and a capstone combine scored questions and independently reviewable tasks.

The preliminary Claude research was separate from this workstream and its plan was unavailable before authoring. The local plan preserved the requested ordering and source anchors. It uses one pipeline lab for ingestion, transformation and quality so the effect of a bad dimension can be compared to the original disposition ledger. The event-time and delivery traces use separate small fixtures to isolate time and recovery effects.

| Representative exercise | Local observed evidence, macOS arm64 |
| --- | --- |
| Python records and DuckDB SQL | Python 3.13.18 ran the JSON example. DuckDB 2.0.1 returned station A with two accepted observations averaging 293 K, station B with one at 296 K, and the historical feature query returned 286 K. |
| Apache Arrow and Parquet | PyArrow 26.0.1 wrote two Snappy-compressed row groups from the published three-row example. DuckDB 2.0.1 read back the filtered count of 2 and 293 K. This fixture establishes interoperability for these versions and options. |
| Avro | fastavro 1.14.0 performed a real schemaless write and read with matching named records and all taught reader/writer cases. Using the new reader default supplied `unknown` on old input, and the required-field variant raised a schema resolution error. |
| Spark | PySpark 4.0.1 on OpenJDK 21.0.13.1 ran the lesson's window and aggregation against one local JSON file per trigger, a temporary checkpoint and an append-mode memory sink. The file sequence 2, 10, 8, 17, 7, 19, 16, 26 s used known UTC wall-clock labels relative to midnight. Trigger work was drained after each arrival. Windows starting at 0 and 10 s emitted counts 2 and 4 respectively. At 7 s the window was already closed in that run. The event at 16 s was 3 s behind the latest observed event and was retained. This fixture is a local, single-input observation. |
| Kafka | Kafka broker and Java clients 4.1.2 on OpenJDK 21.0.13.1 used one local KRaft broker and separate one-partition input and output topics. With consumer auto-commit disabled, the worker started with stored offset 12, staged one output and offset 13 and aborted. Committed offset stayed 12 and `read_committed` saw zero outputs. After resuming at 12 and committing a new transaction, progress advanced to 13, `read_committed` saw one output and `read_uncommitted` saw both attempted outputs. The process used a single worker and an explicit abort to test committed visibility. |
| dbt | dbt Core 1.12.8 with dbt-duckdb 1.11.1 ran the exact YAML against a two-row `dim_station` model. Both tests passed for A and B. Replacing B with a second A caused the unique test to find one offending key while the non-null check passed. |

The course-specific Node checks cover catalogue/coverage links, equation rendering, join inflation, invalid temperatures and conflicting identity, the schema matrix, event-time boundaries and crash paths. The Vite course entry build compiles the manifest and lazy figures, labs and sources independently. Registry, cross-course preparation and integrated browser verification are owned by the lead. Hosted or cluster-scale Spark, broker failover, external sink transactions, Kafka consumer rebalances, live Debezium and Airflow or Dagster scheduling, production cloud costs and access controls, and human subject-matter review remain open. The browser labs are deterministic teaching models.
