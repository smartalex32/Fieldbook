import React from 'react';
import { cacheTrace } from '../labs/models.js';
import { Arrow, c, Cross, Knot, Label, Lanes, Mark, Note, Slot, Slots, Tick, tone } from './parts.jsx';

function LineTogether() {
  const row = (y, wanted, title, note) => <g key={y}><Mark x={8} y={y - 8} anchor="start">{title}</Mark>{[0, 1, 2].map(line => <g key={line}><Slots x={8 + line * 130} y={y} w={15.5} h={26} items={Array.from({ length: 8 }, (_, k) => { const hit = wanted.includes(line * 8 + k); const loaded = wanted.some(v => Math.floor(v / 8) === line); return { v: '', tone: hit ? tone.a : loaded ? tone.good : tone.rest, strong: hit }; })} /></g>)}<Note x={200} y={y + 45}>{note}</Note></g>;
  return <>{row(28, [0, 1, 2, 3, 4, 5], 'Six readings side by side', 'one line fetched, six readings used')}{row(114, [1, 6, 11, 14, 18, 21], 'Six readings scattered', 'three lines fetched for the same six')}<Note x={200} y={186}>one block of eight cells is a 64-byte line</Note></>;
}

const passes = [1, 2, 3, 4].map(n => cacheTrace(n, false));
function LineMoves() {
  return <>
    <Label x={58} y={48} anchor="end" size={13}>core 0</Label><Label x={58} y={112} anchor="end" size={13}>core 1</Label>
    {passes.map(({ states }, k) => { const x = 68 + k * 82; const core = k % 2; return <g key={k}>
      <Note x={x + 34} y={16}>{`write ${k + 1}`}</Note>{[0, 1].map(row => <Slot key={row} x={x} y={28 + row * 64} w={68} h={30} tone={states[row] === 'M' ? row ? tone.b : tone.a : tone.rest} strong={states[row] === 'M'} dash={states[row] !== 'M'} mono={false}>{states[row] === 'M' ? 'has line' : k ? 'lost it' : ''}</Slot>)}
      {k > 0 && <Arrow x1={x - 14} y1={core ? 60 : 92} x2={x + 8} y2={core ? 90 : 62} color={tone.bad} width={2.4} />}</g>; })}
    <Mark x={230} y={146} color={tone.bad}>{`the line moves ${passes[3].invalidations} times in 4 writes`}</Mark><Note x={230} y={165}>though each core changes only its own counter</Note>
  </>;
}

function SeparateLines() {
  const line = (x, y, marks) => <Slots x={x} y={y} w={22} h={28} items={Array.from({ length: 8 }, (_, k) => ({ v: marks[k] ?? '', tone: marks[k] === 'A' ? tone.a : marks[k] === 'B' ? tone.b : tone.rest, strong: Boolean(marks[k]) }))} />;
  return <>
    <Mark x={8} y={18} anchor="start">8 bytes apart: both in line 0</Mark>{line(8, 28, { 0: 'A', 1: 'B' })}{line(208, 28, {})}
    <Mark x={8} y={98} anchor="start">64 bytes apart: a line each</Mark>{line(8, 108, { 0: 'A' })}{line(208, 108, { 0: 'B' })}
    <Note x={96} y={156}>line 0</Note><Note x={296} y={156}>line 1</Note><Note x={200} y={178}>the price is more memory for two counters</Note>
  </>;
}

function FlagWithoutOrder() {
  return <>
    <Lanes x={62} w={328} y={14} end={4} row={86} lanes={[['writer', tone.a, [[0, 1.3, 'mean = 290'], [1.4, 2.7, 'ready = true']]], ['reader', tone.b, [[1.5, 2.8, 'sees ready'], [2.9, 4, 'mean = 0', 'bad']]]]} />
    <Arrow x1={226} y1={42} x2={226} y2={96} color={tone.b} dashed="5 4" /><Note x={234} y={62} anchor="start">the flag value arrives,</Note><Note x={234} y={79} anchor="start">no order comes with it</Note>
    <Mark x={382} y={150} anchor="end" color={tone.bad}>an old value is possible here</Mark>
  </>;
}

function ReleaseAcquire() {
  return <>
    <Lanes x={62} w={328} y={14} end={4} row={96} lanes={[['writer', tone.a, [[0, 1.3, 'mean = 290'], [1.4, 2.7, 'release']]], ['reader', tone.b, [[1.5, 2.8, 'acquire'], [2.9, 4, 'mean = 290', 'good']]]]} />
    <path d="M115 44v22H226" fill="none" stroke={tone.good} strokeWidth="2.6" /><Arrow x1={226} y1={42} x2={226} y2={106} color={tone.good} width={2.8} /><path d="M288 124h12" stroke={tone.good} strokeWidth="2.8" />
    <Note x={234} y={64} anchor="start">sees ready = true from</Note><Note x={234} y={81} anchor="start">this very release</Note>
    <Mark x={390} y={158} anchor="end" color={tone.good}>every earlier write is visible</Mark>
  </>;
}

