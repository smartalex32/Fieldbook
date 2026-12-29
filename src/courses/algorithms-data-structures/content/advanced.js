import { checkpoints } from './assessments.js';
import { algorithms, designAlgorithms, introAlgorithms, practice, reading } from './lesson.js';

const bloom = {
  label: 'Burton Bloom, Space/Time Trade-offs in Hash Coding with Allowable Errors (1970)',
  url: 'https://courses.cs.washington.edu/courses/csep521/21wi/readings/bloom_cacm.pdf',
};
const sketch = {
  label: 'Cormode and Muthukrishnan, An Improved Data Stream Summary (2005)',
  url: 'https://cs.au.dk/~gerth/madalgo/old-madalgo.au.dk/img/SumSchoo2007_Lecture%20slides/Bibliography/p14_Cormode_JAl_05.pdf',
};
const external = {
  label: 'Ramakrishnan and Gehrke, Minibase, External Sorting',
  url: 'https://pages.cs.wisc.edu/~dbbook/openAccess/Minibase/joins/ext_sort.html',
};
const paging = {
  label: 'Tim Roughgarden, CS369N, Models of Data in Online Paging',
  url: 'https://theory.stanford.edu/~tim/f09/l2.pdf',
};
const scan = {
  label: 'Guy E. Blelloch, Prefix Sums and Their Applications',
  url: 'https://www.cs.cmu.edu/afs/cs.cmu.edu/project/scandal/public/papers/CMU-CS-90-190.html',
};

