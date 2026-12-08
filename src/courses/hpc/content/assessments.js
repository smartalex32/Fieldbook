import { scored } from './lesson.js';
import { workflows, floatingPoint, dense, sparse } from './foundations.js';
import { locality, libraries } from './kernels.js';
import { threads, ranks, decomposition, gpu } from './parallel.js';
import { scaling, roofline, io, clusters, verification } from './evidence.js';

export const modelReview = {
  id: 'hpc-model-and-precision-review',
  title: 'Audit a fast but drifting diagnostic',
  description: 'Score the evidence choices, then reproduce a precision-sensitive discrepancy.',
  task: 'Run both one-step implementations on a constant field and a nonconstant field with fixed endpoints. Replace a separate binary64 field diagnostic with binary32 and vary the accumulation order. Record a small analytical case, error in kelvins and repeated phase times.',
  criteria: ['The two execution paths implement the same boundary and update.', 'The report identifies where rounding first changes an input or sum.', 'The proposed tolerance is stated in advance and paired with the affected physical quantity.'],
  questions: [
    scored(workflows.id, 'invariant', 'Which test would expose accidental modification of fixed endpoints?', ['Compare old and new endpoint values exactly', 'Inspect the final sum across all cells', 'Compare the two buffers’ allocation sizes'], 0, 'The requirement concerns individual points. An aggregate can hide offsetting differences.'),
    scored(floatingPoint.id, 'precision', 'A reduction varies across thread counts but stores identical inputs. Which extra test isolates the accumulation effect?', ['Reduce in higher precision with controlled order', 'Re-run with a larger time step', 'Change the output directory'], 0, 'Preserving stored inputs and isolating accumulation makes rounding differences attributable.'),
  ],
};

export const storageReview = {
  id: 'hpc-storage-review',
  title: 'Budget an operator and check its indexing',
  task: 'Use a 2 × 3 stencil cell grid and the input vector [1, 2, 3, 4, 5, 6]. Produce a dense coefficient matrix, its CSR arrays and its output vector. Compare bytes and select an input layout for contiguous row walks.',
  criteria: ['The final row offset equals the stored-entry count.', 'The dense row products independently reproduce the sparse result.', 'Payload accounting uses widths and dimensions explicitly.'],
  questions: [
    scored(dense.id, 'stride', 'Which byte strides describe a contiguous row-major 6 × 6 binary64 coefficient array?', ['(8, 48)', '(48, 8)', '(6, 1)'], 1, 'A row spans six values of eight bytes. The last option uses element strides rather than byte strides.'),
    scored(sparse.id, 'entries', 'A 2 × 3 grid has seven undirected neighbour pairs and six diagonal terms. How many CSR values are stored?', ['13', '20', '36'], 1, 'The stencil counts two directed entries per pair and six diagonal entries, so 14 + 6 = 20.'),
  ],
};

export const kernelReview = {
  id: 'hpc-kernel-review',
  title: 'Choose a layout and tuned kernel',
  task: 'Build the transpose example and compare a wide traversal with tiles of 16, 32 and 64. Then multiply several right-hand sides together with NumPy. Identify which part might be constrained by memory traffic and which can gain from reuse.',
  criteria: ['All variants check the full result on a nonmultiple tile size.', 'Repeated timings identify scope, backend and machine.', 'The proposed bottleneck has a byte estimate and a measurement that could falsify it.'],
  questions: [
    scored(locality.id, 'tile', 'A tile requires two 32 × 32 binary64 buffers. What is the payload?', ['8 KiB', '16 KiB', '32 KiB'], 1, 'Each buffer uses 8,192 B, so two use 16,384 B.'),
    scored(libraries.id, 'batch', 'Why might one batched product beat several independent matrix–vector calls?', ['It can reuse coefficient blocks across output columns', 'It always eliminates all output writes', 'It necessarily uses lower precision'], 0, 'Reusing input blocks can raise useful arithmetic per transferred byte without changing the mathematical results.'),
  ],
};

export const parallelReview = {
  id: 'hpc-parallel-review',
  title: 'Assign shared work and verify rank boundaries',
  task: 'Run the reduction with one and four threads and the halo example with one, two and four ranks. Send boundary values different from interior values and independently calculate the wrap result before comparing it.',
  criteria: ['Tags distinguish two directions even when peers coincide.', 'Outstanding sends remain stable and receives complete before ghost access.', 'Reduction settings and output tolerances are documented.'],
  questions: [
    scored(threads.id, 'ownership', 'An OpenMP diagnostic updates one shared total. Which change avoids the race without locking every iteration?', ['Add an implicit read barrier only', 'Use a reduction clause', 'Request more threads'], 1, 'A reduction supplies independent accumulation and a defined combination step.'),
    scored(ranks.id, 'tags', 'In a two-rank periodic line both neighbours are the same peer. What keeps the faces distinct?', ['Separate tags for each send direction', 'A different floating-point unit for each cell', 'A larger receive buffer for one face'], 0, 'Directional tags distinguish messages that would otherwise share a communicator and source.'),
  ],
};

