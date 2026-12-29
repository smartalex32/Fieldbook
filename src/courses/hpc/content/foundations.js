import { lesson } from './lesson.js';
import { code, profile, precision, strides } from './examples.js';

export const workflows = lesson({
  id: 'hpc-scientific-workflows-models',
  title: 'From physical model to measured kernel',
  summary: 'Turn a scientific question into a discrete calculation with a reference result and a timing budget.',
  minutes: 50,
  outcome: 'Specify a discrete kernel, two correctness invariants and a timing boundary for a temperature forecast.',
  intuition: 'A patch of water is 8 degrees warmer than the water around it. How fast will the warmth spread? A computer cannot follow every point, so it splits the water into small cells and works out new temperatures again and again.\n\nA picture of the result can look convincing even when the program updates the wrong cells. This lesson therefore starts with five cells and pencil arithmetic. The numbers are made up for the fictional Cascade Basin.',
  concepts: [
    ['Four contracts in one run', 'A calculation like this rests on four agreements. Write each one down separately.\n\n- The **physical model** says which processes are included. Here heat only spreads out, or diffuses, through a uniform material.\n- The **discretisation** replaces the smooth temperature curve with values at chosen places and times.\n- The **solver** works out those values. Most of its time goes into a **kernel**, a small calculation repeated many times, such as updating every cell once.\n- The **output** needs units, positions and times, so that someone else can read it.\n\nFix the input, the edges and the output before you compare two versions of a program. Smaller cells can bring the answer closer to the equation. They cannot show that the equation describes the real water. That takes measurements.'],
    ['One step as an executable specification', String.raw`A **stencil** is the pattern of nearby cells used to update one cell. On a line of equal cells, a three-point stencil uses the old value of the cell and the old values on each side. The two end cells are held fixed. One such update is

$$
u_i^{n+1}=u_i^n+r(u_{i-1}^n-2u_i^n+u_{i+1}^n),\qquad r=D\Delta t/h^2.
$$

Here $u_i^n$ is temperature in kelvins at cell index $i$ and timestep index $n$, $r$ is dimensionless, $D$ is diffusivity in m²/s, $\Delta t$ is the timestep in seconds and $h$ is cell spacing in metres. Diffusivity says how readily heat spreads through the material. We use $r=1/8$ here, so the new value is a mix of $3/4$ of the old cell and $1/8$ of each neighbour.

Two simple facts can be checked. If every cell has the same temperature, nothing may change. The two end values must also stay as they were.

Keep the old and new values in two separate lists. If you overwrite the old list from left to right, each later cell sees one neighbour from the new time and one from the old time.`],
    ['Update five labelled cells by hand', String.raw`First, see where the update comes from. The heat equation $\partial u/\partial t = D\,\partial^2 u/\partial x^2$ says that a point warms when the average around it is higher than its own temperature. The bigger that difference, the faster it warms. This bend in the profile is called its curvature.

On a grid, the second difference $(u_{i-1}-2u_i+u_{i+1})/h^2$ estimates that curvature, and a forward step multiplies it by $\Delta t$. That gives the update above with $r=D\Delta t/h^2$. For more background, see [Discretize space in a PDE](#course/numerical-methods/partial-differential-equations) and [Error sources and convergence](#course/numerical-methods/error-and-convergence).

Now update five cells labelled c0 to c4 by hand. The endpoints c0 and c4 are boundaries held at 280 K. The interior indices are 1, 2 and 3. Only read the old list, and only write the new list. Use $r=1/8$.

| Cell | Role | Old (K) | Neighbours used | Calculation | New (K) |
| --- | --- | ---: | --- | --- | ---: |
| c0 | boundary | 280 | none | copy the fixed value | 280 |
| c1 | interior | 280 | c0 = 280, c2 = 288 | $280 + (280 - 560 + 288)/8$ | 281 |
| c2 | interior | 288 | c1 = 280, c3 = 280 | $288 + (280 - 576 + 280)/8$ | 286 |
| c3 | interior | 280 | c2 = 288, c4 = 280 | $280 + (288 - 560 + 280)/8$ | 281 |
| c4 | boundary | 280 | none | copy the fixed value | 280 |

The old values sum to 1,408 K and so do the new ones. The warm centre lost 2 K and its two neighbours gained 1 K each. The pattern of indices matters. A slice of an array holding these five values, written as ${'`'}u[1:-1]${'`'} in NumPy, selects exactly c1 to c3, and its neighbours are the slices ${'`'}u[:-2]${'`'} and ${'`'}u[2:]${'`'}. You will meet that notation in the example below.

The time step changes stability. Take cell spacing $h=0.1$ m and diffusivity $D=0.01$ m²/s. A step of $\Delta t=0.125$ s gives $r=0.125$, as above. A step of $\Delta t=0.75$ s gives $r=0.75$, and the weight on the old cell, $1-2r$, becomes $-0.5$. Repeat the c1 to c3 update with $r=0.75$.

| Step | c1 (K) | c2 (K) | c3 (K) |
| ---: | ---: | ---: | ---: |
| 0 | 280 | 288 | 280 |
| 1 | 286 | 276 | 286 |
| 2 | 274 | 291 | 274 |

The centre falls below its neighbours after one step, and then the swings grow. With $r\le 1/2$, no weight is negative, so each new value is an average of old ones and cannot leave their range. With $r>1/2$, the step can go past the average and make the error larger each time. The time step and the cell spacing must therefore be chosen together.`],
    ['Measure what could change the decision', 'A run has several stages, such as setting up, stepping and writing results. A **profile** shows how much time each part of the program takes. A **benchmark** times one stated job under conditions that can be repeated.\n\nCheck the answer on a small case first. A tiny exact test often finds a cell that is one place out sooner than a plot with a million points.\n\nThen run once to warm up, keep the inputs the same, and time several runs with a clock that never jumps back. Keep every timing, and report the median and the spread. Time the kernel without the plotting, but report the plotting too, because it is part of the wait.'],
  ],
  figureAfter: 'Four contracts in one run',
  conceptFigures: {'Update five labelled cells by hand': ['five-cells', 'step-too-large'], 'Measure what could change the decision': 'where-time-goes'},
  lab: 'heat-steps',
  labPrompt: 'Start with r = 0.125 and play the run. The patch spreads and fades. Now set r to 0.600 and move to step 4, the first step with a value below 280 K. Then try 0.525. The trouble is still there, but it takes 12 steps to show.',
  labModelNote: 'A line of 21 cells with both ends held at 280 K. The lab runs the lesson’s update for 24 steps from a made-up warm patch.',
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
  intuition: 'Add 0.1 a thousand times on paper and you get exactly 100. A computer can give 99.999. If you split the same sum between four processor threads, the last digits may change again.\n\nNeither result means that the machine is broken. It keeps only a limited number of digits, so every addition is rounded, and the order of the additions matters. If binary rounding is new to you, start with [Binary floating-point and precision](#course/numerical-methods/binary-floating-point).',
  concepts: [
    ['Where the small contribution goes', 'A **floating-point** number keeps a fixed number of significant digits, in binary, and a scale. The common 32-bit form is called **binary32** and keeps 24 binary digits. The 64-bit form, **binary64**, keeps 53.\n\nNear $10^8$, neighbouring binary32 numbers are 8 apart. If you add 1 to $10^8$, the answer must be rounded, and the nearest stored number is $10^8$ again. So $(10^8+1)-10^8$ gives 0. If you take $10^8$ away first and then add 1, you get 1. The two orders are equal on paper and different on the machine.\n\n**Cancellation** is a related trap. Subtracting two close numbers leaves few digits that you can trust. If two temperatures are each uncertain by about 0.01 K, a difference of 0.002 K between them may mean nothing.'],
    ['Match the reduction strategy to the claim', 'A **reduction** combines many values into one, such as a sum or a maximum. When several threads share a sum, each one adds its own part, and then the parts are combined. A different number of threads gives a different order, so the last digits can change.\n\nIf you need the same bits each time, fix how the work is divided and how the parts are combined. To get the same bits on another machine, you must also control the compiler, the libraries and the rounding. Even one instruction can matter. A **fused multiply-add** does $a\\times b+c$ with one rounding, where two separate instructions round twice.\n\nSome methods lose less. **Pairwise** summation adds neighbours, then adds those results, so the two parts stay similar in size. **Kahan** summation carries the lost part along and puts it back at the next addition. It helps in most cases, not all, and a compiler that reorders the arithmetic can undo it. Check any method against a more accurate sum.'],
    ['Build a mixed-precision budget', '**Mixed precision** means using different number sizes for different parts of the work. Storing a field in binary32 instead of binary64 halves the memory it needs. You can still add it up in binary64, which keeps the rounding in the sum small. It cannot bring back digits that were lost when the field was stored.\n\nDecide how much error is acceptable, then test it. Keep a binary64 run to compare with. Try a typical field, and also a hard one with small changes on a large background.\n\nSet two limits. An **absolute** limit is in the unit itself, such as $10^{-6}$ K. A **relative** limit is a share of the value. Near zero a relative limit stops making sense, so the absolute one takes over. Record the compiler settings, library versions and number of threads with the result.'],
  ],
  figureAfter: 'Where the small contribution goes',
  conceptFigures: {'Where the small contribution goes': 'gap-between-numbers', 'Build a mixed-precision budget': 'close-temperatures'},
  lab: 'sum-rounding',
  labPrompt: 'With one thread, the sum of 131,072 copies is out by 13.58. Share it between 2 threads and the error changes size and direction. Then choose “In pairs” and “With a correction”. Both give the exact total here.',
  labModelNote: 'The lab adds copies of binary32’s nearest value to 0.1. The exact total is the count times that stored value, so the error shown comes only from the additions.',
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
  intuition: 'You can store a table of numbers row by row or column by column. Both hold the same values. But memory is one long line of numbered bytes. If you read along the rows, one layout gives you neighbours, and the other makes you jump ahead every time.',
  concepts: [
    ['Count the objects that grow', 'A **dense** array stores a value for every position, even when most values are zero. A binary64 number takes 8 bytes (B), so an $N$ by $N$ array needs $8N^2$ bytes. With $N=4096$, that is 134,217,728 B. This is 128 MiB, where 1 MiB is $2^{20}$ B. If you keep an old and a new copy, you need 256 MiB, before any working space.\n\nNow count the work. Updating each cell from its neighbours takes the same few steps per cell, so the work grows like $N^2$. This is written $O(N^2)$. Multiplying two square matrices in the ordinary way takes about $2N^3$ **floating-point operations** (FLOPs), which are additions and multiplications. Double $N$ and the storage grows 4 times, but the multiplication takes 8 times the work.\n\nThe bytes tell you whether a problem fits. The work tells you how the job grows. The time also depends on the machine and on how the data travel.'],
    ['Use byte strides as the layout contract', 'A **stride** is the number of bytes you move when one index goes up by one. If 8-byte values sit side by side, that stride is 8 bytes.\n\nCount rows and columns from zero. The value in row $i$ and column $j$ starts $i s_y+j s_x$ bytes from the start of the array, where $s_y$ is the stride for rows and $s_x$ is the stride for columns. A 3 × 4 array stored row by row has strides $(32,8)$ B. The same array stored column by column has $(8,24)$ B.\n\nC stores its arrays row by row, called **row-major**. Fortran stores them column by column, called **column-major**. NumPy can use either. It can also describe part of an array without copying it. Such a **view** shares the same bytes and has its own shape and strides. Turning rows into columns, a **transpose**, can be a view that costs almost nothing. A later routine that needs neighbouring bytes may then have to make a copy after all.'],
    ['Allocate and traverse deliberately', 'The processor fetches memory in fixed blocks called **cache lines**, often 64 B each. A **cache** is a small, fast store close to the processor. One line holds eight binary64 values. If you read values that sit side by side, one fetch brings the next seven along.\n\nSo put the smallest stride in the innermost loop when the calculation allows it. A large stride may use one value from each line and then come back for the same line later.\n\nCheck the real strides, and count the time for any copy that changes the layout. If the whole array fits in the cache, the order often makes little difference.'],
  ],
  figureAfter: 'Use byte strides as the layout contract',
  conceptFigures: {'Count the objects that grow': 'double-the-side', 'Allocate and traverse deliberately': 'stride-in-memory'},
  lab: 'array-addresses',
  labPrompt: 'Play the visits and watch the strip. Then let the inner loop move along a column. Each step now jumps 32 bytes. Change the storage to “Column by column” and the jumps are 8 bytes again.',
  labModelNote: 'The array has 3 rows and 4 columns of 8-byte numbers. The lab works out real addresses. It does not time them.',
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
  intuition: 'Suppose each cell of a grid depends only on itself and its four neighbours. A table of who depends on whom then has at most five useful numbers in each row, and zeros everywhere else. For a million cells, the full table would hold a million million numbers. It makes sense to store only the useful ones, together with a note of where they belong.',
  concepts: [
    ['Encode a matrix with an empty row', String.raw`A matrix is a table of numbers that turns one list of numbers, the input vector, into another, the output vector. It is **sparse** when most of its entries are zero. For background, see [Matrices and coupled equations](#course/applied-engineering-mathematics/matrix-models). Take this 4 by 4 matrix with one empty row. Most entries are zero, so list only the five nonzero entries in row order.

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
    ['Choose which indices to carry', 'There are several ways to record where each stored value belongs.\n\n- Coordinate list (**COO**) keeps a row number, a column number and a value for each entry. It is handy while you build a matrix, because entries can arrive in any order. Agree what to do when the same place appears twice. Usually the values are added.\n- Compressed sparse row (**CSR**) sorts the entries by row. It stores each column number once per value, and marks only where each row begins.\n- Compressed sparse column (**CSC**) does the same by column. It suits work that goes down columns.\n- ELLPACK (**ELL**) fills every row up to the length of the longest one. Equal rows are easy for hardware that works on several values at once. One very long row, however, makes all the others carry padding.'],
    ['Read one row of a sparse product', 'A sparse matrix–vector product (**SpMV**) multiplies a sparse matrix by a vector and visits only the stored entries.\n\nIn CSR, row $i$ uses the entries from position $r_i$ up to, but not including, $r_{i+1}$. This is written $[r_i,r_{i+1})$. The numbers $r_i$ are the entries of `row_ptr`. Each stored value is multiplied by the input at its column number, and the results are added up.\n\nThe matrix values are read in order, which is fast. The input vector is read wherever the column numbers point. If those are close together, one cache line serves several of them. If they are scattered, each value may need its own fetch. A sparse format saves arithmetic and space, but it pays with extra index numbers and these jumps.'],
    ['Budget the bytes at the right boundary', 'Take an $N$ by $N$ matrix with $z$ stored entries, 8-byte values and 4-byte indices.\n\n- COO needs $16z$ B.\n- CSR and CSC each need $12z+4(N+1)$ B.\n- ELL needs $12Nm$ B, where $m$ is the number of places kept in each row.\n\nThese counts cover only the numbers themselves. For long CSR rows, each entry brings 2 operations and 12 B, so the matrix alone gives about $2/12 \\approx 0.167$ operations for each byte. This is written 0.167 FLOP/B. Main memory, called dynamic random-access memory (**DRAM**), carries more than this. It also has to supply the row pointers and the input vector, and take back the output.\n\nIf the pattern is regular, you may not need to store the matrix at all. A **matrix-free** program works out the neighbours and their weights from a rule.'],
  ],
  conceptFigures: {'Encode a matrix with an empty row': 'row-pointers', 'Choose which indices to carry': 'padded-rows', 'Read one row of a sparse product': 'gather-inputs'},
  lab: 'sparse-formats',
  labPrompt: 'Press “Next term” until row 0 is finished. Then clear the matrix and switch on one cell in the last row. In CSR, every row pointer except the last is 0. Compare the pointers for CSC.',
  labModelNote: 'The matrix is 6 × 6 and starts as the five-point stencil of a grid 3 cells wide and 2 high. The input vector is 1 to 6. The byte counts leave out the vectors and the program’s own overhead.',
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
});
