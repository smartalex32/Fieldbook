import React from 'react';
import { analyzeTrace, prioritizeRelease, priorityItems } from '../labs/models.js';
import { Arrow, Cell, Clock, Cross, Curve, Dots, FigurePlot, Glass, Guide, Lines, Link, Mark, Mast, Note, Page, Person, Route, Rule, samples, Screen, Sentence, Status, Tag, tone, c } from './parts.jsx';

function SharedTwoSeconds() {
  const x = seconds => 24 + seconds * 172;
  const parts = [[0, 0.4, 'ingest', tone.need], [0.4, 1, 'transfer', tone.change], [1, 1.8, 'render', tone.work]];
  return <>
    <rect x={x(0)} y="30" width={x(2) - x(0)} height="34" fill={tone.work} fillOpacity=".1" stroke={tone.work} strokeWidth="2" /><Mark x={x(1)} y={52} halo="none">system promise: at most 2.0 s</Mark>
    {[0, 0.4, 1, 1.8, 2].map(at => <Guide key={at} d={`M${x(at)} 64V92`} />)}
    {parts.map(([from, to, name, color]) => <g key={name}><rect x={x(from)} y="92" width={x(to) - x(from)} height="40" fill={color} fillOpacity=".24" stroke={color} strokeWidth="1.8" /><Mark x={(x(from) + x(to)) / 2} y={117} halo="none" mono>{(to - from).toFixed(1)}</Mark><Mark x={(x(from) + x(to)) / 2} y={152}>{name}</Mark></g>)}
    <rect x={x(1.8)} y="92" width={x(2) - x(1.8)} height="40" fill="none" stroke={c.muted} strokeWidth="1.6" strokeDasharray="4 3" /><Mark x={x(1.9)} y={117} halo="none" mono>0.2</Mark><Note x={x(2) + 6} y={152} anchor="end">spare</Note>
    <Note x={x(0)} y={20} anchor="start">reading accepted</Note><Note x={x(2)} y={20} anchor="end">reading on screen</Note>{parts.map(([from, to, name, color]) => <Person key={name} x={(x(from) + x(to)) / 2} y={178} s={0.8} color={color} />)}<Note x={x(1.9) - 4} y={182}>owners</Note>
  </>;
}

function MissedQueue() {
  const bar = (x, w, name, color) => <g><rect x={x} y="52" width={w} height="34" fill={color} fillOpacity=".24" stroke={color} strokeWidth="1.8" /><Mark x={x + w / 2} y={74} halo="none">{name}</Mark></g>;
  return <>
    <Clock x={24} y={24} r={12} color={tone.need} /><Mark x={44} y={29} anchor="start" color={tone.need}>first owner times this</Mark><Clock x={226} y={24} r={12} color={tone.work} /><Mark x={246} y={29} anchor="start" color={tone.work}>second times this</Mark>
    {bar(20, 116, 'transfer', tone.need)}<rect x="136" y="52" width="86" height="34" fill={tone.fault} fillOpacity=".14" stroke={tone.fault} strokeWidth="1.8" strokeDasharray="5 4" /><Mark x={179} y={74} halo="none" color={tone.fault}>waiting</Mark>{bar(222, 154, 'render', tone.work)}
    <path d="M20 40V52M136 40V52M222 40V52M376 40V52" stroke={c.ink} strokeWidth="2" /><Mark x={179} y={110} color={tone.fault}>nobody times the queue</Mark>
    <path d="M20 132H376M20 126V138M376 126V138" fill="none" stroke={tone.proof} strokeWidth="2.4" /><Mark x={198} y={156} color={tone.proof}>time the whole path as well</Mark>
  </>;
}

function InterfaceThatDoesNotFit() {
  return <>
    <Mast x={40} y={60} /><Mark x={40} y={112}>producer</Mark><Screen x={300} y={14} w={90} h={82} station="" value="−3600 s" state="Unknown" color={tone.fault} /><Mark x={344} y={112}>consumer</Mark>
    <Page x={92} y={32} w={150} h={48} color={tone.need} title="reading" lines={['taken 10:00']} mono /><Arrow x1={246} y1={58} x2={294} y2={58} color={tone.need} />
    <Mark x={12} y={146} anchor="start" color={tone.fault}>sent as local summer time, read as UTC</Mark><Note x={12} y={166} anchor="start">A new reading seems to come from the future.</Note>
    <Rule y={180} /><Mark x={12} y={204} anchor="start" color={tone.proof}>agreed contract</Mark><Page x={130} y={188} w={258} h={62} color={tone.proof} lines={['taken: UTC, whole seconds', 'missing or unreadable: Unknown']} gap={20} />
  </>;
}

