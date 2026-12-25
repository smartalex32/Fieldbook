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
  intuition: 'One person paints a room in eight hours. Would eight people finish in one hour? Probably not. They wait for the ladder and get in each other’s way.\n\nThere is a second question. Could eight people paint eight rooms in the time that one person paints one? That is a different test, and it often goes better. This lesson keeps the two apart.',
  concepts: [
    ['Decide what growth means', String.raw`**Strong scaling** keeps the whole job the same and adds workers. **Speedup** says how many times faster the job became. **Efficiency** compares that with the ideal, where twice the workers take half the time. If the comparison starts from one worker, they are

$$
S(p)=T_1/T_p,\qquad E_{\mathrm{strong}}(p)=T_1/(pT_p).
$$

Here $p$ counts workers, $T_p$ is elapsed time in seconds on $p$ workers and $S$ and $E$ are dimensionless. Keep the grid, the number of time steps, the accuracy and the part that you time the same.

Some jobs are too large for one worker. Then start from the smallest number that works, $p_0$, and divide the speedup by $p/p_0$ to get the efficiency. Say which starting number you used, and note whether the workers were on one computer or several.`],
    ['Fix local work in weak scaling', String.raw`**Weak scaling** makes the job larger as you add workers, so each worker has as much to do as before. The ideal is a time that stays the same. The efficiency is $E_{\mathrm{weak}}(p)=T_1/T_p$, where the two times belong to jobs of different sizes.

On a flat grid, four times the ranks can take a field that is twice as long on each side. Make the field larger and keep the cell size. If you use smaller cells instead, stability may demand more time steps, and then each worker has more to do.

The time still creeps up. Each rank has more neighbours at first, and a global sum needs more rounds as the number of ranks grows.`],
    ['Measure enough phases to explain a curve', 'The curve shows that something is slowing the program. It does not show what. Time the stages separately: calculating, packing messages, waiting and writing output.\n\nLet all ranks start together, time each one, and use the largest time. Do not add a barrier to every step just for the measurement, because that changes the program. Repeat each run a few times with the same placement, and report the median and the spread.\n\nA strong scaling curve can flatten for several reasons. Some work cannot be shared. The parts may have become too small, or the messages may take over. The work may be uneven, or the cores may be competing for the same memory. Compare the stage times before you name the cause.'],
  ],
  figureAfter: 'Decide what growth means',
  conceptFigures: {'Fix local work in weak scaling': 'share-or-grow', 'Measure enough phases to explain a curve': 'what-is-left'},
  lab: 'scaling-test',
  labPrompt: 'Move the ranks from 1 to 256 with the whole field fixed. The time falls and then flattens, as the global sum and the work that cannot be shared take over. Then choose “Cells per rank”. The time now stays close to 64 s.',
  labModelNote: 'A made-up cost model: 64 s of work on one rank, messages that depend on the length of the edge, and a global sum with one round for each doubling of the ranks. In the weak test, the unshared work does not grow with the field.',
  examples: [['Interpret a synthetic scaling sweep', 'For a fixed 512 × 512 grid, use wall times 64, 18, 6 and 4 s on 1, 4, 16 and 64 ranks. At 16 ranks speedup is $64/6\\approx10.7$ and efficiency is 0.667. At 64 ranks efficiency is 0.25. If the timed wait phase grows from 0.8 to 2.3 s between those runs, test a different decomposition while holding the grid fixed. In a separate weak-scaling test, 4.0 s on one rank and 5.0 s on 64 ranks with equal local work give 0.80 efficiency.']],
  questions: [
    ['A case needs at least 8 ranks. It takes 20 s there and 7 s on 32 ranks. What is efficiency relative to that baseline?', 'The speedup is $20/7\\approx2.86$ on four times the workers. Relative efficiency is $2.86/4\\approx0.714$ or 71%. State the 8-rank baseline with the result.'],
    ['Why can weak scaling compare equally sized tiles and still see increasing reduction times?', 'Every rank still adds the same number of values, but there are more ranks to combine. That needs more rounds of messages. Messages can also take longer when the ranks are further apart or share a busy network.'],
  ],
  takeaways: 'Name the run you compare with, and say which work stays the same. If the curve bends, time each part of the program before you say why.',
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
  intuition: 'A kitchen has ten cooks and one person who carries in the food. If each dish needs a full crate of ingredients but only a minute of cooking, the cooks stand and wait. A faster cook would not help.\n\nA program can be held back in the same way, either by memory or by arithmetic. The roofline plot shows which limit comes first.',
  concepts: [
    ['Count one kernel before using the plot', String.raw`Take the update $y \leftarrow a x + y$ for two lists of $10^7$ binary64 numbers. Each number needs one multiplication and one addition. That is 2 FLOP per element and $2\times10^7$ FLOP = 20 MFLOP in total. For memory traffic, read $x$ (8 B), read $y$ (8 B) and write $y$ (8 B), which is 24 B per element and $2.4\times10^8$ B = 240 MB. The example computer can do at most 1,000 GFLOP/s, which is a million million operations each second. This is its compute ceiling. Its memory can deliver 100 GB/s, which is its **bandwidth**.

| Quantity | Calculation | Value and unit |
| --- | --- | --- |
| Operational intensity | 20 MFLOP ÷ 240 MB | 0.083 FLOP/B |
| Bandwidth ceiling | 0.083 FLOP/B × 100 GB/s | 8.3 GFLOP/s |
| Compute ceiling | given | 1,000 GFLOP/s |
| Governing ceiling | the smaller of the two | bandwidth, 8.3 GFLOP/s |
| Measured rate at 3.0 ms | 20 MFLOP ÷ 3.0 ms | 6.7 GFLOP/s |
| Fraction of the governing ceiling | 6.7 ÷ 8.3 | 80% |

The units work out: FLOP/B times GB/s gives GFLOP/s, so the two ceilings can be compared.

To keep this computer’s arithmetic busy, a program needs 1,000 ÷ 100 = 10 operations for each byte. This one has 0.083, which is 120 times too few. Memory sets the limit.

Check it another way. Moving 240 MB in 3.0 ms is 80 GB/s, which is 80% of the bandwidth. The two answers agree. The plot does this calculation for every kind of program at once.`],
    ['Count operations at a named memory boundary', String.raw`**Operational intensity** is $I=F/Q$. Here $F$ is the number of floating-point operations and $Q$ is the number of bytes that cross one chosen boundary. For a DRAM roofline, that boundary lies between main memory and the processor. Count both reads and writes.

Counting on paper gives an estimate. The real traffic can be higher, because some processors read a line before writing to it, and lines that were pushed out are fetched again. It can be lower if values are reused from the cache. Many processors have counters that measure it.

The speed is $P=F/T$ in FLOP/s, where $T$ is the time in seconds for the same piece of work. Say which number size you used. A fused multiply-add usually counts as two operations.`],
    ['Read the ridge and the gap', String.raw`The **bandwidth ceiling** is how fast the program could run if it waited only for memory. The **compute ceiling** is how fast it could run if it waited only for arithmetic. The program can go no faster than the lower of the two:

$$
\begin{aligned}
P &\le \min(P_{\mathrm{peak}},\,IB_{\mathrm{peak}}),\\
I_{\mathrm{ridge}} &= P_{\mathrm{peak}}/B_{\mathrm{peak}}.
\end{aligned}
$$

$P_{\mathrm{peak}}$ is the selected compute ceiling in FLOP/s, $B_{\mathrm{peak}}$ is the sustained bandwidth ceiling in B/s and $I_{\mathrm{ridge}}$ is the ridge in FLOP/B. The **ridge** is the place where the two ceilings meet.

Both axes of the plot are **logarithmic**, so each equal step multiplies by the same number. The memory limit is then a straight slope and the compute limit is a flat line. Compare each point with the roof directly above it. A point far below has some other problem. It may wait for single scattered values, or leave lanes and cores idle.`],
    ['Use the plot to choose one intervention', 'Under the slope, try to move fewer bytes. Avoid a temporary array, or work out the weights of a regular stencil instead of reading them from memory.\n\nUnder the flat part, the arithmetic is the limit. Look at how well the program uses its lanes and cores.\n\nA real run cannot lie above the roof. If a point does, look for a mistake. The number size, the units, the time or the memory boundary may not match.\n\nYou can draw a roofline for a cache too. Its bandwidth is higher, and you must count the bytes that cross that cache’s boundary, so both the roof and the point move.'],
  ],
  conceptFigures: {'Count one kernel before using the plot': 'traffic-for-one-element', 'Read the ridge and the gap': 'the-roof', 'Use the plot to choose one intervention': 'pipe-and-workers'},
  lab: 'roofline',
  labPrompt: 'The sparse product starts at half of its memory limit. Choose the dense product. Its roof is now the flat compute limit. Then lower the elapsed time to 1 ms. The dot rises above the roof, which no real run can do.',
  labModelNote: 'The hardware limits are round example values for binary64, not those of a real product. You set the operations, bytes and time, and the lab works out the point.',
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
});

