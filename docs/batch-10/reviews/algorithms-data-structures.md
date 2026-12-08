# Algorithms & Data Structures implementation review

Reviewed 7 December 2026 by Claude Opus 5.5 (AI, author-independent). This is the technical, instructional and implementation review the [course agent brief](../../course-agent-brief.md#assessment-and-review) asks for. **Human subject-matter approval has not been given** and is recorded separately when it happens. The integration lead owns disposition, fixes and browser acceptance.

| Scope | Ref |
| --- | --- |
| `src/courses/algorithms-data-structures/**`, `test/algorithms-data-structures.test.js`, `docs/algorithms-data-structures-course-plan.md` | `910e207fde35fcc16ff86072d289536f3b77231d` |

I extracted the commit with `git archive` into an isolated scratch directory and did not touch the author worktree. All locations below refer to that commit. Paths under `src/courses/algorithms-data-structures/` are shortened to `course/`. I compared the course with the [editorial rubric](../../course-agent-brief.md#editorial-rubric) and the [Batch 10 plan review](../plan-review.md).

## Evidence gathered

- **Focused tests.** `node --test test/algorithms-data-structures.test.js` passes 11 of 11 on Node 26.14.0.
- **Independent harness.** I wrote a separate script that imports the lab modules and checks them against my own reference implementations:
  - **AVL.** 3,000 random permutations of 1–40 keys, each with one random deletion: 1,330 leaf, 470 one-child and 1,200 two-child cases. After every step it checks BST order, stored heights, the AVL balance condition and that the in-order sequence equals the sorted surviving keys. Every case passed. In 21 cases the deletion needed more than two rotations up the path. The worst height was 1.35·log₂ n. BST mode preserves order in all cases. Deleting a key that is absent leaves the tree unchanged.
  - **Linear probing.** 3,000 random insert, delete and lookup sequences at capacities 2–7 match an independent probe-with-tombstone reference slot for slot, and every lookup agrees with a `Set` model. On the UI capacities 3, 5 and 7, colliding keys wrap from the last slot to slots 0 and 1. A lookup past the tombstone finds the third key. The deleted key reports absent after a full cycle at capacity 3, or at the first empty slot at capacities 5 and 7.
  - **Sorting.** 2,000 random arrays with duplicate keys: insertion sort and merge sort equal a stable reference, and selection sort gives the correct keys.
  - **A\*.** An independent A\* returns 4 with reopening and 5 with a permanently closed set on the reopening fixture, and so does the lab, with paths A→C→B→G and A→B→G. h(C) = 3 equals the true remaining cost, so the heuristic is admissible. h(C) ≤ w(C,B) + h(B) reads 3 ≤ 1, so C→B violates consistency. The weighted fixture's heuristic {A:4, B:3, C:3, E:2} passes every consistency inequality and returns cost 5 to D.
  - **Knapsack.** 2,000 random instances of 1–6 items at capacity 0–9: both tabulation and memoisation return the brute-force optimum and a feasible witness with that value. The tie fixture at capacity 6 has optimum 11 and returns B, C in both modes, matching the skip-on-tie rule.
- **Recalculated claims.** Every one agrees with the text:
  - Circular queue and the review: slot (3+2) mod 4 = 1.
  - Dynamic-array copies: 7 copies and 15 writes for 8 appends, 8 more copies and 24 writes for 9.
  - Comparison counts: 2,016 and 8,128 (ratio 4.03).
  - Fenwick tree: entries 5–6 sum to 5, entries 1–4 sum to 10, giving 15. The update visits 3 then 4.
  - Prefix difference: 10 − 3 = 7.
  - Dijkstra example: cost 5, and the negative-edge counterexample makes it miss cost 2.
  - Floyd–Warshall: min(9, 2+3) = 5.
  - Flow: both residual fixtures reach 2.
  - MST triangle: 5.
  - Weighted-interval counterexample: 2 versus 5.
  - Sliding window `[4, 1]` and the `[6, −2]` rescue.
  - Knapsack loadout: 8 and 10.
  - Branch and bound: 17 + 20 = 37 < 42.
  - KMP: falls back to length 2.
  - Huffman: 15 versus 18 bits.
  - Bloom filter: (1 − e^(−0.7))^7 = 0.00819, and the exact form 0.00820.
  - External sort: 91 runs → 10 → 1 is 3 passes and 6,000 transfers, and 101 pages form 10 runs in 2 passes.
  - Work–span: max(32, 40) = 40 and max(20, 30) = 30.
  - Subset Sum: no subset of {3, 6, 8} hits 10.
  - Paging trace: LRU 5 misses, offline optimum 4.
  - Vertex cover factor-two bound.
  - Capstone replay order: e4, e9, e7, e1.
- **Score keys.** All 34 scored items (31 unit-review and 3 capstone) have the correct key. Keys are spread 12, 12 and 10 across positions.
- **Language examples.** The test suite type-strips and executes the TypeScript `lowerBound`. The Java `DeadlineQueue` is correct by inspection and prints `capture`, `optics`, `relay`. **I did not compile or run it.** This machine has no Java runtime, and no test runs it.
- **Source spot check.** I retrieved Fenwick's technical report 88 directly. Its title page reads “A New Data Structure for Cumulative Probability Tables … 28 May 1993.”

## Material findings

1. **The order lab cannot show selection sort's instability.** On all three fixtures at `course/labs/ordering.js:1-5`, swap-based selection sort happens to keep equal keys in order. The mixed fixture ends `1C 2E 3A 3B 4F 5D`, the same as merge sort, and the reverse fixture ends `3C 3D`. So the prompt at `course/content/foundations.js:189`, “Switch to Selection sort and compare their final tag order”, shows no difference. The plan's lab register promises “selection instability” evidence. The only instability test, `test/algorithms-data-structures.test.js:126`, uses `[3, 3, 1]`, which is not a lab fixture. Add a fixture such as `[3, 3, 1]` or `[2, 2, 1, 3]`, and test that the lab can select it.

2. **Several taught techniques cite sources that do not cover them.**
   - Two pointers and sliding windows cite only MIT 6.006 lectures 1 and 3 (`course/content/strategies.js:20`).
   - Branch and bound with an incumbent cites 6.006 lectures 18–19 and 6.046 lectures 16–17 (`strategies.js:76`). None of them covers that technique.
   - Tombstone deletion cites 6.006 lecture 4 and Sedgewick–Wayne §3.4 (`course/content/foundations.js:98`). Lecture 4 is mainly chaining, and §3.4 deletes from linear probing by reinserting the rest of the cluster.
   - The red–black insertion repair (recolour when the uncle is red, rotate when it is black, `course/content/indexes.js:35`) is the classic CLRS formulation. The cited §3.3 teaches left-leaning red–black trees, which use rotations and colour flips and have no uncle cases.

   Add a source that teaches each technique, or cite the author's original derivation explicitly. Two smaller sourcing points:
   - `course/content/indexes.js:5` dates technical report 88 to 1994. The report itself says 28 May 1993, and 1994 is the year of the *Software: Practice and Experience* paper. The plan's Prefix row gives the journal paper's title (“Cumulative Frequency Tables”), while this label uses the report's title.
   - The lesson URLs for MIT 6.006 and 6.046 (`course/content/lesson.js:1-3`) point to the lecture-notes index rather than each lecture's PDF. The rubric asks for precise citations.

3. **The red–black concept mixes two variants and uses undefined terms** (`course/content/indexes.js:35`). It describes the left-leaning 2–3 correspondence, then gives the classic insertion repair, without saying these are different algorithms. Neither “uncle” nor “grandparent” is defined. “Bound the longest path to at most twice the shortest black-depth scale” is imprecise. Either teach one variant, or state the precise bound: height ≤ 2 log₂(n+1). The practice question at `indexes.js:38` asks about red–black deletion, which the plan defers. Its answer stays qualitative, which is acceptable if the lesson says that depth is deferred.

4. **Five review items send feedback to lessons that do not teach the skill they test** (`course/content/assessments.js`). The test at `test/algorithms-data-structures.test.js:50` only checks that the linked lesson comes earlier.

   | Line | Item | Links to | Taught in |
   | --- | --- | --- | --- |
   | 18 | `append-invariant` | `contracts-and-invariants` | circular-queue invariant, `sequences-and-deques` |
   | 30 | `heap-cost` | `growth-and-inputs` | heap height, `heaps-tries-and-dsu` |
   | 36 | `frontier-order` | `sequences-and-deques` | BFS layer guarantee, `traversals-and-dependencies` |
   | 42 | `cut` | `graph-representations` | Kruskal's safe cut, `greedy-and-spanning-trees` |
   | 48 | `global-ties` | `scalable-ordering` | cross-run tie rule, `memory-and-external-data` |

5. **In seven items the key's length gives it away.** The correct choice is more than 1.5 times longer than every distractor in `invariant` (67 characters against 14 and 27), `append-invariant` (106 against 31 and 26), `amortised`, `cycle`, `membership`, `global-ties` and `limits` (`assessments.js:11, 18, 19, 34, 46, 48, 55`). Some distractors are also implausible, for example “The table capacity doubles”, “Whichever uses fewer bytes” and “A sequence with no edges”. Rewrite the distractors to predictable mistakes of similar length.

6. **Some terms and maths are used before anything prepares the learner for them.**
   - “NP-hard” is used to define NP-completeness (`course/content/advanced.js:120`) but is never defined and has no glossary entry.
   - `stream-summaries` uses e^x, ln and independent uniform hashing (`advanced.js:58-59`) for an audience whose stated entry level is school algebra.
   - The plan (line 5) says conditional probability is taught in the course, but no lesson teaches it.
   - The Master Theorem uses log_b a (`foundations.js:179`), while only base-two logarithms were taught (`foundations.js:41`).

   Add a sentence each for NP-hard and for e and ln, or name them as entry assumptions. Remove the conditional-probability claim from the plan.

7. **The plan maps B-trees to a lesson that does not teach them.** The coverage map gives B-trees the destination `balanced-search-trees` and defers only on-disk B-trees (plan line 38). The lesson never mentions B-trees. This leaves item 2 of the plan review partly open. Add a multiway-node sentence, as the 2–3 analogy already sets up, or defer B-trees completely.

8. **Two glossary aliases highlight the wrong ideas.**
   - The alias `reduction` (`course/content/reference.js:51`) marks “tree reduction” in the work–span concept (`advanced.js:93`) with the definition of a many-one reduction.
   - `Lower bound` (`reference.js:15`) defines the search boundary and the asymptotic floor. The course also uses the term for an A\* heuristic (`course/content/graphs.js:69`), a branch-and-bound completion (`strategies.js:79`), an approximation bound (`advanced.js:138`) and the parallel time bound (`advanced.js:95`). The highlighted definition is wrong in those places.

9. **Three test gaps.**
   - The knapsack witness check at `test/algorithms-data-structures.test.js:244` compares against the first optimum in bitmask order. That agrees with the skip-on-tie rule by coincidence. Assert that the witness is feasible and optimal, and check the tie rule explicitly.
   - The tree test (`test:144-166`) exercises only the three fixtures. Add a seeded random-permutation deletion loop like the harness above.
   - The plan says the Java example “runs from source”, but no test runs it.

## Minor findings

- `course/content/indexes.js:48`: “typically breaks ties” should say heapsort is not stable.
- `course/labs/ordering.js:27`: “Remaining boundary range [lo, hi]” uses closed brackets right after a lesson that teaches half-open notation. The closed interval is technically the set of candidate answers, so say that, or use the half-open form.
- Lab controls without units: Capacity (`course/labs/StateLabs.jsx:121`, slots), Input size and Record count (`course/labs/CostLabs.jsx:22`, `:51`, records) and Cache lines (`:54`). The rubric asks for a unit on every control.
- The memory lab's model is least-recently-used eviction (`course/labs/cost.js:41`). Neither the in-lab text (`CostLabs.jsx:60`) nor the lesson's model note (`advanced.js:72`) states this, although the strided result depends on it.
- `course/content/foundations.js:196`: the example is titled “Sort unsigned byte pairs” but uses decimal two-digit keys.
- `course/content/graphs.js:53`: the question “What information does a DFS parent chain give that a BFS parent chain additionally guarantees?” is hard to parse.
- `course/content/indexes.js:33` measures height in edges, while the tree lab reports “occupied levels” (`course/labs/TraceLabs.jsx:103`). Both are labelled, but a learner meets two conventions back to back.
- Capstone step 4 (`assessments.js:68`) asks for a peak memory budget but gives no page size in bytes.
- `d`, `k` and `n` mean different quantities in adjacent lessons. For example, `d` is the Master Theorem exponent, then the radix digit count, then the tentative distance. The plan's symbol register covers none of `k`, `d`, `N`, `B`, `m`, `W`, `S` or `P`.

## Confirmed resolved from the plan review

The study time is 14 × 6 + 24 × 16 + 200 = 668 minutes. Heapsort now comes after the heap lesson. The graph review uses the plan review's residual fixture. The A\* reopening counterexample is in both the lab and the review. The knapsack tie rule is stated and tested. The capstone criteria require fixtures, traces and a memory measurement protocol.

## Not covered by this review

I did not do browser, 320 px, keyboard or theme acceptance, and I did not check registry integration or `npm run check`. The integration lead owns those. I did not perform human subject-matter review. I did not re-read the external lecture inventories except for the Fenwick report.

## Integration disposition

The published path now supplies a selectable three-record counterexample. Merge preserves the two equal-key tags and selection reverses them. The tree lesson presents the left-leaning red–black insertion algorithm consistently, introduces B-tree separators and explains how occupied levels relate to edge height. Point-of-use preparation defines logarithm bases, conditional false-positive probability and NP-hardness. Glossary aliases distinguish search boundaries and many-one reductions from their other uses. The plan and lesson sources cite the checked techniques directly and distinguish Fenwick's 1993 technical report from his 1994 paper.

The five review feedback links now return to the lessons that teach each skill. Revised answer choices and a sized capstone buffer make the evidence more specific. A seeded test exercises 48 additional AVL orders and deletions. The knapsack test compares work against every optimum and asserts the tie policy separately for both solvers. The lab readouts identify their units and least-recently-used eviction, and the ordered search trace distinguishes the remaining records from the candidate answer at the right endpoint. Integration ran the Java example on OpenJDK 21 and confirmed the three records are dispatched in the expected order.
