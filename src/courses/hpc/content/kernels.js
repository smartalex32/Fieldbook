import { lesson } from './lesson.js';
import { dense, sparse } from './foundations.js';
import { code, transpose, blas } from './examples.js';

export const locality = lesson({
  id: 'hpc-vectorization-cache-locality',
  title: 'Vectorisation, cache blocking and locality',
  summary: 'Change a strided traversal into reusable tiles and verify what the compiler vectorises.',
  minutes: 45,
  prerequisites: [dense.id],
  outcome: 'Use a line trace and a tiled transpose to justify a layout or loop transformation.',
  intuition: 'Imagine that every book you ask a library for arrives with the next three books on the shelf. If you read the shelf in order, three of every four books are already on your desk. If you jump from shelf to shelf, you wait each time and use one book from each delivery.\n\nA processor reads memory in the same way. This lesson counts those deliveries.',
  concepts: [
    ['Follow the cache lines', 'A cache **hit** means the value you want is already in the cache. A **miss** means its whole line must be fetched from slower memory.\n\nPrograms get hits for two reasons. **Spatial locality** means reading values that lie close together, so one line serves several reads. **Temporal locality** means using a value again soon, before its line has been pushed out.\n\nA cache is small, so a new line often has to replace an old one. One rule is **least recently used** (LRU): throw out the line that has gone unused for longest. In a **fully associative** cache, a line may go in any place. In a **direct-mapped** cache, each line has exactly one place. Two lines that share a place then push each other out, even if the rest of the cache is empty. Real processors have several levels of cache and rules between these two.'],
    ['Work on a footprint that fits', 'A **tile** is a small block of the work that you finish before moving to the next block. The arithmetic stays the same. Only the order changes.\n\nTake a transpose, which writes rows into columns. Reading along a row means writing to a different row each time. With tiles, you return to the same few output lines while they are still in the cache.\n\nChoose the tile so that everything it touches fits. Three tiles of 32 × 32 binary64 values take 24,576 B. A cache of 32 KiB, which is 32,768 B, can just hold them with a little room to spare. Try several sizes, because other data also need space. Test a grid that is not a multiple of the tile size, so that the smaller tiles at the edge are checked too.'],
    ['Distinguish array syntax and instruction lanes', 'The word “vectorise” is used for two things.\n\nIn NumPy, it means writing one expression for a whole array, so the loop runs in fast compiled code. Inside the processor, it means single instruction, multiple data (**SIMD**). One instruction then works on several values at once, side by side in hardware **lanes**. The first often makes the second possible, but they are separate gains.\n\nSome loops cannot use lanes easily. Perhaps each step needs the result of the one before. Perhaps the values are scattered in memory, or two names may refer to the same memory. The compiler can report which loops it vectorised and why it gave up on others.\n\nJoining two loops into one is another gain. It can avoid writing a temporary array and reading it back. Always check that the output still agrees within your limit.'],
  ],
  conceptFigures: {'Follow the cache lines': 'one-miss-three-hits', 'Work on a footprint that fits': 'three-walks', 'Distinguish array syntax and instruction lanes': 'several-lanes'},
  lab: 'cache-stride',
  labPrompt: 'Press “Jump to end” for the row-major loop. Three reads in four are hits. Choose “Column-major” and jump again. Now there are none. Give the cache eight lines, jump again, and the hits come back.',
  labModelNote: 'The array is 8 × 8 with four numbers to a line, and the cache starts empty. The lab counts hits and misses only. It does not predict times.',
  examples: [['Compare a wide transpose with a bounded tile', 'Compile transpose.cpp with `c++ -std=c++20 -O3 transpose.cpp -o transpose`. The wide tile covers a whole row before it moves on. The 32 × 32 tile returns to the same output lines sooner.\n\nRun both several times on the same machine, and change which one goes first. With the GCC compiler, `-fopt-info-vec` lists the loops it vectorised. After each timing, the program checks every value, including those in the smaller tiles at the edge.' + code('cpp', transpose)]],
  questions: [
    ['The line holds four elements. What is the hit rate of a cold contiguous traversal of 64 aligned doubles in the toy model?', 'There are $64/4=16$ line loads and $64-16=48$ hits. The hit fraction is $48/64=0.75$. This counts demand accesses starting at a line boundary.'],
    ['A tiled run improves elapsed time while the compiler reports no SIMD in the copy loop. What is a plausible cause?', 'The tile can reuse destination lines before eviction with exactly the same scalar arithmetic. Confirm by testing sizes and, where available, memory or cache events. Elapsed time alone does not isolate the cause.'],
  ],
  takeaways: 'Measure the whole access pattern. Tiling can improve reuse independently of SIMD.',
  sourceKeys: ['architecture', 'numpy', 'views'],
  checks: [
    ['What causes two lines to evict each other while other direct-mapped slots are empty?', ['Their addresses select the same slot', 'Both lines have zero-valued entries', 'Their elements use identical data types'], 0, 'Slot mapping is an address property. Contents and element types do not select a slot.'],
    ['What makes a vectorised NumPy expression expensive at scale?', ['Every compiled loop must use one lane', 'Chained operations can materialise temporary arrays', 'Compiled loops always read Python objects per element'], 1, 'Intermediate arrays can add full passes even when loops use hardware lanes and compiled numeric element types.'],
  ],
});

