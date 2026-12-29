import React from 'react';
import { traceBounds } from '../labs/bounds.js';
import { decisionItems, traceDecisions } from '../labs/decisions.js';
import { traceWindow } from '../labs/scans.js';
import { Arrow, c, Cross, Knot, Label, Link, Mark, Note, Slot, Slots, tone, Wire } from './parts.jsx';

/** Jobs drawn against one clock. A job is { name, from, to, value, tone }. */
function Jobs({ x = 60, y, w = 300, hours, rows, row = 32, ticks = true }) {
  const px = t => x + t * w / hours;
  const base = y + rows.length * row;
  return <>{ticks && Array.from({ length: hours + 1 }, (_, t) => <g key={t}><path d={`M${px(t)} ${y - 4}V${base}`} stroke={c.grid} strokeWidth="1.3" /><Label x={px(t)} y={base + 17} size={13} mono tone={c.muted}>{t}</Label></g>)}
    {rows.map((jobs, r) => jobs.map(job => <Slot key={job.name} x={px(job.from) + 1} y={y + r * row} w={px(job.to) - px(job.from) - 2} h={26} mono={false} tone={job.tone ?? tone.data} strong={job.strong} dash={job.dash}>{job.text ?? job.name}</Slot>))}</>;
}

function TwoRules() {
  return <><Mark x={8} y={20} anchor="start">Most jobs wins</Mark><Jobs y={34} hours={6} rows={[[{ name: 'A', from: 0, to: 2, tone: tone.done, strong: true, text: 'survey' }, { name: 'B', from: 2, to: 4, tone: tone.done, strong: true, text: 'test' }, { name: 'C', from: 4, to: 6, tone: tone.done, strong: true, text: 'scan' }], [{ name: 'D', from: 0, to: 6, tone: tone.rest, dash: true, text: 'long exposure' }]]} ticks={false} />
    <Mark x={8} y={122} anchor="start">Most scientific value wins</Mark><Jobs y={136} hours={6} rows={[[{ name: 'A', from: 0, to: 2, tone: tone.rest, dash: true, text: '1 point' }, { name: 'B', from: 2, to: 4, tone: tone.rest, dash: true, text: '1 point' }, { name: 'C', from: 4, to: 6, tone: tone.rest, dash: true, text: '1 point' }], [{ name: 'D', from: 0, to: 6, tone: tone.done, strong: true, text: '9 points' }]]} /></>;
}

function SameFuture() {
  return <><Slot x={14} y={30} w={128} mono={false} tone={tone.data}>A then B: 5 hours</Slot><Slot x={14} y={118} w={128} mono={false} tone={tone.data}>C alone: 5 hours</Slot><Arrow x1={146} y1={46} x2={196} y2={78} color={tone.now} /><Arrow x1={146} y1={132} x2={196} y2={100} color={tone.now} /><Slot x={200} y={66} w={88} h={46} mono={false} tone={tone.aid} strong>3 hours left</Slot><Arrow x1={292} y1={89} x2={324} y2={89} color={tone.done} /><Slot x={328} y={66} w={66} h={46} mono={false} tone={tone.done} strong /><Mark x={361} y={86}>one best</Mark><Mark x={361} y={103}>answer</Mark><Note x={244} y={136}>worked out once,</Note><Note x={244} y={153}>used by both plans</Note></>;
}

function SortedPair() {
  const values = [1, 3, 4, 7, 9, 12];
  const row = (y, l, r, note) => <g key={y}><Slots x={14} y={y} w={38} items={values.map((v, k) => ({ v, tone: k === l || k === r ? tone.now : tone.rest, strong: k === l || k === r, dash: k < l || k > r }))} /><Mark x={256} y={y + 13} anchor="start">{`${values[l]} + ${values[r]} = ${values[l] + values[r]}`}</Mark><Note x={256} y={y + 30} anchor="start">{note}</Note></g>;
  return <><Note x={8} y={18} anchor="start">Which two add up to 11?</Note>{row(30, 0, 5, 'too large: drop 12')}{row(76, 0, 4, 'too small: drop 1')}{row(122, 1, 4, 'too large: drop 9')}{row(168, 1, 3, 'too small: drop 3')}{row(214, 2, 3, 'found')}</>;
}

