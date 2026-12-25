import React from 'react';
import { Arrow, Bin, Book, c, Cell, Curve, Device, Diamond, Dots, FigurePlot, Guide, Link, Mark, Note, Page, Person, Route, Rule, Sentence, Station, Status, tone, Wire } from './parts.jsx';

function ReturnsServiceParts() {
  const steps = [[62, 'detector', 'senses the book'], [200, 'local queue', 'keeps the record'], [338, 'display', 'tells patron']];
  return <>
    <rect x="8" y="10" width="384" height="126" rx="8" fill={tone.work} fillOpacity=".05" stroke={tone.work} strokeWidth="1.6" />
    <Mark x={20} y={30} anchor="start" color={tone.work}>intake station</Mark>
    {steps.map(([x, name, job]) => <g key={name}><Cell x={x - 46} y={50} w={92} h={34} strong>{name}</Cell><Note x={x} y={104}>{job}</Note></g>)}
    <Arrow x1={108} y1={67} x2={152} y2={67} /><Arrow x1={248} y1={67} x2={292} y2={67} />
    <Mark x={200} y={126} halo="none">none of them alone can confirm custody</Mark>
    <Person x={60} y={170} color={tone.proof} /><Mark x={84} y={172} anchor="start">branch staff match the book to the loan</Mark>
    <Arrow x1={200} y1={190} x2={200} y2={212} color={tone.proof} width={2.6} />
    <Mark x={200} y={232} weight={700}>outcome: the book is back and the record agrees</Mark>
  </>;
}

function BoundaryAndNeighbours() {
  return <>
    <rect x="124" y="28" width="152" height="196" rx="10" fill={tone.work} fillOpacity=".06" stroke={tone.work} strokeWidth="2.2" strokeDasharray="8 5" />
    <Mark x={200} y={20} color={tone.work} weight={700}>Alder returns service</Mark>
    <Station x={152} y={44} screen={['Return', 'received']} />
    <Person x={200} y={174} color={tone.proof} /><Note x={200} y={208}>branch staff</Note>
    <Person x={42} y={92} s={1.3} /><Mark x={42} y={130}>patron</Mark>
    <Device kind="database" x={350} y={86} tone={tone.frame} label="catalogue" size={13} labelY={46} /><Note x={346} y={150}>another owner</Note>
    <Book x={92} y={58} s={0.7} /><Arrow x1={66} y1={76} x2={146} y2={76} color={tone.need} /><Arrow x1={146} y1={104} x2={66} y2={104} color={tone.work} /><Note x={94} y={122}>status</Note>
    <Arrow x1={252} y1={76} x2={324} y2={76} color={tone.work} /><Mark x={302} y={66}>event</Mark>
    <Arrow x1={324} y1={98} x2={252} y2={98} color={tone.proof} /><Note x={300} y={115}>reply</Note>
    <Note x={62} y={192}>power, opening</Note><Note x={62} y={209}>hours, network</Note><Note x={62} y={174}>around it:</Note>
  </>;
}

function GatesOverALife() {
  const stages = [[8, 'idea'], [100, 'build'], [192, 'pilot'], [298, 'in service']];
  return <>
    {stages.map(([x, name], index) => <Cell key={name} x={x} y={50} w={index === 3 ? 94 : 68} h={36} strong={index === 2}>{name}</Cell>)}
    <Arrow x1={78} y1={68} x2={98} y2={68} /><Arrow x1={170} y1={68} x2={190} y2={68} />
    <Wire d="M262 68H266" tone={c.ink} /><Diamond x={279} y={68} w={26} h={40} strong /><Mark x={279} y={36} color={tone.change}>gate</Mark>
    <Route points={[[279, 90], [279, 112], [134, 112], [134, 90]]} color={tone.fault} dash="5 4" /><Wire d="M292 68H298" tone={c.ink} /><Mark x={206} y={130} color={tone.fault}>revise</Mark>
    <Page x={192} y={146} w={176} h={62} color={tone.proof} title="evidence for the gate" lines={['staff matched the books', 'from an outage']} /><Note x={100} y={182}>no evidence,</Note><Note x={100} y={199}>no expansion</Note>
  </>;
}

