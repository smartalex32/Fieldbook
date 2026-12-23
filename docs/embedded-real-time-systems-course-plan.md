# Embedded & Real-Time Systems course plan

## Audience and scope

Course ID `emb`, Software engineering discipline, Foundations entry level progressing to Advanced. The audience is STEM professionals who can read basic C or C++, use binary/hexadecimal and simple algebra, and understand voltage, current and logic levels. Examples use international English and SI (with KiB for binary memory and Ah for rated battery charge). The supplied preflight sets the specialist sequence and the synthetic Cascade Basin hydrology application. No hardware or toolchain is required to study the course. The optional board extension requires a specific MCU, target reference manual, vendor startup image and isolated bench hardware. No checkpoint was requested. The 1,585-minute estimate includes 725 minutes across the lessons, 15 minutes to revisit the register, circuit and timing examples, 245 minutes across seven unit exercises and 600 minutes for the software-only capstone.

### Published preparation and ownership

| Course | Live lesson | What transfers |
| --- | --- | --- |
| Guidance, Navigation & Control | `guidance-navigation-control/sampled-control` | Sampling, hold and delay in a feedback loop. This course owns implementation and timing of the sensor/actuator path. |
| Concurrency & Parallel Programming | `concurrency-parallel-programming/conc-mutual-exclusion-primitives` | The lock and ownership contract; this course owns interrupt/task boundaries and bounded priority inversion. |
| Computer Networking | `computer-networking/latency-and-capacity` | Serialization, queueing and latency budgets; this course owns peripheral-level signalling and CAN arbitration. |
| Systems Engineering | `systems-engineering/interface-contracts` | Interface ownership, timing and error semantics; this course applies them to hardware, firmware and gateway boundaries. |
| Digital Signal Processing | `digital-signal-processing/sampling-and-aliasing` | Sampling and aliasing detail; the firmware lesson covers acquisition clocks and input conditioning. |

These are preparation links, with the essentials introduced locally. The registry links these preparation destinations through `preparation.emb`. Embedded Linux is bounded to platform choice and timing and does not require the incoming Linux & Operating Systems course.

## Outline and Batch 6 topic coverage

All listed lesson IDs have the `emb-` prefix. Prerequisites are shorter IDs with the same prefix. Every lesson has figures, and eleven labs cover the ideas that change over time or with a setting.

| Group / unit | Lesson ID suffix | Earlier preparation | Evidence and visual |
| --- | --- | --- | --- |
| Foundations / Processor and memory | architecture-mcu-mpu | Basic C/C++ and electricity | Select node and gateway architecture; hardware layouts |
| | cpu-registers-mmio | architecture-mcu-mpu | Read side effects and safely write register fields; register masks, address decoder, `register-write` lab |
| | memory-flash-ram-nvm | cpu-registers-mmio | Trace startup initialisation and size RAM; startup copy, stack budget, heap gaps |
| Foundations / Signals and time | gpio-adc-dac | cpu-registers-mmio | Condition inputs, decode ADC and compare DAC output; `pin-and-adc` lab |
| | timers-counters-pwm | gpio-adc-dac | Size timer prescaler, reload and compare; `timer-pwm` lab |
| Applied / Asynchronous acquisition | interrupts-polling-latency | timers-counters-pwm | Compare polling and NVIC dispatch; `interrupt-latency` lab |
| | dma-zero-copy | interrupts-polling-latency, memory-flash-ram-nvm | Design and size ping-pong ownership; DMA path, cache figure, `dma-halves` lab |
| Applied / Buses and firmware | buses-uart-spi-i2c | gpio-adc-dac | Decode serial frames and bound wire time; `serial-bus` lab |
| | can-bus-sensors-actuators | buses-uart-spi-i2c, timers-counters-pwm | Predict arbitration and trace sensor-to-actuator latency; differential pair, `can-arbitration` lab |
| | bare-metal-firmware-arch | interrupts-polling-latency, buses-uart-spi-i2c | Implement bounded state-machine dispatch; blocked loop, state machine, ring buffer |
| Advanced / Real-time execution | rtos-real-time-taxonomy | bare-metal-firmware-arch | Classify deadlines and select kernel primitives; deadline values, job times, task states |
| | scheduling-rm-edf | rtos-real-time-taxonomy | Apply RM/EDF under explicit assumptions; `real-time-scheduler` lab |
| | wcet-schedulability | scheduling-rm-edf | Calculate RTA and justify WCET input; `real-time-scheduler` lab with response windows |
| | priority-inversion-jitter | wcet-schedulability | Trace inheritance/ceiling and account for jitter; `priority-inversion` lab |
| Advanced / Dependability and energy | watchdogs-fault-safety | bare-metal-firmware-arch, priority-inversion-jitter | Make recovery safe under reset and brownout; safe valve, fault tree, `watchdog-window` lab |
| | power-low-power-modes | watchdogs-fault-safety, timers-counters-pwm | Calculate five-year charge and check wake feasibility; charge profile, seasonal balance, `energy-budget` lab |
| Advanced / Evidence and deployment | hil-sil-debugging | buses-uart-spi-i2c, watchdogs-fault-safety | Diagnose an overrun and distinguish evidence boundaries; SIL/HIL comparison, marker trace |
| | embedded-linux | rtos-real-time-taxonomy, hil-sil-debugging | Allocate timing responsibilities across a hybrid architecture; ownership diagram, delay sources, backlog |

