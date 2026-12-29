import { lesson } from './lesson.js';
import { code, localityCpp, loopDelayJs, serialisationJs, sqliteExample, storagePython } from './examples.js';
import { cacheLayers, caching, fileSync, loopDelay, modelling, nodeTiming, perf, sqlite, systems, zlib } from './sources.js';

export const reduceWork = [
  lesson({
    id: 'complexity-and-locality', title: 'Complexity and data locality', minutes: 24,
    summary: 'Compare how much work grows with input size and how memory layout changes the cost.',
    outcome: 'Choose a representation using scaling evidence, memory footprint and output equivalence.',
    prerequisites: ['reproducible-benchmarks', 'sampling-and-flame-graphs'],
    intuition: 'To find a name in an unsorted list of guests you may have to read every line. Twice as many guests mean twice the reading. It also matters where the pages are: ten names on one page are read faster than ten names on ten pages.',
    conceptFigures: {
      'Count work over the input range': 'growth-doubling',
      'Follow the data through the memory hierarchy': 'cache-lines',
      'Bound the system benefit': 'system-benefit',
    },
    lab: 'locality', labPrompt: 'Read the table along its rows, then down its columns. Then raise the number of rows the cache keeps. When does the direction stop mattering?',
    labModelNote: 'The cache removes the row that was used longest ago. Counts come from replaying all 64 reads. No times are shown, because they depend on the computer.',
    concepts: [
      { title: 'Count work over the input range', text: 'Before you measure, count how the work grows with the input. To find something in an unsorted list of $n$ rows, you may have to look at all of them. This is written $O(n)$: twice the rows, twice the work. $O(1)$ means that the work stays about the same.\n\nA **hash index** calculates from the search value where the entry should be. It costs about $O(n)$ once to build, and then usually $O(1)$ for each lookup.\n\nThe index also needs memory, and every change must update it. For a small list or a few lookups, reading everything can be faster.' },
      { title: 'Follow the data through the memory hierarchy', text: 'A processor is much faster than main memory. So it keeps copies of recently used data in small, fast memories, the **CPU caches**. Data arrives there in blocks of neighbouring bytes, called **cache lines**. A common size is 64 bytes.\n\nIf you read neighbours one after the other, one block serves several reads. The processor also notices the pattern and fetches the next block early. If you jump far with every step, you may use only one value from each block before it is replaced.\n\nThis cache is part of the processor. It is not the same as a cache for web pages or query results, which comes later in the course.' },
      { title: 'Bound the system benefit', text: 'Making one step faster helps only as much as that step matters. Suppose it takes the fraction $f$ of the time and becomes $s$ times faster, and everything else stays the same. The whole is then $1/(1-f+f/s)$ times as fast. This is known as **Amdahl’s law**.\n\nA step with 30% of the time that becomes four times faster gives $1/(0.70+0.30/4)\\approx1.29$.\n\nThe formula assumes that the other steps do not change. If they compete for the same processor or disk, they may become faster or slower too.' },
    ],
    examples: [
      { title: 'Predict a doubling before timing it', text: 'At 1,000 rows, one unsuccessful scan makes 1,000 comparisons. At 2,000 rows it makes 2,000, a factor of two.\n\nCompare every unordered pair of rows once and the count is $n(n-1)/2$. It grows from 499,500 to 1,999,000, about fourfold.\n\nA hash index still builds from twice as many rows, while the expected cost of a lookup stays roughly flat under similar hash and load conditions. Count work first, then measure elapsed time across sizes to see whether allocation or a cache boundary changes the timing ratio.' },
      { title: 'Replay identical C++ data in two orders', text: 'Save as locality.cpp, compile with clang++ -std=c++17 -O2 locality.cpp -o locality, and run ./locality row 8 and ./locality column 8.\n\nCheck equal checksums, alternate run order and compare variation. The matrix is a locality probe. Transfer the hypothesis to the actual layout and working set before making a release decision.' + code('cpp', localityCpp) },
      { title: 'Sample the locality workload on Linux', text: 'Use a Linux host or guest with clang++ and perf installed and permission to record user-space CPU-clock events. Build the same locality.cpp with optimisation, debug symbols and frame pointers.\n\nUse an unprofiled run for timing and a separate recording for attribution. In the report, check the event and sample counts, find main and its callers, and note unresolved frames before comparing stack weights.\n\nIf the run gathers too few samples, increase the repeat count for diagnosis. Compare row and column variants with the same repeat count and check their checksums.' + code('sh', 'clang++ -std=c++17 -O2 -g -fno-omit-frame-pointer locality.cpp -o locality\n./locality column 40\nperf --version\nperf record -e cpu-clock:u -F 99 --call-graph fp -- ./locality column 40\nperf report --stdio') },
    ],
    applications: '**Keep the meaning when you add an index.** Suppose two rows have the same key. Reading from the top returns the first one, but a dictionary often keeps the last one. Decide which is right before you replace one with the other.',
    questions: [
      { prompt: 'A serial stage takes 10% of runtime and is sped up fivefold. What speedup follows under the fixed-other-work model?', answer: 'Remaining time is 0.90 + 0.10/5 = 0.92 of baseline. Speedup is about 1.09×.' },
      { prompt: 'An unsuccessful linear scan evaluates 4,000 rows. How many comparisons will it make after two doublings?', answer: 'Two doublings quadruple the row count, giving 16,000 comparisons.' },
      { prompt: 'How does the number of unordered pairs grow when an all-pairs workload doubles its input size twice?', answer: 'The row count grows by four, so the number of pairs grows by about 16 for large inputs.' },
    ],
    check: ['stride', 'What can explain unequal row and column traversal times with equal checksums and operation counts?', ['Different arrival rates at the network interface.', 'Different spatial locality and effective cache-line use.', 'Different timeouts in the connection pool.'], 1, 'A strided walk can touch another cache line before reusing nearby data. Both walks can sum the same elements.'],
    sources: [perf, systems('§2.6, pp. 62–68 and §6.4, pp. 229–243'), { label: 'Clang Compiler User’s Manual, compiler options', url: 'https://clang.llvm.org/docs/UsersManual.html' }],
  }),
  lesson({
    id: 'disk-and-network-io', title: 'Disk and network I/O',
    summary: 'Follow a read or write to see which time goes to waiting, moving bytes or work on another computer.',
    outcome: 'Design separate warm-cache and device- or network-limited measurements with explicit completion boundaries.',
    prerequisites: ['sampling-and-flame-graphs'],
    intuition: 'When you order something, the shop first writes the order down, later packs the parcel and at last hands it to you. “Done” means something different at each point. Saving a file and calling another computer also have several such points.',
    conceptFigures: {
      'Operations and bytes are complementary': 'small-or-large',
      'The network has fixed and payload costs': 'download-budget',
    },
    figureAfter: 'A file operation crosses several boundaries',
    concepts: [
      { title: 'A file operation crosses several boundaries', text: 'Input and output, **I/O** for short, means moving data between a program and a disk, a network or another device.\n\nThe operating system keeps recently used parts of files in main memory, in the **page cache**. A read can therefore finish without touching the disk. A write usually returns as soon as the data is in this memory. If the power fails a moment later, the data may be lost.\n\nA **sync** call asks the system to bring the data to the storage device and waits for it. If your requirement says that saved data must survive a power failure, measure up to the end of that call. Use test files on a computer that nobody else needs at that moment.' },
      { title: 'Operations and bytes are complementary', text: 'Every request to a disk or another computer has a start-up cost, however small it is. Moving the data then takes time for each byte. Many small requests are limited by the first cost, and a few large ones by the second.\n\nDisks are therefore described by two numbers: how many operations they can do in a second (**IOPS**), and how many bytes.\n\nSeveral requests at the same time can use a device better. Too many only wait in line. Record how large your requests are, how many run together, and whether they read neighbouring places or jump around.' },
      { title: 'The network has fixed and payload costs', text: 'Before the first byte of an answer arrives, several things happen. The name of the other computer is looked up (DNS). A connection is opened, and its encryption is agreed (TLS). Then the question travels, the other side works, and the answer comes back.\n\nThis part hardly depends on the size of the answer. The transfer that follows does.\n\nIf you use an open connection again, the next request saves the opening. On a busy network, lost data must be sent again, so some requests take much longer than others.' },
    ],
    examples: [
      { title: 'Budget a download', text: 'A 2 MB payload at an effective 10 MB/s takes 200 ms to transfer. With 40 ms setup and 30 ms of remote work, and no overlap, the budget is 270 ms. Trace boundaries to see which stages actually overlap.' },
      { title: 'Measure write, sync and repeated read separately', text: 'Save as storage.py and run python3 storage.py from a writable directory on the filesystem under test with room for a 16 MiB temporary file. The write plus flush moves data out of the Python buffer. The next measurement captures additional time through fsync on the open file. The script verifies byte equality outside each read timer. Both reads follow a write, so either can be served by the page cache.\n\nTo investigate device work, record device bytes and request latency over the same windows on an isolated host and state the filesystem and cache conditions.\n\nA sync call probes this file boundary. Persistence guarantees for file creation, rename, storage caches and power loss require their own contract.' + code('python', storagePython) },
    ],
    applications: '**Measure what you promise.** If the service says “saved” only when the data is safe, the measurement must include the sync call. Closing a file is not enough. The data may still be only in main memory.',
    questions: [{ prompt: 'A second read reaches 2 GB/s on a 500 MB/s storage device. Which experiment would test whether this is a page-cache result?', answer: 'Compare controlled first-access and repeated reads with an isolated fixture and inspect storage counters. If repeated reads show no matching increase in device bytes, they can be served from memory.' }],
    check: ['boundary', 'Which measurement fits a write acknowledgement that promises durable data?', ['Time until the application formats the record.', 'Time until the buffered write call returns.', 'Time through the required persistence operation.'], 2, 'Measure the boundary named by the contract, including storage and synchronisation requirements.'],
    sources: [cacheLayers, fileSync, systems('Chs. 8–10, File Systems, Disks and Network')],
  }),
  lesson({
    id: 'serialisation-costs', title: 'Serialisation and payload cost',
    summary: 'Compare the work of encoding data with the time saved by transferring fewer bytes.',
    outcome: 'Evaluate a representation using payload bytes, round-trip equality and CPU cost.',
    prerequisites: ['disk-and-network-io'],
    intuition: 'A shelf travels as a flat pack. Taking it apart and building it up again costs time, but the parcel is smaller. For a trip across the country this pays. For a trip to the next room you would carry the shelf as it is.',
    conceptFigures: {
      'Count copies and conversions': 'wire-bytes',
      'Compression depends on the bottleneck': 'compress-or-not',
      'The format carries a contract': 'lost-in-format',
    },
    lab: 'codec', labPrompt: 'Find a link speed at which both ways take equally long. Then change the size of the payload. Does the winner change?',
    labModelNote: 'All steps follow one another and nothing else uses the link. Real programs can compress and send at the same time.',
    concepts: [
      { title: 'Count copies and conversions', text: 'In memory, data is spread over many places. To send it, a program must write it as one row of bytes. This is **serialisation**, or encoding. The receiver does the reverse, decoding.\n\nOn the way the program may create temporary objects, copy text and compress the result. Measure this work on both sides.\n\nCount the bytes that really travel. The number of characters is not the same, because in the common encoding UTF-8 a character takes one to four bytes.' },
      { title: 'Compression depends on the bottleneck', text: 'Compression makes the data smaller but costs work before and after the transfer. If the link carries $R$ bytes a second, saving $B$ bytes saves about $B/R$ seconds.\n\nYou get the answer earlier only if this saving is larger than the additional work. On a slow link it often is. On a fast one it may not be.\n\nThere can be another reason to compress. If traffic costs money and the time stays within its budget, smaller data is still useful.' },
      { title: 'The format carries a contract', text: 'The receiver must get the same meaning, not just the same number of bytes. Check units, missing values, very large numbers, and where one record ends. Old programs must also be able to read data in a newer form.\n\nWith **streaming**, the receiver works on the first records while the rest is still on its way. This needs less memory and shows something earlier. You then need a rule for what happens if the transfer stops in the middle.' },
    ],
    examples: [{ title: 'Verify a compressed JSON transport in Node', text: 'Save as encode.mjs and run node encode.mjs. Compare the byte counts, and observe the timing categories. The decode-and-check timing includes a correctness assertion.\n\nTo estimate codec costs separately, time just the decode and validate outside the timer.' + code('javascript', serialisationJs) }],
    applications: '**Do not hold up others.** The example compresses while everything else in the program waits. This is fine for an experiment. A busy server should compress in the background. The next lesson shows why.',
    questions: [{ prompt: 'Compression saves 80 kB at 20 MB/s and costs 6 ms of additional processing. What is the serial-path latency change?', answer: 'Transfer saves 80,000 / 20,000,000 s = 4 ms. Added processing is 6 ms, so the transfer plus processing path is about 2 ms slower.' }],
    check: ['roundtrip', 'Which evidence supports changing an API payload format?', ['Stable response bytes and verified encoder throughput.', 'Faster decoding and lower compression memory use.', 'Measured bytes and codec costs with schema checks.'], 2, 'The change trades transfer against codec cost and needs to preserve the meaning of the payload.'],
    sources: [nodeTiming, zlib, systems('§5.2, pp. 176–181 and Ch. 10, Network')],
  }),
];

