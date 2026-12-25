import React from 'react';
import { modelGrowth } from '../labs/cost.js';
import { firstCopies, traceScan } from '../labs/scans.js';
import { collisionOperations, traceCollisions } from '../labs/collisions.js';
import { ringFrom } from '../labs/queues.js';
import { Arrow, Bar, c, Caret, Cross, Curve, FigurePlot, Label, Mark, Note, samples, Slot, Slots, Tick, tone, Wire } from './parts.jsx';

const batch = [18, 23, 18];

function ThreeRules() {
  const rules = [['keep the first copy', firstCopies(batch)], ['keep only keys seen once', batch.filter(v => batch.filter(w => w === v).length === 1)], ['reject a batch with repeats', null]];
  return <>
    <Mark x={62} y={18}>the batch</Mark><Slots x={11} y={78} items={batch.map((v, k) => k === 1 ? v : { v, tone: tone.now })} />
    {rules.map(([rule, output], k) => { const y = 30 + 62 * k; return <g key={rule}>
      <Arrow x1={122} y1={93} x2={182} y2={y + 15} color={tone.rest} /><Mark x={192} y={y - 5} anchor="start">{rule}</Mark>
      {output ? <Slots x={192} y={y + 2} items={output.map(v => ({ v, tone: tone.done }))} /> : <><Slot x={192} y={y + 2} w={102} dash tone={tone.wrong}>no output</Slot><Cross x={314} y={y + 17} /></>}</g>; })}
  </>;
}

function SeenList() {
  const steps = traceScan(batch, 'correct').slice(1);
  return steps.map(({ index, output }, k) => { const y = 26 + k * 62; const repeat = k === 2; return <g key={k}>
    <Slots x={10} y={y} items={batch.map((v, i) => ({ v, tone: i === k ? tone.now : i < k ? tone.rest : tone.data, strong: i === k }))} />
    <Arrow x1={118} y1={y + 15} x2={158} y2={y + 15} color={tone.now} />
    <Slots x={166} y={y} items={output.map((v, i) => ({ v, tone: tone.aid, strong: repeat ? v === batch[k] : i === output.length - 1 }))} />
    <Mark x={246} y={y + 12} anchor="start">{`record ${index}: ${batch[k]}`}</Mark><Note x={246} y={y + 29} anchor="start">{repeat ? 'on the list, drop it' : 'new, add it'}</Note></g>; }).concat(
    <g key="heads"><Note x={61} y={18}>batch</Note><Note x={200} y={18}>seen list</Note></g>);
}

function TwoKindsOfEvidence() {
  const tests = [[60, 70], [92, 108], [128, 62], [142, 128], [76, 138]];
  const box = (x, fill) => <rect x={x} y="36" width="170" height="124" rx="6" fill={fill ? tone.done : c.plot} fillOpacity={fill ? 0.25 : 1} stroke={fill ? tone.done : tone.rest} strokeWidth="1.8" />;
  return <>{box(16, false)}{box(214, true)}<Mark x={101} y={22}>five tests pass</Mark><Mark x={299} y={22}>one argument covers all</Mark>
    {tests.map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="9" fill={tone.done} fillOpacity=".25" stroke={tone.done} strokeWidth="1.8" /><Tick x={x} y={y} size={4} /></g>)}
    <circle cx="160" cy="92" r="7" fill="none" stroke={tone.wrong} strokeWidth="2.2" strokeDasharray="3 2" /><Note x={101} y={180}>an untried input can still fail</Note><Note x={299} y={180}>every accepted input</Note></>;
}

function ContractEdges() {
  const rows = [[8, 8, 3], [5], []];
  const names = ['repeats', 'one record', 'empty batch'];
  return <><Note x={128} y={18}>input the caller supplies</Note><Note x={320} y={18}>promised output</Note>
    {rows.map((input, k) => { const y = 30 + k * 48; const output = firstCopies(input); return <g key={k}><Mark x={8} y={y + 20} anchor="start">{names[k]}</Mark>
      {input.length ? <Slots x={100} y={y} items={input} /> : <Slot x={100} y={y} dash tone={tone.rest} w={34} />}<Arrow x1={216} y1={y + 15} x2={262} y2={y + 15} color={tone.rest} />
      {output.length ? <Slots x={274} y={y} items={output.map(v => ({ v, tone: tone.done }))} /> : <Slot x={274} y={y} dash tone={tone.done} w={34} />}</g>; })}
    <Note x={200} y={186}>dashed: a list with nothing in it</Note></>;
}

