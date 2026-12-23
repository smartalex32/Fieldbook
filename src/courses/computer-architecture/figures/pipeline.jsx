import React from 'react';
import { Arrow, Box, c, Cross, Label, Region, Wire } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../tones.js';
import { Alu, axisLine, Cell, Route, Selector, SpaceTime, stagesFrom } from './parts.jsx';

function Laundry() {
  const x = minutes => 28 + minutes;
  const jobs = [['W', tone.logic], ['D', tone.value], ['F', tone.good]];
  const load = (start, y, name) => <g key={name + y}>{jobs.map(([job, fill], i) => <Cell key={job} x={x(start + i * 30)} y={y} w={29} h={22} fill={fill} label={job} mono={false} />)}</g>;
  return <>
    <Label x={8} y={18} anchor="start" size={13}>One after another</Label>
    {[0, 1, 2, 3].map(n => <g key={n}>{load(n * 90, 28, n)}<path d={`M${x(n * 90)} 56v5h89v-5`} fill="none" stroke={tone.idle} strokeWidth="1.6" /><Label x={x(n * 90) + 44} y={78} size={13} tone={c.muted}>{`load ${n + 1}`}</Label></g>)}
    <Label x={8} y={112} anchor="start" size={13}>Overlapped</Label>
    {[0, 1, 2, 3].map(n => <g key={n}><Label x={20} y={137 + n * 25} anchor="end" size={13} mono tone={c.muted}>{n + 1}</Label>{load(n * 30, 121 + n * 25, 'o' + n)}</g>)}
    <line x1={x(180)} x2={x(180)} y1="112" y2="226" stroke={tone.good} strokeWidth="2.4" strokeDasharray="6 4" /><Label x={x(188)} y={150} anchor="start" size={13} tone={tone.good}>all done at 180 min</Label>
    <Label x={x(230)} y={186} anchor="start" size={13}>W wash · D dry</Label><Label x={x(230)} y={203} anchor="start" size={13}>F fold</Label>
    {axisLine({ x, y: 226, from: 0, to: 360, ticks: [0, 90, 180, 270, 360], unit: 'time (minutes)' })}
  </>;
}

function LatencyThroughput() {
  return <>
    <Label x={56} y={84} size={13} tone={c.muted}>waiting</Label>
    {[0, 1].map(i => <Cell key={i} x={28 + i * 30} y={94} w={26} h={26} label={String(5 + i)} fill={tone.idle} />)}
    <Arrow x1={88} y1={107} x2={104} y2={107} color={tone.logic} />
    {[['wash', 4], ['dry', 3], ['fold', 2]].map(([name, n], i) => <g key={name}>
      <Region x={108 + i * 72} y={68} w={62} h={70} tone={tone.logic} dash={null} /><Label x={139 + i * 72} y={86} size={13}>{name}</Label>
      <Cell x={122 + i * 72} y={98} w={34} h={28} label={String(n)} strong fill={tone.value} />
      {i < 2 && <Arrow x1={170 + i * 72} y1={107} x2={180 + i * 72} y2={107} color={tone.logic} head={6} />}
    </g>)}
    <Arrow x1={314} y1={107} x2={334} y2={107} color={tone.good} /><Cell x={342} y={94} w={30} h={28} label="1" strong fill={tone.good} />
    <Arrow x1={108} y1={42} x2={314} y2={42} color={tone.wait} doubleEnded /><Label x={211} y={32} size={13} tone={tone.wait}>latency: 90 min for one load</Label>
    <Label x={392} y={164} anchor="end" size={13} tone={tone.good}>throughput: one out every 30 min</Label>
  </>;
}

function UnevenStages() {
  const x = minutes => 34 + minutes * 1.3;
  const step = (row, from, minutes, label, fill, waiting) => <Cell x={x(from)} y={34 + row * 40} w={minutes * 1.3 - 2} h={28} fill={fill} label={label} mono={false} empty={waiting} />;
  return <>
    <Label x={34} y={20} anchor="start" size={13}>The dryer now takes 60 minutes</Label>
    {[0, 1, 2].map(row => <Label key={row} x={24} y={53 + row * 40} anchor="end" size={13} mono tone={c.muted}>{row + 1}</Label>)}
    {[120, 180, 240].map(minutes => <line key={minutes} x1={x(minutes)} x2={x(minutes)} y1="30" y2="158" stroke={tone.good} strokeWidth="1.8" strokeDasharray="4 4" />)}
    {step(0, 0, 30, 'wash', tone.logic)}{step(0, 30, 60, 'dry', tone.value)}{step(0, 90, 30, 'fold', tone.good)}
    {step(1, 30, 30, 'wash', tone.logic)}{step(1, 60, 30, 'waits', tone.wait, true)}{step(1, 90, 60, 'dry', tone.value)}{step(1, 150, 30, 'fold', tone.good)}
    {step(2, 90, 30, 'wash', tone.logic)}{step(2, 120, 30, 'waits', tone.wait, true)}{step(2, 150, 60, 'dry', tone.value)}{step(2, 210, 30, 'fold', tone.good)}
    <Label x={x(150)} y={176} size={13} tone={tone.good}>one finished every 60 minutes, not every 30</Label>
  </>;
}

