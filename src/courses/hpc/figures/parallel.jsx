import React from 'react';
import { Arrow, Block, c, Curve, Dots, FigurePlot, Guide, Line, Mark, Note } from '../../../components/lab/ModelParts.jsx';
import { offloadTime, rowWork, scheduleRows } from '../labs/models.js';
import { Clock, Slot, Store, Strip, teamTone, tone } from './parts.jsx';

function TwoSchedules() {
  const x = time => 74 + time * 3.7;
  const row = (y, title, plan) => <g><Mark x={12} y={y} anchor="start">{title}</Mark>{plan.chunks.map((part, k) => <Block key={k} x={x(part.from)} y={y + 10 + part.thread * 28} w={(part.cost + part.work) * 3.7 - 1.5} h={23} color={teamTone[part.thread]} />)}{plan.ready.map((ready, thread) => <g key={thread}><Mark x={66} y={y + 27 + thread * 28} anchor="end">{`thread ${thread}`}</Mark>{plan.finish - ready > 4 && <rect x={x(ready)} y={y + 10 + thread * 28} width={(plan.finish - ready) * 3.7} height="23" fill="none" stroke={tone.wait} strokeWidth="1.6" strokeDasharray="4 3" />}</g>)}</g>;
  return <>{row(20, 'Static: half the rows each', scheduleRows(2, 'static', 1, 0))}{row(106, 'Dynamic: take the next two rows when free', scheduleRows(2, 'dynamic', 2, 0))}<Clock x={74} y={176} w={82 * 3.7} to={82} ticks={[0, 20, 40, 60, 80]} /><Note x={220} y={216}>{`Time in units of one stored value. In all, ${rowWork.reduce((a, b) => a + b, 0)} units.`}</Note></>;
}

function LostUpdate() {
  const [a, m, b] = [70, 200, 330];
  const step = (y, from, to, text, color) => <g><Arrow x1={from} y1={y} x2={to + (to > from ? -4 : 4)} y2={y} color={color} /><Mark x={(from + to) / 2} y={y - 6}>{text}</Mark></g>;
  return <><Mark x={a} y={20} color={teamTone[0]}>thread 0</Mark><Mark x={m} y={20} color={tone.store}>shared total</Mark><Mark x={b} y={20} color={teamTone[1]}>thread 1</Mark><Line d={`M${a} 30V190M${b} 30V190`} /><Line d={`M${m} 30V190`} color={tone.store} />{step(54, m, a, 'read 10', teamTone[0])}{step(82, m, b, 'read 10', teamTone[1])}{step(120, a, m, 'write 13', teamTone[0])}{step(158, b, m, 'write 14', teamTone[1])}<Mark x={m} y={212} color={tone.fault}>14, but 10 + 3 + 4 = 17</Mark></>;
}

function NearMemory() {
  const processor = (x, k) => <g><rect x={x} y="28" width="150" height="72" rx="8" fill={c.plot} stroke={teamTone[k]} strokeWidth="2.2" /><Mark x={x + 75} y={48}>{`processor ${k}`}</Mark><Mark x={x + 75} y={66}>{`running thread ${k}`}</Mark><Store x={x} y={140} w={150} h={36}>{k ? 'memory B' : 'memory A'}</Store></g>;
  return <>{processor(24, 0)}{processor(226, 1)}<Arrow x1={60} y1={138} x2={60} y2={104} color={tone.made} width={3.4} /><Mark x={70} y={125} anchor="start" color={tone.made}>near</Mark><Line d="M174 86H226" width={7} color={c.grid} /><path d="M150 138V86H226" fill="none" stroke={tone.fault} strokeWidth="2.4" strokeDasharray="5 4" /><Arrow x1={226} y1={86} x2={246} y2={86} color={tone.fault} /><Mark x={200} y={76}>link</Mark><Mark x={200} y={125} color={tone.fault}>far, slower</Mark><Note x={200} y={202}>Thread 1 reads far away if thread 0 wrote the data first</Note></>;
}