function FourBoundaries() {
  const layers = [[6, 'BRS', 'organisation: fewer wrong calls', tone.need], [50, 'StRS', 'people: judge a reading at handover', tone.need], [94, 'SyRS', 'whole workspace: show freshness', tone.work], [138, 'SRS', 'software: more than 120 s is Stale', tone.work]];
  return layers.map(([y, short, text, color], index) => { const x = 8 + index * 12; return <g key={short}><rect x={x} y={y} width={384 - index * 24} height={226 - y - index * 12} rx="8" fill={c.plot} /><rect x={x} y={y} width={384 - index * 24} height={226 - y - index * 12} rx="8" fill={color} fillOpacity={0.05 + index * 0.04} stroke={color} strokeWidth="1.8" /><Mark x={x + 12} y={y + 27} anchor="start" weight={700} halo="none">{short}</Mark><Mark x={x + 58} y={y + 27} anchor="start" halo="none">{text}</Mark></g>; });
}

function AgeDecides() {
  const x = age => 110 + age * 1.24;
  return <>
    <Mark x={12} y={22} anchor="start">taken at 100 s, checked at 220 s</Mark><Mark x={388} y={22} anchor="end" mono color={tone.proof}>220 − 100 = 120 s</Mark>
    <rect x="12" y="52" width="86" height="34" fill={tone.frame} fillOpacity=".14" stroke={tone.frame} strokeWidth="1.6" strokeDasharray="4 3" /><rect x={x(0)} y="52" width={x(120) - x(0)} height="34" fill={tone.proof} fillOpacity=".24" stroke={tone.proof} strokeWidth="1.6" /><rect x={x(120)} y="52" width={388 - x(120)} height="34" fill={tone.limit} fillOpacity=".24" stroke={tone.limit} strokeWidth="1.6" />
    <Mark x={55} y={74} halo="none">Unknown</Mark><Mark x={x(60)} y={74} halo="none">Current</Mark><Mark x={(x(120) + 388) / 2} y={74} halo="none">Stale</Mark>
    <circle cx={x(120)} cy="69" r="7" fill={tone.proof} stroke={c.plot} strokeWidth="2.4" /><path d={`M${x(0)} 98H388`} stroke={c.axis} strokeWidth="1.8" />{[0, 60, 120, 180].map(age => <Note key={age} x={x(age)} y={118} mono>{age}</Note>)}<Note x={x(105)} y={138}>age, s</Note><Note x={55} y={106}>no usable</Note><Note x={55} y={123}>time</Note>
    <Mark x={x(120)} y={42} color={tone.proof}>exactly 120: Current</Mark>
  </>;
}

function CopiedDefinition() {
  return <>
    <Mark x={12} y={20} anchor="start" color={tone.fault} weight={700}>two copies</Mark><Page x={12} y={34} w={116} h={48} title="producer" lines={['UTC, seconds']} /><Page x={146} y={34} w={116} h={48} title="consumer" color={tone.fault} lines={['UTC, minutes']} /><Mark x={274} y={56} anchor="start" color={tone.fault}>one was edited</Mark><Note x={274} y={74} anchor="start">the other was not</Note>
    <Rule y={98} /><Mark x={12} y={122} anchor="start" color={tone.proof} weight={700}>one shared version</Mark><Page x={130} y={134} w={140} h={48} color={tone.proof} strong title="contract v2" lines={['UTC, seconds']} />
    <Link x1={84} y1={158} x2={126} y2={158} /><Link x1={274} y1={158} x2={316} y2={158} /><Mark x={12} y={154} anchor="start">producer</Mark><Note x={12} y={172} anchor="start">reads it</Note><Mark x={388} y={154} anchor="end">consumer</Mark><Note x={388} y={172} anchor="end">reads it</Note>
  </>;
}

