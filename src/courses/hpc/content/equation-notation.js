export default {
  "hpc-scientific-workflows-models": {
    "u_i": "Temperature at spatial cell i and the indicated time level, in kelvins.",
    "i": "Grid cell index.",
    "n": "Time level index.",
    "u_i−1": "Temperature at the left or right neighboring cell at the indicated time level, in kelvins.",
    "u_i+1": "Temperature at the left or right neighboring cell at the indicated time level, in kelvins.",
    "u": "Continuous temperature field, in kelvins.",
    "t": "Physical time, in seconds.",
    "x": "Position along the modelled interval, in metres.",
    "r": "Dimensionless diffusion step ratio.",
    "D": "Thermal diffusivity, in m²/s.",
    "Δt": "Duration of one simulation time step, in seconds.",
    "h": "Grid spacing, in metres."
  },
  "hpc-complexity-dense-structures": {
    "N": "Number of rows and columns in a square matrix.",
    "i": "Zero-based row or column index.",
    "j": "Zero-based row or column index.",
    "s_y": "Row step or column step in memory, in bytes.",
    "s_x": "Row step or column step in memory, in bytes.",
    "O": "Big-O notation for an asymptotic bound on operations or storage."
  },
  "hpc-floating-point-reproducibility": {
    "a": "The first number in the sum.",
    "b": "The second number in the sum.",
    "c": "The third number in the sum."
  },
  "hpc-sparse-matrix-formats": {
    "y": "Output vector obtained by multiplying the matrix by the input vector.",
    "x": "Input vector.",
    "i": "Matrix row index.",
    "r_i": "Offset in the CSR value and column arrays where row i begins.",
    "r_i+1": "Offset immediately after row i.",
    "N": "Number of rows.",
    "z": "Total number of occupied matrix entries.",
    "m": "Allocated slots per row in the padded representation."
  },
  "hpc-blas-lapack-concepts": {
    "N": "Number of rows and columns of each square matrix in the multiply estimate."
  },
  "hpc-domain-decomposition-load": {
    "N": "Number of cells per global grid side.",
    "p_x": "Number of rank subdomains across the indicated direction.",
    "p_y": "Number of rank subdomains across the indicated direction.",
    "p": "Total MPI rank count.",
    "w": "Halo width in cells.",
    "H": "Total transferred halo values per step, counting both directions across interfaces."
  },
  "hpc-strong-weak-scaling": {
    "S": "Speedup relative to the stated baseline.",
    "T_1": "Elapsed time for the one-worker baseline, in seconds.",
    "T_p": "Elapsed time with p workers, in seconds.",
    "p": "Number of workers used for the measured run.",
    "p_0": "Smallest usable baseline worker count when one worker cannot run the problem.",
    "E_strong": "Efficiency for fixed total work or fixed work per worker, respectively.",
    "E_weak": "Efficiency for fixed total work or fixed work per worker, respectively."
  },
  "hpc-roofline-bottlenecks": {
    "I": "Arithmetic intensity, measured floating-point operations divided by bytes moved.",
    "F": "Floating-point operations performed.",
    "Q": "Bytes moved through the measured memory interface.",
    "P": "Achieved performance, in FLOP/s.",
    "T": "Elapsed measurement time, in seconds.",
    "P_peak": "Compute throughput limit, in FLOP/s.",
    "B_peak": "Memory bandwidth limit, in bytes/s.",
    "I^*": "Ridge-point intensity where the bandwidth and compute limits meet, in FLOP/byte.",
    "y": "Input and output vector updated by the scaled vector addition.",
    "a": "Scalar multiplying the input vector.",
    "x": "Input vector read and scaled in the vector addition."
  },
  "hpc-verification-reproducibility-tradeoffs": {
    "e_h": "Model error measured at spacing h or half that spacing.",
    "e_h/2": "Model error measured at spacing h or half that spacing.",
    "h": "Spatial grid spacing.",
    "q": "Observed convergence order under refinement.",
    "Δt": "Time step duration.",
    "D": "Thermal diffusivity in the manufactured solution."
  }
};
