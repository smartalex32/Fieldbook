import { lesson } from './lesson.js';
import { code, profile, precision, strides } from './examples.js';

export const workflows = lesson({
  id: 'hpc-scientific-workflows-models',
  title: 'From physical model to measured kernel',
  summary: 'Turn a scientific question into a discrete calculation with a reference result and a timing budget.',
  minutes: 35,
  outcome: 'Specify a discrete kernel, two correctness invariants and a timing boundary for a temperature forecast.',
  intuition: 'A Cascade Basin team wants to see how a synthetic warm patch spreads. A fine grid can look convincing while the program silently advances the wrong boundary cells.',
  concepts: [
    ['Four contracts in one run', 'A **physical model** states which processes the equations represent. Here diffusion spreads heat through a simplified uniform medium. **Discretisation** replaces a continuous field with values at specified grid locations and times. A **solver** computes those values and uses a **kernel**, a small repeated calculation such as updating one grid step. The output contract gives arrays physical units, coordinates and timestamps so a downstream reader can interpret them.\n\nWrite these contracts separately. More cells can reduce approximation error under the chosen method. Prescribe the input, boundary and output before comparing implementations. Establish field credibility separately using observations and the intended use.'],
    ['One step as an executable specification', String.raw`On a uniform line of cells with fixed endpoints, a three-point **stencil** combines the old cell and its neighbours. One illustrative update is

$$
u_i^{n+1}=u_i^n+r(u_{i-1}^n-2u_i^n+u_{i+1}^n),\qquad r=D\Delta t/h^2.
$$

Here $u_i^n$ is temperature in kelvins at cell index $i$ and timestep index $n$, $r$ is dimensionless, $D$ is diffusivity in m²/s, $\Delta t$ is the timestep in seconds and $h$ is cell spacing in metres. Use $r=1/8$ here, with all three weights nonnegative. A constant field must stay constant and the two prescribed endpoint values must stay fixed. Two buffers preserve the old state throughout a step. An in-place left-to-right update gives later cells neighbours from different times.`],
    ['Measure what could change the decision', 'Separate setup, stepping and output. A **profile** assigns cost to code or phases, while a benchmark times a specified workload under repeatable conditions. Start with a warm-up run, keep inputs identical, and repeat timings with a monotonic wall clock. Preserve raw samples and report a median and spread. Exclude plotting and input generation from a kernel timer and report these costs independently when judging turnaround. Check the outputs on the same case before timing. A tiny exact test often catches a one-cell offset faster than inspecting a million-point plot.'],
  ],
  figureAfter: 'Four contracts in one run',
  examples: [['Replace per-cell Python dispatch', 'Save as step.py and run with Python and NumPy. Each call includes allocation and copying. The sliced implementation moves the loop into NumPy, with temporary arrays for the expression. Profile a longer run with the Python 3.14 command `python -m cProfile -s cumulative step.py` to identify hot functions. Use the unprofiled timings for comparisons.' + code('python', profile)]],
  questions: [
    ['The old values around a cell are 280, 288 and 280 K. With r = 1/8, what is its new value?', 'The discrete difference is $280 - 2(288) + 280 = -16$ K. The increment is $-16/8 = -2$ K, so the new value is **286 K**. The old neighbours remain the inputs for the entire step.'],
    ['A 90 s run spends 60 s writing results and 30 s stepping. What happens if stepping becomes three times as fast?', 'Stepping falls to 10 s and writing stays at 60 s. The run now takes 70 s, for an end-to-end speedup of $90/70 \\approx 1.29$. The stage timings determine which optimisation changes turnaround.'],
  ],
  takeaways: 'Freeze the discrete calculation, use a small known result, then measure comparable phases.',
  sourceKeys: ['pde', 'profiling'],
  checks: [
    ['Which test isolates a one-step indexing error?', ['Compare to last month’s field observation', 'Compare with a hand-updated three-cell field', 'Compare output file sizes across two runs'], 1, 'A hand calculation tests the discrete implementation directly. Observations mix modelling and implementation error, and file size cannot reveal an incorrect index.'],
    ['The output stage dominates turnaround. Which experiment tests a relevant change?', ['Time a different grid without a baseline', 'Time the compute loop at a lower precision only', 'Hold the grid fixed and time a different output layout'], 2, 'A matched output-layout trial isolates the dominant stage. Changing the grid changes the workload, and compute-only timing omits the dominant cost.'],
  ],
});

