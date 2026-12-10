// Authors list the best choice at `correct`. The helper moves it to a position that depends only on the question ID,
// so keys are spread across positions and every build produces the same order.
function question(id, lessonId, prompt, choices, correct, explanation) {
  const answer = choices[correct];
  const arranged = choices.filter((_, index) => index !== correct);
  const position = [...id].reduce((sum, char, index) => sum + char.charCodeAt(0) * (index + 3), 0) % choices.length;
  arranged.splice(position, 0, answer);
  return { id, lessonId, prompt, choices: arranged, correct: position, explanation };
}

function check(id, title, questions) {
  return { id, title, questions, description: 'Apply the idea from this lesson. Feedback explains each answer.' };
}

function review(id, title, questions) {
  return { id, title, questions, description: 'Mix the lessons in this unit. Feedback links back to the lesson to revisit.' };
}

export const checks = {
  bits: check('bits-check', 'Check two\'s complement and overflow', [
    question('negative', 'bits-and-integers', 'What value does the 8-bit two\'s complement pattern 1111 0000 represent?', ['−16', '240', '−112'], 0, 'The top bit has weight −128 and the remaining bits 111 0000 add 112, so the value is −128 + 112 = −16. The unsigned reading would be 240.'),
    question('overflow', 'bits-and-integers', 'Two signed 8-bit values, 90 and 60, are added and the stored result is 1001 0110. Which statement is true?', ['Signed overflow occurred, because two positive values gave a negative result', 'No overflow occurred, because the result fits in 8 bits as an unsigned number', 'Unsigned overflow occurred, because a carry left the top bit'], 0, 'The true sum 150 exceeds the signed maximum 127, so the pattern reads as −106. Two positives gave a negative, which is signed overflow. The sum 150 is below 256, so no carry left the top bit.'),
  ]),
  encoding: check('encoding-check', 'Check instruction fields', [
    question('decode', 'instruction-encoding', 'Which instruction does the word 0x00500093 encode?', ['addi x1, x0, 5', 'add x1, x0, x5', 'lw x1, 5(x0)'], 0, 'The opcode 0010011 is the immediate-arithmetic group and funct3 is 000, so it is addi. The fields give rd = 1, rs1 = 0 and an immediate of 5. A load would have opcode 0000011.'),
    question('split', 'instruction-encoding', 'Why does the S format split its immediate into two fields?', ['It keeps rs1 and rs2 in the same bit positions as the other formats', 'It lets a store carry an immediate longer than 12 bits', 'It allows a store to write two destination registers'], 0, 'A store has no destination register, so the low immediate bits take the place of rd. That keeps the register source fields where the hardware expects them. The immediate is still 12 bits.'),
  ]),
  pipeline: check('pipeline-check', 'Check pipeline cycles and clock', [
    question('cycles', 'five-stage-pipeline', 'Ten independent instructions run through the five-stage pipeline with no stalls. How many clock cycles do they take?', ['14', '10', '50'], 0, 'With k = 5 stages and n = 10 instructions, the last finishes in cycle n + k − 1 = 14. The first needs five cycles to fill the pipeline.'),
    question('speedup', 'five-stage-pipeline', 'The lesson\'s pipeline has a 220 ps clock against 800 ps for the single-cycle design. Why is its speedup about 3.6 rather than 5?', ['Use the slowest stage delay and add the pipeline-register overhead', 'Use the mean stage delay and add the pipeline-register overhead', 'Use the register-file read delay and add the pipeline-register overhead'], 0, 'The clock must cover the 200 ps slowest stage plus 20 ps of register overhead, and several stages are shorter than that. Ideal speedup is 800/220, about 3.6.'),
  ]),
  hazards: check('hazards-check', 'Check stalls and forwarding', [
    question('load-use', 'data-hazards-forwarding', 'In the lab model, lw x2, 0(x1) is followed immediately by add x3, x2, x4. How many stall cycles remain with forwarding on?', ['1', '0', '2'], 0, 'The loaded data exists only at the end of MEM, one cycle after the dependent instruction wants it in EX. Forwarding cannot go back in time, so one stall remains.'),
    question('schedule', 'data-hazards-forwarding', 'Which change removes the stall between a load and the following add that uses its result?', ['Move an independent instruction between the load and add', 'Move the dependent add before the load that supplies it', 'Move an independent instruction just after the pair'], 0, 'An independent instruction between the load and add fills the waiting cycle. Moving the add before the load changes which value it reads. Moving work after the add leaves the dependence stall in place.'),
  ]),
  prediction: check('prediction-check', 'Check predictor behaviour', [
    question('one-bit', 'branch-prediction', 'A loop branch is taken 9 times, then not taken, and the loop runs again and again. How many mispredictions per run does a steady-state one-bit predictor make?', ['2', '1', '0'], 0, 'The predictor misses the exit, which is not taken. It then predicts not taken for the first branch of the next run, which is taken. That is two mistakes per run.'),
    question('cpi', 'branch-prediction', 'At 20% branches and a 10-cycle penalty, accuracy rises from 90% to 95%. By how much does the added CPI fall?', ['0.10', '0.05', '0.20'], 0, 'At 90% the added CPI is 0.2 × 0.10 × 10 = 0.20. At 95% it is 0.2 × 0.05 × 10 = 0.10. The fall is 0.10.'),
  ]),
  cache: check('cache-check', 'Check address splitting', [
    question('index', 'cache-organisation', 'A 4 KiB direct-mapped cache has 64-byte blocks and 32-bit addresses. How many index bits does it use?', ['6', '12', '64'], 0, 'There are 4096/64 = 64 lines, so the index needs log₂ 64 = 6 bits. The offset uses 6 bits and the tag uses the remaining 20.'),
    question('remaining', 'cache-organisation', 'Which misses can remain after a cache is made fully associative?', ['Compulsory and capacity misses', 'Conflict misses', 'Only compulsory misses'], 0, 'Full associativity removes conflict misses because any block can go anywhere. First touches and working sets larger than the cache still miss.'),
  ]),
  coherence: check('coherence-check', 'Check MESI and false sharing', [
    question('write-shared', 'cache-coherence', 'Two cores hold a line in state S. One of them writes it. What are the states afterwards?', ['Writer in M, other core in I', 'Writer in E, other core in S', 'Both cores in S'], 0, 'A write to a Shared line broadcasts an upgrade that invalidates the other copies. The writer then holds the only copy, which differs from memory, so it is Modified.'),
    question('counters', 'cache-coherence', 'Two threads update different counters that sit in the same 64-byte line, and the program slows down. What is this called?', ['False sharing', 'A data race', 'A compulsory miss'], 0, 'No variable is shared, so it is not a data race. The line must bounce between caches on every write, which is false sharing.'),
  ]),
  power: check('power-check', 'Check dynamic power scaling', [
    question('frequency', 'power-and-dvfs', 'A chip keeps its voltage but halves its clock frequency. By what factor does dynamic power change?', ['0.5', '0.25', '0.125'], 0, 'Dynamic power is proportional to frequency when voltage is fixed, so halving the frequency halves the power.'),
    question('voltage', 'power-and-dvfs', 'At constant frequency, the supply voltage falls by 20%. By what factor does dynamic power change?', ['0.64', '0.80', '0.51'], 0, 'Power depends on the square of voltage, so the factor is 0.8² = 0.64. The value 0.51 would be a cube.'),
  ]),
};

