export default {
  "contracts-and-invariants": {
    "i": "Number of records already processed and index of the next record, counting from zero.",
    "n": "Total number of records."
  },
  "sequences-and-deques": {
    "l": "Index of the front slot in the circular buffer.",
    "n": "Current number of stored items.",
    "C": "Capacity of the circular buffer in slots.",
    "i": "Sequence index."
  },
  "hash-tables": {
    "α": "Load factor, the number of live keys per bucket or slot.",
    "n": "Number of live keys.",
    "C": "Number of buckets or slots.",
    "O": "Asymptotic upper bound on work as the input grows."
  },
  "amortised-capacity": {
    "n": "Number of append operations."
  },
  "recursion-and-recurrences": {
    "T": "Number of operations needed to solve an input of the indicated size.",
    "n": "Input size in records.",
    "a": "Number of recursive branches.",
    "b": "Factor by which each recursive subproblem shrinks.",
    "d": "Exponent describing the growth of work outside recursion.",
    "Θ": "Asymptotically tight bound on growth."
  },
  "scalable-ordering": {
    "T": "Work to sort an input of the indicated size.",
    "n": "Number of records sorted.",
    "k": "Number of possible keys or the radix used for digit passes.",
    "d": "Number of digits processed in radix sort.",
    "Θ": "Asymptotically tight bound on growth.",
    "Ω": "Asymptotic lower bound on growth.",
    "O": "Asymptotic upper bound on growth."
  },
  "shortest-paths": {
    "d": "Tentative distance, the cheapest known cost from the source to the indicated vertex.",
    "u": "Vertex at the outgoing end of the edge.",
    "v": "Vertex at the incoming end of the edge.",
    "w": "Weight of the indicated edge, in the same cost units as distance.",
    "V": "Number of vertices in the graph.",
    "E": "Number of edges in the graph.",
    "k": "Vertex being considered as an additional intermediate stop.",
    "h": "Heuristic estimate of the remaining cost to reach the goal.",
    "f": "A* priority, the best known cost to the current vertex plus its estimated remaining cost.",
    "Θ": "Asymptotically tight bound on growth.",
    "O": "Asymptotic upper bound on growth."
  },
  "dynamic-programming": {
    "D": "Best value using the first i items and at most c slots.",
    "i": "Number of items or jobs considered so far.",
    "c": "Slot capacity for the current knapsack subproblem.",
    "C": "Overall integer capacity in slots.",
    "w_i": "Slot cost of item i.",
    "v_i": "Value of item i or reward for job i.",
    "n": "Number of items or jobs.",
    "F": "Best total reward from the indicated prefix of jobs.",
    "p": "Index of the last earlier job that is compatible with the indicated job.",
    "Θ": "Asymptotically tight bound on growth.",
    "O": "Asymptotic upper bound on growth."
  },
  "memory-and-external-data": {
    "N": "Number of pages in the input.",
    "B": "Number of pages available in the memory buffer."
  },
  "growth-and-inputs": {
    "Θ": "Big theta, a tight asymptotic bound from both above and below.",
    "n": "Number of input records.",
    "g": "Reference growth function used in an asymptotic bound.",
    "T": "Operation count as a function of input size. In this example it counts comparisons.",
  },
  "half-open-ranges": {
    "l": "First included slot index in the range.",
    "r": "First excluded slot index after the range.",
  },
  "search-and-elementary-sorts": {
    "n": "Number of input records.",
  },
  "balanced-search-trees": {
    "h": "Height of the search tree in edges.",
    "n": "Number of keys stored in the tree.",
  },
  "heaps-tries-and-dsu": {
    "i": "Index of the current heap slot, counted from zero.",
    "n": "Number of records or keys in the input.",
    "L": "Length of a queried key in symbols.",
  },
  "traversals-and-dependencies": {
    "V": "Number of vertices in the graph.",
    "E": "Number of edges in the graph.",
  },
  "range-indexes": {
    "\\operatorname{lowbit}": "The value of the lowest 1 bit in the binary form of an index. For 12, which is 1100, it is 4.",
  },
  "stream-summaries": {
    "ε": "Allowed error of the estimate, as a fraction of the total stream weight.",
  },
  "flows-and-cuts": {
    "f": "Flow already sent along the edge.",
    "c": "Capacity of the edge in the chosen flow units.",
    "V": "Number of vertices in the network graph.",
    "E": "Number of edges in the network graph.",
  },
  "two-pointers-and-windows": {
    "n": "Number of records in the sequence being scanned.",
  },
  "greedy-and-spanning-trees": {
    "E": "Number of edges in the graph.",
  },
  "matching-and-coding": {
    "m": "Length of the pattern in symbols.",
    "n": "Length of the text being searched in symbols.",
  },
  "practice-and-performance": {
    "P": "Number of available workers in the model.",
    "T_P": "Runtime on P workers, measured in model time units.",
  },
};
