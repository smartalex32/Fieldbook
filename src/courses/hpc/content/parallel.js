import { lesson } from './lesson.js';
import { floatingPoint } from './foundations.js';
import { locality, architecture } from './kernels.js';
import { code, openmp, mpi, target } from './examples.js';

export const threads = lesson({
  id: 'hpc-openmp-shared-memory',
  title: 'OpenMP loops, reductions and placement',
  summary: 'Give threads independent work, protect the reduction and measure the effects of schedule and placement.',
  minutes: 45,
  prerequisites: [locality.id, floatingPoint.id],
  outcome: 'Build a race-free numerical reduction and propose a controlled scheduling or placement experiment.',
  intuition: 'A parallel diagnostic needs one basin-wide number. Making each cell update a shared accumulator can defeat the independence that makes the loop worth parallelising.',
  concepts: [
    ['Partition a loop with independent iterations', 'OpenMP is a directive and runtime interface for parallel programming. A `parallel` region forms a team of threads and an `omp for` divides iterations across it. Give each iteration exclusive ownership of its output or a well-defined reduction. `default(none)` requires explicit attributes for variables whose sharing would otherwise be inferred. A reduction gives each participating thread private accumulation and combines those contributions. The combination order can vary. A worksharing loop has an implicit end barrier unless explicitly removed where the directive allows it. Keep the barrier when the next stage reads completed output.'],
    ['Measure schedules against work variation', 'A static schedule partitions work ahead of time and is a good first test for regular stencils. A dynamic schedule hands out chunks as threads become free, trading dispatch overhead and locality for balance. Guided schedules also assign work dynamically and generally shrink chunk sizes as remaining work falls. For sparse rows with unequal nonzero counts, estimate cost from the row lengths, record the slowest thread’s work, and compare chunk sizes with stable placement. Scheduling changes can rearrange reductions and invalidate a bitwise comparison.'],
    ['Place pages near the threads that use them', 'Non-uniform memory access (**NUMA**) means latency or bandwidth depends on the CPU’s location relative to the memory holding the data. On systems using a first-touch page policy, initialise in parallel using the same ownership and affinity as the compute loop. Affinity constrains where a thread can run. Binding can preserve locality across timesteps. Verify page placement and affinity rather than assuming policy, particularly after changing rank counts or enabling a threaded numeric library inside an OpenMP team.\n\nOpenMP 6.0 was released in November 2024 and the standards index lists 6.1 in November 2026. This exercise uses established shared-memory constructs from the 5.x and 6.x specifications. The compiler, runtime and offload backend each determine usable features.'],
  ],
  figureAfter: 'Measure schedules against work variation',
  examples: [['Initialise with the same ownership used to compute', 'Compile reduce.cpp with `g++ -std=c++20 -O2 -fopenmp reduce.cpp -o reduce` and compare `OMP_NUM_THREADS=1 ./reduce` and `OMP_NUM_THREADS=4 ./reduce`. The sum of squares from 0 to 7 is 140 and there are 131,072 repetitions. A shared read–modify–write would race. The static loops in the same team use compatible iteration assignment. The first-touch effect depends on the operating system and hardware.' + code('cpp', openmp)]],
  questions: [
    ['Each of four workers receives an equal number of sparse rows, but one worker gets 40% of all nonzero entries. What would you measure?', 'At equal cost per entry, the loaded worker takes at least 1.6 times the mean work. Measure its time and the time other workers spend waiting. Compare a static split by cumulative nonzeros with a dynamic schedule, recording dispatch cost, address locality and residual.'],
    ['Why keep the barrier after initialisation if a follow-on loop reads a neighbour’s output?', 'Threads can finish their own chunk while another chunk is still being written. A barrier ensures dependent reads see completed entries. In an iterative stencil, complete the entire new grid before switching old and new buffers.'],
  ],
  takeaways: 'Separate work ownership, reduction semantics, page placement and timing evidence.',
  sourceKeys: ['parallel', 'openmp', 'openmp52'],
  checks: [
    ['What makes an ordinary parallel sum race-free?', ['A shared scalar updated by every thread', 'A proper reduction over private partial values', 'A larger cache for the scalar'], 1, 'Private partial values avoid conflicting updates and the runtime combines them. A shared increment can race regardless of cache size.'],
    ['On a first-touch NUMA machine, which pattern best matches placement to later work?', ['Serial initialisation on one thread', 'Random thread migration between passes', 'Bound threads initialise their eventual chunks'], 2, 'Matching pinned ownership to first writers encourages local pages. Serial first touch can centralise them and migration can undo locality.'],
  ],
});

