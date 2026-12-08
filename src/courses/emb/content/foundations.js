import { lesson } from './lesson.js';

export const processorsAndMemory = [
  lesson({
    id: 'architecture-mcu-mpu',
    title: 'Microcontrollers and microprocessors',
    summary: 'Choose a processor by following the station’s connections, the work that must finish on time and the available energy.',
    minutes: 30,
    intuition: 'A river station must capture every scheduled reading while the uplink reconnects. The two jobs have different consequences if they run late. What belongs on the same processor?',
    concepts: [
      ['Start from the physical contract', 'An embedded system is a computer assigned a function inside a larger product. Draw the boundary around that function and mark what crosses it: electrical signals, messages, power and time. A river-stage node reads a transducer, attaches the acquisition time and puts the result in a buffer. The useful timing interval starts at the acquisition trigger and ends when the record is committed to the buffer. A missing upload is a separate service failure. Compare each platform against both contracts.'],
      ['Follow the connections off the chip', 'A microcontroller (MCU) typically integrates the central processing unit (CPU), random-access memory, peripheral controllers and often non-volatile program memory. A peripheral is hardware that performs a specialised function such as counting edges without instruction-by-instruction CPU involvement. A microprocessor (in this course, an application-class MPU) often relies on external main memory and persistent storage, with a memory management unit (MMU) providing virtual address translation for processes. Integration varies: inspect the specific system-on-chip and the board power tree. Arm documents also use MPU for a memory protection unit, which enforces region access permissions. Read the expansion in context.'],
      ['Trace latency and cost separately', 'Compare the maximum time on the acquisition path with the specified deadline, then estimate average and peak power at the battery. A fast core may share a cache, memory bus or operating system with unrelated work. A modest core with a hardware trigger and bounded software can have a more defensible acquisition path. Count regulator, memory, connector, isolation and transceiver costs alongside the processor in the bill of materials. Plan for service updates and diagnostic access too.'],
    ],
    example: ['Partition the river station', 'A synthetic node must store each reading locally within 2 ms of its trigger and survive 10 minutes without an uplink. At one reading per second and 16 bytes each, raw local retention needs 600 × 16 = 9,600 B, before metadata. A gateway also needs Ethernet, persistent storage and a field-upgradable user-space service. Give the node an MCU with enough local memory and an acquisition peripheral. Give the gateway an application processor. Connect them with a bounded handoff and let the gateway handle reconnects independently. Verify the MCU can buffer the burst at startup and preserve or explicitly report any samples lost on reset.'],
    practice: [
      ['A vendor offers a faster CPU with no compatible input converter. What additional evidence would justify selecting it?', 'Show the external converter and trigger path, worst-case transfer latency, energy including support chips, and a verified deadline margin. A higher instruction rate alone answers none of those questions.'],
      ['Change the outage requirement to 30 minutes. What one quantity is independent of CPU speed?', 'Retention is 1,800 × 16 = 28,800 B before overhead at the same sample rate. CPU speed does not reduce that raw data volume.'],
    ],
    checks: [
      ['partition', 'Which function belongs on the acquisition path?', ['Retry a gateway upload', 'Timestamp and hold the sample', 'Render the monitoring dashboard'], 1, 'The reading needs a timestamp and local retention at acquisition. Upload retry and dashboard rendering can happen after handoff.'],
      ['criterion', 'Which evidence addresses a 2 ms acquisition deadline?', ['A core clock rate', 'Average upload throughput', 'A worst-case trigger-to-commit bound'], 2, 'The bound matches the two endpoints in the contract. Clock speed and upload throughput do not bound the full acquisition path.'],
    ],
    takeaways: 'Choose hardware after tracing measurements, time, storage and energy across the system boundary.',
    sources: ['cps', 'ut', 'arm'],
  }),
  lesson({
    id: 'cpu-registers-mmio',
    title: 'CPU registers and memory-mapped I/O',
    summary: 'Read what a hardware register expects before choosing how wide a value to write or how to change a bit.',
    preparation: ['architecture-mcu-mpu'],
    minutes: 50,
    intuition: 'Writing a one turns on an indicator in one register and clears an alarm in another. The same CPU store instruction reaches two different hardware contracts. This lesson first teaches the bit-mask and pointer notation on an 8-bit row, so it also serves as the C refresher for the rest of the course.',
    concepts: [
      ['Read an 8-bit register as a row of bits', `A register is a small named store of bits. This virtual 8-bit register starts at \`0xA5\`. Each hexadecimal digit stands for four bits, so \`A\` is 1010 and \`5\` is 0101. Bit 7 is leftmost and bit 0 is rightmost. A mask is a value with ones at the positions an operation should affect. Each row below starts from the previous result.

| Step | Operator | Mask | Bits 7 to 0 after | Hex |
| --- | --- | --- | --- | --- |
| Start | Assign | none | 1010 0101 | 0xA5 |
| 1. Set bit 3 | OR | 0000 1000 | 1010 1101 | 0xAD |
| 2. Clear bit 0 | AND with the flipped mask | 1111 1110 | 1010 1100 | 0xAC |
| 3. Toggle bit 7 | XOR | 1000 0000 | 0010 1100 | 0x2C |
| 4. Read bit 2 | Shift right 2, then AND 1 | 0000 0100 | 0010 1100, result 1 | 0x2C |
| 5. Write field bits 5:4 as 01 | Clear the field, then OR | clear 1100 1111, value 0001 0000 | 0001 1100 | 0x1C |

Here is the same sequence in C. The comments name what each piece does.

~~~c
#include <stdint.h>

/* The address is virtual. A device header supplies a real one. */
volatile uint8_t *reg = (volatile uint8_t *)0x40000000u;

*reg = 0xA5u;                  /* 0xA5 is 1010 0101 in binary */
*reg |= (1u << 3);             /* 1u << 3 is 0000 1000, OR sets bit 3 */
*reg &= (uint8_t)~(1u << 0);   /* ~ flips 0000 0001 to 1111 1110, AND clears bit 0 */
*reg ^= (1u << 7);             /* XOR toggles bit 7 */
uint8_t bit2 = (*reg >> 2) & 1u;                    /* shift bit 2 down, keep one bit */
*reg = (*reg & (uint8_t)~(3u << 4)) | (1u << 4);    /* clear bits 5:4, then write 01 */
~~~

The pointer \`reg\` holds an address. \`*reg\` reads or writes the byte stored there, so this one name reaches the device register. A shift such as \`1u << 3\` moves a one three places left. The qualifier \`volatile\` tells the compiler that each read and write must really happen. Operations such as \`*reg |= mask\` perform three steps: read the register, combine it with the mask, and write the result back.`],
      ['Compare an ordinary register with a write-one-to-clear register', `A status register records events. Suppose events 3 and 2 are pending, so it reads 0000 1100. You want to acknowledge only event 2. An ordinary read/write register stores exactly what software writes. A write-one-to-clear (W1C) register clears each bit position where software writes a one and leaves a position unchanged where software writes a zero.

| Software writes | Ordinary register ends as | W1C register ends as |
| --- | --- | --- |
| 0000 0100, the mask only | 0000 0100: bit 2 is still set and bit 3 is lost | 0000 1000: only bit 2 cleared |
| 0000 1000, read then AND with the flipped mask | 0000 1000: only bit 2 cleared | 0000 0100: bit 3 cleared and bit 2 still pending |
| 0000 1100, read then OR with the mask | 0000 1100: unchanged | 0000 0000: both events lost |

The same three writes give opposite outcomes. For an ordinary field, read, modify and write back. For a W1C flag, write only the mask of the flag to acknowledge. Read the register contract before choosing the update.`],
      ['Instructions and address decoding', 'CPU registers hold operands and execution state. For example, the program counter identifies the instruction stream and the stack pointer tracks the current stack position. A load or store names an address and a width. An interconnect decodes the address: it can route one access to static random-access memory (SRAM) and another to a peripheral register, a set of hardware state bits exposed to software. This is memory-mapped input/output (MMIO). Address, alignment, byte order, access width and clock enable are part of the device contract. Use a vendor device header or a deliberately specified virtual map.'],
      ['Read the register contract first', 'A bit mask selects positions with ones and leaves other positions as zeros. Updating an ordinary read/write field can require three operations: read, modify and write. Between the read and write, another context or hardware may change a bit. Prefer dedicated set/clear registers where the device provides them. A write-one-to-clear (W1C) flag clears when its position receives a one. A direct write of a mask clears the selected flag. An OR with the old value can clear every currently asserted W1C flag. A status register can also have read-to-clear fields, so a debugger read can change behaviour.'],
      ['Separate access, ordering and ownership', 'In C11/C17, volatile-qualified accesses are observable according to the implementation. With a supported toolchain this lets a device register read reach hardware as specified rather than reusing a prior value. Volatile alone supplies neither an atomic read-modify-write (an indivisible update), synchronization between threads, a device barrier, nor cache maintenance. For shared ordinary memory use a suitable atomic, lock or proven single-owner handoff. For MMIO ordering or completion use platform rules and documented barriers where required. Even if an interrupt flag appears to work at low optimisation, its access width, concurrency and protocol all need separate reasoning.'],
    ],
    example: ['Clear overrun and select the output mode', 'Assume a virtual 32-bit peripheral with exclusive software ownership of MODE, an ordinary read/write field in bits 5:4, and a separate all-W1C FLAGS register. Reserved MODE bits are specified as preserve-on-write and reads have no side effects. The register pointers are supplied by the target integration.\n\n~~~c\n#include <stdint.h>\n\nvoid configure_output(volatile uint32_t *mode,\n                      volatile uint32_t *flags) {\n    const uint32_t field = UINT32_C(3) << 4;\n    const uint32_t output = UINT32_C(1) << 4;\n    const uint32_t overrun = UINT32_C(1) << 2;\n    *mode = (*mode & ~field) | output;\n    *flags = overrun;\n}\n~~~\n\nMODE 0xA0 becomes 0x90. If FLAGS was 0x0C and no flags arrive concurrently, the write leaves 0x08 pending. Check the manual for the race between a flag being set and cleared. A single status bit may coalesce repeated events.'],
    practice: [
      ['Two tasks update disjoint fields in the same MODE word, one in bits 1:0 and one in bits 5:4. Why can their updates still interfere?', 'Both use the same MODE word. An update can read the old word before the other writer finishes and then write back stale unrelated bits. Give it a single owner or serialize the accesses using a mechanism valid for every writer.'],
      ['A device has a write-only SET register. Which write sets bit 7 without changing other state bits?', 'Write the single-bit mask 0x80 to SET using the permitted access width. A write-only register does not need a read before writing the mask.'],
      ['After firmware writes 0x80 to a write-only SET register, how can it verify that bit 7 is set?', 'Read the separate STATE register using the permitted width and test bit 7. Follow the platform\'s documented completion barrier or read-back rules.'],      ['An ordinary 8-bit register reads 0x5A. Clear bits 3:1 and set bit 7. What does it hold afterwards?', '0x5A is 0101 1010. Clearing bits 3:1 uses the mask 1111 0001 and gives 0101 0000. Setting bit 7 with OR 1000 0000 gives 1101 0000, which is 0xD0.'],
    ],
    checks: [
      ['clear', 'Which write clears only bit 2 of the virtual W1C FLAGS register?', ['Write 0x04', 'Read FLAGS and OR with 0x04', 'Read FLAGS and AND with the inverse of 0x04'], 0, 'Each one issues a clear. OR can clear other asserted flags, and AND omits the very bit that needs clearing.'],
      ['volatile', 'Two C threads share an ordinary counter declared volatile. What does incrementing it guarantee?', ['An indivisible increment', 'A full CPU memory barrier', 'Neither an indivisible increment nor thread synchronization'], 2, 'Read, add and write can interleave and conflict. Volatile does not provide atomicity or a thread synchronization relation.'],
    ],
    takeaways: 'Identify the exact register ownership, access width and side effects before using a mask. Synchronize shared memory independently.',
    sources: ['c', 'gcc', 'arm', 'stm32'],
  }),
  lesson({
    id: 'memory-flash-ram-nvm',
    title: 'Flash, SRAM and the linker map',
    summary: 'Follow where code and data live after reset and find which memory budget runs out during a call.',
    preparation: ['cpu-registers-mmio'],
    minutes: 40,
    intuition: 'A station boots and samples reliably until an error handler is invoked during the largest packet parse. Its flash image still fits comfortably. Which memory budget should you examine?',
    concepts: [
      ['Match lifetime to memory', 'Flash is non-volatile memory (NVM) with technology- and part-specific erase granularity, program constraints and endurance. SRAM retains working state while powered and generally loses it on power failure. Use flash for program and persistent data, SRAM for samples and active computation, and qualify any sleep retention bank separately. With persistent calibration, interruption during erase or programming can leave an invalid record. Store version, integrity check and a commit condition, keep a valid prior copy in a separately erasable region, and test power loss at each stage.'],
      ['Locate sections twice when necessary', 'The linker places code and data into an image according to memory regions and sections. In a conventional Cortex-M layout, .text contains executable code and .rodata contains read-only data in flash. Initialised writable objects in .data have load bytes in flash and run at an SRAM address. The reset handler copies those bytes. Zero-initialised static storage in .bss is zeroed at startup. The vector table supplies the initial main stack pointer and reset handler address on the selected boot path. Before main, a C++ runtime also needs any required static constructors. The board startup and linker script must agree on symbols, section alignment and boot mapping.'],
      ['Budget stacks and dynamic storage explicitly', 'The stack holds call state and some automatic objects. Depending on the port, exception and task stacks may be separate. The heap supplies dynamically allocated objects. Free bytes can be split into small holes, so an allocation may fail despite enough total free memory. Use fixed-capacity buffers or pools where time and size must be bounded, and define what happens when full. Inspect linker map and stack-use reports for the compiled configuration. A stack high-water mark records the deepest observed use under a test, so it can find errors without proving the worst case. Include nested interrupts, runtime/library calls, fault paths and any floating-point context.'],
    ],
    example: ['Find an oversized automatic buffer', 'A node has 32 KiB SRAM. The map gives .data = 3 KiB and .bss = 20 KiB, including both acquisition buffers. Other reserved space is 4 KiB, leaving 5 KiB for the active stack set in this example. A transmit function places 4 KiB on the main stack. Its callers use another 768 B and nested handlers use 768 B on that same stack. Total demand is at least 5,632 B, exceeding the budget by 512 B before margin. Moving the whole array to .bss simply spends the same total RAM. Make the encoder stream 256 B at a time and give its scratch storage a fixed owner. Recheck the map and instrument the error path on a representative target.'],
    practice: [
      ['A 512 B initialized table becomes read-only, and the linker leaves read-only objects in flash. What happens to its flash footprint?', 'The initial values already needed a flash image. The read-only table still consumes about 512 B in flash before alignment or optimization effects.'],
      ['A 512 B initialized writable table becomes read-only and stays in flash. What happens to its run-time SRAM footprint?', 'It drops by about 512 B. Startup no longer copies the initialized table into SRAM.'],
      ['A device stores calibration in two flash slots. What write protocol keeps a prior good slot usable after power loss?', 'Write the inactive erase region, validate its contents and then publish a completion marker at the permitted write granularity. The previous completed slot remains available through the update.'],
      ['A device boots with two calibration slots that may include an interrupted write. What validation rule selects the active calibration?', 'Choose the newest completed slot that passes integrity and range checks. Test sequence wrap and interrupted programming against the device\'s flash guarantees.'],
    ],
    checks: [
      ['data', 'Which region normally needs both flash load bytes and writable SRAM run-time space?', ['.bss', '.data', '.text'], 1, '.data has initial values and later mutations. The startup code zeros .bss, and the example executes .text from flash.'],
      ['stack', 'Why test the stack while a peripheral interrupt arrives during error handling?', ['It can stack on top of an unusually deep call path', 'It programs a second flash image', 'It eliminates the need to inspect other paths'], 0, 'The overlapping stack demand may exceed nominal-path use. It neither changes the flash image nor proves all possible nesting fits.'],
    ],
    takeaways: 'Account for memory at load, runtime and reset. Record the peak and the basis of the margin.',
    sources: ['cps', 'linker', 'arm', 'ut'],
  }),
];

