import { lesson } from './lesson.js';
import { floatingPoint } from './foundations.js';
import { libraries } from './kernels.js';
import { decomposition, gpu, ranks } from './parallel.js';
import { code, archive, slurm, convergence } from './examples.js';

export const scaling = lesson({
  id: 'hpc-strong-weak-scaling',
  title: 'Strong and weak scaling experiments',
  summary: 'Design matched timing series and use rank-level evidence to explain flattening speedups.',
  minutes: 40,
  prerequisites: [decomposition.id],
  outcome: 'Calculate strong and weak efficiencies and test a plausible cause of scaling loss.',
  intuition: 'A run that grows from one rank to a whole allocation can finish sooner or do more science in the same time. Those are different experiments.',
  concepts: [
    ['Decide what growth means', String.raw`**Strong scaling** fixes the total work and increases the number of workers. With a one-worker baseline, speedup and efficiency are

$$
S(p)=T_1/T_p,\qquad E_{\mathrm{strong}}(p)=T_1/(pT_p).
$$

Here $p$ counts workers, $T_p$ is elapsed time in seconds on $p$ workers and $S$ and $E$ are dimensionless. Hold grid, timestep count, numerical quality and timed region fixed. If a one-worker case runs out of memory, name the baseline $p_0$ and divide speedup by $p/p_0$. Document changes in node count or placement at each step.`],
    ['Fix local work in weak scaling', String.raw`**Weak scaling** grows the global problem with the worker count so each worker does comparable work. Its efficiency, $E_{\mathrm{weak}}(p)=T_1/T_p$, uses times for these different global sizes. A two-dimensional test can grow both sides by a factor of two when quadrupling the rank count and holding work per cell and the number of steps fixed. Growing the physical domain preserves spacing. Refining a fixed domain can require more timesteps for stability, changing the work definition. Halos and global reductions can grow in critical-path cost even when local cell counts are identical.`],
    ['Measure enough phases to explain a curve', 'Synchronise before a timed region when a common start is needed. Take elapsed differences on each rank, then reduce their maximum outside the timed region. Avoid inserting a barrier inside every step unless the algorithm requires it. Collect at least a few repeats with controlled placement and output cadence. Keep compute, packing, wait and output times with median and spread. A flat strong-scaling curve can come from serial work, shrinking local work, communication, imbalance or memory bandwidth contention. Compare phase times, message counts and node transitions before naming the cause.'],
  ],
  figureAfter: 'Decide what growth means',
  examples: [['Interpret a synthetic scaling sweep', 'For a fixed 512 × 512 grid, use wall times 64, 18, 6 and 4 s on 1, 4, 16 and 64 ranks. At 16 ranks speedup is $64/6\\approx10.7$ and efficiency is 0.667. At 64 ranks efficiency is 0.25. If the timed wait phase grows from 0.8 to 2.3 s between those runs, test a different decomposition while holding the grid fixed. In a separate weak-scaling test, 4.0 s on one rank and 5.0 s on 64 ranks with equal local work give 0.80 efficiency.']],
  questions: [
    ['A case needs at least 8 ranks. It takes 20 s there and 7 s on 32 ranks. What is efficiency relative to that baseline?', 'The speedup is $20/7\\approx2.86$ on four times the workers. Relative efficiency is $2.86/4\\approx0.714$ or 71%. State the 8-rank baseline with the result.'],
    ['Why can weak scaling compare equally sized tiles and still see increasing reduction times?', 'A global reduction involves more ranks even when each rank contributes the same number of values. Its communication structure, latency and contention can grow with placement and rank count.'],
  ],
  takeaways: 'Name the baseline and the invariant work definition. Use phase evidence before attributing a scaling knee.',
  sourceKeys: ['parallel', 'mpi'],
  checks: [
    ['Which comparison measures strong scaling?', ['Hold local tile size fixed and add ranks', 'Hold global work fixed and add ranks', 'Increase grid and timestep count while holding ranks fixed'], 1, 'Strong scaling fixes global work. The first describes weak scaling, and the last changes workload with no added parallel resources.'],
    ['Which timing summarises completion of a matched parallel region?', ['Fastest rank’s elapsed time', 'Mean rank elapsed time only', 'Maximum rank elapsed time'], 2, 'With a common start the latest finisher controls completion. The fastest rank and mean can hide that limit.'],
  ],
});

