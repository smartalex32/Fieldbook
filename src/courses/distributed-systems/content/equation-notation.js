export default {
  "logical-clocks": {
    "L": "Lamport clock value assigned to the indicated event.",
    "L_i": "Receiver’s local Lamport counter.",
    "L_m": "Lamport counter carried by the message.",
    "a": "Earlier event in the happened-before relation.",
    "b": "Later event in the happened-before relation."
  },
  "replication-and-sharding": {
    "R": "Number of replicas in the read set.",
    "W": "Number of replicas in the write set.",
    "N": "Total number of replicas."
  },
  "consensus": {
    "N": "Number of voters in the current fixed group.",
    "q": "Number of votes needed for a majority.",
    "f": "Number of possible crash failures."
  },
  "happens-before": {
    "a": "First event in the potential causal relationship.",
    "b": "Second event in the potential causal relationship.",
  },
  "backpressure-and-capacity": {
    "λ": "Offered arrival rate in requests per second.",
    "μ": "Potential service completion rate in requests per second.",
    "Δt": "Elapsed time over which the rates are applied, in seconds.",
    "\\barK": "Mean number of requests in the system, including those waiting.",
    "\\barT": "Mean time each request spends in the system, in seconds.",
  },
};
