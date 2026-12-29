import React from 'react';
import { Arrow, c, Knot, Label, Lanes, Link, Mark, Note, Slot, Slots, Span, tone } from './parts.jsx';

function TurnsWithTheLock() {
  const turn = first => [0, 1, 2].map(k => [first + 2 * k, first + 2 * k + 1, 'runs']);
  return <>
    <Mark x={8} y={16} anchor="start">With the lock: one runs Python at a time</Mark>
    <Lanes y={26} end={6} row={32} lanes={[['thread A', tone.a, turn(0)], ['thread B', tone.b, turn(1)]]} />
    <Mark x={390} y={106} anchor="end" color={tone.hold}>finished after 6 turns</Mark>
    <Mark x={8} y={138} anchor="start">Without it, on two cores</Mark>
    <Lanes y={148} end={6} row={32} lanes={[['thread A', tone.a, [[0, 3, 'runs']]], ['thread B', tone.b, [[0, 3, 'runs']]]]} />
    <Mark x={240} y={172} anchor="start" color={tone.good}>finished after 3</Mark>
  </>;
}

function CostOfSending() {
  const s = 7.6;
  const x = 74;
  const bar = (y, from, ms, text, color) => <Span key={y + '-' + from} x={x + from * s} y={y} w={ms * s - 2} h={22} color={color}>{text}</Span>;
  return <>
    <Mark x={8} y={16} anchor="start">One task of 2 ms</Mark><Label x={x - 8} y={41} anchor="end" size={13}>keep it</Label>{bar(26, 0, 2, '', tone.a)}<Note x={x + 26} y={42} anchor="start">2 ms</Note>
    <Label x={x - 8} y={69} anchor="end" size={13}>send it</Label>{bar(54, 0, 4, '4', tone.hold)}{bar(54, 4, 2, '', tone.b)}<Note x={x + 56} y={70} anchor="start">6 ms: slower</Note>
    <Mark x={8} y={106} anchor="start">Twenty such tasks</Mark><Label x={x - 8} y={131} anchor="end" size={13}>keep</Label>{bar(116, 0, 40, '40 ms on one core', tone.a)}
    <Label x={x - 8} y={159} anchor="end" size={13}>send two</Label><Label x={x - 8} y={183} anchor="end" size={13}>batches</Label>{[0, 1].map(k => <g key={k}>{bar(144 + k * 24, 0, 4, '4', tone.hold)}{bar(144 + k * 24, 4, 20, 'ten tasks: 20 ms', tone.b)}</g>)}<Mark x={x + 24 * s + 10} y={171} anchor="start" color={tone.good}>24 ms: faster</Mark>
  </>;
}

function MatchedRuns() {
  const s = 5.2;
  const x = 84;
  const rows = [['serial', 40, [[0, 40, tone.a, 'both chunks']]], ['threads', 43, [[0, 43, tone.a, 'taking turns']]], ['processes', 28, [[0, 8, tone.hold, 'start'], [8, 28, tone.b, 'at once']]]];
  return <>
    <Mark x={8} y={18} anchor="start">The same chunks: (1, 2) and (3, 4)</Mark><Mark x={388} y={18} anchor="end">answer</Mark>
    {rows.map(([name, total, parts], k) => <g key={name}><Label x={x - 8} y={50 + k * 40} anchor="end" size={13}>{name}</Label>{parts.map(([f, t, color, text]) => <Span key={f} x={x + f * s} y={32 + k * 40} w={(t - f) * s - 2} color={color}>{text}</Span>)}<Note x={x + total * s + 6} y={50 + k * 40} anchor="start">{total}</Note><Slot x={348} y={30 + k * 40} w={42} tone={tone.good} strong>30</Slot></g>)}
    <Note x={200} y={166}>example times in milliseconds</Note>
  </>;
}

const nodes = { read: [38, 74, 2], A: [138, 34, 6], B: [138, 114, 6], merge: [238, 74, 2] };
function LongestPath() {
  const link = (from, to, strong) => <Link key={from + to} from={nodes[from].slice(0, 2)} to={nodes[to].slice(0, 2)} r={25} r2={25} tone={strong ? tone.hold : c.axis} width={strong ? 3.2 : 1.8} />;
  const names = { read: 'read', A: 'tile A', B: 'tile B', merge: 'merge' };
  return <>
    {link('read', 'A', true)}{link('A', 'merge', true)}{link('read', 'B')}{link('B', 'merge')}
    {Object.entries(nodes).map(([key, [x, y, ms]]) => <g key={key}><Knot x={x} y={y} r={24} tone={key === 'B' ? tone.b : key === 'A' ? tone.a : tone.good} strong={key !== 'B'}>{ms}</Knot><Note x={x} y={key === 'A' ? y + 40 : y + 40}>{names[key]}</Note></g>)}
    <Mark x={282} y={50} anchor="start">all work: 16 ms</Mark><Mark x={282} y={82} anchor="start" color={tone.hold}>longest path:</Mark><Mark x={282} y={99} anchor="start" color={tone.hold}>2 + 6 + 2 = 10 ms</Mark>
    <Lanes x={62} w={328} y={176} end={10} row={30} h={24} lanes={[['core 0', tone.a, [[0, 2, 'read', 'good'], [2, 8, 'tile A'], [8, 10, 'merge', 'good']]], ['core 1', tone.b, [[2, 8, 'tile B']]]]} ticks={[0, 2, 4, 6, 8, 10]} unit="milliseconds" />
  </>;
}

