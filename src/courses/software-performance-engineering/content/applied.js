import { lesson } from './lesson.js';
import { code, localityCpp, loopDelayJs, serialisationJs, sqliteExample, storagePython } from './examples.js';
import { cacheLayers, caching, fileSync, loopDelay, modelling, nodeTiming, perf, sqlite, systems, zlib } from './sources.js';

export const reduceWork = [
  lesson({
    id: 'complexity-and-locality', title: 'Complexity and data locality', minutes: 24,
    summary: 'Compare how much work grows with input size and how memory layout changes the cost.',
    outcome: 'Choose a representation using scaling evidence, memory footprint and output equivalence.',
    prerequisites: ['reproducible-benchmarks', 'sampling-and-flame-graphs'],
    concepts: [
      { title: 'Count work over the input range', text: 'Searching an unsorted sequence may inspect $n$ elements per lookup. A hash index usually costs $O(n)$ to build and expected $O(1)$ per lookup with a suitable hash and load factor. Account for the index’s extra storage, update cost and any change in duplicate resolution. A scan can win for small datasets or infrequent queries.' },
      { title: 'Follow the data through the memory hierarchy', text: 'Caches retrieve blocks of nearby bytes. Traversing adjacent elements tends to use the block before it is evicted and makes prefetch easier. Pointer chains and large strides can waste bandwidth and increase cache or translation misses. Distinguish CPU cache locality from HTTP or application result caching.' },
      { title: 'Bound the system benefit', text: 'If a phase taking fraction $f$ of baseline elapsed time gets $s$ times faster and everything else is unchanged, end-to-end speedup is $1/(1-f+f/s)$. A fourfold gain on 30% of a serial path gives $1/(0.70+0.30/4)\\approx1.29$. Shared resources and changes in contention can invalidate the fixed-other-work assumption.' },
    ],
    examples: [
      { title: 'Predict a doubling before timing it', text: 'At 1,000 rows, one unsuccessful scan makes 1,000 comparisons. At 2,000 rows it makes 2,000, a factor of two. Compare every unordered pair of rows once and the count is $n(n-1)/2$. It grows from 499,500 to 1,999,000, about fourfold. A hash index still builds from twice as many rows, while the expected cost of a lookup stays roughly flat under similar hash and load conditions. Count work first, then measure elapsed time across sizes to see whether allocation or a cache boundary changes the timing ratio.' },
      { title: 'Replay identical C++ data in two orders', text: 'Save as locality.cpp, compile with clang++ -std=c++17 -O2 locality.cpp -o locality, and run ./locality row 8 and ./locality column 8. Check equal checksums, alternate run order and compare variation. The matrix is a locality probe. Transfer the hypothesis to the actual layout and working set before making a release decision.' + code('cpp', localityCpp) },
      { title: 'Sample the locality workload on Linux', text: 'Use a Linux host or guest with clang++ and perf installed and permission to record user-space CPU-clock events. Build the same locality.cpp with optimisation, debug symbols and frame pointers. Use an unprofiled run for timing and a separate recording for attribution. In the report, check the event and sample counts, find main and its callers, and note unresolved frames before comparing stack weights. If the run gathers too few samples, increase the repeat count for diagnosis. Compare row and column variants with the same repeat count and check their checksums.' + code('sh', 'clang++ -std=c++17 -O2 -g -fno-omit-frame-pointer locality.cpp -o locality\n./locality column 40\nperf --version\nperf record -e cpu-clock:u -F 99 --call-graph fp -- ./locality column 40\nperf report --stdio') },
    ],
    applications: '**Preserve semantics when indexing.** A first-match scan and a dictionary built by overwriting duplicate keys return different values. Specify duplicate handling before substituting one for the other. Measure any index updates and cache pressure under the intended workload.',
    questions: [
      { prompt: 'A serial stage takes 10% of runtime and is sped up fivefold. What speedup follows under the fixed-other-work model?', answer: 'Remaining time is 0.90 + 0.10/5 = 0.92 of baseline. Speedup is about 1.09×.' },
      { prompt: 'An unsuccessful linear scan evaluates 4,000 rows. How many comparisons will it make after two doublings?', answer: 'Two doublings quadruple the row count, giving 16,000 comparisons.' },
      { prompt: 'How does the number of unordered pairs grow when an all-pairs workload doubles its input size twice?', answer: 'The row count grows by four, so the number of pairs grows by about 16 for large inputs.' },
    ],
    check: ['stride', 'What can explain unequal row and column traversal times with equal checksums and operation counts?', ['Different arrival rates at the network interface.', 'Different spatial locality and effective cache-line use.', 'Different timeouts in the connection pool.'], 1, 'A strided walk can touch another cache line before reusing nearby data. Both walks can sum the same elements.'],
    sources: [perf, systems('§2.6, pp. 62–68 and §6.4, pp. 229–243'), { label: 'Clang Compiler User’s Manual, compiler options', url: 'https://clang.llvm.org/docs/UsersManual.html' }],
  }),
  lesson({
    id: 'disk-and-network-io', title: 'Disk and network I/O', illustration: true,
    summary: 'Follow a read or write to see which time goes to waiting, moving bytes or work on another computer.',
    outcome: 'Design separate warm-cache and device- or network-limited measurements with explicit completion boundaries.',
    prerequisites: ['sampling-and-flame-graphs'],
    concepts: [
      { title: 'A file operation crosses several boundaries', text: 'A file read may complete from the operating system page cache. A buffered write can return while data is still in memory. If the requirement names durable completion, include the appropriate sync and storage conditions. Use safe isolated fixtures and compare environment and cache state without disturbing shared workloads.' },
      { title: 'Operations and bytes are complementary', text: 'Many small requests can be limited by per-operation delay or IOPS, while large sequential transfers can be limited by bytes/s. Overlapping work can use the device more fully, while increasing outstanding work can add queueing. Record request sizes, concurrency and whether arrivals are sequential or random.' },
      { title: 'The network has fixed and payload costs', text: 'Separate DNS, connection and TLS setup, request/response round trips, remote execution and payload transfer. A reused connection can remove setup from subsequent transactions. Retries and protocol flow control change the distribution, especially under contention.' },
    ],
    examples: [
      { title: 'Budget a download', text: 'A 2 MB payload at an effective 10 MB/s takes 200 ms to transfer. With 40 ms setup and 30 ms of remote work, and no overlap, the budget is 270 ms. Trace boundaries to see which stages actually overlap.' },
      { title: 'Measure write, sync and repeated read separately', text: 'Save as storage.py and run python3 storage.py from a writable directory on the filesystem under test with room for a 16 MiB temporary file. The write plus flush moves data out of the Python buffer. The next measurement captures additional time through fsync on the open file. The script verifies byte equality outside each read timer. Both reads follow a write, so either can be served by the page cache. To investigate device work, record device bytes and request latency over the same windows on an isolated host and state the filesystem and cache conditions. A sync call probes this file boundary. Persistence guarantees for file creation, rename, storage caches and power loss require their own contract.' + code('python', storagePython) },
    ],
    applications: '**Measure the actual storage promise.** Include synchronisation if the service promises persistence before acknowledgement. Closing a file can release a descriptor while dirty data remains buffered.',
    questions: [{ prompt: 'A second read reaches 2 GB/s on a 500 MB/s storage device. Which experiment would test whether this is a page-cache result?', answer: 'Compare controlled first-access and repeated reads with an isolated fixture and inspect storage counters. If repeated reads show no matching increase in device bytes, they can be served from memory.' }],
    check: ['boundary', 'Which measurement fits a write acknowledgement that promises durable data?', ['Time until the application formats the record.', 'Time until the buffered write call returns.', 'Time through the required persistence operation.'], 2, 'Measure the boundary named by the contract, including storage and synchronisation requirements.'],
    sources: [cacheLayers, fileSync, systems('Chs. 8–10, File Systems, Disks and Network')],
  }),
  lesson({
    id: 'serialisation-costs', title: 'Serialisation and payload cost',
    summary: 'Compare the work of encoding data with the time saved by transferring fewer bytes.',
    outcome: 'Evaluate a representation using payload bytes, round-trip equality and CPU cost.',
    prerequisites: ['disk-and-network-io'],
    concepts: [
      { title: 'Count copies and conversions', text: 'Serialising a data structure can allocate intermediate objects, copy strings, encode UTF-8, compress bytes and frame the payload. Decoding reverses those stages on the receiving side. Measure byte length on the wire and CPU on both ends. An in-memory character count is a poor substitute for wire bytes.' },
      { title: 'Compression depends on the bottleneck', text: 'For a serial path with effective rate $R$, saving $B$ bytes saves approximately $B/R$ seconds of transfer. Compression pays off for the latency budget only if that saving covers extra encode/decode time and any queuing effects. It can still be desirable to reduce network cost when latency stays inside its budget.' },
      { title: 'The format carries a contract', text: 'Preserve units, nulls, integer precision, record boundaries and schema evolution. Streaming may lower peak memory and improve time to first usable record. Streaming also needs a rule for partial results on failure and consumers that can keep up.' },
    ],
    examples: [{ title: 'Verify a compressed JSON transport in Node', text: 'Save as encode.mjs and run node encode.mjs. Compare the byte counts, and observe the timing categories. The decode-and-check timing includes a correctness assertion. To estimate codec costs separately, time just the decode and validate outside the timer.' + code('javascript', serialisationJs) }],
    applications: '**Move work carefully off the event loop.** The example uses synchronous compression for a local experiment. On a busy server, compare async compression and pool load. Keep identical payloads and measure p95 across simultaneous requests.',
    questions: [{ prompt: 'Compression saves 80 kB at 20 MB/s and costs 6 ms of additional processing. What is the serial-path latency change?', answer: 'Transfer saves 80,000 / 20,000,000 s = 4 ms. Added processing is 6 ms, so the transfer plus processing path is about 2 ms slower.' }],
    check: ['roundtrip', 'Which evidence supports changing an API payload format?', ['Stable response bytes and verified encoder throughput.', 'Faster decoding and lower compression memory use.', 'Measured bytes and codec costs with schema checks.'], 2, 'The change trades transfer against codec cost and needs to preserve the meaning of the payload.'],
    sources: [nodeTiming, zlib, systems('§5.2, pp. 176–181 and Ch. 10, Network')],
  }),
];