function TraceBothWays() {
  const at = { need: [66, 26], sys: [66, 92], sw: [66, 158], d: [200, 158], t: [334, 158], v: [334, 26] };
  const node = (key, id, color, name) => <g key={key}><Cell x={at[key][0] - 52} y={at[key][1] - 14} w={104} h={30} color={color} strong mono>{id}</Cell><Note x={at[key][0]} y={at[key][1] + 34}>{name}</Note></g>;
  return <>
    <Arrow x1={66} y1={44} x2={66} y2={76} /><Arrow x1={66} y1={110} x2={66} y2={142} /><Arrow x1={120} y1={158} x2={146} y2={158} /><Route points={[[66, 196], [66, 212], [334, 212], [334, 196]]} color={tone.proof} /><Arrow x1={120} y1={27} x2={280} y2={27} color={tone.proof} />
    {node('need', 'OS-NEED-01', tone.need, '')}{node('sys', 'SYS-01', tone.work, '')}{node('sw', 'SW-01', tone.work, 'classify the age')}{node('d', 'D-01', tone.work, 'classifier')}{node('t', 'T-01', tone.proof, 'boundary test')}{node('v', 'V-01', tone.proof, 'operator task')}
    <Note x={126} y={97} anchor="start">show the freshness</Note><Note x={200} y={18}>judged by</Note><Mark x={200} y={232} color={tone.proof}>checked by</Mark>
  </>;
}

const checks = { 'SYS-01': [2], 'SW-01': [0], 'SW-02': [1], 'IF-01': [3], 'SYS-02': [] };
function DotMatrix() {
  const [left, top] = [92, 44];
  return <>
    {['T-01', 'T-02', 'T-03', 'T-04'].map((name, column) => <Mark key={name} x={left + 28 + column * 56} y={30} mono>{name}</Mark>)}
    {Object.entries(checks).map(([id, columns], row) => <g key={id}><Mark x={82} y={top + row * 30 + 20} anchor="end" mono>{id}</Mark>{[0, 1, 2, 3].map(column => <g key={column}><rect x={left + column * 56} y={top + row * 30} width="56" height="30" fill={columns.length ? 'none' : tone.fault} fillOpacity=".1" stroke={c.line} />{columns.includes(column) && <circle cx={left + 28 + column * 56} cy={top + 15 + row * 30} r="7" fill={tone.proof} />}</g>)}</g>)}
    <Mark x={326} y={top + 140} anchor="start" color={tone.fault}>no check</Mark><Mark x={326} y={top + 20} anchor="start" color={tone.proof}>● planned</Mark>
  </>;
}

function TwoGaps() {
  const row = (y, first, last, gap) => <>
    <Cell x={12} y={y} w={90} h={32} color={tone.need} dash={first ? undefined : '4 3'}>need</Cell><Cell x={152} y={y} w={96} h={32} strong>requirement</Cell><Cell x={298} y={y} w={90} h={32} color={tone.proof} dash={last ? undefined : '4 3'}>planned test</Cell>
    <Link x1={106} y1={y + 16} x2={148} y2={y + 16} broken={!first} color={tone.need} /><Link x1={252} y1={y + 16} x2={294} y2={y + 16} broken={!last} /><Note x={200} y={y + 52}>{gap}</Note></>;
  return <>
    <Mark x={12} y={20} anchor="start" color={tone.fault} weight={700}>orphan</Mark>{row(30, false, true, 'We could test it, but nobody knows why it exists.')}
    <Rule y={98} /><Mark x={12} y={120} anchor="start" color={tone.fault} weight={700}>untested</Mark>{row(130, true, false, 'We know why it exists, but not how we would check it.')}
  </>;
}

