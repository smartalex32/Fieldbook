import React from 'react';
import { raceTrace } from '../labs/models.js';
import { Arrow, c, Knot, Label, Lanes, Link, Mark, Moment, Note, Slot, Slots, tone } from './parts.jsx';

function MixedPair() {
  return <>
    <Mark x={8} y={16} anchor="start">No lock: the writer lands between two reads</Mark>
    <Lanes y={26} end={4} row={32} lanes={[['writer', tone.a, [[1, 2, 'count = 2'], [2, 3, 'sum = 580']]], ['reader', tone.b, [[0, 1, 'count: 1'], [3, 4, 'sum: 580']]]]} />
    <Mark x={390} y={106} anchor="end" color={tone.bad}>580 ÷ 1 = 580 K, never a true mean</Mark>
    <Mark x={8} y={140} anchor="start">One lock around both fields</Mark>
    <Lanes y={150} end={4} row={32} lanes={[['writer', tone.a, [[0, 2, 'waits for the lock', 'wait'], [2, 3, 'count = 2'], [3, 4, 'sum = 580']]], ['reader', tone.b, [[0, 1, 'count: 1'], [1, 2, 'sum: 280']]]]} />
    <path d="M67 212v5H226v-5M230 212v5H389v-5" fill="none" stroke={tone.hold} strokeWidth="2.2" /><Mark x={146} y={234} color={tone.hold}>lock held</Mark><Mark x={310} y={234} color={tone.hold}>lock held</Mark>
    <Mark x={390} y={256} anchor="end" color={tone.good}>280 ÷ 1 = 280 K, the mean before the change</Mark>
  </>;
}

function FourPermits() {
  return <>
    <Mark x={62} y={20}>waiting</Mark>{['E', 'F'].map((v, k) => <Knot key={v} x={36 + k * 50} y={76} r={17} tone={tone.rest} dash>{v}</Knot>)}
    <Arrow x1={108} y1={76} x2={136} y2={76} color={tone.rest} dashed="4 3" />
    <rect x="142" y="30" width="150" height="104" rx="8" fill={tone.hold} fillOpacity=".08" stroke={tone.hold} strokeWidth="2" />
    <Mark x={217} y={20} color={tone.hold}>four permits, all taken</Mark>
    {['A', 'B', 'C', 'D'].map((v, k) => <Knot key={v} x={182 + (k % 2) * 70} y={58 + Math.floor(k / 2) * 48} r={17} tone={tone.a} strong>{v}</Knot>)}
    <Arrow x1={296} y1={82} x2={318} y2={82} color={tone.a} /><Slot x={322} y={52} w={70} h={60} tone={tone.good} mono={false}>archive</Slot>
    <Note x={200} y={158}>E starts when A, B, C or D gives a permit back</Note>
  </>;
}

function PublishSnapshot() {
  const pair = (x, y, count, sum, color) => <g><Slot x={x} y={y} w={76} h={28} tone={color} mono={false}>{`count ${count}`}</Slot><Slot x={x + 76} y={y} w={76} h={28} tone={color} mono={false}>{`sum ${sum}`}</Slot></g>;
  return <>
    <Mark x={8} y={48} anchor="start">reader that</Mark><Mark x={8} y={65} anchor="start">came earlier</Mark><Arrow x1={96} y1={54} x2={200} y2={50} color={tone.b} />
    {pair(206, 36, 1, 280, tone.b)}<Note x={282} y={26}>old pair, never changed</Note>
    <Slot x={8} y={122} w={84} h={32} tone={tone.hold} strong mono={false}>latest</Slot>
    <Arrow x1={94} y1={128} x2={200} y2={68} color={tone.rest} dashed="4 3" /><Arrow x1={94} y1={140} x2={200} y2={140} color={tone.a} width={2.8} />
    {pair(206, 126, 2, 580, tone.a)}<Note x={282} y={180}>new pair, built before it is shown</Note>
    <Mark x={146} y={162} color={tone.a}>one switch</Mark>
  </>;
}

