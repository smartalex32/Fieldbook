import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { Box, Datapath, Wire, datapathViewBox } from './Diagrams.jsx';
import { programFor, run } from './labs/rv32.js';

const load = run(programFor('memory')).trace.find(entry => entry.signals.memRead);

function SingleCycle() {
  return <StaticFigure title="The single-cycle load path" viewBox={datapathViewBox}
    caption="The program counter addresses instruction memory. Decode selects the base register and immediate for the ALU. The ALU sends a byte address to data memory. The returned word enters the write-back selector, whose output carries it to the destination register. Separately, the next-PC selector feeds PC + 4 to the PC. A load uses all five timed blocks, so its 800 ps path sets the clock in this model. Dashed lines carry control signals.">
    <Datapath instruction={load} />
  </StaticFigure>;
}

const pipelineStages = [['IF', 'Fetch'], ['ID', 'Decode'], ['EX', 'Execute'], ['MEM', 'Access'], ['WB', 'Write']];
const pipelineCuts = [['IF/ID', 'PC + word'], ['ID/EX', 'Operands + control'], ['EX/MEM', 'Result + store data'], ['MEM/WB', 'Value + destination']];

function PipelineCuts() {
  return <StaticFigure title="Four register banks separate five stages" viewBox="0 0 560 200"
    caption="IF/ID holds the PC and instruction. ID/EX carries operands, immediate, destination and control. EX/MEM carries the ALU result, store data and remaining control. MEM/WB holds the values and destination needed for the final register write.">
    {pipelineStages.map(([name, job], i) => <Box key={name} x={14 + i * 111} y={73} width={86} height={54} lines={[name, job]} />)}
    {pipelineCuts.map(([name, payload], i) => {
      const x = 112 + i * 111;
      const baseline = i % 2 ? 181 : 25;
      return <g key={name}>
        <rect x={x - 5} y="52" width="10" height="94" rx="2" fill="var(--surface-muted)" stroke="var(--accent)" strokeWidth="2" />
        <Wire points={[[x - 12, 99], [x + 12, 99]]} />
        <text x={x} y={baseline} textAnchor="middle" fill="var(--text)" fontSize="14">{name}</text>
        <text x={x} y={baseline + (i % 2 ? -17 : 17)} textAnchor="middle" fill="var(--muted)" fontSize="13">{payload}</text>
      </g>;
    })}
  </StaticFigure>;
}

function AddressSplit() {
  return <StaticFigure title="A cache address selects a set and a byte" viewBox="0 0 560 190"
    caption="This separate example uses a 32-bit address, 64 sets and 64-byte blocks. Offset width is log₂(block bytes), and index width is log₂(sets). Read both valid tags in the chosen set and compare them with the address tag. The dirty bit records whether a write-back is needed on eviction.">
    <Box x={16} y={18} width={252} height={53} lines={['Tag', '[31:12]']} tone="control" />
    <Box x={268} y={18} width={132} height={53} lines={['Set index', '[11:6]']} tone="return" />
    <Box x={400} y={18} width={144} height={53} lines={['Byte offset', '[5:0]']} tone="signal" />
    <Wire points={[[334, 71], [334, 89], [150, 89], [150, 109]]} tone="return" />
    <Wire points={[[334, 89], [410, 89], [410, 109]]} tone="return" />
    <Box x={43} y={109} width={214} height={58} lines={['Way 0', 'Valid · Dirty · Tag · Data']} tone="control" />
    <Box x={303} y={109} width={214} height={58} lines={['Way 1', 'Valid · Dirty · Tag · Data']} tone="control" />
  </StaticFigure>;
}

const memoryLevels = [
  ['L1 cache', '32 KiB', '1 ns'], ['L2 cache', '512 KiB', '4 ns'], ['L3 cache', '16 MiB', '15 ns'],
  ['DRAM', '16 GiB', '100 ns'], ['SSD', '1 TiB', '100 µs'],
];

function MemoryLevels() {
  return <StaticFigure title="Capacity grows and access takes longer" viewBox="0 0 560 215"
    caption="These illustrative capacities and access latencies range from 32 KiB and roughly 1 ns in L1 to 1 TiB and roughly 100 µs in solid-state storage. The five steps show the order of the levels. The labelled values give the size and time.">
    <g fill="var(--muted)" fontSize="14" fontWeight="650">
      <text x="28" y="21">Capacity</text><text x="280" y="21" textAnchor="middle">Memory level</text><text x="532" y="21" textAnchor="end">Access latency</text>
    </g>
    {memoryLevels.map(([level, capacity, latency], i) => <g key={level}>
      <Box x={215 - i * 19} y={34 + i * 34} width={130 + i * 38} height={28} lines={[level]} tone={i < 3 ? 'return' : 'control'} />
      <text x="28" y={53 + i * 34} fill="var(--text)" fontSize="15">{capacity}</text>
      <text x="532" y={53 + i * 34} fill="var(--text)" fontSize="15" textAnchor="end">{latency}</text>
    </g>)}
  </StaticFigure>;
}