export const libraries = lesson({
  id: 'hpc-blas-lapack-concepts',
  title: 'BLAS levels and LAPACK implementations',
  summary: 'Identify vector, matrix–vector and matrix–matrix work and use tested library kernels.',
  minutes: 40,
  prerequisites: [locality.id, sparse.id],
  outcome: 'Choose a library operation, estimate its data reuse and check a solve against a known result.',
  intuition: 'You have a large table of numbers and a hundred lists to multiply by it. If you take the lists one at a time, the whole table travels from memory a hundred times. If you take them together, each number that arrives can be used for many lists before it leaves.\n\nReady-made libraries are built around this idea. This lesson shows which jobs gain from it.',
  concepts: [
    ['Follow reuse across BLAS levels', 'Basic Linear Algebra Subprograms (**BLAS**) is a standard set of routines for vectors and matrices. They come in three levels.\n\n- **Level 1** works on vectors. A dot product multiplies two lists pair by pair and adds the results. Each pair brings 2 operations and 16 B.\n- **Level 2** multiplies a matrix by a vector. Each 8-byte matrix entry is used once, for 2 operations.\n- **Level 3** multiplies a matrix by a matrix. Each entry is used for many outputs.\n\nAt levels 1 and 2, the work done for each byte stays about the same however large the problem is. At level 3 it can grow with the size, as long as the program works in blocks that stay in the cache.'],
    ['Calculate an ideal data budget', 'The routine **DGEMM** multiplies two binary64 matrices. The name stands for double-precision general matrix multiply.\n\nTake square matrices with $N$ rows and columns. Reading both inputs once and writing the result once, over whatever was there, moves $3\\times 8N^2=24N^2$ bytes. The work is about $2N^3$ operations. So the best possible ratio is $2N^3/(24N^2)=N/12$ operations for each byte.\n\nThis assumes that every value is fetched only once. A real cache is too small for that, so parts are fetched again. Some processors also read a line before they write to it. For the true ratio, measure the traffic.'],
    ['Factor and solve with explicit contracts', 'The Linear Algebra Package (**LAPACK**) solves systems of equations. It first splits the matrix into simpler parts, called **factors**. The large updates in that step can use fast level 3 routines.\n\nIf you have many right-hand sides for one matrix, factor it once and reuse the factors. Do not work out the inverse matrix just to multiply by it. That takes more work and rounds more often.\n\nTo check an answer, put it back into the equations. What is left over is the **residual**. A small residual is a good sign, but not proof. In an **ill-conditioned** system, the equations are so alike that quite different answers almost fit. Test with a problem whose answer you already know.\n\nWhen you time a library, note which one is really running and how many threads it uses. This matters most when your program already runs in several copies.'],
  ],
  figureAfter: 'Follow reuse across BLAS levels',
  conceptFigures: {'Calculate an ideal data budget': 'work-per-byte', 'Factor and solve with explicit contracts': 'nearly-parallel'},
  lab: 'blocked-multiply',
  labPrompt: 'With 64 lines of cache, move the tile side from 1 to 32. The best size is 8, the largest for which three tiles fit. Then shrink the cache to 16 lines. Tiles of 8 no longer fit together, and 4 becomes the best.',
  labModelNote: 'A 32 × 32 multiplication, traced read by read through a small cache with four numbers to a line that drops the least recently used line. A real library uses several cache levels at once.',
  examples: [['Batch two right-hand sides', 'Three nested loops in Python would be slow, because Python handles every number separately. NumPy’s `@` calls a library to multiply matrices, and `solve` calls LAPACK for both columns together.\n\nThe expected answers are written out separately, so the program can check both the product and the solution. Before you trust a timing, find out which library your NumPy uses.' + code('python', blas)]],
  questions: [
    ['What is the ideal overwrite intensity of a binary64 768 × 768 DGEMM?', 'The operation count is about $2(768)^3$ FLOPs and the payload is $24(768)^2$ B. The ratio is $768/12=64$ FLOP/B. Extra traffic, such as fetching a line twice or reading it before it is written, can lower the measured value.'],
    ['A library call copies a strided operand before multiplying. How would you decide whether to make one tidy copy yourself beforehand?', 'Time the copy, the multiplication and the whole sequence. If many calls can use one tidy copy, compare the total time with and without it for that number of calls. Check that the answers agree, and that there is room in memory for the copy.'],
  ],
  takeaways: 'Do several columns at once when the problem allows it. Say which bytes you counted and which library really ran.',
  sourceKeys: ['linear', 'blas', 'matmul', 'solve'],
  checks: [
    ['Which operation typically offers the most coefficient reuse on large dense inputs?', ['Vector dot product', 'One dense matrix–vector product', 'Blocked dense matrix–matrix product'], 2, 'Both matrix operands can be reused within tiles across several outputs. A single dot streams vectors and one matrix–vector multiply uses each matrix entry once.'],
    ['What should you keep when new right-hand sides repeatedly use the same dense coefficient matrix?', ['Reusable factors', 'One old solution vector only', 'Every intermediate product from every previous solve'], 0, 'A compatible factorisation amortises the cost of decomposition. A previous solution alone does not encode the inverse action, and retaining every intermediate adds storage.'],
  ],
});