## Labs and verification decisions

| Preflight ID | Manifest ID | Opens with | Learner variables | Deterministic acceptance |
| --- | --- | --- | --- | --- |
| New | `register-write` | Write-one-to-clear register, flags 3 and 2 set, mask-only write | Kind of register, written value, flag to clear | From 0000 1100, mask only leaves 0000 1000 on the write-one-to-clear register. On an ordinary register only the AND with the flipped mask does. |
| LAB-EMB-01 | `pin-and-adc` | Switch open, pull-up fitted, 1.65 V, 3 bits | Switch, pull-up, input voltage, 3 to 12 bits | The pin is undefined without a pull-up while released. 1.65 V at 12 bits yields exactly 2047 with the stipulated floor model. |
| LAB-EMB-01 | `timer-pwm` | Period 40 counts, compare 10 | Period, compare, tick | 25% duty at the default, always low at 0, always high once compare reaches the period. The period is a count; the STM32 register stores one less. |
| LAB-EMB-02 | `interrupt-latency` | Interrupts, priorities 3 and 1, 28-cycle handlers, pulses at 20 and 40 | Interrupt or polling, two priorities, handler length, second pulse, poll interval | Both pulses wait 12 cycles. Equal priority makes the second wait 32. Polling at 32 cycles misses both 8-cycle pulses. Return cost and late-arrival details are omitted. |
| New | `dma-halves` | 256 samples per half, no start delay, 4 ms | CPU start delay, half size, time | A half fills in 2.56 ms and needs 2.1 ms of work. A 0.6 ms delay is 0.14 ms late and overwrites 14 samples in use. The CPU needs the whole half until it finishes. |
| LAB-EMB-03 | `serial-bus` | UART, 0x96, 115,200 bit/s, all bits read | Byte, protocol, bit rate, SPI CPOL/CPHA, I²C address and answer, bit | Active-low START while SCL high, explicit ninth clock, STOP after address NACK with zero data bytes. Single controller, write transaction, ideal edges. |
| New | `can-arbitration` | IDs 0x120 and 0x160, three bits sent | Both IDs, bit | 0x160 loses at bit 6 and falls silent. The bus carries 0x120 unchanged. Equal IDs are never separated. |
| LAB-EMB-04 | `real-time-scheduler` | `policy-split` in the scheduling lesson; `rta-pass` with response windows in the WCET lesson | Three presets, up to three task pairs, RM/EDF, time | RM RTA passes at 0.7833 above 0.7798 (responses 1, 3, 6); RM misses at 0.9714 and EDF passes. Response windows appear only once they have been taught. |
| New | `priority-inversion` | Filter 4 ms, logger 3 ms left, no inheritance | Inheritance, filter time, logger time | The sampler waits 7 ms without and 3 ms with inheritance. With inheritance the filter length has no effect on the wait. |
| New | `watchdog-window` | Working program, timer interrupt refreshes every 90 ms, window on | Fault, refresher, refresh period, window | Allowed window 70 to 120 ms. A stopped valve check is hidden by the timer interrupt and caught by the supervisor at 120 ms. A runaway loop is caught at 20 ms only with the window. |
| New | `energy-budget` | 10 µA sleep, 60 s, 200 ms of radio, 12 Ah usable | Sleep current, interval, radio time, usable charge | Average 229.95 µA, 10.08 Ah for five years. |