function PipelineOverlap() {
  const stages = ['decode', 'filter', 'map'];
  const colors = [tone.a, tone.b, tone.good];
  return <>
    <Lanes x={62} w={328} y={26} end={5} lanes={stages.map((name, row) => [name, colors[row], []])} />
    {stages.flatMap((name, row) => [0, 1, 2].map(item => <Span key={name + item} x={63 + (item + row) * 65.6} y={26 + row * 36} w={63} color={colors[item]}>{`frame ${item + 1}`}</Span>))}
    <rect x={62 + 2 * 65.6} y="20" width="65.6" height="110" rx="4" fill="none" stroke={tone.hold} strokeWidth="2.4" /><Mark x={62 + 2.5 * 65.6} y={14} color={tone.hold}>three frames in progress</Mark>
    <Note x={200} y={150}>nine steps of work finish in five turns</Note>
  </>;
}

function TileEdges() {
  const cell = 22;
  const tile = (x, own, name, from) => <g key={name}><Mark x={x + 55 + 11} y={20}>{name}</Mark>{Array.from({ length: 24 }, (_, k) => { const col = k % 6; const halo = from === 'right' ? col === 5 : col === 0; return <Slot key={k} x={x + col * cell} y={30 + Math.floor(k / 6) * cell} w={cell} h={cell} tone={halo ? (own === tone.a ? tone.b : tone.a) : own} dash={halo} strong={!halo && (from === 'right' ? col === 4 : col === 1)} />; })}</g>;
  return <>
    {tile(20, tone.a, 'tile A', 'right')}{tile(248, tone.b, 'tile B', 'left')}
    <Arrow x1={248 + 20} y1={132} x2={20 + 5 * cell + 12} y2={132} color={tone.b} /><Arrow x1={20 + 4 * cell + 12} y1={146} x2={248 + 10} y2={146} color={tone.a} />
    <Note x={200} y={172}>each copies the neighbour’s edge from the last step,</Note><Note x={200} y={189}>then filters its own cells alone</Note>
  </>;
}

function WeightedMean() {
  const dots = (x, y, n, color) => Array.from({ length: n }, (_, k) => <circle key={k} cx={x + (k % 6) * 17} cy={y} r="6" fill={color} fillOpacity=".5" stroke={color} strokeWidth="1.5" />);
  const px = v => 60 + (v - 280) * 14;
  return <>
    <Mark x={8} y={20} anchor="start">chunk 1: mean 280 K</Mark>{dots(18, 38, 2, tone.a)}<Mark x={8} y={72} anchor="start">count 2, sum 560</Mark>
    <Mark x={216} y={20} anchor="start">chunk 2: mean 300 K</Mark>{dots(226, 38, 6, tone.b)}<Mark x={216} y={72} anchor="start">count 6, sum 1800</Mark>
    <line x1={px(280)} x2={px(300)} y1={122} y2={122} stroke={c.axis} strokeWidth="2" />{[280, 290, 295, 300].map(v => <g key={v}><line x1={px(v)} x2={px(v)} y1={116} y2={128} stroke={c.axis} strokeWidth="2" /><Label x={px(v)} y={144} size={13} mono weight={500} tone={c.muted}>{v}</Label></g>)}
    <circle cx={px(290)} cy={122} r="6" fill={tone.bad} /><circle cx={px(295)} cy={122} r="6" fill={tone.good} /><Mark x={px(290) + 4} y={106} anchor="end" color={tone.bad}>mean of means</Mark><Mark x={px(295) - 8} y={106} anchor="start" color={tone.good}>2360 ÷ 8 = 295 K</Mark>
  </>;
}

