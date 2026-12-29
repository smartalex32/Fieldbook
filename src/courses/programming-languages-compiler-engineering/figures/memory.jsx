import React from 'react';
import { copying, heapScenarios, markSweep, minorCollection, referenceCounting } from '../calx/heap.js';
import { Arrow, c, Label, Lanes, Mark, Note, Path, Slot, tone } from './parts.jsx';

/** Colour of a heap object: found and scanned, found only, not found, freed. */
export const objectTone = { black: tone.good, grey: tone.hold, white: tone.rest, freed: tone.bad, live: tone.good, held: tone.good, leaked: tone.hold, old: tone.a };

/** Heap objects as boxes, with an arrow for each reference. `at` gives the middle of each box. */
export function Heap({ at, objects, states = {}, text = id => id, roots = [], w = 42, h = 32, dead = [] }) {
  const edge = (from, to) => { const [dx, dy] = [to[0] - from[0], to[1] - from[1]]; const by = Math.min(Math.abs((w / 2 + 3) / (dx || 0.01)), Math.abs((h / 2 + 3) / (dy || 0.01))); return [from[0] + dx * by, from[1] + dy * by]; };
  return <g>
    {Object.entries(objects).flatMap(([from, { refs }]) => refs.map(to => { const both = objects[to].refs.includes(from); const s = both ? 7 : 0; const [dx, dy] = [at[to][0] - at[from][0], at[to][1] - at[from][1]]; const l = Math.hypot(dx, dy); const move = p => [p[0] - dy / l * s, p[1] + dx / l * s]; const a = move(edge(at[from], at[to])); const b = move(edge(at[to], at[from])); const lost = dead.includes(from); return <Arrow key={from + to} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} color={lost ? tone.rest : c.ink} dashed={lost ? '4 3' : undefined} />; }))}
    {roots.map(id => <g key={`r${id}`}><Mark x={at[id][0]} y={at[id][1] - h / 2 - 28}>root</Mark><Arrow x1={at[id][0]} y1={at[id][1] - h / 2 - 23} x2={at[id][0]} y2={at[id][1] - h / 2 - 2} color={tone.b} width={2.4} /></g>)}
    {Object.keys(objects).map(id => { const state = states[id] ?? 'live'; return <Slot key={id} x={at[id][0] - w / 2} y={at[id][1] - h / 2} w={w} h={h} tone={objectTone[state]} strong={['black', 'grey', 'live', 'held', 'leaked'].includes(state)} dash={['freed', 'white'].includes(state)} mono={false}>{text(id)}</Slot>; })}
  </g>;
}

function ThreePlaces() {
  const area = (x, name, color) => <g><rect x={x} y={26} width="120" height="126" rx="7" fill={color} fillOpacity=".08" stroke={color} strokeWidth="1.8" /><Mark x={x + 60} y={17}>{name}</Mark></g>;
  return <>{area(8, 'static', tone.a)}{area(140, 'stack', tone.b)}{area(272, 'heap', tone.good)}<Slot x={20} y={42} w={96} h={30} tone={tone.a} mono={false}>the code</Slot><Slot x={20} y={80} w={96} h={30} tone={tone.a} mono={false}>constants</Slot>
    <Slot x={152} y={112} w={96} h={30} tone={tone.b} mono={false}>first call</Slot><Slot x={152} y={78} w={96} h={30} tone={tone.b} strong mono={false}>newest call</Slot><Arrow x1={200} y1={70} x2={200} y2={42} color={tone.b} />
    <Slot x={284} y={40} w={44} h={28} tone={tone.good}>{''}</Slot><Slot x={334} y={64} w={46} h={28} tone={tone.good}>{''}</Slot><Slot x={288} y={108} w={62} h={28} tone={tone.good}>{''}</Slot><Path points={[[248, 92], [330, 78]]} />
    <Note x={68} y={174}>the whole run</Note><Note x={200} y={174}>until the call returns</Note><Note x={332} y={174}>until freed</Note></>;
}

function WhenToFree() {
  return <><path d="M250 8V152" stroke={c.ink} strokeWidth="2" strokeDasharray="5 3" /><Mark x={256} y={18} anchor="start">last use is here</Mark>
    <Lanes x={66} w={326} y={28} end={10} row={42} h={30} lanes={[['too soon', tone.a, [[0, 3.4, 'in memory'], [3.4, 5.6, 'reused', 'bad']]], ['in time', tone.a, [[0, 6, 'in memory', 'good']]], ['never', tone.a, [[0, 5.6, 'in memory'], [5.6, 10, 'wasted space', 'bad']]]]} /></>;
}

