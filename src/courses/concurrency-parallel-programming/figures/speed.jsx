import React from 'react';
import { raceTrace } from '../labs/models.js';
import { Arrow, Cross, Label, Lanes, Mark, Note, Slot, Slots, Span, Tick, tone } from './parts.jsx';

function FourLanes() {
  const raw = [0, 20, 40, 60];
  return <>
    <Mark x={8} y={18} anchor="start">One value at a time: 4 instructions</Mark><Lanes x={8} w={384} y={26} end={4} lanes={[['', tone.a, raw.map((v, k) => [k, k + 1, `${v} → ${v * 0.5 + 270}`])]]} />
    <Mark x={8} y={86} anchor="start">Four lanes: 1 instruction</Mark><Slots x={8} y={96} w={54} items={raw.map(v => ({ v, tone: tone.a }))} /><Slot x={264} y={104} w={128} h={48} tone={tone.hold} strong mono={false}>× 0.5, then + 270</Slot><Slots x={8} y={146} w={54} items={raw.map(v => ({ v: v * 0.5 + 270, tone: tone.good, strong: true }))} />
    {raw.map((v, k) => <Arrow key={v} x1={35 + k * 54} y1={127} x2={35 + k * 54} y2={144} color={tone.hold} />)}<path d="M230 128H262" stroke={tone.hold} strokeWidth="2" strokeDasharray="4 3" />
  </>;
}

function TailOfTwo() {
  return <>
    <Mark x={8} y={18} anchor="start">18 readings, four lanes</Mark>{Array.from({ length: 5 }, (_, g) => <g key={g}><Slots x={8 + g * 78} y={30} w={17} h={30} items={[0, 1, 2, 3].map(k => g * 4 + k < 18 ? { v: '', tone: g < 4 ? tone.a : tone.hold, strong: true } : { v: '', tone: tone.rest, dash: true })} /><Note x={42 + g * 78} y={80}>{g < 4 ? 'full' : 'tail'}</Note></g>)}
    <Mark x={8} y={110} anchor="start">four full vectors cover 16</Mark><Mark x={392} y={110} anchor="end" color={tone.hold}>2 readings are left over</Mark>
  </>;
}

function RecordsOrArrays() {
  const rows = (y, items) => <Slots x={8} y={y} w={48} h={30} items={items} />;
  const temp = k => ({ v: `T${k}`, tone: tone.a, strong: true });
  const time = k => ({ v: `t${k}`, tone: tone.rest });
  const load = (y, text) => <g><path d={`M9 ${y}v6H199v-6`} fill="none" stroke={tone.hold} strokeWidth="2.4" /><Mark x={104} y={y + 23} color={tone.hold}>{text}</Mark></g>;
  return <>
    <Mark x={8} y={18} anchor="start">Array of records: temperature, time, …</Mark>{rows(28, [0, 1, 2, 3].flatMap(k => [temp(k), time(k)]))}{load(64, 'one load: 2 temperatures')}
    <Mark x={8} y={120} anchor="start">One array for each field</Mark>{rows(130, [0, 1, 2, 3].map(temp))}<Slots x={208} y={130} w={46} h={30} items={[0, 1, 2, 3].map(time)} />{load(166, 'one load: 4 temperatures')}
  </>;
}

const f = Math.fround;
const numbers = [1e8, 1, -1e8, 1];
const inOrder = numbers.reduce((sum, v) => f(sum + f(v)), 0);
const inLanes = f(f(f(numbers[0]) + f(numbers[2])) + f(f(numbers[1]) + f(numbers[3])));
function SumOrder() {
  const row = (y, items, w = 92) => <Slots x={8} y={y} w={w} gap={4} items={items} />;
  const names = ['100000000', '1', '−100000000', '1'];
  return <>
    <Mark x={8} y={18} anchor="start">Add these from left to right</Mark>{row(28, names.map((v, k) => ({ v, tone: k === 1 ? tone.bad : tone.a, strong: k === 1 })))}<Note x={150} y={78}>this 1 is rounded away</Note><Mark x={388} y={78} anchor="end" color={tone.bad}>{`total ${inOrder}`}</Mark>
    <Mark x={8} y={116} anchor="start">Add in two lanes, then join them</Mark>{row(126, [{ v: names[0], tone: tone.a }, { v: names[1], tone: tone.b }])}{row(160, [{ v: names[2], tone: tone.a }, { v: names[3], tone: tone.b }])}<Slots x={8} y={200} w={92} gap={4} items={[{ v: 0, tone: tone.a, strong: true }, { v: 2, tone: tone.b, strong: true }]} />
    <Arrow x1={204} y1={215} x2={300} y2={215} color={tone.good} /><Mark x={388} y={220} anchor="end" color={tone.good}>{`total ${inLanes}`}</Mark><Note x={298} y={150}>both ones survive</Note>
  </>;
}

