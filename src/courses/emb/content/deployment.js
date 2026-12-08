import { lesson } from './lesson.js';

export const dependabilityAndEnergy = [
  lesson({
    id: 'watchdogs-fault-safety',
    title: 'Watchdogs, brownouts and time-bounded recovery',
    summary: 'Choose a safe state and check that lost progress or power leads to recovery within a stated time.',
    preparation: ['bare-metal-firmware-arch', 'priority-inversion-jitter'],
    minutes: 35,
    intuition: 'The irrigation fixture still responds to timer interrupts, but its state machine has stopped reading valve feedback. An ISR that refreshes the watchdog indefinitely conceals the failure.',
    concepts: [
      ['Start at the physical safe state', 'Define what the equipment does while the CPU is reset, stopped or rebooting. For the synthetic normally closed valve, de-energising the output requests a return to closed. A mechanical jam may prevent closure, so use feedback and report failed closure. External bias and driver enable must hold the output safe before firmware configures the pin. A fault tree starts with a top event such as unintended flow and follows alternative causes such as stuck command, driver failure or mechanical failure. Match mitigations to causes and test their independence.'],
      ['Refresh only on fresh progress', 'A watchdog timer resets or signals on missed service. A windowed watchdog also detects an early refresh, so a runaway tight loop cannot always keep it satisfied. An independent time base can also detect loss of the main clock if the selected part supports that behaviour. Give refresh responsibility to a bounded supervisor that checks progress counters or deadlines from every critical path. A static “alive” bit can remain set after its producer fails. Account for clock tolerance, sleep operation, boot delay and the worst time from refresh failure to safe output.'],
      ['Recover from resets without replaying unsafe intent', 'Brownout means supply voltage dropped below the range needed for reliable operation. Use the hardware brownout threshold and power supervisor appropriate to the load, and check what remains powered during reset. Maintain an integrity-checked persistent record and validate it on boot, as with calibration storage. Capture reset cause before clearing it. Hold outputs safe until clocks, sensors and configuration pass checks. After a repeated reset count, latch a degraded state and require a deliberate re-arm where appropriate. Assertions can record violated firmware invariants and force a bounded recovery, while external input failures need explicit handling paths.'],
    ],
    example: ['Feed a watchdog from deadline evidence', 'Choose a synthetic refresh interval of 70–120 ms after the previous refresh. A supervisor targets 90 ms with at most 12 ms dispatch deviation in either direction, so actual refresh is in [78,102] ms before considering oscillator tolerance. Require a new acquisition sequence and a current valve-check result. If either is missing, request safe output immediately and withhold refresh. For a hang immediately after refresh, the watchdog alone may leave the output energized for up to the maximum watchdog interval plus reset propagation, output de-energisation and travel time. Test that total against the process limit.'],
    practice: [
      ['A timeout happens at 120 ms, output is safe electrically 3 ms after reset, and the valve closes within another 35 ms. What fault-to-closed limit follows before tolerance?', 'Up to 158 ms if loss of progress happens just after refresh. Any mechanical jam or oscillator variation needs its own evidence or policy.'],
      ['Sketch a test for a power cut during a calibration write.', 'Cut power at each erase/program/commit boundary, restart with outputs safe, and verify that the last committed valid calibration is selected or the node explicitly faults if neither slot is valid.'],
    ],
    checks: [
      ['feed', 'What should justify the supervisor’s refresh?', ['A periodic ISR still executes', 'Each required subsystem has fresh progress evidence in the allowed window', 'A heartbeat flag was set once at boot'], 1, 'A periodic ISR and latched flag can keep reporting apparent health while a critical path is dead. Fresh progress checks the paths relevant to the contract.'],
      ['brownout', 'When should outputs be considered safe after a reset?', ['After main starts printing diagnostics', 'Whenever the firmware clears the reset cause', 'From the electrical reset state onward, with confirmation of physical action where needed'], 2, 'Boot-time pin states and actuator mechanics matter before software runs. Diagnostics and a cleared reset reason do not prove safe outputs.'],
    ],
    takeaways: 'Validate restart, safe output and actuator response across the full fault-to-recovery interval.',
    sources: ['cps', 'stm32'],
  }),
  lesson({
    id: 'power-low-power-modes',
    title: 'Low-power states and five-year energy budgets',
    summary: 'Add up battery charge used during sleep and work, then check whether the battery and recharge can support the planned service.',
    preparation: ['watchdogs-fault-safety', 'timers-counters-pwm'],
    minutes: 35,
    intuition: 'The data sheet advertises microamps in deep sleep. The field node still draws current through its sensor rail and transceiver while asleep, and it spends time restarting the oscillator before every sample.',
    concepts: [
      ['Measure state at the right boundary', 'Clock gating stops activity in an unused block. Deeper sleep can stop oscillators and power domains, lose volatile state or limit wake sources. Draw state, wake source, retained memory, startup and peripheral warm-up. A sleep state is feasible when exit, startup and remaining work fit the deadline. A shallow state may be better for short gaps because deep entry and exit consume charge. The STM32F10xxx modes in RM0008 are one concrete example. Sleep can stop the CPU while enabled peripherals continue. Stop retains SRAM and register contents with major clocks stopped. Standby turns off the main low-voltage domain and loses SRAM state. Plan restart and selected wake sources for the exact part. Measure at the battery rail or convert energies through each regulator; adding downstream current at different voltages gives the wrong total.'],
      ['Integrate current over states and events', 'In a repeating cycle of duration $T$ seconds, average current is $I_{avg}=\\sum I_k t_k/T$, where $I_k$ is battery current in amperes and $t_k$ is time spent in state $k$ in seconds. For constant battery voltage $V$, approximate energy with $E=VQ$ using charge $Q$ in coulombs and energy in joules. A current in A multiplied by hours instead yields Ah, a convenient battery rating. Count retry bursts, sensor warm-up, standby leakage, quiescent conversion current and temperature derating. Peak current and source impedance can still cause brownouts at a safe average load.'],
      ['Test the seasonal worst case', 'For a solar-assisted node, estimate charge from the panel at the battery after conversion. Compare net generation over the weakest season and size stored energy for the longest expected outage. Separately apply usable-capacity limits, self-discharge, ageing and temperature. Verify recharge recovery from deep discharge, including retry limits and when sampling resumes. Keep reserve and measured evidence separate from rated capacity.'],
    ],
    example: ['Budget five years of autonomous telemetry', 'In each 60 s, assume 60 mA for 0.20 s to start and transmit, 12 mA for 0.10 s to acquire/process, and 0.010 mA over the remaining 59.70 s, measured at the battery. Average is (12 + 1.2 + 0.597)/60 = 0.22995 mA. Five synthetic years of 365.25 days is 43,830 h, requiring about 10.08 Ah before allowances. If only 65% of nameplate is usable across storage and temperature, the baseline needs about 15.5 Ah without credit for solar. At that load a 30-day no-sun interval consumes roughly 0.166 Ah. Add fault retries, reserve and explicit charging assumptions before choosing the hardware. A shorter unqualified sleep current cannot erase the 0.20 s transmit cost.'],
    practice: [
      ['An oscillator takes 3 ms to restart and the sensor needs 4 ms to settle. What does a 5 ms trigger-to-valid-reading requirement imply?', 'Deep sleep cannot start the whole path on the trigger if the delays are sequential. Pre-wake before the trigger or use a shallower state or retained low-power acquisition path.'],
      ['How many Ah in five years does an extra continuous 20 µA rail leakage cost?', '0.000020 A × 43,830 h = 0.8766 Ah before derating. Measure that leakage separately if the sleep state leaves the rail powered.'],
    ],
    checks: [
      ['charge', 'At the same supply voltage, compare a 30 mA load for 1 s and a 1 mA load for 30 s.', ['The first requires 30 times the charge', 'They require the same charge', 'The second requires no battery power'], 1, 'Both are 30 mA·s, although peak current and delivered voltage can differ. Neither state is free.'],
      ['wake', 'What determines whether the deepest sleep state is usable for regular acquisition?', ['The lowest data-sheet current alone', 'The processor clock while fully awake', 'Retention, available wake sources, restart time and the service deadline'], 2, 'Evaluate the entire sleep-to-service path and the needed state. Neither current nor awake frequency alone gives that evidence.'],
    ],
    takeaways: 'Measure at a consistent electrical boundary and prove wake/restart timing alongside the charge ledger.',
    sources: ['stm32', 'arm', 'cps'],
  }),
];