export const io = lesson({
  id: 'hpc-parallel-io-formats',
  title: 'Parallel I/O and scientific array formats',
  summary: 'Choose chunks and writer ownership from query patterns, then reopen and verify the archive.',
  minutes: 40,
  prerequisites: [ranks.id, scaling.id],
  outcome: 'Defend chunk geometry, metadata and concurrency choices for a field archive.',
  intuition: 'A year of temperature maps is stored in one file. Opening the map for one day takes a moment. Asking for the whole year at one place takes minutes, although the answer is a much shorter list.\n\nNothing is broken. The file is cut into pieces that suit maps. This lesson shows how to choose the pieces.',
  concepts: [
    ['Count chunks touched by the real question', 'Large arrays are stored in blocks called **chunks**. A program reads and unpacks a whole chunk, even if it wants one value from it.\n\nSuppose a field has the axes time, y and x. If each chunk holds one moment and a large area, maps are quick to read. If each chunk holds many moments and a small area, histories are quick.\n\n**Read amplification** is the number of bytes unpacked divided by the number you asked for. A value of 1 means that nothing is wasted. Very small chunks waste little but bring many separate requests, and each one takes time. Test real reads and writes on the storage you will use.'],
    ['Pick a write contract for the storage system', 'Several ranks may write to one archive. Reading and writing files is called input and output (**I/O**).\n\n- Hierarchical Data Format version 5 (**HDF5**) keeps arrays and their descriptions, the **metadata**, in one file. A build with MPI support lets many ranks use the file together. Creating an array changes the metadata, so all ranks must take part.\n- Network Common Data Form (**NetCDF**) is widely used for weather and ocean data. NetCDF-4 files are stored as HDF5 and can also be shared.\n- **MPI-IO** is the part of MPI that deals with files. Each rank says which bytes are its own, and a collective write lets the system join many small writes into a few large ones.\n\nOne file for each rank is simple to write. With thousands of ranks, there are thousands of files to open, track and repair.'],
    ['Coordinate writers and verify retrieval', 'Zarr is a format that stores each chunk as a separate object, with the metadata beside them. Give every chunk to one writer. If two ranks each change part of the same chunk, one can overwrite the other’s work. Zarr can also pack several chunks into one object, called a **shard**. In that case, give each shard to one writer.\n\nLet one rank create the metadata first. Then let all ranks write their own chunks. When everything has been written, publish a short list that says the archive is complete.\n\nRecord the axes, units, times, positions, number size, software versions and input files. Then open the archive with a separate program and check a few slices against what you meant to write.'],
  ],
  figureAfter: 'Count chunks touched by the real question',
  conceptFigures: {'Count chunks touched by the real question': 'one-cell-wanted', 'Coordinate writers and verify retrieval': 'two-writers-one-chunk'},
  lab: 'chunk-shape',
  labPrompt: 'The archive starts with one frame and 64 × 64 cells in each chunk. One place over all times costs 4,096 times the bytes wanted. Choose “One whole map” and the waste is gone. Go back to “One place, all times” and try 8 × 8 cells. With 1 frame in a chunk, a history needs 64 separate reads. With 16 frames it needs only 4 and unpacks the same number of bytes, but a map now unpacks 16 times what it wants.',
  labModelNote: 'The field has 64 frames of 64 × 64 values of 4 bytes each. The lab counts bytes after unpacking, with no cache. It leaves out compression and the time for each request.',
  examples: [['Write independently addressable synthetic frames', 'This example uses Zarr-Python 3 with one writer and a temporary folder. It writes made-up frames, reads them back, and checks the order of the axes and one known history.\n\nFor real work, time two versions with the same output. In one, each rank writes whole chunks. In the other, each rank writes its own file.' + code('python', archive)]],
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
  intuition: 'You run the same job twice on the same shared computer. The second run takes much longer. The program and the data have not changed, but this time the workers were put in different places, and some had to take turns on one core.\n\nThis lesson shows how to ask for the places you need and how to check that you got them.',
  concepts: [
    ['Read the node and job structure', 'A **cluster** is a group of computers joined by a fast network. Each computer is called a **node**. A node may have several processors with their own memory, and it may have GPUs.\n\nYou do not start work on a node directly. You ask a **scheduler**, and it runs your job when there is room. **Slurm** is a widely used one. A **batch job** is a script that says what you need, and the `srun` command inside it starts the program.\n\nIn this lesson, a **task** is one MPI rank. “CPUs per task” is the number of places for that rank’s threads. Depending on the site, a Slurm CPU is a whole core or one hardware thread, and a core may have two of those. Read the site’s own instructions before you copy a script.'],
    ['Place ranks and threads without oversubscription', 'Many programs use MPI between groups of cores and OpenMP threads inside each group. This is called a **hybrid** program. Set the number of threads to match the CPUs that each rank received.\n\nIf there are more busy threads than cores, they take turns. This is **oversubscription**, and it often happens by accident. A numerical library may start its own threads inside each of yours. Begin with one library thread for each of your own, and then test other settings.\n\nBind each rank to its own cores, and print a report that shows where every thread really runs. What you asked for is not proof of what you got.'],
    ['Capture timings and counter provenance', 'Time the stages of your own program first. Then count events inside the processor. On Linux, for example, you can run `perf stat -r 5 -e cycles,instructions,cache-misses ./transpose`. It runs the program five times and counts **cycles**, instructions and cache misses. A cycle is one tick of the processor’s clock.\n\nThese counts cover the whole program, including its set-up and checks. To measure one loop, use a tool that can start and stop at marked places.\n\nRead the counters with care. “Cache misses” means different things on different processors, so it is not a count of bytes from memory. Record the machine, the placement, the compiler, the exact events and every timing. Note any event that was missing or was counted for only part of the run.'],
  ],
  figureAfter: 'Read the node and job structure',
  conceptFigures: {'Place ranks and threads without oversubscription': 'too-many-workers'},
  lab: 'job-placement',
  labPrompt: 'The job starts with one thread on each core. Raise the OpenMP threads to 8, and two threads share every core. Go back to 4 threads and lower “CPUs per task” to 2. Half of the node is now idle while the other half is crowded.',
  labModelNote: 'Each node has eight cores. The lab assumes that threads are spread evenly over the cores that their rank owns and stay there.',
  examples: [['Submit a hybrid placement smoke test', 'Use `sbatch basin.sbatch` at a site that supports the MPI stack through Slurm. The script asks for two tasks on each node and four CPUs for each task. Build the `halo` program again with the site’s own MPI, and put it in the folder you submit from. Some sites need a special launcher or an `--mpi` setting.\n\nThe `srun` line repeats the number of CPUs for each task, because some versions of Slurm do not pass it on from `sbatch`.\n\nEach rank has only eight cells, so this run checks the answer and the placement. It says nothing about speed.' + code('bash', slurm)]],
  questions: [
    ['In the lesson\'s two-node job script, how many MPI ranks are requested?', 'Two nodes times two ranks per node gives four ranks.'],
    ['In a two-node job with two MPI ranks per node and four CPUs allocated per rank, how many OpenMP worker slots are available in total?', 'Four per rank across four ranks gives 16 allocated CPU slots. The site\'s scheduler decides how slots map to physical cores.'],
    ['A kernel slows down when each processor gets twice as many ranks, although the total number of instructions hardly changes. What should you check?', 'First check that every thread has its own core and stays there. Then measure the memory bandwidth of each processor and compare it with the most that it can sustain. If the counters are available, also look at the bytes moved and the time spent waiting for memory. The number of instructions alone cannot show that the ranks are competing for memory.'],
  ],
  takeaways: 'In every report, say what the job was given, where the ranks and threads really ran, and what each counter counted.',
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
  intuition: 'A parallel program finishes in a tenth of the time, and its temperature map looks beautifully smooth. Is it a success? A program that forgets to pass values between its parts can also give a smooth map, and a wrong one.\n\nThis lesson checks the answer first and the speed second.',
  concepts: [
    ['Compute observed order from one refinement table', String.raw`**Observed order** tells you how fast the error shrinks when you make the grid finer. If halving the spacing repeatedly cuts error by about four, the observed order is about two. For background, see [Verify convergence, cost and decision margin](#course/numerical-methods/verify-a-numerical-result) and [Error sources and convergence](#course/numerical-methods/error-and-convergence). Suppose a test problem with a known answer is run on three grids. Each has half the cell spacing of the last. The error $e_h$ is in kelvins and is measured at the same moment. It is a root mean square (**RMS**) value: square the error in each cell, take the mean, and then take the square root.

| Cells per side | $h$ (m) | $e_h$ (K) | Ratio $e_{2h}/e_h$ | Order $\log_2$(ratio) |
| ---: | ---: | ---: | ---: | ---: |
| 16 | 0.0625 | 0.0480 | | |
| 32 | 0.03125 | 0.0125 | 0.0480 ÷ 0.0125 = 3.84 | 1.94 |
| 64 | 0.015625 | 0.0032 | 0.0125 ÷ 0.0032 = 3.91 | 1.97 |

Each row compares one grid with the next coarser one, whose error is $e_{2h}$. Halving $h$ divides the error by about 4, so the error behaves like $h^2$ and the observed order is close to 2. The cells cause one error and the time steps cause another. Study one at a time, and keep the other small while you do.`],
    ['Compare like solutions at the same time', '**Code verification** asks whether the program solves its equations correctly. Start small. Check one update by hand, check that a constant field stays constant, and check that the edges join up as they should.\n\nThen use a problem whose exact answer is known. The travelling wave in the example below is one. If you have no such problem, you can choose a smooth answer first and work out which inputs would produce it. This is the **method of manufactured solutions**.\n\nCompare the program with the exact answer at the same moment. **Validation** is a separate question. It asks whether the equations match the real world, and it needs real measurements.'],
    ['Isolate spatial and time errors', String.raw`Halve the cell spacing $h$, in metres, and compare the RMS error $e_h$ with the new one, $e_{h/2}$. The observed order is $q=\log_2(e_h/e_{h/2})$, which has no unit.

The example estimates slopes from the cells on both sides, which should give order 2 in space for a smooth field. It steps through time with the **midpoint method**. This uses the rate of change now to step half-way, works out the rate again there, and uses that rate for the full step. It has order 2 in time. In a parallel program, the ghost cells must be refreshed at the half-way point as well. [Review the Runge–Kutta construction](#course/numerical-methods/euler-and-runge-kutta).

When $h$ is halved, the example divides the time step $\Delta t$ by four. The time error then shrinks so fast that the error from the cells is what you see. Use at least three grids. On very fine grids, rounding can stop the error from shrinking any further.`],
    ['Choose hardware after verifying equivalent work', 'Compare speeds only between runs that give equally good answers. Use the same grid, end time, error limit and output.\n\nThen look at the whole job. Does it fit in memory? How fast does it run for hours, not seconds? How long is the queue, and what does the time cost? The fastest processor may not finish your work first.\n\nKeep what you measured apart from what you worked out with a model. If you tested on one node only, say so. You cannot yet claim anything about a hundred. Save the program version, build settings, input data, every timing and the scripts that made the plots.'],
  ],
  figureAfter: 'Isolate spatial and time errors',
  conceptFigures: {'Compare like solutions at the same time': ['same-moment', 'smooth-but-wrong']},
  lab: 'refine-and-check',
  labPrompt: 'The correct program is about four times as accurate each time the cell size is halved. Choose “One stale neighbour”. On 8 and 16 cells the error still looks small, but from 32 cells it grows. Then try “One-sided slope”, where the error only about halves.',
  labModelNote: 'A warm wave moves round a ring 1 m long at 0.2 m/s and spreads with D = 0.01 m²/s. Its highest value starts at 1 K. All runs stop at 0.25 s. This is a one-dimensional version of the example’s problem.',
  examples: [['A reproducible numerical benchmark for Cascade Basin', 'The test is a square 1 m wide whose opposite edges join up. The background is 280 K. Water flows at 0.2 m/s to the east and 0.1 m/s to the south, and the diffusivity is 0.01 m²/s.\n\nThe starting field is a wave that repeats once across and twice up the square. The exact answer is the same wave, carried along by the flow and fading at a rate of $D[(2\\pi)^2+(4\\pi)^2]$ per second.\n\nThe program compares its result with that answer at 0.25 s, on 16, 32 and 64 cells per side. The function `roll` shifts the whole array and joins its ends. In a parallel version, rolling each part separately would join the wrong edges.' + code('python', convergence)]],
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
