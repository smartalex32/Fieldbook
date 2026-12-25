import React from 'react';
import { Arrow, Book, c, Cell, Clock, Curve, Device, Diamond, Dots, FigurePlot, Guide, Link, Mark, Note, Page, Person, Route, Rule, Station, Status, tone } from './parts.jsx';

function StandInLosesReply() {
  return <>
    <Station x={16} y={30} w={90} h={96} screen={['E17', 'waiting']} /><Mark x={61} y={146}>real kiosk</Mark>
    <rect x="284" y="36" width="96" height="84" rx="8" fill={c.plot} stroke={tone.frame} strokeWidth="2" strokeDasharray="6 4" /><Mark x={332} y={64}>script:</Mark><Note x={332} y={84}>lose reply 1</Note><Note x={332} y={102}>send reply 2</Note><Mark x={332} y={146}>stand-in</Mark>
    {[[48, 'E17', tone.need, false], [94, 'E17 again', tone.need, false]].map(([y, text, color]) => <g key={text}><Arrow x1={110} y1={y} x2={280} y2={y} color={color} /><Mark x={195} y={y - 7}>{text}</Mark></g>)}
    <Arrow x1={280} y1={68} x2={206} y2={68} color={tone.fault} dashed="5 4" /><Status x={194} y={68} is="no" r={8} /><Arrow x1={280} y1={118} x2={110} y2={118} color={tone.proof} /><Mark x={195} y={138}>reply</Mark>
    <Note x={200} y={172}>If the check fails here, the fault is in the kiosk.</Note>
  </>;
}

function ThreeStages() {
  const row = (y, name, note, last) => <g key={name}><Mark x={12} y={y + 4} anchor="start" weight={700}>{name}</Mark><Note x={12} y={y + 22} anchor="start">{note}</Note>{last}</g>;
  const kiosk = y => <Station x={142} y={y - 22} w={50} h={52} />;
  return <><g transform="translate(0 16)">
    {row(38, '1 Kiosk', 'one real part', <>{kiosk(38)}<Arrow x1={196} y1={42} x2={232} y2={42} /><rect x="236" y="20" width="54" height="44" rx="6" fill={c.plot} stroke={tone.frame} strokeWidth="2" strokeDasharray="5 4" /><Note x={263} y={47}>script</Note></>)}<Rule y={80} />
    {row(116, '2 Pair', 'both sides real', <>{kiosk(116)}<Arrow x1={196} y1={120} x2={236} y2={120} /><Device kind="database" x={263} y={118} tone={tone.proof} /></>)}<Rule y={160} />
    {row(196, '3 Service', 'with people', <><Person x={118} y={204} s={0.8} />{kiosk(196)}<Arrow x1={196} y1={200} x2={236} y2={200} /><Device kind="database" x={263} y={198} tone={tone.proof} /><Arrow x1={288} y1={200} x2={318} y2={200} color={tone.proof} /><Person x={344} y={204} color={tone.proof} /><Note x={344} y={236}>staff check</Note></>)}
    <Route points={[[384, 24], [384, 218]]} color={tone.change} /></g><Mark x={390} y={18} anchor="end" color={tone.change}>more real parts</Mark>
  </>;
}

function TwoLogsTellWhich() {
  const log = (x, title, lines, color) => <Page x={x} y={44} w={150} h={62} title={title} lines={lines} color={color} mono />;
  return <>
    <Mark x={12} y={22} anchor="start">The same screen can hide two different faults.</Mark>
    {log(12, 'kiosk log', ['sent E17'], tone.work)}{log(176, 'catalogue log', ['nothing'], tone.frame)}<Mark x={336} y={72} anchor="start" color={tone.fault}>request</Mark><Mark x={336} y={89} anchor="start" color={tone.fault}>lost</Mark>
    <g transform="translate(0 78)">{log(12, 'kiosk log', ['sent E17'], tone.work)}{log(176, 'catalogue log', ['posted E17'], tone.proof)}<Mark x={336} y={72} anchor="start" color={tone.fault}>reply</Mark><Mark x={336} y={89} anchor="start" color={tone.fault}>lost</Mark></g>
    <Note x={200} y={208}>Also write down the versions and settings under test.</Note>
  </>;
}

