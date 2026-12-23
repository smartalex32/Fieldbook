import { lesson } from './lesson.js';

export const processorsAndMemory = [
  lesson({
    id: 'architecture-mcu-mpu',
    title: 'Microcontrollers and microprocessors',
    summary: 'Choose a processor by following the station’s connections, the work that must finish on time and the available energy.',
    minutes: 30,
    intuition: 'Picture a kitchen with two jobs. One cook must lift the eggs out of boiling water at the right minute. Another writes the shopping list whenever there is time. If the list is late, little is lost. If the eggs are late, they are spoiled.\n\nA river station has the same two kinds of job. It must capture every scheduled reading, and it must also send reports over a link that sometimes drops out. This lesson shows how to give the strict job its own small processor and let the patient job live elsewhere.',
    concepts: [
      ['Start from the physical contract', 'An embedded system is a computer built into a larger product to do a particular job. The computer in a washing machine is one, and so is the computer in a river gauge. Before choosing a chip, draw a line around that job and mark what crosses it: electrical signals, messages, power and time.\n\nOur river node reads a water-level sensor, notes the time and saves the result in a buffer, which is a small area of memory used as a waiting room. The clock for this job starts at the trigger, the moment a reading is requested. It stops when the complete record is safely in the buffer. In this course the node has 2 ms for that.\n\nSending the record to the office is a second job with its own promise. If an upload fails, the reading still exists. Compare each platform against both promises, and keep the two apart.'],
      ['Follow the connections off the chip', 'A **microcontroller (MCU)** puts most of a small computer on one chip. It usually holds the central processing unit (CPU), working memory, program memory and several peripherals. The CPU carries out the program’s instructions. A peripheral is a hardware helper that does one job on its own, such as counting pulses, while the CPU does something else.\n\nA **microprocessor (MPU)** in this course means the kind of chip that runs a full operating system such as Linux. It usually relies on separate chips for main memory and storage. It also has a memory management unit (MMU), which gives each program its own private view of memory.\n\nThe line between the two varies by product, so check the data sheet of the chip and the power supplies on the board. One warning about names: Arm documents also use MPU for a memory protection unit, which sets access rules for regions of memory. Read the context.'],
      ['Trace latency and cost separately', 'Latency is the time from a request to its result. For a strict job, compare the longest possible latency with the deadline, because an average hides the rare slow case. A fast processor may share its memory and operating system with unrelated work. A reading that usually takes 0.3 ms might occasionally take 3 ms. A slower chip with a hardware trigger and short software may take 1.2 ms every time. With a 2 ms limit, the second is the safer choice. These timings are invented for the comparison.\n\nThen estimate the average and the highest power drawn from the battery. Add up the cost of every part the choice brings along, including voltage regulators, external memory, connectors and radio parts. Allow for updates, and for someone to inspect the unit in the field.'],
    ],
    example: ['Partition the river station', 'An invented node must store each reading locally within 2 ms of its trigger and survive 10 minutes without an uplink. At one reading per second and 16 bytes each, raw local retention needs 600 × 16 = 9,600 B, before any extra information such as time stamps.\n\nA gateway also needs Ethernet, persistent storage and a field-upgradable program running under an operating system.\n\nGive the node an MCU with enough local memory and an acquisition peripheral. Give the gateway an application processor. Connect them through a buffer of limited size, and let the gateway handle reconnects on its own. Verify the MCU can buffer the burst at startup and preserve or explicitly report any samples lost on reset.'],
    practice: [
      ['A vendor offers a faster CPU with no compatible input converter. What additional evidence would justify selecting it?', 'Show the external converter and trigger path, worst-case transfer latency, energy including support chips, and a verified deadline margin. A higher instruction rate alone answers none of those questions.'],
      ['Change the outage requirement to 30 minutes. What one quantity is independent of CPU speed?', 'Retention is 1,800 × 16 = 28,800 B before overhead at the same sample rate. CPU speed does not reduce that raw data volume.'],
    ],
    checks: [
      ['partition', 'Which function belongs on the acquisition path?', ['Retry a gateway upload', 'Timestamp and hold the sample', 'Render the monitoring dashboard'], 1, 'The reading needs a timestamp and local retention at acquisition. Upload retry and dashboard rendering can happen after handoff.'],
      ['criterion', 'Which evidence addresses a 2 ms acquisition deadline?', ['A core clock rate', 'Average upload throughput', 'A worst-case trigger-to-commit bound'], 2, 'The bound matches the two endpoints in the contract. Clock speed and upload throughput do not bound the full acquisition path.'],
    ],
    figureAfter: 'Start from the physical contract',
    conceptFigures: {
      'Follow the connections off the chip': 'mcu-and-mpu',
      'Trace latency and cost separately': 'steady-beats-fast',
    },
    takeaways: 'Draw the system boundary first. Give the strict job a processor whose longest delay you can account for, and compare storage, energy and cost along the whole path.',
    sources: ['cps', 'ut', 'arm'],
  }),
  lesson({
    id: 'cpu-registers-mmio',
    title: 'CPU registers and memory-mapped I/O',
    summary: 'Read what a hardware register expects before choosing how wide a value to write or how to change a bit.',
    preparation: ['architecture-mcu-mpu'],
    minutes: 50,
    intuition: 'Some doors open when you push them and others when you pull. The same movement has a different effect because the doors are built differently. Hardware registers are like that. Writing a one turns on a light in one register and clears an alarm in another, although the program uses the same instruction.\n\nThis lesson first teaches the bit-mask and pointer notation on a row of eight bits, so it also serves as the C refresher for the rest of the course.',
    concepts: [
      ['Read an 8-bit register as a row of bits', `A register is a small named store of bits inside a chip. Each bit is 0 or 1, like a switch that is off or on. This virtual 8-bit register starts at \`0xA5\`. The \`0x\` marks a hexadecimal number, where each digit stands for four bits. \`A\` is 1010 and \`5\` is 0101. Bit 7 is leftmost and bit 0 is rightmost.

A **mask** is a value with ones at the positions an operation should affect. Three operators combine it with the register, one bit at a time:

- **OR** with a one sets the bit to 1. OR with a zero leaves it alone.
- **AND** with a zero clears the bit to 0. AND with a one leaves it alone.
- **XOR** with a one flips the bit. XOR with a zero leaves it alone.

A field is a group of neighbouring bits that belong together, such as bits 5 and 4. Each row below starts from the previous result.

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

The pointer \`reg\` holds an address. \`*reg\` reads or writes the byte stored there, so this one name reaches the device register. A shift such as \`1u << 3\` moves a one three places left. The qualifier \`volatile\` tells the compiler that each read and write must really happen. Operations such as \`*reg |= mask\` take three steps: read the register, combine it with the mask, and write the result back.`],
      ['Compare an ordinary register with a write-one-to-clear register', `A status register records events. A bit that is set is called a flag, and it means that something has happened and nobody has dealt with it yet. Suppose flags 3 and 2 are set, so the register reads 0000 1100. You want to acknowledge only event 2, which means clearing its flag.

An ordinary read/write register stores exactly what software writes. A **write-one-to-clear (W1C)** register behaves differently. It clears each bit position where software writes a one and leaves a position unchanged where software writes a zero.

| Software writes | Ordinary register ends as | W1C register ends as |
| --- | --- | --- |
| 0000 0100, the mask only | 0000 0100: bit 2 is still set and bit 3 is lost | 0000 1000: only bit 2 cleared |
| 0000 1000, read then AND with the flipped mask | 0000 1000: only bit 2 cleared | 0000 0100: bit 3 cleared and bit 2 still pending |
| 0000 1100, read then OR with the mask | 0000 1100: unchanged | 0000 0000: both events lost |

The same writes give different outcomes. For an ordinary field, read, modify and write back. For a W1C flag, write only the mask of the flag to acknowledge. Read the register contract before choosing the update.`],
      ['Instructions and address decoding', 'So far a register has been something the program reaches through an address. The CPU also has a few **CPU registers** of its own, which have names instead of addresses. They hold the values being worked on. The program counter keeps track of the next instruction, and the stack pointer marks the current end of the stack, an area of memory for function calls in progress.\n\nTo reach anything outside itself, the CPU gives an address and a width, such as 32 bits. A circuit called an address decoder looks at the address and passes the access on. One range of addresses leads to ordinary working memory, called static random-access memory (SRAM). Another range leads to the registers of a peripheral. This arrangement is **memory-mapped input/output (MMIO)**. The same store instruction can save a number or start a motor, depending on the address.\n\nEach device states which address, width and byte order it accepts, and whether its clock must be switched on first. Take these from the chip vendor’s header file instead of typing addresses by hand.'],
      ['Read the register contract first', 'Changing part of an ordinary register takes three steps: read the old value, modify the copy, and write the copy back.\n\nThe gap between the read and the write is a risk. An interrupt is a moment when hardware makes the CPU run another piece of code. If an interrupt or the hardware itself changes a different bit during the gap, your write puts the old value of that bit back. The change is lost. Some devices offer separate set and clear registers that avoid the problem, because one write changes only the bits you name. Use them when they exist.\n\nFlags need the same care. A write-one-to-clear flag is cleared by writing a one in its position, so write the mask alone. Combining the mask with the old value by OR would clear every flag that was set. Some status registers even clear themselves when read. On those, simply looking with a debugger changes the state.'],
      ['Separate access, ordering and ownership', 'The word `volatile` makes one promise. The compiler must carry out each read and write of that object instead of reusing a value it saw earlier. That is what a device register needs. The C standard (C11 and C17) leaves the details of an access to each compiler, so check its manual too.\n\n`volatile` does not promise three other things that people often expect:\n\n- **An indivisible update.** `x += 1` is still a read, an add and a write, and something can happen between them. An update that cannot be split is called atomic.\n- **Safe sharing between threads.** A thread is one of several flows of execution in a program. For ordinary shared memory, use an atomic type or a lock, or give the data a single owner.\n- **Order across the hardware.** A device may need a barrier, which is an instruction that waits for earlier accesses to take effect. Memory with a cache may need extra steps, which the lesson on direct memory access covers.\n\nA flag shared with an interrupt may seem to work in a debug build and fail in an optimised one. Reason separately about its width, who may change it and in what order.'],
    ],
    example: ['Clear overrun and select the output mode', 'Assume a virtual 32-bit peripheral with two registers. MODE is ordinary, and its bits 5:4 select the mode. Only this function writes it. The other MODE bits must keep their old values. FLAGS is write-one-to-clear throughout, and bit 2 is the overrun flag, which means that a reading arrived before the last one was collected. Reading either register changes nothing. The caller supplies the register addresses.\n\n~~~c\n#include <stdint.h>\n\nvoid configure_output(volatile uint32_t *mode,\n                      volatile uint32_t *flags) {\n    const uint32_t field = UINT32_C(3) << 4;\n    const uint32_t output = UINT32_C(1) << 4;\n    const uint32_t overrun = UINT32_C(1) << 2;\n    *mode = (*mode & ~field) | output;\n    *flags = overrun;\n}\n~~~\n\nMODE 0xA0 becomes 0x90. If FLAGS was 0x0C and no flags arrive concurrently, the write leaves 0x08 pending.\n\nCheck the manual for what happens if a flag is set at the same moment as it is cleared. One flag can also stand for several events of the same kind.'],
    practice: [
      ['Two tasks update disjoint fields in the same MODE word, one in bits 1:0 and one in bits 5:4. Why can their updates still interfere?', 'Both use the same MODE word. An update can read the old word before the other writer finishes and then write back stale unrelated bits. Give it a single owner or serialize the accesses using a mechanism valid for every writer.'],
      ['A device has a write-only SET register. Which write sets bit 7 without changing other state bits?', 'Write the single-bit mask 0x80 to SET using the permitted access width. A write-only register does not need a read before writing the mask.'],
      ['After firmware writes 0x80 to a write-only SET register, how can it verify that bit 7 is set?', 'Read the separate STATE register using the permitted width and test bit 7. Follow the platform\'s documented completion barrier or read-back rules.'],      ['An ordinary 8-bit register reads 0x5A. Clear bits 3:1 and set bit 7. What does it hold afterwards?', '0x5A is 0101 1010. Clearing bits 3:1 uses the mask 1111 0001 and gives 0101 0000. Setting bit 7 with OR 1000 0000 gives 1101 0000, which is 0xD0.'],
    ],
    checks: [
      ['clear', 'Which write clears only bit 2 of the virtual W1C FLAGS register?', ['Write 0x04', 'Read FLAGS and OR with 0x04', 'Read FLAGS and AND with the inverse of 0x04'], 0, 'Each one issues a clear. OR can clear other asserted flags, and AND omits the very bit that needs clearing.'],
      ['volatile', 'Two C threads share an ordinary counter declared volatile. What does incrementing it guarantee?', ['An indivisible increment', 'A full CPU memory barrier', 'Neither an indivisible increment nor thread synchronization'], 2, 'Read, add and write can interleave and conflict. Volatile does not provide atomicity or a thread synchronization relation.'],
    ],
    figureAfter: 'Instructions and address decoding',
    conceptFigures: {
      'Read an 8-bit register as a row of bits': 'register-mask',
      'Compare an ordinary register with a write-one-to-clear register': 'write-one-to-clear',
      'Read the register contract first': 'lost-update',
    },
    lab: 'register-write',
    labPrompt: 'Flags 3 and 2 are set, and you want to clear only flag 2. Compare the three writes on the write-one-to-clear register. Then switch to an ordinary register and find the write that works there.',
    labModelNote: 'The register is virtual. Nothing else changes it between the read and the write.',
    takeaways: 'Before using a mask, find out who owns the register, how wide the access must be and what a read or write does. Protect shared memory separately.',
    sources: ['c', 'gcc', 'arm', 'stm32'],
  }),
  lesson({
    id: 'memory-flash-ram-nvm',
    title: 'Flash, SRAM and the linker map',
    summary: 'Follow where code and data live after reset and find which memory budget runs out during a call.',
    preparation: ['cpu-registers-mmio'],
    minutes: 40,
    intuition: 'A library keeps its books on shelves and your notes on a desk. The shelves keep their contents overnight, and the desk is cleared every evening. A small computer has the same split. Flash memory is the shelf, and working memory is the desk.\n\nA station boots and samples reliably until an error handler runs during the largest packet. The program still fits easily in flash. This lesson helps you see which space ran out.',
    concepts: [
      ['Match lifetime to memory', '**Flash** keeps its contents without power, so it is called non-volatile memory (NVM). It holds the program and settings. It has limits. It must be erased in blocks before it can be rewritten, and each block wears out after a certain number of erases. **Static random-access memory (SRAM)** is fast working memory. It holds samples and calculations, and normally loses them when the power goes.\n\nSettings such as calibration need a careful write. If the power fails halfway through, the record is damaged. The usual answer is two slots in separately erasable blocks. Write the new record into the spare slot, check it, and add a completion mark last. Until that mark is present, the old slot stays in charge.\n\nStore a version number and an integrity check, which is a small calculated value that reveals damage. Then test a power cut at every stage. Some chips can keep part of the SRAM powered during sleep. Treat that as a separate feature to check.'],
      ['Locate sections twice when necessary', 'The **linker** is the tool that decides where each piece of the program goes. It groups the pieces into sections. In a common layout for Arm Cortex-M chips, `.text` holds the instructions and `.rodata` holds constants. Both can stay in flash.\n\nVariables that change must live in SRAM, but SRAM holds nothing useful at power-up. Variables with a starting value therefore need two places. The starting values are stored in flash, and the variables themselves live in SRAM. This section is called `.data`. Variables that start at zero are grouped in `.bss`, which needs no copy in flash.\n\nAt reset, a small table called the vector table gives the CPU its first stack location and the address of the reset handler. The reset handler copies `.data` from flash to SRAM and fills `.bss` with zeros. C++ programs also run their global constructors here. Only then does `main` start. The startup code and the linker script, which describes the memory layout, have to agree on all these places.'],
      ['Budget stacks and dynamic storage explicitly', 'The **stack** is memory for function calls in progress. Each call adds its local variables and return information, and returning removes them. An interrupt can add its own layer on top. On Arm chips the stack grows downwards towards the other data. If it grows too far it can overwrite something else, often without any error message. Some systems give each task or handler a separate stack, so budget each one.\n\nThe **heap** is memory handed out on request while the program runs. After many requests the free space can be split into small holes. Then a request can fail although the total free space is large enough. For jobs with strict limits, use buffers of a fixed size and decide what happens when they are full.\n\nTwo reports help. The linker map shows the fixed sizes. A stack high-water mark shows the deepest use seen in a test. It can reveal a problem, but it cannot prove that no deeper case exists. Include nested interrupts, library calls, error handling and any saved floating-point values.'],
    ],
    example: ['Find an oversized stack buffer', 'A node has 32 KiB of SRAM. One KiB is 1,024 bytes (B). The linker map gives .data = 3 KiB and .bss = 20 KiB, including both acquisition buffers. Other reserved space is 4 KiB, leaving 5 KiB for the stack.\n\nA transmit function places 4 KiB on the main stack. Its callers use another 768 B and nested handlers use 768 B on that same stack. Total demand is at least 5,632 B, exceeding the 5,120 B budget by 512 B before any safety margin.\n\nMoving the whole array to .bss simply spends the same total RAM. Make the encoder stream 256 B at a time and give its scratch storage a fixed owner. Recheck the map and instrument the error path on a representative target.'],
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
    figureAfter: 'Locate sections twice when necessary',
    conceptFigures: {
      'Match lifetime to memory': ['block-erase', 'two-slots'],
      'Budget stacks and dynamic storage explicitly': ['stack-budget', 'heap-holes'],
    },
    takeaways: 'Count memory in flash, at startup and while running. Record the deepest stack use and explain how you know it.',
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
    intuition: 'A light switch on the wall is either on or off, but a wire that is connected to nothing is neither. A thermometer with a mark for every degree cannot show half a degree. Those are the two problems in this lesson: giving a pin a definite level, and turning a smooth voltage into a whole number.\n\nAn open maintenance switch seems to change state on its own, and a river-height sensor reports the same number for slightly different inputs. The worked traces below carry the arithmetic. The links in the first and fifth concepts lead to short refreshers.',
    concepts: [
      ['Follow the current for each switch state', `Three circuit facts are enough:

- The voltage across a resistor equals current times resistance.
- Current flows only when there is a complete path to ground.
- A capacitor takes time to charge through a resistor.

For short refreshers, see [Current, resistance and power](#course/electrical-engineering-fundamentals/current-resistance-power) and [Capacitors and inductors store energy](#course/electrical-engineering-fundamentals/capacitors-inductors).

The maintenance switch connects the pin to ground when pressed, so the pin reads 0 when the switch is active. That is called **active-low**. A 10 kΩ resistor connects the pin to 3.3 V. It is called a pull-up. The pin itself is a high-impedance input, which means that it draws almost no current.

| Switch | Current path | Voltage across the resistor | Pin voltage | Logic read |
| --- | --- | --- | --- | --- |
| Released | None, because the switch is open | 0 V, since the current is 0 | 3.3 V | 1 |
| Pressed | 3.3 V, then resistor, then switch, then ground | 3.3 V, since 0.33 mA × 10 kΩ = 3.3 V | About 0 V | 0 |
| Released with no resistor | None, and nothing sets the voltage | Not applicable | Drifts with noise | Can read 0 or 1 |

While pressed, the resistor dissipates 3.3 V × 0.33 mA ≈ 1.1 mW. A larger resistor wastes less power but makes the pin slower to rise again. Wires and pins act as a small capacitor, called stray capacitance, that has to be charged.`],
      ['Establish an electrical default', 'A general-purpose input/output (GPIO) pin can read a level or drive one. The levels are called high (1) and low (0). A pin that nothing drives is **floating**. It picks up stray signals and can read either way. A pull-up resistor gives it a weak connection to the supply, so it reads 1 until something stronger pulls it down. A pull-down resistor does the reverse.\n\nMechanical contacts also **bounce**. For a few milliseconds after a press, the metal touches and separates several times, and the pin sees a burst of changes. To debounce the input, accept a new level only after it has stayed the same for a while.\n\nSuppose the program checks every 1 ms and wants five equal readings in a row. The first stable reading comes up to 1 ms after the contact settles, and the fifth comes 4 ms after the first. Detection therefore takes about 4 to 5 ms. Any delay in running the check adds to that. Count it as part of the input’s response time.'],
      ['Walk one voltage to a code', `An analogue-to-digital converter (ADC) turns a voltage into a whole-number code. Take a 3-bit converter, which has eight codes from 0 to 7. Spread them evenly from 0 V to a 3.5 V reference. That makes seven equal steps of 0.5 V. The converter reports the highest step that does not exceed the input, so it always rounds down.

| Input (V) | Input ÷ 0.5 V | Code | Voltage the code stands for (V) | Error (V) |
| ---: | ---: | ---: | ---: | ---: |
| 0.4 | 0.8 | 0 | 0.0 | −0.4 |
| 1.8 | 3.6 | 3 | 1.5 | −0.3 |
| 3.5 | 7.0 | 7 | 3.5 | 0.0 |

Now scale the same walk to the lab’s 12-bit converter with a 3.3 V reference. There are 4095 steps of about 0.806 mV. An input of 1.0 V is 1.0 ÷ 3.3 × 4095 = 1240.9 steps, so the code is 1240. That code stands for 1240 × 3.3 ÷ 4095 = 0.99927 V, an error of about −0.73 mV. Each step is the same procedure with a finer ruler.`],
      ['Sample time and code separately', 'The converter does two things. It takes a **sample**, a snapshot of the voltage at one moment, and it rounds the snapshot down to a code. The rounding is called quantisation.\n\nThe tables above followed a simple rule. Let $N$ be the resolution in bits, $V_{ref}$ the reference voltage and $V_{in}$ the input, both in volts.\n\n- The step size is $V_{ref}/(2^N-1)$.\n- The code is $D=\\lfloor(V_{in}/V_{ref})(2^N-1)\\rfloor$ for $0\\le V_{in}\\le V_{ref}$. The brackets mean “round down”.\n- The voltage the code stands for is $\\hat V=D V_{ref}/(2^N-1)$.\n\nReal converters can use a slightly different rule and have offset and gain errors, so check the data sheet.\n\nTaking the snapshot needs time too. Inside the converter, a tiny capacitor is connected to the input for a short **sampling window** and has to charge up to the input voltage. A sensor with a high output resistance charges it slowly. If the window is too short, the capacitor has not caught up and the code is wrong. The sampling window is different from the sampling interval, which is the time between one conversion and the next.'],
      ['Watch two tones give the same samples', `A converter never sees what happens between two samples, and that can fool it. A tone is a signal at a single frequency. Sample at 50 Hz, which is one sample every 20 ms.

In 20 ms a 40 Hz cosine completes 0.8 of a cycle, which is 288°. A 10 Hz cosine completes 0.2 of a cycle, which is 72°. Since 288° = 360° − 72°, the two tones have the same value at every sample. For more on the idea, see [Sampling and aliasing](#course/digital-signal-processing/sampling-and-aliasing).

| Sample | Time (ms) | 40 Hz cosine | 10 Hz cosine |
| ---: | ---: | ---: | ---: |
| 0 | 0 | 1.000 | 1.000 |
| 1 | 20 | 0.309 | 0.309 |
| 2 | 40 | −0.809 | −0.809 |
| 3 | 60 | −0.809 | −0.809 |
| 4 | 80 | 0.309 | 0.309 |
| 5 | 100 | 1.000 | 1.000 |

The samples cannot tell the tones apart, so the 40 Hz tone appears at |40 − 50| = 10 Hz. Only after seeing this does the frequency rule make sense: sample fast enough, and filter before sampling, so that no unwanted tone can fold into the band you need.`],
      ['Preserve band and reconstruct output', 'To capture a signal fully, the sampling frequency $f_s$ must be more than twice the highest frequency in it, $f_{max}$. Both are in hertz. A tone above half the sampling frequency does not vanish. It turns up at a lower, false frequency. This is called **aliasing**, and once it has happened the samples cannot be repaired.\n\nSo remove unwanted high frequencies before the converter, with an analogue low-pass filter called an anti-alias filter. Real filters fade out gradually, so leave room by sampling faster than the bare minimum.\n\nGoing the other way, a **digital-to-analogue converter (DAC)** turns codes into a voltage or current. Its output usually holds each level until the next code, which makes a staircase. A filter can smooth it. Check how long it takes to settle, what load it can drive and when updates take effect. Neither converter tells you metres or degrees. That still needs calibration, which means comparing codes with known values.'],
    ],
    example: ['Calibrate a temperature channel from two references', 'A 12-bit ideal acquisition path records 620 at 0 °C and 3100 at 50 °C. Define a linear calibration over that range. Code 1860 gives (1860 − 620) × 50/(3100 − 620) = 25 °C.\n\nThat calibration gives a spacing of about 0.020 °C per code. Reference drift, sensor self-heating and non-linearity can all make the error larger. Mark an out-of-range reading separately; clamping to 0 or 50 °C would hide a wiring or gain problem.'],
    practice: [
      ['Estimate the error at 1.65 V using the 12-bit lab model and 3.3 V reference.', 'The unrounded code is 2047.5. Flooring gives 2047, so the reconstructed voltage is below the input by half a step, about 0.403 mV.'],
      ['A signal has desired content up to 35 Hz, plus interference at 80 Hz. What appears if it is sampled unfiltered at 100 Hz?', 'The 80 Hz interference aliases to 20 Hz, within the desired band. Keep the input band with a suitable analogue filter or redesign sample rate and filter together.'],
    ],
    checks: [
      ['pull', 'An active-low maintenance switch closes to ground. Which default should a resistor provide?', ['Pull-up', 'Pull-down', 'No connection'], 0, 'A pull-up supplies a high open state. Pull-down reads low in both cases; a floating pin has no defined open state.'],
      ['alias', 'Where must an anti-alias filter remove an unwanted tone?', ['After quantisation in all cases', 'Before sampling', 'At the DAC only'], 1, 'An aliased component has already folded into the signal band after sampling. DAC filtering acts on a different part of the chain.'],
    ],
    figureAfter: 'Follow the current for each switch state',
    conceptFigures: {
      'Establish an electrical default': 'switch-bounce',
      'Walk one voltage to a code': 'adc-steps',
      'Sample time and code separately': 'sampling-window',
      'Watch two tones give the same samples': 'alias-tones',
      'Preserve band and reconstruct output': ['tone-folding', 'dac-steps'],
    },
    lab: 'pin-and-adc',
    labPrompt: 'Press the switch and follow the current. Release it, then remove the pull-up and see what the pin reads. Next, raise the converter from 3 to 12 bits at 1.65 V and compare the errors.',
    labModelNote: 'One ideal pin and one ideal converter with a 3.3 V reference. Noise, bounce and settling are left out.',
    takeaways: 'Give every input a definite default. Allow the converter time to take its sample. Rounding error, accuracy and calibration are three separate things.',
    sources: ['cps', 'ut', 'stm32', 'stmAdc'],
  }),
  lesson({
    id: 'timers-counters-pwm',
    title: 'Hardware timers, counters and PWM',
    summary: 'Count hardware clock ticks to set an output’s period and the part of the period it stays on.',
    preparation: ['gpio-adc-dac'],
    minutes: 35,
    intuition: 'To boil an egg you set a kitchen timer and walk away. You do not stand there counting seconds. A hardware timer gives a chip the same freedom.\n\nA test-bench pump should run at a steady partial power while the CPU also logs data. If the program makes the waveform by counting in a loop, every other task disturbs the pump. A timer keeps the rhythm by itself.',
    concepts: [
      ['Count clock ticks in hardware', 'A **timer** is a counter driven by a clock signal inside the chip. Each clock tick adds one. A **prescaler** slows the count by letting only every second, tenth or thousandth tick through. After the counter reaches its reload value, it starts again at zero.\n\nTwo extra features make it useful. In **compare** mode, the hardware acts when the count reaches a chosen value, for example by changing a pin. In **capture** mode, an edge on a pin makes the hardware write down the current count, like the lap button on a stopwatch.\n\nTo measure elapsed time, subtract the first captured count from the second. This still works if the counter has passed zero once, as long as you add its range back. An 8-bit counter has 256 values. If it goes from 250 to 4 it has moved 10 ticks, because 4 − 250 + 256 = 10. If it could have gone round a full turn or more, you also need to count the turns.\n\nCheck which clock actually feeds the timer. It is often a divided version of the CPU clock.'],
      ['Derive the denominator from the count sequence', 'Fast on-off switching can act like a partial setting. A pump that is powered a quarter of the time gets about a quarter of the voltage on average. This is **pulse-width modulation (PWM)**. The share of each period spent on is called the **duty cycle**, or duty.\n\nThree registers set it on the STM32 timer used here, which is described in manual RM0008. PSC is the prescaler, ARR is the auto-reload value and CCR is the compare value. Counting the steps gives the formulas. The counter visits 0, 1, 2 and so on up to ARR, so a period has ARR + 1 counts. With ARR = 4 that is five counts. The output is high while the count is below CCR. With CCR = 2 it is high for counts 0 and 1, which is 2 out of 5, or 40%.\n\nIn general, $f_{PWM}=f_{timer}/[(PSC+1)(ARR+1)]$, with both frequencies in hertz. The prescaler also divides by one more than its value. The duty is $CCR/(ARR+1)$, up to 100%.\n\nTwo details matter when you use this. The formulas are for edge-aligned up-counting in PWM mode 1 with an active-high output, and ARR must be at least 1 because this timer stops at ARR = 0. In the lab you set the number of counts in one period directly, which is ARR + 1 on this timer. Its duty is therefore the compare value divided by that number.'],
      ['Make the next update predictable', 'If you change the compare value in the middle of a period, one pulse can come out too long or too short. Many timers avoid this with **preloading**. You write the new value into a waiting register, and the hardware puts it to use when the next period starts. If the period and the duty change together, make both take effect at the same moment.\n\nThe output is still a fast square wave. To get a steady voltage, add a low-pass filter that suits the load, and check how much ripple remains and how quickly it responds. A general-purpose input/output (GPIO) pin can supply only a small current. A motor or valve needs a driver circuit with protection between the pin and the load.'],
    ],
    example: ['Configure 20 kHz at a 72 MHz timer input', 'The timer needs 72,000,000/20,000 = 3,600 input ticks per PWM period. Choose PSC = 0, ARR = 3599 for 3600 counter steps if the timer register width supports it. CCR = 900 gives 25% duty (12.5 µs high out of 50 µs).\n\nA rounded choice PSC = 3, ARR = 899 also gives 20 kHz, but each duty increment is now 1/900 instead of 1/3600. An off-by-one ARR = 3600 at PSC = 0 changes the frequency to about 19,994 Hz.'],
    practice: [
      ['A 16-bit counter is captured at 65530, then 14. Find the elapsed time at a 1 MHz counter clock if there was at most one wrap.', 'Modulo 65,536, the difference is 20 ticks or 20 µs. The conclusion also needs the interval shorter than one full wrap.'],
      ['A coherent period and compare update is requested halfway through the current PWM cycle. When should both take effect?', 'Stage both simultaneously through the device’s preload mechanism and choose the same documented update event. A scope trace should show the old cycle complete before the new pair takes effect.'],
    ],
    checks: [
      ['period', 'The STM32 up-counter has PSC = 0 and ARR = 99. How many input cycles make one PWM period?', ['99', '100', '101'], 1, 'Counts 0 through 99 inclusive give 100 cycles. Treating ARR as a duration loses the zero count; adding an extra cycle after 99 counts it twice.'],
      ['boundary', 'How do you avoid a mid-cycle duty glitch when the timer supports preloads?', ['Disable every CPU interrupt', 'Write faster', 'Stage the compare for a defined timer update event'], 2, 'Preloading controls when the timer sees the new threshold. CPU speed and interrupt masking cannot themselves align a direct write with the waveform boundary.'],
    ],
    figureAfter: 'Count clock ticks in hardware',
    conceptFigures: {
      'Count clock ticks in hardware': 'counter-wrap',
      'Derive the denominator from the count sequence': 'count-states',
      'Make the next update predictable': 'preload-update',
    },
    lab: 'timer-pwm',
    labPrompt: 'The period is 40 counts and the output is high for 10 of them. Set the compare value to half the period. Then try 0 and 40, and explain each output by comparing it with the count.',
    labModelNote: 'On the STM32 timer in this lesson, a period of 40 counts means ARR = 39.',
    takeaways: 'Start from the clock that feeds the timer, count every state including zero, and make changes take effect at the start of a period.',
    sources: ['stm32', 'stmTimer', 'ut'],
  }),
];