const cycle = heapScenarios.cycle;
const cycleAt = { A: [70, 72], B: [70, 150], C: [200, 72], D: [200, 150], E: [322, 72] };
function CountsStayUp() {
  const { steps, freed } = referenceCounting(cycle);
  const { counts } = steps.at(-1);
  return <><Heap at={cycleAt} objects={cycle.objects} states={Object.fromEntries(Object.keys(cycle.objects).map(id => [id, freed.includes(id) ? 'freed' : 'grey']))} text={id => `${id}: ${counts[id]}`} w={54} dead={freed} />
    <Mark x={236} y={118} anchor="start" color={tone.hold}>each holds the other at 1</Mark><Mark x={70} y={34} color={tone.bad}>freed</Mark><Mark x={322} y={34} color={tone.bad}>freed</Mark><Note x={200} y={194}>nothing in the program can reach C or D any more</Note></>;
}

function DanglingPointer() {
  const row = (y, title, value, color, name, bad) => <g><Mark x={8} y={y + 21} anchor="start">{title}</Mark><Slot x={128} y={y} w={56} h={32} tone={tone.a}>p</Slot><Arrow x1={186} y1={y + 16} x2={232} y2={y + 16} color={bad ? tone.bad : c.ink} width={2.4} /><Slot x={234} y={y} w={84} h={32} tone={color} strong={Boolean(value)} dash={!value} mono={false}>{value}</Slot><Mark x={326} y={y + 21} anchor="start" color={bad ? tone.bad : c.ink}>{name}</Mark></g>;
  return <>{row(10, 'in use', 'my data', tone.good, 'fine')}{row(56, 'after free(p)', '', tone.rest, 'dangling', true)}{row(102, 'memory reused', 'other data', tone.b, 'wrong', true)}</>;
}

function OneOwner() {
  return <><Lanes x={86} w={304} y={14} end={10} row={44} h={30} lanes={[['the owner', tone.a, [[0, 8, 'holds the value']]], ['a borrow', tone.b, [[2.2, 5.4, 'may use it']]], ['refused', tone.b, [[6, 9.8, 'outlives it', 'bad']]]]} /><path d="M329 6V101M329 133V146" stroke={tone.hold} strokeWidth="2.6" strokeDasharray="5 3" /><Mark x={329} y={162} color={tone.hold}>value freed here</Mark></>;
}

const list = heapScenarios['list-and-garbage'];
const listAt = { A: [60, 60], B: [150, 60], C: [240, 60], D: [60, 140], E: [150, 140], F: [240, 140] };
function ReachFromRoot() {
  const { freed } = markSweep(list);
  return <><Heap at={listAt} objects={list.objects} roots={['A']} states={Object.fromEntries(Object.keys(list.objects).map(id => [id, freed.includes(id) ? 'white' : 'black']))} dead={freed} /><Mark x={280} y={64} anchor="start" color={tone.good}>reachable</Mark><Note x={280} y={136} anchor="start">no arrow leads</Note><Note x={280} y={153} anchor="start">here from the root</Note></>;
}

function MarkingFront() {
  const steps = markSweep(list).steps.slice(1, 5);
  const ids = ['A', 'B', 'C', 'D', 'E', 'F'];
  return <>{steps.map(({ colour }, r) => <g key={r}><Note x={76} y={42 + r * 38} anchor="end">{r ? `scan ${ids[r - 1]}` : 'roots'}</Note>{ids.map((id, k) => <Slot key={id} x={90 + k * 50} y={22 + r * 38} w={42} h={30} tone={objectTone[colour[id]]} strong={colour[id] !== 'white'} dash={colour[id] === 'white'} mono={false}>{id}</Slot>)}</g>)}
    {[['black', 'done', 96], ['grey', 'found, not scanned', 158], ['white', 'not found', 312]].map(([state, words, x]) => <g key={state}><Slot x={x} y={182} w={18} h={16} tone={objectTone[state]} strong={state !== 'white'} dash={state === 'white'} /><Note x={x + 24} y={195} anchor="start">{words}</Note></g>)}</>;
}

function CopySideBySide() {
  const { live } = copying(list);
  const s = 25; const layout = [['A', 2], ['D', 2], ['B', 2], ['F', 3], ['E', 2], ['C', 2]];
  let from = 0; const spots = layout.map(([id, size]) => { const at = from; from += size; return [id, size, at]; });
  return <><Mark x={8} y={16} anchor="start">the half in use</Mark>{spots.map(([id, size, at]) => <Slot key={id} x={8 + at * s} y={26} w={size * s - 3} h={32} tone={live.includes(id) ? tone.good : tone.rest} strong={live.includes(id)} dash={!live.includes(id)} mono={false}>{id}</Slot>)}
    {live.map((id, k) => { const [, size, at] = spots.find(([other]) => other === id); return <g key={id}><Arrow x1={8 + (at + size / 2) * s} y1={60} x2={8 + (k * 2 + 1) * s} y2={104} color={tone.good} /><Slot x={8 + k * 2 * s} y={106} w={2 * s - 3} h={32} tone={tone.good} strong mono={false}>{id}</Slot></g>; })}
    <rect x={8 + 6 * s} y={106} width={7 * s - 3} height="32" fill="none" stroke={tone.rest} strokeWidth="1.4" strokeDasharray="4 3" /><Mark x={8 + 9.5 * s} y={127}>all free</Mark><Note x={8} y={160} anchor="start">the other half: live objects side by side</Note></>;
}