The labs share one colour map, recorded in `src/courses/emb/figures/parts.jsx`, with the 70 lesson figures. Every lesson has at least three figures. Each figure sits beside the concept it explains and uses the lesson's own numbers. Captions are in `content/diagrams.js`.

- **VER-B6-05** Liu and Layland's sufficient bound and implicit-deadline EDF utilization test use a preemptive uniprocessor, independent periodic tasks, no overhead, and deadlines equal to periods. Exact fixed-priority RTA uses the critical instant under these assumptions. Failed RTA reports the first iterate above the deadline, not an exact late response prediction. A successful finite trace alone proves no general theorem.
- **VER-B6-06** WG14 N1570 §§5.1.2.3, 5.1.2.4, 6.7.3 and 7.17 distinguish observable volatile access, data races and atomics. Examples use volatile only for target-defined device accesses. Shared state uses ownership, a suitable RTOS handoff, or verified atomics. Interrupt masking, cache maintenance and memory barriers have distinct jobs.
- Seven units match the preflight overview by dividing its final reliability/deployment block. The 18 explicit source lesson IDs are retained. The priority timeline uses a synthetic logger/processor/measurement trio. The fault tree uses a small irrigation-test valve with a spring-return safe state. Hardware examples target a virtual register block, use named MCU details only where supported, and avoid simulated timing as a board guarantee. No moving late-2026 release claim is required. RTOS examples cite tagged interfaces.

## Notation

`V_in`, `V_ref`, `V_hat` in volts; `N` converter bits; `D` ADC code (no units); `f_s`, `f_max`, `f_timer`, `f_PWM` in hertz; `C_i`, `T_i`, `D_i`, `R_i`, `B_i`, `J_i` are execution, period/minimum separation, relative deadline, response, blocking and release jitter in a consistent time unit; `U` and duty are fractions. `I` is current, `Q` is charge, `E` energy. The indexed deadline `D_i` is distinct from the ADC code.

## Future candidates

Formal DO-178C and ISO 26262 certification audits, FPGA/HDL design, fault-tolerant redundant architectures, advanced multiprocessor real-time analysis, detailed control design, and production Linux board bring-up each need a separate specialist sequence or owning course. Board-level fault injection and exact electrical and timing acceptance belong to the selected hardware extension.

## Excluded topics

Weapons-control firmware (civilian course scope).

## Sources and technical review

Sources were consulted on 2026-12-03. The in-app bibliography retains the EMB IDs and adds precise primary references for device, language and kernel claims. The implementation was cross-checked against the Embedded & Real-Time Systems section of the [independent Batch 6 source verification](batch-06/source-verification.md) in `1311471`.