export const ranks = lesson({
  id: 'hpc-mpi-distributed-memory',
  title: 'MPI messages, halos and collectives',
  summary: 'Exchange adjacent field boundaries and verify distributed results with a collective.',
  minutes: 45,
  prerequisites: [threads.id],
  outcome: 'Trace a safe non-blocking halo exchange and distinguish source portability from binary compatibility.',
  intuition: 'At a split in the temperature grid, the last cell on one process needs the old-time value from the first cell on the next process.',
  concepts: [
    ['Give each process an address and ownership', 'The Message Passing Interface (**MPI**) gives processes a **communicator**, which names the group and separates its messages from other groups, and a **rank**, the number that identifies one process within it. Processes ordinarily own separate memory. Each rank owns a subdomain and allocates **ghost cells**, local slots for neighbours’ boundary data. These copies form a **halo**. A point-to-point message matches communicator, source and tag at the receiver. Match datatype and count as well. Direction-specific tags matter when two faces go to the same rank, as they do with two ranks in a periodic line.'],
    ['Start communication and then use independent work', 'Post `MPI_Irecv` calls for ghost cells and `MPI_Isend` calls for owned boundary values. A request identifies one outstanding operation. While requests are outstanding, keep send buffers stable and wait before accessing receive buffers. Advance interior cells that depend only on old owned values and write a separate new buffer. After `MPI_Waitall` completes, advance the owned cells bordering the ghosts. This ordering permits overlap, which still depends on progress rules, runtime and useful interior work. Avoid relying on a blocking send being buffered to escape a cycle of sends.'],
    ['Reduce evidence and bring a compatible runtime', 'A collective involves all ranks in the communicator. Call collectives in consistent order with compatible arguments. `MPI_Allreduce` combines values and returns the result to every participant. A floating-point sum can differ with rank layout or the chosen collective tree. A maximum local wall time is appropriate for elapsed phase time when clocks need not agree on an absolute timestamp.\n\nThe Forum approved MPI 4.1 in November 2023 and MPI 5.0 in June 2025. MPI 5.0 specifies a standard application binary interface (**ABI**, version 1.0) alongside existing implementation ABIs. A standard-ABI build needs the corresponding header and library and a compatible platform and implementation. These exercises use the C source API shared by 4.1 and 5.0. Compile with the selected stack’s wrapper and launch with its matching runtime.'],
  ],
  figureAfter: 'Start communication and then use independent work',
  examples: [['Replace global replication with two boundary messages per rank', 'Save as halo.cpp. Build with `mpicxx -std=c++20 -O2 -fopenmp halo.cpp -o halo` when the wrapper uses a compiler with that OpenMP flag. Run `OMP_NUM_THREADS=2 mpiexec -n 4 ./halo`. MPI thread support is explicitly requested and MPI calls stay on the initial thread. Unit-spaced values are unchanged by this stencil except at the two global wrap points. The collective sums absolute differences against that analytical case.' + code('cpp', mpi)]],
  questions: [
    ['The four-rank example has 32 periodic cells, initially set to their indices. The stencil averages the two neighbours and double the centre, then divides by four. What value does cell 0 get?', 'It wraps to cell 31 on the left and reads cell 1 on the right. The update is $(31+0+1)/4=8$.'],
    ['The four-rank example has 32 periodic cells, initially set to their indices. The stencil averages the two neighbours and double the centre, then divides by four. What value does cell 31 get?', 'It reads cell 30 on the left and wraps to cell 0 on the right. The update is $(30+62+0)/4=23$. Interior points in the linear field stay unchanged.'],
    ['A test sees rank 0 exit on an input error while the other ranks hang in Allreduce. What should change?', 'Communicate the failure as a collective decision before proceeding, or abort the MPI job as a unit when recovery is unavailable. Every rank following the normal path must reach the same collective sequence.'],
  ],
  takeaways: 'Match messages explicitly, respect buffer lifetimes and test degenerate rank layouts as well as ordinary ones.',
  sourceKeys: ['mpi', 'mpiVersions', 'mpiAbi'],
  checks: [
    ['What work can execute safely before the halo wait completes?', ['Update cells requiring still-receiving ghost values', 'Overwrite boundary slots used by outstanding sends', 'Compute interior values into a separate buffer'], 2, 'Interior updates read owned values and write independent storage. Receiving ghosts and modifying pending sends violate the buffer lifetime rules.'],
    ['What does writing against the shared MPI source API establish?', ['The code can be rebuilt on compatible stacks', 'All compiled binaries run on any MPI installation', 'Different stacks can be mixed freely in a single job'], 0, 'The source interface permits rebuilding. Binary and runtime interoperability depend on the ABI, platform and concrete implementations.'],
  ],
});