/** Lanes and the shared count after each step, worked out by the lab model. */
function CountSchedule({ y, schedule, title }) {
  const { steps, count } = raceTrace(schedule, false);
  const spans = worker => steps.flatMap((step, k) => step.startsWith(worker) ? [[k, k + 1, step.slice(2)]] : []);
  const right = count === 2;
  return <g>
    <Mark x={8} y={y} anchor="start">{title}</Mark>
    <Lanes x={34} w={270} y={y + 10} end={4} row={32} lanes={[['A', tone.a, spans('A')], ['B', tone.b, spans('B')]]} />
    <Slot x={320} y={y + 14} w={70} h={34} tone={right ? tone.good : tone.bad} strong>{count}</Slot><Note x={355} y={y + 64}>{right ? 'correct' : 'one is lost'}</Note>
  </g>;
}
function LostUpdate() {
  return <><CountSchedule y={16} schedule="ABAB" title="Both read 0 before either writes" /><CountSchedule y={112} schedule="AABB" title="A finishes before B reads" /></>;
}

function Holding({ x, ordered }) {
  const [A, B, M1, M2] = [[x + 30, 58], [x + 150, 58], [x + 30, 138], [x + 150, 138]];
  const lock = ([lx, ly], name) => <Slot x={lx - 24} y={ly - 15} w={48} h={30} tone={tone.hold} strong>{name}</Slot>;
  return <g>
    <Link from={M1} to={A} r={17} tone={tone.a} width={2.8} />
    {!ordered && <Link from={M2} to={B} r={17} tone={tone.b} width={2.8} />}
    <Link from={A} to={M2} r={18} r2={24} tone={ordered ? tone.good : tone.bad} dash="5 4" width={2.4} />
    <Link from={B} to={M1} r={18} r2={24} tone={ordered ? tone.rest : tone.bad} dash="5 4" width={2.4} />
    {lock(M1, 'M1')}{lock(M2, 'M2')}<Knot x={A[0]} y={A[1]} r={18} tone={tone.a} strong>A</Knot><Knot x={B[0]} y={B[1]} r={18} tone={tone.b} strong>B</Knot>
  </g>;
}
function WaitCycle() {
  return <>
    <Mark x={98} y={20} color={tone.bad}>opposite order</Mark><Holding x={8} /><Note x={98} y={178}>each holds one lock and</Note><Note x={98} y={195}>waits for the other: stuck</Note>
    <line x1="200" x2="200" y1="10" y2="196" stroke={c.grid} strokeWidth="1.4" />
    <Mark x={302} y={20} color={tone.good}>M1 always first</Mark><Holding x={212} ordered /><Note x={302} y={178}>B waits with empty hands,</Note><Note x={302} y={195}>so A can take M2 and finish</Note>
  </>;
}

function LostProgress() {
  const tries = first => Array.from({ length: 4 }, (_, k) => [[k * 2, k * 2 + 1.2, 'takes'], [k * 2 + 1.2, k * 2 + 2, '', 'wait']]).flat().map(([a, b, t, kind]) => [a + first, Math.min(8, b + first), b + first > 8 ? '' : t, kind]);
  return <>
    <Mark x={8} y={16} anchor="start">Deadlock: both stop for ever</Mark>
    <Lanes x={34} w={356} y={24} end={8} row={26} h={21} lanes={[['A', tone.a, [[0, 2, 'has M1'], [2, 8, 'waits for M2', 'wait']]], ['B', tone.b, [[0, 2, 'has M2'], [2, 8, 'waits for M1', 'wait']]]]} />
    <Mark x={8} y={94} anchor="start">Livelock: both keep taking, giving back and retrying</Mark>
    <Lanes x={34} w={356} y={102} end={8} row={26} h={21} lanes={[['A', tone.a, tries(0)], ['B', tone.b, tries(0)]]} />
    <Mark x={8} y={172} anchor="start">Starvation: B never gets its turn</Mark>
    <Lanes x={34} w={356} y={180} end={8} row={26} h={21} lanes={[['A', tone.a, [0, 2, 4, 6].map(k => [k, k + 2, 'works'])], ['B', tone.b, [[0, 8, 'waits while others go first', 'wait']]]]} />
  </>;
}