const eights = [8, 8, 3];
function InvariantHolds() {
  return traceScan(eights, 'correct').map(({ index, output }, k) => { const y = 34 + k * 44; return <g key={k}>
    {k === 0 && <><Note x={63} y={20}>records read so far</Note><Note x={200} y={20}>output</Note></>}
    <Slots x={12} y={y} items={eights.map((v, i) => ({ v, tone: i < index ? tone.now : tone.data, strong: i < index }))} />
    {output.length ? <Slots x={166} y={y} items={output.map(v => ({ v, tone: tone.done }))} /> : <Slot x={166} y={y} dash tone={tone.done} />}
    <Mark x={254} y={y + 20} anchor="start">{`i = ${index}`}</Mark><Tick x={312} y={y + 15} /><Note x={326} y={y + 20} anchor="start">holds</Note></g>; });
}

function WorkLeft() {
  const steps = traceScan(eights, 'correct');
  return <>{steps.map(({ left }, k) => <g key={k}><Bar x={48 + k * 82} base={146} w={46} h={left * 32} color={tone.now} /><Label x={71 + k * 82} y={138 - left * 32} mono>{left}</Label><Note x={71 + k * 82} y={166}>{`i = ${k}`}</Note></g>)}
    <Wire d="M30 146H376" /><Mark x={30} y={22} anchor="start">records left, n − i</Mark><Note x={318} y={104}>zero: the scan stops</Note></>;
}

function TwoCounters() {
  const steps = traceScan(batch, 'correct');
  return <><Note x={214} y={18}>comparisons</Note><Note x={330} y={18}>writes</Note>
    {steps.slice(1).map((step, k) => { const y = 28 + k * 46; const compared = step.comparisons - steps[k].comparisons; const wrote = step.output.length - steps[k].output.length; return <g key={k}>
      <Slot x={12} y={y} tone={tone.now} strong>{batch[k]}</Slot><Note x={58} y={y + 20} anchor="start">{`arrival ${k + 1}`}</Note>
      {Array.from({ length: compared }, (_, i) => <rect key={i} x={204 + i * 24} y={y + 5} width="20" height="20" rx="3" fill={tone.now} fillOpacity=".4" stroke={tone.now} />)}
      {!compared && <Note x={214} y={y + 20}>none</Note>}
      {wrote ? <rect x="320" y={y + 5} width="20" height="20" rx="3" fill={tone.done} fillOpacity=".4" stroke={tone.done} /> : <Note x={330} y={y + 20}>none</Note>}</g>; })}
    <Mark x={130} y={184} anchor="end">whole batch</Mark><Mark x={214} y={184}>{steps.at(-1).comparisons}</Mark><Mark x={330} y={184}>{steps.at(-1).output.length}</Mark></>;
}

function Triangle() {
  const n = 8, s = 19;
  return <>{Array.from({ length: n }, (_, row) => <g key={row}><Label x={30} y={40 + row * s} size={13} mono tone={c.muted}>{row + 1}</Label>
    {Array.from({ length: row }, (_, col) => <rect key={col} x={48 + col * s} y={27 + row * s} width={s - 3} height={s - 3} rx="2" fill={tone.now} fillOpacity=".4" stroke={tone.now} />)}</g>)}
    <Note x={8} y={16} anchor="start">arrival, and one square for each comparison</Note>
    {[0, 1, 2, 3].map(k => <g key={k}><Mark x={236} y={70 + k * 22} anchor="start" mono>{`${k} + ${7 - k} = 7`}</Mark></g>)}<Wire d="M234 146H330" /><Mark x={236} y={166} anchor="start" mono>4 × 7 = 28</Mark></>;
}