function BranchMasks() {
  const lanes = Array.from({ length: 8 }, (_, k) => k);
  const row = (y, title, on, color) => <g key={title}><Mark x={8} y={y - 8} anchor="start">{title}</Mark><Slots x={8} y={y} w={48} h={28} items={lanes.map(k => on(k) ? { v: 'works', tone: color, strong: true, mono: false } : { v: 'idle', tone: tone.rest, dash: true, mono: false })} /></g>;
  const edge = k => k === 0 || k === 7;
  return <><Mark x={8} y={18} anchor="start">Eight lanes of one group, columns 0 to 7</Mark><Slots x={8} y={28} w={48} h={26} items={lanes.map(v => ({ v, tone: edge(v) ? tone.b : tone.a }))} />{row(88, 'First: the rule for inner columns', k => !edge(k), tone.a)}{row(150, 'Then: the rule for edge columns', edge, tone.b)}<Note x={200} y={200}>two passes, because the lanes disagree about the branch</Note></>;
}

function NeighbourColumns() {
  const cell = 25;
  const grid = (x, wanted, title, note) => <g key={title}><Mark x={x + 3.5 * cell} y={18}>{title}</Mark>{Array.from({ length: 28 }, (_, k) => { const row = Math.floor(k / 7); return <Slot key={k} x={x + (k % 7) * cell} y={28 + row * cell} w={cell} h={cell} tone={wanted.includes(k) ? tone.a : tone.rest} strong={wanted.includes(k)}>{wanted.includes(k) ? wanted.indexOf(k) : ''}</Slot>; })}{[...new Set(wanted.map(k => Math.floor(k / 7)))].map(row => <rect key={row} x={x - 2} y={26 + row * cell} width={7 * cell + 4} height={cell + 4} rx="3" fill="none" stroke={tone.hold} strokeWidth="2.4" />)}<Note x={x + 3.5 * cell} y={152}>{note}</Note></g>;
  return <>{grid(10, [8, 9, 10, 11], 'lanes take columns', 'one row of memory read')}{grid(215, [2, 9, 16, 23], 'lanes take rows', 'four rows of memory read')}</>;
}

function OldAndNewGrid() {
  const cell = 26;
  const grid = (x, mark, title) => <g key={title}><Mark x={x + 2.5 * cell} y={18}>{title}</Mark>{Array.from({ length: 25 }, (_, k) => { const m = mark(k % 5, Math.floor(k / 5)); return <Slot key={k} x={x + (k % 5) * cell} y={28 + Math.floor(k / 5) * cell} w={cell} h={cell} tone={m ?? tone.rest} strong={Boolean(m)} />; })}</g>;
  return <>{grid(14, (x, y) => Math.abs(x - 2) + Math.abs(y - 2) <= 1 ? tone.a : null, 'old grid: read')}<Arrow x1={152} y1={93} x2={240} y2={93} color={tone.good} width={2.6} /><Note x={196} y={78}>filter five</Note><Note x={196} y={116}>write one</Note>{grid(250, (x, y) => x === 2 && y === 2 ? tone.good : null, 'new grid: write')}<Note x={200} y={182}>no lane can read a cell that another has just changed</Note></>;
}

function WholeTrip() {
  const s = 52;
  const x = 58;
  return <>
    <Label x={x - 8} y={36} anchor="end" size={13}>CPU</Label><Span x={x} y={18} w={5 * s} color={tone.a}>filter 5 ms</Span><Mark x={x + 5 * s + 8} y={36} anchor="start">5.0 ms</Mark>
    <Label x={x - 8} y={86} anchor="end" size={13}>GPU</Label><Span x={x} y={68} w={3 * s - 2} color={tone.hold}>send 3 ms</Span><Span x={x + 3 * s} y={68} w={0.8 * s - 2} color={tone.good} strong>0.8</Span><Span x={x + 3.8 * s} y={68} w={2 * s - 2} color={tone.hold}>return 2 ms</Span>
    <Mark x={x + 5.8 * s} y={116} anchor="end">5.8 ms</Mark><Note x={x + 3.4 * s} y={116}>the kernel</Note><Note x={200} y={146}>the calculation is quick, the journey is not</Note>
  </>;
}

