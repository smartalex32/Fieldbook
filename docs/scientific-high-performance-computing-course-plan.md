# Scientific & High-Performance Computing course plan

## Audience and scope

Course ID `hpc`. The course enters at Applied and progresses from numerical implementation to specialist measurement and distributed execution. The audience follows the authoring brief default of STEM practitioners, including software engineers moving into scientific computing. The preflight supplies the initial scope, source inventory and synthetic Cascade Basin case. The lesson text, code, figures, worked data and assessment items are original. SI units, decimal rate prefixes, explicit binary capacity prefixes and international English are used. No separate planning checkpoint was requested.

The course covers reproducible floating-point execution, layouts, libraries, parallel kernels, evidence and scientific output. Numerical Methods owns method selection and derivations. Concurrency owns thread semantics, broad coordination patterns and memory models. Modelling & Simulation owns intended use and empirical credibility. Distributed Simulation owns coordination between independently time-managed models. The MPI exercises distribute the **same** numerical state and time step. The kernel clock times execution and the grid clock represents simulated physical time.

## Preparation

These exact destinations exist in the published catalog. The registry provides the primary preparation links. This table also includes optional deeper refreshers. The course includes targeted refreshers before applying the distinctions below.

| Course | Published lesson destinations | Transfer and boundary |
| --- | --- | --- |
| Applied Engineering Mathematics | `applied-engineering-mathematics/matrix-models`, `applied-engineering-mathematics/rates-and-derivatives`, `applied-engineering-mathematics/units-and-scaling` | Read $Ax$ and a rate law and convert units. HPC adds dense and sparse traversal, byte counts and executable stencil layouts. |
| Numerical Methods | `numerical-methods/binary-floating-point`, `numerical-methods/partial-differential-equations`, `numerical-methods/verify-a-numerical-result` | Floating-point spacing, grid operators and refinement. HPC adds reduction-tree effects, halos and parallel reference checks. `numerical-methods/direct-linear-solvers` is useful before the library lesson. |
| Modelling & Simulation | `modeling-simulation/intended-use`, `modeling-simulation/step-size` | Distinguish physical model choice, discrete approximation and common comparison time. HPC times execution and checks numerical equivalence. |
| Distributed Simulation | `distributed-simulation/simulation-clocks` | Distinguish represented time and elapsed time. Recommended background before cross-node comparisons. The MPI example needs no federation, time grants or co-simulation contract. |
| Concurrency & Parallel Programming | `concurrency-parallel-programming/conc-parallel-decomposition-patterns`, `concurrency-parallel-programming/conc-simd-vectorization`, `concurrency-parallel-programming/conc-races-deadlocks-liveness` | Data ownership, lanes and races. HPC applies these to measured numerical loops, OpenMP teams and MPI subdomains. |
| Verification, Validation & Accreditation | `verification-validation-accreditation/numerical-verification` | Optional evidence-design refresher before the capstone, especially when distinguishing numerical error from empirical fit. |

Python arrays, basic C++ loops, command-line compilation and basic shell use are entry skills. All labs run in Fieldbook. Reproducing the implementation tasks requires Python/NumPy, a C++20 compiler, OpenMP, an MPI stack and optionally Zarr-Python or HDF5. Hardware-specific experiments require a suitable accelerator or cluster allocation.

## Sequence and workload

The 16 preflight lessons retain their planned IDs. Each includes three substantial concepts, one worked example, two revealable practice questions and two scored items. The course has 48 still drawings, two to four in each lesson, placed beside the concept they explain, and one lab in every lesson. Seven cumulative unit assessments include an applied task and closed questions. The capstone includes five scored diagnostic items and five project review criteria. The overview estimates 1,265 minutes (21 h 5 min) from 705 minutes for lessons and worked examples, 140 minutes for unit exercises and 420 minutes for the project. Toolchain provisioning and cluster queues vary separately.