function Halvings() {
  return [8, 4, 2, 1].map((size, k) => <g key={size}><Slots x={16} y={20 + k * 46} w={26} h={26} items={Array.from({ length: 8 }, (_, i) => i < size ? { tone: size === 1 ? tone.done : tone.data } : { tone: tone.rest, dash: true })} />
    <Mark x={240} y={38 + k * 46} anchor="start">{`${size} ${size === 1 ? 'candidate' : 'candidates'}`}</Mark>
    {k > 0 && <><Arrow x1={352} y1={k * 46 - 8} x2={352} y2={34 + k * 46} color={tone.now} /><Mark x={364} y={18 + k * 46} anchor="start" color={tone.now}>{k}</Mark></>}</g>);
}

function BestAndWorst() {
  const row = (y, hit, text) => <g key={y}><Slots x={14} y={y} w={30} items={Array.from({ length: 9 }, (_, i) => ({ v: i === hit ? '★' : '', tone: i < hit ? tone.now : i === hit ? tone.done : tone.rest, strong: i <= hit, dash: i > hit }))} /><Mark x={296} y={y + 20} anchor="start">{text}</Mark></g>;
  return <><Note x={14} y={18} anchor="start">nine records, and the star is the one wanted</Note>{row(30, 0, 'best: 1')}{row(74, 4, 'middle: 5')}{row(118, 8, 'worst: 9')}<Note x={14} y={174} anchor="start">All places equally likely: 5 on average</Note></>;
}

function Squeeze() {
  return <FigurePlot x={52} y={30} w={318} h={150} xDomain={[0, 10]} yDomain={[0, 32]} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[0, 10, 20, 30]} xLabel="Records, n" yLabel="Comparisons">{(px, py) => <>
    <Curve points={[[1, 3], [10, 30]]} px={px} py={py} tone={tone.extra} dash="6 4" /><Curve points={[[0, 0], [10, 20]]} px={px} py={py} tone={tone.aid} dash="2 5" /><Curve points={[[0, 1], [10, 21]]} px={px} py={py} tone={tone.now} width={3} />
    <Mark x={px(6.2)} y={py(24)} color={tone.extra} anchor="end">3n, above</Mark><Mark x={px(9.8)} y={py(12.6)} color={tone.aid} anchor="end">2n, below</Mark><Mark x={px(3.6)} y={py(14.6)} color={tone.now} anchor="end">2n + 1</Mark><path d={`M${px(3.65)} ${py(13.8)}L${px(5.4)} ${py(12.2)}`} stroke={tone.now} strokeWidth="1.2" /></>}</FigurePlot>;
}

function GrowthCurves() {
  const at = n => modelGrowth(n);
  const steps = Array.from({ length: 17 }, (_, n) => n).slice(1);
  return <FigurePlot x={52} y={30} w={318} h={160} xDomain={[0, 16]} yDomain={[0, 125]} xTicks={[0, 4, 8, 12, 16]} yTicks={[0, 40, 80, 120]} xLabel="Records" yLabel="Comparisons">{(px, py) => <>
    <Curve points={samples(n => n * (n - 1) / 2, 1, 16)} px={px} py={py} tone={tone.now} width={3} /><Curve points={steps.map(n => [n, at(n).linear])} px={px} py={py} tone={tone.data} dash="7 4" /><Curve points={steps.map(n => [n, at(n).halvings])} px={px} py={py} tone={tone.aid} dash="2 5" />
    {[8, 16].map(n => <circle key={n} cx={px(n)} cy={py(at(n).triangular)} r="4.5" fill={tone.now} />)}
    <Mark x={px(7.6)} y={py(38)} anchor="end" color={tone.now}>8 records: 28</Mark><Mark x={px(15.3)} y={py(113)} anchor="end" color={tone.now}>16 records: 120</Mark><path d={`M${px(0.6)} 48h24`} stroke={tone.data} strokeWidth="2.4" strokeDasharray="7 4" /><Mark x={px(0.6) + 32} y={52} anchor="start" color={tone.data}>one scan: 8, then 16</Mark><path d={`M${px(0.6)} 70h24`} stroke={tone.aid} strokeWidth="2.4" strokeDasharray="2 5" /><Mark x={px(0.6) + 32} y={74} anchor="start" color={tone.aid}>halving: 3, then 4</Mark></>}</FigurePlot>;
}

