export default {
  "discrete-events": {
    "i": "Vehicle index in the arrival schedule.",
    "w_i": "Waiting time for vehicle i, in seconds.",
    "b_i": "Time service begins for vehicle i, in seconds.",
    "a_i": "Arrival time of vehicle i, in seconds.",
    "d_i": "Duration of service for vehicle i, in seconds.",
    "W": "Longest wait in the wave, in seconds."
  },
  "continuous-time": {
    "V": "Tank volume in cubic metres.",
    "V_0": "Initial tank volume in cubic metres.",
    "t": "Time in seconds.",
    "Q_in": "Inflow in cubic metres per second.",
    "Q_out": "Outflow in cubic metres per second.",
    "k": "Decay coefficient in inverse seconds.",
    "e": "Euler’s number, the base of the natural exponential."
  },
  "step-size": {
    "V": "Exact tank volume at the indicated time, in cubic metres.",
    "V_m": "Numerical tank volume after m steps, in cubic metres.",
    "V_m+1": "Numerical tank volume after the next step, in cubic metres.",
    "V_N": "Numerical tank volume at the comparison horizon after N steps, in cubic metres.",
    "m": "Time-step index counting from zero.",
    "N": "Number of equal time steps.",
    "h": "Time-step length in seconds.",
    "T": "Comparison horizon in seconds.",
    "k": "Tank decay coefficient in inverse seconds.",
    "E_T": "Absolute endpoint error in cubic metres."
  },
  "stochastic-inputs": {
    "p": "Probability of a long service duration in the input model."
  },
  "replication-and-uncertainty": {
    "I_1,j": "One if wave j exceeds the wait threshold with one bay, otherwise zero.",
    "I_2,j": "One if wave j exceeds the wait threshold with two bays, otherwise zero.",
    "D_j": "Difference between the two exceedance indicators for wave j.",
    "\\bar D": "Mean difference in exceedance indicators over the paired waves.",
    "n": "Number of independent pairs of simulation waves.",
    "j": "Index of a simulation wave pair.",
    "s_D": "Sample standard deviation of the paired differences.",
    "SE": "Estimated standard error of the mean difference."
  }
};
