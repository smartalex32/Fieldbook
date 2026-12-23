import React from 'react';
import { Arrow, Box, c, Cross, Label, Region, Tick } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../tones.js';
import { Cell, Note, Route } from './parts.jsx';

const range = n => Array.from({ length: n }, (_, i) => i);
const Split = ({ height }) => <path d={`M200 8V${height}`} stroke={c.line} strokeWidth="1.6" strokeDasharray="4 4" />;

/** A core above its private cache, which holds one copy of the counter. */
function CoreCache({ x, name, value, fill = tone.store, strong, empty }) {
  return <g>
    <Box x={x} y={12} w={96} h={34} lines={[name]} tone={tone.logic} size={13} />
    <path d={`M${x + 48} 47V58`} stroke={c.axis} strokeWidth="2" />
    <Cell x={x + 8} y={60} w={80} h={34} label={value} fill={fill} strong={strong} empty={empty} size={15} />
  </g>;
}

function PrivateCopies() {
  return <>
    <CoreCache x={52} name="Core A" value="42" /><CoreCache x={252} name="Core B" value="42" />
    <Note x={200} y={82} tone={tone.store}>private caches</Note>
    <Box x={92} y={138} w={216} h={36} lines={['main memory: 42']} tone={tone.store} size={13} />
    <Route points={[[130, 138], [130, 116], [100, 116], [100, 97]]} color={tone.store} /><Route points={[[270, 138], [270, 116], [300, 116], [300, 97]]} color={tone.store} />
  </>;
}

function StaleCopy() {
  return <>
    <CoreCache x={52} name="Core A adds 1" value="43" fill={tone.value} strong /><CoreCache x={252} name="Core B reads" value="42" fill={tone.bad} strong />
    <Note x={100} y={112} tone={tone.value}>new value</Note><Note x={300} y={112} tone={tone.bad}>out of date</Note><Cross x={352} y={77} />
    <Box x={92} y={130} w={216} h={36} lines={['main memory: 42']} tone={tone.store} size={13} />
    <Note x={200} y={190}>nobody has told core B</Note>
  </>;
}

function TwoPromises() {
  const lane = (y, name, items, fill) => <g>
    <Note x={8} y={y + 21} anchor="start">{name}</Note>
    <Arrow x1={122} y1={y + 38} x2={390} y2={y + 38} color={c.axis} width={1.4} head={6} />
    {items.map(([label, x]) => <Cell key={label} x={x} y={y} w={104} h={32} label={label} fill={label.startsWith('data') ? tone.value : tone.logic} strong={fill} />)}
  </g>;
  return <>
    {lane(12, 'Core 0 writes', [['data = 42', 128], ['flag = 1', 256]], true)}
    {lane(84, 'Core 1 may see', [['data = 42', 128], ['flag = 1', 256]])}{lane(140, 'or, on some', [['flag = 1', 128], ['data = 42', 256]])}
    <Tick x={378} y={100} /><Cross x={378} y={156} /><Note x={8} y={177} anchor="start">machines</Note>
    <Note x={256} y={204} tone={c.muted}>time to the right</Note>
  </>;
}

function MesiGrid() {
  const cell = (x, y, letter, name, fill) => <g><rect x={x} y={y} width="128" height="62" rx="5" fill={fill} fillOpacity={letter ? 0.16 : 0.05} stroke={fill} strokeWidth="1.8" strokeDasharray={letter ? undefined : '4 3'} />{letter && <Label x={x + 26} y={y + 39} size={22} weight={750} halo="none">{letter}</Label>}<Note x={letter ? x + 80 : x + 64} y={y + 36} halo="none">{name}</Note></g>;
  return <>
    <Note x={186} y={16}>only copy</Note><Note x={320} y={16}>others may have it</Note>
    <Note x={112} y={56} anchor="end">newer than</Note><Note x={112} y={72} anchor="end">memory</Note><Note x={112} y={122} anchor="end">same as</Note><Note x={112} y={138} anchor="end">memory</Note>
    {cell(122, 26, 'M', 'Modified', tone.value)}{cell(256, 26, '', 'never allowed', tone.idle)}{cell(122, 94, 'E', 'Exclusive', tone.good)}{cell(256, 94, 'S', 'Shared', tone.store)}
    <rect x="122" y="162" width="262" height="36" rx="5" fill={tone.idle} fillOpacity=".08" stroke={tone.idle} strokeWidth="1.8" /><Label x={148} y={187} size={22} weight={750} halo="none">I</Label><Note x={262} y={185} halo="none">Invalid: no usable copy</Note>
  </>;
}