function UndoAndQueue() {
  const items = ['1', '2', '3'];
  return <><Mark x={96} y={18}>undo button</Mark>{items.map((v, k) => <Slot key={v} x={60} y={136 - k * 34} w={72} h={32} tone={k === 2 ? tone.now : tone.data} strong={k === 2}>{v}</Slot>)}<Arrow x1={140} y1={84} x2={182} y2={54} color={tone.now} width={2.6} /><Note x={96} y={192}>the newest leaves first</Note>
    <Mark x={298} y={18}>work queue</Mark><Slots x={246} y={86} w={36} h={34} items={['3', '2', { v: '1', tone: tone.now, strong: true }]} /><Arrow x1={362} y1={103} x2={392} y2={103} color={tone.now} width={2.6} /><Arrow x1={212} y1={103} x2={242} y2={103} color={tone.rest} /><Note x={300} y={148}>the oldest leaves first</Note></>;
}

function TwoLayouts() {
  return <><Mark x={8} y={18} anchor="start">The queue 7, 8, 9 in a ring of slots</Mark><Slots x={24} y={32} w={44} indices items={[{ v: 9 }, { v: '', dash: true, tone: tone.rest }, { v: 7 }, { v: 8 }]} /><Caret x={134} y={82} tone={tone.aid}>front</Caret><Note x={222} y={50} anchor="start">one block, one spare slot</Note><Note x={222} y={68} anchor="start">the end wraps to slot 0</Note>
    <Mark x={8} y={140} anchor="start">The same queue as a chain</Mark>{[[24, 154, 7], [156, 176, 8], [288, 150, 9]].map(([x, y, v], k, all) => <g key={v}><Slot x={x} y={y} w={34}>{v}</Slot><Slot x={x + 34} y={y} w={22} tone={tone.aid}>{k < 2 ? '•' : ''}</Slot>{k < 2 && <Arrow x1={x + 46} y1={y + 15} x2={all[k + 1][0] - 2} y2={all[k + 1][1] + 15} color={tone.aid} />}</g>)}<Note x={200} y={226}>each record can sit anywhere and stores a link</Note></>;
}

function JumpOrWalk() {
  const spots = [[16, 118], [92, 152], [168, 118], [244, 152], [320, 118]];
  return <><Mark x={8} y={18} anchor="start">Array: slot 3 is at 100 + 3 × 8 = 124</Mark><Slots x={16} y={30} w={60} items={['a', 'b', 'c', { v: 'd', tone: tone.now, strong: true }, 'e']} />{[0, 1, 2, 3, 4].map(k => <Note key={k} x={46 + k * 60} y={76}>{100 + k * 8}</Note>)}
    <Mark x={8} y={106} anchor="start">List: three links to walk</Mark>{spots.map(([x, y], k) => <g key={k}><Slot x={x} y={y} w={30} tone={k === 3 ? tone.now : tone.data} strong={k === 3}>{'abcde'[k]}</Slot><Slot x={x + 30} y={y} w={18} tone={tone.aid} />{k < 4 && <><Arrow x1={x + 39} y1={y + 15} x2={spots[k + 1][0] - 2} y2={spots[k + 1][1] + 15} color={k < 3 ? tone.now : tone.aid} width={k < 3 ? 2.6 : 1.6} />{k < 3 && <Mark x={x + (k % 2 ? 54 : 70)} y={y + (k % 2 ? -10 : 22)} color={tone.now}>{k + 1}</Mark>}</>}</g>)}</>;
}