| Unit | Lessons in order | Produced evidence |
| --- | --- | --- |
| Scientific workflow and precision | `hpc-scientific-workflows-models` (35 m), `hpc-floating-point-reproducibility` (40 m) | Numerical contract, timer scope, reduction error and precision record |
| Dense and sparse data | `hpc-complexity-dense-structures` (35 m), `hpc-sparse-matrix-formats` (45 m) | Byte-stride calculation, sparse offsets and independent row products |
| Locality, libraries and architecture | `hpc-vectorization-cache-locality` (45 m), `hpc-blas-lapack-concepts` (40 m), `hpc-cpu-gpu-simd-architectures` (35 m) | Cache trace, C++ transpose timing, BLAS/LAPACK output and an architecture hypothesis |
| Shared and distributed execution | `hpc-openmp-shared-memory` (45 m), `hpc-mpi-distributed-memory` (45 m) | Race-free reduction, rank-boundary verification and runtime provenance |
| Decomposition and offload | `hpc-domain-decomposition-load` (45 m), `hpc-gpu-acceleration-offload` (45 m) | Face budget, placement or transfer experiment and device-execution check |
| Scaling and bottleneck evidence | `hpc-strong-weak-scaling` (40 m), `hpc-roofline-bottlenecks` (45 m) | Matched timing scopes, efficiency and a labelled Roofline point |
| Archives, clusters and verification | `hpc-parallel-io-formats` (40 m), `hpc-clusters-slurm-profiling` (35 m), `hpc-verification-reproducibility-tradeoffs` (45 m) | Chunked read-back, allocation, phase evidence and a grid-refinement recommendation |

## Coverage map

Two independent textbook tables of contents anchor the core. The chapter map lists each substantive chapter and the relevant appendix in Hager and Wellein, and every chapter of Eijkhout volume 1. Eijkhout volume 2 and the official standards supply specialist API detail. Documentation supplements the textbooks on devices, Roofline and archive formats.

| Reference topic | HPC lesson destinations or scope decision |
| --- | --- |
| Hager & Wellein, modern processors | `hpc-cpu-gpu-simd-architectures`, `hpc-vectorization-cache-locality` |
| Basic serial optimisation | `hpc-scientific-workflows-models`, `hpc-vectorization-cache-locality`, `hpc-clusters-slurm-profiling` |
| Data access, bandwidth, Jacobi, transpose, sparse matrix–vector product | `hpc-complexity-dense-structures`, `hpc-sparse-matrix-formats`, `hpc-vectorization-cache-locality` and `hpc-roofline-bottlenecks`. The stencil and transpose teach the data movements. Dedicated iterative solver algorithms stay with Numerical Methods. |
| Parallel computer architectures and networks | `hpc-cpu-gpu-simd-architectures` and `hpc-clusters-slurm-profiling` |
| Basics of parallelisation and scaling | `hpc-strong-weak-scaling` and `hpc-domain-decomposition-load` |
| Shared-memory OpenMP and loop parallelism | `hpc-openmp-shared-memory`. Wavefront-dependent scheduling is deferred in favour of independent updates and explicit exchanges. |
| Efficient OpenMP and sparse kernels | `hpc-openmp-shared-memory`, `hpc-sparse-matrix-formats` and `hpc-strong-weak-scaling` |
| Locality on cache-coherent non-uniform memory machines | `hpc-openmp-shared-memory`, `hpc-clusters-slurm-profiling` |
| Distributed-memory MPI | `hpc-mpi-distributed-memory`, `hpc-domain-decomposition-load` |
| Efficient MPI and instrumentation | `hpc-domain-decomposition-load`, `hpc-strong-weak-scaling` and `hpc-clusters-slurm-profiling` |
| Hybrid MPI and OpenMP | `hpc-mpi-distributed-memory` and `hpc-clusters-slurm-profiling` |
| Topology and affinity appendix | `hpc-openmp-shared-memory` and `hpc-clusters-slurm-profiling` |
| Solutions appendix | Original worked practice and scored feedback are attached to the corresponding Fieldbook lessons. |
| Eijkhout vol. 1 ch. 1, single-processor computing | `hpc-complexity-dense-structures` and `hpc-vectorization-cache-locality` |
| Vol. 1 ch. 2, parallel computing | `hpc-cpu-gpu-simd-architectures`, `hpc-domain-decomposition-load` and `hpc-strong-weak-scaling` |
| Vol. 1 ch. 3, computer arithmetic | `hpc-floating-point-reproducibility`. Integer representation is assumed and linked course preparation covers floating-point foundations. |
| Vol. 1 ch. 4, differential equations | `hpc-scientific-workflows-models` and `hpc-verification-reproducibility-tradeoffs`. General integration and stability analysis stay with Numerical Methods. |
| Vol. 1 ch. 5, numerical linear algebra | `hpc-sparse-matrix-formats` and `hpc-blas-lapack-concepts`. Spectral and iterative solver theory stays with Mathematics and Numerical Methods. |
| Eijkhout vol. 2 MPI messages, modes, data, collectives and communicators (chs. 1, 3–7, 16) | `hpc-mpi-distributed-memory` plus `hpc-domain-decomposition-load` for packing. Derived datatypes beyond the contiguous example are deferred. |
| Vol. 2 file I/O, topologies, hybrid programming and measurement (chs. 10–11, 13–14, 44–46) | `hpc-domain-decomposition-load`, `hpc-parallel-io-formats` and `hpc-clusters-slurm-profiling` |
| Vol. 2 OpenMP loops, reductions, worksharing, attributes, synchronisation, affinity and SIMD (chs. 17–23, 25–26, 29–30) | `hpc-openmp-shared-memory` and `hpc-vectorization-cache-locality` |
| Vol. 2 OpenMP offload and SYCL (chs. 27, 42) | `hpc-gpu-acceleration-offload` and `hpc-cpu-gpu-simd-architectures` |
| Vol. 2 functional parallelism, dynamic processes, one-sided communication, shared windows and other MPI topics (chs. 2, 8–9, 12, 15) | Deferred. The fixed process grid and face protocol establish reusable fundamentals. |
| Vol. 2 OpenMP task graphs and remaining constructs (chs. 24, 28) | Deferred. Concurrency covers work scheduling and the numerical exercises use worksharing. |
| Vol. 2 PETSc, finite elements, coarrays, Kokkos and Python multiprocessing (chs. 31–41, 43) | Deferred. Low-level kernel evidence transfers to these toolkits, and Concurrency covers language-level pools. |
| Operational intensity, roof, ridge and observed point | `hpc-roofline-bottlenecks` |
| HDF5, NetCDF, Zarr and reader/writer evidence | `hpc-parallel-io-formats` |
| Assembly-level warp tuning and exascale fabric design | Deferred specialist topics from the preflight. Represent coalescing, occupancy and placement at the programme level. |

