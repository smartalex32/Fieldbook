export default {
  "hpc-scientific-workflows-models": {
    "u_i": "Temperature at spatial cell i and the indicated time level, in kelvins.",
    "i": "Grid cell index.",
    "n": "Time level index.",
    "u_i−1": "Temperature at the left neighbouring cell at the indicated time level, in kelvins.",
    "u_i+1": "Temperature at the right neighbouring cell at the indicated time level, in kelvins.",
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
    "i": "Row index, counted from zero.",
    "j": "Column index, counted from zero.",
    "s_y": "Distance in memory from one row to the next, in bytes.",
    "s_x": "Distance in memory from one column to the next, in bytes.",
    "O": "Big-O notation for an asymptotic bound on operations or storage."
  },
  "hpc-floating-point-reproducibility": {
    "a": "The first number to be multiplied.",
    "b": "The second number to be multiplied.",
    "c": "The number added to the product."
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
    "p_x": "Number of columns of blocks, with one rank for each block.",
    "p_y": "Number of rows of blocks, with one rank for each block.",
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
    "E_strong": "Efficiency when the total work stays the same.",
    "E_weak": "Efficiency when each worker keeps the same amount of work."
  },
  "hpc-roofline-bottlenecks": {
    "I": "Arithmetic intensity, measured floating-point operations divided by bytes moved.",
    "F": "Floating-point operations performed.",
    "Q": "Bytes moved through the measured memory interface.",
    "P": "Achieved performance, in FLOP/s.",
    "T": "Elapsed measurement time, in seconds.",
    "P_peak": "Compute throughput limit, in FLOP/s.",
    "B_peak": "Memory bandwidth limit, in bytes/s.",
    "I_ridge": "Ridge-point intensity where the bandwidth and compute limits meet, in FLOP/byte.",
    "y": "Input and output vector updated by the scaled vector addition.",
    "a": "Scalar multiplying the input vector.",
    "x": "Input vector read and scaled in the vector addition."
  },
  "hpc-verification-reproducibility-tradeoffs": {
    "e_h": "RMS error with cell spacing h, in kelvins.",
    "e_2h": "RMS error with twice the cell spacing, in kelvins.",
    "e_h/2": "RMS error with half the cell spacing, in kelvins.",
    "h": "Spatial grid spacing.",
    "q": "Observed convergence order under refinement.",
    "Δt": "Time step duration.",
    "D": "Thermal diffusivity in the manufactured solution."
  }
};