function MonitorRoom() {
  return <>
    <Mark x={48} y={20}>at the door</Mark><Knot x={48} y={78} r={18} tone={tone.b}>C3</Knot><Arrow x1={70} y1={78} x2={96} y2={78} color={tone.rest} dashed="4 3" />
    <rect x="102" y="32" width="158" height="112" rx="8" fill={tone.hold} fillOpacity=".08" stroke={tone.hold} strokeWidth="2.4" /><Mark x={181} y={20} color={tone.hold}>monitor: one inside</Mark>
    <Knot x={132} y={78} r={18} tone={tone.a} strong>P</Knot><Slots x={164} y={63} w={42} items={[41, { v: '', dash: true, tone: tone.rest }]} tone={tone.a} /><Note x={206} y={116}>the queue</Note>
    <rect x="286" y="32" width="106" height="112" rx="8" fill="none" stroke={tone.rest} strokeWidth="1.6" strokeDasharray="5 3" /><Mark x={339} y={20}>wait set</Mark>
    <Knot x={316} y={78} r={18} tone={tone.b} dash>C1</Knot><Knot x={362} y={78} r={18} tone={tone.b} dash>C2</Knot><Note x={339} y={116}>asleep, no lock</Note>
    <Arrow x1={262} y1={60} x2={284} y2={60} color={tone.b} /><Mark x={273} y={164}>wait: leave and sleep</Mark>
  </>;
}

function RecheckAfterWaking() {
  return <>
    <Lanes x={82} w={308} y={28} end={4} lanes={[
      ['producer', tone.a, [[0, 1, 'adds 41']]],
      ['C1', tone.b, [[0, 1, 'asleep', 'wait'], [1, 2, 'takes 41', 'good']]],
      ['C2', tone.b, [[0, 1, 'asleep', 'wait'], [1, 2, 'at the door', 'hold'], [2, 3, 'sees 0'], [3, 4, 'asleep', 'wait']]],
    ]} />
    <Moment x={159} y1={22} y2={130} color={tone.hold}>wakes both</Moment>
    <Label x={74} y={160} anchor="end" size={13}>queue</Label>{[1, 0, 0].map((n, k) => <Slot key={k} x={82 + 77 * (k + 0.5) + 14} y={142} w={48} h={28} tone={n ? tone.a : tone.rest} dash={!n}>{n ? 41 : ''}</Slot>)}
  </>;
}

function CloseAndDrain() {
  const stages = [['close', [41, 42], 'no more in', tone.hold], ['put 43', [41, 42], 'refused', tone.bad], ['take', [42], 'gives 41', tone.good], ['take', [], 'gives 42', tone.good], ['take', [], 'closed', tone.hold]];
  return <>{stages.map(([act, items, result, color], k) => {
    const x = 8 + k * 78;
    return <g key={k}><Mark x={x + 36} y={20}>{act}</Mark>{[0, 1].map(i => <Slot key={i} x={x + i * 36} y={34} w={36} tone={items[i] ? tone.a : tone.rest} dash={!items[i]}>{items[i]}</Slot>)}<rect x={x - 2} y={31} width="76" height="36" rx="4" fill="none" stroke={tone.hold} strokeWidth="2.4" /><Mark x={x + 36} y={90} color={color}>{result}</Mark></g>;
  })}<Note x={200} y={120}>from the moment of closing, only taking is allowed</Note></>;
}

export default {
  'conc-mutual-exclusion-primitives': [264, MixedPair],
  'four-permits': [168, FourPermits],
  'publish-snapshot': [186, PublishSnapshot],
  'conc-races-deadlocks-liveness': [206, WaitCycle],
  'lost-update': [198, LostUpdate],
  'lost-progress': [238, LostProgress],
  'conc-condition-variables-monitors': [180, RecheckAfterWaking],
  'monitor-room': [174, MonitorRoom],
  'close-and-drain': [130, CloseAndDrain],
};