export const largeData = [
  reading({
    id: 'data-at-scale',
    figureAfter: 'Read an instrument stream in pieces',
    conceptFigures: {
      'Count movements alongside calculations': 'neighbours-travel',
      'Keep the guarantee with the answer': 'error-directions',
    },
    intuition: 'A shop can count its customers with one clicker, however many come in. To know who they were, it needs a visitors’ book that grows all day. Data that keeps arriving raises the same choice: a small summary, or everything stored in an orderly way.',
    title: 'What changes when input keeps arriving?',
    summary: 'Explain why one-pass input, limited memory and parallel execution change the design.',
    prerequisites: ['backtracking-and-bounds', 'hash-tables'],
    sources: [sketch, external, scan],
    concepts: [
      ['Read an instrument stream in pieces', 'An instrument sends records faster than the workstation can keep years of them in memory. It can maintain a small summary, send sorted batches to disk or partition the work. The design depends on whether a later question needs all original values or only a bounded estimate.'],
      ['Count movements alongside calculations', 'Reading neighbouring records lets one transfer carry several useful values. Reading one scattered value at a time can require many more transfers for the same arithmetic. Adding workers helps when their tasks are independent and they can exchange partial results cheaply.'],
      ['Keep the guarantee with the answer', 'A rough alert about a frequent event and an exact audit give different evidence. Record the size of the retained state and whether an error can make the answer larger, smaller or both. For a coding or sorting stage, preserve enough information to recover what downstream consumers need.'],
    ],
  }),
  practice({
    id: 'matching-and-coding',
    figureAfter: 'Reuse partial pattern matches',
    conceptFigures: {
      'Reuse partial pattern matches': 'prefix-table',
      'Verify a rolling fingerprint': 'rolling-window',
      'Give frequent symbols shorter bit paths': 'short-paths',
    },
    title: 'Match patterns and shorten encodings',
    summary: 'Trace prefix fallback, verify rolling fingerprints and build an unambiguous prefix code.',
    prerequisites: ['data-at-scale', 'heaps-tries-and-dsu'],
    sources: [algorithms('§5.3, Substring Search', '53substring/'), algorithms('§5.5, Data Compression', '55compression/')],
    intuition: "When a text match breaks partway through, some letters can still begin the next match. A prefix table tells you which part to keep, so you do not start from scratch.",
    lab: 'match',
    labPrompt: 'The lab opens at the first mismatch. See which letters are kept. Then choose “Start again” and compare the number of comparisons. Try the text AAAAAA…, where the difference is larger.',
    labModelNote: 'One comparison is one letter of the text against one letter of the pattern. Building the small table is not counted.',
    concepts: [
      ['Reuse partial pattern matches', 'The **Knuth–Morris–Pratt (KMP)** method first studies the pattern. For each length of matched text it notes how many letters at the end of the match also begin the pattern. The whole match does not count, only a shorter part.\n\nOn mismatch after matching a prefix, fall back to that length and retry the same text symbol. The text cursor never rewinds. A fallback can only give up letters that were matched earlier, so there are no more fallbacks than matches. Preparing the table and searching together use $O(m+n)$ work for $m$ pattern symbols and $n$ text symbols. The table has $O(m)$ entries.'],
      ['Verify a rolling fingerprint', 'The **Rabin–Karp** method treats the $m$ symbols in a window as the digits of one number. It keeps only the remainder after division by a fixed number, which is the window’s **fingerprint**.\n\nAs the window moves, the fingerprint is updated by subtracting the outgoing leading digit’s contribution, shifting and adding the new digit. Different windows can have the same fingerprint. When it equals that of the pattern, compare the letters themselves.\n\nThe rolling pass has linear update cost, but verification can cost $O(nm)$ when many windows collide or many matches require full comparisons. State how characters become numbers and make sure the arithmetic cannot overflow.'],
      ['Give frequent symbols shorter bit paths', 'A **prefix code** uses bit sequences where no complete code is a prefix of another. Huffman coding repeatedly merges the two least frequent nodes with a min-heap. Each symbol ends up at a leaf of a tree, and the steps down to it, 0 for left and 1 for right, are its code. No other binary prefix code gives a shorter total for the same frequencies.\n\nA decoder needs the code tree or equivalent code lengths, and it must know where the message ends.'],
    ],
    example: ['Build and price a code', 'For frequencies A=5, B=2, C=1 and D=1, merge C and D, then merge that weight-2 node with B, then combine with A. Code lengths are 1, 2, 3 and 3 bits. The nine-symbol payload uses $5+4+3+3=15$ bits versus 18 for two bits per symbol, before storing the code description.'],
    question: ['After matching ABAB in pattern ABABC, the next character is A. Why does KMP try the same A again?', 'The matched prefix ABAB ends in AB, which is also a prefix of the pattern. Fall back to length two and test A as the next pattern symbol. This preserves a candidate starting within the previous match.'],
  }),
  practice({
    id: 'stream-summaries',
    figureAfter: 'Check possible membership cheaply',
    conceptFigures: {
      'Estimate frequencies from independent rows': 'smallest-row',
      'Plan an exact check for important positives': 'check-the-log',
    },
    title: 'Keep a bounded summary',
    summary: 'Choose a Bloom filter or Count–Min sketch and state the direction of possible error.',
    prerequisites: ['matching-and-coding', 'hash-tables'],
    sources: [bloom, sketch],
    intuition: "A small summary cannot remember each key in a long stream. What matters is which way it can be wrong, such as saying a key might have appeared when it did not.",
    lab: 'summary',
    labPrompt: 'Six keys are stored and e19 is checked. Move “Key to check” through the keys that are not stored and look for one that gets a false positive. Then store more keys and watch the rate go up.',
    labModelNote: 'This filter has 32 bits so that you can see them all. A real one has thousands or millions.',
    concepts: [
      ['Check possible membership cheaply', 'A **Bloom filter** sets $k$ bit positions for each inserted key in a bit array of length $m$. Any zero at a queried position rules out membership if bits have not been cleared. All ones means the key may be present because other keys can set those bits. Such a wrong “may be present” is a **false positive**. The false-positive probability is the share of absent keys that get this answer.\n\nThe ideal model treats each hash position as equally likely and the choices as independent. The false-positive probability after $n$ inserts is approximately $(1-e^{-kn/m})^k$, where $k$ counts hash positions, $n$ counts distinct inserted keys, $m$ counts bits and $e\\approx2.718$ is the base of natural logarithms.\n\nYou cannot remove a key by setting its bits back to zero, because other keys may rely on the same bits.'],
      ['Estimate frequencies from independent rows', 'A **Count–Min sketch** hashes the same key to one counter in each row. Add each nonnegative event weight to those counters and query the smallest of them. Other keys that share a counter can only make it larger, so the estimate is never too low.\n\nWidth $\\lceil e/\\varepsilon\\rceil$ and depth $\\lceil\\ln(1/\\delta)\\rceil$ give per-query overcount at most $\\varepsilon N$ with probability at least $1-\\delta$, if the rows use independent, well-mixing hash functions. The width is the number of counters in a row and the depth is the number of rows.\n\nHere $N$ is total stream weight, $\\varepsilon$ (epsilon) is the allowed error as a fraction of $N$, $\\delta$ (delta) is the chance of exceeding it and $\\ln$ is the natural logarithm. The brackets $\\lceil\\ \\rceil$ round up to a whole number. Use consistent hashes to add summaries from separate stream partitions.'],
      ['Plan an exact check for important positives', 'A filter can say a new key might already be present. Look it up in the exact key store before discarding the record.\n\nFor an alert based on event counts, preserve exact samples or check the keys with the largest estimates against the exact records if the decision needs precise counts. The guarantee fails if a counter grows too large for its number type, or if the hash functions change along the way. It also holds for one query at a time. Among many queries, some may miss their limit.'],
    ],
    example: ['Interpret one possible hit', 'With 1000 inserted keys, 10,000 bits and seven positions per key, the independent-hash estimate is $(1-e^{-0.7})^7\\approx0.0082$, about 0.82% for one absent query. A matching filter result is a cue to visit the exact store, while a zero bit rules the key out under the stated insertion-only contract.'],
    question: ['The Count–Min rows read 35, 51 and 39 for an identifier. What count should the sketch return?', 'Return 35. Every row includes the key’s contributions and may also count other keys. Taking the minimum limits the extra mass while preserving the upper bound.'],
  }),
  practice({
    id: 'memory-and-external-data',
    figureAfter: 'Read the bytes that travel together',
    conceptFigures: {
      'Form runs, then merge within a buffer budget': ['merge-passes', 'buffer-roles'],
    },
    title: 'Count transfers as well as operations',
    summary: 'Estimate locality, representation and external-sort passes for a large data batch.',
    prerequisites: ['stream-summaries', 'scalable-ordering'],
    sources: [external, designAlgorithms('lectures 23–24, cache-oblivious algorithms')],
    intuition: "When the data do not fit in memory, it matters how often you move a block from storage. Read contiguous blocks, sort chunks that fit, then merge them in as few passes as the memory allows.",
    lab: 'memory',
    labOptions: { initialLines: 2 },
    labPrompt: 'There is room for 2 lines. Sequential access to 32 records loads 4 lines. Choose Strided and see it load a line for every read. Then choose Scattered records and compare the lines loaded and the allocations.',
    labModelNote: 'The model keeps the most recently used lines and nothing else. A real cache has more rules.',
    concepts: [
      ['Read the bytes that travel together', 'A **cache** is a small, fast memory close to the processor. It moves data in **lines**, blocks of nearby bytes. Bringing in one line is a **line fill**. Traversing a packed numeric array uses several values per line. An array of references stores only the addresses of its records. Each record sits elsewhere, so every visit needs a second read.\n\nEach separately stored record is also a separate **allocation**, a request for memory. Many small requests take time to serve and to clean up. Compare byte footprint, total allocations and peak temporary bytes separately.'],
      ['Form runs, then merge within a buffer budget', 'When data are too large for memory, sort them on disk in stages. A **page** is the block of records moved at once, and a **buffer page** is room for one page in memory. For $N$ pages and $B$ buffer pages, first sort each chunk of at most $B$ pages into a **run**, a sorted piece of the file. Then merge runs.\n\nReserve one buffer page for output and one per input run, allowing at most $B-1$ streams when merging.\n\nFor $B\\ge3$, passes are $1+\\lceil\\log_{B-1}(\\lceil N/B\\rceil)\\rceil$ when $N>0$. A **materialised** pass writes its whole result back to disk. It reads and writes each page once, so the page-transfer count is twice $N$ times the pass count. If the next program reads the final result directly, the last write can be left out.'],
      ['Stabilise the tie rule across runs', 'When equal keys need arrival order, sort each run stably and break equal-key merge ties by run order or by an explicit original sequence field.\n\nKeep one head per active run in a heap. Allow for the temporary files on disk, for removing them afterwards, and for the memory needed to convert records to and from their stored form.'],
    ],
    example: ['Price an out-of-core order', 'For $N=1000$ pages and $B=11$ page buffers, build 91 runs, then combine up to 10 at a time into 10, then one. That is three materialised passes, about $2(1000)(3)=6000$ page transfers.'],
    question: ['Two traversals do the same arithmetic on a packed array. How can their runtime differ sharply?', 'With a stride larger than a cache line or a reuse interval larger than cache capacity, the second traversal may consume only one useful value per fill or repeatedly reload the same line.'],
  }),
  practice({
    id: 'practice-and-performance',
    figureAfter: 'Budget work and the dependency chain',
    conceptFigures: {
      'Use an independent small oracle': 'oracle-check',
      'Measure the actual bottleneck': 'median-and-tail',
    },
    knowledgeCheck: checkpoints.memory,
    title: 'Test correctness and measure work',
    summary: 'Use small reference oracles and meaningful performance measurements before scaling.',
    prerequisites: ['memory-and-external-data', 'contracts-and-invariants'],
    sources: [scan, paging, introAlgorithms('lecture 20, Course Review')],
    intuition: "For a tiny input you can often solve the problem much more slowly by trying every possibility. Use that result to check the faster algorithm before measuring its work on larger inputs.",
    lab: 'memory',
    labOptions: { initialLines: 2, initialPattern: 'strided' },
    labPrompt: 'Strided access with 2 lines loads a line for every read. Raise Cache lines until all 4 lines of the packed array fit. Now both access patterns load only 4 lines.',
    labModelNote: 'The lab counts reads and loaded lines. A timed run would also depend on the processor and the rest of the program.',
    concepts: [
      ['Use an independent small oracle', 'A slow, simple program that you trust can act as an **oracle**, a source of correct answers. Compare a fast sort with it. Check that no record was lost or added, that keys never decrease and that ties are in order. For a path algorithm on a tiny graph without negative costs, the oracle can try every route. Check the edges of the reported route, its cost and the answer when no route exists.\n\nTest empty input, one record, repeats, sorted and reversed order, and graphs in separate parts. Fix the **seed**, the start value of the random numbers, so failures can be replayed. Some checks need no oracle. If you rename all vertices, for example, the distances must stay the same.'],
      ['Measure the actual bottleneck', 'Benchmark realistic sizes and distributions, then add the worst inputs you can think of. Repeat each run many times and leave out the first ones, which are often slower. Report memory use separately from elapsed time. Give more than one number. The **median** is the middle time. The **95th percentile** is the time that 95 in 100 runs do not exceed. Also state the data layout, the machine and the software versions.\n\nKeep input creation outside timing unless it is part of the production workflow. Counted line fills help explain a result. They leave out the cost of the arithmetic and what a real cache does to guess and load data in advance.'],
      ['Budget work and the dependency chain', 'Work $W$ is the total operation count and span $S$ is the largest count along a chain of dependent operations.\n\nWith $P$ workers, runtime in an ideal unit-time model is at least $\\max(W/P,S)$. A **tree reduction** adds numbers in pairs, then adds the results in pairs. It has linear work and logarithmic span.\n\nA **prefix scan** computes every running total. It adds a second pass down the tree that hands each part the sum of what came before it. Work that splits into independent parts gains most. In practice, workers that all update one counter, data that has to be moved and results merged by one worker can take most of the time.'],
    ],
    example: ['Estimate a parallel lower bound', 'If a computation has 1024 unit-time operations and span 40 operations, 32 workers give an ideal lower bound of $\\max(1024/32,40)=40$ model time units. Adding workers cannot beat the dependency chain. Scheduling and data transfer can increase runtime beyond 40.'],
    question: ['What test would detect an unstable sort that still returns sorted keys and the same multiset?', 'Label items with their original indices and assert increasing original indices within every equal-key group. Sorted keys and membership alone omit that ordering property.'],
  }),
];