export const decompositionReview = {
  id: 'hpc-decomposition-offload-review',
  title: 'Compare halo and offload budgets',
  task: 'At 16 ranks and 1,024 cells per side, compare slab and block payload for fixed boundaries and periodic wrap. Propose either a compact MPI layout or GPU residency plan for many steps and name the measured phases needed before selecting it.',
  criteria: ['The byte count covers both send directions and names the treatment of corners.', 'The proposal includes startup, time-critical rank and data-transfer scope.', 'Any GPU performance claim specifies how device execution will be verified.'],
  questions: [
    scored(decomposition.id, 'messages', 'Which layout has fewer directed messages for fixed boundaries and 16 ranks?', ['Slab with 30', 'Block with 24', 'Both with 32'], 0, 'The slab has 15 adjacent rank pairs, so 30 messages. Blocks have 24 pairs and send 48 directed messages despite lower bytes.'),
    scored(gpu.id, 'residency', 'A sequence uses the same device field for 20 kernels. Which quantity does one persistent mapping primarily reduce?', ['Host–device transfer volume', 'Exact number of mathematical operations', 'MPI rank count by a fixed factor'], 0, 'Data residency removes repeated transfers. Fusion can separately reduce device traffic.'),
  ],
};

export const measurementReview = {
  id: 'hpc-scaling-roofline-review',
  title: 'Explain a performance ceiling with evidence',
  task: 'For a fixed synthetic stencil grid, use 64 s on one rank and 10 s on eight ranks to quantify scaling. Place a matched point from 100 MFLOPs, 400 MB of traffic and 10 ms on the illustrative CPU roof. State whether those two timing scopes can be compared, and specify the phase measurements needed to link them.',
  criteria: ['Scaling efficiency and Roofline units are correct.', 'The experiment distinguishes an upper envelope from actual rate.', 'The hypothesis about latency, bandwidth or imbalance is tied to one measurable signature.'],
  questions: [
    scored(scaling.id, 'efficiency', 'What is strong-scaling efficiency at 8 ranks for 64 s and 10 s?', ['64%', '80%', '125%'], 1, 'Speedup is 6.4. Dividing by eight gives 0.80.'),
    scored(roofline.id, 'ceiling', 'What is the ceiling at 0.25 FLOP/B on a 100 GB/s memory interface with 1,000 GFLOP/s compute?', ['25 GFLOP/s', '250 GFLOP/s', '1,000 GFLOP/s'], 0, 'The bandwidth roof is 25 GFLOP/s, below the compute ceiling.'),
  ],
};

export const campaignReview = {
  id: 'hpc-campaign-review',
  title: 'Review run, archive and verification evidence',
  task: 'Prepare a run record with allocation and affinity, baseline and improved timing samples, three numerical errors at the same physical time, and a read-back of a time and space slice from a chunked archive.',
  criteria: ['The record defines CPU slots and measurement scopes.', 'Read-back verifies numeric data and axes or coordinates.', 'The observed order and hardware conclusion are bounded by tested inputs.'],
  questions: [
    scored(io.id, 'writes', 'What write contract prevents two processes from replacing the same compressed chunk?', ['Unique writer per stored chunk or shard', 'Unique process name per write', 'Unique index inside the same uncoordinated chunk'], 0, 'The complete encoded object is the shared update unit.'),
    scored(clusters.id, 'allocation', 'Two ranks get four CPUs per task each. What should the outer OpenMP thread count be for full use before adding library threads?', ['2 per rank', '4 per rank', '8 per rank'], 1, 'Each rank has four allocated CPU slots. Thread placement and library pools should fit that allocation.'),
    scored(verification.id, 'order', 'At a common time the error changes from 8 mK to 2 mK when h halves. What is observed order?', ['1', '2', '4'], 1, 'The error ratio is four and its base-two logarithm is two. Confirm with another refinement.'),
  ],
};

