function question(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

function review(id, title, questions) {
  return { id, title, questions, description: 'Trace the example and identify the guarantee that applies. Feedback links to each lesson.' };
}

export const checkpoints = {
  invariant: {
    id: 'scan-invariant-check', title: 'Check the scan contract',
    questions: [
      question('prefix', 'contracts-and-invariants', 'A scan returns the first index with value at least 12. The scan has read the first four values and found none. Which statement is safe before reading the fifth?', ['Every value in the array is below 12', 'Every value in the processed prefix is below 12', 'The fifth value must be at least 12'], 1, 'The invariant applies to the four processed records. A result for the whole array requires evidence that the scan has finished.'),
    ],
  },
  search: {
    id: 'search-boundary-check', title: 'Check the lower-bound contract',
    questions: [
      question('duplicate', 'search-and-elementary-sorts', 'What zero-based index is the lower bound of 3 in [1, 3, 3, 6]?', ['1', '2', '3'], 0, 'The first index with a value at least 3 is index 1. Equality moves the right boundary towards the first match.'),
    ],
  },
  paths: {
    id: 'path-contract-check', title: 'Check the shortest-path assumptions',
    questions: [
      question('negative', 'shortest-paths', 'One edge has cost −2 and the remainder have nonnegative cost. Which claim about ordinary Dijkstra finalisation follows?', ['Every accepted route has minimum cost', 'The algorithm can finalise a vertex before its best route is found', 'The negative edge proves a reachable negative cycle'], 1, 'A path with more edges can arrive later and improve a previously finalised distance. One negative edge alone gives no evidence of a cycle.'),
    ],
  },
  memory: {
    id: 'memory-evidence-check', title: 'Check a memory-performance claim',
    questions: [
      question('counts', 'practice-and-performance', 'A packed layout yields fewer cache-line fills in the teaching model. Which result is supported by this experiment?', ['The packed layout always completes faster', 'Packing reduces modelled fills for the stated cache and access pattern', 'A real cache will have the same hit count'], 1, 'The metric counts work for one model and workload. A repeated benchmark is needed to compare actual execution time.'),
    ],
  },
};

export const reviews = {
  contracts: review('contracts-review', 'Check contracts and cost', [
    question('invariant', 'contracts-and-invariants', 'The scan invariant holds at each loop entrance. What additional evidence gives total correctness?', ['Sorted input and a bound on the number of comparisons', 'A postcondition derived at exit and a termination argument', 'A terminating loop with a plausible result on one fixture'], 1, 'The invariant supplies a postcondition only at exit. A decreasing nonnegative progress measure establishes termination.'),
    question('distribution', 'growth-and-inputs', 'An existing key is equally likely at each of nine positions. How many comparisons does a left-to-right search average?', ['1', '9', '5'], 2, 'The mean of the nine equally likely counts 1 through 9 is 5.'),
    question('bound', 'growth-and-inputs', 'Which tight work class describes n(n−1)/2 comparisons?', ['Θ(n²)', 'Θ(n)', 'Θ(log n)'], 0, 'The highest-degree term grows quadratically, with constant multiplicative bounds for sufficiently large n.'),
  ]),
  containers: review('containers-review', 'Check operation costs and keys', [
    question('queue', 'sequences-and-deques', 'A four-slot queue has front index 3 and length 2. Where does an append go?', ['Slot 0', 'Slot 1', 'Slot 2'], 1, 'The next index is (3 + 2) modulo 4, which is 1.'),
    question('tombstone', 'hash-tables', 'What may happen if deleting a probed key marks the slot never occupied?', ['Search can miss later keys in the same probe chain', 'All existing keys suddenly collide', 'The table capacity doubles'], 0, 'Never-occupied slots terminate unsuccessful searches. A tombstone preserves the search path.'),
    question('append-invariant', 'sequences-and-deques', 'Which statement is a circular queue invariant?', ['Live entries occupy fixed slots beginning at index zero', 'Live entries occupy length consecutive slots from the front, wrapping if needed', 'Live entries occupy every slot between the front and the buffer end'], 1, 'Wraparound changes physical indices while preserving logical order and occupancy.'),
    question('amortised', 'amortised-capacity', 'What does constant amortised append work promise?', ['Each append writes a constant number of entries', 'A typical input distribution avoids all reallocations', 'Total work grows at most linearly over the sequence'], 2, 'The bound covers the whole sequence, including occasional linear copies.'),
  ]),
  ordering: review('ordering-review', 'Check boundaries, ties and growth', [
    question('boundary', 'search-and-elementary-sorts', 'What is the lower-bound index for 4 in [1, 3, 3, 6]?', ['1', '3', '4'], 1, 'The first qualifying item is 6 at zero-based index 3.'),
    question('tie', 'scalable-ordering', 'When a merge compares equal keys from two adjacent runs, which head preserves arrival order?', ['The left head', 'The right head', 'Whichever uses fewer bytes'], 0, 'Equal records in the left run arrived before the right run. Taking left first preserves that order.'),
    question('hash-or-order', 'hash-tables', 'Which earlier structure fits exact membership without needing a next-larger key?', ['A hash set', 'A stack', 'A deque'], 0, 'A hash set organises exact key lookup. Ordered search supports the different boundary contract.'),
    question('recurrence', 'recursion-and-recurrences', 'For equal halves made from n records, 2T(n/2) plus linear combining work gives what tight bound?', ['Θ(n²)', 'Θ(n)', 'Θ(n log n)'], 2, 'There is linear work per split level and logarithmically many such levels.'),
  ]),
  indexes: review('indexes-review', 'Check ordered, priority and range indexes', [
    question('rotation', 'balanced-search-trees', 'Which repairs the AVL insertion order 30, 10, 20?', ['Rotate right at 30 only', 'Rotate left at 10, then right at 30', 'Delete 10 and reinsert it'], 1, 'The left subtree bends inward. Rotate at the child to straighten it, then repair the root.'),
    question('trie', 'heaps-tries-and-dsu', 'A trie has the key “air” and the key “airport.” What does the node for “air” need?', ['A terminal marker and child links', 'A terminal marker only', 'Child links only'], 0, 'The prefix is both a complete key and an ancestor of another key.'),
    question('heap-cost', 'heaps-tries-and-dsu', 'One heap update compares at most two children at each of about log₂ n levels. What does this count imply?', ['A worst-case O(log n) upper bound', 'Expected work only after choosing an input distribution', 'A constant number of comparisons for every n'], 0, 'A height bound applies to every update. It gives an asymptotic upper bound on the worst case.'),
    question('minimum', 'range-indexes', 'Which index supports dynamic interval minima through associative summaries?', ['Prefix sums with subtraction', 'A hash map with one value per input index', 'A segment tree with minimum at each node'], 2, 'Disjoint segment minima combine to give the requested minimum without requiring subtraction.'),
  ]),
  graphs: review('graphs-review', 'Check traversal, reopening and residual flow', [
    question('cycle', 'traversals-and-dependencies', 'In a directed depth-first traversal, an edge to which state gives immediate cycle evidence?', ['Unseen by any prior call', 'Active on the current call path', 'Finished on a previous call path'], 1, 'The active endpoint is an ancestor. The tree path plus the returning edge is a cycle.'),
    question('reopen', 'shortest-paths', 'Edges A→B = 3, A→C = 1, C→B = 1 and B→G = 2. The only nonzero heuristic is h(C) = 3. What cost does A* get when it reopens B?', ['4', '5', '6'], 0, 'C reaches B with cost 2, improving its earlier cost 3. Reopening B relaxes B→G again for total cost 4.'),
    question('frontier-order', 'traversals-and-dependencies', 'Which frontier discipline preserves the layer-by-layer guarantee in breadth-first search?', ['Remove the newest discovery first', 'Remove the earliest discovery first', 'Remove the lexicographically largest key first'], 1, 'A first-in, first-out queue ensures all earlier layers are processed first.'),
    question('residual', 'flows-and-cuts', 'All five arcs S→A, S→B, A→B, A→T and B→T have unit capacity. After S→A→B→T, which next path reaches flow two?', ['S→A→T', 'S→B→T', 'S→B→A→T'], 2, 'B→A is a reverse residual edge. It cancels A→B, leaving paths through A and B separately.'),
  ]),
  strategies: review('strategies-review', 'Check safe discards and exact choices', [
    question('window', 'two-pointers-and-windows', 'For which input can a sum window over budget five be rescued by expansion on the right?', ['[6, 2]', '[6, −2]', '[6, 0]'], 1, 'Adding −2 restores feasibility, invalidating permanent left discards during overshoot.'),
    question('witness', 'dynamic-programming', 'At capacity six, items (5,9), (4,8), (2,3), (1,2) have two optimal selections. With the skip-the-last-item tie rule, which one is returned in that item order?', ['The second and third', 'The first and fourth', 'The third and fourth'], 0, 'Both the first and fourth and the second and third score 11. The final tie skips the fourth item, retaining the second and third.'),
    question('cut', 'greedy-and-spanning-trees', 'Kruskal’s algorithm applies its safe-cut argument to which input?', ['A directed weighted flow graph', 'A weighted graph with ordered directed arcs', 'An undirected weighted graph'], 2, 'A minimum spanning tree connects an undirected weighted graph. Directed minimum branching is a different problem.'),
    question('bound', 'backtracking-and-bounds', 'The incumbent is 42 and a branch has an optimistic upper bound of 39. What can you do?', ['Lower the incumbent', 'Replace the feasible schedule with that branch', 'Prune the branch when only one best solution is required'], 2, 'No feasible completion in the branch can beat 42.'),
  ]),
  largeData: review('large-data-review', 'Check summary errors and transfer costs', [
    question('membership', 'stream-summaries', 'What does a positive Bloom check mean under insertion-only updates?', ['The key was definitely inserted', 'The key may have been inserted', 'The key definitely falls outside the set'], 1, 'Collisions can set every checked bit without the key ever being inserted.'),
    question('pages', 'memory-and-external-data', 'With 101 pages and 11 buffer pages, how many full materialised passes are needed?', ['Two', 'Three', 'Eleven'], 0, 'Run formation creates ten runs. One ten-way merge uses ten input buffers and one output buffer.'),
    question('global-ties', 'memory-and-external-data', 'How do you preserve first-arrival order when equal keys come from adjacent sorted runs?', ['Take equal keys from the earlier run first', 'Take equal keys from the later run first', 'Take equal keys from the longer run first'], 0, 'Stable sorting within each run is only sufficient globally when the external merge handles cross-run ties.'),
    question('span', 'practice-and-performance', 'With work 400 and span 30, what ideal lower bound applies with 20 workers?', ['20 model time units', '400 model time units', '30 model time units'], 2, 'The maximum of 400/20 and the dependency-chain length of 30 is 30.'),
  ]),
  limits: review('limits-review', 'Check reductions and practical guarantees', [
    question('reduce', 'complexity-and-reductions', 'Which reduction direction establishes that candidate B is at least as hard as known hard A?', ['A to B', 'B to A', 'B to itself'], 0, 'An efficient solver for B would solve A using the reduction from A to B.'),
    question('measure', 'approximation-and-online', 'LRU uses five cache misses while the offline optimum uses four on one trace. What was measured?', ['A universal competitive ratio of 1.25', 'A trace-specific ratio of 1.25', 'A factor-two vertex cover'], 1, 'A competitive guarantee requires a bound across sequences.'),
    question('branch-gap', 'backtracking-and-bounds', 'A timed exact search has a feasible value of 42 and open branches bounded above by 45. What can you report?', ['The value is exactly 45', 'The optimum lies between 42 and 45', 'Every open branch has a feasible value of 45'], 1, 'The incumbent proves attainability at 42 and the outstanding bound caps any possible improvement at 45.'),
    question('limits', 'scenario-design-review', 'Which concern invalidates the standard independent-job weighted interval recurrence?', ['Jobs are listed in increasing finish-time order', 'Multiple compatible jobs have identical rewards', 'A job requires completion of an incompatible prerequisite'], 2, 'A state recording only finish-time compatibility omits the dependency requirement.'),
  ]),
};

export const capstone = {
  id: 'simulation-pipeline-capstone',
  title: 'Design and check a scientific replay pipeline',
  description: 'Build a small reproducible design and check three decisions. The score covers the closed questions. Use the criteria to review the submitted design.',
  task: `Design an event replay and job selection tool for a research station.

1. Start with the stream (arrival order) \`[e7@3, e4@1, e1@3, e4@1, e9@2]\`. Keep the first record for each identifier and produce chronological order, retaining arrival order for equal timestamps. Document a plan for merging separately sorted batches.
2. Rebuild the schedule from A = [0,1), value 2; B = [1,3), value 3; C = [0,3), value 8. Report an exact value and a witness. Compare with earliest finish. Add a dependency requiring A to finish before C, then report a feasible new optimum or linked upper and lower bounds. Check an explicit dependency cycle.
3. Provide a frontend interval query over counts [3, 1, 4, 2]. Compare the chosen index when counts are immutable with the index when a past count can be corrected.
4. Record a peak memory budget for 1000 pages and 11 buffers of 4 KiB each, including each full materialised merge pass. State which costs are analytical and how you would measure time, allocations and transfers. Save fixtures and expected outputs plus a small independent check.`,
  criteria: [
    'Submit deterministic input and ordered event traces, including equal timestamps and an exact duplicate.',
    'Give schedule values and witnesses for both dependency conditions and report a cycle as invalid.',
    'Reproduce at least one interval query before and after a correction with explicit endpoint conventions.',
    'Record the page counts and a replayable memory measurement protocol, including layout, workload and repeat policy.',
  ],
  questions: [
    question('replay', 'scenario-design-review', 'Which order matches first-arrival deduplication and a stable time sort?', ['e4, e9, e7, e1', 'e4, e9, e1, e7', 'e4, e4, e9, e7, e1'], 0, 'Keep the first e4 and preserve e7 before e1 for the equal timestamp of three.'),
    question('objective', 'dynamic-programming', 'What is the optimum schedule value before the A-before-C dependency?', ['3', '5', '8'], 2, 'C alone earns eight, greater than the five earned by A and B.'),
    question('budget', 'memory-and-external-data', 'How many page transfers does the materialised 1000-page sort with 11 buffer pages model?', ['3000', '6000', '10000'], 1, 'The 91 initial runs merge to ten then one. Three read/write passes cost 6000 page transfers.'),
  ],
};