function MesiSteps() {
  const looks = { M: tone.value, E: tone.good, S: tone.store, I: tone.idle };
  const rows = [['Core 0 reads', 'E 42', 'I', 0], ['Core 1 reads', 'S 42', 'S 42', 1], ['Core 1 writes 43', 'I', 'M 43', 1]];
  return <>
    <Note x={184} y={16}>core 0</Note><Note x={272} y={16}>core 1</Note><Note x={358} y={16} tone={tone.store}>memory</Note>
    {rows.map(([event, a, b, actor], i) => { const y = 26 + i * 54; return <g key={event}>
      <Note x={8} y={y + 24} anchor="start">{event}</Note>
      {[a, b].map((state, core) => <Cell key={core} x={148 + core * 88} y={y} w={72} h={38} label={state} fill={looks[state[0]]} strong={core === actor} empty={state === 'I'} size={15} />)}
      <Cell x={328} y={y} w={60} h={38} label="42" size={15} />
    </g>; })}
    <Arrow x1={234} y1={153} x2={222} y2={153} color={tone.bad} head={8} /><Note x={228} y={196} tone={tone.bad}>core 0’s copy is cancelled</Note>
  </>;
}

function SnoopDirectory() {
  const core = (x, y, lit, label) => <Cell key={`${x}${y}`} x={x} y={y} w={34} h={28} label={label} fill={lit ? tone.logic : tone.idle} strong={lit} />;
  return <>
    <Label x={98} y={16} size={14} weight={700}>Snooping</Label><Label x={302} y={16} size={14} weight={700}>Directory</Label><Split height={190} />
    {range(8).map(i => { const x = 12 + (i % 4) * 44; const top = i < 4; const y = top ? 32 : 132; return <g key={i}>{core(x, y, i === 0, String(i))}{i ? <Arrow x1={x + 17} y1={top ? 90 : 102} x2={x + 17} y2={top ? 64 : 128} color={tone.logic} width={1.8} head={6} /> : <Arrow x1={29} y1={62} x2={29} y2={90} color={tone.value} width={2.8} />}</g>; })}
    <path d="M10 96H186" stroke={tone.logic} strokeWidth="6" /><Note x={98} y={182}>7 caches must look</Note>
    {range(8).map(i => core(214 + (i % 4) * 46, i < 4 ? 32 : 132, i === 0 || i === 5, String(i)))}
    <Box x={214} y={80} w={172} h={34} lines={['line 3 is held by core 5']} tone={tone.store} size={13} /><Arrow x1={231} y1={62} x2={231} y2={78} color={tone.value} width={2.8} head={7} /><Arrow x1={277} y1={115} x2={277} y2={130} color={tone.logic} width={2.4} head={7} />
    <Note x={302} y={182}>1 cache gets a message</Note>
  </>;
}

function FalseSharing() {
  const line = (x, y, words) => <g><rect x={x} y={y} width="162" height="40" rx="4" fill="none" stroke={tone.store} strokeWidth="2" />{range(8).map(i => <Cell key={i} x={x + 4 + i * 19.4} y={y + 5} w={17.5} h={30} label={words[i]} fill={words[i] === 'a' ? tone.value : words[i] === 'b' ? tone.logic : tone.store} strong={Boolean(words[i])} />)}</g>;
  const cores = y => <><Box x={16} y={y} w={76} h={30} lines={['core 0']} tone={tone.value} size={13} /><Box x={104} y={y} w={76} h={30} lines={['core 1']} tone={tone.logic} size={13} /></>;
  return <>
    <Label x={98} y={16} size={14} weight={700}>One line, two owners</Label>{cores(28)}
    <Arrow x1={48} y1={60} x2={30} y2={88} color={tone.value} /><Arrow x1={136} y1={60} x2={52} y2={90} color={tone.logic} />{line(16, 92, ['a', 'b'])}
    <Note x={98} y={152} tone={tone.bad}>every write takes the</Note><Note x={98} y={169} tone={tone.bad}>line from the other core</Note><Split height={176} />
    <Label x={302} y={16} size={14} weight={700}>Padded</Label><g transform="translate(204 0)">{cores(28)}</g>
    <Arrow x1={240} y1={60} x2={236} y2={74} color={tone.value} head={7} />{line(220, 76, ['a'])}<path d="M388 58V124" fill="none" stroke={tone.logic} strokeWidth="2" /><path d="M384 43H388V60" fill="none" stroke={tone.logic} strokeWidth="2" /><Arrow x1={388} y1={136} x2={383} y2={136} color={tone.logic} head={6} /><path d="M388 124V136" stroke={tone.logic} strokeWidth="2" />{line(220, 122, ['b'])}
    <Note x={302} y={182} tone={tone.good}>each core keeps its line</Note>
  </>;
}