function GhostCells() {
  const rank = (x, title, values, ghosts, color) => <g><Mark x={x + 88} y={20} color={color}>{title}</Mark><Slot x={x} y={64} w={32} h={32} color={tone.wait} dash="4 3">{ghosts[0]}</Slot><Strip x={x + 36} y={64} w={35} h={32} values={values} color={color} /><Slot x={x + 142} y={64} w={32} h={32} color={tone.wait} dash="4 3">{ghosts[1]}</Slot></g>;
  return <>{rank(14, 'rank 0 owns 3 cells', [5, 6, 7], ['', 8], teamTone[0])}{rank(212, 'rank 1 owns 3 cells', [8, 9, 10], [7, ''], teamTone[1])}<path d="M136 62C150 36 200 36 226 58" fill="none" stroke={teamTone[0]} strokeWidth="2.2" /><Arrow x1={220} y1={53} x2={229} y2={62} color={teamTone[0]} /><path d="M264 98C250 128 200 128 176 104" fill="none" stroke={teamTone[1]} strokeWidth="2.2" /><Arrow x1={181} y1={108} x2={172} y2={98} color={teamTone[1]} /><Mark x={200} y={140}>dashed: ghost cells</Mark><Note x={200} y={162}>Each copies its neighbour’s edge value</Note></>;
}

function InsideWhileWaiting() {
  const x = time => 90 + time * 28;
  const bar = (y, from, to, color, text, dash) => <g><Block x={x(from)} y={y} w={(to - from) * 28} h={26} color={color} dash={dash} /><Mark x={x((from + to) / 2)} y={y + 18}>{text}</Mark></g>;
  return <><Mark x={80} y={38} anchor="end">messages</Mark>{bar(20, 0, 6, tone.wait, 'on their way', '4 3')}<Mark x={80} y={78} anchor="end">processor</Mark>{bar(60, 0, 5, tone.made, 'inside cells')}<rect x={x(5)} y="60" width="28" height="26" fill="none" stroke={tone.wait} strokeWidth="1.6" strokeDasharray="3 3" />{bar(60, 6, 8.6, tone.read, 'edge cells')}<Guide d={`M${x(6)} 14V104`} color={c.ink} width={2} /><Mark x={x(6)} y={122}>all messages in</Mark><Clock x={90} y={134} w={280} to={10} ticks={[0, 5, 10]} /><Note x={230} y={174}>Wall time, in example units</Note></>;
}

function CombineInPairs() {
  const node = (x, y, text, color, key) => <g key={key}><circle cx={x} cy={y} r="15" fill={c.plot} stroke={color} strokeWidth="2.2" /><Mark x={x} y={y + 5} mono>{text}</Mark></g>;
  const xs = [56, 152, 248, 344];
  return <><Line d="M56 50L104 98M152 50L104 98M248 50L296 98M344 50L296 98M104 98L200 146M296 98L200 146" width={1.8} />{[3, 1, 4, 2].map((value, k) => node(xs[k], 46, value, teamTone[k], k))}{node(104, 98, 4, tone.store, 'a')}{node(296, 98, 6, tone.store, 'b')}{node(200, 146, 10, tone.made, 'c')}{xs.map((x, k) => <Mark key={k} x={x} y={20}>{`rank ${k}`}</Mark>)}<Mark x={226} y={151} anchor="start">sent back to all</Mark><Note x={200} y={186}>Four ranks need two rounds. Eight need three.</Note></>;
}