function TwoQuestions() {
  return <>
    <Mark x={100} y={20} weight={700}>Verification</Mark><Note x={100} y={38}>does it meet the limit?</Note><Mark x={300} y={20} weight={700}>Validation</Mark><Note x={300} y={38}>does it serve people?</Note><path d="M200 10V204" stroke={c.line} />
    <Clock x={100} y={92} r={34} turn={0.42} color={tone.work} /><Mark x={100} y={150} mono>2.7 s ≤ 3.0 s</Mark><Status x={100} y={178} is="yes" />
    <Station x={222} y={58} w={76} h={80} screen={['Return', 'queued']} /><Person x={340} y={108} /><path d="M318 54H384V80H350L342 88L340 80H318Z" fill={c.plot} stroke={tone.need} strokeWidth="1.6" /><Mark x={351} y={72} halo="none">queued?</Mark><Mark x={300} y={158}>3 of 5 understood</Mark><Status x={300} y={182} is="no" />
  </>;
}

function FourMethods() {
  const cards = [['test', 'give an input,', 'measure the result'], ['analysis', 'work it out from', 'checked numbers'], ['inspection', 'look at the part', 'or the record'], ['demonstration', 'show it doing', 'the job']];
  const art = [<g key="t"><Book x={-18} y={0} s={0.8} /><Arrow x1={-4} y1={0} x2={12} y2={0} /><Clock x={28} y={0} r={12} /></g>, <Mark key="a" x={0} y={5} mono>4 h ÷ 2 min</Mark>,
    <g key="i"><Page x={-48} y={-18} w={50} h={36} title="E17" /><circle cx="18" cy="-2" r="10" fill="none" stroke={tone.proof} strokeWidth="2.4" /><path d="M25 6L34 16" stroke={tone.proof} strokeWidth="3" /></g>, <g key="d"><Person x={-22} y={4} /><Arrow x1={-6} y1={0} x2={10} y2={0} /><Station x={14} y={-20} w={34} h={40} /></g>];
  return cards.map(([name, first, second], index) => { const x = 102 + index % 2 * 196; const y = 14 + Math.floor(index / 2) * 122; return <g key={name}><rect x={x - 90} y={y} width="180" height="110" rx="6" fill={c.plot} stroke={c.line} strokeWidth="1.6" /><g transform={`translate(${x} ${y + 30})`}>{art[index]}</g><Mark x={x} y={y + 68} weight={700}>{name}</Mark><Note x={x} y={y + 85}>{first}</Note><Note x={x} y={y + 101}>{second}</Note></g>; });
}

function IntervalsAgainstLimit() {
  const x = seconds => 40 + (seconds - 2.3) * 220;
  const runs = [[2.7, 'pass', tone.proof], [2.9, 'cannot tell', tone.limit], [3.3, 'fail', tone.fault]];
  return <>
    <rect x={x(2.3)} y="24" width={x(3) - x(2.3)} height="126" fill={tone.proof} fillOpacity=".08" /><Mark x={x(2.62)} y={18} color={tone.proof}>allowed</Mark><Guide d={`M${x(3)} 10V150`} color={tone.change} width={2.4} /><Mark x={x(3) + 8} y={18} anchor="start" color={tone.change}>limit 3.0 s</Mark>
    {runs.map(([t, name, color], row) => { const y = 48 + row * 38; return <g key={name}><path d={`M${x(t - 0.2)} ${y}H${x(t + 0.2)}M${x(t - 0.2)} ${y - 7}V${y + 7}M${x(t + 0.2)} ${y - 7}V${y + 7}`} stroke={color} strokeWidth="2.6" /><circle cx={x(t)} cy={y} r="5" fill={color} /><Mark x={row === 0 ? x(t - 0.2) - 10 : x(t + 0.2) + 10} y={y + 5} anchor={row === 0 ? 'end' : 'start'} color={color}>{name}</Mark></g>; })}
    <path d={`M${x(2.3)} 150H${x(3.6)}`} stroke={c.axis} strokeWidth="1.8" />{[2.4, 2.7, 3, 3.3, 3.6].map(at => <Note key={at} x={x(at)} y={170} mono>{at.toFixed(1)}</Note>)}<Note x={200} y={190}>seconds, each reading good to ± 0.2</Note>
  </>;
}

