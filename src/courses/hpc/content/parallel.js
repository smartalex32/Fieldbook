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
  intuition: 'Four people are adding up one long bill. If all of them keep changing a single total on a whiteboard, sooner or later someone writes over another person’s change. If each keeps a private total and they add the four at the end, nothing is lost.\n\nThreads in a program have the same problem and the same cure.',
  concepts: [
    ['Partition a loop with independent iterations', '**OpenMP** is a way to tell a compiler which loops to share between threads. The threads of one program share its memory. A `parallel` region starts a team, and `omp for` divides the turns of a loop between them.\n\nEach turn must write only to its own place. If two threads read, change and write the same value, one change can be lost. This is a **data race**. For a sum, ask for a **reduction**. Each thread then keeps a private total, and OpenMP combines them at the end.\n\nWriting `default(none)` makes you say for every variable whether it is shared or private, so mistakes show up when you compile. At the end of the loop, all threads wait for the last one. This wait is called a **barrier**. Keep it if the next step reads what the loop wrote.'],
    ['Measure schedules against work variation', 'A **schedule** decides which thread gets which turns of the loop.\n\n- A **static** schedule divides them in advance. It costs almost nothing and suits loops where every turn takes the same time.\n- A **dynamic** schedule hands out a few turns, called a chunk, to whichever thread is free. It evens out uneven work, but each hand-over takes time.\n- A **guided** schedule is also dynamic. It usually starts with large chunks and makes them smaller towards the end.\n\nThe rows of a sparse matrix can differ greatly in length. The loop ends when the slowest thread ends, so record its work and compare several chunk sizes. Changing the schedule can also change the order of a sum, and with it the last digits.'],
    ['Place pages near the threads that use them', 'Many computers have two or more processors, each with its own memory. Every processor can read all of it, but its own part is faster. This is non-uniform memory access (**NUMA**).\n\nMany systems give a page of memory to the processor that first writes to it. So let each thread fill the same part of the array that it will use later. Then stop the threads from moving to other cores. That is called **binding**, and the set of cores a thread may use is its **affinity**. Check where the threads and pages really are, because defaults differ between systems.\n\nOpenMP 6.0 was released in November 2024 and the standards index lists 6.1 in November 2026. This lesson uses only older, well-supported features. What works for you depends on your compiler.'],
  ],
  figureAfter: 'Measure schedules against work variation',
  conceptFigures: {'Partition a loop with independent iterations': 'lost-update', 'Place pages near the threads that use them': 'near-memory'},
  lab: 'row-schedule',
  labPrompt: 'With four threads and a static split, the loop takes 68 units, because one thread gets all four long rows. Choose “Dynamic” and set the chunk to 1 row. It now takes 34. Then raise the cost of handing out a chunk to 4 units.',
  labModelNote: 'The 16 row lengths are made up. A static split gives each thread one block of equal length, rounded up to whole rows, so with 5 or 7 threads the last thread gets none. Time is counted in stored values, and the lab leaves out memory effects.',
  examples: [['Initialise with the same ownership used to compute', 'Compile reduce.cpp with `g++ -std=c++20 -O2 -fopenmp reduce.cpp -o reduce` and compare `OMP_NUM_THREADS=1 ./reduce` and `OMP_NUM_THREADS=4 ./reduce`. The squares from 0 to 7 add up to 140, and the program repeats them 131,072 times, so you know the answer in advance.\n\nBoth loops use the same static split, so each thread first fills the values it will later add. How much this helps depends on the system. Without the reduction, the threads would race for one total.' + code('cpp', openmp)]],
  questions: [
    ['Each of four workers receives an equal number of sparse rows, but one worker gets 40% of all nonzero entries. What would you measure?', 'If every entry costs the same, that worker has 1.6 times the average work, because an equal share is 25%. Measure its time and how long the others wait. Then compare two cures: a static split with about the same number of nonzeros for each thread, and a dynamic schedule. For each, note the time spent handing out chunks, how far away the data are, and whether the answer is still right.'],
    ['Why keep the barrier after initialisation if a follow-on loop reads a neighbour’s output?', 'One thread can finish its rows while another is still writing. At the barrier, all of them wait until every row is ready, so the next loop never reads a half-finished neighbour. In a heat step, finish the whole new grid before you swap the old and new arrays.'],
  ],
  takeaways: 'Ask four separate questions: who does which rows, how the partial sums are combined, which memory holds the data, and what the timings show.',
  sourceKeys: ['parallel', 'openmp', 'openmp52'],
  checks: [
    ['What makes an ordinary parallel sum race-free?', ['A shared scalar updated by every thread', 'A proper reduction over private partial values', 'A larger cache for the scalar'], 1, 'Private partial values avoid conflicting updates and the runtime combines them. A shared increment can race regardless of cache size.'],
    ['On a first-touch NUMA machine, which pattern best matches placement to later work?', ['Serial initialisation on one thread', 'Random thread migration between passes', 'Bound threads initialise their eventual chunks'], 2, 'If the thread that first writes a row also works on it later, and stays on its processor, the data are usually in near memory. If one thread writes everything first, all the data may land beside that thread. Threads that move leave their data behind.'],
  ],
});

