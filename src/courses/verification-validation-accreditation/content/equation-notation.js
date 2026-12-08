export default {
  "numerical-verification": {
    "T_j": "Numerical temperature excess at step index j, in kelvins.",
    "T_j+1": "Numerical temperature excess at the next time step, in kelvins.",
    "T_0": "Initial temperature excess in kelvins.",
    "T": "Temperature excess, in kelvins.",
    "k": "Cooling rate coefficient in inverse seconds.",
    "h": "Time step in seconds.",
    "j": "Simulation time-step index.",
    "t_f": "Final time in seconds.",
    "e_h": "Absolute endpoint error at step size h, in kelvins.",
    "e_h/2": "Absolute endpoint error at half the original step size, in kelvins.",
    "p": "Observed order of convergence when the time step is halved."
  },
  "statistical-validation": {
    "y_i": "Simulated endpoint for run i, in kelvins.",
    "z_i": "Observed endpoint for run i, in kelvins.",
    "d_i": "Simulated minus observed endpoint for run i, in kelvins.",
    "i": "Index of a paired run.",
    "n": "Number of paired runs.",
    "\\bar d": "Mean of the paired differences, in kelvins.",
    "s_d": "Sample standard deviation of the paired differences, in kelvins.",
    "L": "Lower confidence limit for the mean paired difference, in kelvins.",
    "U": "Upper confidence limit for the mean paired difference, in kelvins.",
    "t_0.975,n-1": "Student t critical multiplier at cumulative probability 0.975 and n − 1 degrees of freedom.",
    "δ": "Predeclared agreement margin in kelvins.",
    "t": "Student t critical multiplier used to construct the confidence interval."
  }
};