function PoolAndQueue() {
  return <>
    <Mark x={8} y={20} anchor="start">waiting jobs</Mark><Slots x={8} y={44} w={26} h={32} items={Array.from({ length: 6 }, (_, k) => ({ v: 10 - k, tone: tone.a }))} /><rect x="5" y="41" width="162" height="38" rx="4" fill="none" stroke={tone.hold} strokeWidth="2.4" strokeDasharray="6 4" />
    <Arrow x1={170} y1={60} x2={200} y2={60} color={tone.a} /><Mark x={300} y={20}>four workers, reused</Mark>
    {[1, 2, 3, 4].map((v, k) => <g key={v}><Slot x={206 + (k % 2) * 96} y={30 + Math.floor(k / 2) * 36} w={90} h={32} tone={tone.good} strong mono={false}>{`job ${v}`}</Slot></g>)}
    <Note x={86} y={100}>needs its own limit</Note><Note x={300} y={122}>limits work in progress</Note>
  </>;
}

function ParentsBlock() {
  return <>
    <Mark x={8} y={16} anchor="start" color={tone.bad}>Both parents wait inside the pool</Mark>
    <Lanes x={68} w={322} y={24} end={8} row={30} h={24} lanes={[['worker 1', tone.a, [[0, 1.6, 'parent A'], [1.6, 8, 'waits for child A', 'wait']]], ['worker 2', tone.b, [[0, 1.6, 'parent B'], [1.6, 8, 'waits for child B', 'wait']]]]} />
    <Label x={60} y={104} anchor="end" size={13}>queue</Label><Span x={69} y={88} w={76} h={24} color={tone.a}>child A</Span><Span x={149} y={88} w={76} h={24} color={tone.b}>child B</Span><Note x={234} y={105} anchor="start">no worker is free</Note>
    <Mark x={8} y={144} anchor="start" color={tone.good}>Parents hand over and leave</Mark>
    <Lanes x={68} w={322} y={152} end={8} row={30} h={24} lanes={[['worker 1', tone.a, [[0, 1.6, 'parent A'], [1.6, 4.6, 'child A'], [4.6, 6.4, 'finish A', 'good']]], ['worker 2', tone.b, [[0, 1.6, 'parent B'], [1.6, 4.6, 'child B'], [4.6, 6.4, 'finish B', 'good']]]]} />
  </>;
}

function StealFarEnd() {
  return <>
    <Mark x={8} y={18} anchor="start">worker 1, busy</Mark><Slots x={8} y={28} w={44} items={['big', 'j3', 'j2', 'j1'].map((v, k) => ({ v, tone: k === 0 ? tone.b : tone.a, strong: k === 0 || k === 3 }))} />
    <Arrow x1={190} y1={43} x2={222} y2={43} color={tone.a} /><Knot x={246} y={43} r={19} tone={tone.a} strong>j0</Knot><Note x={274} y={40} anchor="start">takes its newest</Note><Note x={274} y={57} anchor="start">job next</Note>
    <Mark x={8} y={118} anchor="start">worker 2, idle</Mark><Slots x={8} y={128} w={44} items={['', '', '', ''].map(v => ({ v, tone: tone.rest, dash: true }))} /><Knot x={246} y={143} r={19} tone={tone.b} strong>big</Knot>
    <path d="M30 60v22H246v36" fill="none" stroke={tone.b} strokeWidth="2.4" /><path d="M246 123l-6 -10h12Z" fill={tone.b} /><Mark x={138} y={99} color={tone.b}>steals from the other end</Mark><Note x={274} y={140} anchor="start">an old, large job</Note><Note x={274} y={157} anchor="start">is worth the trip</Note>
  </>;
}

function CoreTime() {
  const s = 2.6;
  return <>
    <Label x={64} y={40} anchor="end" size={13}>1 worker</Label><Span x={72} y={22} w={120 * s} color={tone.a}>120 ms of useful work</Span>
    {[0, 1, 2, 3].map(k => <g key={k}><Span x={72} y={66 + k * 24} w={30 * s - 2} h={21} color={tone.a}>30 ms</Span><Span x={72 + 30 * s} y={66 + k * 24} w={10 * s} h={21} color={tone.hold} /></g>)}<Label x={64} y={81} anchor="end" size={13}>4 workers</Label>
    <Mark x={190} y={84} anchor="start">finished after 40 ms</Mark><Note x={190} y={104} anchor="start">three times faster</Note><Mark x={190} y={132} anchor="start" color={tone.hold}>10 ms each not useful</Mark><Note x={190} y={152} anchor="start">120 of 160 ms useful: 0.75</Note>
  </>;
}

export default {
  'conc-python-gil-free-threading': [214, TurnsWithTheLock],
  'cost-of-sending': [202, CostOfSending],
  'matched-runs': [174, MatchedRuns],
  'conc-parallel-decomposition-patterns': [282, LongestPath],
  'pipeline-overlap': [158, PipelineOverlap],
  'tile-edges': [198, TileEdges],
  'weighted-mean': [154, WeightedMean],
  'conc-work-stealing-thread-pools': [216, ParentsBlock],
  'pool-and-queue': [132, PoolAndQueue],
  'steal-far-end': [172, StealFarEnd],
  'core-time': [168, CoreTime],
};