const samples = [2, 1, 4, 1];
function WindowMoves() {
  const steps = traceWindow(samples, 5).filter((_, k) => k > 1);
  return <><Note x={8} y={18} anchor="start">Keep the total at 5 or less</Note>{steps.map(({ left, right, sum }, k) => { const y = 30 + k * 42; const over = sum > 5; return <g key={k}><Slots x={20} y={y} w={44} items={samples.map((v, i) => ({ v, tone: i >= left && i < right ? over ? tone.wrong : tone.done : tone.rest, strong: i >= left && i < right, dash: i < left }))} /><Mark x={212} y={y + 20} anchor="start">{`total ${sum}`}</Mark><Note x={280} y={y + 20} anchor="start">{over ? 'too much' : k === 0 ? 'fits' : k === steps.length - 1 ? 'fits again' : 'fits'}</Note></g>; })}</>;
}

function RescuedLater() {
  return <><Mark x={8} y={20} anchor="start">Drop 6 as soon as the total passes 5</Mark><Slots x={20} y={32} w={52} items={[{ v: 6, tone: tone.wrong, dash: true }, { v: '−2', tone: tone.done, strong: true }]} /><Note x={140} y={52} anchor="start">window of 1</Note><Mark x={8} y={96} anchor="start">Wait: the next sample lowers the total</Mark><Slots x={20} y={108} w={52} items={[{ v: 6, tone: tone.done, strong: true }, { v: '−2', tone: tone.done, strong: true }]} /><Mark x={140} y={128} anchor="start">6 − 2 = 4, a window of 2</Mark></>;
}

function SwapFirst() {
  return <><Mark x={8} y={20} anchor="start">some best plan</Mark><Jobs x={20} y={30} w={360} hours={9} rows={[[{ name: 'x', from: 0, to: 4, tone: tone.now, strong: true, text: 'its first job' }, { name: 'y', from: 5, to: 7, text: 'rest' }, { name: 'z', from: 7, to: 9, text: 'rest' }]]} ticks={false} /><Arrow x1={100} y1={60} x2={78} y2={92} color={tone.now} width={2.4} /><Mark x={190} y={82} anchor="start" color={tone.now}>swap in the earliest finisher</Mark>
    <Jobs x={20} y={96} w={360} hours={9} rows={[[{ name: 'x', from: 0.5, to: 2.8, tone: tone.done, strong: true, text: 'earliest' }, { name: 'y', from: 5, to: 7, text: 'rest' }, { name: 'z', from: 7, to: 9, text: 'rest' }]]} ticks={false} /><path d="M132 100V146M180 64V146" stroke={tone.rest} strokeDasharray="4 4" /><Note x={200} y={166}>it ends no later, so the rest still fits: same count</Note></>;
}

const triangle = { A: [50, 136], B: [130, 36], C: [210, 136] };
function SafeEdge() {
  const spots = { A: [44, 60], B: [44, 140], C: [130, 100], D: [270, 60], E: [270, 140], F: [356, 100] };
  const edge = (a, b, w, colour, at = 0.5, off = -12) => <Link key={a + b} from={spots[a]} to={spots[b]} plain label={w} tone={colour ?? c.axis} width={colour ? 4 : 1.8} at={at} off={off} />;
  return <><path d="M200 20V180" stroke={tone.extra} strokeWidth="2.6" strokeDasharray="7 5" /><Mark x={200} y={14} color={tone.extra}>cut</Mark>{edge('A', 'B', undefined, tone.done)}{edge('A', 'C', undefined, tone.done)}{edge('D', 'F', undefined, tone.done)}{edge('A', 'D', 7, null, 0.36)}{edge('C', 'D', 3, tone.now, 0.3)}{edge('C', 'E', 5, null, 0.3, 13)}{edge('B', 'E', 8, null, 0.36, 13)}{Object.entries(spots).map(([name, [x, y]]) => <Knot key={name} x={x} y={y}>{name}</Knot>)}<Mark x={200} y={196}>of the four links that cross, 3 is the cheapest</Mark></>;
}