function NeedBehindRequest() {
  const options = [[70, 'printed slip'], [200, 'message'], [330, 'spoken code']];
  return <>
    <Person x={40} y={44} s={1.2} /><path d="M70 26H214a6 6 0 0 1 6 6V52a6 6 0 0 1-6 6H84L70 66V58Z" fill={c.plot} stroke={tone.need} strokeWidth="1.8" /><Mark x={145} y={47}>“I want a printer.”</Mark>
    <Arrow x1={226} y1={42} x2={262} y2={42} color={tone.need} /><Mark x={328} y={38}>Why?</Mark><Note x={328} y={56}>“So I can prove it.”</Note>
    <Cell x={60} y={92} w={280} h={36} color={tone.need} strong>need: proof that the library has the book</Cell>
    {options.map(([x, name], index) => <g key={name}><Arrow x1={200} y1={130} x2={x} y2={168} color={tone.work} dashed={index ? '5 4' : undefined} /><Cell x={x - 52} y={172} w={104} h={30} dash={index ? '5 4' : undefined}>{name}</Cell></g>)}
    <Note x={200} y={224}>three ways to meet the same need</Note>
  </>;
}

function OneOutageNight() {
  const x = hour => 24 + (hour - 20) * 27;
  return <>
    <rect x={x(20.5)} y="34" width={x(31) - x(20.5)} height="22" fill={tone.fault} fillOpacity=".14" stroke={tone.fault} strokeWidth="1.5" strokeDasharray="5 4" /><Mark x={x(25.8)} y={50} halo="none">catalogue out of reach</Mark>
    <path d={`M${x(20)} 78H${x(33.4)}`} stroke={c.axis} strokeWidth="2" />{[[20, '20:00'], [24, '00:00'], [28, '04:00'], [32, '08:00']].map(([hour, text]) => <g key={text}><path d={`M${x(hour)} 73V83`} stroke={c.axis} strokeWidth="2" /><Note x={x(hour)} y={100} mono>{text}</Note></g>)}
    <Book x={x(22)} y={74} s={0.8} /><Arrow x1={x(22)} y1={110} x2={x(22)} y2={130} color={tone.work} />
    <circle cx={x(32)} cy="78" r="6" fill={tone.proof} /><Arrow x1={x(32)} y1={110} x2={x(32)} y2={130} color={tone.proof} />
    <Cell x={14} y={134} w={176} h={52} color={tone.limit} strong /><Mark x={102} y={156} halo="none">“We have your book.</Mark><Mark x={102} y={174} halo="none">Record update waiting.”</Mark>
    <Cell x={246} y={134} w={146} h={52} color={tone.proof} strong /><Mark x={319} y={156} halo="none">staff match books</Mark><Mark x={319} y={174} halo="none">and records</Mark>
    <Note x={102} y={208}>accepted and queued</Note><Note x={319} y={208}>accepted and posted</Note>
  </>;
}

function TwoFactsOneScreen() {
  const rows = [['Is the book in the library?', 'yes', 'yes'], ['Is the loan cleared?', 'open', 'yes']];
  return <>
    <Mark x={262} y={22} color={tone.limit}>queued</Mark><Mark x={346} y={22} color={tone.proof}>posted</Mark>
    {rows.map(([question, queued, posted], row) => <g key={question}><Mark x={12} y={57 + row * 44} anchor="start">{question}</Mark><Status x={262} y={52 + row * 44} is={queued} r={13} /><Status x={346} y={52 + row * 44} is={posted} r={13} /></g>)}
    <Rule y={122} />
    {[[68, tone.need, 'patron', 'can I go home?'], [200, tone.proof, 'branch staff', 'where is the book?'], [332, tone.frame, 'catalogue owner', 'is the record right?']].map(([x, color, who, asks]) => <g key={who}><Person x={x} y={152} color={color} /><Mark x={x} y={186}>{who}</Mark><Note x={x} y={204}>{asks}</Note></g>)}
  </>;
}

function RequirementAnatomy() {
  const x = seconds => 40 + seconds * 88;
  return <>
    <Mark x={12} y={20} anchor="start" weight={700} color={tone.work}>R1</Mark>
    <Sentence x={40} y={20} parts={[['With the catalogue reachable', tone.limit], ', the ', ['service', tone.work]]} />
    <Sentence x={40} y={42} parts={['shall display a ', ['posted confirmation', tone.proof]]} /><Sentence x={40} y={64} parts={[['within 3.0 s', tone.change], ' of detecting the deposit.']} />
    {[[12, tone.limit, 'condition'], [112, tone.work, 'who'], [178, tone.proof, 'result'], [252, tone.change, 'limit']].map(([at, color, name]) => <g key={name}><rect x={at} y={82} width="12" height="12" rx="2" fill={color} /><Note x={at + 18} y={93} anchor="start">{name}</Note></g>)}
    <rect x={x(0)} y="136" width={x(3) - x(0)} height="26" fill={tone.proof} fillOpacity=".18" /><path d={`M${x(0)} 162H${x(3.9)}`} stroke={c.axis} strokeWidth="2" />
    <Guide d={`M${x(3)} 126V170`} color={tone.change} width={2.2} />{[0, 1, 2, 3].map(at => <Note key={at} x={x(at)} y={182} mono>{at + ' s'}</Note>)}
    <Book x={x(0)} y={148} s={0.8} /><Mark x={x(0) - 28} y={124} anchor="start">deposit detected</Mark><circle cx={x(2.4)} cy="149" r="6" fill={tone.proof} /><Mark x={x(2.4)} y={124}>screen says posted</Mark><Mark x={x(3) + 8} y={153} anchor="start" color={tone.change}>too late</Mark>
  </>;
}