export const evidenceAndDeployment = [
  lesson({
    id: 'hil-sil-debugging',
    title: 'SIL, HIL and timing instrumentation',
    summary: 'Decide which tests need real hardware and use software and electrical timestamps together to locate a missed deadline.',
    preparation: ['buses-uart-spi-i2c', 'watchdogs-fault-safety'],
    minutes: 40,
    intuition: 'Host tests always pass. On the board, the sample-ready indication sometimes comes after the transmit window. The team needs to distinguish an arithmetic error, pin timing and scheduling delay.',
    concepts: [
      ['Name what is real and what is simulated', 'Software-in-the-loop (SIL) here means the firmware logic runs as host code against modelled devices and time. It can exhaustively exercise a small transition table, inject repeatable faults and replay recorded stimuli. Hardware-in-the-loop (HIL) runs the target board and firmware while a controlled bench or simulator drives real interfaces and checks responses. Specify which physical effects are represented. Host results support logic correctness within model assumptions; only a setup containing the relevant board, clocks, reset and load can measure their physical timing.'],
      ['Instrument both endpoints and perturbation', 'Serial Wire Debug (SWD) and Joint Test Action Group (JTAG) debug transports can inspect registers and set breakpoints. A halted CPU may leave timers, DMA or watchdogs running, or freeze them if configured. Serial Wire Output (SWO), when supported, can stream instrumentation subject to bandwidth, timestamp and overflow limits. A logic analyser records thresholded signals on several lines; an oscilloscope adds voltage and edge shape evidence. Toggle a spare general-purpose output at the start and end of a measured section, compare with the external trigger, and bound the probe overhead and sample granularity. Avoid debugger reads of side-effecting registers.'],
      ['Build a test record someone else can rerun', 'Record firmware build, optimisation, board revision, clock tree, sensor stimulus, probe locations, analyser threshold and trigger condition. Keep both the raw trace and decoded interpretation. Cover boundary timing, queue overflow, bad messages, brownouts within permitted bench voltage/current limits and dropped acknowledgements. Use explicit pass conditions and time windows. Keep maxima observed in verification distinct from worst-case execution and response bounds.'],
    ],
    example: ['Separate entry delay from work delay', 'On a 10 MHz analyser, the external ready edge is at 0 µs, ISR-entry marker rises at 41.2 µs, marker falls at 45.8 µs, and the committed-record strobe is at 83.0 µs. A 70 µs deadline is violated by 13.0 µs. The handler marker is high for 4.6 µs, so optimising just the handler body cannot recover 13 µs. Inspect mask coverage before ISR entry and consumer priority between notification and commit. Repeat with simultaneous serial and acquisition activity and annotate probe granularity of 0.1 µs per analyser sample plus trigger and code overhead. Compare the same stream with debug halted mode disabled.'],
    practice: [
      ['What software-in-the-loop test would verify firmware recovery from an I²C address NACK?', 'Inject a NACK at a known state and assert that the firmware performs a bounded retry and emits the expected error outcome if recovery fails.'],
      ['What hardware-in-the-loop trace would verify recovery from an I²C address NACK?', 'Capture the NACK on the ninth clock, the controller\'s STOP and the next attempt. Check the configured retry count and deadline against the observed bus events.'],
      ['Why might a breakpoint make a missed deadline disappear?', 'It can reorder callbacks, pause timers under debug freeze, change cache state or alter scheduling. Use non-halting trace and quantify any instrumentation changes.'],
    ],
    checks: [
      ['tool', 'Which tool reveals rise time and overshoot of a wired clock?', ['A source-level breakpoint', 'An oscilloscope at the relevant node', 'A host assertion alone'], 1, 'A scope observes voltage over time. Breakpoints and host tests can help reason about software but do not reveal the analogue edge.'],
      ['latency', 'What additional marker helps separate IRQ entry delay from handler time?', ['An edge marking the external request', 'A second reset button', 'Only the total wall time since boot'], 0, 'The request edge establishes the start of entry delay. Boot time and a reset button are unrelated to this interval.'],
    ],
    takeaways: 'Capture causally meaningful endpoints, retain configuration evidence, and combine logical and physical tests.',
    sources: ['ut', 'arm', 'cps', 'latency'],
  }),
  lesson({
    id: 'embedded-linux',
    title: 'Embedded Linux, PREEMPT_RT and hybrid systems',
    summary: 'Decide which processor must keep taking readings while the other runs networking, storage and updates.',
    preparation: ['rtos-real-time-taxonomy', 'hil-sil-debugging'],
    minutes: 35,
    intuition: 'The gateway needs networking and durable logs that it can restart for updates. A controller with a separate acquisition deadline can keep taking readings while Linux boots again. Decide what information and storage that boundary needs.',
    concepts: [
      ['Choose where complexity belongs', 'Embedded Linux brings drivers, protected processes, virtual memory and filesystem/network services to application-class hardware. Those facilities help when logs, connectivity and deployed updates dominate. Interrupt processing, memory faults, driver activity and shared resources affect latency. On a bare-metal or RTOS MCU, the hardware and scheduler may be easier to enumerate but the firmware still needs bounded paths and tested restart behaviour. An RTOS kernel gives scheduling and synchronization mechanisms; the platform and workload determine the resulting timing.'],
      ['Know what PREEMPT_RT changes', 'Linux real-time preemption changes kernel execution rules to reduce interrupt and scheduling latency, including moving much interrupt work into schedulable threads and allowing more preemption. Some paths remain non-preemptible, including low-level interrupt and scheduler work using raw spinlocks. Verify the running kernel configuration, driver paths and interrupt/thread placement rather than assuming a release number guarantees a bound. A real-time Linux service may pre-fault and lock memory where appropriate, avoid allocations and filesystem operations on the deadline path, and keep measured and analytically bounded latency evidence separate. Handle out-of-memory conditions, permission limitations and application/interrupt priority explicitly.'],
      ['Treat the boundary as a timed interface', 'In a hybrid design an MCU owns acquisition timestamps, watchdog and safe output, while Linux owns buffering, user-facing interfaces and networking. Use a bounded queue and state who can restart, how clocks correlate, and what each side does on disconnect. A Linux receiver can acknowledge archival separately from link reception. A shared-memory transport also needs cache-coherency and ordering rules; a CAN link can isolate memory independently and still has arbitration and fault timing.'],
    ],
    example: ['Survive a gateway restart', 'A watchdog-supervised MCU writes one 16-byte observation per second to a 600-entry ring. The gateway can reboot in parallel for up to 10 minutes while the ring starts empty, under the stated exact one-per-second model. Real boot detection and drain rate need extra margin: at 4 records/s effective delivery while new data arrives at 1 record/s, a 600-record backlog takes about 200 s to clear. If outages recur sooner than recovery or the queue starts occupied, some records can be lost. Include monotonically advancing sequence numbers, reset epoch and an explicit gap marker. The real-time acquisition MCU’s deadline does not wait for archive acknowledgement.'],
    practice: [
      ['What changes if Linux directly owns the actuator deadline?', 'Include Linux scheduling, interrupt and driver delay, faults, shared I/O and process recovery in the end-to-end timing argument, with control of execution conditions. Preserve a physical safe-state path for hang or reset.'],
      ['A healthy gateway drains at 0.8 records/s while the MCU produces 1 record/s. Can a larger finite ring fix continuous operation?', 'It can delay overflow but backlog grows 0.2 records each second. Increase service rate, reduce offered load or define continuous loss with explicit accounting.'],
    ],
    checks: [
      ['preempt', 'Which statement is supported by the PREEMPT_RT kernel documentation?', ['Every kernel path becomes preemptible', 'More kernel work can be scheduled and preempted, with important exceptions', 'Hard deadlines are guaranteed by enabling a single flag'], 1, 'Threaded interrupts and lock changes reduce latency sources. Raw low-level paths remain, and the complete bound depends on hardware, drivers and workload.'],
      ['boundary', 'Which arrangement protects the MCU’s acquisition deadlines from Linux restart?', ['A bounded local queue with defined overflow and independent MCU acquisition', 'Holding the sensor trigger until each Linux acknowledgement', 'An unbounded backlog assumed to fit RAM'], 0, 'Local ownership removes the gateway from the acquisition path. Waiting adds restart delay and a finite device cannot hold an unbounded backlog.'],
    ],
    takeaways: 'Assign each responsibility to the platform that can meet its evidence and recovery needs. Write the restart and backlog contract.',
    sources: ['linux', 'cps', 'can'],
  }),
];