function StoreBuffers() {
  const core = (x, name, store, load) => <g>
    <Label x={x + 80} y={16} size={14} weight={700}>{name}</Label>
    <Cell x={x} y={26} w={76} h={30} label={store} fill={tone.value} strong /><Cell x={x + 84} y={26} w={76} h={30} label={load} fill={tone.good} strong />
    <rect x={x} y="78" width="76" height="40" rx="4" fill={tone.wait} fillOpacity=".1" stroke={tone.wait} strokeWidth="1.8" /><Cell x={x + 6} y={84} w={64} h={28} label={store} fill={tone.value} dash="4 3" /><Arrow x1={x + 38} y1={57} x2={x + 38} y2={76} color={tone.value} />
    <Note x={x + 38} y={134} tone={tone.wait}>still waiting</Note>
    <Arrow x1={x + 122} y1={166} x2={x + 122} y2={60} color={tone.good} width={2.6} /><Note x={x + 128} y={108} anchor="start" tone={tone.good} mono>0</Note>
  </g>;
  return <>
    {core(14, 'Core 0', 'x = 1', 'read y')}{core(226, 'Core 1', 'y = 1', 'read x')}
    <Box x={14} y={168} w={372} h={36} lines={['memory still says x = 0 and y = 0']} tone={tone.store} size={13} />
  </>;
}

function AllowedReorderings() {
  const ops = ['store a', 'store b', 'load c', 'load d'];
  const x = i => 108 + i * 71;
  const row = (y, name, pairs, note) => <g>
    <Label x={8} y={y + 14} anchor="start" size={14} weight={700}>{name}</Label><Note x={8} y={y + 31} anchor="start" tone={c.muted}>{note}</Note>
    {ops.map((op, i) => <Cell key={op} x={x(i)} y={y} w={66} h={30} label={op} mono={false} fill={i < 2 ? tone.value : tone.good} />)}
    {pairs.map(([from, to]) => <path key={`${from}${to}`} d={`M${x(from) + 34} ${y - 3}Q${(x(from) + x(to)) / 2 + 34} ${y - 14 - 8 * (from - to)} ${x(to) + 34} ${y - 3}`} fill="none" stroke={tone.wait} strokeWidth="2.2" />)}
    {pairs.map(([from, to]) => <path key={`${from}${to}h`} d={`M${x(to) + 34 - 1} ${y - 1}l8 -1l-5 -7Z`} fill={tone.wait} />)}
  </g>;
  return <>
    {row(20, 'SC', [], 'none')}{row(100, 'TSO', [[2, 1], [2, 0]], 'x86')}{row(186, 'Weak', [[1, 0], [2, 1], [3, 2], [2, 0]], 'Arm, RISC-V')}
    <Note x={262} y={240} tone={tone.wait}>an arc: this one may be seen earlier</Note>
  </>;
}

function AcquireRelease() {
  return <>
    <Label x={92} y={16} size={14} weight={700}>Core 0</Label><Label x={308} y={16} size={14} weight={700}>Core 1</Label>
    <Cell x={22} y={30} w={140} h={32} label="data = 42" fill={tone.value} strong /><path d="M14 74H170" stroke={tone.logic} strokeWidth="4" /><Cell x={22} y={86} w={140} h={32} label="flag = 1" fill={tone.logic} strong />
    <Note x={92} y={138} tone={tone.logic}>release: nothing above</Note><Note x={92} y={154} tone={tone.logic}>may sink below it</Note>
    <Cell x={238} y={86} w={140} h={32} label="flag is 1" fill={tone.logic} strong /><path d="M230 130H386" stroke={tone.logic} strokeWidth="4" /><Cell x={238} y={142} w={140} h={32} label="read data: 42" fill={tone.value} strong />
    <Arrow x1={166} y1={102} x2={234} y2={102} color={tone.logic} width={2.6} />
    <Note x={308} y={56} tone={tone.logic}>acquire: nothing below</Note><Note x={308} y={72} tone={tone.logic}>may rise above it</Note>
  </>;
}