export const roofline = lesson({
  id: 'hpc-roofline-bottlenecks',
  title: 'Roofline and measured bottlenecks',
  summary: 'Place a kernel on log–log axes using matched FLOPs, DRAM bytes and time.',
  minutes: 55,
  prerequisites: [libraries.id, scaling.id],
  outcome: 'Compute a roof and ridge, classify a kernel, and propose an experiment to explain the gap.',
  intuition: 'A sparse stencil can keep a memory channel busy while using only a small fraction of available multiply units.',
  concepts: [
    ['Count one kernel before using the plot', String.raw`Take the vector update $y \leftarrow a x + y$ on $10^7$ binary64 elements. Each element needs one multiplication and one addition, so 2 FLOP per element and $2\times10^7$ FLOP = 20 MFLOP in total. For memory traffic, read $x$ (8 B), read $y$ (8 B) and write $y$ (8 B), which is 24 B per element and $2.4\times10^8$ B = 240 MB. Take hardware with a compute ceiling of 1,000 GFLOP/s and a sustained bandwidth of 100 GB/s.

| Quantity | Calculation | Value and unit |
| --- | --- | --- |
| Operational intensity | 20 MFLOP ÷ 240 MB | 0.083 FLOP/B |
| Bandwidth ceiling | 0.083 FLOP/B × 100 GB/s | 8.3 GFLOP/s |
| Compute ceiling | given | 1,000 GFLOP/s |
| Governing ceiling | the smaller of the two | bandwidth, 8.3 GFLOP/s |
| Measured rate at 3.0 ms | 20 MFLOP ÷ 3.0 ms | 6.7 GFLOP/s |
| Fraction of the governing ceiling | 6.7 ÷ 8.3 | 80% |

The units carry through. FLOP/B times GB/s gives GFLOP/s, so the product compares directly with the compute ceiling. The kernel does 0.083 FLOP per byte while the ridge needs 10, so the memory ceiling governs it by a factor of 120. The same measurement is 240 MB ÷ 3.0 ms = 80 GB/s, 80% of the sustained bandwidth, which agrees. The plot generalises this calculation.`],
    ['Count operations at a named memory boundary', String.raw`**Operational intensity** $I=F/Q$ counts floating-point operations $F$ divided by bytes $Q$ transferred across the chosen memory boundary. For the DRAM Roofline, use dynamic random-access memory traffic, including reads and writes. An algorithmic payload is an estimate. Counters can expose write allocation and reloads, while cache reuse can reduce DRAM refetches. State how you count fused multiply-adds (typically two FLOPs) and which precision you count. Measured performance is $P=F/T$, where $T$ is the matched kernel time in seconds and $P$ is measured in FLOP/s.`],
    ['Read the ridge and the gap', String.raw`A **bandwidth ceiling** is the fastest a kernel can run given how quickly memory can supply its data. A **compute ceiling** is the limit imposed when the hardware’s instruction units are saturated. Their ideal upper envelope is the smaller limit:

$$
\begin{aligned}
P &\le \min(P_{\mathrm{peak}},\,IB_{\mathrm{peak}}),\\
I^* &= P_{\mathrm{peak}}/B_{\mathrm{peak}}.
\end{aligned}
$$

$P_{\mathrm{peak}}$ is the selected compute ceiling in FLOP/s, $B_{\mathrm{peak}}$ is the sustained bandwidth ceiling in B/s and $I^*$ is the ridge in FLOP/B. On log–log axes, the traffic ceiling has slope 1 and the compute ceiling is horizontal. Compare each observed point with its own ceiling. A point far below the roof may be latency-limited or have poor vectorisation, parallelism or placement.`],
    ['Use the plot to choose one intervention', 'On the bandwidth side, test a change that reduces transferred bytes, such as avoiding a temporary or replacing an explicit regular stencil matrix. On the compute side, inspect instruction mix, blocking and vectorisation. If a point appears above the roof, reconcile precision, memory boundary, units and measurement intervals. A last-level cache roof requires its own intensity measured at that cache interface, so moving between boundaries changes both inputs to the model.'],
  ],
  lab: 'roofline',
  labPrompt: 'Compare sparse-matrix and dense-product presets on the CPU, then switch to the GPU and move the measured point by changing elapsed time.',
  labModelNote: 'Hardware values are illustrative binary64 ceilings in decimal units. FLOPs, DRAM bytes and elapsed time are positive model inputs. The point is derived from the selected timing, and the ridge and roof are bounds.',
  examples: [['Separate a lower-than-ideal result from the limiting ceiling', 'With 1,000 GFLOP/s and 100 GB/s, the ridge is 10 FLOP/B. A sparse matrix–vector product with 80 MFLOPs and 500 MB transferred has 0.16 FLOP/B. Its ceiling is 16 GFLOP/s. At 10 ms, observed rate is 8 GFLOP/s, 50% of the bound. A dense case at 50 FLOP/B on the same hardware has a compute ceiling of 1,000 GFLOP/s. A device with a different ridge can classify either case differently.']],
  questions: [
    ['An optimisation halves bytes moved while leaving the FLOP count unchanged. What happens before it reaches the ridge?', 'Intensity doubles and the bandwidth ceiling doubles. Observed throughput can improve by a different amount because other bottlenecks may dominate. Once the ridge is crossed, the compute ceiling fixes the upper bound.'],
    ['On a log–log plot, what distance corresponds to moving from 0.1 to 1 FLOP/B?', 'It is one decade, the same horizontal distance as moving from 1 to 10 FLOP/B. For a bandwidth-limited point under a fixed bandwidth roof, the ceiling also rises one decade.'],
  ],
  takeaways: 'Attach an operation convention, a memory boundary, a time scope and a precision to each Roofline point.',
  sourceKeys: ['roofline', 'architecture'],
  checks: [
    ['What is the ridge for 1,000 GFLOP/s and 100 GB/s?', ['0.1 FLOP/B', '10 FLOP/B', '100,000 FLOP/B'], 1, 'Divide the compute ceiling by the bandwidth in matching decimal units. Their shared giga prefix cancels.'],
    ['Which byte count belongs in a DRAM Roofline?', ['Only allocated array payload', 'Only bytes sent by MPI', 'Memory reads and writes crossing the DRAM interface'], 2, 'The ceiling applies at the selected memory boundary. Capacity and network payload are useful metrics with different meanings.'],
  ],
  illustration: false,
});