function AgreedAndInstalled() {
  const columns = [[70, 'approved', 'A2', '12 h', tone.change], [200, 'station 1', 'A2', '12 h', tone.work], [330, 'station 2', 'A2', '6 h', tone.fault]];
  return <>
    {columns.map(([x, name, release, retry, color], index) => <g key={name}><Mark x={x} y={20} weight={700}>{name}</Mark>{index === 0 ? <Page x={x - 52} y={30} w={104} h={86} color={color} strong title="baseline" lines={['release ' + release, 'retry ' + retry]} /> : <Station x={x - 52} y={30} w={104} h={96} color={index === 2 ? tone.fault : tone.work} screen={['release ' + release, 'retry ' + retry]} />}</g>)}
    <Status x={200} y={148} is="yes" /><Status x={330} y={148} is="no" /><Mark x={330} y={176} color={tone.fault}>different setting</Mark><Mark x={200} y={176} color={tone.proof}>matches</Mark>
    <Note x={200} y={200}>Which one did you test?</Note>
  </>;
}

function ReplayOutlivesMemory() {
  const x = hour => 92 + hour * 7.6;
  const bar = (y, name, from, to, color, text) => <g><Mark x={84} y={y + 19} anchor="end">{name}</Mark><rect x={x(from)} y={y} width={x(to) - x(from)} height="28" fill={color} fillOpacity=".25" stroke={color} strokeWidth="1.8" />{text && <Mark x={(x(from) + x(to)) / 2} y={y + 19} halo="none">{text}</Mark>}</g>;
  return <>
    <rect x={x(24)} y="20" width={x(36) - x(24)} height="120" fill={tone.fault} fillOpacity=".12" /><Mark x={x(30)} y={14} color={tone.fault}>may post twice</Mark>
    {bar(28, 'retry now', 0, 12, tone.work, 'to 12 h')}{bar(66, 'catalogue', 0, 24, tone.proof, 'remembers for 24 h')}{bar(104, 'proposed', 0, 36, tone.change, 'to 36 h')}
    <path d={`M${x(0)} 146H${x(38)}`} stroke={c.axis} strokeWidth="1.8" />{[0, 12, 24, 36].map(hour => <Note key={hour} x={x(hour)} y={166} mono>{hour + ' h'}</Note>)}
  </>;
}

function RepeatOrReuse() {
  const row = (y, change, again, keep) => <g key={change}><Page x={12} y={y} w={112} h={56} color={tone.change} title="change" lines={[change]} /><Arrow x1={128} y1={y + 16} x2={166} y2={y + 16} color={tone.limit} /><Cell x={170} y={y + 2} w={214} color={tone.limit} strong>{again}</Cell><Arrow x1={128} y1={y + 46} x2={166} y2={y + 46} color={tone.proof} dashed="5 4" /><Cell x={170} y={y + 34} w={214} color={tone.proof} dash="5 4">{keep}</Cell></g>;
  return <><Mark x={176} y={16} anchor="start" color={tone.limit}>solid: repeat</Mark><Mark x={276} y={16} anchor="start" color={tone.proof}>dashed: reuse</Mark>{row(26, 'new wording', 'outage trial with patrons', 'queue holds 120 records')}{row(102, 'retry to 36 h', 'lost-reply recovery test', 'slot takes every book size')}<Note x={200} y={182}>Write down why each reused result still applies.</Note></>;
}

