export default {
  "simulation-clocks": {
    "w_target": "Target reading of the monotonic elapsed-wall-time clock, in seconds.",
    "w_0": "Elapsed wall-time anchor in seconds.",
    "t": "Simulation time to be mapped, in simulation seconds.",
    "t_0": "Simulation time at the anchor, in simulation seconds.",
    "r": "Simulation seconds advanced per elapsed wall second."
  },
  "conservative-synchronization": {
    "i": "Index of a sender.",
    "t_i": "Simulation time already reached by sender i.",
    "ℓ_i": "Lookahead of sender i, in simulation seconds.",
    "B": "Earliest lower bound on future incoming timestamps."
  },
  "latency-and-dead-reckoning": {
    "x_s": "Sampled position in metres.",
    "\\hat x": "Estimated current position in metres.",
    "v_s": "Sampled velocity in metres per second.",
    "w": "Render time on the shared elapsed-wall-time clock, in seconds.",
    "w_s": "Sample time on the shared elapsed-wall-time clock, in seconds.",
    "r": "Simulation seconds advanced per elapsed wall second.",
    "a": "Actual acceleration in metres per second squared since the sample."
  },
  "synthetic-co-simulation": {
    "K": "Coupling conductance in square metres per second.",
    "z_A": "Water depth in tank A, in metres.",
    "z_B": "Water depth in tank B, in metres.",
    "A": "Cross-sectional area of each tank, in square metres.",
    "q": "Flow from tank A to tank B, in cubic metres per second.",
    "t": "Simulation time in seconds.",
    "h": "Communication step in seconds.",
    "g": "Depth in tank A minus depth in tank B, in metres.",
    "e": "Euler’s number, the base of the natural exponential."
  },
  "scaling-and-credibility": {
    "N": "Number of simulation participants exchanging messages on each tick.",
  },
};