function TreeNotPath() {
  const line = (dx, a, b, w, colour) => <Link key={a + b + dx} from={[triangle[a][0] + dx, triangle[a][1]]} to={[triangle[b][0] + dx, triangle[b][1]]} plain tone={colour ?? c.axis} width={colour ? 4 : 1.8} dash={colour ? undefined : '5 4'} label={w} off={a === 'A' && b === 'C' ? 14 : -13} />;
  const dots = dx => Object.entries(triangle).map(([name, [x, y]]) => <Knot key={name + dx} x={x + dx} y={y}>{name}</Knot>);
  return <><Mark x={100} y={14}>cheapest tree: 2 + 3</Mark>{line(-30, 'A', 'B', 2, tone.done)}{line(-30, 'B', 'C', 3, tone.done)}{line(-30, 'A', 'C', 4)}{dots(-30)}<Mark x={300} y={14}>shortest A to C: 4</Mark>{line(170, 'A', 'B', 2)}{line(170, 'B', 'C', 3)}{line(170, 'A', 'C', 4, tone.done)}{dots(170)}<Note x={200} y={186}>the tree joins every station, and its A–C route costs 5</Note></>;
}

function FinishFirstFails() {
  return <Jobs y={24} hours={2} rows={[[{ name: 'a', from: 0, to: 1, tone: tone.now, strong: true, text: '1 point' }, { name: 'b', from: 1, to: 2, tone: tone.now, strong: true, text: '1 point' }], [{ name: 'c', from: 0, to: 2, tone: tone.done, strong: true, text: '5 points' }]]} row={40} />;
}
const FinishFirstFailsFigure = () => <><FinishFirstFails /><Note x={200} y={140}>ending early earns 2, the long job earns 5</Note></>;

function StateCard() {
  const plan = (y, picks) => <Slots x={12} y={y} w={16} items={[...picks].map(p => p === ' ' ? { v: '', tone: tone.rest, dash: true } : { v: p, tone: p === 'B' ? tone.extra : tone.data })} />;
  return <><Mark x={76} y={18}>choices made</Mark>{plan(30, 'AABBB   ')}{plan(76, 'CCCCC   ')}<Arrow x1={142} y1={45} x2={188} y2={68} color={tone.now} /><Arrow x1={142} y1={91} x2={188} y2={80} color={tone.now} /><Slot x={192} y={50} w={196} h={48} mono={false} tone={tone.aid} strong>D left, 3 slots free</Slot><Mark x={290} y={34}>all that matters next</Mark><Note x={200} y={140}>how you got here does not change the best next step</Note></>;
}

function FibonacciReuse() {
  const spots = { f5: [120, 24, 5], a4: [66, 66, 4], a3: [178, 66, 3], b3: [36, 108, 3], b2: [98, 108, 2], c2: [150, 108, 2], c1: [206, 108, 1], d2: [18, 150, 2], d1: [58, 150, 1] };
  const links = [['f5', 'a4'], ['f5', 'a3'], ['a4', 'b3'], ['a4', 'b2'], ['a3', 'c2'], ['a3', 'c1'], ['b3', 'd2'], ['b3', 'd1']];
  return <><Mark x={118} y={190}>asks for 3 twice</Mark>{links.map(([a, b]) => <Link key={a + b} from={spots[a]} to={spots[b]} plain r={13} />)}{Object.entries(spots).map(([k, [x, y, v]]) => <Knot key={k} x={x} y={y} r={13} tone={v === 3 ? tone.wrong : tone.data} strong={v === 3}>{v}</Knot>)}<Mark x={316} y={190}>each answer kept</Mark>{[1, 1, 2, 3, 5].map((v, k) => <g key={k}><Slot x={296} y={152 - k * 32} w={44} h={26} tone={k === 4 ? tone.done : tone.aid} strong={k === 4}>{v}</Slot><Label x={280} y={170 - k * 32} size={13} mono tone={c.muted}>{k + 1}</Label>{k > 1 && <Label x={348} y={170 - k * 32} size={13} mono anchor="start" tone={tone.now}>{['1 + 1', '1 + 2', '2 + 3'][k - 2]}</Label>}</g>)}</>;
}