export const io = lesson({
  id: 'hpc-parallel-io-formats',
  title: 'Parallel I/O and scientific array formats',
  summary: 'Choose chunks and writer ownership from query patterns, then reopen and verify the archive.',
  minutes: 40,
  prerequisites: [ranks.id, scaling.id],
  outcome: 'Defend chunk geometry, metadata and concurrency choices for a field archive.',
  intuition: 'A temperature map opens quickly while a point’s annual history crawls. Both queries use the same file and a different set of chunks.',
  concepts: [
    ['Count chunks touched by the real question', 'A **chunk** is a block of array values the format lets you address as one unit. Reading a slice can fetch the entire chunk even when the slice needs only a few values. Reading one slice can require fetching and decoding several full chunks. For a (time, y, x) field, chunks with one timestep and large spatial tiles suit frame reads. Longer time chunks with smaller spatial footprints suit time series. Estimate **read amplification**, decoded bytes divided by requested bytes. Include compression CPU time, request latency and the cost of metadata or object listing. Measure both reads and writes on representative formats and storage.'],
    ['Pick a write contract for the storage system', 'Hierarchical Data Format version 5 (**HDF5**) can store chunked datasets with metadata in one file and supports parallel access with an MPI-enabled build. A parallel HDF5 metadata-changing operation is collective. Dataset writes can use independent or collective transfer where supported. Network Common Data Form (**NetCDF**) defines scientific data conventions and interfaces, with NetCDF-4 parallel access for HDF5-backed files when built accordingly. MPI file I/O (**MPI-IO**) can express disjoint rank views of a shared file and issue collective writes, letting implementations aggregate access. A file per rank can become a metadata and recovery burden at scale.'],
    ['Coordinate writers and verify retrieval', 'Zarr stores array metadata and encoded chunks in a key-value store. Assign complete chunks to writers, or complete shards if using sharding. Concurrent partial updates to one stored object require coordination. Prefer initial metadata creation by one designated writer followed by agreed data ownership, and publish a completion manifest after all writes succeed. Record axes, units, time coordinates, grid origin and spacing, output precision, software versions and input identifiers. Reopen the archive in an independent read path and verify a set of slices and metadata.'],
  ],
  figureAfter: 'Count chunks touched by the real question',
  examples: [['Write independently addressable synthetic frames', 'This Zarr-Python 3 demonstration uses one writer and creates a disposable local store. A production experiment compares a chunk-aligned writer layout and a file-per-rank baseline with the same outputs. The read-back checks axis order and a known time series.' + code('python', archive)]],
  questions: [
    ['For float32 chunks of shape (1, 64, 64), what is decoded read amplification for one cell over ten timesteps without chunk reuse?', 'Ten chunks decode $10(1)(64)(64)(4)=163{,}840$ B to return $10(4)=40$ B. Amplification is 4,096-fold before considering compression or caching.'],
    ['Two ranks write disjoint rows that share one compressed Zarr chunk. What change avoids a lost update?', 'Assign each complete stored chunk to one owner and transfer the other rank’s rows to that writer, or change the chunk layout to match ownership. Sharded storage requires applying ownership at the shard level where writes share the same object.'],
  ],
  takeaways: 'Measure the reader’s slice pattern and the writer’s shared state. Verify data and metadata after reopening.',
  sourceKeys: ['mpiIo', 'hdf5', 'netcdf', 'zarr'],
  checks: [
    ['Which parallel HDF5 activity requires all ranks in the file communicator to participate?', ['Creating a dataset', 'Reading existing values with independent access', 'Computing a local checksum after close'], 0, 'Creation changes file metadata and is collective. An independent read and a local checksum have different participation rules.'],
    ['What directly reduces point-history read amplification?', ['Increase every spatial chunk extent', 'Choose a smaller spatial chunk footprint', 'Write an extra copy of each rank’s file'], 1, 'Fewer unrelated spatial cells are decoded per point query. Larger spatial chunk extents increase that cost and extra files leave the access pattern unchanged.'],
  ],
});