export const decomposition = lesson({
  id: 'hpc-domain-decomposition-load',
  title: 'Domain decomposition and load balance',
  summary: 'Quantify slab and block halo traffic and explain why balancing cells can leave ranks waiting.',
  minutes: 45,
  prerequisites: [ranks.id],
  outcome: 'Derive a global halo byte count and evaluate a possible communication–load balance trade-off.',
  intuition: 'A rank with a thin strip owns as many cells as a rank with a compact block. The strip shares much longer edges with its neighbours.',
  concepts: [
    ['Count internal interfaces and directions', String.raw`Partition an $N\times N$ grid into $p_x$ equal columns of blocks and $p_y$ equal rows, with rank count $p=p_xp_y$. Here $N$ is the number of cells on a side. For fixed nonperiodic exterior boundaries, the $p_x-1$ vertical interfaces and $p_y-1$ horizontal interfaces each stretch across $N$ cells. Each direction sends $w$ layers, where the halo width $w$ is in cells and cannot exceed either local dimension. The global total is

$$
H=2Nw[(p_x-1)+(p_y-1)].
$$

$H$ is the number of values sent once across internal faces, counting both directions. Multiply by bytes per value to get send payload. Corners are excluded for this face-only model. If an axis is periodic and split, include one more interface on that axis. An unsplit periodic axis wraps locally.`],
    ['Evaluate time on the critical rank', 'Smaller messages and more neighbours can lower bytes while increasing message startup costs. A simple model assigns time as a fixed latency per message plus payload bytes divided by a transfer rate. In a real job, contention, packing strided faces, progress and overlap can change that time. Surface-to-volume reasoning predicts why strong scaling gets harder when the local volume shrinks. In three dimensions a slab splits one axis, a pencil splits two, and a block splits three. Keep the names tied to actual local dimensions.'],
    ['Distribute work and traffic together', 'If most wet cells lie along the river, equally sized blocks can have unequal work. Estimate work from active cells or measured per-cell cost, then compare rank-time maxima and medians. A weighted partition can reduce waiting but create more interfaces or costly migrations. Uneven geometric division also changes face lengths. Give each interface its own length in the count if the global grid cannot divide evenly. Rebalance only when the expected savings can repay the change and the new ownership preserves output coordinates.'],
  ],
  lab: 'domain-halos',
  labPrompt: 'At 16 ranks compare slabs with blocks. Switch between fixed and periodic boundaries, then increase halo width and observe payload and messages.',
  labModelNote: 'Uniform equally sized blocks, face-only halos and binary64 payload. The lab counts sent elements in both directions, and it excludes local periodic copies and network timing.',
  examples: [['Count 64 ranks on a side of 1,024 cells', 'At width one and fixed boundaries, a 64 × 1 slab layout sends $2(1024)(63)=129{,}024$ values, about 1.03 MB at 8 B each. An 8 × 8 layout sends $2(1024)(7+7)=28{,}672$ values, about 0.229 MB. The block layout can increase neighbour count even as payload falls by 4.5 times. Compare critical-rank pack, wait and compute times for the real decision.']],
  questions: [
    ['Why do fixed and periodic halo counts give different reduction factors at 16 ranks?', 'A fixed slab has 15 cut lines and 4 × 4 blocks have six, so their ratio is $15/6=2.5$. Periodic wrap adds one cut on each split axis, giving 16 versus eight and a ratio of 2.'],
    ['How would you detect load imbalance if every rank exchanges the same number of bytes?', 'Compare per-rank compute and wait time. A high compute maximum with other ranks idle identifies an uneven work distribution. Compare active-cell counts, then measure again after weighted placement.'],
  ],
  takeaways: 'Count faces with the correct boundary rule, then measure the slowest rank and its waiting peers.',
  sourceKeys: ['parallel', 'topologies'],
  checks: [
    ['Which numbers count both send directions on a fixed grid at 16 ranks?', ['Slab 15Nw, block 6Nw', 'Slab 30Nw, block 12Nw', 'Slab 32Nw, block 16Nw'], 1, 'The fixed cut counts are 15 and six. The first option counts one direction and the last adds periodic edges.'],
    ['Which evidence supports a claim that equal-volume ranks are load-balanced?', ['Ranks have identical allocation sizes', 'Ranks use the same datatype', 'Per-rank compute times cluster tightly'], 2, 'Compute time measures work actually executed. Size and datatype alone say little about wet-cell count or conditional work.'],
  ],
  illustration: false,
});

