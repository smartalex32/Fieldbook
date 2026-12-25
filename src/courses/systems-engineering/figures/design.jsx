import React from 'react';
import { Ladder } from '../../../components/lab/SystemFigure.jsx';
import { rankReturnOptions, returnOptions } from '../labs/models.js';
import { Arrow, Bar, Bin, Book, Cell, Clock, Curve, Device, Dots, FigurePlot, Guide, Label, Mark, Note, Page, Person, Rule, Span, Station, Status, tone, c } from './parts.jsx';

function FourJobsInOrder() {
  const jobs = [[52, 'detect', 'book arrives'], [150, 'record', 'custody saved'], [250, 'forward', 'event sent'], [348, 'tell', 'patron informed']];
  return <>
    {jobs.map(([x, name, output], index) => <g key={name}><Cell x={x - 38} y={24} w={76} h={36} strong={index === 1}>{name}</Cell><Note x={x} y={80}>{output}</Note>{index > 0 && <Arrow x1={jobs[index - 1][0] + 40} y1={42} x2={x - 40} y2={42} />}</g>)}
    <Rule y={98} /><Mark x={12} y={122} anchor="start" color={tone.change}>state of the return</Mark>
    <rect x="114" y="134" width="172" height="30" fill={tone.limit} fillOpacity=".2" stroke={tone.limit} strokeWidth="1.6" /><rect x="286" y="134" width="102" height="30" fill={tone.proof} fillOpacity=".2" stroke={tone.proof} strokeWidth="1.6" />
    <Mark x={200} y={154} halo="none">queued</Mark><Mark x={337} y={154} halo="none">posted</Mark><Guide d="M150 90V134" /><Note x={388} y={184} anchor="end">changes only when the catalogue confirms</Note>
  </>;
}

function ThreeViews() {
  return <>
    <Mark x={12} y={20} anchor="start" weight={700}>Functional: what must happen</Mark><Book x={40} y={48} s={0.8} /><Arrow x1={58} y1={48} x2={112} y2={48} /><Cell x={116} y={32} w={150} h={32} strong>preserve the return</Cell><Arrow x1={268} y1={48} x2={318} y2={48} /><Page x={322} y={32} w={50} h={34} color={tone.proof} title="E17" />
    <Rule y={82} /><Mark x={12} y={104} anchor="start" weight={700}>Logical: who is responsible</Mark>{[[14, 'intake control'], [148, 'durable queue'], [282, 'synchroniser']].map(([x, name], index) => <Cell key={name} x={x} y={114} w={104} h={32} strong={index === 1}>{name}</Cell>)}<Arrow x1={120} y1={130} x2={146} y2={130} /><Arrow x1={254} y1={130} x2={280} y2={130} />
    <Rule y={164} /><Mark x={12} y={186} anchor="start" weight={700}>Physical: where it runs</Mark>
    <Station x={24} y={198} w={76} h={72} screen={['queue']} /><Mark x={112} y={226} anchor="start">A: inside</Mark><Mark x={112} y={243} anchor="start">the kiosk</Mark>
    <Station x={206} y={198} w={60} h={72} /><Arrow x1={268} y1={234} x2={310} y2={234} color={tone.work} dashed="4 3" /><Device kind="server" x={334} y={230} /><Mark x={334} y={266}>queue</Mark><Mark x={352} y={194}>B: branch box</Mark>
  </>;
}

function TimeBudget() {
  const x = seconds => 24 + seconds * 100;
  const parts = [[0, 0.4, '0.4', 'record', tone.work], [0.4, 2.4, '2.0', 'catalogue reply', tone.limit], [2.4, 2.7, '0.3', 'show', tone.proof]];
  return <>
    {parts.map(([from, to, text, name, color], index) => <g key={name}><rect x={x(from)} y="50" width={x(to) - x(from)} height="44" fill={color} fillOpacity=".25" stroke={color} strokeWidth="1.8" /><Mark x={(x(from) + x(to)) / 2} y={77} halo="none" mono>{text}</Mark><Mark x={index === 0 ? 24 : (x(from) + x(to)) / 2} y={index === 2 ? 34 : 40} anchor={index === 0 ? 'start' : 'middle'}>{name}</Mark></g>)}
    <rect x={x(2.7)} y="50" width={x(3) - x(2.7)} height="44" fill="none" stroke={c.muted} strokeWidth="1.5" strokeDasharray="4 3" /><Mark x={x(3) + 8} y={88} anchor="start">0.3 spare</Mark>
    <Guide d={`M${x(3)} 40V112`} color={tone.fault} width={2.4} /><Mark x={x(3) + 8} y={64} anchor="start" color={tone.fault}>limit</Mark><path d={`M24 104H${x(3.4)}`} stroke={c.axis} strokeWidth="1.8" />{[0, 1, 2, 3].map(at => <Note key={at} x={x(at)} y={126} mono>{at + ' s'}</Note>)}
    <Note x={200} y={152}>planned allowances: 0.4 + 2.0 + 0.3 = 2.7 s</Note>
  </>;
}

