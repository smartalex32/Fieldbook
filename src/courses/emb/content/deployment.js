import { lesson } from './lesson.js';

export const dependabilityAndEnergy = [
  lesson({
    id: 'watchdogs-fault-safety',
    title: 'Watchdogs, brownouts and time-bounded recovery',
    summary: 'Choose a safe state and check that lost progress or power leads to recovery within a stated time.',
    preparation: ['bare-metal-firmware-arch', 'priority-inversion-jitter'],
    minutes: 35,
    intuition: 'On some trains the driver has to press a pedal at intervals to show they are awake. If the presses stop, the train brakes by itself. The safeguard is worthless if a machine presses the pedal for them.\n\nA **watchdog** is that pedal for a computer. The irrigation controller still answers its timer interrupts, but the code that reads the valve has stopped. If the timer interrupt alone keeps the watchdog content, nobody notices the failure.',
    concepts: [
      ['Start at the physical safe state', 'Start with the equipment. What does the valve do while the processor is off, restarting or stuck? That is the **safe state**, and it must hold without any software.\n\nOur valve is normally closed. A spring shuts it, and current opens it. Removing the current therefore asks it to close. While the chip restarts, its pins are not yet set up, so a resistor must hold the driver off. A jammed valve can stay open even then. Check the position sensor and report a valve that did not close.\n\nA **fault tree** helps to find what else could go wrong. Put the bad event at the top, such as water flowing when it should not. Below it, list what could cause it: a command stuck on, a failed driver or a jammed valve. Then give each cause its own protection, and check that one fault cannot defeat two of them.'],
      ['Refresh only on fresh progress', 'A **watchdog timer** is a hardware counter that resets the chip unless software restarts the count in time. Restarting the count is called refreshing or feeding the watchdog. A **windowed watchdog** also reacts if the refresh comes too early. That catches a program stuck in a tight loop that refreshes again and again. If the watchdog has its own clock, it can also notice that the main clock has stopped.\n\nRefresh only when there is proof of progress. One part of the program, the supervisor, checks every critical job. Has a new sample arrived since last time? Has the valve been checked? Only if all have moved on does it refresh. A simple “alive” flag is not enough, because it stays set after its job has died.\n\nWhen you work out the longest time to safety, include the tolerance of the watchdog’s clock, sleep periods, the restart and the time the valve needs to close.'],
      ['Recover from resets without replaying unsafe intent', 'A **brownout** is a dip in the supply voltage below the level the chip needs. The processor may then behave unpredictably instead of simply stopping. Use the chip’s brownout detector, which holds it in reset until the voltage is good again. Check which other parts stay powered.\n\nAfter any reset, begin carefully. Read and save the reason for the reset before clearing it. Keep the outputs safe until the clocks, sensors and stored settings have passed their checks. Settings need an integrity check, as in the memory lesson. Do not simply continue the command that was running before.\n\nIf resets keep happening, stop trying. Stay in a safe, reduced mode until a person deliberately restarts normal operation. Inside the code, an **assertion** checks that something which should always be true still is, and starts recovery if not. Bad input from outside is different. Expect it and handle it normally.'],
    ],
    example: ['Feed a watchdog from deadline evidence', 'In this invented example, a refresh is allowed from 70 ms to 120 ms after the previous one. The supervisor aims for 90 ms and can be up to 12 ms early or late. The refresh therefore comes between 78 and 102 ms, before allowing for the tolerance of the clock.\n\nBefore each refresh, the supervisor asks for a new sample number and a recent valve check. If either is missing, it requests the safe output at once and does not refresh.\n\nFor a hang immediately after refresh, the watchdog alone may leave the output energized for up to the maximum watchdog interval plus the time for the reset to act, the output to switch off and the valve to travel. Test that total against the process limit.'],
    practice: [
      ['A timeout happens at 120 ms, output is safe electrically 3 ms after reset, and the valve closes within another 35 ms. What fault-to-closed limit follows before tolerance?', 'Up to 158 ms if loss of progress happens just after refresh. Any mechanical jam or oscillator variation needs its own evidence or policy.'],
      ['Sketch a test for a power cut during a calibration write.', 'Cut power at each erase/program/commit boundary, restart with outputs safe, and verify that the last committed valid calibration is selected or the node explicitly faults if neither slot is valid.'],
    ],
    checks: [
      ['feed', 'What should justify the supervisor’s refresh?', ['A periodic ISR still executes', 'Each required subsystem has fresh progress evidence in the allowed window', 'A heartbeat flag was set once at boot'], 1, 'A periodic ISR and latched flag can keep reporting apparent health while a critical path is dead. Fresh progress checks the paths relevant to the contract.'],
      ['brownout', 'When should outputs be considered safe after a reset?', ['After main starts printing diagnostics', 'Whenever the firmware clears the reset cause', 'From the electrical reset state onward, with confirmation of physical action where needed'], 2, 'Boot-time pin states and actuator mechanics matter before software runs. Diagnostics and a cleared reset reason do not prove safe outputs.'],
    ],
    figureAfter: 'Refresh only on fresh progress',
    conceptFigures: {
      'Start at the physical safe state': ['safe-valve', 'fault-tree'],
      'Recover from resets without replaying unsafe intent': 'brownout',
    },
    lab: 'watchdog-window',
    labPrompt: 'Stop the valve check and see whether the timer interrupt hides it. Then let the supervisor decide. Finally, try the runaway loop with the window switched on and off.',
    labModelNote: 'The fault begins right after a refresh, at 0 ms. The watchdog clock is exact.',
    takeaways: 'Check the whole path from the fault to a safe, closed valve, including the restart and the mechanical movement.',
    sources: ['cps', 'stm32'],
  }),
  lesson({
    id: 'power-low-power-modes',
    title: 'Low-power states and five-year energy budgets',
    summary: 'Add up battery charge used during sleep and work, then check whether the battery and recharge can support the planned service.',
    preparation: ['watchdogs-fault-safety', 'timers-counters-pwm'],
    minutes: 35,
    intuition: 'A dripping tap can use more water in a month than a bath. What counts is the flow multiplied by the time. Batteries work the same way.\n\nThe data sheet promises a few microamps in deep sleep. The real node also feeds its sensor and radio while asleep, and it spends time waking up before every sample. This lesson adds it all up.',
    concepts: [
      ['Measure state at the right boundary', 'Chips have several depths of sleep. In general, deeper sleep uses less current, remembers less and takes longer to wake from. The STM32F10xxx family, described in manual RM0008, is one example. In **Sleep** only the processor stops, and peripherals can keep working. In **Stop** the main clocks stop too, but the working memory (SRAM) and registers are kept. In **Standby** the main supply inside the chip is off and the SRAM contents are lost.\n\nA sleep state is usable only if waking, starting up and doing the work fits before the deadline. Draw it: what wakes the chip, what is remembered, how long the clock takes to start and how long the sensor needs to settle. Going in and out of deep sleep costs charge as well, so light sleep can be better for short gaps.\n\nMeasure at the battery. That includes the regulators, the sensor and the radio. Currents measured behind regulators at different voltages cannot simply be added. Convert each to energy first.'],
      ['Integrate current over states and events', 'Charge is current multiplied by time. For each state $k$, multiply its battery current $I_k$ by the time $t_k$ spent in it. Add them up and divide by the length of the cycle $T$ to get the average current: $I_{avg}=\\sum I_k t_k/T$. Use amperes and seconds.\n\nOur node repeats every 60 s:\n\n- It transmits at 60 mA for 0.20 s, which takes 12 mA·s.\n- It measures at 12 mA for 0.10 s, which takes 1.2 mA·s.\n- It sleeps at 0.010 mA for 59.70 s, which takes 0.597 mA·s.\n\nThe radio is on for one three-hundredth of the time and uses about 87% of the charge.\n\nBattery sizes are given in ampere-hours (Ah), which is amperes multiplied by hours. For energy, use $E=VQ$ with the battery voltage $V$ in volts, the charge $Q$ in coulombs (ampere-seconds) and the energy $E$ in joules. This assumes a steady voltage.\n\nCount the parts that are easily forgotten: repeated transmissions, sensor warm-up, leakage, the current the regulator uses itself, and the smaller capacity of a cold battery. A short high peak can also pull the voltage down far enough to cause a brownout, even when the average is low.'],
      ['Test the seasonal worst case', 'A solar panel is enough only if it covers the darkest part of the year. Estimate the charge that reaches the battery after conversion losses, and compare it with the daily use in the weakest month. Then size the battery for the longest dark period you expect.\n\nOur node uses 0.22995 mA × 24 h ≈ 5.5 mAh a day. Suppose a small panel, shaded in winter, delivers 30 mAh a day in June but only 4 mAh in December. The yearly total looks generous, yet the battery still drains in December. The panel figures are invented for this example.\n\nA battery also never gives its full printed capacity. Allow separately for the part you can really use, self-discharge, ageing and temperature. Plan what happens after the battery has run flat: when sampling starts again and how often the radio may retry. Keep measured values, printed values and your safety reserve apart in the calculation.'],
    ],
    example: ['Budget five years of autonomous telemetry', 'In each 60 s, assume 60 mA for 0.20 s to start and transmit, 12 mA for 0.10 s to acquire/process, and 0.010 mA over the remaining 59.70 s, measured at the battery.\n\nThe average is (12 + 1.2 + 0.597)/60 = 0.22995 mA. Five synthetic years of 365.25 days is 43,830 h, requiring about 10.08 Ah before allowances.\n\nIf only 65% of nameplate is usable across storage and temperature, the baseline needs about 15.5 Ah without credit for solar.\n\nAt that load a 30-day no-sun interval consumes roughly 0.166 Ah. Add fault retries, reserve and explicit charging assumptions before choosing the hardware. A lower sleep current cannot remove the cost of the 0.20 s transmission.'],
    practice: [
      ['An oscillator takes 3 ms to restart and the sensor needs 4 ms to settle. What does a 5 ms trigger-to-valid-reading requirement imply?', 'Deep sleep cannot start the whole path on the trigger if the delays are sequential. Pre-wake before the trigger or use a shallower state or retained low-power acquisition path.'],
      ['How many Ah in five years does an extra continuous 20 µA rail leakage cost?', '0.000020 A × 43,830 h = 0.8766 Ah before derating. Measure that leakage separately if the sleep state leaves the rail powered.'],
    ],
    checks: [
      ['charge', 'At the same supply voltage, compare a 30 mA load for 1 s and a 1 mA load for 30 s.', ['The first requires 30 times the charge', 'They require the same charge', 'The second requires no battery power'], 1, 'Both are 30 mA·s, although peak current and delivered voltage can differ. Neither state is free.'],
      ['wake', 'What determines whether the deepest sleep state is usable for regular acquisition?', ['The lowest data-sheet current alone', 'The processor clock while fully awake', 'Retention, available wake sources, restart time and the service deadline'], 2, 'Evaluate the entire sleep-to-service path and the needed state. Neither current nor awake frequency alone gives that evidence.'],
    ],
    figureAfter: 'Integrate current over states and events',
    conceptFigures: {
      'Measure state at the right boundary': 'sleep-depths',
      'Test the seasonal worst case': 'winter-balance',
    },
    lab: 'energy-budget',
    labPrompt: 'The radio uses most of the charge. Raise the sleep current from 10 to 200 µA and see what changes. Then send less often and compare the battery life.',
    labModelNote: 'Steady currents measured at the battery. Self-discharge, retries, temperature and solar charging are left out.',
    takeaways: 'Measure every state at the battery, add up current times time, and check that waking up still meets the deadline.',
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
    intuition: 'A pilot practises in a simulator before flying a real aircraft. The simulator is safe and repeatable, and it can produce any emergency. It cannot show how this particular aircraft behaves on a wet runway.\n\nFirmware tests work the same way. Our tests on the desktop always pass. On the board, the “sample ready” signal sometimes comes too late. Is the calculation wrong, is the signal slow, or did the work have to wait?',
    concepts: [
      ['Name what is real and what is simulated', '**Software-in-the-loop (SIL)** runs the firmware’s logic as an ordinary program on a desktop computer. The sensor, the clock and the faults are simulated. It is fast and repeatable, so you can try every path through a small state machine or play back recorded inputs.\n\n**Hardware-in-the-loop (HIL)** runs the real firmware on the real board. A test bench plays the outside world, sends real electrical signals and checks the answers.\n\nSay clearly what is real and what is simulated. A SIL test can show that the logic is right, within its model. It cannot show that the board reacts within 70 µs, because the board was not there.'],
      ['Instrument both endpoints and perturbation', 'To measure a delay you need a mark at both ends. Let the firmware raise a spare pin when the interrupt service routine (ISR) starts and lower it when it ends. Record that pin together with the signal that caused it.\n\n- A **logic analyser** records many lines as 0 or 1 with exact times.\n- An **oscilloscope** shows the actual voltage, including slow edges and ringing.\n- A **debug probe** can stop the program and look inside. It connects through Serial Wire Debug (SWD) or the Joint Test Action Group interface (JTAG).\n- **Serial Wire Output (SWO)**, on chips that have it, streams messages while the program runs. It has a limited speed and can lose data.\n\nMeasuring can disturb what you measure. Stopping the processor may leave timers, direct memory access (DMA) and the watchdog running, or stop them too, depending on the settings. Even raising a pin takes a little time. Estimate that, and note the time between the analyser’s samples. Avoid using the debugger to read registers that change when they are read.'],
      ['Build a test record someone else can rerun', 'A useful result can be repeated by someone else. Write down the firmware version, compiler settings, board revision, clock settings, input signal, where the probes were, and what started the recording. Keep the raw trace as well as your reading of it.\n\nTest the edges: the tightest timing, a full queue, damaged messages, a missing acknowledgement, and a supply dip within the limits of the bench. Decide the pass limit before you run the test.\n\nKeep two numbers apart. The longest delay you saw is an observation. A worst-case limit is a claim about every possible run, and it needs the analysis from the timing lessons.'],
    ],
    example: ['Separate entry delay from work delay', 'On a 10 MHz analyser, the external ready edge is at 0 µs, ISR-entry marker rises at 41.2 µs, marker falls at 45.8 µs, and the committed-record strobe is at 83.0 µs.\n\nA 70 µs deadline is violated by 13.0 µs. The handler marker is high for 4.6 µs, so optimising just the handler body cannot recover 13 µs. Look at what blocks interrupts before the handler starts, and at the priority of the task that saves the record afterwards.\n\nRepeat with simultaneous serial and acquisition activity and note the analyser’s step of 0.1 µs per sample, along with the delay added by the marker code. Make the same recording with the debugger disconnected.'],
    practice: [
      ['What software-in-the-loop test would verify firmware recovery from an I²C address NACK?', 'Inject a NACK at a known state and assert that the firmware performs a bounded retry and emits the expected error outcome if recovery fails.'],
      ['What hardware-in-the-loop trace would verify recovery from an I²C address NACK?', 'Capture the NACK on the ninth clock, the controller\'s STOP and the next attempt. Check the configured retry count and deadline against the observed bus events.'],
      ['Why might a breakpoint make a missed deadline disappear?', 'It can reorder callbacks, pause timers under debug freeze, change cache state or alter scheduling. Use non-halting trace and quantify any instrumentation changes.'],
    ],
    checks: [
      ['tool', 'Which tool reveals rise time and overshoot of a wired clock?', ['A source-level breakpoint', 'An oscilloscope at the relevant node', 'A host assertion alone'], 1, 'A scope observes voltage over time. Breakpoints and host tests can help reason about software but do not reveal the analogue edge.'],
      ['latency', 'What additional marker helps separate IRQ entry delay from handler time?', ['An edge marking the external request', 'A second reset button', 'Only the total wall time since boot'], 0, 'The request edge establishes the start of entry delay. Boot time and a reset button are unrelated to this interval.'],
    ],
    figureAfter: 'Name what is real and what is simulated',
    conceptFigures: {
      'Instrument both endpoints and perturbation': ['marker-trace', 'scope-and-analyser'],
    },
    takeaways: 'Record both ends of the delay, keep the test setup on file, and use desktop and hardware tests for the questions each can answer.',
    sources: ['ut', 'arm', 'cps', 'latency'],
  }),
  lesson({
    id: 'embedded-linux',
    title: 'Embedded Linux, PREEMPT_RT and hybrid systems',
    summary: 'Decide which processor must keep taking readings while the other runs networking, storage and updates.',
    preparation: ['rtos-real-time-taxonomy', 'hil-sil-debugging'],
    minutes: 35,
    intuition: 'A shop has a till and an office. The office handles orders, email and accounts, and sometimes closes for an hour to install new software. The till must keep working the whole time, so it has its own cash drawer and writes its own list.\n\nHere the gateway is the office. It runs Linux, stores the records and restarts for updates. A small controller is the till. It keeps taking readings while Linux is away. What has to be agreed between the two?',
    concepts: [
      ['Choose where complexity belongs', '**Linux** on an embedded board brings a lot ready-made: drivers, file systems, networking, and programs that are protected from each other. That is valuable for logs, remote access and updates. The price is that many things can delay your program: interrupts, other programs, drivers, and memory that has to be fetched first.\n\nA **microcontroller (MCU)** runs one small program, either on its own or with a real-time operating system (RTOS). There are usually fewer causes of delay, so it is easier to list them all and support a limit. That does not come automatically. Its code still needs short, bounded steps and a tested restart.\n\nNeither choice guarantees timing by itself. The hardware and the work you give it decide.'],
      ['Know what PREEMPT_RT changes', 'The kernel is the core of Linux. Normally, some parts of it cannot be interrupted by your program, however urgent your program is. **PREEMPT_RT** is a way of building the kernel that makes most of these parts interruptible. Much of the interrupt work moves into threads, which the scheduler can order by priority. Most locks allow a more urgent thread to cut in.\n\nSome short sections remain, for example those protected by raw spinlocks deep in the interrupt and scheduling code. The longest delays get much shorter, but they do not disappear.\n\nCheck the kernel you actually run, its drivers and where its threads are placed. A version number is no guarantee. The program must help too. It can load and lock its memory in advance, and it should avoid requesting memory or using files on the urgent path. Plan for running out of memory and for missing permissions. Keep delays you measured apart from limits you have proved.'],
      ['Treat the boundary as a timed interface', 'In a **hybrid** design each side owns what it can promise. The MCU owns the sampling time, the watchdog and the safe outputs. Linux owns the long-term archive, the user interface and the network.\n\nBetween them, agree on a queue of limited size, which side may restart, how the two clocks are compared and what each side does when the other is silent. Keep two kinds of receipt apart. “Received by the link” is not “stored in the archive”. The MCU may delete a record only after the second.\n\nSuppose the gateway is away for 10 minutes and the MCU takes one reading a second. Then 600 records pile up. If the gateway afterwards collects 4 records a second while 1 new one arrives, the pile shrinks by 3 a second and is gone after 200 s.\n\nThe connection also matters. Shared memory needs rules for caches and ordering. A Controller Area Network (CAN) link keeps the memories apart but has its own delays and faults.'],
    ],
    example: ['Survive a gateway restart', 'The MCU writes one 16-byte record per second into a ring with 600 places. If the ring starts empty, it covers exactly 10 minutes without the gateway. Real boot detection and drain rate need extra margin: at 4 records/s effective delivery while new data arrives at 1 record/s, a 600-record backlog takes about 200 s to clear.\n\nIf outages recur sooner than recovery or the queue starts occupied, some records can be lost. Give each record a sequence number that only goes up, and a reset counter, called an epoch, that shows when numbering started again. Mark any gap explicitly. The MCU’s sampling deadline never waits for the archive.'],
    practice: [
      ['What changes if Linux directly owns the actuator deadline?', 'Include Linux scheduling, interrupt and driver delay, faults, shared I/O and process recovery in the end-to-end timing argument, with control of execution conditions. Preserve a physical safe-state path for hang or reset.'],
      ['A healthy gateway drains at 0.8 records/s while the MCU produces 1 record/s. Can a larger finite ring fix continuous operation?', 'It can delay overflow but backlog grows 0.2 records each second. Increase service rate, reduce offered load or define continuous loss with explicit accounting.'],
    ],
    checks: [
      ['preempt', 'Which statement is supported by the PREEMPT_RT kernel documentation?', ['Every kernel path becomes preemptible', 'More kernel work can be scheduled and preempted, with important exceptions', 'Hard deadlines are guaranteed by enabling a single flag'], 1, 'Threaded interrupts and lock changes reduce latency sources. Raw low-level paths remain, and the complete bound depends on hardware, drivers and workload.'],
      ['boundary', 'Which arrangement protects the MCU’s acquisition deadlines from Linux restart?', ['A bounded local queue with defined overflow and independent MCU acquisition', 'Holding the sensor trigger until each Linux acknowledgement', 'An unbounded backlog assumed to fit RAM'], 0, 'Local ownership removes the gateway from the acquisition path. Waiting adds restart delay and a finite device cannot hold an unbounded backlog.'],
    ],
    figureAfter: 'Treat the boundary as a timed interface',
    conceptFigures: {
      'Choose where complexity belongs': 'delay-sources',
      'Know what PREEMPT_RT changes': 'preempt-rt',
      'Treat the boundary as a timed interface': 'backlog',
    },
    takeaways: 'Give each job to the side that can keep its promise. Write down who may restart and what happens to the records meanwhile.',
    sources: ['linux', 'cps', 'can'],
  }),
];