export const floatingPoint = lesson({
  id: 'hpc-floating-point-reproducibility',
  title: 'Floating-point precision and reproducible results',
  summary: 'Trace rounding through reduction trees and set an explicit reproducibility target.',
  minutes: 40,
  prerequisites: [workflows.id],
  outcome: 'Explain a reduction discrepancy and choose a precision and validation strategy for a repeated scientific calculation.',
  intuition: 'Two runs of a temperature solver agree at every plotted pixel, yet the summed diagnostic differs in its last digits after changing the thread count.',
  concepts: [
    ['Where the small contribution goes', 'A floating-point number stores a finite number of significant bits. For IEEE binary32, 24 significant bits including the leading bit give a spacing of 8 around $10^8$. Adding 1 to $10^8$ rounds back to $10^8$ under round-to-nearest, so $(10^8+1)-10^8$ evaluates to 0. Adding the opposite large numbers first leaves 1. An exact rearrangement of real numbers can change a finite-precision result.\n\n**Cancellation** occurs when subtracting close values. For nearby values already rounded to the available precision, the subtraction itself may be exact, yet the difference retains very few reliable digits relative to its magnitude. If two temperatures carry errors near 0.01 K, a difference of 0.002 K deserves an error bound before interpretation.'],
    ['Match the reduction strategy to the claim', 'A **reduction** combines many values into one. Thread or rank partitions create partial sums and combine them in a tree. Floating-point addition is non-associative, so a different tree can change the bits. A fixed partition and tree help repeat a run on a locked configuration. Cross-platform bitwise identity also requires controlling input conversion, instruction choices, rounding and software. A fused multiply-add rounds once, while separate multiply and add instructions round twice.\n\nCompensated summation carries an estimate of the low bits lost when each term is added. Kahan summation reduces typical accumulation error when the compiler preserves its operations and can still miss contributions on some streams. Pairwise tree summation is easy to parallelise and reduces addition depth. Validate each strategy against a more accurate independent sum.'],
    ['Build a mixed-precision budget', 'Mixed precision assigns different widths to storage and operations. Storing binary32 instead of binary64 halves field payload bytes. A binary64 accumulator can reduce subsequent rounding and is limited by the precision of its inputs. Keep a binary64 reference, test a typical field and a case with small perturbations on a large background, and compare application observables with fixed absolute and relative tolerances. Near zero, an absolute tolerance has physical meaning where a pure relative test can become meaningless. Record compiler reassociation flags, library builds and worker counts with the result.'],
  ],
  figureAfter: 'Where the small contribution goes',
  examples: [['Measure order sensitivity and compensation', 'In the first experiment each rounding occurs in the chosen NumPy dtype. The second uses Python binary64 and ten unit increments. An explicit loop keeps the naive ordering visible, and the independent reference uses a more accurate library sum.' + code('python', precision)]],
  questions: [
    ['A binary32 input rounded to 100,000,000 actually represented 100,000,001 in the source. Can summing it in binary64 recover the missing unit?', 'The stored binary32 value lies exactly at 100,000,000. Converting that value to binary64 preserves it exactly. To recover the unit, retain source precision before storage or store a smaller offset measured from a known baseline.'],
    ['A change reproducibly shifts a near-zero residual by 2 × 10⁻⁸ K and the science budget allows 10⁻⁶ K. How should you test it?', 'Use a near-zero absolute limit of $10^{-6}$ K and compare against an independently computed reference, including typical and adverse input cases. The observed shift is 2% of that allowance. Record the tested configurations and retain exact comparisons for quantities such as grid indices.'],
  ],
  takeaways: 'Define acceptable error before permitting reduction or precision changes. Preserve the execution configuration when exact repeatability matters.',
  sourceKeys: ['arithmetic', 'openmp52'],
  checks: [
    ['Which change can affect the bits of a race-free sum?', ['Reordering partial sums', 'Renaming a local variable', 'Printing the same stored bits twice'], 0, 'Rounding depends on the combination order. Local names and repeated inspection of unchanged bits leave the arithmetic intact.'],
    ['Where should you retain higher precision to preserve a tiny signal on a large background?', ['Only when formatting the final text', 'Only after the input has been rounded away', 'Before storing or subtracting the source values'], 2, 'Precision must preserve the signal before loss. Formatting and a wider accumulator cannot restore discarded input bits.'],
  ],
});