export const manageConcurrency = [
  lesson({
    id: 'blocking-and-async', title: 'Blocking, async and event loops', illustration: true,
    summary: 'Overlap independent waits and identify work that blocks an event loop.',
    outcome: 'Explain when asynchronous I/O helps and how to detect a CPU-bound event loop.',
    prerequisites: ['disk-and-network-io'],
    concepts: [
      { title: 'Separate waiting from work', text: 'A blocking call keeps the calling thread waiting until the operation finishes. With asynchronous input or output (async I/O), the program can do other work while the operation waits for a result. In a JavaScript event loop a long synchronous callback delays other callbacks and user interactions even if its enclosing function is marked async.' },
      { title: 'Overlap independent waits', text: 'Two waits can overlap when neither call depends on the first result. Sending them together may reduce elapsed time while leaving service demand unchanged or increasing peak outstanding work. Size concurrency with the downstream service, and propagate deadlines and cancellation when the API supports them.' },
      { title: 'Measure event loop delay and resource limits', text: 'Measure callback duration, event loop delay and pool or I/O wait under the target load. Async wrappers can shift work to a thread pool, which has its own admission and queueing limits. Move substantial CPU work off the UI or request loop only after including transfer and scheduling costs.' },
    ],
    examples: [
      { title: 'Compare a serial and an overlapped wait', text: 'Each operation spends 1 ms dispatching followed by 5 ms waiting. Serial execution finishes after 12 ms. With serial dispatch but overlapped waits, operation B dispatches at 1 ms and finishes at 7 ms, with A finishing at 6 ms.' },
      { title: 'Measure a blocked Node event loop', text: 'Save as loop-delay.mjs. Run node loop-delay.mjs wait and node loop-delay.mjs block in separate processes with Node.js 20 or later. Both spend about 120 ms in the test phase. The histogram samples timer intervals, expressed in nanoseconds by Node and converted here to milliseconds. With 10 ms resolution, an idle baseline has intervals around 10 ms. Inspect max for a rare stall that p95 can miss. Repeat in alternating order and keep the sample counts. This probe concerns the local loop, while traces or downstream wait metrics are needed to attribute a real request delay.' + code('javascript', loopDelayJs) },
    ],
    applications: '**Test the bottleneck directly.** Before adding parallel fan-out, inspect downstream concurrency and compare latency with a bounded number of in-flight requests. A promise collection can create more pressure than the service can absorb.',
    questions: [
      { prompt: 'Two independent HTTP calls take 35 ms and 60 ms. If they start together and the join costs 5 ms, what is their ideal elapsed time?', answer: 'The join starts when the slower response arrives at 60 ms. Add 5 ms for a total of 65 ms, assuming the calls do not contend for resources.' },
      { prompt: 'The delay probe shows similar p95s but a much higher maximum in block mode. Which evidence would you use to determine whether the stall affected traffic?', answer: 'Align the stall with request arrivals, callback times and request traces. A single long timer interval can exceed the maximum of the wait case without changing most samples.' },
    ],
    check: ['loop', 'What delays other callbacks during synchronous JSON parsing inside an async function?', ['The synchronous parsing occupies the event loop thread.', 'The async declaration creates a separate parser thread.', 'The operating system records less scheduler activity.'], 0, 'An async declaration does not move synchronous execution to another thread.'],
    sources: [loopDelay, systems('§5.2, pp. 176–181 and §5.6, pp. 213–215')],
  }),
  lesson({
    id: 'locks-and-pools', title: 'Lock contention and resource pools', illustration: true,
    summary: 'Measure how long workers wait for exclusive access and how many can use a limited resource at once.',
    outcome: 'Evaluate a lock or pool bottleneck from hold time, wait time and downstream capacity.',
    prerequisites: ['blocking-and-async'],
    concepts: [
      { title: 'A hot lock is a serial server', text: 'A lock’s hold time measures occupancy, and its wait time measures the delay before acquisition. Additional workers cannot execute the exclusive section simultaneously. Reduce the critical section or partition state where atomicity and ordering permit. Moving work outside the lock may require a snapshot or a version check.' },
      { title: 'A pool sets admission', text: 'Threads, connections and other pooled objects have different costs. When all slots are occupied, requests can queue, time out or be rejected. Too many slots can move the queue to the database or storage device and increase overhead. Measure acquisition delay, hold duration and downstream pressure before tuning.' },
      { title: 'Estimate an upper bound', text: 'With $m$ equally available slots and mean holding time $d$ seconds per operation, $m/d$ operations per second is the ideal slot-limited capacity in a continuously busy system. Contention or shared downstream limits can reduce it. Use the bound to decide what to measure next.' },
    ],
    examples: [{ title: 'Four database connections', text: 'A 20 ms average hold time gives an ideal bound of 4 / 0.020 s = 200 operations/s. A database saturated at 120 operations/s sets a lower effective limit. Doubling connections can raise in-flight work without raising goodput.' }],
    applications: '**Protect correctness when shortening holds.** Move encoding outside a lock by copying a consistent snapshot under the lock. Test shared-state invariants under concurrent writes, including the cost of copying.',
    questions: [{ prompt: 'Every request holds a common exclusive lock for 4 ms. What capacity bound does the shared region impose?', answer: 'One exclusive region can serve at most 1 / 0.004 s = 250 acquisitions/s under the stated constant hold time. Other bottlenecks can lower achieved throughput.' }],
    check: ['pool', 'Pool acquisition waits rise while the database is saturated. What should you test first?', ['Larger pools at the same offered load, without database measurements.', 'Database service demand and bounded admission at the current pool size.', 'More worker threads with unbounded connection requests.'], 1, 'The saturated dependency should be observed directly. Bounded admission helps isolate behaviour instead of shifting the queue downstream.'],
    sources: [modelling, systems('§§2.2–2.3, pp. 23–36 and §5.2, pp. 176–181')],
  }),
  lesson({
    id: 'batching-and-backpressure', title: 'Batching, buffering and backpressure', minutes: 22,
    summary: 'Compare the savings from grouping work with the extra wait, then decide how to handle a full queue.',
    outcome: 'Predict FIFO delays and rejections and state a backpressure policy.',
    prerequisites: ['locks-and-pools', 'reproducible-benchmarks'],
    lab: 'queue', labPrompt: 'Set the waiting slots to zero. Compare the completed p95 with the rejection count, then enable slow service.',
    labModelNote: 'The single server uses fixed arrival spacing and a FIFO queue. Percentiles use completed jobs and must be read alongside rejections.',
    concepts: [
      { title: 'Batches amortise setup', text: 'A batch with setup $a$ and $b$ items at per-item cost $c$ has service cost per item $a/b+c$. The first arrival waits to fill the batch or reach a flush deadline. Choose a maximum age as well as a maximum count. Batching changes retry, ordering and partial failure behaviour.' },
      { title: 'Buffers absorb bursts within a limit', text: 'A buffer decouples short bursts from service. If arrival rate stays above capacity, an unbounded queue grows until a limit is hit elsewhere. A bounded queue exposes overload via wait, admission rejection or dropping according to a defined policy. Backpressure propagates the limit upstream, for example by temporarily withholding permission to send.' },
      { title: 'A long job can delay short jobs', text: 'In first-in, first-out (FIFO) service, a long job at the front delays following jobs. With one server, actual start is the greater of arrival and the server’s previous finish. Queue slots count waiting jobs separately from active jobs. A complete report names admission, delay and completion outcomes.' },
    ],
    examples: [{ title: 'Compare batch overhead and delay', text: 'A 2 ms fixed setup plus 1 ms per item costs 3 ms singly or 10 ms for eight items, averaging 1.25 ms each in service. At 3 ms between arrivals, the first item can wait 21 ms for a full batch. A 10 ms age limit flushes earlier under that arrival pattern.' }],
    applications: '**Explicitly handle overload.** An ingestion client can stop sending when its downstream window is full. If a request must be rejected, preserve the error semantics and avoid immediate unbounded retries that increase offered load.',
    questions: [{ prompt: 'Jobs arrive at 0, 2 and 4 ms, require 5 ms each and have enough FIFO waiting room. What are their response times?', answer: 'They complete at 5, 10 and 15 ms. Subtract their arrivals to obtain 5, 8 and 11 ms.' }],
    check: ['reject', 'Completed p95 improves when a waiting queue is removed. What must you also compare?', ['The wall-clock timezone of the host.', 'The number of event loop implementations.', 'The rejection rate and success budget.'], 2, 'Admission changes the completed population. The system can appear faster because more customers are rejected.'],
    sources: [modelling, systems('§§2.2–2.3, pp. 23–36 and §5.2, pp. 176–181')],
  }),
];