const table = traceDecisions(decisionItems, 5, 'table').at(-1).table;
function TakeOrSkip() {
  return <><Mark x={200} y={18}>three items, 5 slots, item C costs 4 and is worth 7</Mark><Slot x={150} y={30} w={100} h={34} mono={false} tone={tone.now} strong>C: in or out?</Slot><Arrow x1={176} y1={66} x2={104} y2={94} color={tone.rest} /><Arrow x1={224} y1={66} x2={296} y2={94} color={tone.rest} /><Mark x={104} y={112}>skip C</Mark><Note x={104} y={130}>best of A, B in 5 slots</Note><Slot x={74} y={140} w={60} tone={tone.done} strong>{table[2][5]}</Slot><Mark x={296} y={112}>take C</Mark><Note x={296} y={130}>7 + best of A, B in 1</Note><Slot x={266} y={140} w={60} tone={tone.data}>{7 + table[2][1]}</Slot><Note x={200} y={194}>8 is larger, so C stays out</Note></>;
}

function CapacityTable() {
  const rows = ['none', 'A', 'A, B', 'A, B, C'];
  const path = { '3,5': 1, '2,5': 1, '1,2': 1, '0,0': 1 };
  return <><Note x={238} y={16}>slots allowed</Note>{table[0].map((_, k) => <Label key={k} x={114 + k * 50} y={36} size={13} mono tone={c.muted}>{k}</Label>)}{table.map((row, i) => <g key={i}><Mark x={78} y={62 + i * 34} anchor="end">{rows[i]}</Mark>{row.map((v, k) => <Slot key={k} x={89 + k * 50} y={42 + i * 34} w={50} h={34} tone={path[`${i},${k}`] ? tone.done : tone.data} strong={Boolean(path[`${i},${k}`])}>{v}</Slot>)}</g>)}
    <path d="M364 146V142" stroke={tone.done} strokeWidth="3" /><path d="M352 114L226 105" stroke={tone.done} strokeWidth="2.6" /><path d="M202 80L126 66" stroke={tone.done} strokeWidth="2.6" /><Note x={238} y={198}>going back up from 8: C skipped, B taken, A taken</Note></>;
}

function CompatibleJobs() {
  const jobs = [[{ name: '1', from: 0, to: 3, text: '1: worth 4' }], [{ name: '2', from: 1, to: 4.6, text: '2: worth 3', tone: tone.rest }], [{ name: '3', from: 4, to: 8, text: '3: worth 6', tone: tone.now, strong: true }]];
  return <><Jobs x={30} w={340} y={14} hours={8} rows={jobs} /><path d="M200 78V34H164" fill="none" stroke={tone.aid} strokeWidth="2.2" strokeDasharray="5 4" /><path d="M156 34l10 -5v10Z" fill={tone.aid} /><Mark x={206} y={30} anchor="start" color={tone.aid}>last job that ends in time</Mark><Mark x={200} y={152}>take job 3: 6 + 4 = 10, or skip it: 4</Mark></>;
}