## Lab verification and preflight decisions

| Preflight lab and manifest key | Independent fixtures and reading limits |
| --- | --- |
| LAB-HPC-01 · `sparse-formats` | Editable 6 × 6 matrix, which starts as the five-point stencil of a 3 × 2 grid with 20 nonzero entries, with COO, CSR and CSC and term-by-term CSR output. For independent 3 × 3 input with entries (0,0)=2, (0,2)=3 and (2,1)=4, CSR offsets are [0,2,2,3], columns [0,2,1], output on [1,2,3] is [11,0,8], and matrix payload is 52 B versus 72 B dense. Tests also check CSC, an empty rectangular matrix and stencil topology. |
| LAB-HPC-02 · `cache-stride` | Aligned 8 × 8, four lines of four values, fully associative least recently used. Row, column and tile sweeps yield 48, 0 and 48 hits. Distinct lines alias under the direct-mapped alternative, which still misses every column access with eight slots. Timeline supports play, pause and discrete stepping. |
| LAB-HPC-03 · `domain-halos` | At 16 ranks fixed slab and block sums are $30Nw$ and $12Nw$ elements per exchange, a 2.5× payload difference. Periodic split axes add one interface each, giving $32Nw$ and $16Nw$, exactly 2×. Count both directions, omit corners and do not count local wrap as network traffic. Messages can increase even when bytes decrease. |
| LAB-HPC-04 · `roofline` | For 1,000 GFLOP/s and 100 GB/s, the ridge is 10 FLOP/B. The 0.16 and 50 FLOP/B fixtures have ceilings of 16 and 1,000 GFLOP/s. The elapsed-time input generates an independent synthetic observation. The ordinate and abscissa use base-10 logarithms. Zero work, time or traffic is rejected by the model and unavailable in the controls. |
| `heat-steps` | 21 cells, ends held at 280 K, 24 steps. Up to a step ratio of 0.5 every value stays between 280 and 288 K. At 0.6 the first colder value appears at step 4, at 0.525 at step 12. Default 0.125. |
| `sum-rounding` | Real binary32 sums of 2¹⁰ to 2²⁰ copies of 0.1. The running total of 131,072 copies is out by −13.58. Pairwise and Kahan sums are exact there. Error is measured from the count times the stored value of 0.1. |
| `array-addresses` | Byte offsets of a 3 × 4 binary64 array for both storage orders and both loop orders. |
| `blocked-multiply` | Line-by-line trace of a 32 × 32 product through a least recently used cache of 16, 32 or 64 lines, opening at 64. Best tile sides are 4, 8 and 8. |
| `lane-branches` | Eight lanes and two paths issued in turn. Ways to shorten a branch are left out and the lab says so. |
| `row-schedule` | 16 rows with 110 stored values. Four threads finish after 68 units with a static split and 34 with one-row dynamic chunks at a hand-over cost of 1. |
| `edge-exchange` | 32 periodic cells on four ranks. With exchanges the field equals the single-computer field. Without them the first error is at step 3. |
| `offload-budget` | Example speeds: 12 GB/s link, CPU 20 GB/s and GPU 400 GB/s of array data, 0.02 ms per launch. A 24 MB field for 10 passes needs 40 ms of copying, or 4 ms if it stays resident. |
| `scaling-test` | Example cost model with 64 s of work, edge messages and a global sum with one round per doubling. |
| `chunk-shape` | 64 frames of 64 × 64 binary32 values. Decoded bytes over wanted bytes, without a cache or compression. |
| `job-placement` | Eight-core nodes. Threads are spread evenly over the cores of their rank. |
| `refine-and-check` | One-dimensional periodic wave solved live on 8 to 64 cells with the midpoint method. Correct program order 2, one-sided slope order 1, stale neighbour no convergence. |