function AtomicTurns() {
  const x = i => 84 + i * 76;
  return <>
    <Note x={x(0)} y={16} anchor="start" tone={c.muted}>time to the right</Note>
    {range(4).map(core => { const y = 26 + core * 38; return <g key={core}>
      <Note x={8} y={y + 20} anchor="start">{`Core ${core}`}</Note><line x1={x(0)} x2={x(4)} y1={y + 31} y2={y + 31} stroke={c.grid} />
      {core > 0 && <rect x={x(0)} y={y + 2} width={core * 76 - 4} height="26" rx="3" fill={tone.wait} fillOpacity=".08" stroke={tone.wait} strokeWidth="1.2" strokeDasharray="4 3" />}
      {core > 0 && <Note x={x(0) + (core * 76 - 4) / 2} y={y + 20} halo="none" tone={tone.wait}>waits</Note>}
      <Cell x={x(core)} y={y} w={72} h={30} label={`${42 + core}→${43 + core}`} fill={tone.value} strong />
      {core < 3 && <Arrow x1={x(core) + 70} y1={y + 31} x2={x(core + 1) + 6} y2={y + 38} color={tone.store} head={6} />}
    </g>; })}
    <Note x={236} y={194} tone={tone.store}>the line moves to the next core each time</Note>
  </>;
}

function SharedChannel() {
  const scale = 300 / 32;
  const parts = [['core 0', 12.8, tone.logic], ['core 1', 12.8, tone.logic], ['core 2', 6.4, tone.wait]];
  let x = 50;
  return <>
    <Note x={200} y={16}>memory channel: 32 GB/s in all</Note>
    <rect x="46" y="26" width="308" height="50" rx="8" fill="none" stroke={tone.store} strokeWidth="2.4" />
    {parts.map(([name, share, fill], i) => { const left = x; x += share * scale; const middle = left + share * scale / 2; return <g key={name}><Cell x={left} y={30} w={share * scale - 1} h={42} label={String(share)} fill={fill} strong /><Arrow x1={middle} y1={106} x2={middle} y2={80} color={fill} /><Box x={middle - 34} y={108} w={68} h={30} lines={[name]} tone={fill} size={13} /></g>; })}
    <Note x={200} y={164} tone={tone.wait}>the third core gets half of what it could use</Note>
    <Note x={200} y={182} tone={c.muted}>a fourth would get nothing extra</Note>
  </>;
}

function ScalingBars() {
  const x = n => 40 + n * 42;
  const y = s => 182 - s * 18.5;
  return <>
    {[0, 2, 4, 6, 8].map(s => <g key={s}><line x1="58" x2="392" y1={y(s)} y2={y(s)} stroke={c.grid} /><Note x={50} y={y(s) + 4} anchor="end" mono tone={c.muted}>{s}</Note></g>)}
    {range(8).map(i => { const n = i + 1; const s = Math.min(n, 2.5); return <g key={n}><rect x={x(n) - 14} y={y(s)} width="28" height={y(0) - y(s)} fill={n < 3 ? tone.good : tone.wait} fillOpacity=".25" stroke={n < 3 ? tone.good : tone.wait} strokeWidth="1.6" /><Note x={x(n)} y={200} mono tone={c.muted}>{n}</Note></g>; })}
    <path d={`M${x(1)} ${y(1)}L${x(8)} ${y(8)}`} stroke={tone.logic} strokeWidth="2" strokeDasharray="5 4" /><Note x={x(5) - 6} y={y(6)} anchor="end" tone={tone.logic}>if nothing were shared</Note>
    <Note x={x(6)} y={y(2.5) - 8} tone={tone.wait}>stuck at 2.5</Note>
    <Note x={8} y={14} anchor="start">speedup</Note><Note x={225} y={220}>number of cores</Note>
  </>;
}

function NumaDistance() {
  const node = (x, name) => <g><Region x={x} y={14} w={160} h={148} label={name} /><Box x={x + 22} y={32} w={116} h={36} lines={['cores']} tone={tone.logic} size={13} /><Box x={x + 22} y={114} w={116} h={36} lines={['memory']} tone={tone.store} size={13} /></g>;
  return <>
    {node(8, 'Node 0')}{node(232, 'Node 1')}
    <Arrow x1={60} y1={69} x2={60} y2={112} color={tone.good} width={3} /><Note x={70} y={95} anchor="start" tone={tone.good}>local 80 ns</Note>
    <Route points={[[146, 50], [200, 50], [200, 132], [252, 132]]} color={tone.wait} width={3} /><Note x={210} y={184} tone={tone.wait}>remote 140 ns, across the link</Note>
  </>;
}