export const signalsAndTime = [
  lesson({
    id: 'gpio-adc-dac',
    title: 'GPIO, digital signals and data conversion',
    summary: 'Make a switch give a reliable input and turn a sensor’s number into a measurement using known references.',
    preparation: ['cpu-registers-mmio'],
    minutes: 40,
    intuition: 'An open maintenance switch seems to change state on its own, and a river-height sensor reports the same number for slightly different inputs. The pin and the converter need different explanations. The pin needs current, resistance and power, and the converter needs sampling. The worked traces below carry the arithmetic, and the links in the first and third concepts offer targeted refreshers.',
    concepts: [
      ['Follow the current for each switch state', `Three circuit facts are enough. The voltage across a resistor equals current times resistance. A resistor in series with a closed switch to ground carries current. A capacitor takes time to charge through a resistor. For targeted refreshers, see [Current, resistance and power](#course/electrical-engineering-fundamentals/current-resistance-power) and [Capacitors and inductors store energy](#course/electrical-engineering-fundamentals/capacitors-inductors).

An active-low maintenance switch connects the pin to ground when pressed. A 10 kΩ pull-up resistor connects the pin to 3.3 V. The pin is a high-impedance input, so it draws almost no current.

~~~text
Released (switch open)          Pressed (switch closed)

3.3 V                           3.3 V
  |                               |
[10 kΩ]  no current             [10 kΩ]  0.33 mA flows
  |                               |
  +--- pin = 3.3 V, reads 1       +--- pin = about 0 V, reads 0
  |                               |
(open)                          (closed)
  |                               |
 GND                             GND
~~~

| Switch | Current path | Voltage across the resistor | Pin voltage | Logic read |
| --- | --- | --- | --- | --- |
| Released | None, because the switch is open | 0 V, since the current is 0 | 3.3 V | 1 |
| Pressed | 3.3 V, then resistor, then switch, then ground | 3.3 V, since 0.33 mA × 10 kΩ = 3.3 V | About 0 V | 0 |
| Released with no resistor | None, and nothing sets the voltage | Not applicable | Drifts with noise | Can read 0 or 1 |

While pressed, the resistor dissipates 3.3 V × 0.33 mA ≈ 1.1 mW. A larger resistor wastes less power but makes the pin slower to recover from stray capacitance.`],
      ['Establish an electrical default', 'A general-purpose input/output (GPIO) pin can usually read a logic level or drive one. A disconnected high-impedance input can float. A pull-up or pull-down resistor gives it a default while allowing a switch to override it. With an active-low input, a switch to ground reads zero when pressed. Mechanical contacts can bounce, producing several transitions. Debounce by accepting a transition after consecutive stable samples or elapsed stable time. Five consecutive samples at 1 ms intervals impose about 4–5 ms detection delay for a stable transition under ideal polling, plus scheduling delay. Treat that as part of the input response budget.'],
      ['Walk one voltage to a code', `An analogue-to-digital converter (ADC) turns a voltage into a whole-number code. Take a 3-bit converter, which has eight codes from 0 to 7. Spread them evenly from 0 V to a 3.5 V reference. That makes seven equal steps of 0.5 V. The converter reports the highest code that does not exceed the input.

| Input (V) | Input ÷ 0.5 V | Code | Voltage the code stands for (V) | Error (V) |
| ---: | ---: | ---: | ---: | ---: |
| 0.4 | 0.8 | 0 | 0.0 | −0.4 |
| 1.8 | 3.6 | 3 | 1.5 | −0.3 |
| 3.5 | 7.0 | 7 | 3.5 | 0.0 |

Now scale the same walk to the lab’s 12-bit converter with a 3.3 V reference. There are 4095 steps of about 0.806 mV. An input of 1.0 V is 1.0 ÷ 3.3 × 4095 = 1240.9 steps, so the code is 1240. That code stands for 1240 × 3.3 ÷ 4095 = 0.99927 V, an error of about −0.73 mV. Each step is the same procedure with a finer ruler.`],
      ['Sample time and code separately', 'The ADC samples an input voltage and quantises it to one of a finite number of digital codes. In the lab’s end-point convention, step size is $V_{ref}/(2^N-1)$ and $D=\\lfloor(V_{in}/V_{ref})(2^N-1)\\rfloor$ for $0\\le V_{in}\\le V_{ref}$. Here $N$ is resolution in bits, $D$ is the unsigned code, and $V_{in}$ and $V_{ref}$ are in volts. The reconstructed voltage is $\\hat V=D V_{ref}/(2^N-1)$. Real converters can specify different ideal transfer curves, offset, gain, and code-width errors. A high-impedance source may leave the ADC sample capacitor undercharged if the sampling window is too short for it to settle. The sampling window is the time connected to the input for one conversion. The interval between conversions separately sets the sample rate.'],
      ['Watch two tones give the same samples', `Sample at 50 Hz, one sample every 20 ms. A 40 Hz cosine completes 0.8 of a cycle in 20 ms, which is 288°. A 10 Hz cosine completes 0.2 of a cycle, which is 72°. Since 288° = 360° − 72°, successive samples of the two tones agree. For more on the idea, see [Sampling and aliasing](#course/digital-signal-processing/sampling-and-aliasing).

| Sample | Time (ms) | 40 Hz cosine | 10 Hz cosine |
| ---: | ---: | ---: | ---: |
| 0 | 0 | 1.000 | 1.000 |
| 1 | 20 | 0.309 | 0.309 |
| 2 | 40 | −0.809 | −0.809 |
| 3 | 60 | −0.809 | −0.809 |
| 4 | 80 | 0.309 | 0.309 |
| 5 | 100 | 1.000 | 1.000 |

The samples cannot tell the tones apart, so the 40 Hz tone appears at |40 − 50| = 10 Hz. Only after seeing this does the frequency rule make sense: sample fast enough, and filter before sampling, so that no unwanted tone can fold into the band you need.`],
      ['Preserve band and reconstruct output', 'Sampling at $f_s$ hertz strictly above twice the highest input frequency $f_{max}$ is the ideal band-limited reconstruction condition. Real filters need room to roll off, so set an analogue anti-alias filter before sampling and choose a higher sample rate with margin. Aliasing makes an out-of-band tone appear at another frequency in the sampled data. A digital-to-analogue converter (DAC) maps a code to a voltage or current. Check settling, load drive and update timing. A held step output can need filtering. Neither conversion removes the need for engineering-unit calibration.'],
    ],
    example: ['Calibrate a temperature channel from two references', 'A 12-bit ideal acquisition path records 620 at 0 °C and 3100 at 50 °C. Define a linear calibration over that range. Code 1860 gives (1860 − 620) × 50/(3100 − 620) = 25 °C. That calibration gives a spacing of about 0.020 °C per code. Reference drift, sensor self-heating and non-linearity can all make the error larger. Mark an out-of-range reading separately; clamping to 0 or 50 °C would hide a wiring or gain problem.'],
    practice: [
      ['Estimate the error at 1.65 V using the 12-bit lab model and 3.3 V reference.', 'The unrounded code is 2047.5. Flooring gives 2047, so the reconstructed voltage is below the input by half a step, about 0.403 mV.'],
      ['A signal has desired content up to 35 Hz, plus interference at 80 Hz. What appears if it is sampled unfiltered at 100 Hz?', 'The 80 Hz interference aliases to 20 Hz, within the desired band. Keep the input band with a suitable analogue filter or redesign sample rate and filter together.'],
    ],
    checks: [
      ['pull', 'An active-low maintenance switch closes to ground. Which default should a resistor provide?', ['Pull-up', 'Pull-down', 'No connection'], 0, 'A pull-up supplies a high open state. Pull-down reads low in both cases; a floating pin has no defined open state.'],
      ['alias', 'Where must an anti-alias filter remove an unwanted tone?', ['After quantisation in all cases', 'Before sampling', 'At the DAC only'], 1, 'An aliased component has already folded into the signal band after sampling. DAC filtering acts on a different part of the chain.'],
    ],
    lab: 'gpio-adc-pwm',
    labPrompt: 'Switch the GPIO to output and set ODR high. Then change ADC resolution at 1.65 V and compare the signed reconstruction errors.',
    labModelNote: 'The virtual register fields use a single pin and a linear end-point floor transfer. Board-specific modes, calibration, noise and pin drive are outside this model.',
    takeaways: 'Set a physical default, respect acquisition timing, and keep quantisation, accuracy and calibration distinct.',
    sources: ['cps', 'ut', 'stm32', 'stmAdc'],
  }),
  lesson({
    id: 'timers-counters-pwm',
    title: 'Hardware timers, counters and PWM',
    summary: 'Count hardware clock ticks to set an output’s period and the part of the period it stays on.',
    preparation: ['gpio-adc-dac'],
    minutes: 35,
    intuition: 'A test-bench pump should run at a steady duty cycle while the CPU logs data. Generating the waveform in a delay loop ties its timing to everything the firmware does.',
    concepts: [
      ['Count clock ticks in hardware', 'A timer increments or decrements on a reference clock. A prescaler divides that clock. An auto-reload value determines when the counter restarts. A compare event occurs when count reaches a selected value. Capture works in the other direction: a pin edge latches the current count for timestamping. To find elapsed ticks across one wrap, subtract modulo the counter range. An interval of one full wrap or more is ambiguous without additional overflow state. Check the actual timer input clock in the clock tree, including any bus-divider rules.'],
      ['Derive the denominator from the count sequence', 'In STM32 RM0008 edge-aligned up-counting, the prescaler PSC divides by PSC + 1, and the counter steps from zero through ARR inclusive for ARR ≥ 1. The documented timer blocks counting at ARR = 0. So $f_{PWM}=f_{timer}/[(PSC+1)(ARR+1)]$, with both frequencies in hertz. In PWM mode 1 with active-high output it is high for counts below CCR, giving duty $CCR/(ARR+1)$ over the unsaturated range. PWM, or pulse-width modulation, controls the fraction of each cycle spent high. The lab uses a virtual ARR that holds the period count directly, so its denominator is ARR. Compare the sequences before transferring any calculation to a board.'],
      ['Make the next update predictable', 'Changing a compare register at arbitrary times can create short or long pulses. On a device with preloading, stage the new compare and transfer it at a defined update boundary. Check update-event settings and make a coherent update if period and duty change together. A PWM-to-voltage circuit needs a low-pass filter and load compatible with the desired ripple and response time. Motor and valve loads require driver and protection appropriate to the hardware. A GPIO is a signal source with limited current.'],
    ],
    example: ['Configure 20 kHz at a 72 MHz timer input', 'The timer needs 72,000,000/20,000 = 3,600 input ticks per PWM period. Choose PSC = 0, ARR = 3599 for 3600 counter steps if the timer register width supports it. CCR = 900 gives 25% duty (12.5 µs high out of 50 µs). A rounded choice PSC = 3, ARR = 899 also gives 20 kHz, but each duty increment is now 1/900 instead of 1/3600. An off-by-one ARR = 3600 at PSC = 0 changes the frequency to about 19,994 Hz.'],
    practice: [
      ['A 16-bit counter is captured at 65530, then 14. Find the elapsed time at a 1 MHz counter clock if there was at most one wrap.', 'Modulo 65,536, the difference is 20 ticks or 20 µs. The conclusion also needs the interval shorter than one full wrap.'],
      ['A coherent period and compare update is requested halfway through the current PWM cycle. When should both take effect?', 'Stage both simultaneously through the device’s preload mechanism and choose the same documented update event. A scope trace should show the old cycle complete before the new pair takes effect.'],
    ],
    checks: [
      ['period', 'The STM32 up-counter has PSC = 0 and ARR = 99. How many input cycles make one PWM period?', ['99', '100', '101'], 1, 'Counts 0 through 99 inclusive give 100 cycles. Treating ARR as a duration loses the zero count; adding an extra cycle after 99 counts it twice.'],
      ['boundary', 'How do you avoid a mid-cycle duty glitch when the timer supports preloads?', ['Disable every CPU interrupt', 'Write faster', 'Stage the compare for a defined timer update event'], 2, 'Preloading controls when the timer sees the new threshold. CPU speed and interrupt masking cannot themselves align a direct write with the waveform boundary.'],
    ],
    lab: 'gpio-adc-pwm',
    labOptions: { initialPeriod: 40, initialCompare: 10, initialOutput: true },
    labPrompt: 'Set CCR to half the virtual ARR, then try zero and a value equal to ARR. Explain each output using the count comparison.',
    labModelNote: 'Duty in this virtual timer uses an exclusive period count. The lesson gives the mapping to the selected STM32 inclusive auto-reload convention.',
    takeaways: 'Use the hardware clock tree, count the states inclusively when required, and publish timing updates at explicit boundaries.',
    sources: ['stm32', 'stmTimer', 'ut'],
  }),
];
