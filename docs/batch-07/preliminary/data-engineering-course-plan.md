# Data Engineering course plan

Status: Batch 7 preliminary plan (research and instructional design only). No course files, registry entries or roadmap rows were changed. Prepared 2026-12-04 by an AI research agent (Claude Sonnet 5.5). No Gemini source or handoff was used. Independent AI review and human subject-matter expert (SME) approval are both pending.

## Audience and scope

Course ID `data-engineering` (roadmap row: P3, prerequisites "Programming and SQL", scope "Data contracts, pipelines, quality and batch/stream processing", dependencies "Database engineering, distributed systems"). Lesson IDs use the `de-` prefix. Discipline key `modeling` (Modeling & data science), beside AI/ML, Modeling & Simulation and Scientific & HPC. Difficulty `Applied`.

**Audience.** Software engineers, analysts and scientists who build or inherit the systems that move, store, transform and serve data, and who want the principles behind pipeline tools rather than a product tour. They can program, write joins and aggregates in SQL, and use a shell. Distributed-systems and database ideas are refreshed at first use and linked to their courses.

**Anchoring application.** The course is built around a **sensor data pipeline that spans edge sites, on-premises systems, a cloud platform and an HPC cluster**. It uses the shared synthetic Cascade Basin environmental monitoring network from earlier batches, scaled for this course to 5,000 stations reporting once per second (course-local numbers, not facts about any real network). Stations send readings to site gateways. An on-premises broker collects them. A cloud lakehouse stores them. An HPC cluster stages regional extracts for simulation and returns derived grids. The same data feeds time-series dashboards, geospatial products and machine-learning features. Each lesson uses a different slice of that pipeline, so the learner meets cloud, on-premises and HPC trade-offs together.

**Defaults applied.** Audience and exclusions follow the brief defaults, narrowed by the user's list: modelling, storage, formats, contracts, change data capture (CDC), streams, time, semantics, orchestration, lineage, governance, AI/ML, scientific, geospatial and time-series data. SI units, decimal prefixes for data volume and rate (MB, GB, Mbit/s), binary prefixes (KiB, MiB, GiB) only where a format defines them. International English. Examples use SQL, Python and tool-neutral pipeline diagrams. Named projects (Kafka, Flink, Spark, Airflow, Iceberg, Debezium, OpenLineage) are teaching examples with pinned versions in the verification register, not a required stack. Review checkpoint is `no`, so the plan runs to the end. **No commercial price or vendor-comparison claims** are used because they age quickly.

### Boundaries with published and planned courses

| Neighbour | Already owns | This course does |
| --- | --- | --- |
| Database Engineering (`database-engineering/db-relational-model-normalization`, `/db-sql-joins-aggregates`, `/db-modern-sql-ctes-windows`, `/db-storage-pages-btrees-lsm`, `/db-timeseries-storage-brin`, `/db-partitioning-sharding`, `/db-data-integrity-quality`, `/db-wal-crash-recovery`, `/db-replication-ha-failover`, `/db-polyglot-architecture-tradeoffs`) | Relational modelling, SQL, storage engines, indexes, transactions, replication, time-series storage inside a database | Moves data between systems, stores it in files and lake tables, and handles time, delivery and change. Treats a database as a source or sink. |
| Distributed Systems (`distributed-systems/delivery-and-idempotency`, `/queues-streams-pubsub`, `/logical-clocks`, `/physical-clocks`, `/happens-before`, `/consistency-contracts`, `/backpressure-and-capacity`, `/reliable-workflows`) | Delivery semantics, ordering, clocks, coordination | Applies them to pipelines and adds data-specific semantics (event time, watermarks, windows). |
| Scientific & High-Performance Computing (`hpc/hpc-parallel-io-formats`, `/hpc-clusters-slurm-profiling`, `/hpc-floating-point-reproducibility`, `/hpc-scientific-workflows-models`) | Parallel I/O, HDF5 and Zarr basics at the node and cluster level, schedulers, reproducibility | Pipeline-level data movement to and from HPC, chunking for access patterns, and provenance. Does not teach MPI or kernels. |
| GIS, Remote Sensing & Geospatial Engineering (`gis/gis-databases-formats-ogc`, `/gis-tiling-interpolation`, `/gis-earth-models-datums-crs`, `/gis-uncertainty-data-quality`, `/gis-web-3d-architecture`) | CRS, formats, OGC services, spatial analysis | CRS metadata and formats as pipeline contracts, catalogs and scale-out. |
| Probability, Statistics & Data Analysis (`probability-statistics-data-analysis/describing-data`, `/data-collection`, `/variation-and-uncertainty`) | Descriptive statistics, sampling, uncertainty | Data quality rules and monitoring. Inference stays there. |
| AI and Machine Learning (`ai-ml`) | Model development, evaluation, deployment | The data layer for ML: features, point-in-time correctness, skew and drift data. Does not teach models. |
| Software Architecture & System Design (`software-architecture-system-design/events-and-delivery`, `/software-contracts`, `/observability`) | Event-driven architecture, contracts, observability at design level | Data contracts, schema evolution and data observability in pipelines. |
| Computer Networking (`computer-networking/latency-and-capacity`) | Link rate, throughput, goodput | Link-sizing for sensor backhaul, WAN transfer and data gravity. |
| Linux & OS (`os/os-filesystems-inodes-fds`, `/os-buffered-io-page-cache`) | Filesystems and I/O | Used for local file semantics, such as atomic rename and object-store contrast. |
| DevSecOps & CI/CD, Security+ | Provenance, secrets, defensive controls | Pipeline CI, secrets in pipelines, access control and encryption at the data level. |
| Digital Signal Processing (`digital-signal-processing/sampling-and-aliasing`) | Sampling theory | Resampling and downsampling as data transformations, with a short refresher. |
| Embedded & Real-Time Systems (`emb/gpio-adc-dac`, `/timers-counters-pwm`) | Device sampling and timestamps at the firmware level | Interpreting device timestamps, clock drift and quality flags downstream. |
| Software Performance Engineering (this batch) | Measurement, queues, capacity | Pipeline throughput, backlog and cost use its laws. |
| Optimization & Operations Research (this batch) | Formal queueing, resource allocation | Cross-link for backlog and capacity sizing only. |