function EverySchedule() {
  const schedules = ['AABB', 'BBAA', 'ABAB', 'ABBA', 'BAAB', 'BABA'];
  return <>{schedules.map((s, k) => {
    const x = 8 + (k % 2) * 200;
    const y = 12 + Math.floor(k / 2) * 46;
    const { count } = raceTrace(s, false);
    return <g key={s}><Slots x={x} y={y} w={30} items={[...s].map(v => ({ v, tone: v === 'A' ? tone.a : tone.b, strong: true }))} />{count === 2 ? <Tick x={x + 138} y={y + 15} /> : <Cross x={x + 138} y={y + 15} />}<Mark x={x + 154} y={y + 20} anchor="start" color={count === 2 ? tone.good : tone.bad}>{count}</Mark></g>;
  })}<Note x={200} y={166}>each thread reads, then writes: 2 is the right count</Note></>;
}

function EveryOffer() {
  return <>
    <Mark x={48} y={18}>4 offered</Mark><Slots x={8} y={28} w={20} items={[1, 2, 3, 4].map(v => ({ v, tone: tone.a }))} /><Arrow x1={92} y1={43} x2={136} y2={43} color={tone.a} />
    <Mark x={176} y={18}>3 admitted</Mark><Slots x={142} y={28} w={22} items={[1, 2, 4].map(v => ({ v, tone: tone.a, strong: true }))} />
    <Arrow x1={212} y1={38} x2={262} y2={32} color={tone.good} /><Arrow x1={212} y1={50} x2={262} y2={80} color={tone.bad} /><Slots x={268} y={18} w={24} items={[1, 2].map(v => ({ v, tone: tone.good, strong: true }))} /><Note x={324} y={38} anchor="start">2 decoded</Note><Slot x={268} y={68} w={24} tone={tone.bad} strong>4</Slot><Note x={324} y={88} anchor="start">1 failed</Note>
    <path d="M114 46V108H136" fill="none" stroke={tone.hold} strokeWidth="2.2" /><Arrow x1={126} y1={108} x2={138} y2={108} color={tone.hold} /><Slot x={142} y={93} w={24} tone={tone.hold} strong>3</Slot><Note x={174} y={113} anchor="start">cancelled while waiting to enter</Note>
    <Mark x={200} y={150}>3 admitted = 2 + 1, and 4 offered = 3 + 1</Mark>
  </>;
}

function QuietRun() {
  const schedules = ['AABB', 'BBAA', 'ABAB', 'ABBA', 'BAAB', 'BABA'];
  return <>
    <Mark x={8} y={18} anchor="start">Possible orders of the four steps</Mark>
    {schedules.map((s, k) => { const ran = k < 2; const bad = raceTrace(s, false).count !== 2; return <g key={s}><Slot x={8 + k * 65} y={30} w={59} tone={ran ? tone.good : tone.rest} strong={ran} dash={!ran}>{s}</Slot>{bad && <Cross x={37 + k * 65} y={78} size={5} />}</g>; })}
    <path d="M8 68v6H132v-6" fill="none" stroke={tone.good} strokeWidth="2" /><Mark x={70} y={96} color={tone.good}>stress test ran these</Mark><Mark x={268} y={104} color={tone.bad}>these lose an update, and never ran</Mark>
  </>;
}

export default {
  'conc-simd-vectorization': [198, RecordsOrArrays],
  'four-lanes': [186, FourLanes],
  'tail-of-two': [120, TailOfTwo],
  'sum-order': [238, SumOrder],
  'conc-gpu-simt-architecture': [208, BranchMasks],
  'neighbour-columns': [162, NeighbourColumns],
  'old-and-new-grid': [192, OldAndNewGrid],
  'whole-trip': [156, WholeTrip],
  'conc-testing-sanitizers-determinism': [174, EverySchedule],
  'every-offer': [160, EveryOffer],
  'quiet-run': [116, QuietRun],
};
