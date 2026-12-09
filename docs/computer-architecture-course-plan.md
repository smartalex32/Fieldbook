# Computer Architecture course plan

## Audience and scope

`computer-architecture` is a standalone course in **Software engineering and architecture** for STEM professionals who write programs and want to know what the hardware does with them. It starts from bits and logic gates, builds a small RISC-V processor in stages, and ends with the decisions that dominate modern systems: caches, virtual memory, multicore coherence, vector and GPU hardware, power, heat and platform choice. Difficulty at entry is **Foundations**. Depth rises to engineering practice from the pipeline unit onward.

Entry skills (each is observable):

- Read and write short programs with loops, functions and arrays, and trace one by hand.
- Convert a small number between binary, hexadecimal and decimal, or follow the conversion when the course shows it.
- Use powers of two and base-2 logarithms (for example, 4 KiB is 2¹² bytes). `bits-and-integers` and `cache-organisation` teach the arithmetic in place. A linked refresher covers logarithms.
- Read a table or a timeline with time on the horizontal axis.
- Work with rates and ratios, such as "1 miss in 20 accesses" or "800 picoseconds per cycle".

Defaults applied from the [course agent brief](course-agent-brief.md): the audience is STEM professionals including software engineers; scope is the shared core of two or more university syllabi followed by real-world applications; no review pause; SI units and international English. Additional choices recorded here:

- **One teaching ISA.** RISC-V RV32I carries every example, because it is small, regular and openly specified. Arm (AArch64) and x86-64 appear in comparison lessons and tables, not as full instruction references.
- **Synthetic, labelled numbers.** Component delays, cache sizes, latencies and power parameters in worked examples and labs are teaching values chosen to give round arithmetic. Each states that it is illustrative. Where a lesson quotes a real constant (RISC-V register count, warp size, x86 maximum instruction length, page size) it cites the source that fixes it.
- **No exploit content.** Speculative execution is taught as a performance mechanism. The one security remark states the defensive principle and links outward. No attack mechanism, gadget or reproduction appears.
- **Benign public examples only.** Programs are small arithmetic, array, loop and pointer examples.
- **Study-time basis.** 6 minutes per explanation-only reading, 16 minutes per practice lesson, 18 minutes for a lesson that carries a lab, about 15 minutes per unit review and 90 minutes for the capstone. The overview total is the sum, 828 minutes (see the register below).
- **Discipline.** `software`, beside Embedded & Real-Time Systems and Concurrency. The integration owner may move it.

## Preparation by stage

| Skill or concept | First lesson that uses it | Earlier lesson, introductory bridge, or linked refresher |
| --- | --- | --- |
| Write a number in binary and hexadecimal, add two's complement values | `bits-and-integers` | The lesson teaches it from place value. `what-a-processor-does` gives the reason first. |
| Boolean AND, OR, NOT and a truth table | `gates-and-adders` | Taught in the lesson. Refresher: Electrical Engineering Fundamentals · Logic levels, gates and state. |
| Clock period and frequency as reciprocals | `clocks-and-registers` | Taught in the lesson. `bits-and-integers` is not needed. |
| Memory as an array of bytes with numbered addresses | `rv32i-registers-and-arithmetic` | `what-an-isa-promises` introduces registers and memory before any instruction. |
| Read a branch or call in assembly | `branches-calls-and-the-stack` | `rv32i-registers-and-arithmetic` and `what-an-isa-promises`. |
| Split a 32-bit word into bit fields | `instruction-encoding` | `bits-and-integers` for hexadecimal and masks. |
| Trace one instruction through hardware | `datapath-and-control` | `from-instruction-to-hardware` and `instruction-encoding`. |
| Compute execution time from a count, a CPI and a period | `cpu-time-and-cpi` | The lesson gives a worked example. The unit reading explains cycles per instruction in words. |
| Read a space–time table of instructions against clock cycles | `five-stage-pipeline` | `overlapping-work` builds a laundry timeline first. |
| Reason about a dependence between two instructions | `data-hazards-forwarding` | `five-stage-pipeline` shows when each stage reads and writes a register. |
| Estimate a probability from counts | `branch-prediction` | `guessing-ahead` frames a prediction as a rate of being right. |
| Read a dependence graph | `superscalar-and-dependences` | The lesson draws one from four instructions before using the term. |
| Powers of two and base-2 logarithms for address bits | `cache-organisation` | Taught in place with worked bit counts. Refresher: Applied Engineering Mathematics · Exponentials and logarithmic ratios. |
| Weighted average (expected value) | `locality-and-amat` | The lesson builds average access time from a hit rate and a penalty. |
| Bandwidth as bytes per second and latency as seconds | `dram-latency-and-bandwidth` | `why-memory-has-levels` contrasts the two in words first. |
| Log–log plot axes | `dram-latency-and-bandwidth` | The lesson and its lab explain equal spacing by ratios before the first roofline. `amdahl-roofline-benchmarks` reuses the method. |
| Concurrent writes from two threads | `cache-coherence` | `sharing-memory-between-cores` introduces the problem with an everyday analogy. Linked later: Concurrency & Parallel Programming. |
| Voltage squared and frequency in a power formula | `power-and-dvfs` | `limits-of-faster-chips` explains why voltage matters before the formula. |

## Sources

Inspected on 8 December 2026 and checked again for the independent review on 9 December 2026. **Confirmed** means the page or document was opened and the cited items were read. **Reported** means a search result or secondary summary supports the claim and the primary document was not opened in this environment. **Not retrievable** means the publisher blocks automated access, so only the citation is recorded.

