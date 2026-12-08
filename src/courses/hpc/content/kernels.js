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
  intuition: 'A transpose reads its source row by row. Each destination write lands in a different row, so improving one address stream can scatter the other.',
  concepts: [
    ['Follow the cache lines', 'A cache **hit** means the requested block of bytes is already nearby in the cache. A **miss** means the processor must fetch it from a slower level. Spatial locality means accesses to neighbouring addresses in a short span. Temporal locality means revisiting an address or line before eviction. In a fully associative toy cache, any slot may hold any line. A **least recently used** (LRU) policy evicts the line whose last access is oldest. A direct-mapped cache sends each line to exactly one slot, so conflicting lines can evict each other even when free space remains elsewhere. Actual processors use other policies and multiple levels.'],
    ['Work on a footprint that fits', 'A **tile** is a small rectangular group of operations. In transpose, a tile exposes reuse of destination lines over several input rows before jumping to the next region. In matrix multiplication, tiles reuse sections of both inputs across several output values. For three 32 × 32 binary64 tiles the ideal active payload is 24,576 B, before line alignment and other state. A nominal 32 KiB cache leaves limited room for conflicts or additional data. Try several tile sizes and include partial tiles so correctness holds on nonmultiples of the block size.'],
    ['Distinguish array syntax and instruction lanes', 'NumPy vectorisation moves a loop into compiled code. Single instruction, multiple data (**SIMD**) instructions compute several values in hardware lanes at once. The first can enable the second, and their benefits can be measured separately. Aliasing, a loop-carried dependency, a strided gather or branches may limit hardware lanes. Inspect the compiler vectorisation report and verify identical outputs within the numerical budget. Fusing two array operations in a compiled loop can avoid a write and read of an intermediate even when each original operation was already vectorised.'],
  ],
  lab: 'cache-stride',
  labPrompt: 'Jump to the end of the row and column sweeps. Select the tiled sweep and step around access 5. Try eight cache lines and compare the column sweep again.',
  labModelNote: 'The trace reads an aligned 8 × 8 row-major array. It has demand loads, a cold start and a selectable cache mapping. A toy miss count illustrates locality without modelling hardware timings.',
  examples: [['Compare a wide transpose with a bounded tile', 'Compile transpose.cpp with `c++ -std=c++20 -O3 transpose.cpp -o transpose`. The wide tile visits the whole source row before progressing. The 32 × 32 tile brings destination reuse closer together. Compare repeated runs on the same machine and alternate order for a more controlled comparison. With GCC, `-fopt-info-vec` reports optimised loops. The assertions after each timing check every index, including partial edge tiles.' + code('cpp', transpose)]],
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
  illustration: false,
});

