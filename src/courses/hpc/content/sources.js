const book = 'https://theartofhpc.com/istc/';
const parallel = 'https://theartofhpc.com/pcse/';
const mpiReport = 'https://www.mpi-forum.org/docs/mpi-5.0/mpi50-report.pdf';

export const sources = {
  architecture: ['HPC-02 · Victor Eijkhout, The Science of Computing, ch. 1, Single-processor Computing', book + 'sequential.html'],
  parallel: ['HPC-02 · Victor Eijkhout, The Science of Computing, ch. 2, Parallel Computing', book + 'parallel.html'],
  arithmetic: ['HPC-02 · Victor Eijkhout, The Science of Computing, ch. 3, Computer Arithmetic', book + 'arithmetic.html'],
  pde: ['HPC-02 · Victor Eijkhout, The Science of Computing, ch. 4, Numerical Treatment of Differential Equations', book + 'odepde.html'],
  linear: ['HPC-02 · Victor Eijkhout, The Science of Computing, ch. 5, Numerical Linear Algebra', book + 'linear.html'],
  topologies: ['HPC-02 · Victor Eijkhout, Parallel Programming for Science and Engineering, ch. 11, Topologies', parallel + 'mpi-topo.html'],
  roofline: ['HPC-03 · Williams, Waterman and Patterson, Roofline, UC Berkeley technical report EECS-2008-134, §§2–3', 'https://www2.eecs.berkeley.edu/Pubs/TechRpts/2008/EECS-2008-134.html'],
  openmp: ['HPC-04 · OpenMP ARB, Specifications and Release Index, OpenMP 5.2, 6.0 and 6.1', 'https://www.openmp.org/specifications/'],
  openmp52: ['HPC-04 · OpenMP ARB, API 5.2, chs. 5, 10–13 and 18–19', 'https://www.openmp.org/spec-html/5.2/openmp.html'],
  mpi: ['HPC-05 · MPI Forum, MPI 5.0 Standard, Point-to-Point, Collective Communication and Process Topologies', mpiReport],
  mpiIo: ['HPC-05 · MPI Forum, MPI 5.0 Standard, I/O chapter, File Views and Data Access', mpiReport],
  mpiAbi: ['HPC-05 · MPI Forum, MPI 5.0 Standard, §21.1, ABI Introduction (HTML rendering)', 'https://www.mpi-forum.org/docs/mpi-5.0/mpi50-report/node521.htm'],
  mpiVersions: ['HPC-05 · MPI Forum, Standards Release Index, MPI 4.1 and 5.0', 'https://www.mpi-forum.org/docs/'],
  numpy: ['HPC-06 · NumPy Reference, ndarray.strides', 'https://numpy.org/doc/stable/reference/generated/numpy.ndarray.strides.html'],
  views: ['HPC-06 · NumPy User Guide, Copies and Views', 'https://numpy.org/doc/stable/user/basics.copies.html'],
  matmul: ['HPC-06 · NumPy Reference, numpy.matmul, Notes', 'https://numpy.org/doc/stable/reference/generated/numpy.matmul.html'],
  solve: ['HPC-06 · NumPy Reference, numpy.linalg.solve, Notes', 'https://numpy.org/doc/stable/reference/generated/numpy.linalg.solve.html'],
  blas: ['Netlib, LAPACK Users’ Guide, LAPACK and the BLAS', 'https://www.netlib.org/lapack/lug/node11.html'],
  hdf5: ['HPC-06 · h5py User Guide, Parallel HDF5, Collective versus Independent Operations', 'https://docs.h5py.org/en/stable/mpi.html'],
  zarr: ['HPC-06 · Zarr-Python User Guide, Optimizing Performance, Chunk Shape and Concurrent I/O', 'https://zarr.readthedocs.io/en/stable/user-guide/performance/'],
  netcdf: ['Unidata netCDF-C documentation, Parallel I/O with netCDF-4', 'https://docs.unidata.ucar.edu/netcdf-c/current/parallel_io.html'],
  profiling: ['Python 3.14 Library Reference, The Python Profilers, Instant User’s Manual', 'https://docs.python.org/3.14/library/profile.html'],
  nvidia: ['NVIDIA, CUDA C++ Best Practices Guide, Memory Optimisation and Execution Configuration', 'https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/'],
  sycl: ['Khronos SYCL Working Group, SYCL 2020 rev. 13, §4.6.5, Queue class', 'https://registry.khronos.org/SYCL/specs/sycl-2020/html/sycl-2020.html#sec:queue-class'],
  slurm: ['SchedMD Slurm command reference, sbatch and srun CPU binding options', 'https://slurm.schedmd.com/sbatch.html'],
  srun: ['SchedMD, srun command reference, --cpu-bind', 'https://slurm.schedmd.com/srun.html'],
  perf: ['Linux kernel documentation, Discovering Linux Kernel Subsystems Used by a Workload, perf stat', 'https://kernel.org/doc/html/latest/admin-guide/workload-tracing.html'],
};
