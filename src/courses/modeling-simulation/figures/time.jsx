import React from 'react';
import { Arrow, Block, c, Column, Curve, Dots, FigurePlot, Guide, Line, Mark, Note, samples, show, Span } from '../../../components/lab/ModelParts.jsx';
import { eventTimes, intakeTrace, simulateIntake, simulateTank, tankBenchmark, tankVolume } from '../labs/models.js';
import { Bay, TankSide, tone, Truck, TruckRow } from './parts.jsx';

const { trucks } = simulateIntake(intakeTrace.arrivals, intakeTrace.durations, 1);
const events = eventTimes(trucks);

function EventJumps() {
  const x = time => 22 + time * 1.8;
  const names = { 0: 'in 1', 30: 'in 2', 80: '1 out, in 3', 125: '2 out, in 4', 165: '3 out', 195: '4 out' };
  return <>
    <Mark x={12} y={20} anchor="start">The clock visits only these moments</Mark><Line d={`M${x(0)} 96H${x(200)}`} width={2} />
    {events.map((time, k) => <g key={time}><circle cx={x(time)} cy="96" r="5" fill={c.ink} /><Mark x={x(time)} y={120} mono>{time}</Mark><Note x={x(time)} y={140 + 18 * (k % 2)}>{names[time]}</Note>
      {k > 0 && (() => { const [a, b] = [x(events[k - 1]), x(time)]; const rise = 0.5 * (b - a); return <><path d={`M${a} 88Q${(a + b) / 2} ${88 - rise} ${b - 4} 86`} fill="none" stroke={tone.estimate} strokeWidth="2.2" /><Arrow x1={b - 9} y1={80} x2={b - 1} y2={88} color={tone.estimate} width={0.1} /></>; })()}</g>)}
    <Note x={200} y={184}>Time (s)</Note>
  </>;
}

function TieRule() {
  const step = (y, title, text, line, bay) => <g key={title}>
    <Mark x={12} y={y - 30} anchor="start" color={tone.estimate}>{title}</Mark><Mark x={12} y={y - 12} anchor="start">{text}</Mark><Line d={`M150 ${y}H392`} />
    {line.map((name, k) => <Truck key={name} x={246 - 46 * k} y={y} name={name} color={tone.wait} />)}<Bay x={328} y={y} w={56} h={40}>{bay && <Truck x={326} y={y} name={bay} color={tone.one} />}</Bay></g>;
  return <>
    {step(62, '1 release', '1 leaves', ['2'], '')}{step(128, '2 arrive', '3 joins line', ['2', '3'], '')}{step(194, '3 allocate', '2 starts', ['3'], '2')}
    <Arrow x1={362} y1={36} x2={392} y2={36} color={c.muted} dashed="4 3" /><Note x={376} y={26}>1</Note><Note x={200} y={222}>All three steps happen at 80 s</Note>
  </>;
}

function ReadWait() {
  const x = time => 24 + (time - 60) * 3.1;
  const { arrival: a, start: b, finish } = trucks[2];
  return <>
    <Mark x={200} y={20}>truck 3</Mark><Block x={x(a)} y={58} w={x(b) - x(a)} h={34} color={tone.wait} dash="5 3" open /><Block x={x(b)} y={58} w={x(finish) - x(b)} h={34} color={tone.one} /><Mark x={(x(a) + x(b)) / 2} y={80}>waiting</Mark><Mark x={(x(b) + x(finish)) / 2} y={80}>in the bay</Mark>
    <Guide d={`M${x(a)} 48V130M${x(b)} 48V130M${x(finish)} 48V130`} /><Mark x={x(a)} y={42}>arrives</Mark><Mark x={x(b)} y={42}>starts</Mark><Mark x={x(finish)} y={42}>leaves</Mark>
    <Mark x={x(a)} y={148} mono>{`${a} s`}</Mark><Mark x={x(b)} y={148} mono>{`${b} s`}</Mark><Mark x={x(finish)} y={148} mono>{`${finish} s`}</Mark>
    <Span x1={x(a)} y1={112} x2={x(b)} y2={112} color={tone.wait} /><Mark x={(x(a) + x(b)) / 2} y={132} color={tone.wait}>{`wait ${b - a} s`}</Mark><Span x1={x(b)} y1={112} x2={x(finish)} y2={112} color={tone.one} /><Mark x={(x(b) + x(finish)) / 2} y={132} color={tone.one}>{`service ${finish - b} s`}</Mark>
  </>;
}

function Balance() {
  const tank = (x, volume, text) => <g><TankSide x={x} y={160} w={82} h={108} volume={volume} full={90} /><path d={`M${x - 34} 40H${x + 14}V60`} fill="none" stroke={tone.input} strokeWidth="11" /><path d={`M${x + 82} 152H${x + 112}`} stroke={tone.water} strokeWidth="5" /><Mark x={x + 41} y={184}>{text}</Mark><Mark x={x + 41} y={130} mono>{`${volume} m³`}</Mark></g>;
  return <>
    {tank(48, 50, 'now')}{tank(254, 65, '50 s later')}<Mark x={8} y={22} anchor="start" color={tone.input}>in 0.5 m³/s</Mark><Mark x={134} y={136} anchor="start" color={tone.water}>out 0.2</Mark>
    <Arrow x1={184} y1={96} x2={226} y2={96} color={c.ink} /><Guide d="M254 100H336" color={c.ink} /><Span x1={350} y1={100} x2={350} y2={82} color={c.ink} width={1.4} /><Mark x={360} y={96} anchor="start">+15</Mark><Note x={200} y={210}>Net 0.3 m³/s for 50 s adds 15 m³</Note>
  </>;
}