function AddressWalk() {
  return <StaticFigure title="Sv32 translation for a 4 KiB page" viewBox="0 0 560 210"
    caption="For a 4 KiB page, Sv32 splits the virtual page number into the 10-bit root index VPN[1] and the 10-bit leaf index VPN[0]. A TLB hit yields the physical page number directly. On a miss, an invalid root or invalid or disallowed leaf raises a page fault. A valid mapping rejoins the original 12-bit offset. A 4 MiB mapping can end at a root entry, as described in the lesson.">
    <Box x={15} y={74} width={118} height={70} lines={['Virtual page', 'and offset']} />
    <Box x={192} y={19} width={103} lines={['TLB lookup']} tone="return" />
    <Box x={173} y={99} lines={['Root entry', 'VPN[1]']} tone="fault" />
    <Box x={284} y={99} lines={['Leaf entry', 'VPN[0]']} tone="fault" />
    <Box x={408} y={74} width={137} height={70} lines={['Physical page', '+ same offset']} tone="return" />
    <Box x={280} y={163} width={102} height={34} lines={['Page fault']} tone="fault" />
    <Wire points={[[133, 90], [151, 90], [151, 39], [192, 39]]} tone="return" />
    <Wire points={[[295, 39], [477, 39], [477, 74]]} tone="return" />
    <Wire points={[[243, 59], [243, 79], [214, 79], [214, 99]]} tone="fault" dashed />
    <Wire points={[[255, 119], [284, 119]]} tone="fault" dashed />
    <Wire points={[[366, 119], [408, 119]]} tone="fault" dashed />
    <Wire points={[[214, 139], [214, 180], [280, 180]]} tone="fault" dashed />
    <Wire points={[[325, 139], [325, 163]]} tone="fault" dashed />
    <g fill="var(--text)" fontSize="13"><text x="376" y="31">Hit</text><text x="250" y="76">Miss</text></g>
  </StaticFigure>;
}

function Adder() {
  return <StaticFigure title="A carry ripples towards the most significant bit" viewBox="0 0 560 190"
    caption="Each full adder reads two operand bits and the incoming carry. It writes one sum bit and sends its carry to the next column. The columns run from bit 0 at the right to bit 3 at the left.">
    {[3, 2, 1, 0].map((bit, i) => {
      const x = 44 + i * 126;
      return <g key={bit}>
        <Box x={x} y={68} width={94} height={52} lines={['Full adder', 'Bit ' + bit]} />
        <Wire points={[[x + 47, 43], [x + 47, 68]]} />
        <Wire points={[[x + 47, 120], [x + 47, 147]]} />
        <Wire points={[[x, 94], [x - 30, 94]]} tone="critical" />
        <text x={x + 47} y="32" textAnchor="middle" fill="var(--text)" fontSize="15">{`a${bit}, b${bit}`}</text>
        <text x={x + 47} y="168" textAnchor="middle" fill="var(--text)" fontSize="15">{`Sum ${bit}`}</text>
      </g>;
    })}
    <Wire points={[[549, 94], [516, 94]]} tone="critical" />
  </StaticFigure>;
}

const formats = [
  ['R', ['funct7', 'rs2', 'rs1', 'funct3', 'rd', 'opcode']],
  ['I', ['imm[11:5]', 'imm[4:0]', 'rs1', 'funct3', 'rd', 'opcode']],
  ['S', ['imm[11:5]', 'rs2', 'rs1', 'funct3', 'imm[4:0]', 'opcode']],
];

function Fields() {
  const edges = [49, 135, 221, 307, 393, 479, 545];
  return <StaticFigure title="The sources stay in fixed positions" viewBox="0 0 560 182"
    caption="R uses two register inputs, I can use an immediate instead of rs2, and S places the low immediate bits where rd would have been. Column widths are schematic. The numbers above the columns give the exact bit index ranges.">
    {['31:25', '24:20', '19:15', '14:12', '11:7', '6:0'].map((range, i) =>
      <text key={range} x={(edges[i] + edges[i + 1]) / 2} y="25" fontSize="14" fill="var(--muted)" textAnchor="middle">{range}</text>)}
    {formats.map(([kind, fields], row) => <g key={kind}>
      <text x="17" y={62 + row * 43} fontSize="17" fill="var(--text)">{kind}</text>
      {fields.map((field, i) => <Box key={field} x={edges[i]} y={37 + row * 43} width={edges[i + 1] - edges[i]} height={36}
        lines={[field]} tone={field === 'rs1' || field === 'rs2' ? 'return' : 'idle'} />)}
    </g>)}
  </StaticFigure>;
}