function RingWrap() {
  const ring = ringFrom(4, 3, 2);
  const [cx, cy, r] = [108, 108, 62];
  const at = k => [cx + r * Math.sin(k * Math.PI / 2 + Math.PI / 4), cy - r * Math.cos(k * Math.PI / 2 + Math.PI / 4)];
  return <><circle cx={cx} cy={cy} r={r} fill="none" stroke={tone.rest} strokeWidth="1.6" strokeDasharray="4 4" />
    {ring.slots.map((v, k) => { const [x, y] = at(k); const next = k === 1; return <g key={k}><Slot x={x - 21} y={y - 18} w={42} h={36} tone={v ? tone.data : next ? tone.now : tone.rest} strong={k === 3} dash={!v}>{v ? `#${v}` : ''}</Slot><Label x={cx + (x - cx) * 0.4} y={cy + (y - cy) * 0.4 + 5} size={13} mono tone={c.muted}>{k}</Label></g>; })}
    <Mark x={62} y={28} color={tone.aid}>front, slot 3</Mark><Mark x={158} y={196} color={tone.now}>next goes here</Mark>
    <Mark x={226} y={74} anchor="start">front 3, length 2</Mark><Mark x={226} y={100} anchor="start" mono>3 + 2 = 5</Mark><Mark x={226} y={124} anchor="start" mono>5 mod 4 = 1</Mark><Note x={226} y={150} anchor="start">four slots, so 5</Note><Note x={226} y={167} anchor="start">wraps round to 1</Note></>;
}

function Endpoints() {
  const row = (y, name, left, right) => <g key={name}><Mark x={8} y={y + 20} anchor="start">{name}</Mark><Slots x={150} y={y} w={34} items={['1', '2', '3']} />
    {left === 'out' && <Arrow x1={144} y1={y + 15} x2={100} y2={y + 15} color={tone.now} width={2.4} />}{left === 'both' && <><Arrow x1={144} y1={y + 9} x2={100} y2={y + 9} color={tone.now} width={2.4} /><Arrow x1={100} y1={y + 22} x2={146} y2={y + 22} color={tone.data} /></>}
    {right === 'in' && <Arrow x1={304} y1={y + 15} x2={258} y2={y + 15} color={tone.data} />}{right === 'both' && <><Arrow x1={258} y1={y + 9} x2={304} y2={y + 9} color={tone.now} width={2.4} /><Arrow x1={304} y1={y + 22} x2={256} y2={y + 22} color={tone.data} /></>}</g>;
  return <>{row(30, 'stack', null, 'both')}{row(78, 'queue', 'out', 'in')}{row(126, 'deque', 'both', 'both')}<Note x={200} y={18}>1 arrived first, 3 arrived last</Note><Mark x={324} y={62} anchor="start" color={tone.now}>leaves</Mark><Mark x={324} y={98} anchor="start" color={tone.data}>arrives</Mark></>;
}

function KeyToSlot() {
  const keys = [4, 9, 14];
  return <>{keys.map((key, k) => <g key={key}><Slot x={14} y={28 + k * 48} tone={tone.now}>{key}</Slot><Mark x={62} y={48 + k * 48} anchor="start" mono>{`${key} mod 5 = 4`}</Mark><Arrow x1={176} y1={43 + k * 48} x2={266} y2={43 + 4 * 34 - 4 + (k - 1) * 8} color={tone.now} /></g>)}
    {[0, 1, 2, 3, 4].map(k => <g key={k}><Slot x={272} y={24 + k * 34} w={56} h={32} tone={k === 4 ? tone.wrong : tone.rest} strong={k === 4} dash={k !== 4}>{k === 4 ? '3 keys' : ''}</Slot><Label x={346} y={45 + k * 34} size={13} mono tone={c.muted}>{k}</Label></g>)}<Note x={300} y={16}>slots</Note></>;
}

