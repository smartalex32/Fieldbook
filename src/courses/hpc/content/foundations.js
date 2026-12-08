import { lesson } from './lesson.js';
import { code, profile, precision, strides } from './examples.js';

export const workflows = lesson({
  id: 'hpc-scientific-workflows-models',
  title: 'From physical model to measured kernel',
  summary: 'Turn a scientific question into a discrete calculation with a reference result and a timing budget.',
  minutes: 50,
  outcome: 'Specify a discrete kernel, two correctness invariants and a timing boundary for a temperature forecast.',
  intuition: 'A Cascade Basin team wants to see how a synthetic warm patch spreads. A fine grid can look convincing while the program silently advances the wrong boundary cells. Before the vectorised code, this lesson updates five cells by hand so each index and boundary is visible.',
  concepts: [
    ['Four contracts in one run', 'A **physical model** states which processes the equations represent. Here diffusion spreads heat through a simplified uniform medium. **Discretisation** replaces a continuous field with values at specified grid locations and times. A **solver** computes those values and uses a **kernel**, a small repeated calculation such as updating one grid step. The output contract gives arrays physical units, coordinates and timestamps so a downstream reader can interpret them.\n\nWrite these contracts separately. More cells can reduce approximation error under the chosen method. Prescribe the input, boundary and output before comparing implementations. Establish field credibility separately using observations and the intended use.'],
    ['One step as an executable specification', String.raw`On a uniform line of cells with fixed endpoints, a three-point **stencil** combines the old cell and its neighbours. One illustrative update is

$$
u_i^{n+1}=u_i^n+r(u_{i-1}^n-2u_i^n+u_{i+1}^n),\qquad r=D\Delta t/h^2.
$$

Here $u_i^n$ is temperature in kelvins at cell index $i$ and timestep index $n$, $r$ is dimensionless, $D$ is diffusivity in m²/s, $\Delta t$ is the timestep in seconds and $h$ is cell spacing in metres. Use $r=1/8$ here, with all three weights nonnegative. A constant field must stay constant and the two prescribed endpoint values must stay fixed. Two buffers preserve the old state throughout a step. An in-place left-to-right update gives later cells neighbours from different times.`],
    ['Update five labelled cells by hand', String.raw`Start with the continuous model the stencil approximates. The heat equation $\partial u/\partial t = D\,\partial^2 u/\partial x^2$ says a point warms in proportion to the curvature of the temperature profile, which is how much its neighbours’ average exceeds its own value. On a grid, the second difference $(u_{i-1}-2u_i+u_{i+1})/h^2$ estimates that curvature, and a forward step multiplies it by $\Delta t$. That reproduces the update above with $r=D\Delta t/h^2$. For the targeted background, see [Discretize space in a PDE](#course/numerical-methods/partial-differential-equations) and [Error sources and convergence](#course/numerical-methods/error-and-convergence).

Now update five cells labelled c0 to c4 by hand. The endpoints c0 and c4 are boundaries held at 280 K. The interior indices are 1, 2 and 3. The old buffer is read only, and the new buffer receives the results. Use $r=1/8$.

| Cell | Role | Old (K) | Neighbours used | Calculation | New (K) |
| --- | --- | ---: | --- | --- | ---: |
| c0 | boundary | 280 | none | copy the fixed value | 280 |
| c1 | interior | 280 | c0 = 280, c2 = 288 | $280 + (280 - 560 + 288)/8$ | 281 |
| c2 | interior | 288 | c1 = 280, c3 = 280 | $288 + (280 - 576 + 280)/8$ | 286 |
| c3 | interior | 280 | c2 = 288, c4 = 280 | $280 + (288 - 560 + 280)/8$ | 281 |
| c4 | boundary | 280 | none | copy the fixed value | 280 |

The old values sum to 1,408 K and so do the new ones. The warm centre lost 2 K and its two neighbours gained 1 K each. The index pattern matters: a slice of an array holding these five values, written as ${'`'}u[1:-1]${'`'} in NumPy, selects exactly c1 to c3, and its neighbours are the slices ${'`'}u[:-2]${'`'} and ${'`'}u[2:]${'`'}. You will meet that notation in the example below.

The time step changes stability. Take cell spacing $h=0.1$ m and diffusivity $D=0.01$ m²/s. A step of $\Delta t=0.125$ s gives $r=0.125$, as above. A step of $\Delta t=0.75$ s gives $r=0.75$, and the weight on the old cell, $1-2r$, becomes $-0.5$. Repeat the c1 to c3 update with $r=0.75$.

| Step | c1 (K) | c2 (K) | c3 (K) |
| ---: | ---: | ---: | ---: |
| 0 | 280 | 288 | 280 |
| 1 | 286 | 276 | 286 |
| 2 | 274 | 291 | 274 |

The centre falls below its neighbours after one step and the swings grow. With $r\le 1/2$ every weight is nonnegative and each update stays a weighted average of old values. With $r>1/2$ the explicit step can overshoot and amplify, so time-step choice and cell spacing belong to the discrete contract.`],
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
  intuition: 'Two runs of a temperature solver agree at every plotted pixel, yet the summed diagnostic differs in its last digits after changing the thread count. If binary rounding is new, work [Binary floating-point and precision](#course/numerical-methods/binary-floating-point) first. This lesson then applies it to parallel sums.',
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
    ['Use byte strides as the layout contract', 'A **stride** is the number of bytes an address moves when you increase one array index by one. For adjacent 8-byte values, that stride is 8 bytes. With zero-based row index $i$ and column index $j$, the address offset is $i s_y+j s_x$, where $s_y$ and $s_x$ are the respective strides in bytes. A contiguous 3 × 4 binary64 row-major array has strides $(32,8)$ B. A column-major array of the same shape has $(8,24)$ B.\n\nC and Fortran native multidimensional arrays use row-major and column-major order, respectively. NumPy arrays can represent both and also noncontiguous slices. A **view** shares a data buffer and changes metadata such as shape and strides. A transpose can be a cheap view and still trigger a copy later when a downstream kernel needs contiguous storage.'],
    ['Allocate and traverse deliberately', 'Keep the smallest absolute stride in the fastest-varying loop if dependencies permit. Consecutive elements usually share **cache lines**, fixed-size blocks transferred through caches. For a 64 B line holding eight aligned binary64 values, one consecutive demand load can supply the next seven values. A strided access can use only one value from each line before eviction. Confirm the actual strides and alignment, and count conversion copies inside the end-to-end cost. For a small array that stays in cache, most stride differences will have much less effect.'],
  ],
  figureAfter: 'Use byte strides as the layout contract',
  examples: [['Inspect a NumPy layout', 'Basic slicing here produces a strided view and fancy indexing produces a copy. To benchmark traversal, compare sums along matching axes using both storage orders and a large input. A full-array sum alone can choose the physical iteration order internally.' + code('python', strides)]],
  questions: [
    ['A 3 × 4 array stores eight-byte binary64 elements. The element of interest has zero-based coordinates (2, 1). What is its offset in row-major storage?', 'Skip two 32 B rows and then one 8 B column slot. The offset is 72 B.'],
    ['A 3 × 4 array stores eight-byte binary64 elements. The element of interest has zero-based coordinates (2, 1). What is its offset in column-major storage?', 'Skip one 24 B column and then two 8 B row slots. The offset is 40 B.'],
    ['When N doubles for an N × N dense matrix, by what factor does the matrix payload grow?', 'The number of elements grows as N², so the payload quadruples. The associated vector length only doubles.'],
    ['When N doubles for an N × N dense matrix-vector product, by what factor does the multiply-add count grow?', 'Each of the N output rows reads N matrix entries. Doubling N multiplies the total work by four.'],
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
  minutes: 55,
  prerequisites: [dense.id],
  outcome: 'Encode a stencil row and choose a sparse layout for a stated operation.',
  intuition: 'A five-point stencil touches at most five entries per grid cell. A dense coefficient matrix mostly stores zeros that the solver would multiply by zero.',
  concepts: [
    ['Encode a matrix with an empty row', String.raw`A matrix is a table of coefficients that maps an input vector to an output vector. For background, see [Matrices and coupled equations](#course/applied-engineering-mathematics/matrix-models). Take this 4 by 4 matrix with one empty row. Most entries are zero, so list only the five nonzero entries in row order.

| | col 0 | col 1 | col 2 | col 3 |
| --- | ---: | ---: | ---: | ---: |
| row 0 | 5 | 0 | 0 | 2 |
| row 1 | 0 | 0 | 0 | 0 |
| row 2 | 0 | 3 | 0 | 0 |
| row 3 | 1 | 0 | 4 | 0 |

Compressed sparse row (CSR) keeps three arrays. ${'`'}values${'`'} holds the nonzero entries in row order. ${'`'}col${'`'} holds each entry’s column. ${'`'}row_ptr${'`'} holds the position in ${'`'}values${'`'} where each row starts, plus one final total.

| Array | Contents | Reads as |
| --- | --- | --- |
| ${'`'}values${'`'} | [5, 2, 3, 1, 4] | the five nonzero entries |
| ${'`'}col${'`'} | [0, 3, 1, 0, 2] | columns of those entries |
| ${'`'}row_ptr${'`'} | [0, 2, 2, 3, 5] | row 0 starts at 0, row 1 at 2, row 2 at 2, row 3 at 3, end at 5 |

Row 1 is empty, so its start and end are both 2 and its slice is empty. Take the input $x=[1,2,3,4]$ and find output entry $y_3$ (row 3) both ways.

| Method | Calculation | Result |
| --- | --- | ---: |
| Dense | $1\cdot 1 + 0\cdot 2 + 4\cdot 3 + 0\cdot 4$ | 13 |
| CSR | slice $[3,5)$ gives values 1 and 4 in columns 0 and 2, so $1\cdot x_0 + 4\cdot x_2 = 1\cdot 1 + 4\cdot 3$ | 13 |

Both give 13. The empty row 1 gives 0 both ways, because CSR sums over zero entries. Row 0 gives $5\cdot 1 + 2\cdot 4 = 13$ and row 2 gives $3\cdot 2 = 6$, so $y=[13, 0, 6, 13]$. Checking a sparse result against a dense one in this way catches an off-by-one error in ${'`'}row_ptr${'`'}.`],
    ['Choose which indices to carry', 'Coordinate list (**COO**) stores one row index, column index and value per entry. It suits assembly when contributions arrive in any order. Define how duplicates combine, typically by summation during conversion. Compressed sparse row (**CSR**) stores column indices and values in row order. The row-pointer array marks where each row begins and its last entry gives the total count. An empty row repeats an offset. Compressed sparse column (**CSC**) uses the same scheme by column, which favours column operations. ELLPACK (**ELL**) pads every row to the same stored length. Regular storage supports vector lanes when row lengths are similar. One long row can force extensive padding.'],
    ['Read one row of a sparse product', 'A sparse matrix–vector product (**SpMV**) traverses only stored entries. For CSR, compute row $i$ with the half-open slice $[r_i,r_{i+1})$. The $r_i$ are dimensionless entry offsets. Each stored value multiplies the input at its column index and contributes to the row accumulator. Matrix values stream in order but visits to the input vector follow the indices. Nearby indices can reuse cached lines, while irregular indices can fetch many lines for few values. Sparse storage trades arithmetic and capacity for indexing and potentially irregular vector access.'],
    ['Budget the bytes at the right boundary', 'For binary64 values and 32-bit indices, an $N$ by $N$ matrix with $z$ nonzero entries takes $16z$ B in COO, $12z+4(N+1)$ B in CSR or CSC, and $12Nm$ B in ELL with $m$ stored slots per row. These are payload counts without allocator overhead. For a long CSR row, counting two operations per entry and streaming 12 B per entry gives a matrix-only estimate of $2/12 \\approx 0.167$ FLOP/B. Actual dynamic random-access memory (DRAM) traffic includes row pointers, vector loads and output stores. A regular stencil can generate neighbours directly as a **matrix-free** operator, saving matrix traffic when its coefficients need no explicit storage.'],
  ],
  lab: 'sparse-formats',
  labPrompt: 'Load the five-point stencil and step through a nonzero row. Clear the matrix, toggle one cell in the last row, and compare CSR with CSC.',
  labModelNote: 'The encoder stores exact values and offsets for an 8 × 8 matrix using 8 B values and 4 B indices. Byte counts exclude runtime object and vector storage.',
  examples: [['Encode a finite patch', 'A 2 × 2 patch numbers cells row by row from 0 to 3. Let the diagonal be 4 and each existing horizontal or vertical neighbour have coefficient −1. With fixed zero exterior values the first row stores columns [0, 1, 2] with values [4, −1, −1]. Each row has three entries, so CSR offsets are [0, 3, 6, 9, 12]. For the all-ones input every output is 2, reflecting the two missing neighbours.']],
  questions: [
    ['The 2 × 2 patch gives a 4 × 4 matrix with 12 nonzeros and binary64 values. How much payload does dense storage need?', 'Dense stores all 16 values, so it needs $16(8)=128$ B.'],
    ['The 2 × 2 patch gives a 4 × 4 matrix with 12 nonzeros and binary64 values. How much payload does COO need with four-byte row and column indices?', 'Each nonzero uses 8 B for its value and 8 B for its two indices, for $12(16)=192$ B.'],
    ['The 2 × 2 patch gives a 4 × 4 matrix with 12 nonzeros and binary64 values. How much payload does CSR need with four-byte indices and row offsets?', 'The 12 nonzeros each use 12 B, and the five row offsets use 4 B each, giving $12(12)+5(4)=164$ B. The index overhead outweighs the savings in this small example.'],
    ['A mesh has 100 rows, most with four entries, and one with 60. Which format avoids padding while keeping rows contiguous?', 'CSR stores each value once with a column index and uses 101 row offsets. ELL would reserve $100(60)=6000$ slots. Whether regular padding buys faster execution depends on the hardware and workload.'],    ['A 3 × 3 CSR matrix has values [2, 7, 1], columns [1, 0, 2], and row offsets [0, 1, 3, 3]. Multiply it by [3, 4, 5] using zero-based indices. What is output entry 1 when computed directly from CSR?', 'Row 1 uses offsets 1 up to 3, exclusive, so values 7 and 1 multiply input entries 0 and 2. The result is $7(3)+1(5)=26$.'],
      ['A 3 × 3 CSR matrix has values [2, 7, 1], columns [1, 0, 2], and row offsets [0, 1, 3, 3]. Multiply it by [3, 4, 5] using zero-based indices. What is output entry 1 when computed from the reconstructed dense row?', 'The dense row is [7, 0, 1]. Its dot product is $7(3)+0(4)+1(5)=26$.'],
      ['A 3 × 3 CSR matrix has values [2, 7, 1], columns [1, 0, 2], and row offsets [0, 1, 3, 3]. Multiply it by [3, 4, 5] using zero-based indices. What is output entry 2?', 'The start and end offsets are both 3, so the row has no nonzero elements and its dot product is 0.'],
  ],
  takeaways: 'Choose a format from the operation, row-length distribution and measured memory behaviour.',
  sourceKeys: ['linear'],
  checks: [
    ['What does repeated offset [0, 2, 2, 4] identify in CSR?', ['A duplicate column index', 'An empty second row', 'A trailing allocation padding slot'], 1, 'The second row starts and ends at offset 2. Repeated offsets encode an empty row independently of columns or capacity.'],
    ['What does a widened column-index type change first?', ['Bytes per stored entry', 'Number of terms in the product', 'The rank of the coefficient matrix'], 0, 'The index payload changes. The mathematical matrix and its nonzero count stay the same.'],
  ],
  illustration: false,
});