| Key | Citation and status |
| --- | --- |
| CS61C | Dan Garcia, UC Berkeley CS 61C, *Great Ideas in Computer Architecture (Machine Structures)*, Fall 2026, [course site](https://cs61c.org/fa26/). **Confirmed.** Used for the lecture list (number representation, RISC-V basics through procedures, instruction formats, single-digital-system logic, state, ALU, single-cycle datapath and control, five-stage pipeline and hazards, caches, parallelism, virtual memory). Syllabus 1 of 2. The notes on [loads and stores](https://notes.cs61c.org/content/datapath/load-store/) and [forwarding paths](https://notes.cs61c.org/content/pipeline-hazards/data-hazards/#43-forwarding-paths) support the datapath and hazard lessons. |
| MIT6004 | Chris Terman, MIT 6.004, *Computation Structures*, Spring 2017, [OpenCourseWare](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/) and [syllabus](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/syllabus/). **Confirmed.** Chapters 1–21 (information, digital abstraction, CMOS, combinational and sequential logic, finite-state machines, performance, design trade-offs, instruction set design, procedures and stacks, the Beta processor, caches, pipelining, virtual memory, concurrency, parallel processing). Syllabus 2 of 2, independent of CS61C. |
| MIT6823 | Arvind and Joel Emer, MIT 6.823, *Computer System Architecture*, Fall 2005, [OpenCourseWare](https://ocw.mit.edu/courses/6-823-computer-system-architecture-fall-2005/) and [calendar](https://ocw.mit.edu/courses/6-823-computer-system-architecture-fall-2005/pages/calendar/). **Confirmed.** Sessions L1–L25 supply the advanced topics: pipeline hazards, multilevel memory, virtual memory, out-of-order execution and renaming, branch prediction, superscalar, coherence, consistency, VLIW, vectors, multithreading. Syllabus for the architecture half. The 2026 successor course is [6.5900](https://csg.csail.mit.edu/6.5900/). |
| PH | David A. Patterson and John L. Hennessy, *Computer Organization and Design: The Hardware/Software Interface, RISC-V Edition*, 2nd ed., Morgan Kaufmann, 2020, [publisher page and table of contents](https://www.elsevier.com/books/computer-organization-and-design-risc-v-edition/patterson/978-0-12-820331-6). **Confirmed** (table of contents: 1 Computer Abstractions and Technology; 2 Instructions; 3 Arithmetic; 4 The RISC-V Processor; 5 Large and Fast: Exploiting Memory Hierarchy; 6 Parallel Processors from Client to Cloud; Appendices A logic design, B GPUs, C control, D RISC survey). Chapter-level citations only. |
| HP | John L. Hennessy and David A. Patterson, *Computer Architecture: A Quantitative Approach*, 6th ed., Morgan Kaufmann, 2017, [publisher page and table of contents](https://www.elsevier.com/books/computer-architecture/hennessy/978-0-12-811905-1). **Confirmed** (1 Fundamentals; 2 Memory Hierarchy; 3 ILP; 4 DLP in vector, SIMD and GPU; 5 Multiprocessors and TLP; 6 Warehouse-scale; 7 Domain-specific architectures; Appendices A ISA principles, B memory hierarchy review, C pipelining, F interconnect, G vector, H VLIW, J arithmetic, K ISA survey, L address translation). Chapter-level citations only. |
| RVISA | RISC-V International, *The RISC-V Instruction Set Manual, Volume I: Unprivileged ISA*, [RV32I base and RV32/64G instruction listings](https://docs.riscv.org/reference/isa/v20260120/unpriv/rv32.html), [opcode listings](https://docs.riscv.org/reference/isa/v20260120/unpriv/rv-32-64g.html). **Confirmed:** 32 integer registers with x0 hardwired to zero, four core formats R/I/S/U plus B/J variants, fixed 32-bit instructions, branch offsets in multiples of two bytes with ±4 KiB range, opcodes for the instructions the course uses. |
| RVA/RVWMO | RISC-V International, [A extension for atomics](https://docs.riscv.org/reference/isa/unpriv/a-st-ext.html) and [RVWMO memory ordering](https://docs.riscv.org/reference/isa/unpriv/rvwmo.html). LR/SC reservation sets and acquire and release ordering. |
| RVV | RISC-V International, [V extension for vectors](https://docs.riscv.org/reference/isa/unpriv/v-st-ext). Vector length configuration and vector-length-agnostic execution. |
| RVPRIV | RISC-V International, *Volume II: Privileged Architecture*, [Supervisor-level ISA, Sv32](https://docs.riscv.org/reference/isa/v20260120/priv/supervisor.html). **Confirmed:** Sv32 page size 4 KiB, two levels, 4-byte page-table entries. |
| ABI | RISC-V International, *RISC-V ABIs Specification*, [register convention](https://docs.riscv.org/reference/abi/v1.0/riscv-cc-register-convention.html). **Confirmed:** x1 ra, x2 sp, x10–x17 a0–a7, x5–x7 and x28–x31 temporaries, x8–x9 and x18–x27 saved registers. |
| Arm | Arm Ltd., *Arm Architecture Reference Manual for A-profile architecture* (DDI 0487), [documentation hub](https://developer.arm.com/documentation/ddi0487/latest) and Arm’s [*The A64 ISA and compilers*, instruction-set highlights](https://developer.arm.com/community/arm-community-blogs/b/architectures-and-processors-blog/posts/the-a64-isa-and-compilers). **Confirmed** (Arm’s article). Supports 31 general-purpose registers X0–X30 and fixed-length 32-bit A64 instructions. |
| Intel | Intel Corp., *Intel 64 and IA-32 Architectures Software Developer's Manual*, [volume index](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html). Vol. 2A §2.2.1 **confirmed** the 15-byte limit in the [publisher’s volume PDF](https://www.intel.com/content/dam/www/public/us/en/documents/manuals/64-ia-32-architectures-software-developer-vol-2a-manual.pdf). Vol. 1 §3.4.1.1 reports 16 general-purpose registers in 64-bit mode, and Vol. 3A §4.5 describes paging. |
| Roofline | Samuel Williams, Andrew Waterman and David Patterson, *Roofline: An Insightful Visual Performance Model for Multicore Architectures*, CACM 52(4), 2009, [technical report EECS-2008-134, §2](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2008/Archive/EECS-2008-134.pdf). **Confirmed** (report). Attainable performance equals the lesser of peak compute and arithmetic intensity times memory bandwidth. |
| Amdahl | Gene M. Amdahl, *Validity of the single processor approach to achieving large scale computing capabilities*, AFIPS Spring Joint Computer Conference, 1967, pp. 483–485, [DOI](https://doi.org/10.1145/1465482.1465560). **Recalled, full paper unretrievable in this pass.** The lesson states the formula from the textbooks above. |
| Drepper | Ulrich Drepper, *What Every Programmer Should Know About Memory*, 2007, [PDF](https://www.akkadia.org/drepper/cpumemory.pdf). **Confirmed** (document responds). Cache, DRAM and NUMA behaviour from a programmer's view. |
| CUDA | NVIDIA, *CUDA Programming Guide*, [Programming model](https://docs.nvidia.com/cuda/cuda-programming-guide/01-introduction/programming-model.html) and [Unified Memory](https://docs.nvidia.com/cuda/cuda-programming-guide/04-special-topics/unified-memory.html). **Confirmed:** threads execute in groups of 32 called warps in a single-instruction multiple-threads model; masked-off threads handle divergent branches. |
| Metal | Apple, [Choosing a resource storage mode for Apple GPUs](https://developer.apple.com/documentation/metal/choosing-a-resource-storage-mode-for-apple-gpus). **Confirmed** (page responds). Apple GPUs share system memory with the CPU. |
| TPU | Norman P. Jouppi and others, *In-Datacenter Performance Analysis of a Tensor Processing Unit*, ISCA 2017, [arXiv:1704.04760](https://arxiv.org/abs/1704.04760). **Confirmed** (abstract page). Domain-specific accelerator built around a matrix multiply unit. |
| SPEC | Standard Performance Evaluation Corporation, [SPEC CPU 2017 overview](https://www.spec.org/cpu2017/Docs/overview.html). **Confirmed.** Benchmark suite composition and reporting. |
| STREAM | John D. McCalpin, [STREAM: sustainable memory bandwidth](https://www.cs.virginia.edu/stream/). **Confirmed.** Bandwidth measured with simple vector kernels. |
| Primer | Daniel J. Sorin, Mark D. Hill and David A. Wood, *A Primer on Memory Consistency and Cache Coherence*, Morgan & Claypool, 2011, [DOI](https://doi.org/10.2200/S00346ED1V01Y201104CAC016). **Reported** (DOI resolves to the publisher page). MESI states, snooping and consistency models. |
| Dennard | Robert H. Dennard and others, *Design of ion-implanted MOSFET's with very small physical dimensions*, IEEE JSSC 9(5), 1974, [DOI](https://doi.org/10.1109/JSSC.1974.1050511). **Reported** (DOI resolves). Origin of constant-field scaling. |
| Speculation | Intel, [Security Advisory INTEL-SA-00088](https://www.intel.com/content/www/us/en/security-center/advisory/intel-sa-00088.html), description and recommendations, originally published 2018. **Confirmed.** Supports the discussion of information disclosure and coordinated platform defences. |
| Nand | Noam Nisan and Shimon Schocken, [nand2tetris](https://www.nand2tetris.org/). **Confirmed.** Optional hands-on companion for logic through a computer. |

## Coverage map

Syllabus keys: CS61C lectures (L), MIT 6.004 chapters (C), MIT 6.823 sessions (S), P&H and H&P chapters.

| Topic | Reference | Destination |
| --- | --- | --- |
| Great ideas, abstraction layers | CS61C L1; PH 1; C1 | `what-a-processor-does` |
| Number representation, two's complement, overflow | CS61C L2; C1; PH 2–3 | `bits-and-integers` |
| C pointers, arrays, strings, memory management, generics, abstract data types | CS61C L3–L7 | Deferred: programming-language prerequisite. Pointers and arrays appear as address arithmetic in `rv32i-registers-and-arithmetic`. |
| Floating-point representation | CS61C L8; PH 3 | Deferred: link Numerical Methods · Binary floating-point. Floating-point units appear in `simd-and-vectors` and `amdahl-roofline-benchmarks`. |
| Digital abstraction, noise margins, CMOS | C2, C3 | Deferred: Electrical Engineering Fundamentals · Logic levels, gates and state and Diodes, transistors and operating points. `gates-and-adders` summarises. |
| Combinational logic, adders, ALU | CS61C L17, L19; C4; PH 3, A | `gates-and-adders` |
| State, registers, clocking, timing | CS61C L18; C5, C7; PH A | `clocks-and-registers` |
| Finite-state machines and control sequencing | C6; PH C | Deferred: single-cycle control is combinational and the course omits multicycle FSM and microcode design. `isa-families` names microcode. |
| Instruction-set design, RISC and CISC, stack and register ISAs | C9; S1–S3; PH 2, D; HP A, K | `what-an-isa-promises`, `isa-families` |
| RISC-V arithmetic, data transfer, decisions | CS61C L9–L11; C10; PH 2 | `rv32i-registers-and-arithmetic`, `branches-calls-and-the-stack` |
| Procedures, stack, calling convention | CS61C L12; C12 | `branches-calls-and-the-stack` |
| Instruction formats | CS61C L13–L14; C9 | `instruction-encoding` |
| Compiler, assembler, linker, loader; compilers | CS61C L15; C11 | Deferred to the planned Programming Languages & Compiler Engineering course. |
| Single-cycle datapath and control | CS61C L20–L22; C13; PH 4 | `from-instruction-to-hardware`, `datapath-and-control` |
| Performance, CPI, clock period, latency and throughput | CS61C L30; C7; PH 1; HP 1 | `cpu-time-and-cpi`, `overlapping-work` |
| Pipelining and pipeline hazards | CS61C L23–L25; C15; S5–S6; PH 4; HP C | `overlapping-work`, `five-stage-pipeline`, `data-hazards-forwarding`, `control-and-structural-hazards` |
| Branch prediction and speculation | S13; HP 3 | `guessing-ahead`, `branch-prediction` |
| Superscalar issue, dependences, VLIW | S11, S14, S21; HP 3, H | `superscalar-and-dependences` (VLIW as a concept) |
| Out-of-order execution, renaming, reorder buffer | S12; HP 3 | `out-of-order-execution` |
| Microprogramming | S4; PH C | Deferred: historical and rarely used for teaching modern cores. |
| Microprocessor evolution | S15 | `limits-of-faster-chips` |
| Multilevel memory technology, DRAM | S7; C14; PH 5; HP 2 | `why-memory-has-levels`, `dram-latency-and-bandwidth` |
| Cache organisation, miss types, replacement, write policy | CS61C L26–L29; C14; S8; PH 5; HP 2, B | `locality-and-amat`, `cache-organisation`, `multilevel-caches-and-software` |
| Cache optimisations, prefetch, blocking | S8; HP 2 | `multilevel-caches-and-software` |
| Virtual memory, page tables, TLB | CS61C L36–L37; C16; S9–S10; PH 5; HP L | `why-addresses-are-translated`, `page-tables-and-tlb`, `tlb-reach-and-cache-indexing` |
| Virtualizing the processor, processes, devices and interrupts | C17, C18 | Excluded here, owned by Linux & Operating Systems and Embedded & Real-Time Systems. |
| Virtual machines | S25 | Excluded here, owned by Linux & Operating Systems · Virtual machines and layered isolation. |
| Concurrency, synchronisation, sequential consistency, relaxed models | CS61C L33; C19; S16, S20 | `ordering-and-atomics`; software view deferred to Concurrency & Parallel Programming. |
| Cache coherence, snooping, directories | S17–S19; PH 6; HP 5; Primer | `sharing-memory-between-cores`, `cache-coherence`, `scaling-and-numa` |
| Multithreaded processors | S23 | `gpu-execution` (latency hiding by switching threads) and `scaling-and-numa` (simultaneous multithreading named). |
| SIMD, vector computers | CS61C L31; S22; HP 4, G | `one-operation-many-values`, `simd-and-vectors` |
| GPUs | CS61C L35 (guest); PH B; HP 4 | `gpu-execution` |
| Domain-specific accelerators | HP 7 | `accelerators-and-unified-memory` |
| Thread-level parallelism, MIMD, parallel processing | CS61C L32, L34; C21; PH 6 | `sharing-memory-between-cores`, `scaling-and-numa` |
| Amdahl's law, speedup | CS61C L30; PH 1, 6; HP 1 | `amdahl-roofline-benchmarks` |
| Power wall, energy, dependability, cost | PH 1; HP 1 | `limits-of-faster-chips`, `power-and-dvfs`, `thermals-and-heterogeneity` |
| Reliable architectures, ECC | S24 | Deferred: named in `dram-latency-and-bandwidth` only. |
| Warehouse-scale computing | HP 6 | Deferred: Infrastructure & Cloud Architecture owns it. |
| Interconnection networks, buses, system-level communication | C20; HP F | Deferred: `scaling-and-numa` names the interconnect. |
| ARM, x86 and RISC-V comparison | PH D; HP K | `isa-families`, `choosing-a-platform` |
| Unified memory | CUDA; Metal | `accelerators-and-unified-memory` |
| Benchmarks, reporting | HP 1; SPEC; STREAM | `amdahl-roofline-benchmarks` |

## Outline

I marks an explanation-only unit opening. Lessons list concepts in teaching order. Figures: F1 `arch-single-cycle-datapath`, F2 `arch-pipeline-register-cuts`, F3 `arch-cache-address-split`, F4 `arch-memory-hierarchy-pyramid`, F5 `arch-virtual-to-physical-walk` (the five Gemini figures), F6 `arch-ripple-adder`, F7 `arch-instruction-formats`, F8 `arch-stack-frame`, F9 `arch-mesi-states`, F10 `arch-simd-lanes`, F11 `arch-unified-memory`. Each practice lesson has three concepts, one worked example, one or two revealable questions and a source list.

| Group and unit | Lesson ID · title | Concepts in teaching order | Prerequisites | Media |
| --- | --- | --- | --- | --- |
| Foundations · Bits, gates and state | `what-a-processor-does` · What happens when a program runs? (I) | Layers from source to circuits; a processor repeats fetch, decode, execute; why the machine exposes a contract | Entry | — |
| | `bits-and-integers` · Bits, integers and overflow | Place value in base 2; two's complement; overflow and sign extension | `what-a-processor-does` | Check |
| | `gates-and-adders` · Gates, adders and the ALU | Truth tables and NAND; full adder and ripple carry delay; ALU operation select and flags | `bits-and-integers` | F6 |
| | `clocks-and-registers` · Clocks, registers and the critical path | Edge-triggered storage; clock period from the longest path; register file | `gates-and-adders` | — |
| Foundations · The instruction set | `what-an-isa-promises` · What does a processor promise to software? (I) | Registers, memory and instructions; ISA versus implementation; why the contract outlives chips | `clocks-and-registers` | — |
| | `rv32i-registers-and-arithmetic` · Read RISC-V arithmetic and memory instructions | 32 registers and x0; add/addi and load/store; byte addresses, alignment, endianness | `what-an-isa-promises` | — |
| | `branches-calls-and-the-stack` · Branches, calls and the stack | Compare-and-branch; jal/jalr and return; calling convention and frame | `rv32i-registers-and-arithmetic` | F8 |
| | `instruction-encoding` · Encode and decode instructions | R, I, S fields; B and J immediates; worked encoding and decoding | `branches-calls-and-the-stack`, `bits-and-integers` | F7, check |
| | `isa-families` · RISC, CISC and the ISA families | Load-store versus memory operands; fixed versus variable length; RISC-V, Arm and x86 compared | `instruction-encoding` | — |
| Processor · The single-cycle processor | `from-instruction-to-hardware` · How does hardware carry out one instruction? (I) | Five jobs per instruction; one path per class; why control signals exist | `isa-families` | — |
| | `datapath-and-control` · The datapath and its control signals | Components; control signals per instruction; trace add, lw, sw, beq | `from-instruction-to-hardware`, `instruction-encoding` | F1, lab `datapath` |
| | `cpu-time-and-cpi` · CPU time, CPI and the clock period | Iron law; slowest-path clock; CPI from an instruction mix | `datapath-and-control` | — |
| Processor · Pipelining | `overlapping-work` · Why overlap the stages? (I) | Laundry timeline; latency versus throughput; limits from unbalanced stages | `cpu-time-and-cpi` | — |
| | `five-stage-pipeline` · The five-stage pipeline | Five stages and pipeline registers; space–time table; ideal CPI and speedup | `overlapping-work` | F2, lab `pipeline`, check |
| | `data-hazards-forwarding` · Data hazards and forwarding | Read-after-write; stalls without forwarding; forwarding paths; load-use bubble | `five-stage-pipeline` | lab `pipeline`, check |
| | `control-and-structural-hazards` · Control and structural hazards | Branch penalty by resolution stage; structural conflict; CPI with stalls | `data-hazards-forwarding` | lab `pipeline` |
| Processor · Prediction and out-of-order execution | `guessing-ahead` · Why guess which way a branch goes? (I) | Cost of waiting; guess and recover; accuracy as a rate | `control-and-structural-hazards` | — |
| | `branch-prediction` · Branch predictors | Static and one-bit; two-bit counter; history and gshare; BTB and return stack | `guessing-ahead` | lab `branch`, check |
| | `superscalar-and-dependences` · Superscalar issue and dependences | Issue width and IPC; true and name dependences; static scheduling and VLIW | `branch-prediction` | — |
| | `out-of-order-execution` · Renaming, reservation stations and the reorder buffer | Renaming; dataflow issue; in-order commit and precise state | `superscalar-and-dependences` | lab `schedule` |
| Memory · The memory hierarchy | `why-memory-has-levels` · Why does memory come in levels? (I) | Fast and small versus slow and large; locality; desk and library | `out-of-order-execution` | F4 |
| | `dram-latency-and-bandwidth` · DRAM latency and bandwidth | SRAM versus DRAM; row buffer; bandwidth, latency and bytes in flight | `why-memory-has-levels` | lab `memory` |
| | `locality-and-amat` · Locality, hit rate and average access time | Temporal and spatial locality; AMAT; the three miss types | `dram-latency-and-bandwidth` | — |
| | `cache-organisation` · Mapping addresses into a cache | Tag, index, offset; direct-mapped to fully associative; replacement and write policy | `locality-and-amat` | F3, lab `cache`, check |
| | `multilevel-caches-and-software` · Multilevel caches, prefetching and loop order | Local and global miss rate; multilevel AMAT; prefetch and blocking | `cache-organisation` | lab `cache` |
| Memory · Virtual memory in hardware | `why-addresses-are-translated` · Why do programs not use physical addresses? (I) | Isolation, relocation, large address spaces; pages | `multilevel-caches-and-software` | — |
| | `page-tables-and-tlb` · Page tables and the TLB | Virtual page number and offset; two-level walk; TLB hit and miss; faults | `why-addresses-are-translated` | F5, lab `translate` |
| | `tlb-reach-and-cache-indexing` · TLB reach, huge pages and cache indexing | Effective access time; TLB reach; huge pages; virtually indexed caches | `page-tables-and-tlb` | lab `memory` |
| Parallel hardware · Multicore and coherence | `sharing-memory-between-cores` · What changes when cores share memory? (I) | Private caches and stale copies; coherence versus ordering | `tlb-reach-and-cache-indexing` | — |
| | `cache-coherence` · Cache coherence and false sharing | MESI states; snooping and directories; false sharing | `sharing-memory-between-cores` | F9, lab `coherence`, check |
| | `ordering-and-atomics` · Memory ordering and atomic instructions | Store buffers; sequential consistency versus weaker models; fences and atomics | `cache-coherence` | — |
| | `scaling-and-numa` · Multicore scaling, shared caches and NUMA | Shared last-level cache; bandwidth saturation; NUMA; simultaneous multithreading | `ordering-and-atomics` | — |
| Parallel hardware · SIMD, GPUs and accelerators | `one-operation-many-values` · Why do one instruction on many values? (I) | Data parallelism; lanes; when work fits | `scaling-and-numa` | — |
| | `simd-and-vectors` · SIMD and vector instructions | Lanes and registers; masks and tails; vector-length-agnostic designs; peak throughput | `one-operation-many-values` | F10 |
| | `gpu-execution` · GPU threads, warps and latency hiding | SIMT and warps; divergence; hiding latency with many threads | `simd-and-vectors` | — |
| | `accelerators-and-unified-memory` · Accelerators, data movement and unified memory | Domain-specific hardware; offload break-even; discrete versus unified memory | `gpu-execution` | F11, lab `performance` |
| Decisions · Performance, power and heat | `limits-of-faster-chips` · Why did clock speeds stop rising? (I) | Dynamic power; the end of frequency growth; more cores and specialisation | `accelerators-and-unified-memory` | — |
| | `power-and-dvfs` · Power, energy and voltage scaling | α C V² f; DVFS; energy per task and race to idle | `limits-of-faster-chips` | lab `performance`, check |
| | `thermals-and-heterogeneity` · Heat, throttling and heterogeneous cores | Junction temperature; sustained versus burst; big and little cores | `power-and-dvfs` | lab `performance` |
| | `amdahl-roofline-benchmarks` · Amdahl's law, roofline and honest benchmarks | Amdahl; roofline; benchmark pitfalls | `thermals-and-heterogeneity`, `dram-latency-and-bandwidth` | lab `performance` |
| | `choosing-a-platform` · Compare Arm, x86 and RISC-V platforms for a workload | Workload profile; evidence list; decision record | `amdahl-roofline-benchmarks` | — |

Unit reviews are `bits-and-state-review`, `instruction-set-review`, `single-cycle-review`, `pipelining-review`, `prediction-review`, `hierarchy-review`, `virtual-memory-review`, `multicore-review`, `data-parallel-review` and `performance-review`. The course ends with the capstone `architecture-evaluation-capstone`, which uses candidate-specific execution, memory, scaling and sustained-power evidence. Three reproducible lab runs illustrate relationships alongside the estimates. Scored lesson checks sit in `bits-and-integers`, `instruction-encoding`, `five-stage-pipeline`, `data-hazards-forwarding`, `branch-prediction`, `cache-organisation`, `cache-coherence` and `power-and-dvfs`.

Counts: 5 groups, 10 units, 41 lessons (10 introductions, 31 practice lessons), 11 figures, 9 labs with 16 placements, 10 unit reviews, 8 lesson checks and 1 capstone.

## Labs

All labs are lazy React components over pure JavaScript models in `labs/`. They use `Slider`, `Metrics`, `Legend` and `Axes` from PlotKit, native `<select>`, checkbox and button controls, no timers, and an inspect-data table in a `details` element.

| Lab | Relationship shown | Controls | Lessons | Assumptions and limits |
| --- | --- | --- | --- | --- |
| `datapath` · Trace one instruction through the datapath | Which components and control signals each RV32I instruction uses, and what changes in registers, memory and the program counter | Program, Step | `datapath-and-control` | Executes the RV32I subset add, sub, and, or, xor, slt, addi, andi, ori, xori, slti, slli, lw, sw, beq, bne, blt, jal, jalr, lui. Word-aligned loads and stores only. No exceptions. Delays are illustrative (200 ps memory and ALU, 100 ps register file). |
| `pipeline` · Pipeline and hazard explorer | Stalls, flushes and forwarding in a five-stage in-order pipeline | Program workload, Forwarding, Branch resolution, Cycle | `five-stage-pipeline`, `data-hazards-forwarding`, `control-and-structural-hazards` | Register file writes in the first half and reads in the second half of a cycle. Stores need their base in EX and data in MEM. Store data can arrive from MEM/WB in MEM or be captured one stage earlier. The transfer table identifies EX/MEM and MEM/WB and separately records first availability. Separate instruction and data memories. Perfect memory (no cache misses). Branch targets known when fetched. |
| `branch` · Branch predictor explorer | How predictor state and history change accuracy and CPI | Branch pattern, Predictor, Penalty, Event | `branch-prediction` | The tables have 16 entries. The two static branches in the correlated fixture use disjoint index ranges. Fixtures are synthetic. Branch frequency fixed at 20%. |
| `schedule` · Instruction scheduler | In-order versus out-of-order issue, window size and renaming | Program, Issue order, Issue width, Window size, Renaming, Load latency | `out-of-order-execution` | Dataflow model with unit-latency ALU, 3-cycle multiply and a chosen load latency. Perfect branch prediction. No structural limits other than issue width. In-order commit. |
| `cache` · Cache hierarchy explorer | Block size, associativity, replacement and access pattern against hit rate, miss type and AMAT | Access trace, Associativity, Replacement, Block size, Miss penalty, Access | `cache-organisation`, `multilevel-caches-and-software` | 512-byte, single-level, write-allocate cache. 32-bit addresses. 3C classes use a fully associative LRU reference. Hit time 1 cycle. Preset traces only. |
| `memory` · Memory access and roofline | Roofline bound, DRAM row-buffer behaviour, bytes in flight and TLB reach | Arithmetic intensity, Peak compute, Memory bandwidth, Page and access preset | `dram-latency-and-bandwidth`, `tlb-reach-and-cache-indexing` | One kernel at a time. Row-hit and row-miss times, 64-byte lines, ten outstanding misses and a 64-entry TLB are illustrative and fixed. No caches between the core and memory in the bandwidth model. |
| `translate` · Address translation walk | Virtual to physical translation with a TLB and a two-level Sv32 page table | Access pattern, TLB entries, Page size, Step | `page-tables-and-tlb` | RISC-V Sv32 layout with 4 KiB pages or 4 MiB megapages. Fully associative LRU TLB. Fixture page table. Faults stop the access. |
| `coherence` · Coherence trace | MESI states, bus transactions and false sharing | Scenario, Layout, Step | `cache-coherence` | Snooping bus, write-back invalidate MESI, three cores, one or two lines. No store buffers and no directory. |
| `performance` · Performance, power and offload | Amdahl speedup, dynamic power, thermal limits and offload break-even | Mode, per-mode sliders | `accelerators-and-unified-memory`, `power-and-dvfs`, `thermals-and-heterogeneity`, `amdahl-roofline-benchmarks` | Four modes with stated parameter sets. Voltage–frequency pairs and thermal resistance are illustrative. Steady-state temperature only. |

### Model witnesses

Use these values to cross-check the teaching models.

- `add x3, x1, x2` encodes to `0x002081B3`; `lw x5, 8(x6)` to `0x00832283`; `sw x5, 8(x6)` to `0x00532423`; `beq x1, x2, 8` to `0x00208463`; `jal x1, 8` to `0x008000EF`; `addi x1, x0, 5` to `0x00500093`.
- Illustrative single-cycle delays give 600 ps (R-type), 800 ps (load), 700 ps (store) and 500 ps (branch). The clock is 800 ps. In the listed order, the 20% arithmetic, 10% load, 15% store and 55% branch mix gives 120 + 80 + 105 + 275 = 580 ps. The same mix gives CPI 3.55 and 1.42 s for two billion instructions in the separate 200 ps multi-cycle model.
- Five independent instructions finish in 9 cycles (n + 4). An adjacent load and add take one stall with forwarding and two without it. An adjacent store that uses the loaded value only as data takes zero stalls with forwarding.
- With `AMAT = 1 + 0.05 × (12 + 0.20 × 150)`, the result is 3.10 cycles.
- Roofline ridge point is peak ÷ bandwidth: 64 GFLOP/s ÷ 32 GB/s = 2 FLOP/B.
- The two-bit counter misses 5 of 25 outcomes on the repeated 4-taken, 1-not-taken loop. The one-bit predictor misses 9: five exits plus four subsequent entries.
- MESI never leaves two cores in M, and never leaves a core in E or M while another holds a valid copy.
- Amdahl with p = 0.9 and s = 10 gives 1 ÷ (0.1 + 0.09) = 5.26.

### Adaptations to the Batch 11 visual design

The [saved Gemini design, §§1–2](batch-11/visual-design.md#2-course-1--computer-architecture) records the original figures, controls and accessibility intent.

- Kept: figure IDs and layout intent, the four named labs (`PipelineHazardLab`, `CacheHierarchyLab`, `BranchPredictorLab`, `MemoryRooflineLab`) with their controls, token rules, halo, dash and shape redundancy, the details data table beside each visual, keyboard parity, no timers and zero-denominator guards.
- Added, because the task asks for them and the design did not specify them: `datapath`, `translate`, `coherence`, `schedule` and `performance`. They follow the same visual contract.
- Cache trace menu: the design lists four traces and this course splits the matrix trace into row order and column order so the contrast is one control change.
- Memory lab: the design folds a TLB preset and DRAM row-buffer penalty into the roofline lab. The model also reports the row-buffer-limited effective bandwidth as a second roof, because `dram-latency-and-bandwidth` teaches bytes in flight.
- Branch event slider: original pattern lengths are 24–32 events. The counter strip labels the selected entry’s transition, and the plot accumulates accuracy through the event being inspected.
- The pipeline timeline shows eight columns around the selected cycle. The full cycle table is scrollable inside the lab. Held fetches, decode stalls and squashed instructions have distinct labels. Forwarding arrows start at the supplying pipeline register in the transfer cycle. The datapath retains the left-to-right blocks and adds separate store data, write-back, link and next-PC paths.
- The arithmetic-intensity slider uses 27 increments of one third of a doubling to span 0.125–64 FLOP/B. The bandwidth slider uses 1 GB/s increments so the worked 32 GB/s case is selectable.
- The cache shows AMAT against block size for the selected trace and geometry. The active set’s valid tags and the full directory are exposed as text and tables. FIFO residual misses include replacement-policy effects relative to the fully associative LRU reference.
- The memory hierarchy uses five labelled steps, with separate capacity and latency values. A static overview can carry a figure while remaining explanation-only.

## Symbol list

| Symbol | Meaning and unit |
| --- | --- |
| $N$, $n$ | Instruction count in the execution-time and ideal-pipeline equations, respectively (dimensionless). In the integer and adder lessons, $n$ is the bit width. |
| CPI | Cycles per instruction (cycles per instruction) |
| $t_\text{clk}$, $f$ | Clock period (s) and clock frequency (Hz), $f = 1/t_\text{clk}$ |
| $T$ | Execution time (s) |
| $k$ | Pipeline stages (dimensionless) |
| $m$, $m_1$, $m_2$ | Miss rate and the local miss rates of the first and second cache levels (fractions) |
| $t_\text{hit}$, $t_\text{pen}$ | Hit time and extra time on a miss (cycles or ns) |
| $t_1$, $t_2$, $t_\text{mem}$ | First- and second-level hit times and main memory access time (cycles) |
| $B$, $S$, $a$ | Cache block size (bytes), set count and address width (bits) |
| AMAT | Average memory access time (cycles or ns) |
| $I$ | Arithmetic intensity (FLOP per byte) |
| $P_\text{peak}$, $\beta$ | Peak compute (FLOP/s) and memory bandwidth (B/s) |
| $D$, $L$ | Data in flight (bytes) and memory latency (s), using bandwidth $\beta$ (B/s). In the GPU lesson, $L$ is memory latency measured in cycles. |
| $p$, $s$ | Fraction of time that is improvable and the speedup of that fraction (Amdahl) |
| $\alpha$, $C$, $V$ | Switching activity (fraction), capacitance (F) and supply voltage (V) |
| $R_\text{th}$, $T_j$ | Thermal resistance (K/W) and junction temperature (°C) |

## Misconception register

Doubling clock rate does not double speed (CPI and memory change). A deeper pipeline lengthens each branch penalty. Forwarding removes most but not all data stalls. A branch predictor does not guess data. A larger cache can raise hit time. Higher associativity removes conflict misses and not compulsory or capacity misses. Memory bandwidth is not latency. Coherence is not consistency. False sharing is correct but slow. More lanes help only when the data parallel fraction and the memory system allow it. Unified memory does not make remote or contended access free. A faster peak does not mean a faster sustained workload. An ISA name does not determine performance.

## Review record

| Reviewer | Date | Scope | Findings and disposition |
| --- | --- | --- | --- |
| Draft author (Claude) | 2026-12-08 | Lesson prose, curriculum plan and pure models | Preserved from the donor worktree. |
| Implementation and author review (Codex) | 2026-12-08 | Sequence, prose, worked examples, keys, figures, model behaviour and learner routes | Reconciled the 580 ps timing mix, cache miss totals, decoded operands, TLB bounds and the stack-frame diagram. Verified the revised assumptions against the model checks and visual inspection. |
| Independent technical and instructional review (Codex) | 2026-12-09 | Models, formulas, sources, lesson sequence, workload and assessment alignment | Findings and implementation evidence are recorded in the [independent review and disposition](batch-11/reviews/computer-architecture.md#implementation-disposition). |
| Human subject-matter expert | Pending | Whole course | Pending. |

## Completion checks

### Maintainability review

The standalone manifest indexes all 41 ordered lessons and 19 scored surfaces. The 12 course tests check the outline, backward preparation, course lesson URLs and independently calculated model outputs. The nine lab identifiers resolve through three lazy modules, with the SVG figures, Sources view and model calculations under course ownership. The production build uses the shared lesson, figure, plot and lab interfaces.

A temporary copy of the target tree registered Computer Architecture and added the two preparation links for the gate and logarithm refreshers. The copy updated the exact software-domain membership expectation in `test/learning.test.js` for the new entry. Registration, published IDs, domain expectations and roadmap updates belong to the integration change. Node validation passed 612 tests, with three PostgreSQL-dependent suites skipped. Type checking and the production build passed. The built overview fetched no lab bundles. All sixteen lesson placements loaded and rendered in the built app.

### Desktop acceptance

Chromium at 1280 px rendered every lesson, its figures and its labs in both themes. Pointer and keyboard actions traced a store and load, toggled forwarding and compared predictor, cache and bandwidth results. The acceptance suite also exercised introduction links, glossary and figure controls, answer reveals, scoring, saved completion, the reference and Sources views, and the capstone.

### Mobile acceptance

Chromium at 320 px rendered the same lesson, media and reference routes in both themes. A Pixel 7 emulation exercised touch step, forwarding and reset with the expected values and no page-level horizontal overflow.

### Adversarial UI testing

All 574 browser tests passed in the temporary registered tree. The 14 focused browser tests cover all sixteen lab placements, including each performance mode, at 320 px and 1280 px in both themes. At 200% text with reduced motion, Home and End reached every slider endpoint, selects and resets returned to deterministic defaults, and the data disclosures opened with accessible names and no page-level overflow or invalid metrics. A delayed execution-lab import recovered after leaving the lesson and revisiting it. The visual pass checked the pipeline and datapath schematics, cache fields and logarithmic Roofline axes. Accessibility evidence covers the tested keyboard, zoom, labelling, reflow and touch scenarios.

## Future candidates

Floating-point hardware and the IEEE 754 datapath; multicycle and microprogrammed control; finite-state-machine design; interconnection networks and network-on-chip; DRAM refresh, error-correcting codes and reliability; processor security architecture (privilege rings, enclaves) and mitigation design; the RISC-V privileged architecture in full; memory-consistency litmus testing; transactional memory; storage and I/O systems; warehouse-scale hardware; FPGA and reconfigurable logic; quantum and neuromorphic computing.

## Excluded topics

Exploit techniques that abuse speculation, cache timing or memory-ordering behaviour (excluded for harm potential). Virtualising the processor, devices and interrupts and virtual machines (owned by Linux & Operating Systems and Embedded & Real-Time Systems). Compiler construction and the toolchain (owned by the planned compilers course).

## Cross-course links

The registered overview links to Electrical Engineering Fundamentals · `digital-logic` and Applied Engineering Mathematics · `exponentials-and-logarithms`. They prepare learners for `gates-and-adders` and `cache-organisation` respectively.

Deferred overview links for optional preparation or further study are Electrical Engineering Fundamentals · `diodes-transistors`, Applied Engineering Mathematics · `units-and-scaling`, Algorithms & Data Structures · `memory-and-external-data` and Numerical Methods · `binary-floating-point`.

Course lessons link out in prose to: Linux & Operating Systems `os-virtual-memory-paging`, `os-page-faults-mmap-cow`, `os-cpu-scheduling-context-switch`; Embedded & Real-Time Systems `emb-architecture-mcu-mpu`, `emb-cpu-registers-mmio`, `emb-power-low-power-modes`; Scientific & High-Performance Computing `hpc-vectorization-cache-locality`, `hpc-cpu-gpu-simd-architectures`, `hpc-roofline-bottlenecks`; Concurrency & Parallel Programming `conc-cpu-caches-false-sharing`, `conc-memory-models-happens-before`, `conc-lock-free-atomics-aba`, `conc-simd-vectorization`, `conc-gpu-simt-architecture`; Software Performance Engineering `complexity-and-locality`, `reproducible-benchmarks`.

Suggested reciprocal links from other courses (nonblocking, to avoid prerequisite cycles): `os-virtual-memory-paging` to `page-tables-and-tlb`; `emb-architecture-mcu-mpu` to `isa-families`; `hpc-roofline-bottlenecks` to `amdahl-roofline-benchmarks`; `conc-cpu-caches-false-sharing` to `cache-coherence`; `conc-memory-models-happens-before` to `ordering-and-atomics`; `complexity-and-locality` to `locality-and-amat`.

## Register totals

Lesson minutes are 10 × 6 + 15 × 16 + 16 × 18 = 588. Unit reviews add 10 × 15 = 150 minutes and the capstone adds 90. Overview total is 828 minutes.