function EventBetweenOwners() {
  return <>
    <Station x={12} y={34} w={76} h={84} screen={['Return', 'E17']} /><Mark x={50} y={138}>branch owns</Mark><Device kind="database" x={346} y={74} tone={tone.proof} /><Mark x={340} y={138}>catalogue owns</Mark>
    <Guide d="M200 10V152" color={tone.change} width={2} /><Mark x={200} y={170} color={tone.change}>agreed boundary</Mark>
    <Cell x={112} y={34} w={176} h={24} color={tone.need} strong mono>event E17</Cell><Cell x={112} y={58} w={176} h={24} color={tone.need} mono>book B6</Cell><Cell x={112} y={82} w={176} h={24} color={tone.need} mono>version 1</Cell>
    <Arrow x1={92} y1={122} x2={316} y2={122} color={tone.need} /><Note x={200} y={198}>Both owners read each field in the same way.</Note>
  </>;
}

function LostReply() {
  return <Ladder actors={[{ x: 96, label: 'Kiosk' }, { x: 304, label: 'Catalogue' }]} step={50} messages={[
    { from: 0, to: 1, label: 'post return E17', tone: tone.need, side: 'saves E17', sideAnchor: 'start' },
    { from: 1, to: 0, label: 'posted', lost: true },
    { from: 0, to: 1, label: 'post return E17 again', tone: tone.need, side: 'knows E17', sideAnchor: 'start' },
    { from: 1, to: 0, label: 'already posted', tone: tone.proof, side: 'E17 done', sideAnchor: 'end' },
  ]} />;
}

function RetriesInsideMemory() {
  const x = hour => 84 + hour * 7.8;
  return <>
    <Mark x={76} y={56} anchor="end">kiosk</Mark><rect x={x(0)} y="38" width={x(12) - x(0)} height="28" fill={tone.work} fillOpacity=".25" stroke={tone.work} strokeWidth="1.8" /><Mark x={x(6)} y={57} halo="none">sends again</Mark><Mark x={x(12) + 10} y={57} anchor="start">then asks staff</Mark>
    <Mark x={76} y={102} anchor="end">catalogue</Mark><rect x={x(0)} y="84" width={x(24) - x(0)} height="28" fill={tone.proof} fillOpacity=".25" stroke={tone.proof} strokeWidth="1.8" /><Mark x={x(12)} y={103} halo="none">remembers E17</Mark><Mark x={x(24) + 10} y={103} anchor="start">forgets</Mark>
    <path d={`M${x(0)} 128H${x(36)}`} stroke={c.axis} strokeWidth="1.8" />{[0, 12, 24, 36].map(hour => <Note key={hour} x={x(hour)} y={148} mono>{hour + ' h'}</Note>)}<Mark x={200} y={20}>every automatic repeat falls inside the memory</Mark>
  </>;
}

function CapacityScreen() {
  const base = 176;
  const scale = 0.72;
  return <>
    <path d={`M20 ${base}H380`} stroke={c.axis} strokeWidth="1.8" />
    {returnOptions.map(({ id, name, capacity }, index) => <g key={id}><Bar x={84 + index * 116} base={base} w={62} h={capacity * scale} color={capacity >= 120 ? tone.proof : tone.fault} text={capacity} name={name} /><Status x={84 + index * 116} y={base + 38} is={capacity >= 120 ? 'yes' : 'no'} /></g>)}
    <Guide d={`M20 ${base - 120 * scale}H380`} color={tone.limit} width={2.4} /><Mark x={20} y={base - 120 * scale - 9} anchor="start" color={tone.limit}>needs 120 returns</Mark>
  </>;
}

function ScoresAtHalf() {
  const { results } = rankReturnOptions(50);
  const x = points => 116 + points * 62;
  return <>
    {results.filter(option => option.score !== null).map(({ id, name, recovery, maintenance, score }, row) => { const y = 44 + row * 66; const first = recovery / 2; return <g key={id}>
      <Mark x={106} y={y + 24} anchor="end">{name}</Mark><rect x={x(0)} y={y} width={x(first) - x(0)} height="36" fill={tone.need} fillOpacity=".28" stroke={tone.need} strokeWidth="1.8" /><rect x={x(first)} y={y} width={x(score) - x(first)} height="36" fill={tone.work} fillOpacity=".22" stroke={tone.work} strokeWidth="1.8" />
      <Mark x={x(first / 2)} y={y + 23} halo="none" mono>{`½×${recovery}`}</Mark><Mark x={x((first + score) / 2)} y={y + 23} halo="none" mono>{`½×${maintenance}`}</Mark><Label x={x(score) + 8} y={y + 24} anchor="start" mono>{score.toFixed(1)}</Label></g>; })}
    <path d={`M${x(0)} 158H${x(4)}`} stroke={c.axis} strokeWidth="1.6" />{[0, 1, 2, 3, 4].map(at => <Note key={at} x={x(at)} y={176} mono>{at}</Note>)}
    <rect x="70" y="10" width="13" height="13" fill={tone.need} fillOpacity=".4" stroke={tone.need} /><Mark x={90} y={21} anchor="start">recovery ease</Mark><rect x="206" y="10" width="13" height="13" fill={tone.work} fillOpacity=".35" stroke={tone.work} /><Mark x={226} y={21} anchor="start">maintainability</Mark>
  </>;
}

