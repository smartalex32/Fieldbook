import React from 'react';
import {
  Arrow, c, Cell, Cross, Curve, FigurePlot, Head, Label, Lanes, Note, Pointer, Region, Rule, Slots, Tick, tone,
} from '../parts.jsx';

function MeasuredOrArrived() {
  const plot = (y, title, points, wrong) => <g key={title}><Head y={y}>{title}</Head>
    <FigurePlot x={52} y={y + 14} w={330} h={70} xDomain={[0.5, 5.5]} yDomain={[1, 2]} yTicks={[1, 1.5, 2]} xTicks={points.map(([, label], index) => [index + 1, label])}>
      {(px, py) => <><Curve px={px} py={py} tone={tone.work} points={points.map(([level], index) => [index + 1, level])} />{points.map(([level, label], index) => <circle key={label} cx={px(index + 1)} cy={py(level)} r="5" fill={wrong && index === 3 ? tone.fault : tone.work} stroke={c.plot} strokeWidth="1.5" />)}</>}
    </FigurePlot></g>;
  const level = { 81: 1.2, 82: 1.35, 83: 1.5, 84: 1.65, 85: 1.8 };
  return <>{plot(16, 'In the order of measuring, metres', [81, 82, 83, 84, 85].map(n => [level[n], String(n)]))}{plot(146, 'In the order of arriving, metres', [81, 83, 84, 82, 85].map(n => [level[n], String(n)]), true)}<Note x={216} y={274}>number given by the station</Note></>;
}

function ScopeOfOrder() {
  const lane = (y, name, items) => <g key={name}><Note x={8} y={y + 19} anchor="start">{name}</Note><Slots x={108} y={y} w={44} h={28} items={items} tone={tone.stored} mono /></g>;
  return <>
    <Head y={16}>One line for everyone: a total order</Head>{lane(28, 'one path', ['7-1', '12-1', '7-2', '7-3', '12-2'])}
    <Rule y={74} /><Head y={96}>One line per station: two orders</Head>{lane(108, 'station 7', ['7-1', '7-2', '7-3'])}{lane(144, 'station 12', ['12-1', '12-2'])}
    <Note x={108} y={192} anchor="start">7-3 and 12-2: nobody says which was first</Note>
  </>;
}

function FinishReversed() {
  return <Lanes lanes={[{ name: 'Queue' }, { name: 'Worker 1' }, { name: 'Worker 2' }]} x={80} w={306} y={30} gap={60} foot={30} domain={[0, 100]}
    messages={[{ from: 0, to: 1, at: 4, arrive: 12, label: 'v42', tone: tone.message }, { from: 0, to: 2, at: 22, arrive: 34, label: 'v43', tone: tone.message, along: 0.3 }]}
    spans={[{ lane: 1, from: 14, to: 82, tone: tone.work, label: 'slow' }, { lane: 2, from: 36, to: 54, tone: tone.work }]}
    events={[{ lane: 1, at: 84, label: 'v42 saved', tone: tone.fault }, { lane: 2, at: 56, label: 'v43 saved', tone: tone.stored }]}>
    {(px, laneY) => <Note x={px(50)} y={laneY(2) + 26}>v42 left first and overwrites v43 at the end</Note>}
  </Lanes>;
}

function WaitForTheGap() {
  return <>
    <Head y={16}>Passed on</Head><Slots x={8} y={28} w={42} items={['17', '18']} tone={tone.ack} mono />
    <Cell x={112} y={28} w={42} dash="4 3" tone={tone.limit} mono>19?</Cell><Label x={133} y={76} size={13} tone={tone.limit}>gap</Label>
    <Region x={172} y={14} w={112} h={76} label="waiting" tone={tone.limit} /><Slots x={186} y={34} w={42} items={['20', '21']} tone={tone.stored} mono />
    <Arrow x1={340} y1={47} x2={290} y2={47} color={tone.message} /><Cell x={344} y={34} w={42} tone={tone.message} mono>22</Cell>
    <Rule y={106} />
    <Cell x={8} y={120} w={186} h={34} tone={tone.ack}>19 comes: pass 19 to 22</Cell><Cell x={206} y={120} w={186} h={34} tone={tone.limit}>deadline: report a gap</Cell>
  </>;
}