export const reviews = {
  logic: review('bits-and-state-review', 'Review bits, gates and state', [
    question('layer', 'what-a-processor-does', 'Which layer states what software may rely on without saying how a chip implements it?', ['The instruction set architecture', 'The processor’s internal design', 'The arrangement of logic gates'], 0, 'The instruction set architecture is the contract. The microarchitecture and gates are implementation choices below it.'),
    question('adder', 'gates-and-adders', 'A ripple-carry adder is widened from 16 to 32 bits. What happens to its delay?', ['It roughly doubles', 'It stays the same', 'It roughly halves'], 0, 'The carry passes through every stage, so the delay grows in proportion to the width.'),
    question('zero', 'gates-and-adders', 'The illustrative ALU subtracts two equal values. Which local flag can its comparison circuit use to detect equality?', ['Zero', 'Negative', 'Overflow'], 0, 'Equal operands give a result of 0, which sets the zero flag. The result is not negative and does not overflow.'),
    question('clock', 'clocks-and-registers', 'Logic paths between registers take 300 ps and 450 ps. The registers have 40 ps clock-to-output and 20 ps setup. What is the shortest clock period?', ['510 ps', '360 ps', '450 ps'], 0, 'The 450 ps path is critical, so the period must be at least 40 + 450 + 20 = 510 ps.'),
  ]),
  isa: review('instruction-set-review', 'Review the instruction set', [
    question('address', 'rv32i-registers-and-arithmetic', 'Register x5 holds 0x2000. Which address does `lw x6, 12(x5)` read?', ['0x200C', '0x2012', '0x200A'], 0, 'The offset 12 decimal is 0xC, so the address is 0x2000 + 0xC = 0x200C.'),
    question('save-ra', 'branches-calls-and-the-stack', 'Why does a function that calls another function save `ra` on the stack?', ['The inner `jal` overwrites it', 'The `ret` instruction clears it', 'The stack needs a return value'], 0, 'Each `jal` stores a new return address in `ra`, so the original must be saved or the function could not return to its caller.'),
    question('offset', 'instruction-encoding', 'Which field of a branch instruction is stored without its lowest bit?', ['The offset', 'The register number', 'The opcode'], 0, 'Instruction addresses are even, so bit 0 of a branch offset is always 0 and is left out.'),
    question('families', 'isa-families', 'Which statement about RISC-V and x86-64 matches the instruction-set facts?', ['x86-64 can use a memory operand in arithmetic and RISC-V cannot', 'Both use fixed 32-bit instructions', 'RISC-V has condition flags and x86-64 does not'], 0, 'RISC-V is load-store. x86-64 instructions are 1 to 15 bytes long and it keeps a flags register, while RISC-V compares inside the branch.'),
  ]),
  singleCycle: review('single-cycle-review', 'Review the single-cycle processor', [
    question('store', 'datapath-and-control', 'Which control signals are on for `sw`?', ['Memory write on and register write off', 'Register write on and memory read on', 'Branch on and register write on'], 0, 'A store writes data memory and has no destination register.'),
    question('longest', 'cpu-time-and-cpi', 'With the lesson\'s delays, which instruction class has the longest path in the single-cycle design?', ['lw', 'sw', 'beq'], 0, 'A load uses all five components for 800 ps. A store skips the register write at 700 ps and a branch skips memory and write-back at 500 ps.'),
    question('time', 'cpu-time-and-cpi', 'A program executes 10⁹ instructions at a CPI of 2 on a 4 GHz clock. How long does it run?', ['0.5 s', '2 s', '8 s'], 0, 'T = N × CPI / f = 10⁹ × 2 / (4 × 10⁹ Hz) = 0.5 s.'),
    question('choice', 'cpu-time-and-cpi', 'Which change gives the shortest execution time?', ['Cut instruction count by 10% and raise CPI by 5%', 'Raise frequency by 5% and raise CPI by 10%', 'Cut CPI by 3% and raise instruction count by 2%'], 0, 'Relative times are 0.9 × 1.05 = 0.945, 1.10 / 1.05 = 1.048 and 0.97 × 1.02 = 0.989. The first is the fastest.'),
  ]),
  pipelining: review('pipelining-review', 'Review pipelining', [
    question('throughput', 'overlapping-work', 'Overlapping laundry loads improves which quantity?', ['Throughput, but not the time for one load', 'The time for one load', 'Neither throughput nor latency'], 0, 'Each load still takes 90 minutes, but loads finish more often.'),
    question('hundred', 'five-stage-pipeline', 'How many cycles do 100 instructions take in the five-stage pipeline with no hazards?', ['104', '500', '100'], 0, 'n + k − 1 = 100 + 4 = 104 cycles.'),
    question('no-forward', 'data-hazards-forwarding', 'Without forwarding, how many stall cycles does an instruction incur if it uses the result of the immediately preceding ALU instruction?', ['2', '1', '0'], 0, 'It must wait for the write-back in the producer\'s fifth cycle, which costs two cycles.'),
    question('branch', 'control-and-structural-hazards', 'A taken branch costs 3 cycles. In a program, 5% of instructions are taken branches. What does this add to CPI?', ['0.15', '0.05', '0.60'], 0, '0.05 × 3 = 0.15 cycles per instruction.'),
  ]),
  prediction: review('prediction-review', 'Review prediction and out-of-order execution', [
    question('counter', 'branch-prediction', 'Why does a two-bit counter beat a one-bit predictor on a loop branch?', ['One exit moves it by a single step, so the next run starts right', 'It stores the branch target address', 'It records a longer history of other branches'], 0, 'A strongly taken counter that sees one not-taken outcome drops to weakly taken and still predicts taken.'),
    question('ilp', 'superscalar-and-dependences', 'Eight instructions contain a dependence chain of length 4. What is the best possible IPC?', ['2', '4', '8'], 0, 'The block needs at least 4 cycles, so IPC cannot exceed 8/4 = 2.'),
    question('rename', 'out-of-order-execution', 'Which dependences does register renaming remove?', ['Write after read and write after write', 'Read after write and write after read', 'Write after write and load-to-use'], 0, 'Name dependences come from reusing a register name. A read after write passes real data and remains.'),
    question('commit', 'out-of-order-execution', 'What does the reorder buffer guarantee?', ['Results become visible in program order', 'Instructions execute in program order', 'Loads never miss the cache'], 0, 'Execution is out of order. In-order commit keeps exceptions precise and allows wrong-path work to be discarded.'),
  ]),
  hierarchy: review('hierarchy-review', 'Review the memory hierarchy', [
    question('in-flight', 'dram-latency-and-bandwidth', 'A memory system must deliver 50 GB/s at 100 ns latency. How many bytes must be in flight?', ['5000 bytes', '500 bytes', '50,000 bytes'], 0, 'D = β × L = 50 × 10⁹ × 100 × 10⁻⁹ = 5000 bytes.'),
    question('roof', 'dram-latency-and-bandwidth', 'A kernel with intensity 0.5 FLOP/B runs on a machine with 100 GFLOP/s peak and 40 GB/s bandwidth. What is its ceiling?', ['20 GFLOP/s', '100 GFLOP/s', '50 GFLOP/s'], 0, 'The memory roof is 0.5 × 40 = 20 GFLOP/s, which is below the 100 GFLOP/s peak.'),
    question('amat', 'locality-and-amat', 'A cache has a 2-cycle hit time, a 5% miss rate and a 60-cycle penalty. What is the AMAT?', ['5 cycles', '3 cycles', '62 cycles'], 0, '2 + 0.05 × 60 = 5 cycles.'),
    question('tag', 'cache-organisation', 'A direct-mapped cache has 32 lines of 64 bytes and 32-bit addresses. How many tag bits does it use?', ['21', '26', '15'], 0, 'The offset uses 6 bits and the index uses 5, leaving 32 − 11 = 21 tag bits.'),
    question('levels', 'multilevel-caches-and-software', 'L1 hit time is 1 cycle with a 10% miss rate. L2 hit time is 10 cycles with a 50% local miss rate. Memory takes 100 cycles. What is the AMAT?', ['7 cycles', '6 cycles', '16 cycles'], 0, '1 + 0.1 × (10 + 0.5 × 100) = 1 + 0.1 × 60 = 7 cycles.'),
  ]),
  virtualMemory: review('virtual-memory-review', 'Review virtual memory hardware', [
    question('offset', 'page-tables-and-tlb', 'What does address translation leave unchanged?', ['The byte offset within the page', 'The virtual page number in the address', 'The access permissions from the request'], 0, 'Translation replaces the virtual page number with a physical page number and keeps the offset.'),
    question('reads', 'page-tables-and-tlb', 'An Sv32 translation misses the TLB and finds a 4 KiB leaf at the second level. How many page-table reads does the walk make?', ['2', '1', '3'], 0, 'One read of the root entry and one of the second-level entry. A megapage leaf would need only one.'),
    question('reach', 'tlb-reach-and-cache-indexing', 'A TLB has 128 entries and uses 2 MiB pages. What is its reach?', ['256 MiB', '256 KiB', '128 MiB'], 0, '128 × 2 MiB = 256 MiB.'),
    question('translation', 'tlb-reach-and-cache-indexing', 'The TLB time is 1 cycle, the miss rate is 4% and a walk takes 50 cycles. What is the average translation time?', ['3 cycles', '2 cycles', '51 cycles'], 0, '1 + 0.04 × 50 = 3 cycles.'),
  ]),
  multicore: review('multicore-review', 'Review multicore hardware', [
    question('promise', 'sharing-memory-between-cores', 'Which statement separates coherence from ordering?', ['Coherence tracks values at one location. Ordering relates accesses across locations.', 'Coherence relates accesses across locations. Ordering tracks values at one location.', 'Coherence tracks loads. Ordering tracks only writes to an individual location.'], 0, 'Coherence says every core sees one sequence of values for each location. Consistency models say how operations on different locations may be observed.'),
    question('exclusive', 'cache-coherence', 'A core writes to a line it holds in state E. What happens?', ['It becomes M with no bus transaction', 'It broadcasts an upgrade', 'It becomes S'], 0, 'An exclusive line has no other copies, so the write only changes the state to Modified.'),
    question('litmus', 'ordering-and-atomics', 'In the lesson\'s two-thread store and load test, which result is allowed with store buffers but impossible under sequential consistency?', ['r1 = 0 and r2 = 0', 'r1 = 1 and r2 = 1', 'r1 = 0 and r2 = 1'], 0, 'A store buffer lets each load pass its own core\'s earlier store, so both loads can see the old value.'),
    question('cap', 'scaling-and-numa', 'Each core streams 8 GB/s and the memory system delivers 24 GB/s. What is the greatest speedup that extra cores can give?', ['3', '24', '8'], 0, 'The shared bandwidth supports 24/8 = 3 cores\' worth of streaming.'),
  ]),
  dataParallel: review('data-parallel-review', 'Review SIMD, GPUs and accelerators', [
    question('simd-peak', 'simd-and-vectors', 'Two cores run at 2 GHz with 8 lanes each and a fused multiply-add, which is 2 FLOP per lane per cycle. What is the peak?', ['64 GFLOP/s', '32 GFLOP/s', '128 GFLOP/s'], 0, '2 × 2 × 10⁹ × 8 × 2 = 64 × 10⁹ FLOP/s.'),
    question('divergence', 'gpu-execution', 'In one warp, 8 threads take a 10-instruction path and 24 take a 6-instruction path. How many instruction slots does the warp use?', ['16', '10', '60'], 0, 'The hardware runs both paths in turn, so the warp uses 10 + 6 = 16 slots.'),
    question('warps', 'gpu-execution', 'Memory latency is 300 cycles and each warp has 15 cycles of independent work between loads. About how many warps are needed to keep the scheduler busy?', ['21', '20', '300'], 0, '1 + 300/15 = 21 warps.'),
    question('unified', 'accelerators-and-unified-memory', 'What does unified memory remove?', ['Explicit copies between CPU and accelerator buffers', 'The need for memory bandwidth', 'All page movement on every platform'], 0, 'It removes explicit copies and duplicate buffers. Both processors still draw on memory bandwidth, and some systems still migrate pages.'),
  ]),
  performance: review('performance-review', 'Review performance, power and platform choice', [
    question('voltage', 'power-and-dvfs', 'At a constant frequency, the supply voltage rises from 1.0 V to 1.2 V. By what factor does dynamic power rise?', ['1.44', '1.20', '1.73'], 0, 'Power depends on voltage squared, so the factor is 1.2² = 1.44.'),
    question('thermal', 'thermals-and-heterogeneity', 'A system has a thermal resistance of 2 K/W, a 30 °C room and a 90 °C junction limit. What power can it sustain?', ['30 W', '60 W', '120 W'], 0, '(90 − 30)/2 = 30 W.'),
    question('amdahl', 'amdahl-roofline-benchmarks', 'A part that takes 75% of the time is made 5 times faster. What is the overall speedup?', ['2.5', '3.75', '5'], 0, '1/(0.25 + 0.75/5) = 1/0.40 = 2.5.'),
    question('evidence', 'choosing-a-platform', 'Which evidence best supports choosing between two processors?', ['Repeated results after warm-up on the target workload', 'Repeated results from short bursts before warm-up', 'Repeated results from a kernel chosen for its peak throughput'], 0, 'Repeated steady runs capture sustained performance and its variation. A short burst can benefit from boost clocks, and a peak-throughput kernel can stress a different resource from the target workload.'),
  ]),
};