export const capstone = {
  id: 'hpc-cascade-basin-capstone',
  title: 'Parallel Cascade Basin advection–diffusion study',
  description: 'The scored questions assess diagnostic reasoning. Use the project criteria to evaluate the solver, archive and reproducibility record.',
  task: String.raw`Build a reproducible temperature benchmark for a **synthetic** periodic patch inspired by Cascade Basin. Use the reference in *Verify convergence and justify hardware*.

1. Document the PDE $\partial_t u + v_x\partial_x u+v_y\partial_y u=D\nabla^2u$, the 1 m square and the initial field from the reference. The field $u$ is temperature in kelvins. The coordinate $x$ is horizontal position in metres and $y$ is vertical position in metres. Time $t$ is measured in seconds. Here $v_x$ is the advection velocity along x in m/s and $v_y$ is the advection velocity along y in m/s. The coefficient $D$ is thermal diffusivity in m²/s. Use cell-centred indexing, periodic wrap and explicit midpoint. Freeze the grid, step schedule, precision and final comparison time before optimisation.
2. Implement a serial reference and a tiled or vectorised CPU kernel. Add OpenMP and MPI to disjoint blocks with halo exchange at both midpoint stages. Start with a one-rank case and this four-rank fixture. Use a 4 × 4 periodic grid of 2 × 2 blocks on a 2 × 2 rank grid. Disable advection, use diffusion step strength $D\Delta t/h^2=1/8$, and start with 1 K at row 0, column 0 and zero elsewhere. Here $\Delta t$ is the full time-step duration in seconds. The spacing $h$ is the distance between neighbouring cell centres in metres. At the midpoint, the initial cell is 12/16 K and its four axial neighbours are 1/16 K, including wrapped cells (0,3) and (3,0). At the end of the step the initial cell is 84/128 K, axial distance-one cells are 8/128 K, axial distance-two and diagonal distance-one cells are 2/128 K, and all others are zero. The grid sum is 1 K at both stages. Test a constant field, mean preservation within a stated tolerance, and the travelling wave for sides 16, 32 and 64 at 0.25 s. Explain deviations from the reference before comparing speed.
3. Produce strong and weak scaling timings with documented baselines and phase scopes. Include a large enough case to measure meaningfully, keep raw repeats and report spread. Compare the tested kernel with a binary64 Roofline using measured or explicitly modelled bytes and bandwidth. Mark estimates in the plot. For a minimum local study, compare one rank and one thread with two local ranks and one thread each. Use one common global grid for strong scaling and equal cells per rank for weak scaling. A hybrid follow-up compares one and two threads per rank if enough CPUs are available. Report local rank placement and leave multi-node network claims open.
4. Write chunked Zarr or HDF5 snapshots. Record axes, spacing, units, physical timestamps, chunk and writer policy. Time writing separately. Reopen and check one frame and one point history against the solver output. Use one writer as the correctness baseline before parallel output, or give each writer a complete chunk (or shard) where supported.
5. Deliver commands, version and build information, raw timings, output error norms, the archive check and a short hardware recommendation bounded by your actual measurements.`,
  criteria: [
    'The serial and hybrid results agree within an explicit tolerance, including at periodic and internal boundaries.',
    'Report the serial and hybrid error norms and observed order across the same three grids with sufficiently small time steps.',
    'The strong and weak scaling baselines, region times and placement are repeatable and matched to each claim.',
    'The Roofline names precision, the memory boundary, FLOP convention and how bandwidth and traffic were obtained.',
    'The reopened archive preserves values, units, coordinates and time. The hardware decision addresses cost or availability alongside measured throughput.',
  ],
  questions: [
    scored(ranks.id, 'midpoint-ghosts', 'What state must supply halo cells for the second midpoint derivative?', ['The initial state only', 'The midpoint stage state', 'The final output state'], 1, 'The second derivative evaluates the operator at the midpoint. Reusing old ghosts gives inconsistent spatial data.'),
    scored(verification.id, 'grid', 'Which evidence tests spatial order most directly?', ['Three error norms at the same physical time under refinement', 'Three output checksums from one grid', 'A throughput plot for three rank layouts'], 0, 'A common target time and multiple resolutions reveal the numerical error slope.'),
    scored(scaling.id, 'scope', 'What must weak scaling keep comparable?', ['Global cell count', 'Cost per worker from local work', 'End-to-end elapsed time by definition'], 1, 'Hold the workload per worker comparable and measure whether the runtime grows.'),
    scored(roofline.id, 'model', 'What should the report do if DRAM bytes are estimated from an access model?', ['Treat the estimate as a measured counter', 'Omit the data boundary', 'Name the model assumptions and label the estimates'], 2, 'Modelled bytes can support a bounded hypothesis when the assumptions and missing traffic are explicit.'),
    scored(io.id, 'read-back', 'What makes a point history interpretable when reopening the archive?', ['The arrays, axis order, units and time coordinates', 'The scheduler job name alone', 'The compressed store size alone'], 0, 'Scientific interpretation relies on coordinate and unit metadata in addition to numeric values.'),
  ],
};