function CounterStartsAgain() {
  return <>
    <Note x={8} y={24} anchor="start">Station-07 is replaced and counts from 1 again</Note>
    <Slots x={52} y={38} w={44} items={['41', '42', '43']} tone={tone.stored} mono /><path d="M200 32v40" stroke={tone.fault} strokeWidth="2.4" strokeDasharray="5 4" /><Slots x={216} y={38} w={44} items={['1', '2', '3']} tone={tone.message} mono />
    <Label x={118} y={86} size={13}>epoch 1</Label><Label x={282} y={86} size={13}>epoch 2</Label>
    <Rule y={100} />
    <Label x={8} y={126} anchor="start" size={13}>number only</Label><Label x={170} y={126} anchor="start" size={13} mono>1 &lt; 43</Label><Label x={256} y={126} anchor="start" size={13} tone={tone.fault}>thrown away</Label><Cross x={380} y={121} />
    <Label x={8} y={154} anchor="start" size={13}>epoch, then number</Label><Label x={170} y={154} anchor="start" size={13} mono>2.1 &gt; 1.43</Label><Label x={256} y={154} anchor="start" size={13} tone={tone.ack}>accepted</Label><Tick x={380} y={149} />
  </>;
}

const sharedLog = [['P0', 6], ['P1', 4], ['P2', 5]];
function GroupsAndPositions() {
  return <>
    {sharedLog.map(([name, count], index) => <g key={name}><Label x={8} y={65 + index * 58} anchor="start" size={13} weight={700}>{name}</Label><Slots x={36} y={46 + index * 58} w={30} h={28} items={Array.from({ length: count }, (_, offset) => String(offset))} tone={tone.stored} mono /></g>)}
    <Pointer x={171} y={44} length={12} tone={tone.work} label="A" /><Pointer x={111} y={44} length={12} tone={tone.ack} label="B" />
    <Pointer x={141} y={102} length={10} tone={tone.work} label="A" /><Pointer x={81} y={102} length={10} tone={tone.ack} label="B" /><Pointer x={171} y={160} length={10} tone={tone.work} label="A" /><Pointer x={51} y={160} length={10} tone={tone.ack} label="B" />
    <Region x={262} y={16} w={130} h={92} label="group A" tone={tone.work} /><Cell x={274} y={34} w={106} h={28} tone={tone.work}>C1: P0, P1</Cell><Cell x={274} y={68} w={106} h={28} tone={tone.work}>C2: P2</Cell>
    <Region x={262} y={130} w={130} h={62} label="group B" tone={tone.ack} /><Cell x={274} y={150} w={106} h={28} tone={tone.ack}>C3: all three</Cell>
    <Note x={36} y={214} anchor="start">A mark shows the next record to read.</Note>
  </>;
}

function RemainderPicks() {
  return <>
    <Note x={48} y={18}>station</Note><Note x={138} y={18}>hash</Note><Note x={238} y={18}>divide by 3</Note><Note x={352} y={18}>partition</Note>
    {[['A', 7], ['B', 8], ['C', 10]].map(([name, hash], index) => {
      const y = 30 + index * 44;
      return <g key={name}><Cell x={22} y={y} w={52} h={30} tone={tone.message}>{name}</Cell><Arrow x1={78} y1={y + 15} x2={112} y2={y + 15} color={tone.machine} /><Cell x={116} y={y} w={44} h={30} tone={tone.machine} mono>{hash}</Cell>
        <Label x={238} y={y + 20} size={13} mono>{Math.floor(hash / 3)} rest {hash % 3}</Label><Arrow x1={290} y1={y + 15} x2={324} y2={y + 15} color={tone.message} /><Cell x={328} y={y} w={48} h={30} strong tone={tone.stored}>P{hash % 3}</Cell></g>;
    })}
    <Note x={200} y={180}>A and C meet on P1. Nothing lands on P0.</Note>
  </>;
}

function HotStation() {
  const bars = [['P0', 70], ['P1', 10], ['P2', 12], ['P3', 8]];
  return <>
    <Head y={16}>Readings per second on each partition</Head>
    {bars.map(([name, value], index) => { const y = 30 + index * 34; return <g key={name}><Label x={30} y={y + 18} anchor="end" size={13} weight={700}>{name}</Label><rect x="38" y={y} width={value * 2.9} height="24" fill={index ? tone.stored : tone.fault} fillOpacity=".25" stroke={index ? tone.stored : tone.fault} strokeWidth="1.8" /><Label x={46 + value * 2.9} y={y + 17} anchor="start" size={13} mono>{value}</Label>
      <Label x={392} y={y + 17} anchor="end" size={13} tone={tone.work}>worker {index + 1}</Label></g>; })}
    <Note x={200} y={186}>Worker 5 would get no partition at all.</Note>
  </>;
}

function ShareOnePartition() {
  const records = [['0', 'done'], ['1', 'W1'], ['2', 'W2'], ['3', 'W1'], ['4', 'free'], ['5', 'free']];
  return <>
    <Head y={16}>Conventional group: one owner for all of P0</Head><Slots x={40} y={28} w={44} items={records.map(([label]) => label)} tone={tone.stored} mono /><path d="M40 62v8H304v-8" fill="none" stroke={tone.work} strokeWidth="2" /><Label x={172} y={88} size={13} tone={tone.work}>worker 1</Label>
    <Rule y={102} />
    <Head y={124}>Share group: records are lent one by one</Head>
    {records.map(([label, holder], index) => <g key={label}><Cell x={40 + index * 44} y={136} w={44} mono tone={holder === 'done' ? tone.machine : tone.stored} dash={holder === 'done' ? '3 4' : undefined}>{label}</Cell><Label x={62 + index * 44} y={182} size={13} tone={holder === 'free' || holder === 'done' ? c.muted : holder === 'W1' ? tone.work : tone.ack}>{holder}</Label></g>)}
    <Note x={330} y={154} anchor="start">30 s</Note><Note x={330} y={171} anchor="start">each</Note>
  </>;
}

