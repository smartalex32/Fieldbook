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
    title: 'Match patterns and shorten encodings',
    summary: 'Trace prefix fallback, verify rolling fingerprints and build an unambiguous prefix code.',
    prerequisites: ['data-at-scale', 'heaps-tries-and-dsu'],
    sources: [algorithms('§5.3, Substring Search', '53substring/'), algorithms('§5.5, Data Compression', '55compression/')],
    intuition: "When a text match breaks partway through, some letters can still begin the next match. A prefix table tells you which part to keep, so you do not start from scratch.",
    concepts: [
      ['Reuse partial pattern matches', 'Knuth–Morris–Pratt (KMP) precomputes, for each pattern prefix, the length of its longest proper prefix that is also a suffix. On mismatch after matching a prefix, fall back to that length and retry the same text symbol. The text cursor never rewinds. Across the scan each fallback spends a previous extension, so preprocessing and search use $O(m+n)$ work for $m$ pattern symbols and $n$ text symbols. The prefix-table variant stores $O(m)$ entries.'],
      ['Verify a rolling fingerprint', 'Rabin–Karp views a length-$m$ window as digits in a base. Its modular hash can be updated by subtracting the outgoing leading digit’s contribution, shifting and adding the new digit. On matching hashes, compare the window and pattern to rule out collisions. The rolling pass has linear update cost, but verification can cost $O(nm)$ when many windows collide or many matches require full comparisons. Make the character encoding and integer arithmetic explicit.'],
      ['Give frequent symbols shorter bit paths', 'A **prefix code** uses bit sequences where no complete code is a prefix of another. Huffman coding repeatedly merges the two least frequent nodes with a min-heap. Leaves retain symbol labels and path bits identify symbols. This minimises frequency-weighted code length among binary prefix codes for the given frequencies. A decoder needs the code tree or equivalent code lengths, plus framing for short or single-symbol streams.'],
    ],
    example: ['Build and price a code', 'For frequencies A=5, B=2, C=1 and D=1, merge C and D, then merge that weight-2 node with B, then combine with A. Code lengths are 1, 2, 3 and 3 bits. The nine-symbol payload uses $5+4+3+3=15$ bits versus 18 for two bits per symbol, before storing the code description.'],
    question: ['After matching ABAB in pattern ABABC, the next character is A. Why does KMP try the same A again?', 'The matched prefix ABAB ends in AB, which is also a prefix of the pattern. Fall back to length two and test A as the next pattern symbol. This preserves a candidate starting within the previous match.'],
  }),
  practice({
    id: 'stream-summaries',
    title: 'Keep a bounded summary',
    summary: 'Choose a Bloom filter or Count–Min sketch and state the direction of possible error.',
    prerequisites: ['matching-and-coding', 'hash-tables'],
    sources: [bloom, sketch],
    intuition: "A small summary cannot remember each key in a long stream. What matters is which way it can be wrong, such as saying a key might have appeared when it did not.",
    concepts: [
      ['Check possible membership cheaply', 'A **Bloom filter** sets $k$ bit positions for each inserted key in a bit array of length $m$. Any zero at a queried position rules out membership if bits have not been cleared. All ones means the key may be present because other keys can set those bits. Condition on a key being absent: the false-positive probability measures the chance of a positive answer within those absent-key queries. The ideal model treats each hash position as equally likely and the choices as independent. In the formula, $e$ is the base of the natural exponential and $\\ln$ is its inverse, the natural logarithm. The false-positive probability after $n$ inserts is approximately $(1-e^{-kn/m})^k$, where $k$ counts hash positions, $n$ counts insertions of distinct keys in the model and $m$ counts bits. Ordinary bit clearing can erase another key’s evidence.'],
      ['Estimate frequencies from independent rows', 'A **Count–Min sketch** hashes the same key to one counter in each row. Add each nonnegative event weight to those counters and query the smallest of them. Collisions can only add positive error. Width $\\lceil e/\\varepsilon\\rceil$ and depth $\\lceil\\ln(1/\\delta)\\rceil$ give per-query overcount at most $\\varepsilon N$ with probability at least $1-\\delta$, under the standard independent-row and pairwise-independent hashing model. Here $N$ is total stream weight, $\\varepsilon$ is the error fraction and $\\delta$ is the failure probability. Use consistent hashes to add summaries from separate stream partitions.'],
      ['Plan an exact check for important positives', 'A filter can say a new key might already be present. Look it up in the exact key store before discarding the record. For an alert based on event counts, preserve exact samples or verify candidate heavy hitters if the decision needs precise frequencies. Counter overflow and changing hash seeds can invalidate guarantees. A per-query confidence level does not directly guarantee all queries succeed together.'],
    ],
    example: ['Interpret one possible hit', 'With 1000 inserted keys, 10,000 bits and seven positions per key, the independent-hash estimate is $(1-e^{-0.7})^7\\approx0.0082$, about 0.82% for one absent query. A matching filter result is a cue to visit the exact store, while a zero bit rules the key out under the stated insertion-only contract.'],
    question: ['The Count–Min rows read 35, 51 and 39 for an identifier. What count should the sketch return?', 'Return 35. Every row includes the key’s contributions and may also count other keys. Taking the minimum limits the extra mass while preserving the upper bound.'],
  }),
  practice({
    id: 'memory-and-external-data',
    title: 'Count transfers as well as operations',
    summary: 'Estimate locality, representation and external-sort passes for a large data batch.',
    prerequisites: ['stream-summaries', 'scalable-ordering'],
    lab: 'memory',
    labPrompt: 'Compare Sequential and Strided access with 4 Cache lines. Switch between Packed array and Scattered records and inspect line fills and allocation count.',
    labModelNote: 'Line fills use an idealised fully associative cache with fixed 64-byte lines and least-recently-used eviction. Byte and allocation counts follow the stated layouts.',
    sources: [external, designAlgorithms('lectures 23–24, cache-oblivious algorithms')],
    intuition: "When the data do not fit in memory, it matters how often you move a block from storage. Read contiguous blocks, sort chunks that fit, then merge them in as few passes as the memory allows.",
    concepts: [
      ['Read the bytes that travel together', 'A cache moves **lines**, blocks of nearby bytes. Traversing a packed numeric array uses several values per line. A list or array of object references may require separately allocated payload reads. Allocation puts pressure on the allocator and can increase reclamation costs. Compare byte footprint, total allocations and peak temporary bytes separately.'],
      ['Form runs, then merge within a buffer budget', 'For $N$ pages and $B$ buffer pages, first sort each chunk of at most $B$ pages into a run. Reserve one buffer page for output and one per input run, allowing at most $B-1$ streams when merging. For $B\\ge3$, passes are $1+\\lceil\\log_{B-1}(\\lceil N/B\\rceil)\\rceil$ when $N>0$. Each materialised pass reads and writes each page, so the page-transfer count is twice $N$ times the pass count. If a downstream pipeline consumes the final result directly it can avoid a materialised final write.'],
      ['Stabilise the tie rule across runs', 'When equal keys need arrival order, sort each run stably and break equal-key merge ties by run order or by an explicit original sequence field. Keep one head per active run in a heap. Account for temporary files and cleanup, plus memory for serialization beyond the page buffers.'],
    ],
    example: ['Price an out-of-core order', 'For $N=1000$ pages and $B=11$ page buffers, build 91 runs, then combine up to 10 at a time into 10, then one. That is three materialised passes, about $2(1000)(3)=6000$ page transfers.'],
    question: ['Two traversals do the same arithmetic on a packed array. How can their runtime differ sharply?', 'With a stride larger than a cache line or a reuse interval larger than cache capacity, the second traversal may consume only one useful value per fill or repeatedly reload the same line.'],
  }),
  practice({
    id: 'practice-and-performance',
    knowledgeCheck: checkpoints.memory,
    title: 'Test correctness and measure work',
    summary: 'Use small reference oracles and meaningful performance measurements before scaling.',
    prerequisites: ['memory-and-external-data', 'contracts-and-invariants'],
    lab: 'memory',
    labPrompt: 'Increase Cache lines until the packed layout fits. Compare both access patterns and explain which difference disappears.',
    labModelNote: 'The readout counts work in a fully associative model with 64-byte lines. A benchmark would also observe hardware prefetching, actual allocations and elapsed time.',
    sources: [scan, paging, introAlgorithms('lecture 20, Course Review')],
    intuition: "For a tiny input you can often solve the problem much more slowly by trying every possibility. Use that result to check the faster algorithm before measuring its work on larger inputs.",
    concepts: [
      ['Use an independent small oracle', 'Compare sorting with a simple reference and verify permutation, nondecreasing keys and tie order. Compare a path algorithm with exhaustive simple paths on tiny nonnegative graphs. Verify the route’s edges, cost and reachability flag. Test empty, singleton, duplicated, sorted, reversed, disconnected and heavily skewed input as relevant. Fix random seeds so failures can be replayed. Include metamorphic properties such as keeping the same graph distances after a consistent vertex renaming.'],
      ['Measure the actual bottleneck', 'Benchmark realistic sizes and distributions, then add adversarial cases. Time repeated executions after runtime warm-up and distinguish allocation from elapsed time. Report data layout, machine, runtime, memory use and dispersion such as median and 95th-percentile latency. Keep input creation outside timing unless it is part of the production workflow. Modelled line fills help explain a result but omit instruction cost, prefetch and eviction details.'],
      ['Budget work and the dependency chain', 'Work $W$ is the total operation count and span $S$ is the largest count along a chain of dependent operations. With $P$ workers, runtime in an ideal unit-time model is at least $\\max(W/P,S)$. A tree reduction has linear work and logarithmic span. Prefix scan adds a pass down the tree to distribute prior partial sums. Independent partitions help; sharing a hot counter, moving data, or serially merging results can dominate observed time.'],
    ],
    example: ['Estimate a parallel lower bound', 'If a computation has 1024 unit-time operations and span 40 operations, 32 workers give an ideal lower bound of $\\max(1024/32,40)=40$ model time units. Adding workers cannot beat the dependency chain. Scheduling and data transfer can increase runtime beyond 40.'],
    question: ['What test would detect an unstable sort that still returns sorted keys and the same multiset?', 'Label items with their original indices and assert increasing original indices within every equal-key group. Sorted keys and membership alone omit that ordering property.'],
  }),
];

