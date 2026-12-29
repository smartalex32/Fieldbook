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
    figureAfter: 'Start with what a caller needs back',
    conceptFigures: {
      'Store the information queries reuse': 'stored-help',
    },
    intuition: 'A phone’s contact list answers “what starts with An?” at once. It is no help with “who called most often?”. Each question needs the data arranged in its own way. An index is an extra arrangement that you keep up to date so that one kind of question is quick.',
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
    figureAfter: 'Rotate to repair a height imbalance',
    conceptFigures: {
      'Preserve search order through replacement': ['chain-or-shallow', 'successor-moves'],
      'Rotate to repair a height imbalance': 'straighten-bend',
      'Track black levels as an alternative': ['red-links', 'wide-node'],
    },
    title: 'Keep ordered search shallow',
    summary: 'Trace insertion, deletion and local repairs in a binary search tree.',
    prerequisites: ['from-keys-to-queries'],
    sources: [introAlgorithms('lectures 6–7'), algorithms('§§3.2–3.3, Binary and Balanced Search Trees', '33balanced/'),
      algorithms('Lecture 3.3 slides · B-trees', 'lectures/keynote/33BalancedSearchTrees-2x2.pdf')],
    intuition: "Insert keys into a search tree in increasing order and it can turn into one long chain. A local rotation can change the shape while keeping keys in search order.",
    lab: 'trees',
    labPrompt: 'The AVL tree opens just before key 40 is deleted. Press “Next step” once to delete it and once more to watch the rotation. Then choose Ascending keys, go to the last step and compare the levels of AVL with those of Binary search tree. Finally choose Inside turn with AVL. Key 20 has just been added and makes a bend. Press “Next step” twice and watch the bend being straightened.',
    labModelNote: 'All keys are different. The red–black repairs in the lesson are not part of this lab.',
    concepts: [
      ['Preserve search order through replacement', 'A **binary search tree (BST)** stores smaller keys on the left of each node and larger keys on the right. Everything below one side of a node is called a **subtree**. The top node is the **root**, and a node with nothing below it is a **leaf**. If a key is already present, the contract says what to do, such as replacing its value.\n\nTo list the keys in order, first read the entire left branch, then the node itself, then the right branch. This is in-order traversal.\n\nTo delete a node with two children, replace it with the minimum of its right subtree and delete that key, called the **successor**, where it lived. The successor has no left child. Search, insert and delete use $O(h+1)$ work for height $h$, the number of links from the root to the deepest leaf.'],
      ['Rotate to repair a height imbalance', 'An **AVL tree**, named for Adelson-Velsky and Landis, maintains a height difference of at most one at every node. Inserting or removing a leaf can change ancestor heights.\n\nWhen the left side is two levels taller and its left branch is at least as tall as its right, rotate right at the imbalanced node: its left child moves up and takes its place. The subtree between the two moves to the left of the old top node.\n\nFor a left-right bend, first rotate left at the child, then right at the root. Mirror these cases on the right. Every rotation keeps the keys in the same order. Deletion may require repair at multiple ancestors.'],
      ['Track black levels as an alternative', 'A **red–black tree** marks every node, and the link that leads to it, red or black. It treats the empty places below the last keys as black, disallows red parent–red child pairs and requires every route from a node to an empty leaf to have equal black count.\n\nFor $n$ keys, the height in edges is bounded by $2\\log_2(n+1)$ because any path contains at most one red link per black link, and the black depth bounds the number of keys below it.\n\nIn a **left-leaning red–black tree**, a left red link binds two keys into a three-child node of a 2–3 tree. A **2–3 tree** has nodes with one key and two children or two keys and three children, and all its leaves are at the same depth. Black links lead from one such node to the next.\n\nInsert a new key with a red link. Then repair the pattern on the way back to the root. At a node, rotate left for a lone right red link, rotate right for two consecutive left red links, and flip colours when both children are red. A colour flip splits a node that has become too full and passes its middle key upwards. Finish by colouring the root black.\n\nDetailed deletion repairs are a separate treatment. A **B-tree** puts many keys in one node. Each node stores several sorted keys, and its links lead to the ranges between them. One visit to a node can therefore rule out many ranges.'],
    ],
    example: ['Straighten a bend', 'Insert 30, 10, 20. Node 30 is left-heavy but the heavy child 10 leans right. Rotate left at 10, then right at 30. The root becomes 20, with 10 and 30 on either side. The in-order output stays `[10, 20, 30]` throughout.'],
    question: ['Deleting a black leaf from a red–black tree leaves the search order intact. Which additional property must you repair?', 'Black counts on the affected root-to-empty paths may now differ. Correct deletion restores equal black counts and the red-parent rule, using sibling structure to guide recolouring and rotations.'],
  }),
  practice({
    id: 'heaps-tries-and-dsu',
    figureAfter: 'Store only the ordering needed for the next removal',
    conceptFigures: {
      'Store only the ordering needed for the next removal': ['sift-down', 'heap-sorted'],
      'Share common key prefixes': 'shared-letters',
      'Merge groups by representative': 'groups-merge',
    },
    title: 'Priority, prefix and connectivity',
    summary: 'Trace a heap repair, a trie lookup and a disjoint-set union.',
    prerequisites: ['balanced-search-trees'],
    sources: [introAlgorithms('lecture 8'), algorithms('§§1.5, 2.4 and 5.2, Union–Find, Priority Queues and Tries')],
    intuition: "An urgent-work queue asks for the next item, a name search asks for a prefix, and a connectivity check asks whether two items are in the same group. Each can store just the relationships needed to answer its question.",
    lab: 'heap',
    labPrompt: 'Step forward and follow the key that moves. After each insertion the smallest key is at the top. When a key is taken out, the last one jumps to the top and sinks. Then choose Largest first and Smallest first, go to the last step of each and compare the number of swaps.',
    labModelNote: 'Keys are compared as plain numbers. Equal keys do not occur.',
    concepts: [
      ['Store only the ordering needed for the next removal', 'A **min-heap** stores a binary tree that is filled row by row from the left, where each parent key is no larger than either child.\n\nIn a zero-based array, the children of slot $i$ are $2i+1$ and $2i+2$ when present. To insert, put the key in the first free slot and **sift** it up: swap it with its parent while it is smaller. To remove the minimum, move the last item to the root and sift down using the smaller child. A **priority queue** always hands out the smallest key next. Built on a heap, it has constant-time minimum inspection and logarithmic updates.\n\nSifting internal nodes bottom-up builds a heap in linear work because most nodes sit near the bottom.',
        '**Heapsort** builds a max-heap, which keeps the largest key at the root, exchanges its root with the last unsorted slot, shortens the heap by one, and sifts the new root down. After each removal the suffix holds its final keys in ascending order.\n\nThe iterative array implementation uses constant auxiliary storage, does worst-case $O(n\\log n)$ work for $n$ records and can reverse the arrival order of equal keys.\n\nThe Java example below uses a min-priority queue for deadline dispatch instead. It makes the original sequence explicit in the comparator.\n\n```java\n' + deadlineQueueExample + '\n```'],
      ['Share common key prefixes', 'A **trie** follows one edge per symbol and marks nodes where a full key ends. For keys `air` and `airport`, the `air` node is both a full key and a prefix.\n\nLookup uses $O(L)$ transitions for $L$ input symbols if each transition is constant time. A node can keep one slot for every possible symbol, which is quick but uses memory for symbols that never occur. A small map per node stores only the children that exist. Decide what counts as one symbol, for example a byte or a character.'],
      ['Merge groups by representative', 'A **disjoint-set union (DSU)** keeps items in separate groups. Each item points to a parent, and the item at the top of a group is its **representative**. **Find** follows parents to the representative. Two items are in the same group when they have the same one. **Union** joins two groups by attaching the top of the smaller tree to the top of the larger.\n\n**Path compression** rewires visited nodes towards their root. Together, union by size and path compression make the amortised work per operation almost constant. Its exact bound is the inverse Ackermann function, which stays below 5 for any input that could be stored. Removing an arbitrary relationship is outside this structure’s interface.'],
    ],
    example: ['Inspect three output contracts', 'A heap containing `[2, 6, 4, 8]` removes 2 and moves 8 down past 4, yielding `[4, 6, 8]`. A trie for `air` and `airport` reports both completions from `air`. A disjoint set with groups {A,B} and {C,D} answers connected(A,D) after union(B,C) by checking representatives.'],
    questions: [
      ['Which ordered data structure supports searching for the next larger key after an arbitrary query value?', 'A binary search tree supports successor queries. As you search, keep the smallest larger key encountered as a candidate.'],
      ['Why does a min-heap give no efficient key-by-key successor search for an arbitrary key?', 'A min-heap orders each parent relative to its children and makes the minimum available. It gives no relative ordering across sibling subtrees to direct a successor search.'],
    ],
  }),
  reading({
    id: 'prefix-and-intervals',
    figureAfter: 'Cancel the part before the request',
    conceptFigures: {
      'Combine disjoint blocks for the newest view': 'disjoint-blocks',
    },
    intuition: 'A car’s odometer shows the total distance since the car was new. To know how far you drove on holiday, you subtract the reading at the start from the reading at the end. Running totals over a list work the same way.',
    title: 'Build a total from pieces',
    summary: 'Explain how prefix totals and nonoverlapping blocks answer interval queries.',
    prerequisites: ['heaps-tries-and-dsu', 'half-open-ranges'],
    sources: [fenwick, segment],
    concepts: [
      ['Cancel the part before the request', 'Daily counts `[3, 1, 4, 2]` have prefix totals `[0, 3, 4, 8, 10]` after zero through four days. The half-open interval from index 1 through just before index 4 has total 10 minus 3, or 7 records. If one day changes, all later stored prefix totals change too.'],
      ['Combine disjoint blocks for the newest view', 'Storing block summaries lets one update affect only the blocks that contain it. A query adds summaries for disjoint blocks contained in its interval. Minimum does not support subtraction between prefix results, but it can still combine disjoint block minima.'],
    ],
  }),
  practice({
    id: 'range-indexes',
    figureAfter: 'Store trailing blocks at one-based indices',
    conceptFigures: {
      'Store trailing blocks at one-based indices': 'fenwick-update',
      'Split intervals into a binary tree': 'segment-query',
      'Compare memory and algebra': 'hidden-minimum',
    },
    title: 'Update totals without rescanning',
    summary: 'Explain the update and query paths of Fenwick and segment trees.',
    prerequisites: ['prefix-and-intervals'],
    sources: [fenwick, segment],
    intuition: "A running total helps you sum a range quickly. Changing one old count would change every later total. Store overlapping or nested pieces instead so one update reaches only the pieces it affects.",
    lab: 'ranges',
    labPrompt: 'The Fenwick tree adds up the entries from index 1 up to 6. Compare how many stored totals each of the three structures uses. Then choose “Change an entry” and compare how many each one has to correct.',
    labModelNote: 'Indices count from zero here. The formula in the lesson counts entries from one, so its entry 3 is index 2.',
    concepts: [
      ['Store trailing blocks at one-based indices', 'A **Fenwick tree**, or binary indexed tree, stores a sum at internal index $i$ for the last $\\operatorname{lowbit}(i)$ entries ending there. The function $\\operatorname{lowbit}(i)$ gives the value of the last 1 in the binary form of $i$. For 6, which is `110` in binary, it is 2, so slot 6 stores the sum of entries 5 and 6. For a prefix query, subtract that bit value after reading each block.\n\nFor a point update, add that bit value to climb to the next block containing the changed entry. Each sequence takes logarithmic steps for a nonempty array. At index zero the bit value is zero, so accept only positive update indices.'],
      ['Split intervals into a binary tree', 'A **segment tree** stores a summary for each nested interval. Leaves are individual records, and each parent combines the two child summaries.\n\nA point update recomputes ancestors. A range query combines contained nodes and skips disjoint ones. The way of combining must be **associative**: grouping the pieces differently gives the same result, as with sums and minimums. It also needs a value for an empty interval, such as 0 for a sum. In a balanced tree both updates and queries then take logarithmic work.\n\nKeep left and right partial results in order for associative operations where swapping arguments changes the result.'],
      ['Compare memory and algebra', 'A Fenwick tree answers a range by subtracting two prefix results. That works for sums and counts. A segment tree can also support minimum or maximum and uses linear space with more summary slots. Both suit repeated updates and queries. If values never change, a prefix array answers sum queries in constant time after a linear build.\n\nWatch for negative changes, totals too large for the number type, and code that mixes counting from zero with counting from one.'],
    ],
    example: ['Follow two Fenwick blocks', 'For six entries `[3, 1, 4, 2, 5, 0]`, the prefix through six uses index 6 (entries 5–6, sum 5) then index 4 (entries 1–4, sum 10), giving 15. Add 2 at one-based index 3 and update indices 3 and 4 before the next index, 8, exceeds the size.'],
    question: ['Can two prefix-minimum values determine the minimum of an arbitrary interval?', 'No. An earlier small value may dominate both prefixes and hide the interval values. Summarise disjoint blocks wholly inside the interval using a segment tree.'],
  }),
];