const stageRows = [['IF', 'fetch the instruction'], ['ID', 'decode, read x1 = 100'], ['EX', 'add 100 + 0'], ['MEM', 'read address 100'], ['WB', 'write 42 into x2']];

function RegisterCuts() {
  const held = ['the instruction word, its PC', '100, constant 0, x2, signals', 'address 100, x2, signals', '42, x2, write signal'];
  return <>
    <Label x={200} y={16} mono>lw x2, 0(x1)</Label>
    {stageRows.map(([name, job], i) => <g key={name}><Label x={62} y={48 + i * 56} anchor="end" mono size={15}>{name}</Label><Box x={74} y={28 + i * 56} w={318} h={30} lines={[job]} tone={tone.logic} size={13.5} /></g>)}
    {held.map((text, i) => <g key={text}>
      <Label x={62} y={76 + i * 56} anchor="end" size={13} mono tone={tone.store}>{['IF/ID', 'ID/EX', 'EX/MEM', 'MEM/WB'][i]}</Label>
      <rect x="74" y={62 + i * 56} width="318" height="18" rx="2" fill={tone.store} fillOpacity=".26" stroke={tone.store} strokeWidth="1.6" />
      <Label x={233} y={76 + i * 56} size={13} halo="none">{text}</Label>
    </g>)}
  </>;
}

function FullPipeline() {
  const x = 60;
  const cell = 36;
  return <>
    <SpaceTime x={x} y={36} cell={cell} columns={9} now={5} labelX={8} rows={[1, 2, 3, 4, 5].map(n => ({ label: `i${n}`, cells: stagesFrom(n) }))} />
    <path d={`M${x} 184v6h${4 * cell - 2}v-6M${x + 4 * cell} 184v6h${5 * cell - 2}v-6`} fill="none" stroke={tone.idle} strokeWidth="1.8" />
    <Label x={x + 2 * cell} y={208} size={13} tone={tone.wait}>filling: 4 cycles</Label><Label x={x + 6.5 * cell} y={208} size={13} tone={tone.good}>one finishes per cycle</Label>
    <Label x={x + 4.5 * cell} y={230} size={13} tone={tone.value}>cycle 5: all five stages are busy</Label>
  </>;
}

function PipelineClock() {
  const y = ps => 182 - ps * 0.68;
  return <>
    {[['IF', 200], ['ID', 100], ['EX', 200], ['MEM', 200], ['WB', 100]].map(([name, time], i) => {
      const x = 66 + i * 64;
      return <g key={name}>
        <Cell x={x} y={y(time)} w={48} h={time * 0.68} fill={tone.logic} label={String(time)} /><Cell x={x} y={y(time + 20)} w={48} h={20 * 0.68} fill={tone.store} strong />
        {time < 200 && <Cell x={x} y={y(220)} w={48} h={(200 - time) * 0.68 - 1} empty fill={tone.idle} label="idle" mono={false} />}
        <Label x={x + 24} y={200} mono size={14}>{name}</Label>
      </g>;
    })}
    <line x1="56" x2="386" y1={y(220)} y2={y(220)} stroke={tone.wait} strokeWidth="2.6" strokeDasharray="6 4" /><Label x={386} y={y(220) - 8} anchor="end" size={13} tone={tone.wait}>clock period 220 ps</Label>
    <path d={`M56 ${y(220)}V182H386`} fill="none" stroke={c.axis} strokeWidth="1.5" />{[0, 100, 200].map(ps => <Label key={ps} x={50} y={y(ps) + 5} anchor="end" size={13} mono tone={c.muted}>{ps}</Label>)}
    <Cell x={66} y={214} w={18} h={12} fill={tone.store} strong /><Label x={92} y={225} anchor="start" size={13}>20 ps register overhead</Label>
  </>;
}

function RawStall() {
  return <>
    <SpaceTime x={122} y={36} cell={34} columns={8} now={5} labelX={4} rows={[{ label: 'add x2,x1,x1', cells: stagesFrom(1) }, { label: 'add x3,x2,x1', cells: stagesFrom(2, 2).map(([cycle, name]) => [cycle, name === 'wait' ? 'held' : name]) }]} />
    <Arrow x1={122 + 4.5 * 34} y1={57} x2={122 + 4.5 * 34} y2={69} color={tone.value} width={2.8} head={7} />
    <Label x={122 + 4.5 * 34} y={112} size={13} tone={tone.value}>x2 is written and read in cycle 5</Label>
    <Label x={122 + 3.5 * 34} y={134} size={13} tone={tone.wait}>held in ID for 2 extra cycles</Label>
  </>;
}