function RateFollowsLevel() {
  return <>{[100, 50, 25].map((volume, k) => { const x = 18 + 130 * k; const flow = tankBenchmark.rate * volume; return <g key={volume}><TankSide x={x} y={140} w={62} h={100} volume={volume} flow={flow} /><Mark x={x + 31} y={28} mono>{`${volume} m³`}</Mark><Mark x={x + 44} y={186} color={tone.water}>{`${flow} m³/s`}</Mark></g>; })}</>;
}

function Drawdown() {
  const settings = tankBenchmark;
  return <FigurePlot x={48} y={34} w={336} h={168} xDomain={[0, 300]} yDomain={[0, 105]} xTicks={[0, 50, 100, 200, 300]} yTicks={[0, 50, 100]} xLabel="Elapsed time (s)" yLabel="Volume (m³)">{(px, py) => <>
    <Curve points={samples(time => tankVolume(time, settings), 0, 300)} px={px} py={py} tone={tone.water} width={3} /><Guide d={`M${px(0)} ${py(100)}L${px(100)} ${py(0)}`} color={tone.estimate} width={2} dash="6 4" />
    {[0, 100, 200, 300].map(time => <g key={time}><Dots points={[[px(time), py(tankVolume(time))]]} color={tone.water} />{time > 0 && <Mark x={time === 300 ? px(300) - 4 : px(time) + 8} y={py(tankVolume(time)) - 10} anchor={time === 300 ? 'end' : 'start'} color={tone.water}>{show(tankVolume(time), 1)}</Mark>}</g>)}
    <Mark x={px(118)} y={py(92)} anchor="start" color={tone.estimate}>dashed: starting rate held</Mark><Mark x={px(150)} y={py(62)} anchor="start">each 100 s: × 0.368</Mark></>}</FigurePlot>;
}

function FirstStep() {
  return <FigurePlot x={48} y={34} w={330} h={164} xDomain={[0, 60]} yDomain={[40, 104]} xTicks={[0, 25, 50]} yTicks={[40, 60, 80, 100]} xLabel="Time (s)" yLabel="Volume (m³), axis from 40">{(px, py) => <>
    <Curve points={samples(time => tankVolume(time), 0, 60)} px={px} py={py} tone={tone.water} width={3} /><Curve points={[[0, 100], [50, 50]]} px={px} py={py} tone={tone.estimate} dash="7 4" width={2.6} />
    <Dots points={[[px(0), py(100)]]} color={tone.estimate} /><Dots points={[[px(50), py(50)]]} color={tone.estimate} /><Dots points={[[px(50), py(tankVolume(50))]]} color={tone.water} />
    <Mark x={px(27)} y={py(88)} anchor="start" color={tone.water}>exact: slows down</Mark><Mark x={px(2)} y={py(56)} anchor="start" color={tone.estimate}>Euler: holds 1 m³/s</Mark>
    <Mark x={px(50) + 9} y={py(tankVolume(50)) - 5} anchor="start" color={tone.water}>60.7</Mark><Mark x={px(50) + 9} y={py(50) + 8} anchor="start" color={tone.estimate}>50</Mark></>}</FigurePlot>;
}

const refinements = [4, 8, 16, 32].map(steps => simulateTank(steps));
function HalvingError() {
  return <><Mark x={12} y={20} anchor="start">Gap from the exact 13.53 m³ at 200 s</Mark>
    {refinements.map(({ error, stepSize }, k) => <g key={stepSize}><Column x={62 + 92 * k} base={166} w={50} h={error * 16} color={tone.estimate} /><Mark x={62 + 92 * k} y={186} color={tone.estimate} mono>{show(error, 2)}</Mark><Mark x={62 + 92 * k} y={206} mono>{`${stepSize} s`}</Mark></g>)}
    <Line d="M20 166H380" width={1.6} /><Guide d={`M20 ${166 - 32}H380`} color={tone.limit} dash="7 4" width={2} /><Mark x={384} y={128} anchor="end" color={tone.limit}>allowed: 2 m³</Mark><Note x={200} y={228}>Error in m³, then the length of one step</Note></>;
}

function StepFactor() {
  const cases = [[0.5, 'shrinks'], [1.5, 'flips, shrinks'], [2.2, 'flips, grows']];
  return <>{cases.map(([kh, verdict], k) => { const x = 40 + 124 * k; const at = m => 95 - 0.27 * 100 * (1 - kh) ** m; const points = Array.from({ length: 5 }, (_, m) => [x + 10 + 20 * m, at(m)]); return <g key={kh}>
    <rect x={x} y={95} width="100" height="70" fill={tone.limit} fillOpacity=".08" /><Line d={`M${x} 95H${x + 100}`} width={1.4} /><Curve points={points} px={v => v} py={v => v} tone={tone.estimate} dash="6 4" /><Dots points={points} color={tone.estimate} />
    <Mark x={x + 50} y={22} mono>{`kh = ${kh}`}</Mark><Mark x={x + 50} y={188} color={kh > 1 ? tone.limit : c.ink}>{verdict}</Mark></g>; })}
    <Mark x={34} y={73} anchor="end" mono>100</Mark><Mark x={34} y={100} anchor="end" mono>0</Mark><Note x={200} y={214}>Shaded: less than an empty tank</Note></>;
}

export default {
  'event-jumps': [194, EventJumps],
  'tie-rule': [232, TieRule],
  'read-a-wait': [160, ReadWait],
  'water-balance': [220, Balance],
  'rate-follows-level': [198, RateFollowsLevel],
  'continuous-time': [248, Drawdown],
  'first-euler-step': [244, FirstStep],
  'halving-the-step': [238, HalvingError],
  'step-factor': [224, StepFactor],
};