function StripsOrBlocks() {
  const panel = (x, title, columns, rows, text) => <g><Mark x={x + 72} y={20}>{title}</Mark><rect x={x} y="32" width="144" height="144" fill={tone.read} fillOpacity=".1" stroke={tone.frame} strokeWidth="2" />{Array.from({ length: columns - 1 }, (_, k) => <Line key={'c' + k} d={`M${x + 144 * (k + 1) / columns} 32v144`} color={tone.wait} width={2} dash="4 2" />)}{Array.from({ length: rows - 1 }, (_, k) => <Line key={'r' + k} d={`M${x} ${32 + 144 * (k + 1) / rows}h144`} color={tone.wait} width={2} dash="4 2" />)}<Mark x={x + 72} y={198}>{text}</Mark></g>;
  return <>{panel(30, '16 strips', 16, 1, '15 long cuts')}{panel(226, '16 blocks', 4, 4, '6 long cuts')}<Note x={200} y={220}>Values cross every dashed cut, in both directions</Note></>;
}

function WetAndDry() {
  const wet = (row, col) => Math.abs(row - 3.5 - 1.6 * Math.sin(col * 0.8)) < 1.5;
  const count = (r0, r1, c0, c1) => { let total = 0; for (let r = r0; r < r1; r++) for (let k = c0; k < c1; k++) if (wet(r, k)) total++; return total; };
  const shares = [count(0, 4, 0, 4), count(0, 4, 4, 8), count(4, 8, 0, 4), count(4, 8, 4, 8)];
  return <><Mark x={96} y={20}>equal areas</Mark>{Array.from({ length: 64 }, (_, k) => { const [row, col] = [Math.floor(k / 8), k % 8]; return <rect key={k} x={24 + col * 18} y={32 + row * 18} width="17" height="17" fill={wet(row, col) ? tone.read : tone.frame} fillOpacity={wet(row, col) ? 0.5 : 0.1} />; })}<Line d="M95.5 30v146M22 103.5h147" color={c.ink} width={2.6} />{[[59, 72], [131, 72], [59, 144], [131, 144]].map(([x, y], k) => <Mark key={k} x={x} y={y}>{k}</Mark>)}
    <Mark x={294} y={20}>wet cells for each rank</Mark>{shares.map((share, k) => <g key={k}><Mark x={206} y={54 + k * 34} anchor="end">{k}</Mark><Block x={214} y={38 + k * 34} w={share * 13} h={24} color={share === Math.max(...shares) ? tone.fault : tone.read} /><Mark x={222 + share * 13} y={55 + k * 34} anchor="start" mono>{share}</Mark></g>)}<Note x={200} y={196}>Shaded cells need work. Every rank waits for rank 1.</Note></>;
}

function ManySmallMessages() {
  const row = (y, title, count, size) => { const width = 34 + size; return <g><Mark x={12} y={y} anchor="start">{title}</Mark>{Array.from({ length: count }, (_, k) => <g key={k}><Block x={14 + k * width} y={y + 10} w={34} h={26} color={tone.wait} dash="4 3" rx={0} /><Block x={48 + k * width} y={y + 10} w={size} h={26} color={tone.read} rx={0} /></g>)}</g>; };
  return <>{row(20, 'One message with 96 values', 1, 96)}{row(80, 'Six messages with 16 values each', 6, 16)}<Note x={200} y={142}>Dashed: start a message. Solid: carry the values.</Note></>;
}

function ThereAndBack() {
  const x = time => 60 + time * 32;
  const block = (y, from, width, color, text, dash) => <g key={text + y + from}><Block x={x(from)} y={y} w={width * 32 - 1} h={28} color={color} dash={dash} /><Mark x={x(from + width / 2)} y={y + 19}>{text}</Mark></g>;
  return <><Mark x={12} y={20} anchor="start">Copied back between the two steps</Mark>{block(30, 0, 2, tone.wait, 'in', '4 3')}{block(30, 2, 1, tone.made, 'A')}{block(30, 3, 2, tone.wait, 'out', '4 3')}{block(30, 5, 2, tone.wait, 'in', '4 3')}{block(30, 7, 1, tone.made, 'B')}{block(30, 8, 2, tone.wait, 'out', '4 3')}<Mark x={12} y={90} anchor="start">Kept on the device</Mark>{block(100, 0, 2, tone.wait, 'in', '4 3')}{block(100, 2, 1, tone.made, 'A')}{block(100, 3, 1, tone.made, 'B')}{block(100, 4, 2, tone.wait, 'out', '4 3')}<Clock x={60} y={140} w={320} to={10} ticks={[0, 5, 10]} /><Note x={220} y={180}>Time, in example units. A and B are the two steps.</Note></>;
}