function KeepAndMark() {
  return <>
    <Person x={44} y={36} /><Mark x={74} y={32} anchor="start" color={tone.need}>operator</Mark><Note x={74} y={50} anchor="start">hide old readings</Note><Person x={246} y={36} color={tone.work} /><Mark x={276} y={32} anchor="start" color={tone.work}>analyst</Mark><Note x={276} y={50} anchor="start">keep them</Note><path d="M190 22L212 50M212 22L190 50" stroke={tone.fault} strokeWidth="3" strokeLinecap="round" />
    <Arrow x1={96} y1={64} x2={150} y2={92} color={tone.need} /><Arrow x1={300} y1={64} x2={250} y2={92} color={tone.work} /><Screen x={112} y={98} w={176} h={100} time="taken 10:00:00" state="Stale" />
    <Mark x={298} y={136} anchor="start" color={tone.proof}>kept,</Mark><Mark x={298} y={154} anchor="start" color={tone.proof}>and marked</Mark>
  </>;
}

function KanoCurves() {
  return <FigurePlot x={52} y={20} w={328} h={164} xDomain={[0, 10]} yDomain={[-10, 10]} xLabel="how well it is done" xTicks={[[0, 'absent'], [9.2, 'very well']]} yTicks={[[-9, 'low'], [0, '0'], [9, 'high']]}>{(px, py) => <>
    <Curve points={samples(x => -9.5 * Math.exp(-0.5 * x), 0, 10, 40)} px={px} py={py} tone={tone.limit} width={3} dash="7 4" /><Curve points={[[0, -6.5], [10, 6.5]]} px={px} py={py} tone={tone.work} width={3} /><Curve points={samples(x => 9.5 * Math.exp(0.5 * (x - 10)), 0, 10, 40)} px={px} py={py} tone={tone.proof} width={3} dash="2 5" />
    <Mark x={px(2.6)} y={py(-5.6)} anchor="start" color={tone.limit}>basic: station name</Mark><Mark x={px(5.5)} y={py(4.4)} anchor="end" color={tone.work}>performance: search speed</Mark><Mark x={px(8.2)} y={py(8)} anchor="end" color={tone.proof}>extra: one-click shortcut</Mark>
  </>}</FigurePlot>;
}

function PackedTimebox() {
  const x = day => 24 + day * 44;
  const plan = prioritizeRelease(8, 8);
  let day = 0;
  return <>
    <Mark x={12} y={20} anchor="start">8 person-days</Mark>
    {plan.selected.map(id => { const item = priorityItems.find(candidate => candidate.id === id); const from = day; day += item.days; const color = item.required ? tone.limit : tone.proof; return <g key={id}><rect x={x(from)} y="34" width={item.days * 44} height="44" fill={color} fillOpacity=".24" stroke={color} strokeWidth="1.8" /><Mark x={x(from + item.days / 2)} y={61} halo="none">{item.title.split(' ')[id === 'diagnostics' ? 1 : 0].toLowerCase()}</Mark></g>; })}
    <path d={`M${x(0)} 88H${x(8)}`} stroke={c.axis} strokeWidth="1.6" />{[0, 2, 5, 8].map(at => <Note key={at} x={x(at)} y={107} mono>{at}</Note>)}<Mark x={x(2.5)} y={128} color={tone.limit}>must be done</Mark><Mark x={x(6.5)} y={128} color={tone.proof}>best that fits</Mark>
    <Rule y={142} /><Mark x={12} y={166} anchor="start">delay points for each day of work</Mark>
    {[['diagnostics', 9, 3, tone.proof], ['history filter', 5, 2, c.muted], ['export + filter', 13, 6, c.muted]].map(([name, points, days, color], row) => { const y = 180 + row * 28; return <g key={name}><Mark x={120} y={y + 15} anchor="end">{name}</Mark><rect x="130" y={y} width={points / days * 46} height="20" fill={color} fillOpacity=".3" stroke={color} strokeWidth="1.6" /><Note x={138 + points / days * 46} y={y + 15} anchor="start" mono>{`${points} ÷ ${days} = ${(points / days).toFixed(1)}`}</Note></g>; })}
  </>;
}

