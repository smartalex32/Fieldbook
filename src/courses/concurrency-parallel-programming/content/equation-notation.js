export default {
  "conc-scaling-laws-amdahl-gustafson": {
    "α": "Added time per extra core in units of the one-core baseline.",
    "S_A": "Ideal speedup on the original fixed workload under Amdahl’s law.",
    "S_G": "Ideal speedup on the scaled workload under Gustafson’s law.",
    "N": "Number of processors used.",
    "p": "Fraction of the original one-processor runtime that can run in parallel.",
    "s": "Serial fraction of the scaled workload’s time on the parallel machine.",
    "L": "Mean number of items in the observation boundary.",
    "λ": "Mean throughput in items per second.",
    "W": "Mean residence time in seconds."
  },
  "conc-parallel-decomposition-patterns": {
    "T_N": "Elapsed time with N processors.",
    "W": "Total work, expressed as the time one processor would spend on all tasks.",
    "N": "Number of processors.",
    "T_∞": "Span, the time required along the longest dependency chain."
  },
  "conc-work-stealing-thread-pools": {
    "S": "Dimensionless speedup for the same workload.",
    "T_1": "Elapsed time to complete the workload on one worker.",
    "T_N": "Elapsed time to complete the same workload on N workers.",
    "E": "Dimensionless parallel efficiency, speedup divided by worker count.",
    "N": "Number of workers.",
  },
};