function Stack() {
  return <StaticFigure title="The callee protects the caller’s return address" viewBox="0 0 560 190"
    caption="The sample RV32I function reserves 16 bytes by moving sp towards lower addresses. It saves ra at 12(sp) and s0 at 8(sp). It reloads both and restores sp before returning.">
    <Box x={204} y={17} width={152} height={34} lines={['Caller’s stack']} />
    <Box x={204} y={51} width={152} height={34} lines={['12(sp) · saved ra']} tone="control" />
    <Box x={204} y={85} width={152} height={34} lines={['8(sp) · saved s0']} tone="return" />
    <Box x={204} y={119} width={152} height={51} lines={['0 to 7(sp)', 'Unused here']} />
    <Wire points={[[93, 169], [204, 169]]} />
    <Wire points={[[412, 53], [412, 161]]} tone="control" />
    <g fontSize="14" fill="var(--text)"><text x="92" y="158">New sp</text><text x="423" y="108">Lower addresses</text></g>
  </StaticFigure>;
}

function Mesi() {
  return <StaticFigure title="A shared line needs an upgrade before a write" viewBox="0 0 560 178"
    caption="On a cold read with no sharer, core 0 gets Exclusive. Core 1 reads, so both get Shared. Core 1 upgrades before writing. Core 0 becomes Invalid, and core 1 holds the only Modified copy.">
    {[
      ['Cold read', 'Core 0 · E', 'Core 1 · I', 'return'],
      ['Peer reads', 'Core 0 · S', 'Core 1 · S', 'control'],
      ['Peer writes', 'Core 0 · I', 'Core 1 · M', 'fault'],
    ].map(([label, core0, core1, tone], i) => <g key={label}>
      <Box x={23 + i * 181} y={30} width={150} height={103} lines={[label, core0, core1]} tone={tone} />
      {i < 2 && <Wire points={[[173 + i * 181, 81], [204 + i * 181, 81]]} />}
    </g>)}
  </StaticFigure>;
}

function Lanes() {
  return <StaticFigure title="Each lane adds the operands in its own column" viewBox="0 0 560 183"
    caption="A four-lane add consumes vectors A = [1, 2, 3, 4] and B = [10, 20, 30, 40]. A mask disables lane 3. In this merge-masked example the last destination stays at its old value, 7.">
    {[0, 1, 2, 3].map(i => <g key={i}>
      <Box x={55 + 121 * i} y={10} width={104} lines={[`A: ${i + 1}`, `B: ${(i + 1) * 10}`]} />
      <Wire points={[[107 + 121 * i, 50], [107 + 121 * i, 81]]} tone={i === 3 ? 'idle' : 'signal'} dashed={i === 3} />
      <Box x={55 + 121 * i} y={81} width={104} lines={[i === 3 ? 'Masked' : 'Add']} tone={i === 3 ? 'idle' : 'return'} />
      <Box x={55 + 121 * i} y={130} width={104} lines={[`Result: ${i === 3 ? 7 : (i + 1) * 11}`]} />
    </g>)}
  </StaticFigure>;
}

function Unified() {
  return <StaticFigure title="Sharing a pool can remove a copy" viewBox="0 0 560 181"
    caption="In the discrete example, the CPU and accelerator access separate physical pools and a copy crosses a link. In the shared-pool example both access system memory. The accelerator still makes memory requests and contends for bandwidth. A common virtual address space alone does not guarantee a shared physical pool.">
    <g fill="var(--text)" fontSize="15" fontWeight="650" textAnchor="middle"><text x="138" y="20">Discrete pools</text><text x="424" y="20">Shared physical pool</text></g>
    <Box x={18} y={41} width={94} lines={['CPU']} /><Box x={162} y={41} width={94} lines={['Accelerator']} />
    <Box x={18} y={117} width={94} lines={['System RAM']} tone="return" /><Box x={162} y={117} width={94} lines={['Device RAM']} tone="return" />
    <Wire points={[[65, 81], [65, 117]]} /><Wire points={[[209, 81], [209, 117]]} />
    <Wire points={[[112, 137], [162, 137]]} tone="critical" dashed />
    <Box x={303} y={41} width={94} lines={['CPU']} /><Box x={447} y={41} width={94} lines={['Accelerator']} />
    <Box x={338} y={117} width={168} lines={['System RAM']} tone="return" />
    <Wire points={[[350, 81], [350, 97], [380, 97], [380, 117]]} /><Wire points={[[494, 81], [494, 97], [466, 97], [466, 117]]} />
  </StaticFigure>;
}

const figures = {
  'arch-single-cycle-datapath': SingleCycle,
  'arch-pipeline-register-cuts': PipelineCuts,
  'arch-cache-address-split': AddressSplit,
  'arch-memory-hierarchy-pyramid': MemoryLevels,
  'arch-virtual-to-physical-walk': AddressWalk,
  'arch-ripple-adder': Adder,
  'arch-instruction-formats': Fields,
  'arch-stack-frame': Stack,
  'arch-mesi-states': Mesi,
  'arch-simd-lanes': Lanes,
  'arch-unified-memory': Unified,
};

export default function Illustration({ lesson }) {
  const Figure = figures[lesson.figureId];
  return <Figure />;
}