function ThreeQuestions() {
  return <>
    <Mark x={66} y={20} color={tone.work} weight={700}>verification</Mark><Cell x={12} y={34} w={108} h={28} color={tone.work}>121 s old</Cell><Arrow x1={66} y1={64} x2={66} y2={82} /><Tag x={66} y={98} is="Stale" /><Status x={66} y={132} /><Note x={66} y={164}>as written</Note>
    <Mark x={200} y={20} color={tone.need} weight={700}>validation</Mark><Screen x={146} y={30} w={108} h={64} value={null} state="Stale" /><Person x={176} y={118} /><Mark x={196} y={118} anchor="start">“It is</Mark><Mark x={196} y={135} anchor="start">current.”</Mark><Status x={262} y={110} is="no" /><Note x={200} y={164}>misread in use</Note>
    <Mark x={334} y={20} color={tone.change} weight={700}>acceptance</Mark><Page x={290} y={34} w={40} h={44} color={tone.work} /><Status x={310} y={58} r={9} /><Page x={340} y={34} w={40} h={44} color={tone.need} /><Status x={360} y={58} r={9} is="no" /><Arrow x1={334} y1={82} x2={334} y2={98} color={tone.change} /><Person x={334} y={120} color={tone.change} /><Note x={334} y={164}>owner decides</Note>
    <path d="M134 10V172M278 10V172" stroke={c.line} />
  </>;
}

function FourMethods() {
  return <>
    <Mark x={12} y={20} anchor="start" weight={700}>test: measure it</Mark><Clock x={40} y={62} r={20} turn={0.35} color={tone.proof} /><Arrow x1={66} y1={62} x2={94} y2={62} /><Tag x={136} y={62} is="Stale" />
    <Mark x={212} y={20} anchor="start" weight={700}>demonstration: watch it</Mark><Person x={240} y={62} color={tone.change} /><Guide d="M260 56H284" color={tone.change} /><Screen x={290} y={32} w={88} h={64} value={null} state="Current" />
    <path d="M200 10V214" stroke={c.line} /><Rule y={108} />
    <Mark x={12} y={132} anchor="start" weight={700}>inspection: read it</Mark><Page x={24} y={146} w={104} h={56} title="contract" lines={['time: UTC']} /><Glass x={136} y={180} />
    <Mark x={212} y={132} anchor="start" weight={700}>analysis: work it out</Mark><Mark x={212} y={164} anchor="start" mono>0.4 + 0.6 + 0.8</Mark><Mark x={212} y={186} anchor="start" mono>= 1.8 s</Mark><Note x={280} y={186} anchor="start" mono>≤ 2.0 s</Note>
  </>;
}

function BeforeAndAfterCutoff() {
  return <>
    <Mark x={12} y={20} anchor="start" color={tone.need}>Given: a reading taken at 100 s</Mark><Screen x={12} y={30} w={150} h={100} time="taken 100 s" state="Current" /><Mark x={87} y={148} mono>clock 220 s</Mark><Note x={87} y={166}>age 120 s</Note>
    <Arrow x1={172} y1={80} x2={228} y2={80} color={tone.change} width={2.8} /><Mark x={200} y={62} color={tone.change}>When</Mark><Note x={200} y={106}>1 s passes</Note>
    <Mark x={238} y={20} anchor="start" color={tone.proof}>Then: marked Stale</Mark><Screen x={238} y={30} w={150} h={100} time="taken 100 s" state="Stale" /><Mark x={313} y={148} mono>clock 221 s</Mark><Note x={313} y={166}>age 121 s</Note>
  </>;
}

function NamedVersion() {
  const x = [44, 148, 252, 356];
  return <>
    <path d={`M${x[0]} 74H${x[3]}`} stroke={c.axis} strokeWidth="2.4" />{x.map((at, index) => <g key={at}><circle cx={at} cy="74" r="8" fill={index === 1 ? tone.change : c.plot} stroke={index === 1 ? tone.change : c.axis} strokeWidth="2.4" /><Note x={at} y={102}>{'draft ' + (index + 1)}</Note></g>)}
    <path d="M148 64V24H222L212 35L222 46H148" fill={tone.change} fillOpacity=".2" stroke={tone.change} strokeWidth="2" /><Mark x={178} y={40} halo="none">B-01</Mark><Mark x={232} y={40} anchor="start" color={tone.change}>agreed baseline</Mark>
    <Page x={92} y={118} w={112} h={64} color={tone.change} title="approved" lines={['release owner', '3 December']} /><Mark x={218} y={142} anchor="start">A later draft is only</Mark><Mark x={218} y={160} anchor="start">a proposal until someone</Mark><Mark x={218} y={178} anchor="start">with authority agrees.</Mark>
  </>;
}