export const ranks = lesson({
  id: 'hpc-mpi-distributed-memory',
  title: 'MPI messages, halos and collectives',
  summary: 'Exchange adjacent field boundaries and verify distributed results with a collective.',
  minutes: 45,
  prerequisites: [threads.id],
  outcome: 'Trace a safe non-blocking halo exchange and distinguish source portability from binary compatibility.',
  intuition: 'A temperature grid is too large for one computer, so two computers take half each. Every cell needs the old values of its neighbours. At the cut, the neighbour is in the other computer’s memory, where it cannot be read directly. The value has to be sent in a message.',
  concepts: [
    ['Give each process an address and ownership', 'The Message Passing Interface (**MPI**) runs many copies of a program, called **processes**. Each has its own memory. A **communicator** is a group of processes that can exchange messages, and a **rank** is the number of one process in it.\n\nEach rank owns part of the grid. Around that part, it keeps extra places for copies of its neighbours’ edge values. These places are **ghost cells**, and together they form the **halo**.\n\nA message has a sender, a receiver and a **tag**, which is a number that says what kind of message it is. The receiver must ask for the right sender, tag, data type and amount. Use a different tag for each direction. On a ring of two ranks, both neighbours are the same rank, and only the tag tells the two edges apart.'],
    ['Start communication and then use independent work', 'A rank can start its messages and work while they travel.\n\n1. Call `MPI_Irecv` to say where the neighbours’ values should be put.\n2. Call `MPI_Isend` to send its own edge values. Do not change them until the send is complete.\n3. Update the inside cells, which need no ghost values. Write the results to a separate list.\n4. Call `MPI_Waitall`, which waits until every message is finished.\n5. Update the edge cells, now that the ghost cells are filled.\n\nThe time saved depends on the system. Some make little progress on messages while the program calculates.\n\nA plain, blocking send can also cause trouble. If every rank sends first and each send waits for its receiver, nobody ever reaches the receive. The program hangs.'],
    ['Reduce evidence and bring a compatible runtime', 'A **collective** is an operation that every rank in the group takes part in. All ranks must call the same collectives in the same order. `MPI_Allreduce` combines one value from each rank, for example by adding them, and gives the result to everyone. The order of a floating-point sum can depend on the number of ranks. For the time of a parallel step, take the largest time of any rank.\n\nMPI is a written standard with several implementations. Code written for the standard can be compiled for any of them. The compiled program is a different matter. It normally runs only with the kind of MPI it was built for, because the two must agree on details such as data types. That agreement is an application binary interface (**ABI**).\n\nThe Forum approved MPI 4.1 in November 2023 and MPI 5.0 in June 2025. MPI 5.0 adds a standard ABI, version 1.0, for libraries that support it. The example here uses features that both versions share. Build it and run it with tools from the same MPI installation.'],
  ],
  figureAfter: 'Give each process an address and ownership',
  conceptFigures: {'Start communication and then use independent work': 'inside-while-waiting', 'Reduce evidence and bring a compatible runtime': 'combine-in-pairs'},
  lab: 'edge-exchange',
  labPrompt: 'Play the run with the exchange on. The bars follow the single-computer line exactly. Go back to step 0, switch the exchange off and play again. For two steps the old edge values are still right. From step 3 there is an error, and it keeps growing.',
  labModelNote: 'A ring of 32 cells updated by the heat rule with r = 1/4. Without an exchange, each rank keeps the neighbour values from step 0. The patch of warmth is made up.',
  examples: [['Replace global replication with two boundary messages per rank', 'Save as halo.cpp. Build with `mpicxx -std=c++20 -O2 -fopenmp halo.cpp -o halo` when the wrapper uses a compiler with that OpenMP flag. Run `OMP_NUM_THREADS=2 mpiexec -n 4 ./halo`. The program tells MPI that it uses threads, and only the first thread sends messages.\n\nEach cell starts with its own index as its value. The average of evenly spaced values changes nothing, so only the two cells where the ring closes should change. A collective adds up the differences from that known answer.' + code('cpp', mpi)]],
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
  intuition: 'Sixteen people share a large field. You could give each a long, thin strip or a square plot. The areas can be equal, but the strips have far more fence.\n\nWhen a grid is shared between processes, the fence is where values must be sent at every step. So the shape of each part matters as well as its size.',
  concepts: [
    ['Count internal interfaces and directions', String.raw`Cut an $N\times N$ grid into $p_x$ columns and $p_y$ rows of equal blocks. The number of ranks is $p=p_xp_y$, and $N$ is the number of cells along one side.

That makes $p_x-1$ upright cuts and $p_y-1$ level cuts, and each cut is $N$ cells long. Values cross every cut in both directions. If the update looks $w$ cells away, then $w$ layers must be sent. This $w$ is the halo width, and a block must be at least that wide. The total is

$$
H=2Nw[(p_x-1)+(p_y-1)].
$$

$H$ counts the values sent in one exchange. Multiply it by the bytes per value to get the size of the data. Corner values are left out.

In a **periodic** grid, the last cell is next to the first, as on a ring. This adds one more cut in each direction that has been divided. A direction that is not divided needs no message, because the rank already owns both ends.`],
    ['Evaluate time on the critical rank', 'Sending a message takes a fixed time to start, plus time for each byte. Blocks send fewer bytes than strips, but they have more neighbours and so more messages to start. Which layout is faster depends on the machine and the size of the grid.\n\nDivide the same grid between more ranks and each block shrinks. Its area falls faster than its edge. The share of time spent on messages therefore grows, and extra ranks help less and less.\n\nIn three dimensions, there are three common shapes. A **slab** is cut in one direction, a **pencil** in two and a **block** in three. Always state the real size of each part along with its name.'],
    ['Distribute work and traffic together', 'Equal areas do not always mean equal work. If only wet cells need calculating and most of them lie along a river, a few ranks have most of the work. The others finish early and wait.\n\nCount the active cells, or measure the time for each rank. Compare the longest time with the middle one, the median. You can then give busy areas smaller blocks. The new shapes may have longer edges, and moving the data takes time, so check that the change pays for itself.\n\nIf the grid does not divide evenly, count the length of each cut separately. After moving cells between ranks, check that every value still has its correct position in the output.'],
  ],
  conceptFigures: {'Count internal interfaces and directions': 'strips-or-blocks', 'Evaluate time on the critical rank': 'many-small-messages', 'Distribute work and traffic together': 'wet-and-dry'},
  lab: 'domain-halos',
  labPrompt: 'Start with 16 slabs, which send 30,720 values. Choose square blocks. The number falls to 12,288, but the messages rise from 30 to 48. Then try a halo 4 cells wide.',
  labModelNote: 'All blocks are equal, each value takes 8 bytes and corners are left out. The lab counts values and messages. It does not predict a time.',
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
});

