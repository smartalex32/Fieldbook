import deadlineQueueExample from '../examples/deadline-queue.js';
import { algorithms, introAlgorithms, practice, reading } from './lesson.js';

const fenwick = {
  label: 'Peter Fenwick, University of Auckland technical report 88, A New Data Structure for Cumulative Probability Tables (1993)',
  url: 'https://www.cs.auckland.ac.nz/~peter-f/FTPfiles/TechRep88.pdf',
};
const segment = algorithms('SegmentTree implementation and range-query contract', 'code/edu/princeton/cs/algs4/SegmentTree.java.html');

export const indexes = [
  reading({
    id: 'from-keys-to-queries',
    title: 'Which question should the index answer?',
    summary: 'Distinguish next-key, priority, prefix, connectivity and range queries.',
    prerequisites: ['scalable-ordering', 'hash-tables'],
    sources: [introAlgorithms('lectures 6–8'), algorithms('§§1.5, 2.4, 3.2 and 5.2')],
    concepts: [
      ['Start with what a caller needs back', 'An autocomplete menu wants every name that starts with typed letters. A scheduler wants one earliest deadline. The analytics panel asks for the sum in a time interval. Putting items in key order helps some of these operations, while others only need one summary or a particular next item.'],
      ['Store the information queries reuse', 'A running total remembers work that many sums share. A grouping index saves which identifiers already belong together. A priority structure remembers just enough about ordering to remove the next job. Each extra piece of information has to remain correct when records change.'],
    ],
  }),
  practice({
    id: 'balanced-search-trees',
    title: 'Keep ordered search shallow',
    summary: 'Trace insertion, deletion and local repairs in a binary search tree.',
    prerequisites: ['from-keys-to-queries'],
    illustration: true,
    lab: 'trees',
    labPrompt: 'Use Deletion rotation and step to the end in Binary search tree and AVL modes. Then choose Inside turn and trace the two insertion repairs.',
    labModelNote: 'The fixture traces distinct integer insertions and one optional deletion. The lab counts occupied levels, so a nonempty tree has one more level than its height in edges. The lesson also explains red–black insertion.',
    sources: [introAlgorithms('lectures 6–7'), algorithms('§§3.2–3.3, Binary and Balanced Search Trees', '33balanced/'),
      algorithms('Lecture 3.3 slides · B-trees', 'lectures/keynote/33BalancedSearchTrees-2x2.pdf')],
    intuition: "Insert keys into a search tree in increasing order and it can turn into one long chain. A local rotation can change the shape while keeping keys in search order.",
    concepts: [
      ['Preserve search order through replacement', 'A **binary search tree (BST)** stores smaller keys in a node’s left subtree and larger keys to its right, with an explicit policy for ties such as replacing the value of an existing key. To list the keys in order, first read the entire left branch, then the node itself, then the right branch. This is in-order traversal. To delete a node with two children, replace it with the minimum of its right subtree and delete that successor where it lived. The successor has no left child. Search, insert and delete use $O(h+1)$ work for height $h$ measured in edges.'],
      ['Rotate to repair a height imbalance', 'An **AVL tree**, named for Adelson-Velsky and Landis, maintains a height difference of at most one at every node. Inserting or removing a leaf can change ancestor heights. When the left side is two levels taller and its left branch is at least as tall as its right, rotate right at the imbalanced node. The inside subtree moves to the old root’s left. For a left-right bend, first rotate left at the child, then right at the root. Mirror these cases on the right. In-order sequence is preserved in every rotation. Deletion may require repair at multiple ancestors.'],
      ['Track black levels as an alternative', 'A **red–black tree** treats empty leaves as black, disallows red parent–red child pairs and requires every route from a node to an empty leaf to have equal black count. For $n$ keys, the height in edges is bounded by $2\\log_2(n+1)$ because any path contains at most one red link per black link, and the black depth bounds the number of keys below it. In a **left-leaning red–black tree**, a left red link binds two keys into a three-child node of a 2–3 tree. Black links separate conceptual nodes. Insert a red link, then restore the encoding on the return path. At a node, rotate left for a lone right red link, rotate right for two consecutive left red links, and flip colours when both children are red. The colour flip sends the split upward. Finish by colouring the root black. Detailed deletion repairs are a separate treatment. A B-tree generalises the multiway idea. Each node stores several sorted separator keys and its child links lead to disjoint ranges, so one node visit can eliminate many ranges.'],
    ],
    example: ['Straighten a bend', 'Insert 30, 10, 20. Node 30 is left-heavy but the heavy child 10 leans right. Rotate left at 10, then right at 30. The root becomes 20, with 10 and 30 on either side. The in-order output stays `[10, 20, 30]` throughout.'],
    question: ['Deleting a black leaf from a red–black tree leaves the search order intact. Which additional property must you repair?', 'Black counts on the affected root-to-empty paths may now differ. Correct deletion restores equal black counts and the red-parent rule, using sibling structure to guide recolouring and rotations.'],
  }),
  practice({
    id: 'heaps-tries-and-dsu',
    title: 'Priority, prefix and connectivity',
    summary: 'Trace a heap repair, a trie lookup and a disjoint-set union.',
    prerequisites: ['balanced-search-trees'],
    sources: [introAlgorithms('lecture 8'), algorithms('§§1.5, 2.4 and 5.2, Union–Find, Priority Queues and Tries')],
    intuition: "An urgent-work queue asks for the next item, a name search asks for a prefix, and a connectivity check asks whether two items are in the same group. Each can store just the relationships needed to answer its question.",
    concepts: [
      ['Store only the ordering needed for the next removal', 'A min-heap stores a complete binary tree where each parent key is no larger than either child. In a zero-based array, the children of slot $i$ are $2i+1$ and $2i+2$ when present. Insert at the tail and sift upward. To remove the minimum, move the last item to the root and sift down using the smaller child. A priority queue has constant-time minimum inspection and logarithmic updates. Sifting internal nodes bottom-up builds a heap in linear work because most nodes sit near the bottom.',
        'Heapsort builds a max-heap, exchanges its root with the last unsorted slot, shortens the heap by one, and sifts the new root down. After each removal the suffix holds its final keys in ascending order. The iterative array implementation uses constant auxiliary storage, does worst-case $O(n\\log n)$ work for $n$ records and can reverse the arrival order of equal keys. The Java example below uses a min-priority queue for deadline dispatch instead. It makes the original sequence explicit in the comparator.\n\n```java\n' + deadlineQueueExample + '\n```'],
      ['Share common key prefixes', 'A **trie** follows one edge per symbol and marks nodes where a full key ends. For keys `air` and `airport`, the `air` node is both a full key and a prefix. Lookup uses $O(L)$ transitions for $L$ input symbols if each transition is constant time. Dense child arrays spend memory on possible symbols, while sparse maps allocate for existing children. Define whether symbols are bytes, Unicode code points or a normalised representation.'],
      ['Merge groups by representative', 'A **disjoint-set union (DSU)** uses a forest of parent pointers. Find follows parents to a representative. Union combines two groups by attaching the smaller tree’s root to the larger. **Path compression** rewires visited nodes toward their root. Together, union by size and path compression give inverse-Ackermann amortised work per operation (a very slowly growing bound). Removing an arbitrary relationship is outside this structure’s interface.'],
    ],
    example: ['Inspect three output contracts', 'A heap containing `[2, 6, 4, 8]` removes 2 and moves 8 down past 4, yielding `[4, 6, 8]`. A trie for `air` and `airport` reports both completions from `air`. A disjoint set with groups {A,B} and {C,D} answers connected(A,D) after union(B,C) by checking representatives.'],
    questions: [
      ['Which ordered data structure supports searching for the next larger key after an arbitrary query value?', 'A binary search tree supports successor queries. As you search, keep the smallest larger key encountered as a candidate.'],
      ['Why does a min-heap give no efficient key-by-key successor search for an arbitrary key?', 'A min-heap orders each parent relative to its children and makes the minimum available. It gives no relative ordering across sibling subtrees to direct a successor search.'],
    ],
  }),
  reading({
    id: 'prefix-and-intervals',
    title: 'Build a total from pieces',
    summary: 'Explain how prefix totals and nonoverlapping blocks answer interval queries.',
    prerequisites: ['heaps-tries-and-dsu', 'half-open-ranges'],
    illustration: true,
    sources: [fenwick, segment],
    concepts: [
      ['Cancel the part before the request', 'Daily counts `[3, 1, 4, 2]` have prefix totals `[0, 3, 4, 8, 10]` after zero through four days. The half-open interval from index 1 through just before index 4 has total 10 minus 3, or 7 records. If one day changes, all later stored prefix totals change too.'],
      ['Combine disjoint blocks for the newest view', 'Storing block summaries lets one update affect only the blocks that contain it. A query adds summaries for disjoint blocks contained in its interval. Minimum does not support subtraction between prefix results, but it can still combine disjoint block minima.'],
    ],
  }),
  practice({
    id: 'range-indexes',
    title: 'Update totals without rescanning',
    summary: 'Explain the update and query paths of Fenwick and segment trees.',
    prerequisites: ['prefix-and-intervals'],
    sources: [fenwick, segment],
    intuition: "A running total helps you sum a range quickly. Changing one old count would change every later total. Store overlapping or nested pieces instead so one update reaches only the pieces it affects.",
    concepts: [
      ['Store trailing blocks at one-based indices', 'A **Fenwick tree**, or binary indexed tree, stores a sum at internal index $i$ for the last $\\operatorname{lowbit}(i)$ entries ending there. The function returns the value of the least significant set bit, for example 2 at binary `110`. For a prefix query, subtract that bit value after reading each block. For a point update, add that bit value to climb to the next block containing the changed entry. Each sequence takes logarithmic steps for a nonempty array. At index zero the bit value is zero, so accept only positive update indices.'],
      ['Split intervals into a binary tree', 'A **segment tree** stores a summary for each nested interval. Leaves are individual records, and each parent combines the two child summaries. A point update recomputes ancestors. A range query combines contained nodes and skips disjoint ones. With associative combination, its identity for an empty interval and a balanced tree, point updates and range queries take logarithmic work. Keep left and right partial results in order for associative operations where swapping arguments changes the result.'],
      ['Compare memory and algebra', 'Fenwick prefix differences fit sums and compact integer counters. A segment tree can also support minimum or maximum and uses linear space with more summary slots. Both suit repeated updates and queries. If values never change, a prefix array answers sum queries in constant time after a linear build. Watch for signed deltas, overflow and index convention mismatches.'],
    ],
    example: ['Follow two Fenwick blocks', 'For six entries `[3, 1, 4, 2, 5, 0]`, the prefix through six uses index 6 (entries 5–6, sum 5) then index 4 (entries 1–4, sum 10), giving 15. Add 2 at one-based index 3 and update indices 3 and 4 before the next index, 8, exceeds the size.'],
    question: ['Can two prefix-minimum values determine the minimum of an arbitrary interval?', 'No. An earlier small value may dominate both prefixes and hide the interval values. Summarise disjoint blocks wholly inside the interval using a segment tree.'],
  }),
];