function ChangeRipples() {
  const touched = analyzeTrace('SW-01').downstream.map(({ id }) => id);
  const node = (id, x, y, how) => <Cell key={id} x={x - 36} y={y - 14} w={72} h={30} mono color={how === 'start' ? tone.change : how === 'hit' ? tone.limit : tone.frame} strong={how !== 'none'} dash={how === 'none' ? '4 3' : undefined}>{id}</Cell>;
  const how = id => touched.includes(id) ? 'hit' : 'none';
  return <>
    <Mark x={12} y={22} anchor="start" color={tone.change}>C-07: 120 s becomes 90 s</Mark><Arrow x1={64} y1={32} x2={64} y2={86} color={tone.change} width={3} />
    <Arrow x1={102} y1={96} x2={160} y2={62} color={tone.limit} /><Arrow x1={102} y1={102} x2={160} y2={102} color={tone.limit} /><Arrow x1={102} y1={108} x2={160} y2={142} color={tone.limit} /><Arrow x1={238} y1={143} x2={286} y2={143} color={tone.limit} />
    {node('SW-01', 64, 102, 'start')}{node('D-01', 200, 58, how('D-01'))}{node('T-01', 200, 102, how('T-01'))}{node('IF-01', 200, 144, how('IF-01'))}{node('T-04', 326, 144, how('T-04'))}{node('T-03', 326, 18, how('T-03'))}{node('T-02', 326, 58, how('T-02'))}{node('V-01', 326, 102, how('V-01'))}
    <Rule y={172} /><Cell x={12} y={184} w={22} h={18} color={tone.limit} strong /><Mark x={42} y={198} anchor="start">reached by links: review</Mark><Cell x={220} y={184} w={22} h={18} color={tone.frame} dash="4 3" /><Mark x={250} y={198} anchor="start">no link: ask a person</Mark>
  </>;
}

function OldEvidence() {
  return <>
    <Mark x={98} y={20} weight={700}>SW-01, revision 3</Mark><Mark x={302} y={20} weight={700} color={tone.change}>SW-01, revision 4</Mark><Page x={34} y={32} w={128} h={46} lines={['Stale after', '120 s']} gap={18} /><Arrow x1={168} y1={56} x2={232} y2={56} color={tone.change} width={2.8} /><Page x={238} y={32} w={128} h={46} color={tone.change} strong lines={['Stale after', '90 s']} gap={18} />
    <Link x1={98} y1={82} x2={98} y2={112} /><Link x1={302} y1={82} x2={302} y2={112} dash="4 3" color={tone.limit} /><Page x={34} y={116} w={128} h={48} color={tone.proof} title="T-01 passed" lines={['119, 120, 121']} mono /><Page x={238} y={116} w={128} h={48} color={tone.limit} dash="5 4" title="T-01 to run" lines={['89, 90, 91']} mono />
    <Link x1={166} y1={150} x2={234} y2={74} broken /><Note x={200} y={190}>The old pass stays true for the old rule only.</Note>
  </>;
}

export default {
  'req-decomposition-allocation-icds': [202, SharedTwoSeconds],
  'missed-queue': [168, MissedQueue],
  'interface-that-does-not-fit': [260, InterfaceThatDoesNotFit],
  'four-boundaries': [236, FourBoundaries],
  'req-specification-structures': [148, AgeDecides],
  'copied-definition': [194, CopiedDefinition],
  'req-bidirectional-traceability-rtm': [242, TraceBothWays],
  'matrix-of-links': [204, DotMatrix],
  'two-kinds-of-gap': [194, TwoGaps],
  'keep-and-mark': [208, KeepAndMark],
  'kano-curves': [226, KanoCurves],
  'req-prioritization-tradeoffs': [266, PackedTimebox],
  'req-verification-validation-acceptance': [178, ThreeQuestions],
  'four-methods': [220, FourMethods],
  'before-and-after-cutoff': [176, BeforeAndAfterCutoff],
  'named-version': [194, NamedVersion],
  'req-baselines-change-control': [212, ChangeRipples],
  'old-evidence': [202, OldEvidence],
};