function Handover() {
  const items = ['the release and open issues', 'staff practised an outage', 'who to call, day and night', 'how to fall back to the desk'];
  return <>
    <Person x={38} y={78} s={1.3} color={tone.work} /><Mark x={42} y={116}>project</Mark><Person x={360} y={78} s={1.3} color={tone.proof} /><Mark x={358} y={116}>branch</Mark>
    <rect x="86" y="14" width="228" height="118" rx="6" fill={c.plot} stroke={tone.change} strokeWidth="2" />{items.map((text, index) => <g key={text}><Status x={102} y={32 + index * 27} r={7} is={index === 3 ? 'open' : 'yes'} /><Mark x={116} y={37 + index * 27} anchor="start" halo="none" weight={550}>{text}</Mark></g>)}
    <Arrow x1={92} y1={152} x2={308} y2={152} color={tone.change} width={2.6} /><Note x={200} y={174}>responsibility moves only when the list is agreed</Note>
  </>;
}

const oldestAge = [[1, 3], [2, 2], [3, 4], [4, 3], [5, 5], [6, 7], [7, 9], [8, 13]];
function OldestQueuedReturn() {
  return <FigurePlot x={52} y={34} w={318} h={122} xDomain={[0.5, 8.5]} yDomain={[0, 15]} xTicks={[1, 2, 3, 4, 5, 6, 7, 8]} yTicks={[0, 5, 10, 15]} xLabel="week in service (example data)" yLabel="oldest waiting return, hours">{(px, py) => <>
    <Guide d={`M${px(0.5)} ${py(12)}H${px(8.5)}`} color={tone.limit} width={2.2} /><Mark x={px(0.7)} y={py(12) - 7} anchor="start" color={tone.limit}>act above 12 h</Mark><Curve points={oldestAge} px={px} py={py} tone={tone.work} /><Dots points={oldestAge.map(([week, age]) => [px(week), py(age)])} color={tone.work} /><Dots points={[[px(8), py(13)]]} color={tone.fault} r={5.5} />
    <Mark x={px(5.2)} y={py(8.3)} anchor="end">rising for four weeks</Mark></>}</FigurePlot>;
}

function FinalBatch() {
  return <>
    {Array.from({ length: 40 }, (_, index) => <Book key={index} x={26 + index % 20 * 18.3} y={34 + Math.floor(index / 20) * 28} s={0.7} color={index < 38 ? tone.proof : tone.fault} />)}
    <Mark x={26} y={104} anchor="start" color={tone.proof}>38 matched to posted records</Mark><Route points={[[366, 74], [366, 114]]} color={tone.fault} /><Mark x={338} y={104} anchor="end" color={tone.fault}>2 exceptions</Mark>
    <Page x={92} y={120} w={136} h={52} color={tone.change} title="E31" lines={['Sam has the book']} /><Page x={248} y={120} w={136} h={52} color={tone.change} title="E38" lines={['Ines asks patron']} /><Mark x={46} y={152} mono>38 + 2</Mark><Mark x={46} y={170} mono>= 40</Mark>
    <Note x={200} y={196}>Every accepted book has a record or a named owner.</Note>
  </>;
}

export default {
  'stand-in-loses-reply': [184, StandInLosesReply],
  'integration': [264, ThreeStages],
  'two-logs-tell-which': [218, TwoLogsTellWhich],
  'verification-validation': [206, TwoQuestions],
  'four-methods': [252, FourMethods],
  'intervals-against-limit': [200, IntervalsAgainstLimit],
  'agreed-and-installed': [210, AgreedAndInstalled],
  'configuration-change': [176, ReplayOutlivesMemory],
  'repeat-or-reuse': [194, RepeatOrReuse],
  'handover': [186, Handover],
  'operations-retirement': [204, OldestQueuedReturn],
  'final-batch': [206, FinalBatch],
};