export const clusters = lesson({
  id: 'hpc-clusters-slurm-profiling',
  title: 'Cluster jobs, affinity and profiling',
  summary: 'Request the resources a hybrid job expects and record placement, timings and counters.',
  minutes: 35,
  prerequisites: [roofline.id, io.id, gpu.id],
  outcome: 'Specify a hybrid batch job and gather evidence that distinguishes bandwidth limits from placement or scheduling issues.',
  intuition: 'Two nominally identical jobs have different runtimes. One stayed within a socket, while the other shared memory channels with a different placement.',
  concepts: [
    ['Read the node and job structure', 'A cluster contains compute nodes connected by a network fabric such as InfiniBand or Ethernet. One node may have several memory locality domains, accelerators and separate routes to the interconnect. Slurm allocates resources with a batch job. The `srun` command launches a job step using those resources. Tasks typically correspond to MPI processes here, while CPUs per task constrain the resources available to each process’s threads. A Slurm CPU can represent a core or a hardware thread depending on site configuration. Check the site’s account, partition, launcher and affinity settings.'],
    ['Place ranks and threads without oversubscription', 'For a hybrid run, set the OpenMP team size to fit the CPUs allocated to each rank. Bind ranks to sensible sets of cores and threads to places within those sets. Verify with a placement report. Start with one numerical-library thread per outer worker if the outer loop or rank decomposition already supplies parallelism, then measure alternatives. Count processes, application threads and internal library pools before changing cores per task. Putting more software workers on the same hardware may increase contention.'],
    ['Capture timings and counter provenance', 'Instrument normal phases with a local monotonic wall clock. On a supported Linux node start with `perf stat -r 5 -e cycles,instructions,cache-misses ./transpose`. This measures the process, including validation and setup in that program. Use a region-aware profiler for kernel-only counters. Generic cache misses depend on the processor and event mappings and cannot directly identify DRAM byte counts. Record machine, process and thread placement, compiler and runtime, event scope, multiplexing or missing events and raw timing variability. Also measure end-to-end including the output if it affects delivery.'],
  ],
  figureAfter: 'Read the node and job structure',
  examples: [['Submit a hybrid placement smoke test', 'Use `sbatch basin.sbatch` at a site that supports the MPI stack through Slurm. This requests two tasks per node and four allocated CPUs per task. Place the previously built `halo` executable in the submission directory. Rebuild against the site’s MPI, and use its required launcher or `--mpi` setting. This is a correctness and placement smoke test with only eight cells per rank. Increase workload and instrument phases before drawing speed conclusions.' + code('bash', slurm)]],
  questions: [
    ['In the lesson\'s two-node job script, how many MPI ranks are requested?', 'Two nodes times two ranks per node gives four ranks.'],
    ['In a two-node job with two MPI ranks per node and four CPUs allocated per rank, how many OpenMP worker slots are available in total?', 'Four per rank across four ranks gives 16 allocated CPU slots. The site\'s scheduler decides how slots map to physical cores.'],
    ['A kernel slows when doubling ranks per socket, with little change in total instructions. What should you check?', 'Check binding and oversubscription, then compare per-socket bandwidth with a sustained baseline and inspect stall or memory traffic events where available. Stable total instructions alone cannot identify memory contention.'],
  ],
  takeaways: 'Include allocation, actual placement and event scope in every cluster performance report.',
  sourceKeys: ['slurm', 'srun', 'perf', 'parallel'],
  checks: [
    ['What is a useful first check after changing tasks per node?', ['Actual rank and thread affinity', 'The requested CPUs per task alone', 'The configured OpenMP team size alone'], 0, 'Requested CPUs and OpenMP team size describe allocation and intended workers. Actual affinity shows where those workers can run and whether their CPU sets overlap.'],
    ['What should you do before converting generic cache misses into DRAM bytes?', ['Multiply all misses by the dtype width', 'Identify the event definition and memory boundary', 'Use the number of nodes as the conversion factor'], 1, 'Event semantics and scope depend on the processor. Payload width and node count cannot turn every miss into a measured DRAM transaction.'],
  ],
});

