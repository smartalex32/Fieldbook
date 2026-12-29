import React from 'react';
import { scaling } from '../labs/models.js';
import { Arrow, c, Curve, FigurePlot, Label, Lanes, Mark, Moment, Note, samples, Slot, Slots, Span, tone } from './parts.jsx';

function ProcessAndThreads() {
  const thread = (x, name, color) => <g key={name}>
    <Mark x={x + 52} y={48} color={color}>{name}</Mark>
    <Slot x={x} y={56} w={104} h={26} tone={color} mono={false}>registers</Slot>
    <Slot x={x} y={86} w={104} h={26} tone={color} mono={false}>stack</Slot>
  </g>;
  return <>
    <rect x="8" y="24" width="384" height="112" rx="8" fill={c.axis} fillOpacity=".06" stroke={c.axis} strokeWidth="1.6" />
    <Mark x={12} y={16} anchor="start">One process with its own memory</Mark>
    {thread(20, 'thread A', tone.a)}{thread(276, 'thread B', tone.b)}
    <rect x="140" y="38" width="120" height="86" rx="5" fill={tone.hold} fillOpacity=".12" stroke={tone.hold} strokeWidth="1.8" />
    <Mark x={200} y={62}>shared heap</Mark><Note x={200} y={84}>readings,</Note><Note x={200} y={102}>settings</Note>
    <Arrow x1={72} y1={114} x2={72} y2={158} color={tone.a} /><Arrow x1={328} y1={114} x2={328} y2={158} color={tone.b} />
    <Slot x={20} y={162} w={104} h={32} tone={tone.a} strong mono={false}>CPU core 0</Slot><Slot x={276} y={162} w={104} h={32} tone={tone.b} strong mono={false}>CPU core 1</Slot>
    <Note x={200} y={176}>each core runs</Note><Note x={200} y={193}>one thread at a time</Note>
  </>;
}

function WaitThenQueue() {
  return <>
    <Lanes y={30} end={9} lanes={[
      ['thread A', tone.a, [[0, 2, 'runs'], [2, 5, 'waits for data', 'wait'], [5, 7, 'runnable', 'hold'], [7, 9, 'runs']]],
      ['thread B', tone.b, [[0, 2, 'runnable', 'hold'], [2, 7, 'runs']]],
    ]} />
    <Moment x={66 + 5 * 36} y1={24} y2={98} color={tone.good}>data arrives</Moment>
    <Moment x={66 + 7 * 36} y1={24} y2={98} color={tone.a} at="bottom">core is free</Moment>
    <Note x={150} y={114}>one core, time runs right</Note>
  </>;
}

function OverlapOrTogether() {
  return <>
    <Mark x={8} y={16} anchor="start">One core: concurrent, not parallel</Mark>
    <Lanes y={26} end={6} row={30} h={24} lanes={[['A', tone.a, [[0, 1, 'runs'], [1, 5, 'waits', 'wait'], [5, 6, 'runs']]], ['B', tone.b, [[1, 4, 'runs']]]]} x={34} w={356} />
    <Mark x={8} y={108} anchor="start">Two cores: concurrent and parallel</Mark>
    <Lanes y={118} end={6} row={30} h={24} lanes={[['A', tone.a, [[0, 3, 'decodes frame 1']]], ['B', tone.b, [[0, 3, 'decodes frame 2']]]]} x={34} w={356} />
    <Note x={302} y={136}>both run at once</Note>
  </>;
}

function BlockOrOverlap() {
  const ticks = [0, 10, 20, 30, 40, 50, 60];
  return <>
    <Mark x={8} y={16} anchor="start">Wait first, then calculate: 58 ms</Mark>
    <Lanes x={58} w={330} y={24} end={60} lanes={[['thread', tone.a, [[0, 50, 'waits 50 ms', 'wait'], [50, 58, '8 ms']]]]} />
    <Mark x={8} y={78} anchor="start">Calculate during the wait: 50 ms</Mark>
    <Lanes x={58} w={330} y={86} end={60} row={32} lanes={[['reply', tone.a, [[0, 50, 'on its way for 50 ms', 'wait']]], ['thread', tone.a, [[0, 8, '8 ms']]]]} ticks={ticks} unit="milliseconds" />
  </>;
}