| ID | Citation and use | Evidence status |
| --- | --- | --- |
| EMB-01 | Edward A. Lee and Sanjit A. Seshia, *Introduction to Embedded Systems: A Cyber-Physical Systems Approach*, 2nd ed., MIT Press, 2017, ISBN 978-0-262-53381-2. [Open text and contents](https://ptolemy.berkeley.edu/books/leeseshia/download.html) | Open book and chapter-level coverage, especially chs. 7–12. |
| EMB-02 | Jane W. S. Liu, *Real-Time Systems*, Prentice Hall, 2000, ISBN 0-13-099651-3. [Publisher](https://www.pearson.com/en-us/subject-catalog/p/real-time-systems/P200000003344) | Bibliographic. Primary scheduling evidence uses EMB-06 and EMB-07. |
| EMB-03 | Elecia White, *Making Embedded Systems: Design Patterns for Great Software*, 2nd ed., O’Reilly, 2024, ISBN 9781098151539. [Publisher contents](https://www.oreilly.com/library/view/making-embedded-systems/9781098151539/) | Public contents; full text not consulted. |
| EMB-04a–d | Arm, *Cortex-M4 Processor Technical Reference Manual*, exception model/NVIC; *Introduction to the Armv8-M Architecture and its Programmers Model*, interrupt masks; CMSIS 6 NVIC priority interface; Joseph Yiu, Arm's *Beginner guide on interrupt latency*. [M4 TRM](https://documentation-service.arm.com/static/5fce431be167456a35b36ade), [Armv8-M guide](https://documentation-service.arm.com/static/64b7f5c638511951cb79fc45), [CMSIS](https://arm-software.github.io/CMSIS_6/main/Core/group__NVIC__gr.html), [Arm entry latency](https://developer.arm.com/community/arm-community-blogs/b/architectures-and-processors-blog/posts/beginner-guide-on-interrupt-latency-and-interrupt-latency-of-the-arm-cortex-m-processors) | Core exceptions, urgency, Baseline/Main distinctions and ideal latency conditions. |
| EMB-05a–e | FreeRTOS Kernel V11.1.0 queue header and GCC ARM_CM4F port; Zephyr 4.2.0 scheduling, message queue and mutex manuals. [Queue](https://github.com/FreeRTOS/FreeRTOS-Kernel/blob/V11.1.0/include/queue.h), [Port](https://github.com/FreeRTOS/FreeRTOS-Kernel/blob/V11.1.0/portable/GCC/ARM_CM4F/port.c), [Zephyr scheduler](https://docs.zephyrproject.org/4.2.0/kernel/services/scheduling/index.html), [Message queues](https://docs.zephyrproject.org/4.2.0/kernel/services/data_passing/message_queues.html), [Mutexes](https://github.com/zephyrproject-rtos/zephyr/blob/v4.2.0/doc/kernel/services/synchronization/mutexes.rst) | Tagged contracts for ISR calls, urgent interrupt limits, priority inheritance and static-priority EDF tie-breaking. |
| EMB-06 | C. L. Liu and J. W. Layland, “Scheduling Algorithms for Multiprogramming in a Hard-Real-Time Environment,” *JACM* 20(1), 46–61 (1973), DOI 10.1145/321738.321743. [Original paper, public copy](https://igm.univ-mlv.fr/~masson/pdfANDps/liulayland73.pdf) | §§3–5, assumptions and bounds. |
| EMB-07 | N. Audsley, A. Burns, M. Richardson, K. Tindell and A. J. Wellings, “Applying New Scheduling Theory to Static Priority Pre-emptive Scheduling,” *Software Engineering Journal* 8(5), 284–292 (1993), DOI 10.1049/sej.1993.0034. [Original paper, public copy](https://beru.univ-brest.fr/cheddar/publications/audsley93.pdf) | §§3–4, response recurrence, blocking/jitter qualifications. |
| EMB-08 | Jonathan Valvano and Ramesh Yerraballi, *Introduction to Embedded Systems*, 2022, ISBN 978-1537105727, UT Austin EE319K. [Teaching text](https://embedded.ece.utexas.edu/) | Independent hardware-oriented curriculum and instrumentation. |
| EMB-09 | ISO WG14, *Programming languages — C*, N1570 (2011), §§5.1.2.3–4, 6.7.3 and 7.17. [Committee draft](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf) | Observable volatile access, C data races and atomics. |
| EMB-10 | GNU Binutils, *Using ld*, Output Section LMA. [Linker manual](https://www.sourceware.org/binutils/docs/ld/Output-Section-LMA.html) | Load/run placement and startup ownership. |
| EMB-11 | STMicroelectronics, *STM32F101xx … STM32F107xx advanced Arm-based 32-bit MCUs*, RM0008 rev. 21, 2021. [Reference manual](https://www.st.com/resource/en/reference_manual/rm0008-stm32f103xx-advanced-armbased-32bit-mcus-stmicroelectronics.pdf) | Device examples for DMA, inclusive timers, ADC, watchdog and low power. |
| EMB-12 | STMicroelectronics, *Level 1 cache on STM32F7 Series and STM32H7 Series*, AN4839. [Application note](https://www.st.com/resource/en/application_note/dm00272913-level-1-cache-on-stm32f7-series-and-stm32h7-series-stmicroelectronics.pdf) | Non-coherent DMA, region reachability and cache maintenance. |
| EMB-13 | NXP Semiconductors, *I²C-bus specification and user manual*, UM10204 rev. 7.0, October 2021. [User manual](https://www.nxp.com/docs/en/user-guide/UM10204.pdf) | §§3.1 and 6, framing, timing, NACK and pull-ups. |
| EMB-14 | Microchip, *SPI Transfer Modes*, CTRLA.CPOL and CTRLA.CPHA. [Timing table](https://onlinedocs.microchip.com/oxy/GUID-DDF2C9BC-07FB-4ABF-938A-774B157B4519-en-US-11/GUID-0E901CC4-8D8D-458D-8FF5-8898F0C41259.html) | Four phase/polarity cases. |
| EMB-15 | Microchip, *UART Asynchronous Modes*. [Asynchronous framing](https://onlinedocs.microchip.com/oxy/GUID-B6A81DBA-6AA5-4E9A-8EF4-B633AF28B555-en-US-17/GUID-F37FDF72-1D87-438A-A2F1-D70FD2AC07AC.html) | Idle, start and stop levels, bit order. |
| EMB-16 | Robert Bosch GmbH, *CAN Specification Version 2.0*, 1991, Parts A and B. [Original specification, public copy](https://www.tekeye.uk/downloads/can2spec.pdf) | Arbitration, errors and acknowledgements of Classical CAN. |
| EMB-17 | Sebastian Andrzej Siewior, *How realtime kernels differ*, Linux kernel documentation. [PREEMPT_RT semantics](https://docs.kernel.org/core-api/real-time/differences.html) | Threaded IRQs, locking and remaining non-preemptible paths. |
| EMB-18 | ISO WG21, N4861, *Working Draft, Standard for Programming Language C++*, April 2020, [intro.races], [atomics.order], [dcl.constexpr]. [Committee draft](https://www.open-std.org/jtc1/sc22/wg21/docs/papers/2020/n4861.pdf) | C++20-era synchronization and constant evaluation. |
| EMB-19 | Free Software Foundation, GNU GCC, *When is a Volatile Object Accessed?*. [Compiler manual](https://gcc.gnu.org/onlinedocs/gcc/Volatiles.html) | Access and ordering limits of volatile on a named compiler family. |
| EMB-20 | STMicroelectronics, *Introduction to timers for STM32 MCUs*, AN4013 rev. 15, October 2026. [Application note](https://www.st.com/resource/en/application_note/an4013-stm32-crossseries-timer-overview-stmicroelectronics.pdf) | Timer clock rules, reload conventions and PWM. |

### Independent chapter coverage

Destination names below are lesson ID suffixes prefixed with `emb-`. Education about formal modelling and networking is cross-referenced at the curriculum boundary.

| Lee & Seshia chapter | Destination |
| --- | --- |
| 1 Introduction | architecture-mcu-mpu |
| 2 Continuous dynamics | Deferred to mathematical/control courses; use sampled-control preparation. |
| 3 Discrete dynamics | bare-metal-firmware-arch |
| 4 Hybrid systems | can-bus-sensors-actuators and watchdogs-fault-safety cover the physical/digital boundary; formal hybrid modelling deferred. |
| 5 Composition of state machines | bare-metal-firmware-arch; formal composition deferred. |
| 6 Concurrent models of computation | interrupts-polling-latency, rtos-real-time-taxonomy; formal model composition deferred. |
| 7 Sensors and actuators | gpio-adc-dac, timers-counters-pwm, can-bus-sensors-actuators |
| 8 Embedded processors | architecture-mcu-mpu, cpu-registers-mmio |
| 9 Memory architectures | memory-flash-ram-nvm, dma-zero-copy, wcet-schedulability |
| 10 Input and output | gpio-adc-dac, interrupts-polling-latency, dma-zero-copy, buses-uart-spi-i2c |
| 11 Multitasking | rtos-real-time-taxonomy, priority-inversion-jitter |
| 12 Scheduling | scheduling-rm-edf, wcet-schedulability |
| 13 Invariants and temporal logic | watchdogs-fault-safety, hil-sil-debugging; temporal-logic formalism deferred. |
| 14 Equivalence and refinement | Deferred as formal verification; hil-sil-debugging covers the practical evidence boundary. |
| 15 Reachability analysis and model checking | Deferred to formal state-space verification. |
| 16 Quantitative analysis | wcet-schedulability, power-low-power-modes |
| 17 Security and privacy | Deferred to the existing defensive security curriculum; the CAN lesson distinguishes link reception from command authority. |
| Appendix A Sets and Functions | Entry mathematics; no dedicated lesson. |
| Appendix B Complexity and Computability | Deferred as a separate theoretical foundation. |

| Valvano & Yerraballi chapter or support section | Destination |
| --- | --- |
| 1 Embedded systems introduction | architecture-mcu-mpu |
| 2 C programming | cpu-registers-mmio; general C is an entry prerequisite. |
| 3 Switches and LEDs | gpio-adc-dac |
| 4 Arrays, time and debugging | memory-flash-ram-nvm, timers-counters-pwm, hil-sil-debugging |
| 5 Finite state machines | bare-metal-firmware-arch |
| 6 Interrupts, DAC and sound | interrupts-polling-latency, gpio-adc-dac; audio synthesis deferred as an application specialisation. |
| 7 Local variables and LCD output | memory-flash-ram-nvm; LCD device programming deferred. |
| 8 ADC, acquisition and control | gpio-adc-dac, dma-zero-copy, can-bus-sensors-actuators |
| 9 Serial communication | buses-uart-spi-i2c, can-bus-sensors-actuators |
| 10 Embedded systems design | bare-metal-firmware-arch, hil-sil-debugging, capstone |
| Electronics and digital logic appendices | Entry background; applied in gpio-adc-dac and buses-uart-spi-i2c. |
| Assembly appendix and Embedded Software in C for Arm Cortex M | cpu-registers-mmio, interrupts-polling-latency; assembly programming deferred. |
| TM4C123 reference and LaunchPad manual | Board-specific reference; course distinguishes its virtual lab map from vendor maps. Optional board bring-up deferred. |
| Videos and index | Navigation aids; no additional curricular topics. |

### Editorial review and evidence

Radar calibration used 3 concepts / 2 questions for each of the introduction and echo-ranging lessons, 4 / 3 for pulse ranging, and 3 / 3 for I/Q. The introductory lab prompts move through the signal path and compare echo onset first, while later lessons calculate and qualify resolution and ambiguity. This course follows the same progression from address and clock examples to numerical scheduling and bounded verification. Each lesson includes a case, at least three concepts, a worked example, two revealable exercises and two scored items with feedback on the alternatives. Each unit includes a project exercise and separately scored questions. The capstone score checks four decisions; project acceptance uses the six criteria.

All named device details attach to the lesson sources. Synthetic charge, clock, latency and buffer examples are checked arithmetically and carry their model assumptions. The educational software does not establish a specific board’s electrical timing, WCET, safety certification or five-year battery survival.

### Implementation validation and integration

- Twelve focused Node tests verify lesson IDs and prerequisite ordering through the catalog, live preparation targets, assessment and lab coverage, and the four deterministic models. The unregistered checkout passed all 280 Node tests. Temporary registration passed 279 of 280. The remaining shared software-domain fixture in test/learning.test.js enumerates the pre-Batch-6 membership and belongs to the registry integration.
- The production build compiled the temporarily registered course, including lazy JSX. Ten focused Chromium cases passed with an isolated dev server, covering every lesson and related assessment/reference flow at 320 and 1280 px in light and dark themes. Checks include keyboard lab controls and reset, trace scrolling, glossary and figure expansion, scoring and completion persistence, and the live preparation links. The broader Chromium run passed 197 of 199. Its two existing-course interaction failures passed on a clean targeted rerun.
- Clang compiled and ran the host examples under C11, C17 and C++20 for register writes, network byte order, modular valve timeout and one-slot mailbox behaviour. The FreeRTOS ISR helper compiled to a Cortex-M4F object against the tagged V11.1.0 headers and a test configuration. The helper was not linked or exercised on a board; Zephyr and Linux examples are documentation-verified.
- The integration registers Embedded under Software engineering and resolves the five preparation links. Physical timing, electrical edge quality, compiler and RTOS port behaviour under actual load, and long-term battery life remain target-level verification.

### Independent review

The technical reviewer compared 2,507 deterministic task sets against an independent scheduler, replayed 500,000 mailbox handoffs and checked serial, interrupt, counter and ADC boundaries. The instructional reviewer checked the full course and the capstone. Resolutions include the 2.30 V ADC boundary (code 713 at 10 bits), sampling-window settling guidance from [ST AN2834](https://www.st.com/resource/en/application_note/an2834-how-to-optimize-the-adc-accuracy-in-the-stm32-mcus-stmicroelectronics.pdf#page=44), 4 µs I²C Standard-mode STOP setup, precise MMIO and lock scenarios, the nonzero STM32 reload condition, and a link distinguishing release-to-completion from Linux's arrival-to-service timing metric. The capstone now budgets 60 acquisitions plus one radio burst per minute, yielding 61.76 Ah over five synthetic years and 1.014 Ah during 30 days without harvest before allowances. These are independent AI reviews. Human SME approval and physical target validation remain pending.