export const libraries = lesson({
  id: 'hpc-blas-lapack-concepts',
  title: 'BLAS levels and LAPACK implementations',
  summary: 'Identify vector, matrix–vector and matrix–matrix work and use tested library kernels.',
  minutes: 40,
  prerequisites: [locality.id, sparse.id],
  outcome: 'Choose a library operation, estimate its data reuse and check a solve against a known result.',
  intuition: 'A calibration programme must apply the same operator to several input columns. Batching them can let each fetched coefficient contribute to several results.',
  concepts: [
    ['Follow reuse across BLAS levels', 'Basic Linear Algebra Subprograms (**BLAS**) level 1 operates on vectors, such as the dot product. A dot product uses roughly two FLOPs and streams 16 B for each pair of binary64 values if neither is cached. Level 2 includes matrix–vector products. With a reusable input vector, the dominant matrix traffic for a large dense matrix remains about 8 B per entry for two FLOPs. Both intensities stay of constant order as the problem grows. Level 3 includes matrix–matrix multiplication. Blocking lets reused input blocks contribute to many output entries while resident in cache.'],
    ['Calculate an ideal data budget', 'The double-precision general matrix multiply (**DGEMM**) computes a scaled product and optionally adds a scaled existing output. For square matrices of side $N$ and an overwrite, assuming two reads of size $8N^2$ B (one per input) and one write of size $8N^2$ B, the ideal intensity is $2N^3/(24N^2)=N/12$ FLOP/B. This is a compulsory-payload estimate. Cache capacity can force reloads, and write allocation can add traffic. Real intensity at a named boundary comes from measured traffic or a justified memory-access model.'],
    ['Factor and solve with explicit contracts', 'The Linear Algebra Package (**LAPACK**) provides factorisations, solves and related dense operations. Blocked routines can use level-3 BLAS for large updates. Solve a square full-rank system directly or factor once for repeated right-hand sides. Forming an explicit inverse adds work and an extra rounding path. Verify a known solution and report a residual, the discrepancy when the computed solution is substituted into the system. A small residual can coexist with larger solution error for an ill-conditioned matrix. Benchmark with the actual library backend and thread settings, especially in a job that already uses several ranks.'],
  ],
  figureAfter: 'Follow reuse across BLAS levels',
  examples: [['Batch two right-hand sides', 'A Python triple loop pays dispatch and misses the backend’s blocked kernels. NumPy’s `@` expresses a matrix product, and `solve` invokes a LAPACK solve for the two columns together. The right-hand sides below are independently specified. Verify both the multiply and solve, and inspect the configured backend before interpreting timings.' + code('python', blas)]],
  questions: [
    ['What is the ideal overwrite intensity of a binary64 768 × 768 DGEMM?', 'The operation count is about $2(768)^3$ FLOPs and the payload is $24(768)^2$ B. The ratio is $768/12=64$ FLOP/B. Reload and write-allocate traffic can lower the measured value.'],
    ['A library call copies a strided operand before multiplying. How would you decide whether to prepack it?', 'Measure the copy and kernel separately and time the complete sequence. If many calls can share one packed input, compare total cost across that reuse count. Validate the output and budget the extra live storage.'],
  ],
  takeaways: 'Batch reuse when the mathematics permits it. State the byte boundary and identify the numerical library actually used.',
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
  intuition: 'A single irregular sensor trajectory and a million independent temperature cells have very different ways to use the same silicon budget.',
  concepts: [
    ['Latency, throughput and hardware lanes', 'A central processing unit (**CPU**) often invests in large caches, prediction and out-of-order issue to keep an instruction stream moving through irregular work. Several hardware lanes may execute the same instruction on distinct elements using single instruction, multiple data (SIMD). A graphics processing unit (**GPU**) often invests more heavily in parallel arithmetic and memory throughput. Under single instruction, multiple threads (**SIMT**), a group of logical threads issues work together. NVIDIA calls this group a warp and the execution resource that hosts warps a streaming multiprocessor (**SM**). Many runnable warps can hide memory latency by letting another warp issue while one waits.'],
    ['Know which addresses travel together', 'When neighbouring GPU threads read neighbouring addresses, the hardware can often fetch their data together. This is **coalescing**. A scattered sparse gather can fetch more transactions than a contiguous stencil load. **Divergence** occurs when lanes in a group take different paths. Managing both paths reduces the useful active lanes per issued instruction. High-bandwidth memory (**HBM**) supplies high aggregate bandwidth on some accelerators. Each GPU still has its own caches, registers and on-chip shared memory. Measure the affected level and include bytes that cross the host-to-device link for discrete devices.'],
    ['Use the workload as the hardware specification', 'A short serial recurrence needs low dependency latency and may favour a CPU. A large regular resident grid offers many independent updates. Sparse iteration can be limited by memory access or reductions on either architecture. Dense products have enough reuse to benefit from tuned libraries on both. Compare like precision and tolerances, record input size, and account for startup and transfers. A good device match can change with batch size even when the kernel itself is unchanged.'],
  ],
  figureAfter: 'Latency, throughput and hardware lanes',
  examples: [['Sort four candidate kernels', 'A 100-element recurrence with per-step branching favours a CPU baseline. A large resident stencil merits a GPU bandwidth test. An irregular SpMV merits measuring coalescing, cache reuse and format-conversion cost before changing hardware. A large dense binary64 product merits comparing tuned libraries and each device’s sustained binary64 rate. A product’s advertised lower-precision rate does not establish its binary64 rate.']],
  questions: [
    ['Half of a warp follows path A and half follows a different path B. Both paths require the same number of issue slots. What happens in the simplified model?', 'If instructions for the paths issue separately, half the lanes are active during each path, or about 50% useful lane activity for that branch region. This reasoning excludes predication changes, reconvergence and differences in instruction mix.'],
    ['Why might a CPU beat a faster discrete accelerator for one tiny input?', 'Fixed launch and transfer costs can dominate total time. Benchmark several input sizes, plus a resident batched case if deployment permits it.'],
  ],
  takeaways: 'Inspect dependencies, data residency, lane activity and precision before selecting a target.',
  sourceKeys: ['architecture', 'parallel', 'nvidia'],
  checks: [
    ['What change most directly improves coalescing for one memory access?', ['Adjacent lanes request adjacent elements', 'Each lane executes more unrelated arithmetic', 'Every lane uses a different control path'], 0, 'The transaction pattern depends on addresses issued together. More arithmetic or divergent branches do not make scattered addresses adjacent.'],
    ['Which comparison can justify replacing a CPU forecast with a discrete GPU forecast?', ['Published peak rates at each device’s fastest precision', 'End-to-end times for matching verified cases', 'The smallest measured kernel launch in either implementation'], 1, 'A matched verified end-to-end test includes transfers, startup and equivalent arithmetic. Peak and launch rates describe narrower properties.'],
  ],
});