function ProbeAndChain() {
  const ops = collisionOperations('collision', 5).slice(0, 3);
  const probe = traceCollisions('linear', 5, ops).at(-1);
  const chain = traceCollisions('chaining', 5, ops).at(-1);
  return <><Mark x={8} y={18} anchor="start">Chaining: slot 4 holds a list</Mark>{[0, 1, 2, 3, 4].map(k => <g key={k}><Slot x={24} y={28 + k * 28} w={34} h={26} tone={chain.slots[k].length ? tone.aid : tone.rest} dash={!chain.slots[k].length} /><Label x={14} y={46 + k * 28} size={13} mono tone={c.muted}>{k}</Label>
      {chain.slots[k].map((v, i) => <g key={v}><Arrow x1={i ? 60 + i * 36 : 41} y1={41 + k * 28} x2={72 + i * 36} y2={41 + k * 28} color={tone.aid} /><Slot x={72 + i * 36} y={28 + k * 28} w={24} h={26} size={13}>{v}</Slot></g>)}</g>)}
    <Mark x={214} y={18} anchor="start">Probing: try the next slot</Mark>{probe.slots.map((v, k) => <g key={k}><Slot x={250} y={28 + k * 28} w={44} h={26} tone={v === null ? tone.rest : tone.data} dash={v === null}>{v}</Slot><Label x={238} y={46 + k * 28} size={13} mono tone={c.muted}>{k}</Label></g>)}
    <path d="M298 153C346 150 346 44 300 42M298 38C322 42 322 62 300 66" fill="none" stroke={tone.now} strokeWidth="2" /><path d="M300 42l9 -5v10ZM300 69l9 -5v10Z" fill={tone.now} /><Note x={346} y={104} anchor="start">14 ends</Note><Note x={346} y={121} anchor="start">in slot 1</Note></>;
}

function Tombstone() {
  const steps = traceCollisions('linear', 5, collisionOperations('collision', 5));
  const strip = (y, slots, bad) => <Slots x={70} y={y} w={50} indices items={slots.map((v, k) => v === 'Deleted' ? (bad ? { v: '', dash: true, tone: tone.rest } : { v: '†', tone: tone.extra, strong: true }) : v === null ? { v: '', dash: true, tone: tone.rest } : { v, tone: v === 14 ? tone.done : tone.data })} />;
  return <><Mark x={8} y={20} anchor="start">Slot 0 marked as deleted: 4, 0, 1, found</Mark>{strip(62, steps[4].slots, false)}<path d="M296 58C286 34 104 34 96 56" fill="none" stroke={tone.now} strokeWidth="2.2" /><path d="M95 61l-5 -10h11Z" fill={tone.now} /><path d="M104 60Q120 44 136 54" fill="none" stroke={tone.now} strokeWidth="2.2" /><path d="M142 60l-10 -3l6 -8Z" fill={tone.now} />
    <Mark x={8} y={138} anchor="start">Slot 0 simply emptied: stops at 0, a false miss</Mark>{strip(180, steps[4].slots, true)}<path d="M296 176C286 152 104 152 96 174" fill="none" stroke={tone.now} strokeWidth="2.2" /><path d="M95 179l-5 -10h11Z" fill={tone.now} /><Cross x={95} y={195} /></>;
}

function CrowdedChain() {
  const chain = (x0, sizes, name) => <g key={name}><Mark x={x0 + 70} y={18}>{name}</Mark>{sizes.map((size, k) => <g key={k}><Label x={x0 + 2} y={44 + k * 26} size={13} mono tone={c.muted}>{k}</Label>{Array.from({ length: size }, (_, i) => <rect key={i} x={x0 + 14 + i * 14} y={32 + k * 26} width="11" height="16" rx="2" fill={size > 5 ? tone.wrong : tone.data} fillOpacity=".4" stroke={size > 5 ? tone.wrong : tone.data} />)}</g>)}</g>;
  return <>{chain(14, [2, 2, 2, 2, 2], 'spread evenly')}{chain(216, [0, 0, 0, 0, 10], 'one hot slot')}<Note x={84} y={180}>longest search: 2</Note><Note x={286} y={180}>longest search: 10</Note><Note x={200} y={204}>ten keys in five slots both times, so the load is 2</Note></>;
}

const appends = Array.from({ length: 9 }, (_, k) => modelGrowth(k + 1));
function AppendBars() {
  return <><Mark x={8} y={18} anchor="start">Records written by each append</Mark>{appends.map((state, k) => { const [x, u] = [24 + k * 40, 14]; return <g key={k}><Bar x={x} base={176} h={u} color={tone.data} w={26} />{state.lastCopies > 0 && <Bar x={x} base={176 - u} h={state.lastCopies * u} color={tone.extra} w={26} />}<Label x={x + 13} y={168 - u - state.lastCopies * u} size={13} mono>{state.lastCopies + 1}</Label><Note x={x + 13} y={194}>{k + 1}</Note></g>; })}
    <Wire d="M16 176H384" /><rect x="150" y="40" width="14" height="12" fill={tone.extra} fillOpacity=".35" stroke={tone.extra} /><Mark x={170} y={51} anchor="start">copied</Mark><rect x="236" y="40" width="14" height="12" fill={tone.data} fillOpacity=".35" stroke={tone.data} /><Mark x={256} y={51} anchor="start">new</Mark></>;
}