export const gpu = lesson({
  id: 'hpc-gpu-acceleration-offload',
  title: 'GPU offload, residency and fusion',
  summary: 'Account for launch and transfer time, reuse resident data and verify that a device actually ran.',
  minutes: 45,
  prerequisites: [architecture.id, threads.id],
  outcome: 'Compare separate and resident data regions and design a controlled measurement for an accelerated pipeline.',
  intuition: 'A device kernel takes a fraction of a millisecond. A forecast still takes longer because each operation crosses the host-to-device link and back.',
  concepts: [
    ['Budget the full path', 'For discrete accelerators, record bytes sent host-to-device and back, effective link rate, launch and synchronisation, and device kernel time. If phases are serial, add the costs. If they overlap, measure the critical path. Keep fields resident over many timesteps and transfer only needed snapshots. Overlap asynchronous copies with work only when buffers, dependencies and the hardware permit concurrent execution. Time from before the first transfer to after the final completion to support a turnaround claim.'],
    ['Amortise traffic and examine occupancy', 'Kernel **fusion** combines several stages into one pass. One stage can hand its result directly to the next in fast local registers, avoiding an extra write and read of that intermediate array. It can reduce global traffic and launch count. Larger fused kernels may require more registers or shared memory per thread group and reduce **occupancy**, the fraction of supported active warps resident per streaming multiprocessor on NVIDIA devices. Occupancy is a resource measure. Useful throughput depends on memory behaviour, dependencies and instruction mix as well. Compare measured time and counters across a few block sizes before pursuing full occupancy.'],
    ['Express the same lifetime in different APIs', 'OpenMP `target data` describes a device data lifetime for multiple kernels and specifies transfer direction. CUDA uses explicit device allocations and launches, or managed memory with migration behaviour. SYCL is a Khronos C++ model using queues and dependency-aware command submissions, with buffers or unified shared memory. These programming models express the same design questions about ownership, synchronization and placement, with different tools and requirements. Verify an actual device run. A supported host fallback is useful for arithmetic checks and gives no accelerator timing evidence.'],
  ],
  figureAfter: 'Budget the full path',
  examples: [['Keep both stages in a single device data region', 'Save as offload.cpp. Compile with the OpenMP-enabled compiler first, then add its target-specific offload settings on a machine with a compatible accelerator. The data region encloses two synchronous launches. Split them into separate data regions to measure copy overhead, then fuse them to remove the intermediate device load and store. Use `OMP_TARGET_OFFLOAD=MANDATORY` on a configured accelerator when device execution is required, and verify placement with runtime or profiler evidence.' + code('cpp', target)]],
  questions: [
    ['For the supplied two-stage kernel, compare split and resident data regions. Assume each split region moves 48 MB across a 12 GB/s link, while a shared region moves 48 MB total. Launch and kernel times match. What changes?', 'The traffic term falls from 8 ms to 4 ms. Both variants still launch two kernels. Compare the outputs first, then instrument their transfer and kernel phases. [Review the offload crossover in Concurrency](#course/concurrency-parallel-programming/conc-gpu-simt-architecture).'],
    ['Fusion cuts bytes and lowers occupancy. Which evidence decides whether to adopt it?', 'Compare verified end-to-end and kernel times at representative batch sizes and record actual memory traffic and resource use. The lower traffic can win despite lower occupancy, or register spills can erase the savings.'],
  ],
  takeaways: 'Report transfer and completion times, verify device execution and treat occupancy as evidence about resources.',
  sourceKeys: ['openmp52', 'nvidia', 'sycl'],
  checks: [
    ['Which intervention targets repeated link transfers of unchanged state?', ['Increase the host timestamp precision', 'Keep the state resident across kernels', 'Increase the number of copies'], 1, 'Persistent device storage amortises transfers. Timestamp precision and extra copies leave the source of traffic in place.'],
    ['Which result establishes accelerator execution?', ['A correct result in host fallback mode', 'Successful compilation with standard OpenMP', 'Device placement confirmed in the run’s trace'], 2, 'The trace identifies the execution target. Successful source compilation and correct host results do not establish device execution.'],
  ],
});