export const capstone = {
  id: 'architecture-evaluation-capstone',
  title: 'Evaluate a workload on two platforms',
  description: 'Write and defend a short architecture evaluation using the models from this course. The closed questions below check the reasoning you will need in your report.',
  task: `Choose a workload such as a video filter, a database scan, a simulation step or a sensor-processing loop. Evaluate the same job on two candidate platforms. For a real platform, identify the sources or measurements behind your inputs. For an invented platform, state the assumptions.

1. **Describe the job.** Give its input size, working set in bytes, amount of work in suitable units, estimated parallel fraction and power limit. If you use Roofline, state the floating-point operations and the bytes transferred across the memory interface you will model.
2. **Estimate execution time for each candidate.** Use $T = N \\times \\text{CPI} \\times t_\\text{clk}$ when instruction count and cycles per instruction (CPI) describe the execution. State how you estimated CPI, including stalls. If that model is unsuitable, explain why and use work divided by a documented, measured or assumed sustained rate, or measure the elapsed time of repeated runs. Include launch and data transfer when they count toward the job time.
3. **Estimate the memory limit for each candidate.** Choose an applicable model. For average memory access time (AMAT), use candidate hit times, workload miss rates and miss penalties. For Roofline, use arithmetic intensity and bandwidth at the same interface, alongside the compute peak. Explain which resource limits the workload. If neither model fits, explain why and supply other evidence such as measured sustained bandwidth or access latency for a comparable access pattern. State any assumptions about geometry or page size that affect your result.
4. **Estimate scaling and sustained power.** Calculate Amdahl speedup and its limit using the candidate’s core count or the estimated speedup of the accelerated part. Use that factor directly in the equation if it lies between lab slider settings. Compare candidate power at the intended operating point with the sustainable thermal budget or a documented sustained limit. State the cooling assumptions.
5. **Recommend a platform.** State the evidence, uncertainties and one new result that would change your recommendation. Record at least three reproducible lab runs, with the lab name, settings and output. For each, explain the analogy and where it stops. The Cache lab has a 512 B cache and preset traces. The Performance lab’s thermal mode compares four fixed operating points.`,
  criteria: [
    'The workload description specifies the input size, work, working set, parallel fraction and power limit. Any Roofline intensity uses bytes at the stated interface.',
    'Each candidate has a comparable job-time estimate with justified CPI terms, an evidenced throughput model or repeated timing measurements.',
    'Each candidate has an AMAT or Roofline estimate from stated inputs, or comparable latency or bandwidth evidence with a reason the models were inapplicable. The report identifies the limiting resource.',
    'The scaling estimate applies Amdahl\'s law with the stated parallel fraction and shows the cap.',
    'The power estimate checks the candidate’s intended operating point against its thermal budget or a documented sustained limit.',
    'At least three results are reproduced in the course labs. Each names the lab, settings, output and limits of the analogy to the candidate.',
    'The recommendation states its assumptions, the risks and what evidence would change the decision.',
    'No claim relies on the instruction-set name alone.',
  ],
  questions: [
    question('iron', 'cpu-time-and-cpi', 'A report says design X is 20% faster than design Y. Which three quantities let you check the claim with the execution-time equation T = N × CPI × clock period?', ['Instruction count, CPI and clock period', 'Peak FLOP/s, cache size and price', 'Core count, power rating and instruction set name'], 0, 'Execution time is the product of instruction count, cycles per instruction and clock period. The other items do not determine it alone.'),
    question('amat', 'locality-and-amat', 'Cache A has a 1-cycle hit time and a 10% miss rate. Cache B has a 2-cycle hit time and a 5% miss rate. The miss penalty is 40 cycles. Which has the lower AMAT?', ['B, at 4 cycles against 5 cycles', 'A, at 5 cycles against 6 cycles', 'Neither, because both are 5 cycles'], 0, 'Cache A gives 1 + 0.10 × 40 = 5 cycles. Cache B gives 2 + 0.05 × 40 = 4 cycles. The lower miss rate outweighs the longer hit time.'),
    question('claim', 'amdahl-roofline-benchmarks', 'A report claims a 12 times speedup on 8 cores for a program that is 95% parallel. What does Amdahl\'s law say?', ['The most 8 cores can give is about 5.9, so the claim needs another explanation', 'The claim is plausible because Amdahl allows superlinear gains', 'The claim is exact because 95% is nearly all the program'], 0, 'S = 1/(0.05 + 0.95/8) = 5.93. A speedup above the core count suggests a measurement difference, such as a different cache effect, and needs explanation.'),
    question('burst', 'thermals-and-heterogeneity', 'A platform comparison uses a 15-second burst. What should be added before a decision?', ['A run long enough to reach thermal steady state', 'A larger peak figure from the datasheet', 'The name of the instruction set'], 0, 'A burst may use a boost that cooling cannot hold. Sustained performance appears only after the temperature settles.'),
    question('pages', 'tlb-reach-and-cache-indexing', 'A program reads randomly over 1 GiB with 4 KiB pages and a TLB with 1536 entries, which has a 6 MiB reach. Which change most reduces translation misses?', ['Use 2 MiB pages', 'Add a branch predictor', 'Lower the clock frequency'], 0, 'With 2 MiB pages the same TLB reaches 3 GiB, covering the 1 GiB working set. The other changes do not affect translation.'),
  ],
};