function SameBatch() {
  const s = 3.0;
  const x = 90;
  const rows = [[1, 24], [2, 62], [4, 120]];
  return <>
    {rows.map(([workers, y]) => <g key={workers}>
      <Label x={x - 8} y={y + 15} anchor="end" size={13}>{`${workers} worker${workers > 1 ? 's' : ''}`}</Label>
      <Span x={x} y={y} w={20 * s - 2} h={18} color={tone.hold}>{workers === 1 ? 'prepare' : ''}</Span>
      {Array.from({ length: workers }, (_, k) => <Span key={k} x={x + 20 * s} y={y + k * 20} w={80 * s / workers - 2} h={18} color={tone.a}>{workers === 1 ? 'decode 80 s' : 80 / workers + ' s'}</Span>)}
      <Mark x={workers === 1 ? x + 238 : x + (20 + 80 / workers) * s + 10} y={workers === 1 ? y - 6 : y + 15} anchor="start">{`${20 + 80 / workers} s`}</Mark>
    </g>)}
    <Mark x={119} y={156} color={tone.hold}>always</Mark><Mark x={119} y={173} color={tone.hold}>20 s</Mark>
    <Note x={200} y={216}>the same records in every row</Note>
  </>;
}

const fixedAt = cores => scaling({ cores, parallel: 0.9, scaledSerial: 0.1, overhead: 0 }).fixed;
function FixedCeiling() {
  return <FigurePlot x={50} y={26} w={334} h={140} xDomain={[1, 128]} yDomain={[0, 12]} xTicks={[1, 16, 32, 64, 128]} yTicks={[0, 5, 10]} xLabel="cores" yLabel="times faster">
    {(px, py) => <>
      <line x1={px(1)} x2={px(128)} y1={py(10)} y2={py(10)} stroke={tone.hold} strokeWidth="2" strokeDasharray="6 4" />
      <Mark x={px(8)} y={py(10) - 6} anchor="start" color={tone.hold}>limit 10: one tenth cannot be split</Mark>
      <Curve points={samples(fixedAt, 1, 128, 127)} px={px} py={py} tone={tone.a} />
      <circle cx={px(16)} cy={py(fixedAt(16))} r="5" fill={tone.a} /><Mark x={px(16) + 9} y={py(fixedAt(16)) + 14} anchor="start">16 cores: 6.4 times</Mark>
    </>}
  </FigurePlot>;
}

function LargerBatch() {
  const s = 0.88;
  const x = 88;
  return <>
    {[0, 1, 2, 3].map(k => <Span key={k} x={x + 20 * s} y={24 + k * 22} w={80 * s} h={19} color={tone.a}>80 s</Span>)}
    <Span x={x} y={24} w={20 * s - 2} h={19} color={tone.hold} /><Label x={x - 8} y={39} anchor="end" size={13}>4 workers</Label>
    <Mark x={x + 100 * s + 12} y={40} anchor="start">100 s for four shares of records</Mark>
    <Label x={x - 8} y={143} anchor="end" size={13}>1 worker</Label><Span x={x} y={128} w={20 * s - 2} h={19} color={tone.hold} />
    {[0, 1, 2, 3].map(k => <Span key={k} x={x + (20 + k * 80) * s} y={128} w={80 * s - 2} h={19} color={tone.a}>80 s</Span>)}
    <Mark x={388} y={168} anchor="end">340 s for the same four shares</Mark><Note x={x} y={168} anchor="start">20 s to prepare</Note>
    <Mark x={200} y={194}>340 ÷ 100 = 3.4 times faster</Mark>
  </>;
}

function WorkInFlight() {
  const px = t => 34 + t * 14.4;
  const now = 15;
  const items = Array.from({ length: 8 }, (_, k) => k * 2);
  const inside = items.filter(t => t < now && t + 10 > now).length;
  return <>
    {items.map((t, k) => <Span key={t} x={px(t)} y={26 + k * 17} w={144} h={14} color={t < now && t + 10 > now ? tone.a : tone.rest} wait={!(t < now && t + 10 > now)} />)}
    <Moment x={px(now)} y1={20} y2={166} color={tone.hold}>look at one moment</Moment>
    <Mark x={px(now) + 6} y={182}>{`${inside} records are waiting`}</Mark>
    <line x1={px(0)} x2={px(24)} y1={190} y2={190} stroke={c.axis} strokeWidth="1.4" />
    {[0, 6, 12, 18, 24].map(t => <Label key={t} x={px(t)} y={206} size={13} weight={500} mono tone={c.muted}>{t}</Label>)}
    <Note x={200} y={224}>milliseconds</Note>
    <Note x={px(10) + 6} y={38} anchor="start">10 ms</Note>
  </>;
}