function TotalWrites() {
  const points = Array.from({ length: 33 }, (_, n) => [n, modelGrowth(n).writes]);
  const stairs = points.flatMap(([n, w], k) => k ? [[n, points[k - 1][1]], [n, w]] : [[n, w]]);
  return <FigurePlot x={52} y={30} w={318} h={150} xDomain={[0, 32]} yDomain={[0, 107]} xTicks={[0, 8, 16, 24, 32]} yTicks={[0, 50, 100]} xLabel="Appends so far" yLabel="Records written in total">{(px, py) => <>
    <Curve points={[[0, 0], [32, 96]]} px={px} py={py} tone={tone.extra} dash="6 4" /><Curve points={stairs} px={px} py={py} tone={tone.now} width={2.8} /><Mark x={px(18.6)} y={py(76)} anchor="end" color={tone.extra}>3 for each append</Mark><Mark x={px(31.5)} y={py(26)} anchor="end" color={tone.now}>what was written</Mark></>}</FigurePlot>;
}

/** Capacity after each operation when the array shrinks at `share` of its capacity. */
function thrash(share) {
  let [size, room, copies] = [8, 8, 0];
  return ['+', '−', '+', '−', '+', '−'].map(op => {
    size += op === '+' ? 1 : -1;
    let copied = 0;
    if (size > room) { copied = size - 1; room *= 2; } else if (size <= room * share) { copied = size; room /= 2; }
    copies += copied;
    return { op, copied, room, copies };
  });
}
function ShrinkGap() {
  const row = (y, share, name) => { const steps = thrash(share); return <g key={name}><Mark x={8} y={y - 8} anchor="start">{name}</Mark>{steps.map((s, k) => <g key={k}><Slot x={12 + k * 44} y={y} w={40} h={34} tone={s.copied ? tone.extra : tone.rest} strong={s.copied > 0}>{s.copied || '0'}</Slot><Note x={32 + k * 44} y={y + 51}>{s.op === '+' ? 'add' : 'drop'}</Note></g>)}<Mark x={284} y={y + 22} anchor="start">{`${steps.at(-1).copies} copies`}</Mark></g>; };
  return <><Note x={8} y={18} anchor="start">Eight records in eight slots. Copies at each step:</Note>{row(52, 0.5, 'Shrink at half full')}{row(142, 0.25, 'Shrink at a quarter full')}</>;
}

export { thrash };

export default {
  'algorithms-in-practice': [200, ThreeRules],
  'seen-list': [196, SeenList],
  'two-kinds-of-evidence': [192, TwoKindsOfEvidence],
  'contract-edges': [196, ContractEdges],
  'contracts-and-invariants': [208, InvariantHolds],
  'work-left': [178, WorkLeft],
  'two-counters': [196, TwoCounters],
  'counting-operations': [186, Triangle],
  halvings: [192, Halvings],
  'growth-and-inputs': [188, BestAndWorst],
  squeeze: [228, Squeeze],
  'growth-curves': [238, GrowthCurves],
  'choosing-a-container': [204, UndoAndQueue],
  'two-layouts': [236, TwoLayouts],
  'jump-or-walk': [196, JumpOrWalk],
  'end-rules': [170, Endpoints],
  'sequences-and-deques': [206, RingWrap],
  'key-to-slot': [200, KeyToSlot],
  'hash-tables': [180, ProbeAndChain],
  tombstone: [236, Tombstone],
  'crowded-chain': [214, CrowdedChain],
  'amortised-capacity': [204, AppendBars],
  'total-writes': [228, TotalWrites],
  'shrink-gap': [204, ShrinkGap],
};