function RiskOrIssue() {
  return <>
    <Mark x={100} y={20} color={tone.limit} weight={700}>risk: may happen</Mark><Mark x={300} y={20} color={tone.fault} weight={700}>issue: has happened</Mark>
    <Bin x={64} base={146} w={72} h={104} level={0.7} color={tone.limit} /><Book x={100} y={48} s={0.7} /><Guide d="M58 44H142" color={tone.limit} /><Note x={100} y={168}>filling up before</Note><Note x={100} y={185}>staff come back</Note>
    <Station x={260} y={44} w={80} h={102} screen={['Out of', 'service']} color={tone.fault} /><Book x={300} y={120} s={0.8} color={tone.fault} /><Note x={300} y={168}>jammed at 21:40,</Note><Note x={300} y={185}>needs action now</Note><path d="M200 34V186" stroke={c.line} />
  </>;
}

function RoomAfterAlert() {
  return <FigurePlot x={52} y={30} w={320} h={136} xDomain={[0, 11]} yDomain={[0, 165]} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[0, 60, 120, 150]} xLabel="hours since the bin was emptied" yLabel="books in the bin">{(px, py) => <>
    <Guide d={`M${px(0)} ${py(150)}H${px(11)}`} color={tone.fault} width={2.2} /><Guide d={`M${px(0)} ${py(120)}H${px(11)}`} color={tone.limit} width={2.2} /><Curve points={[[0, 0], [10, 150]]} px={px} py={py} tone={tone.work} width={3} />
    <Dots points={[[px(8), py(120)]]} color={tone.limit} r={5} /><Dots points={[[px(10), py(150)]]} color={tone.fault} r={5} /><Mark x={px(0.2)} y={py(120) + 17} anchor="start" color={tone.limit}>alert at 120</Mark><Mark x={px(0.2)} y={py(150) - 6} anchor="start" color={tone.fault}>full at 150</Mark>
    <Span x1={px(8)} y1={py(70)} x2={px(10)} y2={py(70)} color={tone.limit} /><Guide d={`M${px(8)} ${py(116)}V${py(62)}M${px(10)} ${py(146)}V${py(62)}`} /><Mark x={px(9)} y={py(46)}>2 h to react</Mark></>}</FigurePlot>;
}

function WhatRemains() {
  const x = hour => 34 + (hour - 18) * 56;
  return <>
    <path d={`M${x(18)} 92H${x(24)}`} stroke={c.axis} strokeWidth="2" />{[18, 20, 22, 24].map(hour => <Note key={hour} x={x(hour)} y={112} mono>{(hour === 24 ? '00' : hour) + ':00'}</Note>)}
    <rect x={x(18)} y="66" width={x(20) - x(18)} height="24" fill={tone.proof} fillOpacity=".25" stroke={tone.proof} strokeWidth="1.6" /><Mark x={x(19)} y={83} halo="none">staff here</Mark><Person x={x(20) + 24} y={76} s={0.8} color={tone.proof} /><Arrow x1={x(20) + 38} y1={76} x2={x(20) + 62} y2={76} color={tone.proof} />
    <Clock x={x(22)} y={42} /><Mark x={x(22)} y={20} color={tone.limit}>alert: nobody sees it</Mark><Arrow x1={x(22)} y1={58} x2={x(22)} y2={88} color={tone.limit} />
    <Station x={24} y={130} w={104} h={84} screen={['Full. Use', 'Elm Road.']} open={false} /><Mark x={146} y={158} anchor="start">The slot shuts before it takes a book.</Mark><Note x={146} y={178} anchor="start">Left over: some patrons are turned away.</Note><Note x={146} y={196} anchor="start">Someone named must accept that.</Note>
  </>;
}

export default {
  'four-jobs-in-order': [196, FourJobsInOrder],
  'architecture-views': [282, ThreeViews],
  'time-budget': [164, TimeBudget],
  'event-between-owners': [208, EventBetweenOwners],
  'interface-contracts': [270, LostReply],
  'retries-inside-memory': [158, RetriesInsideMemory],
  'capacity-screen': [230, CapacityScreen],
  'trade-studies': [186, ScoresAtHalf],
  'risk-or-issue': [196, RiskOrIssue],
  'technical-risk': [214, RoomAfterAlert],
  'what-remains': [222, WhatRemains],
};
