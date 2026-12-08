export default {
  "reliability-and-availability": {
    "U": "Mean time operating in hours.",
    "D": "Mean time out of operation in hours.",
    "A": "Fraction of time spent operating over the long run."
  },
  "service-levels-and-budgets": {
    "N": "Number of eligible requests in the observation window.",
    "F": "Number of eligible requests with bad outcomes.",
    "S": "Target fraction of requests with good outcomes."
  },
  "burn-and-alerting": {
    "B": "Burn rate, the measured bad fraction divided by the allowed bad fraction.",
    "F": "Number of eligible requests with bad outcomes.",
    "N": "Number of eligible requests in the observation window.",
    "S": "Target fraction of requests with good outcomes."
  },
  "latency-distributions": {
    "k": "One-based rank of the sample at the selected percentile.",
    "p": "Percentile expressed as a fraction above zero and at most one.",
    "N": "Number of samples in the latency distribution."
  },
  "traces-and-dependencies": {
    "t": "Total time on the request’s critical path in milliseconds.",
    "t_pre": "Time before the two parallel branches start, in milliseconds.",
    "t_db": "Time spent on the required database branch, in milliseconds.",
    "t_meta": "Time spent on the required metadata branch, in milliseconds.",
    "t_post": "Time spent finishing the request after the branches complete, in milliseconds."
  },
  "capacity-and-degradation": {
    "C": "Effective service capacity in requests per second.",
    "R": "Offered arrival rate in requests per second."
  }
};