function CarrierTurns() {
  return <>
    <Lanes x={92} w={298} end={8} y={12} lanes={[
      ['North', tone.a, [[0, 2, 'runs'], [2, 6, 'waits for a reply', 'wait'], [6, 8, 'runs']]],
      ['South', tone.b, [[0, 2, 'ready', 'hold'], [2, 6, 'runs']]],
    ]} />
    <Label x={84} y={118} anchor="end" size={13}>carrier</Label>
    {[[0, 2, 'North', tone.a], [2, 6, 'South', tone.b], [6, 8, 'North', tone.a]].map(([f, t, text, color]) => <Span key={f} x={93 + f * 37.25} y={96} w={(t - f) * 37.25 - 2} h={34} color={color} strong>{text}</Span>)}
    <Arrow x1={104} y1={40} x2={104} y2={92} color={tone.a} dashed="4 3" /><Arrow x1={241} y1={76} x2={241} y2={92} color={tone.b} />
    <Arrow x1={352} y1={40} x2={352} y2={92} color={tone.a} dashed="4 3" />
    <Note x={241} y={150}>one operating system thread carries both</Note>
  </>;
}

function LoopTurns() {
  return <>
    <Moment x={90 + 45 * 292 / 120} y1={22} y2={92} color={tone.good}>data for B arrives</Moment>
    <Lanes x={90} w={292} end={120} y={28} lanes={[
      ['coroutine A', tone.a, [[0, 10, ''], [10, 30, 'await', 'wait'], [30, 100, 'decodes for 70 ms']]],
      ['coroutine B', tone.b, [[10, 30, 'runs'], [30, 45, '', 'wait'], [45, 100, 'ready, but waits', 'hold'], [100, 120, 'runs']]],
    ]} ticks={[0, 30, 60, 90, 120]} unit="milliseconds" />
  </>;
}

function TwoBudgets() {
  const active = new Set([13, 37, 58, 82]);
  return <>
    <Mark x={8} y={18} anchor="start">10,000 connections</Mark>
    {Array.from({ length: 100 }, (_, k) => <circle key={k} cx={16 + (k % 10) * 12} cy={34 + Math.floor(k / 10) * 12} r="4" fill={active.has(k) ? tone.a : c.plot} fillOpacity={active.has(k) ? 0.9 : 1} stroke={active.has(k) ? tone.a : tone.rest} strokeWidth="1.2" />)}
    <Note x={70} y={166}>one dot is 100</Note><Note x={70} y={183}>filled: has data now</Note>
    <Arrow x1={134} y1={88} x2={160} y2={88} color={tone.a} />
    <Mark x={204} y={64}>short queue</Mark><Slots x={166} y={74} w={19} h={28} items={[1, 2, 3, 4].map(k => ({ v: '', tone: k > 2 ? tone.a : tone.rest, dash: k <= 2 }))} />
    <Arrow x1={246} y1={88} x2={272} y2={88} color={tone.a} />
    <Mark x={332} y={18}>8 CPU cores</Mark>{Array.from({ length: 8 }, (_, k) => <Slot key={k} x={278 + (k % 4) * 28} y={58 + Math.floor(k / 4) * 32} w={25} h={28} tone={tone.good} strong>{k + 1}</Slot>)}
    <Note x={332} y={146}>eight at once</Note>
  </>;
}

export default {
  'conc-concurrency-vs-parallelism': [124, WaitThenQueue],
  'process-and-threads': [204, ProcessAndThreads],
  'overlap-or-together': [182, OverlapOrTogether],
  'block-or-overlap': [198, BlockOrOverlap],
  'conc-scaling-laws-amdahl-gustafson': [226, SameBatch],
  'fixed-ceiling': [210, FixedCeiling],
  'larger-batch': [204, LargerBatch],
  'work-in-flight': [232, WorkInFlight],
  'conc-threads-virtual-coroutines': [160, CarrierTurns],
  'loop-turns': [148, LoopTurns],
  'two-budgets': [192, TwoBudgets],
};