function OnePassOrTwo() {
  return <><Mark x={100} y={20}>two passes</Mark><Mark x={300} y={20}>one fused pass</Mark>{[[30, 'x'], [84, 't'], [138, 'y']].map(([x, name], k) => <Store key={name} x={x} y={36} w={42} h={30} color={k === 1 ? tone.fault : tone.store}>{name}</Store>)}<Arrow x1={51} y1={70} x2={64} y2={104} color={tone.read} /><Arrow x1={86} y1={104} x2={99} y2={70} color={tone.fault} /><Arrow x1={111} y1={70} x2={124} y2={104} color={tone.fault} /><Arrow x1={146} y1={104} x2={159} y2={70} color={tone.made} /><Slot x={54} y={107} w={42} color={tone.made}>A</Slot><Slot x={114} y={107} w={42} color={tone.made}>B</Slot><Mark x={100} y={158}>t is written and read back</Mark>
    <Store x={246} y={36} w={42} h={30}>x</Store><Store x={312} y={36} w={42} h={30}>y</Store><Arrow x1={267} y1={70} x2={280} y2={104} color={tone.read} /><Arrow x1={320} y1={104} x2={333} y2={70} color={tone.made} /><Slot x={264} y={107} w={34} color={tone.made}>A</Slot><Slot x={302} y={107} w={34} color={tone.made}>B</Slot><Mark x={300} y={158}>t never leaves the chip</Mark><Note x={200} y={182}>Top row: arrays in main memory</Note></>;
}

const sizes = [1, 2, 5, 10, 20, 30, 40];
function WorthTheTrip() {
  return <FigurePlot x={44} y={34} w={336} h={150} xDomain={[0, 41]} yDomain={[0, 12.5]} xTicks={[0, 10, 20, 30, 40]} yTicks={[0, 5, 10]} xLabel="Passes over a 24 MB field" yLabel="Total time (ms)">{(px, py) => <><Curve points={[[0, 0], [5.2, offloadTime(24, 5.2, true).cpu]]} px={px} py={py} tone={tone.read} width={2.8} /><Curve points={[[0, 4], ...sizes.map(steps => [steps, offloadTime(24, steps, true).gpu])]} px={px} py={py} tone={tone.made} dash="7 4" width={2.8} /><Dots points={[[px(1.77), py(4.25)]]} open color={c.ink} r={6} /><Mark x={px(6)} y={py(11.4)} anchor="start" color={tone.read}>CPU: 2.4 ms a pass</Mark><Mark x={px(12)} y={py(3.6)} anchor="start" color={tone.made}>GPU: 4 ms of copying first</Mark></>}</FigurePlot>;
}

export default {
  'hpc-openmp-shared-memory': [226, TwoSchedules],
  'lost-update': [222, LostUpdate],
  'near-memory': [212, NearMemory],
  'hpc-mpi-distributed-memory': [170, GhostCells],
  'inside-while-waiting': [182, InsideWhileWaiting],
  'combine-in-pairs': [194, CombineInPairs],
  'strips-or-blocks': [228, StripsOrBlocks],
  'wet-and-dry': [204, WetAndDry],
  'many-small-messages': [150, ManySmallMessages],
  'hpc-gpu-acceleration-offload': [188, ThereAndBack],
  'one-pass-or-two': [190, OnePassOrTwo],
  'worth-the-trip': [236, WorthTheTrip],
};