export const gpu = lesson({
  id: 'hpc-gpu-acceleration-offload',
  title: 'GPU offload, residency and fusion',
  summary: 'Account for launch and transfer time, reuse resident data and verify that a device actually ran.',
  minutes: 45,
  prerequisites: [architecture.id, threads.id],
  outcome: 'Compare separate and resident data regions and design a controlled measurement for an accelerated pipeline.',
  intuition: 'A specialist across town can finish your job in five minutes, but the drive takes an hour each way. One small job is not worth the trip. If you leave everything there for a week, the drive hardly matters.\n\nA GPU often has its own memory, so data must travel to it and back. This lesson counts those trips.',
  concepts: [
    ['Budget the full path', 'Sending work to a GPU is called **offload**. The computer that sends it is the **host**, and the GPU is the **device**. The total time has several parts:\n\n- copying the inputs to the device\n- starting the work, called a launch\n- the calculation itself\n- copying the results back.\n\nIf they happen one after another, add them up. Time the whole path, from before the first copy to after the last.\n\nThe best cure for slow copying is to do less of it. Keep the data on the device for many steps, and bring back only the results you need. Copies can sometimes run while the device is calculating, if neither touches the same data.'],
    ['Amortise traffic and examine occupancy', 'Suppose step A writes a temporary array and step B reads it. **Fusion** joins the two steps, so that A hands each value straight to B. The temporary array never goes to the device’s main memory, and there is one launch instead of two.\n\nA larger kernel can have a cost. Each group of threads needs more **registers**, the small, very fast stores beside the arithmetic units. Fewer groups then fit at once. On NVIDIA devices, **occupancy** is the number of warps resident on a multiprocessor as a share of the most it can hold.\n\nHigh occupancy is not the goal in itself. Fewer groups that wait less can finish sooner. Compare measured times.'],
    ['Express the same lifetime in different APIs', 'Several tools can describe this work.\n\n- **OpenMP** marks loops for the device, and `target data` says how long an array stays there.\n- **CUDA** is NVIDIA’s own system. You reserve device memory and launch kernels yourself, or let the system move the data.\n- **SYCL** is an open C++ standard. You put work in a queue, and it works out what must wait for what.\n\nWhichever you use, answer the same questions. Where do the data live, who may change them, and when is a result ready?\n\nCheck that the work really ran on the device. Some programs quietly run on the host if no device is found. The answer can be correct, but the timing tells you nothing about the GPU.'],
  ],
  figureAfter: 'Budget the full path',
  conceptFigures: {'Budget the full path': 'worth-the-trip', 'Amortise traffic and examine occupancy': 'one-pass-or-two'},
  lab: 'offload-budget',
  labPrompt: 'At 10 passes, copying every time makes the GPU slower than the CPU. Tick “Keep the field on the device”. The copying falls from 40 ms to 4 ms, and the GPU wins. Then lower the passes to 1.',
  labModelNote: 'The speeds are made up for an example system. The link carries 12 GB/s, and the device does the calculation 20 times as fast as the CPU. Copies, launches and calculation follow one another.',
  examples: [['Keep both stages in a single device data region', 'Save as offload.cpp. Compile it with OpenMP switched on. On a machine with a suitable GPU, add the compiler’s settings for that device.\n\nOne data region covers both launches, so the arrays are copied once. The temporary array `t` exists only on the device.\n\nTo see what extra copies cost, give each launch its own region. Then `t` must be copied out of the first region with `map(from: t[0:n])` and into the second with `map(to: t[0:n])`. After that, join the two loops into one, so `t` is not needed at all.\n\nSet `OMP_TARGET_OFFLOAD=MANDATORY` to make the program stop if it cannot use the device. Confirm with a profiler that it ran there.' + code('cpp', target)]],
  questions: [
    ['For the supplied two-stage kernel, compare split and resident data regions. Assume each split region moves 48 MB across a 12 GB/s link, while a shared region moves 48 MB total. Launch and kernel times match. What changes?', 'The traffic term falls from 8 ms to 4 ms. Both variants still launch two kernels. Compare the outputs first, then time the copying and the calculation separately. [Review the offload crossover in Concurrency](#course/concurrency-parallel-programming/conc-gpu-simt-architecture).'],
    ['Fusion cuts bytes and lowers occupancy. Which evidence decides whether to adopt it?', 'Check that both versions give the same answer. Then time the kernel and the whole job at the sizes you really use, and measure the bytes moved. Fewer bytes can win even with fewer groups active. But if the joined kernel needs more registers than there are, values are pushed out to slower memory, and the saving can disappear.'],
  ],
  takeaways: 'Report the copying time and the total time, and check that the work ran on the device. Occupancy tells you how full the device is, not how fast the job is.',
  sourceKeys: ['openmp52', 'nvidia', 'sycl'],
  checks: [
    ['Which intervention targets repeated link transfers of unchanged state?', ['Increase the host timestamp precision', 'Keep the state resident across kernels', 'Increase the number of copies'], 1, 'Persistent device storage amortises transfers. Timestamp precision and extra copies leave the source of traffic in place.'],
    ['Which result establishes accelerator execution?', ['A correct result in host fallback mode', 'Successful compilation with standard OpenMP', 'Device placement confirmed in the run’s trace'], 2, 'The trace identifies the execution target. Successful source compilation and correct host results do not establish device execution.'],
  ],
});