export const verification = lesson({
  id: 'hpc-verification-reproducibility-tradeoffs',
  title: 'Verify convergence and justify hardware',
  summary: 'Compare parallel output with an exact field across refinements and make a bounded hardware recommendation.',
  minutes: 55,
  prerequisites: [clusters.id, floatingPoint.id],
  outcome: 'Produce implementation verification and performance evidence strong enough for a bounded hardware decision.',
  intuition: 'A parallel temperature field has much smoother contours than the reference. The apparent improvement could be a faster runtime or a missing halo update that artificially damps the field.',
  concepts: [
    ['Compute observed order from one refinement table', String.raw`**Observed order** tells you how fast the error shrinks when you make the grid finer. If halving the spacing repeatedly cuts error by about four, the observed order is about two. For background, see [Verify convergence, cost and decision margin](#course/numerical-methods/verify-a-numerical-result) and [Error sources and convergence](#course/numerical-methods/error-and-convergence). Suppose a verification run reports the RMS error $e_h$ in kelvins at a common physical time on three grids, each with half the spacing of the last.

| Cells per side | $h$ (m) | $e_h$ (K) | Ratio $e_h/e_{h/2}$ | Order $\log_2$(ratio) |
| ---: | ---: | ---: | ---: | ---: |
| 16 | 0.0625 | 0.0480 | | |
| 32 | 0.03125 | 0.0125 | 0.0480 ÷ 0.0125 = 3.84 | 1.94 |
| 64 | 0.015625 | 0.0032 | 0.0125 ÷ 0.0032 = 3.91 | 1.97 |

Each row compares one grid with the next finer one. Halving $h$ divides the error by about 4, so the error behaves like $h^2$ and the observed order is close to 2. A single table uses one error source at a time. Do not combine spatial and time errors until you have read the order from one refinement where the other contribution is held small.`],
    ['Compare like solutions at the same time', 'Code verification checks that the program solves the intended equations numerically. First check hand-computed local updates, periodic wraps and constant fields. Then compare against an exact solution of a specified test problem. The method of manufactured solutions chooses a smooth field and derives a forcing and boundary values that make it exact. The periodic travelling wave below instead solves the homogeneous equation directly. A measured error order supplies numerical verification evidence. Empirical validation compares with relevant independent real-world observations.'],
    ['Isolate spatial and time errors', String.raw`Estimate the root mean square (RMS) field error $e_h$ in kelvins at a common physical time using grids of spacing $h$ in metres. On successive factor-of-two refinements, infer the observed order $q=\log_2(e_h/e_{h/2})$. The order is dimensionless. Centred first and second differences give second-order spatial terms for smooth fields. The explicit midpoint method gives second-order time error under sufficiently small stable steps. Using $\Delta t\propto h^2$ on this example makes the time term decay faster than the dominant spatial error. Check at least three grids and record the norm, stability assumptions and any roundoff plateau. Evaluate the derivative on the initial field, then advance half a step. Refresh halos from that midpoint field and use its derivative to advance the original field a full step. [Review the Runge–Kutta construction](#course/numerical-methods/euler-and-runge-kutta).`],
    ['Choose hardware after verifying equivalent work', 'Compare the serial reference and each parallel variant at matched grid, time, tolerances and output cadence. Then compare CPU, accelerator and cloud or cluster candidates on required memory, sustained throughput, interconnect, output, and operational constraints such as queue delays and billed allocation time. Separate the evidence you measured from quantities you modelled. If only one node is available, record local results and identify what multi-node tests are needed before making a distributed efficiency claim. Preserve source revision, build flags, data identifier, raw samples and analysis scripts.'],
  ],
  figureAfter: 'Isolate spatial and time errors',
  examples: [['A reproducible numerical benchmark for Cascade Basin', 'Use a periodic 1 m square with constant east and north velocity (0.2, −0.1) m/s, diffusivity 0.01 m²/s and a 280 K background. A wave with one x cycle and two y cycles in the domain translates with the flow and decays at $D[(2\\pi)^2+(4\\pi)^2]$ per second using these wavenumbers in rad/m. A centred stencil reads four neighbours. Every midpoint stage uses the same spatial operator. The reference compares at 0.25 s on 16, 32 and 64 cells per side. Replacing periodic rolls with independent local rolls would create artificial subdomain boundaries.' + code('python', convergence)]],
  questions: [
    ['Measured RMS errors are 0.016, 0.004 and 0.001 K after halving h twice. What is the observed order?', 'Each error ratio is 4. Then $q=\\log_2(4)=2$ on both intervals. This is consistent with a second-order spatial method in the tested regime.'],
    ['Which case can expose an indexing error that a constant field will hide?', 'Use a smooth periodic wave that varies in both directions and crosses internal boundaries, or a non-symmetric set of values with a hand-computed update. A constant field returns the same value after many incorrect permutations.'],
  ],
  takeaways: 'Tie numerical order, runtime and engineering recommendations to the actual tested cases.',
  sourceKeys: ['pde', 'parallel', 'roofline'],
  checks: [
    ['Why compare the solution at the same physical time after refinement?', ['To keep all runs at the same number of steps', 'To measure error for the same target solution', 'To require identical floating-point reduction order'], 1, 'The exact field changes with time. Step counts may differ, and reduction order can still vary across configurations.'],
    ['What does an accurate solution of a synthetic periodic problem establish?', ['Implementation evidence for the prescribed test problem', 'A validated real-world basin forecast', 'An automatic speed increase when adding ranks'], 0, 'The benchmark checks numerical execution. Empirical fit and scaling each require their own evidence.'],
  ],
});
