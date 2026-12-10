import { checks } from './assessments.js';
import { cs61c, mit6004, ph, riscv } from './lesson.js';
import { practice, reading } from './lesson.js';

export const logic = [
  reading({
    id: 'what-a-processor-does',
    title: 'What happens when a program runs?',
    summary: 'Follow one line of code down to instructions, registers and circuits, and name the layers this course covers.',
    sources: [cs61c('lecture 1, Intro, Great Ideas'), mit6004('chapter 1, Basics of Information'), ph('chapter 1, Computer Abstractions and Technology')],
    concepts: [
      ['Follow one line of code downward', 'A program contains the line `total = price * count;`. A compiler turns it into a few **instructions**. They load `price` from memory, load `count`, multiply the two, and store the product into `total`. Each instruction is a small binary number that a processor can read. The processor carries it out with circuits that move bits between storage cells and arithmetic units.'],
      ['Name the layers', 'Hardware engineers describe a computer in layers. **Source code** sits at the top. Below it is the **instruction set architecture** (ISA), the list of instructions and storage that software can use. Below the ISA is the **microarchitecture**, which is how one particular chip carries those instructions out. Below that are logic gates, and below the gates are transistors. A layer hides the details of the layer under it. Most of this course is about the middle layers, where speed and energy are decided.'],
      ['A processor repeats one cycle', 'A processor repeats five jobs for every instruction. It fetches the instruction from memory, decodes it to see what it asks for, executes it with arithmetic, accesses memory if needed, and writes the result back. The address of the next instruction is held in a register called the **program counter**. A clock signal sets the pace. Every technique in the course, from pipelines to caches to multiple cores, is a way to run this loop faster, cheaper or with less energy.'],
      ['Why the contract matters', 'The same program can run on a phone chip and a laptop chip only if both honour the same ISA. Two chips with the same ISA can still differ greatly in speed, because their microarchitecture differs. This unit builds the lowest layers (bits, gates and a clock). The next unit builds the ISA on top of them.'],
    ],
  }),
  practice({
    id: 'bits-and-integers',
    title: 'Bits, integers and overflow',
    summary: 'Write numbers in binary and hexadecimal, form two\'s complement values, and decide when a fixed-width result is wrong.',
    prerequisites: ['what-a-processor-does'],
    knowledgeCheck: checks.bits,
    sources: [cs61c('lecture 2, Number Representation'), mit6004('chapter 1, Basics of Information'), ph('chapters 2 and 3, Instructions and Arithmetic')],
    intuition: 'A counter in a sensor stores its value in eight bits. It reads 255, then 0. The hardware did exactly what it was built to do. The question is what eight bits can represent.',
    concepts: [
      ['Place value works in base 2', 'A **bit** is a binary digit, 0 or 1. A group of $n$ bits reads as a number by place value:\n\n$$v = \\sum_{i=0}^{n-1} b_i \\, 2^i$$\n\nHere $v$ is the unsigned value, $b_i$ is the bit at position $i$ (0 or 1), $n$ is the number of bits, and $i$ counts from 0 at the least significant (rightmost) bit. $n$ bits give $2^n$ patterns, so an unsigned value runs from 0 to $2^n - 1$. **Hexadecimal** (base 16) writes four bits as one digit, so `0xB4` is `1011 0100`, which is 180. A **byte** is 8 bits. A **word** in the RISC-V base instruction set architecture (ISA) is 32 bits. RISC-V is the open instruction set this course uses for its examples. One kibibyte (KiB) is $2^{10} = 1024$ bytes.'],
      ['Two\'s complement shares the adder', '**Two\'s complement** gives the top bit a negative weight:\n\n$$v = -b_{n-1}\\,2^{n-1} + \\sum_{i=0}^{n-2} b_i \\, 2^i$$\n\nA signed $n$-bit value runs from $-2^{n-1}$ to $2^{n-1} - 1$. To negate a value, invert every bit and add 1. With 8 bits, 5 is `0000 0101`, its inverse is `1111 1010`, and adding 1 gives `1111 1011`, which is $-128 + 123 = -5$. The same adder circuit then works for signed and unsigned numbers, which is why nearly every processor uses this form. **Sign extension** widens a signed value by copying its top bit. The 8-bit `0xFF` (−1) becomes the 32-bit `0xFFFFFFFF` (also −1).'],
      ['Overflow is a wrong answer from a fixed width', '**Overflow** happens when the true result does not fit in the available bits, so the stored bits represent a different number. For signed addition it occurs when both operands have the same sign and the result has the other sign. For unsigned addition it appears as a carry out of the top bit. Hardware reports these conditions but does not stop. Software has to check, or choose a wider type.'],
    ],
    example: ['Add 100 and 100 in 8 bits', 'In 8 bits, 100 is `0110 0100`. Adding it to itself gives `1100 1000`. As an unsigned number that is 200, which is correct and fits below 256, so no carry leaves the top bit. As a signed number the top bit is 1, so the value is $-128 + 72 = -56$. Both operands were positive and the result is negative, so signed overflow occurred. The same bits are right for one reading and wrong for the other. Software must say which one it means.'],
    questions: [
      ['Write −20 as an 8-bit two\'s complement value in binary and hexadecimal.', 'Start with 20, which is `0001 0100`. Invert the bits to get `1110 1011`. Add 1 to get `1110 1100`, which is `0xEC`. To check, note that the top bit contributes −128, and the remaining bits `110 1100` are 108, so the total is $-128 + 108 = -20$.'],
      ['A 32-bit unsigned counter increases once per millisecond. How long until it wraps to 0?', 'It holds $2^{32} = 4{,}294{,}967{,}296$ values, so it wraps after $4.295 \\times 10^{9}$ ms $= 4.295 \\times 10^{6}$ s. Dividing by 86,400 s per day gives about 49.7 days. A signed 32-bit counter would pass its maximum after about 24.9 days.'],
    ],
    takeaways: 'Read a bit pattern only together with its width and signedness. Negate by inverting and adding one. Check the carry flag for unsigned overflow and the sign rule for signed overflow.',
  }),
  practice({
    id: 'gates-and-adders',
    title: 'Gates, adders and the ALU',
    summary: 'Build an adder from gates, estimate its delay and explain how an arithmetic logic unit (ALU) selects an operation and reports conditions such as a zero result.',
    prerequisites: ['bits-and-integers'],
    illustration: true,
    figureId: 'arch-ripple-adder',
    figureAfter: 'A full adder adds three bits',
    relevance: 'If Boolean gates and truth tables are new to you, first read [Logic levels, gates and state](#course/electrical-engineering-fundamentals/digital-logic) in Electrical Engineering Fundamentals. This lesson repeats the few facts it needs.',
    sources: [cs61c('lectures 17 and 19, Combinational Logic and Blocks and ALU'), mit6004('chapter 4, Combinational Logic'), ph('chapter 3, Arithmetic for Computers, and appendix A, The Basics of Logic Design')],
    intuition: 'A calculator adds numbers by electrical signals alone. Adding is a pattern of small rules applied to each column. A circuit can apply the same rules in every column at once.',
    concepts: [
      ['Gates compute Boolean functions', 'A **logic gate** is a circuit whose output is 0 or 1 according to a rule applied to its inputs. AND outputs 1 only when both inputs are 1. OR outputs 1 when either input is 1. NOT flips its input. A **truth table** lists the output for every input combination. **Combinational logic** has no memory. Its output depends only on its present inputs. A NAND gate (NOT of AND) is enough to build every other gate. For example, NOT $a$ is NAND($a$, $a$). Each gate takes a small, nonzero time to settle, called its **gate delay**.'],
      ['A full adder adds three bits', 'A **full adder** adds two input bits and a carry-in bit. Its sum output is $a \\oplus b \\oplus c_\\text{in}$, where $\\oplus$ is exclusive OR (1 when an odd number of inputs are 1). Its carry-out is 1 when at least two inputs are 1. Chaining $n$ full adders, with each carry-out feeding the next carry-in, gives an $n$-bit **ripple-carry adder**. The top bit has to wait for the carry to travel through every stage:\n\n$$t_\\text{add} \\approx n\\,t_c + t_s$$\n\nHere $t_\\text{add}$ is the total delay in gate delays, $n$ is the number of bits, $t_c$ is the carry delay per stage and $t_s$ is the final sum gate delay. Faster adders such as carry-lookahead compute carries in parallel at the cost of more gates.'],
      ['An ALU adds an operation select and flags', 'An **arithmetic logic unit** (ALU) takes two operands and a control code and produces a result. It adds, subtracts, and performs bitwise AND, OR and exclusive OR. Subtraction reuses the adder. It inverts the second operand and sets the carry-in to 1, because $a - b = a + \\overline{b} + 1$. This illustrative ALU also raises four local **flags**, one-bit summaries of the result. They are *zero* (every result bit is 0), *negative* (top bit is 1), *carry* (carry out of the top bit) and *overflow* (signed overflow). The comparison circuit can subtract and check the local zero flag. In RISC-V, a branch compares registers directly in the instruction and exposes no architectural condition flag to software. A multiplexer, which picks one of several inputs by a select signal, chooses which result leaves the ALU.'],
    ],
    example: ['Compare 100 with 100', 'An 8-bit ALU computes 100 − 100. The operand 100 is `0110 0100`. Its inverse is `1001 1011`, which is 155. Adding the first operand, the inverse and a carry-in of 1 gives $100 + 155 + 1 = 256$. The 8 low bits are `0000 0000`, so the result is 0 and the zero flag is 1. The carry out of the top bit is 1. The illustrative comparison circuit reads "zero flag set" as "operands are equal".'],
    questions: [
      ['A 16-bit ripple-carry adder uses $t_c = 2$ gate delays per stage and $t_s = 1$ gate delay. If one gate delay is 20 ps, how long does the addition take?', 'Use $t_\\text{add} \\approx n t_c + t_s = 16 \\times 2 + 1 = 33$ gate delays. At 20 ps each, the delay is $33 \\times 20 \\text{ ps} = 660$ ps. Doubling the width to 32 bits would nearly double the delay to $65 \\times 20 = 1300$ ps, which is why wide adders use carry-lookahead.'],
      ['An 8-bit ALU adds `0x7F` and `0x01`. Give the result and the carry, negative and overflow flags.', 'The sum is `0x80`, which is `1000 0000`. The carry out of the top bit is 0 because the unsigned sum 128 fits in 8 bits. The top bit is 1, so negative is 1. Two positive operands (127 and 1) gave a negative result (−128), so overflow is 1.'],
    ],
    takeaways: 'NAND alone can build any gate. A ripple-carry adder is slower as it gets wider. Subtraction is addition with an inverted operand and a carry-in of 1. Flags summarise the result for later decisions.',
  }),
  practice({
    id: 'clocks-and-registers',
    title: 'Clocks, registers and the critical path',
    summary: 'Explain how registers and a clock turn combinational logic into a processor and find the clock period from the longest path.',
    prerequisites: ['gates-and-adders'],
    sources: [cs61c('lecture 18, State'), mit6004('chapter 5, Sequential Logic and chapter 7, Performance Measures'), ph('appendix A, The Basics of Logic Design')],
    intuition: 'A calculator keeps showing a number while you read it and changes only when you press a key. A processor needs the same behaviour, with a steady beat in place of key presses.',
    concepts: [
      ['A register holds bits between clock ticks', 'A **flip-flop** stores one bit. It copies its input to its output at one edge of a clock signal and holds that value until the next edge. A **register** is a group of $n$ flip-flops that stores an $n$-bit value. The clock is a repeating signal. Its **period** $t_\\text{clk}$ is the time for one cycle, and its **frequency** is $f = 1/t_\\text{clk}$ in hertz. A 3 GHz clock has a period of 333 ps. Registers separate combinational logic into steps. Each step must finish before the next clock edge.'],
      ['The slowest path sets the clock', 'Signals leave one register, pass through logic and reach the next register. The clock edge must arrive after the signal has settled:\n\n$$t_\\text{clk} \\ge t_{cq} + t_\\text{logic,max} + t_\\text{setup}$$\n\nHere $t_{cq}$ is the clock-to-output delay of the source register, $t_\\text{logic,max}$ is the longest combinational delay between any two registers (the **critical path**) and $t_\\text{setup}$ is how long the destination input must be stable before the edge. All values are in seconds. Speeding up any path that is not the critical path does not raise the clock rate. A separate **hold** requirement keeps inputs stable just after the edge. Slowing the clock cannot fix a hold error.'],
      ['A register file is addressable registers', 'A **register file** is an array of registers with read and write ports. The RISC-V design in this course has 32 registers of 32 bits, two read ports and one write port. Reading is combinational. Put a register number in, and its value comes out. Writing happens at a clock edge when a write-enable signal is 1. The **program counter** (PC) is one more register that holds the address of the current instruction. Together the registers and memory form the **state** of a processor.'],
    ],
    example: ['Find the fastest clock', 'A block has a path through an adder of 160 ps and a path through a comparator and multiplexer of 380 ps. Take $t_{cq} = 40$ ps and $t_\\text{setup} = 20$ ps. The adder path needs $40 + 160 + 20 = 220$ ps and the longer path needs $40 + 380 + 20 = 440$ ps. The period must be at least 440 ps, so the maximum frequency is $1/440\\text{ ps} \\approx 2.27$ GHz. Halving the adder to 80 ps changes nothing, because the 380 ps path still limits the clock.'],
    questions: [
      ['A design has logic paths of 500 ps, 700 ps and 350 ps between registers. The registers have $t_{cq} = 50$ ps and $t_\\text{setup} = 30$ ps. What is the highest clock frequency?', 'The critical path is 700 ps, so $t_\\text{clk} \\ge 50 + 700 + 30 = 780$ ps. The maximum frequency is $1/780\\text{ ps} \\approx 1.28$ GHz.'],
      ['A test chip fails at 2 GHz but passes at 1.5 GHz. Assume the clock rates differ only in whether the longest register-to-register path meets its setup deadline. A colleague proposes shortening a path that is not the longest. Will that fix the 2 GHz failure?', 'No. The failing path is the longest one, which needs more than 500 ps. Speeding up a shorter path leaves the longest path unchanged, so the clock limit stays the same. The fix must shorten the critical path or add a register inside it, as pipelining does.'],
    ],
    takeaways: 'Registers hold state between clock edges. The clock period must cover clock-to-output delay, the longest logic path and setup time. Only the critical path matters for the clock.',
  }),
];