function BooksDuringOutage() {
  return <FigurePlot x={54} y={36} w={318} h={132} xDomain={[0, 4.4]} yDomain={[0, 160]} xTicks={[0, 1, 2, 3, 4]} yTicks={[0, 40, 80, 120]} xLabel="hours since the catalogue stopped" yLabel="books accepted">{(px, py) => <>
    <Guide d={`M${px(0)} ${py(120)}H${px(4.4)}`} color={tone.limit} width={2.2} /><Mark x={px(0.1)} y={py(120) - 8} anchor="start" color={tone.limit}>R2 asks for 120</Mark>
    <Curve points={[[0, 1], [238 / 60, 120]]} px={px} py={py} tone={tone.work} width={3} /><Dots points={[0, 60, 120, 180, 238].map(m => [px(m / 60), py(1 + m / 2)])} color={tone.work} />
    <Mark x={px(2.35)} y={py(44)} anchor="start">one book every 2 min</Mark></>}</FigurePlot>;
}

function TraceBothWays() {
  return <>
    <Page x={120} y={10} w={160} h={46} color={tone.need} title="Branch need" lines={['returns in an outage']} /><Page x={120} y={86} w={160} h={46} title="R2" strong lines={['accept 120 in 4 h']} />
    <Page x={20} y={166} w={160} h={46} title="Queue design" lines={['at least 120 records']} /><Page x={220} y={166} w={160} h={46} title="Outage test" lines={['written procedure']} />
    <Page x={220} y={242} w={160} h={46} color={tone.proof} dash="5 4" title="Result" lines={['not recorded yet']} />
    <Link x1={200} y1={58} x2={200} y2={84} /><Link x1={150} y1={134} x2={110} y2={164} /><Link x1={250} y1={134} x2={290} y2={164} /><Link x1={300} y1={214} x2={300} y2={240} dash="4 4" color={tone.limit} />
    <Arrow x1={40} y1={130} x2={40} y2={40} color={tone.need} /><Mark x={52} y={76} anchor="start">why?</Mark><Arrow x1={362} y1={40} x2={362} y2={130} color={tone.proof} /><Mark x={350} y={76} anchor="end">proof?</Mark>
    <Note x={100} y={256}>a planned test is</Note><Note x={100} y={273}>not evidence yet</Note>
  </>;
}

function SmallestPartLimits() {
  const scale = 0.72;
  return <><Bin x={60} base={150} w={90} h={100 * scale} level={1} color={tone.fault} /><Mark x={105} y={118} halo="none">bin: 100</Mark>
    <Bin x={240} base={150} w={90} h={150 * scale} level={100 / 150} color={tone.proof} /><Mark x={285} y={32}>queue: 150 records</Mark><Mark x={285} y={118} halo="none">100 used</Mark>
    <Guide d={`M20 ${150 - 120 * scale}H380`} color={tone.limit} width={2.2} /><Mark x={194} y={150 - 120 * scale - 8} color={tone.limit}>120</Mark>
    <path d="M20 150H380" stroke={c.axis} strokeWidth="2" /><Mark x={200} y={176}>Together they accept 100 returns, 20 short of R2.</Mark></>;
}

export default {
  'returns-service-parts': [246, ReturnsServiceParts],
  'system-lifecycle': [236, BoundaryAndNeighbours],
  'gates-over-a-life': [220, GatesOverALife],
  'need-behind-request': [236, NeedBehindRequest],
  'stakeholder-needs': [222, OneOutageNight],
  'two-facts-one-screen': [216, TwoFactsOneScreen],
  'requirement-anatomy': [196, RequirementAnatomy],
  'books-during-outage': [216, BooksDuringOutage],
  'measurable-requirements': [298, TraceBothWays],
  'smallest-part-limits': [190, SmallestPartLimits],
};
