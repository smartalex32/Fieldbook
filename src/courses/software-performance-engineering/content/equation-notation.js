export default {
  "load-and-capacity": {
    "\\lambda": "Average number of requests passing through the system per second in steady operation.",
    "L": "Mean number of requests within the observation boundary.",
    "X": "System throughput in completed requests per second.",
    "W": "Mean time a request spends inside the boundary, in seconds.",
    "V": "Mean visits to the resource per completed request.",
    "X_r": "Throughput of the individual resource, in visits per second.",
    "U": "Fraction of time the single resource slot is busy.",
    "S": "Average busy time per visit, in seconds.",
    "D": "Average resource busy time per completed request, in seconds."
  },
  "latency-throughput-utilisation": {
    "m": "Number of fully available logical CPUs.",
    "t": "Observation duration in seconds.",
    "G": "Goodput in successful requests per second.",
    "N_good": "Count of successful requests during the observation.",
    "U": "CPU utilisation as a share of the available CPU time.",
    "T_CPU": "Aggregate time that the logical CPUs were busy, measured in CPU-seconds."
  },
  "reproducible-benchmarks": {
    "n": "Number of sorted observations.",
    "p": "Percentile expressed as a fraction from above zero through one.",
    "q_p": "The value at the selected percentile.",
    "x_(⌈np⌉)": "Measurement at one-based rank ⌈np⌉ in the sorted sample."
  },
  "complexity-and-locality": {
    "n": "Number of rows in the input list.",
    "S": "Overall speedup relative to the original serial runtime.",
    "f": "Fraction of the original runtime spent in the portion being accelerated.",
    "s": "Speedup factor of the accelerated portion alone."
  },
  "serialisation-costs": {
    "B": "Number of bytes saved by compressing the payload.",
    "R": "Effective transfer rate in bytes per second."
  },
  "locks-and-pools": {
    "m": "Number of equivalent resource slots.",
    "d": "Mean time that an operation holds a slot, in seconds.",
    "X": "System throughput in operations per second."
  },
  "batching-and-backpressure": {
    "a": "Fixed service cost for setting up a batch.",
    "b": "Number of items in the batch.",
    "c": "Additional service cost per item."
  },
  "caches-and-invalidation": {
    "h": "Fraction of requests served from the cache.",
    "t_h": "Read latency when the cache hits.",
    "t_m": "Read latency when the cache misses, in the same units as hit latency.",
    "\\bar T": "Mean read latency across cache hits and misses."
  }
};