const search = traceBounds([...decisionItems].reverse(), 5, true);
function SearchTree() {
  const spots = { 0: [200, 26], 1: [110, 76], 2: [48, 126], 3: [150, 126], 4: [110, 178], 5: [190, 178], 6: [290, 76], 7: [250, 126], 8: [230, 178], 9: [290, 178], 10: [346, 126] };
  const colours = { misfit: tone.wrong, pruned: tone.rest, leaf: tone.data, open: tone.data };
  return <>{search.nodes.filter(n => n.parent !== null).map(n => <g key={n.id}><Link from={spots[n.parent]} to={spots[n.id]} plain r={14} />{n.id < 3 || n.id === 6 ? <Note x={(spots[n.parent][0] + spots[n.id][0]) / 2 + (n.side === 'take' ? -24 : 22)} y={(spots[n.parent][1] + spots[n.id][1]) / 2 + 2}>{n.side === 'take' ? `+${['C', 'B', 'A'][n.index - 1]}` : `no ${['C', 'B', 'A'][n.index - 1]}`}</Note> : null}</g>)}
    {search.nodes.map(n => { const best = n.value === 8 && n.state === 'leaf'; return <g key={n.id}><Knot x={spots[n.id][0]} y={spots[n.id][1]} r={14} tone={best ? tone.done : colours[n.state]} strong={best} dash={n.state === 'pruned'}>{n.state === 'misfit' ? '' : n.value}</Knot>{n.state === 'misfit' && <Cross x={spots[n.id][0]} y={spots[n.id][1]} size={5} />}</g>; })}<Mark x={362} y={158} anchor="end" color={c.ink}>3 at most</Mark><Note x={200} y={212}>crosses do not fit, and the dashed branch cannot beat 8</Note></>;
}

function ThreeCeilings() {
  const x = v => 30 + v * 7;
  const bar = (y, name, from, to, colour, note) => <g key={name}><rect x={x(0)} y={y} width={from * 7} height="24" fill={tone.data} fillOpacity=".35" stroke={tone.data} /><rect x={x(from)} y={y} width={(to - from) * 7} height="24" fill={colour} fillOpacity=".1" stroke={colour} strokeDasharray="4 3" /><Mark x={x(0)} y={y - 7} anchor="start">{`${name}: ${note}`}</Mark><Mark x={x(to) + 6} y={y + 17} anchor="start">{to}</Mark><Mark x={x(from) - 6} y={y + 17} anchor="end">{from}</Mark></g>;
  return <>{bar(56, 'first branch', 17, 37, tone.wrong, 'cannot win, drop it')}{bar(116, 'second branch', 20, 45, tone.now, 'might win, keep it')}<path d={`M${x(42)} 30V146`} stroke={tone.done} strokeWidth="2.6" strokeDasharray="7 4" /><Mark x={x(42)} y={22} color={tone.done}>best plan so far: 42</Mark><Note x={200} y={172}>solid: earned. dashed: the most that could be added</Note></>;
}

function GapCloses() {
  const x = v => 40 + (v - 38) * 32;
  return <><Wire d="M30 70H380" />{[38, 40, 42, 44, 46, 48].map(v => <g key={v}><path d={`M${x(v)} 65V75`} stroke={c.ink} /><Label x={x(v)} y={98} size={13} mono tone={c.muted}>{v}</Label></g>)}<rect x={x(42)} y="56" width={x(45) - x(42)} height="22" fill={tone.extra} fillOpacity=".3" stroke={tone.extra} strokeWidth="1.8" /><circle cx={x(42)} cy="70" r="6" fill={tone.done} /><Mark x={x(42) - 8} y={40} anchor="end" color={tone.done}>found: 42</Mark><Mark x={x(45) + 8} y={40} anchor="start" color={tone.now}>ceiling: 45</Mark><Note x={200} y={126}>the best answer lies somewhere in the shaded gap</Note></>;
}

export default {
  'choosing-a-strategy': [220, TwoRules],
  'same-future': [166, SameFuture],
  'sorted-pair': [256, SortedPair],
  'two-pointers-and-windows': [250, WindowMoves],
  'rescued-later': [150, RescuedLater],
  'greedy-and-spanning-trees': [178, SwapFirst],
  'finish-first-fails': [152, FinishFirstFailsFigure],
  'safe-edge': [208, SafeEdge],
  'tree-not-path': [198, TreeNotPath],
  'states-and-subproblems': [152, StateCard],
  'fibonacci-reuse': [202, FibonacciReuse],
  'take-or-skip': [206, TakeOrSkip],
  'dynamic-programming': [210, CapacityTable],
  'compatible-jobs': [164, CompatibleJobs],
  'backtracking-and-bounds': [224, SearchTree],
  'three-ceilings': [184, ThreeCeilings],
  'gap-closes': [138, GapCloses],
};