**Study time (planning basis).** 28 lessons at 40 min average is 1,120 min, 9 unit assessments at 25 min is 225 min, and a capstone of 600 min gives 1,945 min, about 32.4 h. A staged release is possible without ID changes: Release A is groups 1 and 2 (lessons 1–19), Release B adds group 3.

## Sources and provenance

Retrieval date for web sources is **2026-12-04**. Status vocabulary (Inspected, Inspected (partial), Search snippet, Identified, Blocked) is defined in the [Electrical Engineering Fundamentals plan](electrical-engineering-fundamentals-course-plan.md#sources-and-provenance) and used identically here. Where a page fetch returned part of a document verbatim and part as a model summary, only the verbatim part counts as inspected.

| ID | Source and locator | Status | What was read | Supports |
| --- | --- | --- | --- | --- |
| DE-S01 | Joe Reis and Matt Housley, *Fundamentals of Data Engineering*, O'Reilly, 2022, ISBN 9781098108298. [O'Reilly page](https://www.oreilly.com/library/view/fundamentals-of-data/9781098108298/) | Blocked, Search snippet | The publisher page returned 403. A search summary of the chapter 2 page named five lifecycle stages (generation, storage, ingestion, transformation, serving) and undercurrents (security, data management, DataOps, data architecture, orchestration, software engineering), with some sources listing fewer. | Independent text 1 for lifecycle and scope. **Authors must open the book's table of contents.** |
| DE-S02 | DataTalksClub, [Data Engineering Zoomcamp](https://github.com/DataTalksClub/data-engineering-zoomcamp), "2027 Syllabus", cohort start 2027-01-18 | Inspected | Module list: containerization and infrastructure as code; workflow orchestration; data warehousing; analytics engineering; agentic data platforms; batch processing; streaming; final project | Independent curriculum 1 (practitioner course) |
| DE-S03 | Stanford University, [CS 245 Principles of Data-Intensive Systems](https://web.stanford.edu/class/cs245/), Winter 2021, Matei Zaharia | Inspected | Lecture list: database architecture, storage formats and indexing, query execution and optimisation, transactions, concurrency, distributed databases, cloud database systems, streaming systems, security and data privacy, lakehouse talk | Independent curriculum 2 (university course). The course is dated 2021, so use it for structure, not versions. |
| DE-S04 | Kimball Group, [Dimensional Modeling Techniques](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/), drawn from *The Data Warehouse Toolkit*, 3rd ed. | Inspected | Technique headings: grain, facts, dimensions, star schemas; fact table types; dimension techniques; slowly changing dimensions types 0–7 | Dimensional modelling |
| DE-S05 | DAMA International, [DAMA-DMBOK](https://dama.org/cpages/body-of-knowledge), 2nd ed.; a DMBOK 3.0 project was noted as started in 2025 | Inspected (partial) | Edition notice and "what's new" only. The knowledge areas were not listed on the page. | Governance vocabulary. **Open the DMBOK text before citing knowledge areas.** |
| DE-S06 | Apache Parquet, [File Format](https://parquet.apache.org/docs/file-format/), page last modified 2026-11-07 | Inspected (partial) | Structure: magic number "PAR1", column chunks per row group, file metadata after the data, 4-byte metadata length, closing magic; headings (Metadata, Types, Nested Encoding, Bloom Filter, Data Pages, Page Index, Implementation status) | Columnar file format |
| DE-S07 | Apache Iceberg, [Table spec](https://iceberg.apache.org/spec/) (sidebar shows Java "Latest (1.12.0)") | Inspected (partial) | About 40,000 characters of navigation read verbatim. The remainder was a model summary: format versions 1–3 complete, version 4 in development; snapshots and manifests; version 3 feature list. | Table format. **Re-read the spec text before stating version features.** |
| DE-S08 | Zarr community, [Zarr core specification, version 3.1](https://zarr-specs.readthedocs.io/en/latest/v3/core/index.html) | Inspected | Chunk grids ("regular tessellation with no gaps or overlaps"), codec order (array-to-array, array-to-bytes, bytes-to-bytes), chunk keys such as `foo/baz/c/1/0`. Sharding text was not seen. | Chunked arrays |
| DE-S09 | [CF Metadata Conventions](https://cfconventions.org/) (latest release 1.13 per page); [STAC](https://stacspec.org/en/) (four specifications: Item, Catalog, Collection, API; no version shown); [GeoParquet](https://geoparquet.org/) (links a v2.0.0 release; describes OGC incubation) | Inspected (partial) | Landing pages only; conventions, STAC and GeoParquet documents were not read | Scientific and geospatial metadata |
| DE-S10 | OASIS, [MQTT Version 5.0](https://docs.oasis-open.org/mqtt/mqtt/v5.0/mqtt-v5.0.html), OASIS Standard, 2019-03-07; CNCF, [CloudEvents specification](https://github.com/cloudevents/spec) (v1.0.2 latest release listed) | Inspected (partial) | QoS 0 "At most once", QoS 1 "At least once", QoS 2 "Exactly once" from the contents and Table 3-2 summary; CloudEvents version table | Messaging semantics, event envelope |
| DE-S11 | Debezium, [documentation 3.7 (latest stable)](https://debezium.io/documentation/reference/stable/) and [architecture](https://debezium.io/documentation/reference/stable/architecture.html) | Inspected | Connector list (MySQL, MariaDB, MongoDB, PostgreSQL, Oracle, SQL Server and others); deployment on Kafka Connect, Debezium Server and Engine alternatives; MySQL connector reads the binlog; PostgreSQL connector reads a logical replication stream | CDC |
| DE-S12 | Apache Kafka, [documentation](https://kafka.apache.org/documentation/) | Blocked | The pages returned redirect stubs. The navigation showed 4.4 as the latest release. No delivery-semantics text was seen. | **Authors must read the "Message Delivery Semantics" section before the delivery lessons.** |
| DE-S13 | Apache Flink, [Timely Stream Processing](https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/) (header v2.3.0) | Inspected (partial) | Event time versus processing time, watermarks and allowed lateness from a model summary of the page | Stream time semantics. **Re-read verbatim before quoting.** |
| DE-S14 | Tyler Akidau et al., "The Dataflow Model," *Proceedings of the VLDB Endowment* 8 (2015), 1792–1803. [Research page](https://research.google/pubs/the-dataflow-model-a-practical-approach-to-balancing-correctness-latency-and-cost-in-massive-scale-unbounded-out-of-order-data-processing/); also Akidau, Chernyak and Lax, *Streaming Systems*, O'Reilly, 2018 | Inspected (partial), Identified | Authors, venue and abstract read. The paper PDF connection was refused, so the "what, where, when, how" decomposition was not confirmed. | Windows, triggers, event time |
| DE-S15 | OpenLineage, [Object Model](https://openlineage.io/docs/spec/object-model) (page version 1.55.0); Bitol, [Open Data Contract Standard](https://bitol-io.github.io/open-data-contract-standard/latest/) | Inspected | Job, Run and Dataset definitions; RunEvent, JobEvent and DatasetEvent; ODCS top-level sections (fundamentals, schema, context, references, data quality, support, pricing, team, roles, service-level agreement, infrastructure and servers, custom properties, authoritative definitions, tags, variables). A search result reported ODCS v3.2.0 dated September 2026. | Lineage and contracts. See VER-B7-DE-09. |
| DE-S16 | GO FAIR, [FAIR Principles](https://www.gofair.foundation/fair-principles/) (redirected from go-fair.org); Mark D. Wilkinson et al., "The FAIR Guiding Principles for scientific data management and stewardship," *Scientific Data* 3:160018, 2016 | Inspected (partial), Identified | Principle list F1–F4, A1–A2, I1–I3, R1–R1.3 read from the page. The 2016 paper was not opened. | Scientific data governance |
| DE-S17 | Apache Airflow, [stable documentation](https://airflow.apache.org/docs/apache-airflow/stable/) (page reads Airflow 3.4.0; Task SDK 1.5.0) | Inspected (partial) | Overview headings (workflows as code, Task SDK, Dags) | Orchestration |
| DE-S18 | Martin Kleppmann, *Designing Data-Intensive Applications*, O'Reilly ([site](https://dataintensive.net/)); Ralph Kimball and Margy Ross, *The Data Warehouse Toolkit*, 3rd ed., Wiley, 2013; W. H. Inmon, *Building the Data Warehouse*; Sculley et al., "Hidden Technical Debt in Machine Learning Systems," NeurIPS 2015; ISO 8000 (data quality); ISO/IEC 25012 (data quality model); W3C PROV-O; W3C SOSA/SSN; OGC SensorThings API; NIST SP 1500 Big Data Interoperability Framework | Identified | The DDIA site page read as a landing page with no table of contents. The others are bibliographic records only. | Cross-checks and vocabulary |

## Coverage map

The core is anchored on the Zoomcamp syllabus (DE-S02) and Stanford CS 245 (DE-S03), with Reis and Housley (DE-S01, flagged), Kimball (DE-S04) and the format and protocol specifications supplying depth.

| Topic | Reference | Destination |
| --- | --- | --- |
| Data engineering lifecycle and undercurrents | S01 (search snippet) | `de-data-engineering-lifecycle` |
| Sensor data sources, protocols, metadata | S10 (MQTT); S18 (SOSA/SSN, SensorThings, identified) | `de-sensor-data-sources-and-semantics` |
| Architecture across cloud, on-premises and HPC | S02 module 1; S03 cloud systems | `de-architecture-cloud-onprem-hpc` |
| Conceptual, logical and physical data modelling | S03 database architecture | `de-data-modeling-conceptual-logical-physical` |
| Dimensional modelling, star schemas, SCDs, time-series modelling | S04; S02 data warehousing | `de-dimensional-and-time-series-modeling` |
| Schema evolution, data contracts | S15 (ODCS); S18 | `de-schema-evolution-and-data-contracts` |
| Columnar and row file formats | S06; S03 storage formats | `de-file-formats-parquet-avro-arrow` |
| Object storage and table formats | S07; S03 lakehouse talk | `de-object-storage-lakehouse-table-formats` |
| Scientific and geospatial formats | S08; S09 | `de-scientific-and-geospatial-formats` |
| Batch ingestion | S02 workflow orchestration | `de-batch-ingestion-and-file-drops` |
| Messaging and logs | S10; S12 (blocked) | `de-messaging-mqtt-kafka` |
| CDC | S11 | `de-cdc-and-change-streams` |
| Time semantics and clocks | S13; distributed systems; S18 | `de-time-semantics-in-sensor-data` |
| Event time, watermarks | S13; S14 | `de-event-time-processing-time-watermarks` |
| Windows, state, joins | S14; S02 streaming | `de-windows-state-and-joins` |
| Delivery guarantees and idempotency | S10; S12 (blocked); distributed systems | `de-delivery-guarantees-idempotency-exactly-once` |
| Batch transformation, SQL and Spark, analytics engineering | S02 modules 3, 4, 6; S03 query execution | `de-batch-transformation-sql-spark` |
| Orchestration | S17; S02 module 2 | `de-orchestration-dags-dependencies` |
| Data quality and testing, observability | S03 security; S05; S18 | `de-data-quality-testing-observability` |
| Lineage and catalogs | S15 | `de-lineage-metadata-catalogs` |
| Governance, privacy, retention | S05; S16; S03 security and privacy | `de-governance-privacy-retention` |
| Security and sovereignty | S03; Security+ | `de-security-access-sovereignty` |
| Time-series analytics | S04; database course | `de-time-series-and-sensor-analytics` |
| Geospatial pipelines | S09 | `de-geospatial-pipelines` |
| Scientific and HPC pipelines | S08; S09; S16; HPC course | `de-scientific-hpc-data-pipelines` |
| Data for ML and AI | S02 module 5 (agentic data platforms); S18 (Sculley et al.) | `de-data-for-ml-features-training` |
| Reliability, SLOs, cost | S03; SRE material in SPE plan | `de-pipeline-reliability-slos-cost` |
| End-to-end hybrid design | S02 final project; S03 | `de-hybrid-pipeline-design-review` |
| Query engine internals, transactions and concurrency control | S03 | deferred to Database Engineering, which owns them |
| Distributed consensus and replication | S03 | deferred to Distributed Systems |
| Data mesh and organisational patterns | S18 (identified) | mentioned in `de-governance-privacy-retention`; depth deferred |
| Agentic and LLM-driven data platforms | S02 module 5 | deferred. Course version of this topic belongs to Generative AI & Agentic Systems (backlog). |
| Vendor product comparison and pricing | n/a | excluded as unstable |
| Data collection from people without consent or to evade privacy controls | n/a | excluded |

## Outline

Prerequisites point only backward. "Visual" names a static figure (F), a lab (L, see Labs) or none.

### Group 1. Data systems and models (Foundations)

See where data comes from, how to model it, and how files and tables hold it.

**Unit 1. Roles and architecture**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `de-data-engineering-lifecycle` | The data engineering lifecycle. Place any pipeline component in its lifecycle stage and name the cross-cutting concerns. | none | Generation, ingestion, storage, transformation, serving; undercurrents such as security, data management, orchestration, architecture, operations; data as a product; consumers (analytics, ML, simulation) | F: pipeline stages with the Cascade Basin example |
| `de-sensor-data-sources-and-semantics` | Sensor data and its meaning. Describe a reading with value, unit, time, quality and provenance. | `de-data-engineering-lifecycle` | Observation versus reading; units, calibration version and quality flags; sampling rate and aliasing (link DSP); device protocols (MQTT; OPC UA identified); ontology vocabularies (SOSA/SSN, SensorThings identified) | F: anatomy of an observation |
| `de-architecture-cloud-onprem-hpc` | Cloud, on-premises and HPC architecture. Place workloads across sites and justify the placement. | `de-sensor-data-sources-and-semantics` | Data gravity; latency, bandwidth and egress; sovereignty and ownership; object storage versus parallel filesystems; hybrid patterns; failure domains | L-11 |

**Unit 2. Data modelling and contracts**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `de-data-modeling-conceptual-logical-physical` | Data modelling levels. Move from entities to tables and keys and choose a grain. | `de-architecture-cloud-onprem-hpc` | Entities and relationships; keys (natural versus surrogate); grain; normalisation versus denormalisation (link `db-relational-model-normalization`); physical design | F: station, sensor, observation model |
| `de-dimensional-and-time-series-modeling` | Dimensional and time-series models. Build a star schema and handle changing attributes. | `de-data-modeling-conceptual-logical-physical` | Facts and dimensions; additive facts; slowly changing dimension types 1, 2 and 3 (and the rest by name); wide versus narrow time-series tables | L-03 |
| `de-schema-evolution-and-data-contracts` | Schema evolution and data contracts. Classify a schema change as compatible or breaking and write a contract. | `de-dimensional-and-time-series-modeling` | Backward, forward and full compatibility; schema registry idea; contract elements (schema, quality, SLA, ownership; link ODCS sections); contract tests in CI | L-01 |

**Unit 3. Storage and formats**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `de-file-formats-parquet-avro-arrow` | Row and columnar formats. Estimate scan cost from layout and statistics. | `de-schema-evolution-and-data-contracts` | Row versus column layout; Parquet files (row groups, column chunks, footer metadata, statistics); Avro for records and schemas; Arrow in memory; compression and encoding trade-offs | L-02 |
| `de-object-storage-lakehouse-table-formats` | Object storage and table formats. Explain how a table format gives snapshots on immutable files. | `de-file-formats-parquet-avro-arrow` | Object store semantics versus a POSIX filesystem; table formats (Iceberg described as an example; snapshots and manifests); partitioning and the small-file problem; compaction; time travel | L-03 |
| `de-scientific-and-geospatial-formats` | Scientific and geospatial formats. Choose a chunked array or geospatial format for an access pattern. | `de-object-storage-lakehouse-table-formats` | HDF5, NetCDF with CF conventions, Zarr chunks and codecs; cloud-optimised raster and GeoParquet; STAC catalogs; metadata as contract (link `gis/gis-databases-formats-ogc`) | L-10 |

### Group 2. Moving and processing data (Applied)

Ingest data from files, messages and databases, handle time and delivery correctly, and transform and orchestrate reliably.

**Unit 4. Ingestion**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `de-batch-ingestion-and-file-drops` | Batch ingestion. Load files idempotently and recover from partial failures. | `de-object-storage-lakehouse-table-formats` | Manifests and checksums; atomic publish; idempotent load; late files and backfills; partition overwrite versus append | L-07 |
| `de-messaging-mqtt-kafka` | Messaging. Compare MQTT, a log broker and a queue for sensor traffic. | `de-batch-ingestion-and-file-drops`, `de-sensor-data-sources-and-semantics` | MQTT topics and QoS 0, 1, 2; broker as log with partitions, consumer groups and retention (Kafka as example); ordering per key; backpressure (link `distributed-systems/queues-streams-pubsub`) | F: edge to broker topology |
| `de-cdc-and-change-streams` | Change data capture. Describe log-based CDC and the events it emits. | `de-messaging-mqtt-kafka` | Reading a database's write-ahead or binary log; change event with before and after; initial snapshot then stream; deletes and tombstones; ordering and outbox pattern | F: CDC pipeline |

**Unit 5. Time and stream semantics**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `de-time-semantics-in-sensor-data` | Time in sensor data. Distinguish event, ingest and processing time and handle clocks and time zones. | `de-messaging-mqtt-kafka` | Instants versus local times; UTC, TAI and GPS time offsets; clock drift and skew; ambiguous and non-existent local times at DST changes; leap seconds; ISO 8601 and RFC 3339 representation | L-04 |
| `de-event-time-processing-time-watermarks` | Event time and watermarks. Explain how a watermark decides when a window is complete. | `de-time-semantics-in-sensor-data` | Event time versus processing time; out-of-order data; watermark as a progress estimate; allowed lateness; late-data handling | L-05 |
| `de-windows-state-and-joins` | Windows, state and joins. Compute tumbling, sliding and session windows and a stream join. | `de-event-time-processing-time-watermarks` | Window types; keyed state and its size; stream–table and stream–stream joins; corrections and retractions; the "what, where, when, how" framing (to verify) | L-05 |
| `de-delivery-guarantees-idempotency-exactly-once` | Delivery guarantees. Build effectively-once results from at-least-once delivery. | `de-windows-state-and-joins` | At-most-once, at-least-once, exactly-once; duplicates and idempotent writes; deduplication keys; transactional sinks; replay and offsets (link `distributed-systems/delivery-and-idempotency`) | L-06 |

**Unit 6. Transformation, orchestration and quality**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `de-batch-transformation-sql-spark` | Batch transformation. Write incremental, idempotent transformations in SQL and a distributed engine. | `de-delivery-guarantees-idempotency-exactly-once`, `de-dimensional-and-time-series-modeling` | ELT versus ETL; incremental models; partition pruning; shuffles and skew; idempotent partition rewrites (link `db-modern-sql-ctes-windows`) | F: shuffle and skew |
| `de-orchestration-dags-dependencies` | Orchestration. Express dependencies, retries and backfills as a DAG. | `de-batch-transformation-sql-spark` | Directed acyclic graphs; schedules and data intervals; retries and idempotent tasks; sensors and data-aware triggers; backfill; failure alerts | L-07 |
| `de-data-quality-testing-observability` | Data quality and observability. Define quality rules and detect failures before consumers do. | `de-orchestration-dags-dependencies`, `de-schema-evolution-and-data-contracts` | Dimensions (completeness, validity, uniqueness, timeliness, consistency); expectations and tests; quarantine and dead-letter paths; freshness and volume monitors; incident response | L-08 |

### Group 3. Governance, domains and operations (Advanced)

Govern and secure data, serve scientific, geospatial, time-series and ML users, and operate the pipeline.

**Unit 7. Lineage, governance and security**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `de-lineage-metadata-catalogs` | Lineage and catalogs. Record lineage as jobs, runs and datasets and use it for impact analysis. | `de-data-quality-testing-observability` | Job, run, dataset model (OpenLineage example); column-level lineage; catalogs and business metadata; provenance for scientific reproducibility (PROV identified) | L-09 |
| `de-governance-privacy-retention` | Governance, privacy and retention. Define ownership, classification and retention for a dataset. | `de-lineage-metadata-catalogs` | Data ownership and stewardship; classification; retention and deletion; privacy regimes at a high level (verify specifics); FAIR principles for scientific data; data mesh as a pattern | F: governance roles |
| `de-security-access-sovereignty` | Security, access and sovereignty. Design access control and encryption across sites. | `de-governance-privacy-retention` | Least privilege; role and attribute-based access; encryption in transit and at rest; key management; residency and sovereignty constraints; secrets in pipelines (link Security+, DevSecOps) | F: trust zones across sites |

**Unit 8. Domain workloads**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `de-time-series-and-sensor-analytics` | Time-series and sensor analytics pipelines. Downsample, align and gap-fill correctly. | `de-dimensional-and-time-series-modeling`, `de-data-quality-testing-observability` | Resampling and rollups (aggregation choice matters); alignment of irregular series; gap and outlier handling; calibration versions; retention tiers (link `db-timeseries-storage-brin`) | F: rollup tiers |
| `de-geospatial-pipelines` | Geospatial pipelines. Carry CRS and spatial metadata through ingestion, tiling and catalogs. | `de-scientific-and-geospatial-formats`, `de-batch-transformation-sql-spark` | CRS as metadata; tiling and overviews; spatial partitioning; spatial joins at scale; catalogs (STAC) and formats (GeoParquet, cloud-optimised rasters) | F: tiling and catalog |
| `de-scientific-hpc-data-pipelines` | Scientific and HPC data pipelines. Stage data to and from an HPC cluster with the right chunking and provenance. | `de-scientific-and-geospatial-formats`, `de-orchestration-dags-dependencies` | Parallel filesystem versus object store; staging and scratch space; chunk shape versus read pattern; checkpoint and result archives; reproducibility and provenance records | L-10 |
| `de-data-for-ml-features-training` | Data for machine learning. Build point-in-time correct features and monitor drift. | `de-time-series-and-sensor-analytics`, `de-lineage-metadata-catalogs` | Feature tables; point-in-time joins and label leakage; training–serving skew; dataset versioning; drift and quality monitoring; documentation of datasets | F: point-in-time join |

**Unit 9. Operations and design review**

| ID | Title and outcome | Prereqs | Key ideas | Visual |
| --- | --- | --- | --- | --- |
| `de-pipeline-reliability-slos-cost` | Reliability, SLOs and cost. Define freshness SLOs and size storage, link and compute. | `de-data-for-ml-features-training`, `de-security-access-sovereignty` | Freshness and completeness SLOs; backlog and recovery time; replay and disaster recovery; capacity and retention arithmetic; cost drivers (without prices) | L-11 |
| `de-hybrid-pipeline-design-review` | Hybrid pipeline design review. Defend a placement and format decision matrix for the Cascade Basin pipeline. | `de-pipeline-reliability-slos-cost` | Trade-off matrix across cloud, on-premises and HPC; failure scenarios; evolution plan; what the design does not guarantee | F: reference architecture |

Course `capstone`, id `de-cascade-pipeline-capstone`: design and run a reproducible miniature of the pipeline on synthetic data. Task and criteria are in Assessment.

Lesson count: 28. Groups: 3. Units: 9. Unit assessments: 9. Capstone: 1.

### Notation

Event time `t_e`, ingest time `t_i`, processing time `t_p` (seconds, always with a zone or UTC). Watermark `W(t)`. Allowed lateness `L_a`. Rates `r` in records/s; record size `s` in bytes; volume `V = r · s · T`. Replication factor `k`. Partition count `P`. Compression ratio `c` (original/compressed). Station count `n`. Units: decimal prefixes (KB = 1,000 B) unless a binary prefix is written (KiB = 1,024 B). Link rates in bits per second (Mbit/s).

## Labs

All labs are deterministic pure JavaScript models using fixed synthetic data and visible seeds. Every lab states that it models a concept, not a particular engine.

| ID | Title | Relationship shown | Controls | Used by | Assumptions and limits |
| --- | --- | --- | --- | --- | --- |
| L-01 | Schema compatibility checker | Classification of added, removed, renamed and retyped fields as backward, forward, full or breaking | Reader and writer schemas, field defaults | `de-schema-evolution-and-data-contracts` | Avro-like resolution rules stated in the lab. Real registries differ in details. |
| L-02 | Columnar scan cost | Bytes read for row versus column layout, projection and min/max pruning | Column count, selected columns, row-group size, predicate selectivity | `de-file-formats-parquet-avro-arrow` | Uniform column sizes, ordered or random data, no compression variance. |
| L-03 | Partitions and small files | Partition granularity versus file count, scan cost and compaction; SCD type 1 versus 2 results on a changing dimension | Partition key, files per day, compaction threshold; a station-move example | `de-dimensional-and-time-series-modeling`, `de-object-storage-lakehouse-table-formats` | Linear per-file overhead model. |
| L-04 | Clocks and time zones | Instants across zones, ambiguous and missing local times, drift and skew effects | Local time, zone, drift rate, sync interval | `de-time-semantics-in-sensor-data` | Uses a fixed set of zone rules shipped with the lab. Not a general time library. |
| L-05 | Watermarks and windows | Window assignment, firing, late data and corrections as events arrive out of order | Event list, window type and size, out-of-orderness bound, allowed lateness | `de-event-time-processing-time-watermarks`, `de-windows-state-and-joins` | Simplified heuristic watermark (maximum event time minus a bound). Engine-specific details are noted, not modelled. |
| L-06 | Delivery and replay | Duplicates and loss under failure points; effect of idempotent and transactional sinks; MQTT QoS handshake counts | Delivery mode, failure injection, sink type | `de-delivery-guarantees-idempotency-exactly-once` | Single producer and consumer, abstracted offsets. |
| L-07 | DAG and backfill | Task order, retries, backfill intervals and idempotent overwrite versus append | Dependencies, failures, date range, write mode | `de-batch-ingestion-and-file-drops`, `de-orchestration-dags-dependencies` | Deterministic scheduler, no concurrency limits unless set. |
| L-08 | Data quality rules | Rule results on a batch (completeness, validity, uniqueness, timeliness) and alert thresholds | Rule set, thresholds, injected faults | `de-data-quality-testing-observability` | Small batch, rule evaluation only. |
| L-09 | Lineage impact | Downstream datasets and jobs affected by a change | Graph, changed node, column-level toggle | `de-lineage-metadata-catalogs` | Static graph. |
| L-10 | Chunking and access patterns | Chunks touched and read amplification for row, column and window reads | Array shape, chunk shape, query pattern | `de-scientific-and-geospatial-formats`, `de-scientific-hpc-data-pipelines` | Uncompressed chunks, whole-chunk reads, no caching. |
| L-11 | Volume, link and retention | Volume per day, link utilisation, retention and replication storage | Stations, rate, record size, compression, retention, replication, link rate | `de-architecture-cloud-onprem-hpc`, `de-pipeline-reliability-slos-cost` | Averages only, no bursts, no prices. |

## Independently solvable cases and edge checks

All numbers were recomputed by the research agent with short scripts on 2026-12-04, using decimal prefixes.

| Case | Setup | Result | Edge exercised |
| --- | --- | --- | --- |
| Sensor volume | 5,000 stations, 1 reading per second, 200 B per record | 5,000 records/s, 1.0 MB/s, 86.4 GB/day, 432 million records/day | Averages hide bursts and per-message overhead. |
| Uplink | The same 1.0 MB/s sent over a WAN link | 8 Mbit/s average. On a 10 Mbit/s uplink that is 80% utilisation. With 4:1 compression, 2 Mbit/s | Utilisation, not capacity alone. Headroom for retransmission (link SPE). |
| Small files | One file per station per minute | 7.2 million files/day | Per-file overhead dominates. Compact by time and partition. |
| Row-group size | Target 128 MB row group at 200 B per record before compression | About 640,000 records | The target is for bytes, so compressed row counts differ. |
| Column pruning | 20 equal-size columns, query reads 2 | About 10% of column bytes in a columnar layout, 100% in a row layout (ignoring footers and statistics) | Projection benefit depends on layout and compression. |
| Retention | 1.0 MB/s for 7 days, replication factor 3 | 1.81 TB | Replication multiplies storage. |
| Partition balance | 5,000 station keys over 12 partitions | 416.7 stations per partition on average | Hashing is not exactly even. A hot key can still skew load. |
| Duplicates | At-least-once delivery with a 0.1% redelivery rate on 1 billion records/day | 1 million duplicates/day | Idempotent sink or dedup key needed. |
| Aliasing | 0.6 Hz signal sampled at 1 Hz | Appears at 0.4 Hz | Downstream cannot repair aliasing. Link DSP. |
| Missing local time | 2026-03-29 02:30 in Europe/Paris | Does not exist (clocks jump from 02:00 to 03:00). Libraries return different instants depending on settings | Store instants in UTC and the zone separately. |
| Ambiguous local time | 2026-10-25 02:30 in Europe/Paris | Occurs twice: 00:30 UTC (offset +02:00) and 01:30 UTC (offset +01:00) | Local time without offset is ambiguous. Both dates are Sundays. |
| Late window | 5-minute tumbling windows. Events arrive in this order with event times 10:01:00, 10:03:30, 10:07:30, 10:04:30, 10:08:00. Watermark = maximum event time − 2 min. Allowed lateness 2 min | After 10:07:30 the watermark is 10:05:30, so window [10:00, 10:05) fires with count 2. The 10:04:30 event arrives before cleanup (10:07:00) and the window updates to count 3. A later event at 10:09:30 moves the watermark to 10:07:30, so a further event timed 10:04:50 would be dropped as too late | Late event, correction and cut-off. A simplified rule. Engine-specific watermark offsets must be checked. |
| Chunking | 10,000 × 10,000 float64 array (800 MB) in 1,000 × 1,000 chunks (8 MB each, 100 chunks) | Reading one row (80 KB of payload) touches 10 chunks and reads 80 MB, a 1,000-fold read amplification. Chunks of 1 × 10,000 read the row in one chunk | Chunk shape must match the dominant access pattern. |
| Schema change | Add an optional field with a default; remove a required field; rename a field | Add with default: compatible for readers using the new schema on old data. Remove required: breaks readers that need it. Rename: equivalent to remove plus add unless an alias is defined | Compatibility depends on direction and format rules. |
| Idempotent upsert | The same batch loaded twice with a primary key | Row count unchanged with upsert. Doubled with append | Retries after partial failure. |

Further edge checks: a clock that jumps backward after a sync step; a station with a wrong zone setting; a device reporting local time without an offset; out-of-order arrival across partitions with a per-partition watermark; an empty partition that blocks watermark progress; a deleted source row appearing as a CDC tombstone; a schema change deployed before a consumer update; a backfill that overwrites newer data; a late file that arrives after its day is compacted; a retention rule that deletes data still needed by an ML training set.

## Assessment and capstone strategy

- **Lesson checks.** Two scored items per lesson (56 in total). Each assesses one skill: classify a schema change, estimate volume or scan cost, assign a window and its firing time, choose a delivery design, interpret a lineage graph, or spot a time-zone fault. Distractors reveal common mistakes such as local-time storage, exactly-once claims without a sink contract, and confusing event with processing time.
- **Unit assessments.** Nine cumulative assessments, each with a short applied task and five to eight items using fresh numbers.
- **Capstone.** *Cascade Basin hybrid pipeline.* The learner receives a synthetic dataset: station readings with some duplicates, late events, a schema change midway, mixed time zones, and a few bad values. Required evidence: (1) a data contract with schema, units, quality rules and ownership; (2) a clean, deduplicated and time-correct dataset with counts reconciled to the input; (3) hourly window aggregates including a documented late-data decision; (4) a layout choice (partitioning and format) justified with a calculated scan cost; (5) an orchestration plan with idempotent backfill; (6) a lineage record for one output and an impact analysis; (7) a design note placing each stage across edge, on-premises, cloud and HPC with failure scenarios, volume and link arithmetic, and governance controls. Criteria: reproducible inputs and seed, reconciled counts, correct time handling, stated assumptions, independently recomputed numbers, and explicit statements of what the pipeline does not guarantee.
- **Honesty about scoring.** Scored items measure reasoning on supplied examples. They do not show the learner can operate a production pipeline.

## Misconceptions register

- Exactly-once delivery is a property of the transport alone (it needs a sink that cooperates, such as idempotent writes or a transaction).
- Event time and processing time are the same thing (they differ in latency, order and clock).
- A watermark is a guarantee that no more data will arrive (it is an estimate; late data still occurs).
- Storing local timestamps is fine if everyone uses the same zone (DST creates gaps and repeats).
- Parquet is always faster than CSV (it depends on projection, selectivity, file size and compression).
- Partitioning by a fine-grained key is always better (it creates small files and metadata cost).
- A lakehouse table is a database (a table format provides snapshots and metadata on files, with different concurrency and latency behaviour).
- CDC reads the tables (log-based CDC reads the write-ahead or binary log).
- Kafka (or any broker) stores data forever by default (retention and compaction are configured).
- A data contract is documentation (it is checked, versioned and enforced).
- Adding a column is always safe (depends on required fields, defaults and consumers).
- Data quality is one-time cleaning (quality is monitored over time).
- Lineage is a diagram drawn once (it is captured from runs and kept current).
- Anonymising a dataset by removing names is enough (location and time can identify).
- Cloud is cheaper or faster than on-premises, or the reverse, in general (it depends on data gravity, usage and constraints).
- HPC jobs can read object stores as fast as a parallel filesystem (access patterns and chunking decide).
- Downsampling by averaging is always valid (the aggregation must match the quantity, such as sums for counts and circular means for angles).

## Technical and version verification register

| ID | Claim or number to verify | Status | Evidence so far | Action before authoring |
| --- | --- | --- | --- | --- |
| VER-B7-DE-01 | Lifecycle stages and undercurrents in Reis and Housley | Search snippet | Publisher page blocked | Read the book's table of contents. Present stage names exactly as the book gives them. |
| VER-B7-DE-02 | Parquet file structure: magic "PAR1", column chunks within row groups, file metadata after data, 4-byte little-endian metadata length, closing "PAR1" | Confirmed | DE-S06 verbatim | Quote from the format page. Read the "Data Pages" and statistics sections before teaching pruning details. |
| VER-B7-DE-03 | Iceberg format versions: 1–3 complete, 4 in development; version 3 features (nanosecond timestamps, variant, geometry and geography types, default values, row lineage, deletion vectors, table encryption keys) | Partly confirmed | Summary text of DE-S07 only. Java sidebar showed 1.12.0. | Read the spec's versioning section and the v3 feature list verbatim. Teach format version, not product release, as the contract. |
| VER-B7-DE-04 | Zarr v3.1 core: chunk grids, codec order, chunk keys | Confirmed | DE-S08 | Read the sharding extension separately before mentioning it. |
| VER-B7-DE-05 | CF Conventions current release 1.13; STAC current version; GeoParquet version (2.0.0 linked, OGC incubation) | Partly confirmed | DE-S09 landing pages. STAC version not shown. | Open each specification and record the version and status. |
| VER-B7-DE-06 | MQTT 5.0 QoS 0 at most once, 1 at least once, 2 exactly once; OASIS Standard dated 2019-03-07 | Confirmed (contents) | DE-S10 | Read §4.3 for the handshake detail. Note that QoS 2 is exactly-once between client and broker only. |
| VER-B7-DE-07 | Kafka delivery semantics, idempotent producer, transactions; latest release 4.4 | Unverified (blocked) | Navigation only | Read the "Message Delivery Semantics" documentation for the pinned version. |
| VER-B7-DE-08 | Flink watermark and allowed-lateness semantics, including the bounded out-of-orderness offset | Partly confirmed | Model summary of the page (header v2.3.0) | Read the page and the watermark generator documentation verbatim. |
| VER-B7-DE-09 | ODCS version (latest page shows no number; a search result reported v3.2.0 in September 2026; the v3.1.0 changes note stricter validation) | Unverified | DE-S15 | Read the ODCS release list. Pin a version in the lesson. |
| VER-B7-DE-10 | OpenLineage model: Job, Run, Dataset; RunEvent, JobEvent, DatasetEvent; page version 1.55.0 (another search result showed 1.53.0 dated 2026-09-01) | Confirmed (definitions) | DE-S15 | Cite the version of the spec file used. |
| VER-B7-DE-11 | Debezium 3.7 stable; MySQL connector reads the binlog; PostgreSQL connector reads logical replication | Confirmed | DE-S11 | Pin a version. The page never uses the phrase "log-based CDC", so cite the architecture page for the mechanism. |
| VER-B7-DE-12 | Airflow 3.4.0 documentation; "Dags" naming; Task SDK | Partly confirmed | Overview only | Pin a version and re-read the scheduling and backfill docs. |
| VER-B7-DE-13 | The Dataflow Model "what, where, when, how" decomposition | Unverified | Abstract only. PDF connection refused. | Read the paper. |
| VER-B7-DE-14 | DST rules: 2026-03-29 02:30 Europe/Paris does not exist and 2026-10-25 02:30 occurs twice | Confirmed by computation | Python `zoneinfo` output, both dates Sundays | Cite the timezone database version used. Note the rule can change by law. |
| VER-B7-DE-15 | GPS epoch 1980-01-06 and GPS–UTC offset of 18 s; the leap-second policy (a 2022 resolution to retire leap seconds by 2035) | Author knowledge | Not inspected | Cite IERS and BIPM sources. State the offset with its date. |
| VER-B7-DE-16 | Privacy law and retention requirements (for example the EU GDPR) | Unverified | None | Keep lessons at the principle level and cite official texts. Do not give legal advice. |
| VER-B7-DE-17 | FAIR principle labels F1–R1.3 | Confirmed | DE-S16 | Cite the 2016 paper. |
| VER-B7-DE-18 | Kimball SCD types 0–7 names | Confirmed (names) | DE-S04 headings | Read the definitions pages for types 1, 2 and 3. |

## Future candidates

Streaming SQL and materialised views in depth; data mesh and platform-team operating models; lakehouse transaction internals; feature stores; data-sharing protocols and clean rooms; vector data pipelines for retrieval; LLM-driven data platforms (see Generative AI & Agentic Systems); real-time geospatial streaming; workflow managers for HPC; data engineering cost optimisation with real pricing.

## Excluded topics

Collecting or combining personal data to evade privacy controls, scraping against a site's terms, and techniques for bypassing access controls or auditing. Vendor price comparisons are excluded because they age quickly.

## Review record

| Review | Reviewer | Date | Scope | Disposition |
| --- | --- | --- | --- | --- |
| Research and plan authoring | AI research agent (Claude Sonnet 5.5) | 2026-12-04 | Source inspection, coverage map, outline, labs, case recomputation | Complete. Findings recorded in the verification register. |
| Technical review | Pending, author-independent | n/a | Whole plan | Pending |
| Instructional review | Pending, author-independent | n/a | Whole plan | Pending |
| Human SME approval | Pending | n/a | Whole course | Pending |