export const dense = lesson({
  id: 'hpc-complexity-dense-structures',
  title: 'Cost and layout of dense arrays',
  summary: 'Count work and storage independently and use byte strides to predict access order.',
  minutes: 35,
  prerequisites: [workflows.id],
  outcome: 'Calculate a dense array footprint and select the inner loop from the array’s strides.',
  intuition: 'Two arrays hold the same grid of samples. Traversing their displayed rows reads nearby addresses in one array and far-apart addresses in the other.',
  concepts: [
    ['Count the objects that grow', 'A **dense** array allocates a value at every logical coordinate. An $N$ by $N$ binary64 array needs $8N^2$ payload bytes, even when many values are zero. At $N=4096$, that is 134,217,728 B (128 MiB, with 1 MiB = $2^{20}$ B). Two time levels need 256 MiB before temporaries. A nearest-neighbour sweep performs a fixed amount of work per cell, so its work is $O(N^2)$. Square matrix multiplication by the ordinary triple loop performs roughly $2N^3$ floating-point operations (FLOPs) while holding $O(N^2)$ values. Work predicts growth and bytes predict capacity. Runtime also depends on execution and memory traffic.'],
    ['Use byte strides as the layout contract', 'A **stride** is the byte displacement when an index advances by one. With zero-based row index $i$ and column index $j$, the address offset is $i s_y+j s_x$, where $s_y$ and $s_x$ are the respective strides in bytes. A contiguous 3 × 4 binary64 row-major array has strides $(32,8)$ B. A column-major array of the same shape has $(8,24)$ B.\n\nC and Fortran native multidimensional arrays use row-major and column-major order, respectively. NumPy arrays can represent both and also noncontiguous slices. A **view** shares a data buffer and changes metadata such as shape and strides. A transpose can be a cheap view and still trigger a copy later when a downstream kernel needs contiguous storage.'],
    ['Allocate and traverse deliberately', 'Keep the smallest absolute stride in the fastest-varying loop if dependencies permit. Consecutive elements usually share **cache lines**, fixed-size blocks transferred through caches. For a 64 B line holding eight aligned binary64 values, one consecutive demand load can supply the next seven values. A strided access can use only one value from each line before eviction. Confirm the actual strides and alignment, and count conversion copies inside the end-to-end cost. For a small array that stays in cache, most stride differences will have much less effect.'],
  ],
  figureAfter: 'Use byte strides as the layout contract',
  examples: [['Inspect a NumPy layout', 'Basic slicing here produces a strided view and fancy indexing produces a copy. To benchmark traversal, compare sums along matching axes using both storage orders and a large input. A full-array sum alone can choose the physical iteration order internally.' + code('python', strides)]],
  questions: [
    ['A 3 × 4 binary64 array element at zero-based (2, 1) is how far from the base in each layout?', 'Row-major offset is $2(32)+1(8)=72$ B. Column-major offset is $2(8)+1(24)=40$ B. The element coordinates refer to the same logical position.'],
    ['What happens to memory and work when doubling N for a square dense matrix-vector multiply?', 'The matrix payload and multiply-add count each grow by a factor of four because there are four times as many matrix entries. The vector length doubles.'],
  ],
  takeaways: 'Check shape, element width and strides. Report payload and traffic as separate quantities.',
  sourceKeys: ['architecture', 'numpy', 'views'],
  checks: [
    ['Which inner loop is contiguous for strides (8, 80) B with binary64 elements?', ['Rows', 'Columns', 'Either index'], 0, 'Adjacent rows are eight bytes apart. Advancing columns moves by ten binary64 elements, so the two orders differ.'],
    ['Which additional cost can a transpose view introduce later?', ['Extra precision in stored values', 'A contiguity copy before a library call', 'A larger mathematical output shape for the same operation'], 1, 'A library may pack the strided view. Metadata rearranges access to existing bits and leaves precision and the requested operation’s shape intact.'],
  ],
});