function RebuildARange() {
  const px = value => 24 + (value - 1000) * 0.52;
  return <>
    <rect x={px(1000)} y="66" width={px(1200) - px(1000)} height="34" fill={tone.machine} fillOpacity=".06" stroke={tone.machine} strokeDasharray="4 3" /><rect x={px(1200)} y="66" width={px(1600) - px(1200)} height="34" fill={tone.stored} fillOpacity=".15" stroke={tone.stored} strokeWidth="1.8" />
    <rect x={px(1300)} y="66" width={px(1500) - px(1300)} height="34" fill={tone.fault} fillOpacity=".28" stroke={tone.fault} strokeWidth="1.8" /><Label x={px(1400)} y={88} size={13} halo="none">wrong</Label><Label x={px(1100)} y={88} size={13} halo="none">deleted</Label>
    {[[1200, 'first kept', 'start'], [1600, 'end', 'end']].map(([at, name]) => <g key={at}><Label x={px(at)} y={132} size={13}>{name}</Label></g>)}
    {[1200, 1300, 1500, 1600].map(at => <Note key={at} x={px(at)} y={116} mono>{at}</Note>)}
    <Pointer x={px(1300)} y={62} length={18} tone={tone.ack} label="new group" /><Pointer x={px(1597)} y={62} length={18} tone={tone.work} label="live" />
    <Rule y={146} /><Note x={24} y={168} anchor="start">The new group writes a second copy of the view.</Note><Note x={24} y={186} anchor="start">The live group never moves back.</Note>
  </>;
}

function CommitAfterOutput() {
  const row = (y, title, first, second, result, good) => <g key={title}><Head y={y}>{title}</Head><Cell x={8} y={y + 12} w={106} h={32} tone={tone.stored} strong>{first}</Cell><Arrow x1={116} y1={y + 28} x2={138} y2={y + 28} color={tone.machine} /><Cross x={152} y={y + 28} /><Cell x={170} y={y + 12} w={106} h={32} tone={tone.machine} dash="4 3">{second}</Cell>
    <Label x={290} y={y + 26} anchor="start" size={13} tone={good ? tone.limit : tone.fault}>{result[0]}</Label><Label x={290} y={y + 43} anchor="start" size={13} tone={good ? tone.limit : tone.fault}>{result[1]}</Label></g>;
  return <>{row(16, 'Position first, then a crash', 'next is 8', 'write view 7', ['7 is skipped', 'for good'], false)}<Rule y={78} />{row(100, 'Output first, then a crash', 'write view 7', 'next is 8', ['7 is written', 'a second time'], true)}</>;
}

function KeepTheLatest() {
  const before = [['7', '+0.01'], ['12', '+0.05'], ['7', '+0.02'], ['7', '+0.03'], ['12', '+0.04']];
  const row = (y, kept) => before.map(([station, value], index) => { const gone = !kept.includes(index); return <g key={index}><Cell x={14 + index * 75} y={y} w={72} h={44} tone={gone ? tone.machine : tone.stored} dash={gone ? '4 3' : undefined} strong={!gone && kept.length < 5} /><Label x={50 + index * 75} y={y + 18} size={13} tone={gone ? c.muted : c.ink} halo="none">{gone ? 'removed' : 'station ' + station}</Label>{!gone && <Label x={50 + index * 75} y={y + 36} size={13} mono halo="none">{value}</Label>}</g>; });
  return <><Head y={16}>Every correction</Head>{row(26, [0, 1, 2, 3, 4])}<Head y={100}>After compaction: the latest for each station</Head>{row(110, [3, 4])}</>;
}

export default {
  'ordering-orientation': [284, MeasuredOrArrived], 'scope-of-order': [202, ScopeOfOrder],
  'ordering-scopes': [190, FinishReversed], 'wait-for-the-gap': [164, WaitForTheGap], 'counter-starts-again': [166, CounterStartsAgain],
  'partitions-and-groups': [222, GroupsAndPositions], 'remainder-picks': [190, RemainderPicks], 'hot-station': [196, HotStation], 'share-one-partition': [194, ShareOnePartition],
  'retention-and-replay': [196, RebuildARange], 'commit-after-output': [156, CommitAfterOutput], 'keep-the-latest': [164, KeepTheLatest],
};