export const limits = [
  reading({
    id: 'choosing-under-limits',
    title: 'What evidence supports a compromise?',
    summary: 'Turn a scoring goal into a yes-or-no question and check whether a proposed solution meets it.',
    prerequisites: ['practice-and-performance'],
    sources: [designAlgorithms('lectures 16–17, Complexity and Approximation')],
    concepts: [
      ['Turn an objective into a testable question', 'A team wants to run experiments worth at least 40 points within one hour. A proposed set of experiments is useful evidence if the team can check its timing, constraints and score. Finding such a set and checking one already written down can be very different tasks.'],
      ['Say what information arrives when', 'A batch scheduler may know tomorrow’s entire queue. A live scheduler chooses while future jobs are unknown. The offline solution gives one comparison point. A practical design also decides whether consistent response time, solution quality or an exact certificate matters most.'],
    ],
  }),
  practice({
    id: 'complexity-and-reductions',
    title: 'Verify a solution and compare problem difficulty',
    summary: 'Classify decision problems and use the direction of a reduction correctly.',
    prerequisites: ['choosing-under-limits', 'dynamic-programming'],
    sources: [introAlgorithms('lecture 19, Complexity'), designAlgorithms('lecture 16, P, NP, NP-Completeness and Reductions')],
    intuition: "Given a list of numbers and a target, it can be much easier to check someone’s proposed subset than to find one. Distinguish what you can solve quickly from what you can verify quickly, and trace which way a problem translation goes.",
    concepts: [
      ['Count bits and define decision versions', 'A decision problem asks for yes or no. **P** consists of decision problems solvable in polynomial time in the encoded input length. **NP** consists of decision problems whose yes instances have polynomial-size certificates verifiable in polynomial time. P is contained in NP. Whether they are equal is open. The capacity table for knapsack is pseudo-polynomial because its work can be polynomial in the capacity value and exponential in the bit length of that value.'],
      ['Use a solver as a subroutine', 'A polynomial-time many-one reduction from A to B maps each A instance to a B instance in polynomial time while preserving yes and no answers. If B has a polynomial solver then A has one. A problem is **NP-hard** if every decision problem in NP can be reduced to it in polynomial time. To show a candidate B is NP-hard, reduce a known NP-hard problem A to B. B is NP-complete if it is NP-hard and also in NP. Hardness alone does not show every real instance is slow.'],
      ['Prove both directions of the correspondence', 'To reduce Subset Sum to the decision version of 0/1 knapsack, assign one item per input number, using that number as both weight and value. Set the capacity and the required value to the target sum. A subset hitting the target yields a feasible knapsack. A feasible selection has weight at most the target and value at least it, and weight equals value, so it hits the target exactly. The encoded construction is polynomial.'],
    ],
    example: ['Map a target of nine', 'For numbers 3, 6 and 8, choose items of weight and value (3,3), (6,6), (8,8), budget 9 and threshold 9. The first two produce a witness that the verifier can check by addition and comparison. For target 10 no subset has the exact sum, so no knapsack selection can meet both bounds.'],
    question: ['A colleague reduces an unfamiliar optimisation problem to a known hard one. Does that establish the unfamiliar problem is hard?', 'That direction shows a way to solve instances of the unfamiliar problem if a suitable solver exists for the known one. Hardness needs a reduction from a known hard decision problem to the candidate decision problem.'],
  }),
  practice({
    id: 'approximation-and-online',
    title: 'Bound lost quality or limited information',
    summary: 'Prove an approximation factor and compare online decisions against a defined offline baseline.',
    prerequisites: ['complexity-and-reductions', 'greedy-and-spanning-trees', 'practice-and-performance'],
    sources: [designAlgorithms('lecture 17, Approximation Algorithms'), paging],
    intuition: "A route or schedule may need an answer before you can search every possibility. State how far the answer can be from the best possible result and which information the comparison is allowed to use.",
    concepts: [
      ['Bound cost against the optimum for each input', 'For minimisation with nonnegative costs, a factor-$\\rho$ approximation returns a feasible cost at most $\\rho$ times optimal. For unweighted vertex cover, repeatedly select an uncovered edge and take both endpoints. The selected edges share no endpoints because each selection covers all incident edges. Every cover needs at least one endpoint per selected edge, so the algorithm uses at most twice the optimum. A heuristic can work well empirically without supplying this guarantee.'],
      ['Account for missing future information', 'An **online** policy commits with only the prefix of the request sequence. An **offline** policy knows the whole sequence. In paging, least recently used (LRU) evicts the resident page accessed least recently. An offline optimum evicts the page whose next access is farthest away, counting a page never used again as farthest. Competitive analysis compares costs on the same sequence across all admissible sequences, often allowing an additive constant for startup.'],
      ['Use finite experiments as specific evidence', 'The ratio of two miss counts on one trace is a measured ratio for that trace. A competitive guarantee requires a proof over sequences. Approximation bounds assume the entire instance is available unless explicitly combined with an online model. Hardness motivates measured heuristics, bounded searches and approximation algorithms when exact scheduling runs out of time.'],
    ],
    example: ['Replay a short cache trace', 'Start empty with two cache slots and requests A, B, C, A, B. LRU misses on all five requests. At the C request, the offline policy evicts B because A will return before B. It hits A and misses the final B, for four misses. The measured ratio is $5/4=1.25$.'],
    question: ['A cover algorithm returns a valid cover of size six and its selected matching has size three. What does that prove?', 'Every cover needs at least three vertices. This cover is at most twice optimal. A separate stronger lower bound or exact search could establish a tighter gap.'],
  }),
  practice({
    id: 'scenario-design-review',
    title: 'Design a replayable scheduling pipeline',
    summary: 'Join algorithm contracts, deterministic replay, a resource budget and verification evidence.',
    prerequisites: ['approximation-and-online', 'range-indexes', 'flows-and-cuts'],
    sources: [introAlgorithms('lecture 20, Course Review'), external, designAlgorithms('lectures 1 and 10')],
    intuition: "Two records can have the same timestamp. Specify how to break that tie, otherwise a replay can follow a different order and produce a different result.",
    concepts: [
      ['Specify the record and the failure result', 'A scientific simulation produces tagged records with timestamp, sequence, sensor and experiment identifier. Keep an exact replay key such as timestamp followed by source and sequence. Stable order requires a meaningful arrival order across batches. Name what happens to duplicate identifiers, missing dependencies, disconnected routes, or malformed budgets before choosing a data structure.'],
      ['Separate ingestion, querying and selection', 'A map can deduplicate accepted event keys. A stable run merge can supply ordered replay once the input exceeds memory. A prefix query or range index supports the frontend depending on whether past readings can change. Check precedence edges with topological ordering before applying a scheduling objective. Use weighted interval dynamic programming only for the one-machine model with independent jobs and compatibility by finish time. Additional predecessor constraints change the state and may require exact search or a documented relaxation.'],
      ['Report evidence at each boundary', 'A tiny brute-force oracle can validate schedule value and witness. Test stable replay using distinct payloads with an equal primary key and feed an impossible dependency cycle. Distinguish wall-clock timings, operation counts and page transfers. Include known trade-offs and the conditions that would force a different strategy.'],
    ],
    example: ['Compare two recommendations for one fixture', 'For jobs A [0,1) worth 2, B [1,3) worth 3 and C [0,3) worth 8 with no dependencies, greedy earliest finish picks A and B for 5. Weighted interval scheduling can choose C for 8. After adding A as a required predecessor of C, C cannot be picked under these windows. The original recurrence cannot simply treat C as independent.'],
    question: ['Why keep a separate exact duplicate log when a Bloom filter already reports possible repeats?', 'A Bloom filter may reject a new record if the caller treats possible membership as exact. The exact store verifies candidate repeats and gives an auditable reason for every dropped record.'],
  }),
];