function ForwardingPaths() {
  const bar = (y, name, text, fill) => <g>
    <Label x={66} y={y + 17} anchor="end" size={13} mono tone={tone.store}>{name}</Label>
    <Cell x={76} y={y} w={194} h={26} fill={fill} strong label={text} mono={false} />
  </g>;
  return <>
    {bar(10, 'ID/EX', 'add x3, x2, x1 needs x2, x1', tone.store)}
    <Wire d="M130 36V72M222 36V72" /><Cross x={130} y={47} size={5} tone={tone.idle} /><Cross x={222} y={47} size={5} tone={tone.idle} />
    <Selector x={108} y={76} w={52} h={16} /><Selector x={200} y={76} w={52} h={16} />
    <Arrow x1={130} y1={93} x2={130} y2={108} color={tone.value} /><Arrow x1={222} y1={93} x2={222} y2={108} color={tone.value} />
    <Alu x={98} y={109} w={156} h={44} lines={['10 + 5']} /><Label x={66} y={138} anchor="end" size={14} mono>EX</Label>
    <Arrow x1={176} y1={154} x2={176} y2={170} />
    {bar(172, 'EX/MEM', 'x2 = 10, one cycle ahead', tone.value)}<Arrow x1={176} y1={200} x2={176} y2={220} />
    {bar(222, 'MEM/WB', 'x1 = 5, two cycles ahead', tone.value)}
    <Route points={[[272, 185], [302, 185], [302, 66], [148, 66], [148, 76]]} width={2.8} head={7} />
    <Route points={[[272, 235], [332, 235], [332, 58], [240, 58], [240, 76]]} width={2.8} head={7} />
    <Label x={342} y={122} anchor="start" size={13} tone={tone.value}>bypass</Label><Label x={342} y={139} anchor="start" size={13} tone={tone.value}>wires</Label>
    <Label x={173} y={268} size={13} tone={c.muted}>the register file still holds the old x2</Label>
  </>;
}

function LoadUse() {
  const x = 128;
  const at = column => x + (column - 0.5) * 36;
  return <>
    <SpaceTime x={x} y={36} cell={36} columns={7} labelX={4} rows={[{ label: 'lw  x2,0(x1)', cells: stagesFrom(1) }, { label: 'add x3,x2,x4', cells: stagesFrom(2, 1) }]} />
    <line x1={x + 4 * 36} x2={x + 4 * 36} y1="22" y2="118" stroke={tone.value} strokeWidth="1.8" strokeDasharray="4 3" />
    <Route points={[[at(5) - 8, 60], [at(5), 66]]} color={tone.value} width={2.8} />
    <Label x={x + 4 * 36} y={134} size={13} tone={tone.value}>data arrives at the end of cycle 4</Label>
    <Label x={8} y={170} anchor="start" size={13}>Without the wait</Label>
    <SpaceTime x={x} y={184} cell={36} columns={7} labelX={4} title="" rows={[{ label: 'lw  x2,0(x1)', cells: stagesFrom(1) }, { label: 'add x3,x2,x4', cells: stagesFrom(2) }]} />
    <Arrow x1={x + 4 * 36 - 2} y1={204} x2={x + 3 * 36 + 3} y2={220} color={tone.bad} dashed="4 3" width={2.6} /><Label x={394} y={258} anchor="end" size={13} tone={tone.bad}>EX in cycle 4 would need it a cycle too early</Label>
  </>;
}

function BranchPenalty() {
  const wrong = (fetch, stages) => stages.map((name, i) => [fetch + i, name]);
  return <>
    <Label x={8} y={16} anchor="start" size={13}>Decided in MEM: 3 fetched instructions lost</Label>
    <SpaceTime x={92} y={48} cell={34} columns={9} labelX={6} rows={[
      { label: 'bne', cells: stagesFrom(1) }, { label: 'next', cells: wrong(2, ['IF', 'ID', 'flush']) }, { label: 'next', cells: wrong(3, ['IF', 'flush']) }, { label: 'next', cells: wrong(4, ['flush']) }, { label: 'target', cells: stagesFrom(5) }]} />
    <Label x={8} y={218} anchor="start" size={13}>Decided in ID: 1 lost</Label>
    <SpaceTime x={92} y={248} cell={34} columns={9} labelX={6} rows={[{ label: 'bne', cells: stagesFrom(1) }, { label: 'next', cells: wrong(2, ['flush']) }, { label: 'target', cells: stagesFrom(3) }]} />
  </>;
}