const ages = [['a', 0, 1], ['b', 1, 1.5], ['c', 1.5, 9], ['d', 2, 1], ['e', 3.4, 1.2], ['f', 4, 0.8], ['g', 5.4, 1.4], ['h', 6, 0.9]];
function MostDieYoung() {
  const x = t => 40 + t * 31;
  return <>{ages.map(([name, start, length], k) => { const long = length > 3; return <g key={name}><Label x={30} y={26 + k * 17} anchor="end" size={13} mono>{name}</Label><rect x={x(start)} y={14 + k * 17} width={x(Math.min(10.5, start + length)) - x(start)} height="13" rx="2" fill={long ? tone.good : tone.rest} fillOpacity=".4" stroke={long ? tone.good : tone.rest} strokeWidth="1.5" /></g>; })}
    <path d="M40 154H368" stroke={c.axis} strokeWidth="1.6" /><Mark x={x(6)} y={58} color={tone.good}>one object lasts</Mark><Note x={204} y={174}>time, in an invented run of eight objects</Note></>;
}

const generations = heapScenarios.generations;
function OldPointsToYoung() {
  const at = { R: [50, 66], O1: [128, 66], O2: [206, 66], Y3: [330, 66], Y2: [330, 128], Y1: [330, 180] };
  const { survivors } = minorCollection(generations);
  return <><rect x={14} y={22} width="230" height="96" rx="8" fill={tone.a} fillOpacity=".07" stroke={tone.a} strokeWidth="1.6" /><Mark x={128} y={40}>old: not scanned</Mark><rect x={284} y={22} width="100" height="182" rx="8" fill={tone.good} fillOpacity=".07" stroke={tone.good} strokeWidth="1.6" /><Mark x={334} y={40}>young</Mark>
    <Heap at={at} objects={generations.objects} states={Object.fromEntries(Object.keys(at).map(id => [id, generations.objects[id].old ? 'old' : survivors.includes(id) ? 'live' : 'freed']))} dead={['Y2']} />
    <Path points={[[206, 156], [206, 86]]} color={tone.hold} width={2.6} /><Mark x={140} y={174} color={tone.hold}>remembered: O2 got a</Mark><Mark x={140} y={191} color={tone.hold}>pointer to a young object</Mark></>;
}

function BlackToWhite() {
  const box = (x, y, id, state, name) => <g><Slot x={x} y={y} w={46} h={32} tone={objectTone[state]} strong={state !== 'white'} dash={state === 'white'} mono={false}>{id}</Slot><Note x={x + 23} y={y + 48}>{name}</Note></g>;
  return <><Mark x={98} y={16}>no barrier</Mark>{box(16, 40, 'P', 'black', 'done')}{box(136, 40, 'Q', 'white', 'not found')}<Arrow x1={64} y1={56} x2={134} y2={56} color={tone.bad} width={2.6} /><Mark x={98} y={34} color={tone.bad}>new</Mark><Mark x={98} y={118} color={tone.bad}>P is never looked at again,</Mark><Mark x={98} y={135} color={tone.bad}>so Q is freed</Mark>
    <path d="M204 8V140" stroke={c.grid} strokeWidth="1.5" /><Mark x={304} y={16}>with a barrier</Mark>{box(222, 40, 'P', 'black', 'done')}{box(342, 40, 'Q', 'grey', 'found')}<Arrow x1={270} y1={56} x2={340} y2={56} color={tone.good} width={2.6} /><Mark x={304} y={118} color={tone.good}>Q is put on the list</Mark><Mark x={304} y={135} color={tone.good}>and kept</Mark></>;
}

export default {
  'where-values-live': [184, ThreePlaces], 'when-to-free': [162, WhenToFree],
  'manual-and-counted-memory': [204, CountsStayUp], 'dangling-pointer': [144, DanglingPointer], 'one-owner': [172, OneOwner],
  'tracing-collection': [204, MarkingFront], 'reach-from-root': [166, ReachFromRoot], 'copy-side-by-side': [170, CopySideBySide],
  'generational-collection': [214, OldPointsToYoung], 'most-die-young': [184, MostDieYoung], 'black-to-white': [146, BlackToWhite],
};
