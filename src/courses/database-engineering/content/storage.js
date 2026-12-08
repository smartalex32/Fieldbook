import { code, lesson, reference as ref } from './lesson.js';
import { planFixture, planQueries } from './sql.js';

export const storage = [
  lesson({
    id: 'db-storage-pages-btrees-lsm',
    title: 'Pages, B+ trees and sorted runs',
    summary: 'Follow a lookup through blocks of data and compare a tree of pages with batches of sorted records.',
    outcome: 'Estimate a toy tree depth and explain the work deferred by a sorted-run write path.',
    minutes: 18,
    prerequisites: ['db-relational-model-constraints'],
    intuition: 'Reading one temperature typically brings a whole storage block into memory. How those blocks organise nearby observations affects how much work a query does.',
    figureAfter: 'From root to leaf, or from memory to runs',
    lab: 'lab-db-01',
    labPrompt: 'Change indexed rows from 1,000 to 1,000,000 and compare the tree path with the sorted-run candidate checks. Switch to a narrow range and compare with equality.',
    labModelNote: 'The tree is packed and uniform. Sorted runs are hypothetical overlapping immutable files. Counts are units of work under these assumptions.',
    concepts: [
      ['Pages and the buffer pool', 'A page is a fixed-size unit the engine uses to organise storage and input/output. A buffer pool caches pages in memory and tracks modified pages that need writing. A heap table has no required key order. PostgreSQL heap indexes refer to tuple locations in the heap. SQLite ordinary tables use rowid-ordered table B-trees; a WITHOUT ROWID table uses its declared primary key as the storage key.'],
      ['From root to leaf, or from memory to runs', '**Optional tree refresher.** The root is where a search starts. A branch leads to another node, and a leaf has no further branches. For station IDs, a root separator at M could send B to a leaf on its left and R to a leaf on its right.\n\nA B+ tree keeps searchable separator keys in internal pages and ordered entries in its leaves. A point lookup follows one branch per level. A range can then scan successive leaves. A full page can split during inserts. A log-structured merge tree (LSM tree) instead accumulates writes in an in-memory ordered structure, flushes sorted immutable runs and later merges them by compaction. Newer versions shadow older ones, including deletion markers. A point lookup may check several runs. Bloom filters can rule out some absent keys, with false positives possible. Range reads may merge candidates across runs.'],
      ['Measure amplification in a specified workload', 'Read amplification counts extra work to produce logical results. Write amplification compares physical bytes written with logical bytes changed. Space amplification compares occupied storage with live logical data. Compaction reduces overlapping runs and old-version space at the cost of rewriting records. Page indexes likewise incur maintenance and splits. Cache residency, compression, key order and concurrent maintenance can dominate the real comparison.'],
    ],
    example: ['Estimate a packed B+ tree path', 'Assume 200 entries per leaf and fanout 100 (children per internal page). For 100,000,000 entries, there are 500,000 leaves. Round each next level up by 100 to get 5,000, then 50, then 1 root. The path is four pages including the leaf. A warm cache can serve some of those visits without storage reads. Occupancy, row pointers and payload width change this estimate.'],
    practice: ['If compaction rewrites 24 MB after a 12 MB flush for 12 MB of logical inserts, what is write amplification in this ledger?', '(12 MB + 24 MB) / 12 MB = 3. This ledger omits the write-ahead log, other metadata and filesystem writes.'],
    check: ['What can increase a point lookup’s work in the sorted-run design?', ['Several runs can contain different versions of the same key', 'The primary key declares a foreign key', 'An internal B+ tree page contains separators'], 0, 'Overlapping runs can require multiple checks to determine which version is current.'],
    sources: [ref('DB-04', 'lectures 3–9, storage, buffers and indexes'), ref('DB-06', 'Database Page Layout', 'storage-page-layout.html'), ref('DB-07', 'WITHOUT ROWID', 'withoutrowid.html')],
  }),
  lesson({
    id: 'db-indexing-strategies-selectivity',
    title: 'Choose an index for a query',
    summary: 'Choose an index by looking at which columns the query filters, their order and how many rows match.',
    outcome: 'Compare a B-tree and hash index for equality, ordered ranges and coverage.',
    minutes: 18,
    prerequisites: ['db-storage-pages-btrees-lsm', 'db-sql-joins-aggregates', 'db-jsonb-hybrid-modeling'],
    figureAfter: 'The leading columns organise the scan',
    lab: 'lab-db-01',
    labOptions: { initialQuery: 'range' },
    labPrompt: 'Try the range and equality cases with the same row count. Compare tree pages and hash eligibility.',
    labModelNote: 'Tree pages represent a packed model with no cache. Hash eligibility describes predicate support and does not measure performance.',
    concepts: [
      ['The leading columns organise the scan', 'The two-column B-tree keeps readings together by station and puts each station’s readings in time order. A query for station A between two times can read just that stretch of the index. In PostgreSQL 17, equality on the leading columns followed by a range on the next efficiently bounds the scanned portion. A filter on time alone may inspect much more of this index.\n\n**Optional hash refresher.** A hash function maps a key to a number used to find its bucket. Two distinct keys can land in one bucket, a collision. Check the actual keys of candidates in that bucket to find the match. A PostgreSQL hash index supports equality. The hash rearranges station IDs without preserving their order, so this structure cannot answer a range lookup by walking consecutive keys.'],
      ['Index only what earns its cost', 'Here selectivity means the fraction of rows that match. If 200 of 100,000 rows match, the fraction is 0.002 or 0.2%. An index can help at low match fractions, but scattering heap reads can make a broad range cheaper to scan sequentially. A partial index stores only rows satisfying its predicate. PostgreSQL must be able to prove the query implies that predicate at planning time. A covering index supplies all requested attributes. PostgreSQL may still examine heap pages to verify visibility unless the visibility map marks them all-visible.'],
      ['Match the structure to the operator', 'B-tree serves ordered keys. A generalised inverted index (GIN) indexes components such as document keys for supported operators. A generalised search tree (GiST) can organise spatial predicates via an operator class. A block range index (BRIN) summarises physical page ranges and suits values correlated with physical row order. Every added index consumes storage and incurs insert, update and maintenance work.'],
    ],
    example: ['Use the existing primary-key index', 'The fixture already has an index with station then time. The following query can seek into A’s range and scan in key order. An extra index with that same key adds maintenance. Consider a separate time-first index only if all-station time queries justify it on representative data.' + code('sql', `
SELECT observed_s, temperature_c FROM observation
WHERE station_id = 'A' AND observed_s >= 120 AND observed_s < 500
ORDER BY observed_s;`)],
    questions: [
      ['Which B-tree key order supports listing readings at one station newest first?', 'Use (station_id, observed_s). With the station fixed by equality, a backward scan orders readings by descending observed_s.'],
      ['Can a PostgreSQL hash index on the station key return that station\'s readings in descending observation order?', 'A hash index helps find equal station keys. It supplies no order by observation time, so the query still needs ordering work.'],
    ],
    check: ['Why can a PostgreSQL covering index still report heap fetches?', ['Its leaf entries cannot store column values', 'The engine may need to check row visibility in the heap', 'A covering index forces a sequential scan'], 1, 'The visibility map can skip the check for all-visible pages. Other pages can require heap visits.'],
    sources: [ref('DB-06', 'Index Types', 'indexes-types.html'), ref('DB-06', 'Multicolumn Indexes', 'indexes-multicolumn.html'), ref('DB-06', 'Partial Indexes', 'indexes-partial.html'), ref('DB-06', 'Index-Only Scans', 'indexes-index-only-scans.html')],
  }),
  lesson({
    id: 'db-query-planning-explain',
    title: 'Read and troubleshoot execution plans',
    summary: 'Read how the database finds rows and compare its guesses about the work with what it actually does.',
    outcome: 'Diagnose an avoidable scan and identify the evidence that supports a plan change.',
    minutes: 22,
    prerequisites: ['db-indexing-strategies-selectivity'],
    lab: 'lab-db-02',
    labPrompt: 'Rewrite the computed predicate as a range. With the index available, switch from a narrow match to a broad match. Explain why the planner may prefer a scan. Then turn off the index and compare.',
    labModelNote: 'The synthetic cost model derives candidate work from explicit inputs. Run the separate SQL drill to see an actual PostgreSQL plan.',
    concepts: [
      ['Read the tree from its inputs', 'A query plan is a tree of steps. Start at the bottom, where each scan reads rows. Then follow those rows upward to see where the database joins, groups or sorts them. A sequential scan walks the table. An index scan finds matching index entries and can fetch scattered heap tuples. A bitmap heap scan collects candidate row locations and reads relevant pages in page order. Cardinality is the number of rows. The planner estimates it from statistics and predicates, then compares alternatives in model cost units.'],
      ['Compare join work to output size', 'A nested loop can probe an index once per outer row and works well for a small outer relation. A hash join builds a lookup table from one input and probes it for each row of the other on equality keys. If memory is insufficient, batching can use temporary I/O. A merge join advances through sorted inputs, with sort work if order is absent. All methods must emit duplicate matches. Aggregation can hash groups or consume sorted groups. Sorting and hashing may spill to temporary storage.'],
      ['Compare estimated rows, actual rows and loops', 'PostgreSQL EXPLAIN lists estimates. EXPLAIN (ANALYZE, BUFFERS) executes the statement and reports actual work, so use safe reads for inspection. Actual rows and times in a repeatedly executed node are per-loop averages. Buffer hits can be served from the database cache, and reads may still hit the operating system cache. SQLite EXPLAIN QUERY PLAN reports SCAN or SEARCH and join nesting without PostgreSQL timing and cost fields. The text format can change across releases.'],
    ],
    example: ['Compare two equivalent PostgreSQL predicates', 'In a new disposable PostgreSQL database, create 100,000 nonnegative integers and run VACUUM ANALYZE outside a transaction block. Integer division buckets values by hundreds. Both queries return 100 rows. The plain index can bound the range directly. The expression predicate has no matching expression index here. Inspect scan type, filter or index condition, actual rows, loops and buffers. A local PostgreSQL 17.12 run selected Seq Scan for the expression and Index Only Scan for the range, each with 100 actual rows and one loop. The planner can choose differently with other settings or data.' + code('sql', planFixture) + code('sql', planQueries)],
    practice: ['An inner scan returns 3 rows per loop across 500 loops, though the planner expected 1 per loop. What actual row total did the node produce?', 'About 3 × 500 = 1,500 rows. PostgreSQL reports rounded per-loop values. Investigate correlation, stale statistics or a parameter distribution mismatch before changing indexes.'],
    check: ['What does a high estimated cost value directly express?', ['Elapsed milliseconds', 'A planner estimate in model cost units', 'A count of storage device reads'], 1, 'Costs combine modelled work. Actual execution statistics provide separate observations.'],
    sources: [ref('DB-04', 'lectures 11–16, execution and planning'), ref('DB-06', 'Using EXPLAIN', 'using-explain.html'), ref('DB-07', 'EXPLAIN QUERY PLAN', 'eqp.html')],
  }),
];