export const architecture = lesson({
  id: 'hpc-cpu-gpu-simd-architectures',
  title: 'CPU and GPU execution resources',
  summary: 'Match scientific work to CPU vector lanes or GPU thread groups using data movement and dependency evidence.',
  minutes: 35,
  prerequisites: [libraries.id],
  outcome: 'Predict which hardware comparison is worth measuring for a specified kernel.',
  intuition: 'One job is a long chain in which every step needs the one before. Another is a million cells that can all be updated separately. A few quick workers suit the first job. A crowd of simple workers suits the second.\n\nThat is roughly the difference between the two kinds of processor in this lesson.',
  concepts: [
    ['Latency, throughput and hardware lanes', '**Latency** is how long one thing takes. **Throughput** is how much gets done each second. Hardware can favour either.\n\nA central processing unit (**CPU**) has a few cores built to finish each step quickly. It has large caches, and it guesses what comes next so that it rarely stands idle. Each core also has several SIMD lanes.\n\nA graphics processing unit (**GPU**) spends more of its space on arithmetic. Many threads run in groups that carry out the same instruction together. This is called single instruction, multiple threads (**SIMT**). NVIDIA calls such a group a **warp**, and calls the unit that runs warps a streaming multiprocessor (**SM**). When one warp waits for memory, another can run, so the waiting is hidden.'],
    ['Know which addresses travel together', 'Memory sends data to a GPU in blocks. If neighbouring threads ask for neighbouring values, one block can serve them all. This is called **coalescing**. If the addresses are scattered, many blocks travel and most of what they carry is not used.\n\nA second loss comes from branches. When some threads in a group take one path and the rest take another, the group runs both paths in turn. Each thread waits while the other path runs. This is called **divergence**.\n\nSome GPUs have very fast memory called high-bandwidth memory (**HBM**). It does not help with data that still sit in the computer’s main memory. Count the bytes that cross the link between the two as well.'],
    ['Use the workload as the hardware specification', 'Start from the work, not from the machine.\n\n- A short chain of dependent steps suits a CPU.\n- A large, regular grid that stays in the device’s memory suits a GPU.\n- A sparse matrix may be held back by its memory accesses on either one.\n- A large dense product runs well on both with a good library.\n\nWhen you compare them, use the same number size and the same error limit. Include start-up and copying. Try several problem sizes, because the winner can change with the size alone.'],
  ],
  figureAfter: 'Latency, throughput and hardware lanes',
  conceptFigures: {'Know which addresses travel together': ['together-or-apart', 'two-paths']},
  lab: 'lane-branches',
  labPrompt: 'Set “Lanes that take path B” to 0, then to 1. The group now needs 8 instructions instead of 4, even though only one lane is different. Then make path B longer and watch the other seven lanes wait.',
  labModelNote: 'Path A is 4 instructions long. The lab assumes that the group runs the two paths one after the other. It leaves out ways that real hardware can shorten a branch.',
  examples: [['Sort four candidate kernels', '- **A chain of 100 dependent steps, with a branch in each.** Start with a CPU.\n- **A large grid update whose data stay on the device.** Test it on a GPU, and measure the memory speed.\n- **An irregular sparse product (SpMV).** Before you change the hardware, measure how scattered the reads are and what it costs to change the format.\n- **A large dense binary64 product.** Compare good libraries on both. Use the binary64 speed of each device, because the advertised speed may be for smaller numbers.']],
  questions: [
    ['Half of a warp follows path A and half follows a different path B. Both paths need the same number of instructions. What happens in the simplified model?', 'The group runs path A and then path B, so half of the lanes work in each turn. About 50% of the lane time in the branch is useful. This simple model leaves out the ways that real hardware can shorten a branch.'],
    ['Why might a CPU beat a faster discrete accelerator for one tiny input?', 'Starting the kernel and copying the data take time however small the input is, and here they can take most of it. Time several input sizes. If the real job allows it, also time many inputs together with the data kept on the device.'],
  ],
  takeaways: 'Before you choose a chip, check which steps must wait for others, where the data live, how many lanes do useful work and how many digits you need.',
  sourceKeys: ['architecture', 'parallel', 'nvidia'],
  checks: [
    ['What change most directly improves coalescing for one memory access?', ['Adjacent lanes request adjacent elements', 'Each lane executes more unrelated arithmetic', 'Every lane uses a different control path'], 0, 'The transaction pattern depends on addresses issued together. More arithmetic or divergent branches do not make scattered addresses adjacent.'],
    ['Which comparison can justify replacing a CPU forecast with a discrete GPU forecast?', ['Published peak rates at each device’s fastest precision', 'End-to-end times for matching verified cases', 'The smallest measured kernel launch in either implementation'], 1, 'A matched verified end-to-end test includes transfers, startup and equivalent arithmetic. Peak and launch rates describe narrower properties.'],
  ],
});