export const limits = [
  reading({
    id: 'choosing-under-limits',
    figureAfter: 'Turn an objective into a testable question',
    conceptFigures: {
      'Say what information arrives when': 'known-or-not',
    },
    intuition: 'A finished jigsaw is easy to check at a glance. Finding where the pieces go takes much longer. Many planning problems are like this. Before promising a perfect answer, ask whether you can find it in time, and what you can still say about a good answer if you cannot.',
    title: 'What evidence supports a compromise?',
    summary: 'Turn a scoring goal into a yes-or-no question and check whether a proposed solution meets it.',
    prerequisites: ['practice-and-performance'],
    sources: [designAlgorithms('lectures 16–17, Complexity and Approximation')],
    concepts: [
      ['Turn an objective into a testable question', 'A team wants to run experiments worth at least 40 points within one hour. A proposed set of experiments is useful evidence if the team can check its timing, constraints and score. Finding such a set and checking one already written down can be very different tasks.'],
      ['Say what information arrives when', 'A batch scheduler may know tomorrow’s entire queue. A live scheduler chooses while future jobs are unknown. A plan made with the whole queue known is called an **offline** solution. It shows how good the live scheduler could have been. A practical design also decides whether consistent response time, solution quality or proof of the best answer matters most.'],
    ],
  }),
  practice({
    id: 'complexity-and-reductions',
    figureAfter: 'Use a solver as a subroutine',
    conceptFigures: {
      'Count bits and define decision versions': 'two-sizes',
      'Prove both directions of the correspondence': 'sum-to-knapsack',
    },
    title: 'Verify a solution and compare problem difficulty',
    summary: 'Classify decision problems and use the direction of a reduction correctly.',
    prerequisites: ['choosing-under-limits', 'dynamic-programming'],
    sources: [introAlgorithms('lecture 19, Complexity'), designAlgorithms('lecture 16, P, NP, NP-Completeness and Reductions')],
    intuition: "Given a list of numbers and a target, it can be much easier to check someone’s proposed subset than to find one. Distinguish what you can solve quickly from what you can verify quickly, and trace which way a problem translation goes.",
    concepts: [
      ['Count bits and define decision versions', 'A **decision problem** asks for yes or no. “Is there a plan worth at least 40 points?” is one. **P** consists of decision problems that can be solved in **polynomial time**: the work stays below some fixed power of the input length, such as its square. The length is counted in bits.\n\n**NP** consists of decision problems where every yes answer has a short proof, called a **certificate**, that can be checked in polynomial time. A proposed plan is such a certificate. Every problem in P is also in NP. Whether the two are equal is not known.\n\nThe capacity table for knapsack is pseudo-polynomial because its work can be polynomial in the capacity value and exponential in the bit length of that value.'],
      ['Use a solver as a subroutine', 'A **reduction** from A to B turns every question of kind A into a question of kind B with the same yes or no answer. Here the translation itself must take polynomial time. One particular question is called an **instance**. If B has a polynomial solver then A has one. A problem is **NP-hard** if every decision problem in NP can be reduced to it in polynomial time.\n\nTo show a candidate B is NP-hard, reduce a known NP-hard problem A to B. B is NP-complete if it is NP-hard and also in NP. Hardness alone does not show every real instance is slow.'],
      ['Prove both directions of the correspondence', '**Subset Sum** asks whether some of the given numbers add up exactly to a target. To reduce it to the decision version of 0/1 knapsack, assign one item per input number, using that number as both weight and value. Set the capacity and the required value to the target sum. A subset hitting the target yields a feasible knapsack.\n\nA feasible selection has weight at most the target and value at least it, and weight equals value, so it hits the target exactly. The translation only copies numbers, so it takes polynomial time.'],
    ],
    example: ['Map a target of nine', 'For numbers 3, 6 and 8, choose items of weight and value (3,3), (6,6), (8,8), budget 9 and threshold 9. The first two produce a witness that the verifier can check by addition and comparison. For target 10 no subset has the exact sum, so no knapsack selection can meet both bounds.'],
    question: ['A colleague reduces an unfamiliar optimisation problem to a known hard one. Does that establish the unfamiliar problem is hard?', 'That direction shows a way to solve instances of the unfamiliar problem if a suitable solver exists for the known one. Hardness needs a reduction from a known hard decision problem to the candidate decision problem.'],
  }),
  practice({
    id: 'approximation-and-online',
    figureAfter: 'Bound cost against the optimum for each input',
    conceptFigures: {
      'Account for missing future information': 'cache-replay',
      'Use finite experiments as specific evidence': 'one-trace-one-ratio',
    },
    title: 'Bound lost quality or limited information',
    summary: 'Prove an approximation factor and compare online decisions against a defined offline baseline.',
    prerequisites: ['complexity-and-reductions', 'greedy-and-spanning-trees', 'practice-and-performance'],
    sources: [designAlgorithms('lecture 17, Approximation Algorithms'), paging],
    intuition: "A route or schedule may need an answer before you can search every possibility. State how far the answer can be from the best possible result and which information the comparison is allowed to use.",
    lab: 'paging',
    labPrompt: 'Step through A, B, C, A, B with two slots. The two rules part at the request for C. Then choose “Round and round” and compare the misses, and “Mostly nearby”, where the rules do equally well.',
    labModelNote: 'A page that is never requested again counts as farthest away.',
    concepts: [
      ['Bound cost against the optimum for each input', 'An **approximation algorithm** comes with a proven limit on how far its answer can be from the best one. When costs are to be kept low, a factor-$\\rho$ (rho) approximation always returns a valid answer that costs at most $\\rho$ times the best.\n\nA **vertex cover** is a set of vertices that touches every edge. To find a small one, repeatedly select an uncovered edge and take both endpoints.\n\nThe selected edges share no endpoints, because taking both ends of one edge covers every other edge that touches them. Edges without shared endpoints are called a **matching**.\n\nEvery cover needs at least one endpoint per selected edge, so the algorithm uses at most twice the optimum. A **heuristic**, a rule of thumb, can work well in practice without giving such a guarantee.'],
      ['Account for missing future information', 'An **online** policy decides on each request before it sees the next one. An **offline** policy knows the whole sequence. In **paging**, memory has room for a few pages, and a requested page that is not there is a **miss**. It has to be loaded, and one page has to leave, which is called **eviction**. The **least recently used (LRU)** rule evicts the page that has gone unused for the longest time.\n\nThe best offline rule evicts the page whose next request is farthest away. A page that is never requested again counts as farthest. **Competitive analysis** compares the online cost with the offline cost on the same sequence, and asks for a limit on their ratio that holds for every sequence. A fixed extra cost for the start is often allowed.'],
      ['Use finite experiments as specific evidence', 'The ratio of two miss counts on one trace is a measured ratio for that trace. A competitive guarantee requires a proof over sequences.\n\nApproximation bounds assume the entire instance is available unless explicitly combined with an online model. When an exact schedule takes too long to find, these are the choices: a heuristic whose results you measure, a search that stops early and reports its gap, or an approximation algorithm with a proven limit.'],
    ],
    example: ['Replay a short cache trace', 'Start empty with two cache slots and requests A, B, C, A, B. LRU misses on all five requests. At the C request, the offline policy evicts B because A will return before B. It hits A and misses the final B, for four misses. The measured ratio is $5/4=1.25$.'],
    question: ['A cover algorithm returns a valid cover of size six and its selected matching has size three. What does that prove?', 'Every cover needs at least three vertices. This cover is at most twice optimal. A separate stronger lower bound or exact search could establish a tighter gap.'],
  }),
  practice({
    id: 'scenario-design-review',
    figureAfter: 'Separate ingestion, querying and selection',
    conceptFigures: {
      'Specify the record and the failure result': 'tie-key',
      'Separate ingestion, querying and selection': 'plan-or-wait',
    },
    title: 'Design a replayable scheduling pipeline',
    summary: 'Join algorithm contracts, deterministic replay, a resource budget and verification evidence.',
    prerequisites: ['approximation-and-online', 'range-indexes', 'flows-and-cuts'],
    sources: [introAlgorithms('lecture 20, Course Review'), external, designAlgorithms('lectures 1 and 10')],
    intuition: "Two records can have the same timestamp. Specify how to break that tie, otherwise a replay can follow a different order and produce a different result.",
    concepts: [
      ['Specify the record and the failure result', 'A scientific simulation produces records with a timestamp, a sequence number, a sensor and an experiment identifier. A **replay** processes the stored records again and must give the same result. Keep an exact sort key such as timestamp followed by source and sequence. Stable order requires a meaningful arrival order across batches.\n\nName what happens to duplicate identifiers, missing dependencies, disconnected routes, or malformed budgets before choosing a data structure.'],
      ['Separate ingestion, querying and selection', 'A map can deduplicate accepted event keys. A stable run merge can supply ordered replay once the input exceeds memory. A prefix query or range index can serve the display. The choice depends on whether past readings can change. Check precedence edges with topological ordering before applying a scheduling objective.\n\nUse weighted interval dynamic programming only for the one-machine model with independent jobs and compatibility by finish time. If some jobs must wait for others, that state no longer holds enough information. You may need an exact search, or a simpler version of the problem with its differences written down.'],
      ['Report evidence at each boundary', 'On tiny inputs, try every schedule and compare both the best value and the chosen jobs. Test the replay with records that differ but share a timestamp. Also feed it jobs that wait for each other in a circle, which must be refused.\n\nDistinguish wall-clock timings, operation counts and page transfers. State what the design gives up and which changes would make you choose another one.'],
    ],
    example: ['Compare two recommendations for one fixture', 'For jobs A [0,1) worth 2, B [1,3) worth 3 and C [0,3) worth 8 with no dependencies, greedy earliest finish picks A and B for 5. Weighted interval scheduling can choose C for 8. After adding A as a required predecessor of C, C cannot be picked under these windows. The original recurrence cannot simply treat C as independent.'],
    question: ['Why keep a separate exact duplicate log when a Bloom filter already reports possible repeats?', 'A Bloom filter may reject a new record if the caller treats possible membership as exact. The exact store verifies candidate repeats and gives an auditable reason for every dropped record.'],
  }),
];