**VER-B6-07.** The DRAM Roofline uses actual or explicitly estimated bytes crossing that interface, including relevant writes. The fixture and axis tests verify decimal unit cancellation, decade spacing, both slopes, the ridge and points that exceed inconsistent input ceilings. The optional L2 model is deferred because it needs a separately measured cache-boundary intensity. The dense preset uses exactly 50 FLOP/B for reproducibility.

**VER-B6-08.** The OpenMP Architecture Review Board released 6.0 in November 2024 and published 6.1 in November 2026. Shared-memory and target examples use constructs present in 5.2 and 6.x, and implementation support is a separate question. The MPI Forum approved 4.1 on 2 November 2023 and 5.0 on 5 June 2025. MPI 5.0 ABI version 1.0 coexists with vendor ABIs. Standard ABI use requires compatible platforms and the associated `mpi.h` and `mpi_abi` library of supporting implementations. Core examples use the shared C source API, and the local verification rebuilds and runs with one stack. [OpenMP release index](https://www.openmp.org/specifications/), [MPI release index](https://www.mpi-forum.org/docs/), [MPI ABI implementation requirements](https://www.mpi-forum.org/docs/mpi-5.0/mpi50-report/node522.htm), [MPI ABI headers and library](https://www.mpi-forum.org/docs/mpi-5.0/mpi50-report/node523.htm).

The sequence splits the preflight’s last unit into measurement and production so each gets a cumulative exercise. The capstone uses an exact travelling-wave solution of the homogeneous advection–diffusion equation. The lesson also introduces the manufactured-forcing approach as a separate verification technique. CUDA and SYCL concepts accompany a representative OpenMP target example. The live archive demonstration uses Zarr-Python and documents parallel HDF5, NetCDF and MPI-IO contracts in prose. Labs use the shared lab kit. Drawings live in `figures/` and their captions in `content/diagrams.js`. Course styles cover only the matrix editor and the index lists.

## Notation

| Quantity | Meaning |
| --- | --- |
| $u_i^n$, $D$, $\Delta t$, $h$ | State at spatial index $i$ and time level $n$ in K, diffusivity in m²/s, step in s, spacing in m |
| $r$ | Dimensionless diffusion number for the introductory stencil |
| $s_y,s_x$ and $r_i$ | Row and column byte strides, and CSR offset in entries at row $i$ |
| $N,z,m$ | Side length in entries or cells, nonzero count and ELL slot count per row |
| $p,p_x,p_y,w,H$ | Worker count, two process grid extents, halo width in cells and sent value count |
| $S,T_p,E$ | Dimensionless strong speedup, elapsed seconds on $p$ workers and dimensionless efficiency |
| $F,Q,I,P,B_{\mathrm{peak}},P_{\mathrm{peak}},I^*$ | FLOPs, bytes at a specified boundary, FLOP/B, observed FLOP/s, sustained B/s, compute ceiling in FLOP/s and ridge in FLOP/B |
| $e_h,q$ | Error in K at spacing $h$ and dimensionless observed order |

## Source inventory

Consulted 2026-12-03 unless described as a bibliographic record only. The archived preflight supplied the source keys. Lesson citations identify the source chapter, section or API.

| Key | Edition or scope | Verification |
| --- | --- | --- |
| HPC-01 | Georg Hager and Gerhard Wellein, *Introduction to High Performance Computing for Scientists and Engineers*, CRC Press, first edition, 2010. | Publisher table of contents and authors’ front-matter index inspected. Full textbook is paywalled. [Author’s companion page](https://blogs.fau.de/hager/hpc-book), [Publisher contents](https://www.routledge.com/Introduction-to-High-Performance-Computing-for-Scientists-and-Engineers/Hager-Wellein/p/book/9780429190612) |
| HPC-02 | Victor Eijkhout, *The Art of HPC*, volumes 1 and 2, TACC, online editions. | Inspected public contents and used chapters on architecture, arithmetic, equations, sparse formats and MPI process topologies. [Volume 1](https://theartofhpc.com/istc/index.html), [Volume 2](https://theartofhpc.com/pcse/index.html) |
| HPC-03 | Samuel Williams, Andrew Waterman and David Patterson, *Roofline*, UC Berkeley technical report EECS-2008-134 (2008) and CACM 52(4), 2009. | Authors’ report, ``2–3, supports traffic convention and model. [Technical report](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2008/EECS-2008-134.html), [Publication DOI](https://doi.org/10.1145/1498765.1498785) |
| HPC-04 | OpenMP Architecture Review Board, OpenMP API 5.2, 6.0 and 6.1. | Release index, 5.2 semantics for data environment, loops, target and runtime and 6.0 implementation notes. [Specifications](https://www.openmp.org/specifications/), [API 5.2](https://www.openmp.org/spec-html/5.2/openmp.html), [6.0 implementation notes](https://www.openmp.org/articles/openmp-6/) |
| HPC-05 | MPI Forum, *MPI: A Message-Passing Interface Standard*, editions 4.1 and 5.0. | Point-to-point, collective operations, I/O, topologies and ABI chapter. [Publication index](https://www.mpi-forum.org/docs/), [MPI 5.0 PDF](https://www.mpi-forum.org/docs/mpi-5.0/mpi50-report.pdf) |
| HPC-06 | NumPy developer reference, h5py *Parallel HDF5* and Zarr-Python *Optimizing performance*. | Strides, copies, solve and multiply, collective metadata, chunk shapes and writer coordination. [NumPy views](https://numpy.org/doc/stable/user/basics.copies.html), [Strides](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.strides.html), [Matmul](https://numpy.org/doc/stable/reference/generated/numpy.matmul.html), [Solve](https://numpy.org/doc/stable/reference/generated/numpy.linalg.solve.html), [Parallel HDF5](https://docs.h5py.org/en/stable/mpi.html), [Zarr performance](https://zarr.readthedocs.io/en/stable/user-guide/performance/) |
| Supporting manuals | Python 3.14 Library Reference, LAPACK Users’ Guide, NVIDIA CUDA C++ Best Practices Guide, Khronos SYCL 2020 rev. 13, Unidata netCDF-C, Linux kernel documentation and SchedMD Slurm. | [Python profilers](https://docs.python.org/3.14/library/profile.html), [LAPACK and the BLAS](https://www.netlib.org/lapack/lug/node11.html), [CUDA Best Practices](https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/), [SYCL 2020](https://registry.khronos.org/SYCL/specs/sycl-2020/html/sycl-2020.html), [netCDF parallel I/O](https://docs.unidata.ucar.edu/netcdf-c/current/parallel_io.html), [Linux workload tracing](https://kernel.org/doc/html/latest/admin-guide/workload-tracing.html), [Slurm sbatch](https://slurm.schedmd.com/sbatch.html), [Slurm srun](https://slurm.schedmd.com/srun.html) |

## Example verification

The fenced examples are imported from `src/courses/hpc/content/examples.js`. To reproduce, save the displayed blocks as Python files, C++ translation units or a Bash script. Run the Python scripts with NumPy and the archive with Zarr-Python 3. Build the C++20 snippets with optimiser flags and assertions enabled, and use `-fopenmp` with a compatible compiler. Build MPI using that runtime’s compiler wrapper. Run the MPI example on one, two and four ranks. These sizes exercise self-messages, two face directions to an identical peer and distinct adjacent peers.

| Example | Observed evidence on Apple M5 Pro, macOS 27.2.1 |
| --- | --- |
| Reference and sliced Python step | Python 3.15.2, NumPy 2.5.5 with Accelerate. Full-array comparison and fixed endpoints passed. A local five-run median was 32.7 ms for the Python loop and 0.233 ms for the array expression, including allocation and excluding fixture setup. A separate run under cProfile identified the reference loop among the hottest functions. The benchmark reports samples specific to this machine. |
| Floating-point reductions and strides | Binary32 returned 0 and 1 across orders. Binary64 returned 1 in both. Compensation and independent sum agreed on 10 for the adverse stream. Byte strides and memory-sharing assertions passed. |
| C++20 transpose | GCC 16.2 with `-O3 -Wall -Wextra -Werror`. Both wide and 32 × 32 traversal passed every element check on a 1027 × 1023 input. One session’s medians were 0.379 and 0.338 ms. No counter attribution or general speed claim follows from this local run. |
| BLAS and LAPACK | Checked both products and both solve columns against exact small values. NumPy reported Accelerate for BLAS and LAPACK. |
| OpenMP and MPI | GCC 16.2, `_OPENMP=202111`, checked the exact 18,350,080 reduction with one and four requested threads. MPICH 5.0.2 and two requested OpenMP threads gave zero sum of absolute errors on 1, 2 and 4 local ranks. |
| Accelerator and batch | GCC compiled the OpenMP target constructs and checked all 1,024 values with zero target devices. Bash syntax check passed and launcher options were checked against SchedMD. GPU device timing, actual Slurm scheduling, affinity on a cluster and network overlap remain open. |
| Zarr and periodic wave | Zarr-Python 3.4.2 reopened the metadata and returned [282, 283] K for a known point history. The independent exact field gave RMS errors 0.01191573, 0.00301497 and 0.00075598 K and orders 1.98265 and 1.99572. Parallel archive backends and multi-node performance remain outside this evidence. |

## Review record

- 2026-12-03 external-to-author research cross-check from the Batch 6 source reviewer ([integrated record](batch-06/source-verification.md), commit `1311471`). Used the legal positive Roofline input domain, checked fixture values, corrected the halo factor for each boundary convention and verified both standard release and implementation boundaries.
- 2026-12-03 author technical and instructional pass. Compared example outputs against independently calculated fixtures, tested model extremes and checked that lesson prerequisites precede every dependency. The progression moves from the serial kernel and exact result through locality, execution, measurement and the archived output. Unit tasks require evidence distinct from scored diagnostics.
- With a temporary catalog entry, the production build, 276 Node tests and 198 Chromium tests passed. The course browser checks include a keyboard and scoring pass, light and dark at 320 and 1,280 px, and an interaction test for each lab. The integration branch owns the final registry entry.
- Separate Codex technical and instructional reviewers verified model and implementation evidence, including all 48 cache configurations, independent sparse products, face-by-face halo estimates, two Roofline slopes and the periodic Fourier error oracle. Integration resets transpose output before each timed trial and verifies it afterward, declares the OpenMP loop bound in the data-sharing clause, provides a two-stage periodic MPI checkpoint and scopes local timing, clarifies affinity and offload practice, labels the convergence axes, and improves sparse-grid keyboard traversal. Human SME approval, device execution, parallel filesystems, MPI binary interchange and native assistive technology checks remain open.