export const manageConcurrency = [
  lesson({
    id: 'blocking-and-async', title: 'Blocking, async and event loops',
    summary: 'Overlap independent waits and identify work that blocks an event loop.',
    outcome: 'Explain when asynchronous I/O helps and how to detect a CPU-bound event loop.',
    prerequisites: ['disk-and-network-io'],
    intuition: 'You put the kettle on and cut the bread while the water heats. Two waits can share the same minutes. But if somebody on the phone keeps you for ten minutes, neither the tea nor the bread gets ready. One pair of hands does one thing at a time.',
    conceptFigures: {
      'Separate waiting from work': 'loop-blocked',
      'Measure event loop delay and resource limits': 'loop-delay',
    },
    figureAfter: 'Overlap independent waits',
    lab: 'event-loop', labPrompt: 'Look at which presses are answered late. Cut the long job into two pieces, then into twelve. What does this do to the presses, and what to the job itself?',
    labModelNote: 'A press needs 5 ms, and the pieces are equally long. Between two pieces the loop first takes the presses that wait.',
    concepts: [
      { title: 'Separate waiting from work', text: 'A **blocking** call keeps the program at that line until the operation has finished. With **asynchronous** calls, async for short, the program starts the operation, does something else and comes back when the result is there.\n\nJavaScript uses an **event loop**. It takes one waiting task at a time, runs it to its end and takes the next. The function it runs is called a **callback**. If one callback calculates for a long time, all others wait, and the page does not react.\n\nWriting `async` in front of a function does not change this. It helps with waiting, not with calculating.' },
      { title: 'Overlap independent waits', text: 'If two calls do not need each other’s result, start both at once. The waiting times then overlap, and you have both answers when the later one arrives.\n\nThe other computers still have to do all the work, and now they get it at the same time. So limit how many calls run together. Also set a latest time after which you stop waiting, and cancel the calls that nobody needs any more.' },
      { title: 'Measure event loop delay and resource limits', text: 'To see whether the loop is blocked, set a timer and note how late it fires. This lateness is the **event loop delay**. Also measure how long your callbacks run and how long requests wait for other things.\n\nSome functions that look asynchronous only pass the work to a small group of helper threads. This group can be full as well.\n\nYou can move a long calculation to another thread. Include the time for sending the data there and back, because for small jobs this costs more than it saves.' },
    ],
    examples: [
      { title: 'Compare a serial and an overlapped wait', text: 'Each operation spends 1 ms dispatching followed by 5 ms waiting. Serial execution finishes after 12 ms. With serial dispatch but overlapped waits, operation B dispatches at 1 ms and finishes at 7 ms, with A finishing at 6 ms.' },
      { title: 'Measure a blocked Node event loop', text: 'Save as loop-delay.mjs. Run node loop-delay.mjs wait and node loop-delay.mjs block in separate processes with Node.js 20 or later.\n\nBoth spend about 120 ms in the test phase. The histogram samples timer intervals, expressed in nanoseconds by Node and converted here to milliseconds. With 10 ms resolution, an idle baseline has intervals around 10 ms. Inspect max for a rare stall that p95 can miss.\n\nRepeat in alternating order and keep the sample counts. This probe concerns the local loop, while traces or downstream wait metrics are needed to attribute a real request delay.' + code('javascript', loopDelayJs) },
    ],
    applications: '**Do not start everything at once.** Before you send a hundred calls together, find out how many the other service can handle at a time. Then compare a few fixed limits, for example 4, 8 and 16.',
    questions: [
      { prompt: 'Two independent HTTP calls take 35 ms and 60 ms. If they start together and the join costs 5 ms, what is their ideal elapsed time?', answer: 'The join starts when the slower response arrives at 60 ms. Add 5 ms for a total of 65 ms, assuming the calls do not contend for resources.' },
      { prompt: 'The delay probe shows similar p95s but a much higher maximum in block mode. Which evidence would you use to determine whether the stall affected traffic?', answer: 'Align the stall with request arrivals, callback times and request traces. A single long timer interval can exceed the maximum of the wait case without changing most samples.' },
    ],
    check: ['loop', 'What delays other callbacks during synchronous JSON parsing inside an async function?', ['The synchronous parsing occupies the event loop thread.', 'The async declaration creates a separate parser thread.', 'The operating system records less scheduler activity.'], 0, 'An async declaration does not move synchronous execution to another thread.'],
    sources: [loopDelay, systems('§5.2, pp. 176–181 and §5.6, pp. 213–215')],
  }),
  lesson({
    id: 'locks-and-pools', title: 'Lock contention and resource pools',
    summary: 'Measure how long workers wait for exclusive access and how many can use a limited resource at once.',
    outcome: 'Evaluate a lock or pool bottleneck from hold time, wait time and downstream capacity.',
    prerequisites: ['blocking-and-async'],
    intuition: 'An office with one key to the archive has a simple rule: whoever has the key goes in, the others wait. More staff do not make the archive faster. It helps to stay inside only as long as necessary.',
    conceptFigures: {
      'A hot lock is a serial server': 'shorter-hold',
      'A pool sets admission': 'queue-moves',
      'Estimate an upper bound': 'slots-bound',
    },
    figureAfter: 'A hot lock is a serial server',
    lab: 'lock', labPrompt: 'Add workers one at a time until the lock is full. Then make the lock time shorter. Which change gives more rounds a second?',
    labModelNote: 'Every worker repeats the same steps with fixed times. The workers get the lock in the order in which they ask.',
    concepts: [
      { title: 'A hot lock is a serial server', text: 'A **lock** makes sure that only one thread at a time changes some shared data. A thread that wants a taken lock has to wait. A lock that many threads want all the time is called hot.\n\nMeasure two times. The **hold time** is how long a thread keeps the lock. The **wait time** is how long it waited to get it. More threads cannot make the locked part faster, because only one can be inside.\n\nSo do less while you hold the lock, or use separate locks for separate data. You can copy the data quickly and work on the copy afterwards. But the data may change in the meantime, so check whether this is allowed.' },
      { title: 'A pool sets admission', text: 'Opening a database connection is slow, so programs keep some open and lend them out. Such a stock is called a **pool**. The same is done with threads.\n\nIf all are in use, the next request waits, or it is refused after some time. A larger pool lets more requests through. If the database cannot work on more at once, they now wait there instead, and this can even slow it down.\n\nBefore you change the size, measure how long requests wait for a connection, how long they keep it, and how busy the database is.' },
      { title: 'Estimate an upper bound', text: 'You can estimate the best possible rate on paper. With $m$ connections and $d$ seconds of use for each operation, at most $m/d$ operations finish each second. This would need every connection to be busy without a break.\n\nThe real rate is lower, or limited by something else. If you measure far less than this number, the pool is not the reason, and you can look elsewhere.' },
    ],
    examples: [{ title: 'Four database connections', text: 'A 20 ms average hold time gives an ideal bound of 4 / 0.020 s = 200 operations/s. A database saturated at 120 operations/s sets a lower effective limit. Doubling connections can raise in-flight work without raising goodput.' }],
    applications: '**Stay correct when you shorten the hold time.** Take a complete copy while you hold the lock and encode it afterwards. Test with several threads that write at the same time, and count the cost of the copy too.',
    questions: [{ prompt: 'Every request holds a common exclusive lock for 4 ms. What capacity bound does the shared region impose?', answer: 'One exclusive region can serve at most 1 / 0.004 s = 250 acquisitions/s under the stated constant hold time. Other bottlenecks can lower achieved throughput.' }],
    check: ['pool', 'Pool acquisition waits rise while the database is saturated. What should you test first?', ['Larger pools at the same offered load, without database measurements.', 'Database service demand and bounded admission at the current pool size.', 'More worker threads with unbounded connection requests.'], 1, 'The saturated dependency should be observed directly. Bounded admission helps isolate behaviour instead of shifting the queue downstream.'],
    sources: [modelling, systems('§§2.2–2.3, pp. 23–36 and §5.2, pp. 176–181')],
  }),
  lesson({
    id: 'batching-and-backpressure', title: 'Batching, buffering and backpressure', minutes: 22,
    summary: 'Compare the savings from grouping work with the extra wait, then decide how to handle a full queue.',
    outcome: 'Predict FIFO delays and rejections and state a backpressure policy.',
    prerequisites: ['locks-and-pools', 'reproducible-benchmarks'],
    lab: 'queue', labPrompt: 'Set the waiting slots to zero and compare the p95 with the number of rejected jobs. Then set the arrival spacing to 5 ms and let every fifth job need 15 ms. How many places are enough now?',
    labModelNote: 'One worker takes the jobs in order of arrival. The percentiles describe only the jobs that got in, so read them together with the rejections.',
    intuition: 'A lift waits a moment so that more people can get in. One trip for eight people costs less than eight trips, but the first person waits longest. And when the lobby is full, somebody has to say that no more people can come in.',
    conceptFigures: {
      'Batches amortise setup': ['batch-cost', 'fill-wait'],
      'Buffers absorb bursts within a limit': 'burst-or-overload',
      'A long job can delay short jobs': 'long-job-first',
    },
    concepts: [
      { title: 'Batches amortise setup', text: 'Some work has a fixed cost for each call, such as preparing a transfer. A **batch** handles several items in one call and shares that cost. With preparation $a$, $b$ items and the cost $c$ for each item, one item costs $a/b+c$.\n\nThe price is waiting. The first item has to wait until the batch is full. So also set a time limit, after which the batch leaves even if it is not full.\n\nThink about failures as well. If one item of the batch is bad, do you repeat all of them?' },
      { title: 'Buffers absorb bursts within a limit', text: 'A **buffer** or queue holds work until somebody has time for it. It helps when many jobs arrive at once and then fewer follow. If more work arrives all the time than can be done, no buffer is large enough.\n\nA queue without a limit then fills the memory. A queue with a limit shows the overload early. You have to decide what happens at the limit: wait, refuse, or drop something.\n\n**Backpressure** passes the limit back to the sender. The sender gets no permission to send more until there is space again.' },
      { title: 'A long job can delay short jobs', text: 'In a queue that works in order of arrival, called first in, first out (**FIFO**), one long job holds up all the jobs behind it, even very short ones.\n\nWith one worker, a job starts when it has arrived and the job before it has finished, whichever is later. The places in the queue count only the jobs that wait, not the one that is being worked on.\n\nA complete report says how many jobs got in, how long they waited, and how many were finished.' },
    ],
    examples: [{ title: 'Compare batch overhead and delay', text: 'A 2 ms fixed setup plus 1 ms per item costs 3 ms singly or 10 ms for eight items, averaging 1.25 ms each in service. At 3 ms between arrivals, the first item can wait 21 ms for a full batch. A 10 ms age limit flushes earlier under that arrival pattern.' }],
    applications: '**Plan for too much work.** A station that sends readings can pause when the receiver has no space. If a request has to be refused, say so clearly. The sender should wait before it tries again. Immediate repeats only add to the overload.',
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
    lab: 'cache', labPrompt: 'Turn on “Invalidate on write” and compare the hits with the stale reads. Then turn it off and try to avoid stale reads with a short time to live. What does each way cost?',
    labModelNote: 'Reads and refills happen at once at the times shown. The costs of a hit and a miss are added up separately and do not move the clock.',
    intuition: 'You write the opening hours of the library on a note on your fridge. Looking at the fridge is much faster than calling the library. The note is useful until the hours change and nobody tells you.',
    conceptFigures: {
      'Cache keys encode identity and variants': 'key-needs-tenant',
      'Freshness needs a write policy': 'stale-window',
      'Measure hits and the miss path': 'hits-and-tail',
    },
    concepts: [
      { title: 'Cache keys encode identity and variants', text: 'A **cache** keeps the answers to earlier questions. The **key** is the name under which an answer is stored. If the answer is there, this is a **hit**. If not, it is a **miss**, and the program has to ask the original source.\n\nThe key must contain everything that changes the answer: the customer, the station, the language, sometimes also what the person is allowed to see. A program that serves several customers calls each of them a **tenant**.\n\nA stored answer needs the same checks as a fresh one. Speed does not excuse showing the data of another customer.' },
      { title: 'Freshness needs a write policy', text: 'A stored answer that is out of date is called **stale**. The simplest protection is a **time to live** (TTL): after so many seconds the answer may no longer be used. Until then it can still be wrong.\n\nIf you know when the data changes, you can remove the stored answer at that moment. This is called **invalidation**. You can also put a version number into the key, or ask the source whether the answer is still valid.\n\nTake care when two things happen at once. One request may read the old value, and store it just after another has removed it. Test this order of events too.' },
      { title: 'Measure hits and the miss path', text: 'Let $h$ be the fraction of hits, $t_h$ the time for a hit and $t_m$ the time for a miss. The mean time is $h t_h+(1-h)t_m$.\n\nThe mean can look very good while the slowest replies stay slow, because they are the misses. So report both.\n\nIf a popular answer expires, many requests may ask the source at the same moment. Let only one of them fetch it while the others wait for that result. Also limit the size of the cache, so that it cannot use up the memory.' },
    ],
    examples: [{ title: 'Translate hit rate into cost', text: 'At 90% hits of 2 ms and 10% misses of 40 ms, the mean is 0.9 × 2 + 0.1 × 40 = 5.8 ms. In a fixture with exactly 90 hits and 10 misses, nearest-rank p95 is 40 ms.' }],
    applications: '**Count old answers.** If the dashboard must show current values, record the version of each answer and count the old ones separately. A fast answer that is out of date does not meet the requirement.',
    questions: [{ prompt: 'A cache filled at 0 s has a TTL of 10 s. The origin changes at 2 s. With no invalidation, can a read at 6 s return stale data?', answer: 'Yes. The entry is 6 s old and still allowed by the TTL. The origin changed after the cached revision was loaded.' }],
    check: ['invalidation', 'Which design most directly protects a per-tenant read-after-write contract?', ['Key by object and invalidate using its revision.', 'Key by tenant and object, and invalidate by revision.', 'Key by tenant and object, and refresh after expiry.'], 1, 'Tenant-aware keys prevent identity collisions, and revision-aware updates can prevent stale entries from satisfying post-write reads.'],
    sources: [caching, cacheLayers, systems('§5.2, pp. 176–181')],
  }),
  lesson({
    id: 'database-query-plans', title: 'Database queries and access paths', minutes: 23,
    summary: 'Read a query plan and validate results and trade-offs after an index change.',
    outcome: 'Interpret a full scan and an indexed range search in SQLite.',
    prerequisites: ['caches-and-invalidation', 'disk-and-network-io'],
    intuition: 'In a phone book you find a surname at once, because the book is sorted by surname. To find everybody who lives in Mill Lane, you would have to read the whole book. A database has the same problem, and it can have several “books”.\n\nThe station dashboard needs a narrow time range for one station. Follow a few rows by hand before asking the database how it finds them.',
    conceptFigures: {
      'Inspect the work chosen by the database': 'scan-or-seek',
      'Reduce round trips': 'round-trips',
    },
    figureAfter: 'Match the access pattern',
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
      { title: 'Match the access pattern', text: 'An **index** is a sorted list that leads to the rows. If it is sorted by more than one column, the order of the columns decides which entries lie together.\n\nWith the order `(station, t)`, all entries of station 7 are together and sorted by time. The database jumps to `(7, 100)`, reads on through `(7, 102)` and stops before `(7, 110)`. It never meets station 8.\n\nWith the order `(t, station)`, station 8 at 103 s lies in the middle of the wanted times. In a large table many entries of other stations would be in between.\n\nOften the index contains only the search columns. The database then has to visit the table for the reading itself. Every index also needs space, and each write has to update it.' },
      { title: 'Inspect the work chosen by the database', text: 'The database decides how to run your query. Its **query plan** tells you what it chose: read the whole table (a **scan**), jump into an index (a **seek** or search), or sort the result in an additional step.\n\nCompare the plan with what you expected from the order of the index. Then measure the times separately, with a realistic amount of data and several users at once. [Read a plan and compare the work](#course/database-engineering/db-query-planning-explain) shows the same for PostgreSQL.' },
      { title: 'Reduce round trips', text: 'A **round trip** is one question to the database and its answer. Suppose a program first asks for a list of stations and then sends one more query for each of them. Every query may be fast, but the travelling adds up.\n\nAsk for everything at once, with a join or with a list of station numbers. Check that you still get the same rows, in the same order, and only those the user may see. A careless join can return rows several times and send much more data.' },
    ],
    examples: [{ title: 'Compare a scan with an indexed search', text: 'The fixture starts with a table `SCAN` and a temporary sort for `ORDER BY`. With the new index, `SEARCH … (station=? AND t>? AND t<?)` indicates a station lookup bounded by time. The index delivers the rows in time order, removing the separate sort.\n\nBoth plans must deliver the same ten rows in the same order. To reproduce this comparison, run the optional script with Python 3 and its `sqlite3` module. Plan wording can vary by SQLite release.' + code('python', sqliteExample) }],
    applications: '**Test the writes too.** The new index makes every new reading a little more expensive to store. Measure with the real mix of reads and writes before you decide.',
    questions: [
      { prompt: 'On the five-row fixture, which rows match a query across all stations from 100 s up to 105 s?', answer: 'Station 7 matches at 100 s and 102 s and station 8 matches at 103 s. Selectivity is 3/5 = 60%.' },
      { prompt: 'What index-key order puts all stations\' observations between 100 s and 105 s into one time range?', answer: 'Use the key order (t, station), grouping the matches in one time slice. A tiny table with broad selectivity may still favor a scan.' },
      { prompt: 'An index on (station, t) fixes a range query, but the endpoint still issues 100 sequential queries per request. Which evidence distinguishes query cost from round trips?', answer: 'Record query count, database execution time and client-observed round-trip spans. Many small gaps can dominate after query execution is reduced. Test a batched form with equivalent results.' },
    ],
    check: ['ordering', 'Why can (station, t) help a query filtering one station and sorting by time?', ['It groups that station’s index entries in time order.', 'It converts all request latencies to a mean.', 'It guarantees a covering index for every selected field.'], 0, 'The leading equality selects a contiguous range and the second key orders that range. Other selected columns may still require table access.'],
    sources: [sqlite, systems('§5.2, pp. 176–181 and §8.3, File Systems concepts')],
  }),
];