function SmtSlots() {
  const a = [[0, 1], [0], [], [0, 1, 2], [0], [0, 1]];
  const b = [[2], [1], [0, 1], [], [1], []];
  const grid = (left, two) => <g>
    <Label x={left + 86} y={16} size={14} weight={700}>{two ? 'Two threads' : 'One thread'}</Label>
    {range(6).map(cycle => range(4).map(slot => { const own = a[cycle].includes(slot); const other = two && b[cycle].includes(slot); return <Cell key={`${cycle}${slot}`} x={left + cycle * 29} y={28 + slot * 29} w={26} h={26} label={own ? 'A' : other ? 'B' : undefined} fill={own ? tone.logic : other ? tone.value : tone.wait} strong={own || other} empty={!own && !other} />; }))}
    <Note x={left + 86} y={164}>{two ? '14 of 24 slots used' : '9 of 24 slots used'}</Note>
  </g>;
  return <>{grid(14, false)}{grid(214, true)}<Note x={200} y={186} tone={c.muted}>four issue slots down, six cycles across</Note></>;
}

function ReservationLost() {
  const x = step => 72 + step * 54;
  const step = (at, y, label, fill, extra) => <Cell x={x(at)} y={y} w={50} h={30} label={label} fill={fill} strong {...extra} />;
  const reserved = (from, to, y, lost) => <rect x={x(from) + 25} y={y} width={x(to) - x(from) - (lost ? 0 : 2)} height="10" rx="2" fill={tone.value} fillOpacity=".32" stroke={tone.value} strokeWidth="1.4" />;
  return <>
    <Note x={72} y={16} anchor="start" tone={c.muted}>time to the right</Note>
    <Note x={8} y={48} anchor="start">Core 0</Note><line x1={x(0)} x2={x(6)} y1="43" y2="43" stroke={c.grid} />
    {step(0, 28, 'lr 42', tone.store)}{step(3, 28, 'sc 43', tone.bad, { dash: '4 3' })}{step(4, 28, 'lr 43', tone.store)}{step(5, 28, 'sc 44', tone.good)}
    {reserved(0, 2, 62, true)}{reserved(4, 5, 62)}<Note x={x(3) + 25} y={74} tone={tone.bad}>fails</Note><Note x={x(1) - 4} y={90}>reservation</Note>
    <Note x={8} y={124} anchor="start">Core 1</Note><line x1={x(0)} x2={x(6)} y1="119" y2="119" stroke={c.grid} />
    {step(1, 104, 'lr 42', tone.store)}{step(2, 104, 'sc 43', tone.good)}
    <Arrow x1={x(2) + 25} y1={102} x2={x(2) + 25} y2={78} color={tone.bad} width={2.6} /><Cross x={x(2) + 25} y={67} size={6} /><Note x={x(2) + 36} y={96} anchor="start" tone={tone.bad}>cancels it</Note>
    <Note x={8} y={169} anchor="start">Memory</Note>{[42, 42, 43, 43, 43, 44].map((value, i) => <Cell key={i} x={x(i)} y={150} w={50} h={28} label={value} fill={tone.idle} strong={i === 2 || i === 5} />)}
    <Note x={8} y={202} anchor="start" tone={c.muted}>lr = load-reserved, sc = store-conditional</Note>
  </>;
}

export default {
  'reservation-lost': [212, ReservationLost],
  'private-copies': [182, PrivateCopies],
  'sharing-memory-between-cores': [198, StaleCopy],
  'two-promises': [212, TwoPromises],
  'mesi-grid': [206, MesiGrid],
  'cache-coherence': [204, MesiSteps],
  'snooping-and-directories': [192, SnoopDirectory],
  'false-sharing': [192, FalseSharing],
  'ordering-and-atomics': [212, StoreBuffers],
  'allowed-reorderings': [248, AllowedReorderings],
  'acquire-release': [184, AcquireRelease],
  'atomic-turns': [204, AtomicTurns],
  'scaling-and-numa': [190, SharedChannel],
  'scaling-bars': [228, ScalingBars],
  'numa-distance': [194, NumaDistance],
  'smt-slots': [194, SmtSlots],
};