function CpiStalls() {
  const size = 17;
  const cell = (i, x, y, fill, strong) => <rect key={i} x={x + (i % 20) * size} y={y + Math.floor(i / 20) * size} width={size - 3} height={size - 3} rx="2" fill={fill} fillOpacity={strong ? 0.6 : 0.16} stroke={fill} strokeWidth="1.2" />;
  return <>
    <Label x={30} y={18} anchor="start" size={13}>100 instructions, one cycle each</Label>
    {Array.from({ length: 100 }, (_, i) => { const branch = i % 5 === 4; const order = Math.floor(i / 5); return cell(i, 30, 28, branch ? tone.value : tone.logic, branch && order % 5 < 3); })}
    <Label x={30} y={132} anchor="start" size={13} tone={tone.value}>20 are branches, 12 of them taken (dark)</Label>
    {Array.from({ length: 36 }, (_, i) => cell(i, 30, 142, tone.wait))}
    <Label x={30} y={196} anchor="start" size={13} tone={tone.wait}>12 × 3 = 36 lost cycles</Label>
    <Label x={370} y={222} anchor="end" size={15}>136 cycles ÷ 100 = CPI 1.36</Label>
  </>;
}

function MemoryPort() {
  const panel = (x, title, shared) => <g>
    <Label x={x + 92} y={18}>{title}</Label>
    <Box x={x + 4} y={30} w={84} h={42} lines={['lw in MEM', 'needs data']} size={13} tone={tone.logic} /><Box x={x + 98} y={30} w={84} h={42} lines={['i4 in IF', 'needs code']} size={13} tone={tone.logic} />
    {shared ? <>
      <Arrow x1={x + 46} y1={74} x2={x + 82} y2={112} color={tone.value} width={2.6} /><Wire d={`M${x + 140} 74L${x + 118} 98`} tone={tone.bad} width={2.6} /><Cross x={x + 114} y={102} />
      <Box x={x + 40} y={114} w={106} h={40} lines={['Memory', 'one port']} size={13} tone={tone.store} strong /><Label x={x + 92} y={178} size={13} tone={tone.bad}>one of them waits</Label>
    </> : <>
      <Arrow x1={x + 46} y1={74} x2={x + 46} y2={112} color={tone.value} width={2.6} /><Arrow x1={x + 140} y1={74} x2={x + 140} y2={112} color={tone.value} width={2.6} />
      <Box x={x + 4} y={114} w={84} h={40} lines={['Data', 'memory']} size={13} tone={tone.store} strong /><Box x={x + 98} y={114} w={84} h={40} lines={['Instruction', 'memory']} size={13} tone={tone.store} strong /><Label x={x + 92} y={178} size={13} tone={tone.good}>both go ahead</Label>
    </>}
  </g>;
  return <>{panel(4, 'Shared', true)}<path d="M200 8V184" stroke={c.line} />{panel(210, 'Separate', false)}</>;
}

function PipelineDepth() {
  const x = ps => 78 + ps * 0.98;
  const row = (y, name, clock, lost) => <g>
    <Label x={70} y={y + 21} anchor="end" size={13}>{name}</Label>
    <Cell x={x(0)} y={y} w={clock * 0.98 - 1} h={32} fill={tone.logic} label={`clock ${clock}`} mono={false} /><Cell x={x(clock)} y={y} w={lost * 0.98} h={32} fill={tone.wait} strong label={`+ ${lost}`} mono={false} />
    <Label x={x(clock + lost) + 6} y={y + 21} anchor="start" size={13}>{clock + lost}</Label>
  </g>;
  return <>
    <Label x={78} y={16} anchor="start" size={13}>average picoseconds per instruction</Label>
    {row(28, '5 stages', 220, 79)}{row(72, '10 stages', 120, 86)}
    <Cell x={78} y={118} w={16} h={14} fill={tone.logic} /><Label x={102} y={130} anchor="start" size={13}>one clock period</Label><Cell x={226} y={118} w={16} h={14} fill={tone.wait} strong /><Label x={250} y={130} anchor="start" size={13}>lost to branches</Label>
  </>;
}

export default {
  'overlapping-work': [270, Laundry],
  'latency-and-throughput': [176, LatencyThroughput],
  'uneven-stages': [186, UnevenStages],
  'five-stage-pipeline': [288, RegisterCuts],
  'full-pipeline': [240, FullPipeline],
  'pipeline-clock': [234, PipelineClock],
  'raw-stall': [144, RawStall],
  'data-hazards-forwarding': [278, ForwardingPaths],
  'load-use-bubble': [268, LoadUse],
  'control-and-structural-hazards': [340, BranchPenalty],
  'cpi-stalls': [232, CpiStalls],
  'one-memory-port': [190, MemoryPort],
  'pipeline-depth': [142, PipelineDepth],
};