function BothReadZero() {
  const results = [['0', '1'], ['1', '0'], ['1', '1'], ['0', '0']];
  return <>
    <Lanes x={34} w={210} y={26} end={2} row={34} lanes={[['A', tone.a, [[0, 1, 'x = 1'], [1, 2, 'read y']]], ['B', tone.b, [[0, 1, 'y = 1'], [1, 2, 'read x']]]]} /><Note x={256} y={44} anchor="start">x and y both</Note><Note x={256} y={61} anchor="start">start at 0</Note>
    <Mark x={8} y={122} anchor="start">What A and B can read</Mark>
    {results.map(([a, b], k) => <g key={k}><Slot x={8 + k * 98} y={132} w={40} tone={k === 3 ? tone.bad : tone.a} strong>{a}</Slot><Slot x={48 + k * 98} y={132} w={40} tone={k === 3 ? tone.bad : tone.b} strong>{b}</Slot></g>)}
    <Note x={145} y={184}>some order of the four steps gives these</Note><Mark x={390} y={184} anchor="end" color={tone.bad}>no order can</Mark><Note x={390} y={202} anchor="end">relaxed access may</Note>
  </>;
}

function CheckThenSwap() {
  const panel = (y, found, ok) => <g key={y}><Slot x={8} y={y} w={96} h={34} tone={tone.a} mono={false}>expects 20</Slot><Mark x={122} y={y + 22}>{ok ? '=' : '≠'}</Mark><Slot x={140} y={y - 4} w={74} h={42} tone={ok ? tone.good : tone.b} strong size={16}>{found}</Slot><Arrow x1={218} y1={y + 17} x2={256} y2={y + 17} color={ok ? tone.good : tone.bad} />{ok ? <Tick x={270} y={y + 17} /> : <Cross x={270} y={y + 17} />}<Slot x={290} y={y - 4} w={102} h={42} tone={ok ? tone.good : tone.b} strong size={16}>{ok ? 30 : found}</Slot></g>;
  return <><Note x={56} y={20}>worker A</Note><Note x={177} y={20}>shared peak</Note><Note x={341} y={20}>peak afterwards</Note>{panel(36, 20, true)}<Mark x={56} y={96}>replaced by 30</Mark>{panel(118, 25, false)}<Mark x={8} y={178} anchor="start" color={tone.bad}>left alone: A tries again</Mark></>;
}

function TwoAttempts() {
  return <>
    <Lanes x={56} w={334} y={12} end={5} row={40} lanes={[['A', tone.a, [[0, 1, 'sees 20'], [2, 3, '20? no', 'bad'], [3, 4, '25? yes', 'good']]], ['B', tone.b, [[1, 2, 'puts 25']]]]} />
    <Label x={48} y={112} anchor="end" size={13}>peak</Label>{[20, 25, 25, 30, 30].map((v, k) => <Slot key={k} x={57 + k * 66.8} y={92} w={64.8} tone={v === 30 ? tone.good : v === 25 ? tone.b : tone.rest} strong={v !== 20}>{v}</Slot>)}
    <Note x={223} y={146}>the refused attempt tells A that the peak is now 25</Note>
  </>;
}

function WhoFinishes() {
  const bit = (k, text, kind) => [k, k + 1, text, kind];
  return <>
    <Mark x={8} y={16} anchor="start">Lock-free: somebody always finishes</Mark>
    <Lanes x={34} w={356} y={24} end={6} row={28} h={22} lanes={[['A', tone.a, [0, 1, 2, 3, 4, 5].map(k => bit(k, k % 2 ? 'retry' : 'try', 'wait'))], ['B', tone.b, [0, 1, 2, 3, 4, 5].map(k => bit(k, 'done', 'good'))]]} />
    <Mark x={8} y={106} anchor="start">Wait-free: each finishes within a fixed number of steps</Mark>
    <Lanes x={34} w={356} y={114} end={6} row={28} h={22} lanes={[['A', tone.a, [bit(0, 'step'), bit(1, 'step'), bit(2, 'done', 'good'), bit(3, 'step'), bit(4, 'step'), bit(5, 'done', 'good')]], ['B', tone.b, [bit(0, 'step'), bit(1, 'done', 'good'), bit(2, 'step'), bit(3, 'done', 'good'), bit(4, 'step'), bit(5, 'done', 'good')]]]} />
  </>;
}

function SameAddressAgain() {
  const stage = (x, list, title, tag) => <g key={title}><Mark x={x + 52} y={18}>{title}</Mark><Slot x={x + 26} y={28} w={52} h={26} tone={tone.hold} mono={false}>top</Slot>{list.map((v, k) => <g key={v}><Arrow x1={x + 52} y1={(k ? 100 + (k - 1) * 46 : 55)} x2={x + 52} y2={72 + k * 46 - 1} color={c.axis} /><Knot x={x + 52} y={87 + k * 46} r={15} tone={v === 'A' ? tone.a : tone.b} strong={v === 'A'}>{v}</Knot></g>)}<Note x={x + 52} y={222}>{`version ${tag}`}</Note></g>;
  return <>
    {stage(8, ['A', 'B', 'C'], 'thread 1 looks', 7)}{stage(148, ['C'], 'A and B leave', 9)}{stage(288, ['A', 'C'], 'A comes back', 10)}
    <Arrow x1={116} y1={41} x2={168} y2={41} color={tone.rest} /><Arrow x1={256} y1={41} x2={308} y2={41} color={tone.rest} />
    <Mark x={200} y={246} color={tone.bad}>top is A again, but A no longer leads to B</Mark>
  </>;
}

export default {
  'conc-cpu-caches-false-sharing': [174, LineMoves],
  'line-together': [194, LineTogether],
  'separate-lines': [186, SeparateLines],
  'conc-memory-models-happens-before': [166, ReleaseAcquire],
  'flag-without-order': [158, FlagWithoutOrder],
  'both-read-zero': [210, BothReadZero],
  'conc-lock-free-atomics-aba': [254, SameAddressAgain],
  'check-then-swap': [186, CheckThenSwap],
  'two-attempts': [154, TwoAttempts],
  'who-finishes': [172, WhoFinishes],
};