export const optimiseData = [
  lesson({
    id: 'caches-and-invalidation', title: 'Caching, expiry and invalidation', minutes: 22,
    summary: 'Reuse answers while controlling who can read them and how old they may be.',
    outcome: 'Compare hit rate and response cost together with staleness and correctness.',
    prerequisites: ['reproducible-benchmarks'],
    lab: 'cache', labPrompt: 'Enable invalidation on write. Observe how the hit count and stale responses change.',
    labModelNote: 'The replay applies lookups and cache fills instantly at logical event times. The fixed hit and miss costs do not advance its clock.',
    concepts: [
      { title: 'Cache keys encode identity and variants', text: 'A result key must include every dimension that affects the response, such as tenant, object ID, schema version and sometimes authorisation or locale. Treat a cache hit as retrieval of a candidate response. Apply the same correctness and access rules as on a miss.' },
      { title: 'Freshness needs a write policy', text: 'TTL (time to live) limits the age of an entry since it was filled. It can permit stale reads until expiry. Invalidate on update, use versioned keys or revalidate according to the required semantics. Concurrent fills and invalidations can race, so test interleavings as well as an isolated replay.' },
      { title: 'Measure hits and the miss path', text: 'With hit fraction $h$ and fixed costs $t_h$ and $t_m$, mean read latency is $h t_h+(1-h)t_m$. Tails can still be dominated by misses. Eviction, expiration and synchronized refresh affect origin load. Bounded capacity and coalesced refreshes can make a cache easier to operate.' },
    ],
    examples: [{ title: 'Translate hit rate into cost', text: 'At 90% hits of 2 ms and 10% misses of 40 ms, the mean is 0.9 × 2 + 0.1 × 40 = 5.8 ms. In a fixture with exactly 90 hits and 10 misses, nearest-rank p95 is 40 ms.' }],
    applications: '**Do not serve a stale success as fresh.** For a dashboard with a strict freshness requirement, count stale responses separately and record the returned revision. A faster wrong response fails acceptance.',
    questions: [{ prompt: 'A cache filled at 0 s has a TTL of 10 s. The origin changes at 2 s. With no invalidation, can a read at 6 s return stale data?', answer: 'Yes. The entry is 6 s old and still allowed by the TTL. The origin changed after the cached revision was loaded.' }],
    check: ['invalidation', 'Which design most directly protects a per-tenant read-after-write contract?', ['Key by object and invalidate using its revision.', 'Key by tenant and object, and invalidate by revision.', 'Key by tenant and object, and refresh after expiry.'], 1, 'Tenant-aware keys prevent identity collisions, and revision-aware updates can prevent stale entries from satisfying post-write reads.'],
    sources: [caching, cacheLayers, systems('§5.2, pp. 176–181')],
  }),
  lesson({
    id: 'database-query-plans', title: 'Database queries and access paths', illustration: true, minutes: 23,
    summary: 'Read a query plan and validate results and trade-offs after an index change.',
    outcome: 'Interpret a full scan and an indexed range search in SQLite.',
    prerequisites: ['caches-and-invalidation', 'disk-and-network-io'],
    intuition: 'The station dashboard needs a narrow time range for one station. Follow a few rows by hand before asking the database how it finds them.',
    concepts: [
      { title: 'Follow the predicate on five readings', text: `A predicate is the condition that decides whether a row qualifies. Read \`WHERE station = 7 AND t >= 100 AND t < 110\` as three tests: station 7, time at least 100 s, and time below 110 s. A row must pass all three.

| Station | t (s) | Reading | Pass? |
| ---: | ---: | ---: | --- |
| 8 | 103 | 111 | Different station |
| 7 | 110 | 117 | Outside time range |
| 7 | 102 | 109 | Yes |
| 7 | 99 | 106 | Outside time range |
| 7 | 100 | 107 | Yes |

The matching fraction, or **selectivity** here, is 2/5 = 40%. With \`ORDER BY t\` the result is (100, 107), then (102, 109). In the larger script fixture, the same predicate selects 10 of 10,000 rows, or 0.1%. A narrow range like that gives the planner more reason to seek to it directly.` },
      { title: 'Match the access pattern', text: 'An ordered index lets the database go straight to the relevant part of its records. A composite key has more than one column, and their order determines which records are together. Key order `(station, t)` keeps all station 7 rows together, ordered by time. Seek to `(7, 100)`, read through `(7, 102)` and stop before `(7, 110)`. Station 8 is outside this slice. With `(t, station)`, station 8 at 103 s sits inside the time range, mixing station groups in larger data. Indexes that store only the search keys may still require table lookups for the readings. Each index costs storage and write maintenance.' },
      { title: 'Inspect the work chosen by the database', text: 'A plan explains whether the engine scans a table, seeks through an index or builds a temporary sort. Compare the plan’s filter and ordering work with what you predicted from the key order. Measure response times separately under representative data, selectivity and concurrency. [Read a plan and compare the work](#course/database-engineering/db-query-planning-explain) offers a PostgreSQL refresher.' },
      { title: 'Reduce round trips', text: 'Even a fast query can make a slow request when the application runs one query per returned row. Compare a join or bounded bulk fetch. Preserve cardinality, order and authorisation. Broad joins can multiply rows and increase payload size.' },
    ],
    examples: [{ title: 'Compare a scan with an indexed search', text: 'The fixture starts with a table `SCAN` and a temporary sort for `ORDER BY`. With the new index, `SEARCH … (station=? AND t>? AND t<?)` indicates a station lookup bounded by time. The index delivers the rows in time order, removing the separate sort. Both plans must deliver the same ten rows in the same order. To reproduce this comparison, run the optional script with Python 3 and its `sqlite3` module. Plan wording can vary by SQLite release.' + code('python', sqliteExample) }],
    applications: '**Test write cost too.** Compare resource use and timing for the ingest stream before approving the read optimisation. Benchmark a production-shaped read/write mix as well as a read-only probe.',
    questions: [
      { prompt: 'On the five-row fixture, which rows match a query across all stations from 100 s up to 105 s?', answer: 'Station 7 matches at 100 s and 102 s and station 8 matches at 103 s. Selectivity is 3/5 = 60%.' },
      { prompt: 'What index-key order puts all stations\' observations between 100 s and 105 s into one time range?', answer: 'Use the key order (t, station), grouping the matches in one time slice. A tiny table with broad selectivity may still favor a scan.' },
      { prompt: 'An index on (station, t) fixes a range query, but the endpoint still issues 100 sequential queries per request. Which evidence distinguishes query cost from round trips?', answer: 'Record query count, database execution time and client-observed round-trip spans. Many small gaps can dominate after query execution is reduced. Test a batched form with equivalent results.' },
    ],
    check: ['ordering', 'Why can (station, t) help a query filtering one station and sorting by time?', ['It groups that station’s index entries in time order.', 'It converts all request latencies to a mean.', 'It guarantees a covering index for every selected field.'], 0, 'The leading equality selects a contiguous range and the second key orders that range. Other selected columns may still require table access.'],
    sources: [sqlite, systems('§5.2, pp. 176–181 and §8.3, File Systems concepts')],
  }),
];