export const sparse = lesson({
  id: 'hpc-sparse-matrix-formats',
  title: 'Sparse storage and matrix–vector products',
  summary: 'Read sparse index arrays, budget payload bytes and identify where indirect loads matter.',
  minutes: 45,
  prerequisites: [dense.id],
  outcome: 'Encode a stencil row and choose a sparse layout for a stated operation.',
  intuition: 'A five-point stencil touches at most five entries per grid cell. A dense coefficient matrix mostly stores zeros that the solver would multiply by zero.',
  concepts: [
    ['Choose which indices to carry', 'Coordinate list (**COO**) stores one row index, column index and value per entry. It suits assembly when contributions arrive in any order. Define how duplicates combine, typically by summation during conversion. Compressed sparse row (**CSR**) stores column indices and values in row order. The row-pointer array marks where each row begins and its last entry gives the total count. An empty row repeats an offset. Compressed sparse column (**CSC**) uses the same scheme by column, which favours column operations. ELLPACK (**ELL**) pads every row to the same stored length. Regular storage supports vector lanes when row lengths are similar. One long row can force extensive padding.'],
    ['Read one row of a sparse product', 'A sparse matrix–vector product (**SpMV**) traverses only stored entries. For CSR, compute row $i$ with the half-open slice $[r_i,r_{i+1})$. The $r_i$ are dimensionless entry offsets. Each stored value multiplies the input at its column index and contributes to the row accumulator. Matrix values stream in order but visits to the input vector follow the indices. Nearby indices can reuse cached lines, while irregular indices can fetch many lines for few values. Sparse storage trades arithmetic and capacity for indexing and potentially irregular vector access.'],
    ['Budget the bytes at the right boundary', 'For binary64 values and 32-bit indices, an $N$ by $N$ matrix with $z$ nonzero entries takes $16z$ B in COO, $12z+4(N+1)$ B in CSR or CSC, and $12Nm$ B in ELL with $m$ stored slots per row. These are payload counts without allocator overhead. For a long CSR row, counting two operations per entry and streaming 12 B per entry gives a matrix-only estimate of $2/12 \\approx 0.167$ FLOP/B. Actual dynamic random-access memory (DRAM) traffic includes row pointers, vector loads and output stores. A regular stencil can generate neighbours directly as a **matrix-free** operator, saving matrix traffic when its coefficients need no explicit storage.'],
  ],
  lab: 'sparse-formats',
  labPrompt: 'Load the five-point stencil and step through a nonzero row. Clear the matrix, toggle one cell in the last row, and compare CSR with CSC.',
  labModelNote: 'The encoder stores exact values and offsets for an 8 × 8 matrix using 8 B values and 4 B indices. Byte counts exclude runtime object and vector storage.',
  examples: [['Encode a finite patch', 'A 2 × 2 patch numbers cells row by row from 0 to 3. Let the diagonal be 4 and each existing horizontal or vertical neighbour have coefficient −1. With fixed zero exterior values the first row stores columns [0, 1, 2] with values [4, −1, −1]. Each row has three entries, so CSR offsets are [0, 3, 6, 9, 12]. For the all-ones input every output is 2, reflecting the two missing neighbours.']],
  questions: [
    ['How many payload bytes do dense, COO and CSR need for the 2 × 2 patch’s coefficient matrix?', 'The coefficient matrix is 4 × 4. Dense needs $16(8)=128$ B. COO needs $12(16)=192$ B. CSR needs $12(12)+5(4)=164$ B. This tiny matrix is dense enough that index overhead outweighs the savings.'],
    ['A mesh has 100 rows, most with four entries, and one with 60. Which format avoids padding while keeping rows contiguous?', 'CSR stores each value once with a column index and uses 101 row offsets. ELL would reserve $100(60)=6000$ slots. Whether regular padding buys faster execution depends on the hardware and workload.'],
  ],
  takeaways: 'Choose a format from the operation, row-length distribution and measured memory behaviour.',
  sourceKeys: ['linear'],
  checks: [
    ['What does repeated offset [0, 2, 2, 4] identify in CSR?', ['A duplicate column index', 'An empty second row', 'A trailing allocation padding slot'], 1, 'The second row starts and ends at offset 2. Repeated offsets encode an empty row independently of columns or capacity.'],
    ['What does a widened column-index type change first?', ['Bytes per stored entry', 'Number of terms in the product', 'The rank of the coefficient matrix'], 0, 'The index payload changes. The mathematical matrix and its nonzero count stay the same.'],
  ],
  illustration: false,
});
