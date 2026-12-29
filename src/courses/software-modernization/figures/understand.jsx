import React from 'react';
import { c, Cross, Label, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Curve, FigurePlot } from '../../../components/lab/FigurePlot.jsx';
import { Arrow, Bubble, Cell, Heading, Lines, Paper, Person, Screen, Store, tone } from '../parts.jsx';

function ThreePromises() {
  const card = (x, person, time, lines, name) => <g>
    <Paper x={x} y={42} w={112} h={92}><Label x={x + 12} y={64} anchor="start" size={13} weight={700} halo="none">{name}</Label><Lines x={x + 12} y={92} anchor="start" gap={20} weight={500} halo="none" lines={lines} /></Paper>
    <Label x={x + 56} y={24} size={13} mono weight={500} tone={c.muted}>{time}</Label><Person x={x + 56} y={166} /><Label x={x + 56} y={202} size={13}>{person}</Label>
  </g>;
  return <>{card(8, 'operator', '09:10', ['drill, 3 days', '12.35'], 'Quote')}{card(144, 'borrower', '14:00', ['please return', 'by Friday'], 'Notice')}{card(280, 'staff', '17:30', ['8 loans', '96.40'], 'Report')}</>;
}

function GoalAndConstraint() {
  return <>
    <Heading y={20}>Today: one release for a fee rule</Heading><rect x="8" y="30" width="384" height="58" rx="8" fill={tone.old} fillOpacity=".1" stroke={tone.old} strokeWidth="2" />
    {['fees', 'loans', 'notices', 'report'].map((name, index) => <Cell key={name} x={18 + index * 93} y={42} w={84} h={34} tone={tone.old} strong={index === 0}>{name}</Cell>)}
    <Heading y={122}>Goal: release the fee rule alone</Heading><Cell x={8} y={134} w={96} h={48} tone={tone.next} strong>fees</Cell>
    <rect x="124" y="134" width="268" height="48" rx="8" fill={tone.old} fillOpacity=".1" stroke={tone.old} strokeWidth="2" />
    {['loans', 'notices', 'report'].map((name, index) => <Label key={name} x={172 + index * 86} y={163} size={13}>{name}</Label>)}
    <path d="M56 188V206H344V188" fill="none" stroke={tone.good} strokeWidth="2" /><Label x={200} y={224} size={13} tone={tone.good}>constraint: the report still shows the quoted fee</Label>
  </>;
}

function DependencyDirection() {
  return <>
    <Cell x={8} y={20} w={128} h={44} tone={tone.person}>Booking screen</Cell><Cell x={262} y={20} w={130} h={44} tone={tone.old} strong>Fee calculator</Cell>
    <Arrow x1={138} y1={42} x2={258} y2={42} /><Label x={198} y={34} size={13}>calls</Label>
    <Cell x={8} y={148} w={128} h={44} tone={tone.old}>Loan ledger</Cell><Cell x={262} y={148} w={130} h={44} tone={tone.person}>Day-end report</Cell>
    <Arrow x1={72} y1={68} x2={72} y2={144} /><Label x={82} y={110} anchor="start" size={13}>writes the fee</Label>
    <Arrow x1={258} y1={170} x2={140} y2={170} /><Label x={198} y={162} size={13}>reads</Label>
    <Label x={200} y={218} size={13} weight={500}>each arrow starts at the part that needs the other</Label>
  </>;
}

function TraceWindow() {
  const x = hour => 20 + (hour - 8) * 36;
  return <>
    <path d="M20 84H380" stroke={c.axis} strokeWidth="2" />{[8, 12, 16].map(hour => <g key={hour}><path d={`M${x(hour)} 84v6`} stroke={c.axis} /><Label x={hour === 8 ? 12 : x(hour)} y={106} anchor={hour === 8 ? 'start' : 'middle'} size={13} mono weight={500}>{String(hour).padStart(2, '0')}:00</Label></g>)}
    <rect x={x(10)} y="38" width="36" height="46" fill={tone.next} fillOpacity=".2" stroke={tone.next} strokeWidth="2" /><Label x={x(10.5)} y={28} size={13} tone={tone.next}>trace, 1 hour</Label>
    {[8.4, 9.2, 10.2, 10.6, 11.4, 12.7, 13.5, 14.2, 15.6].map(hour => <circle key={hour} cx={x(hour)} cy="66" r="4.5" fill={tone.person} fillOpacity={hour > 10 && hour < 11 ? 1 : 0.4} />)}
    <rect x={x(17.4) - 13} y="50" width="26" height="26" rx="3" fill={tone.old} /><Label x={390} y={28} anchor="end" size={13} tone={tone.old}>17:30 report job</Label>
    <Label x={200} y={136} size={13}>the trace saw 2 quotes and no report</Label>
  </>;
}

function IndirectLink() {
  const step = (x, y, w, name) => <Cell x={x} y={y} w={w} h={36} tone={tone.old}>{name}</Cell>;
  return <>
    {step(8, 30, 96, 'calculator')}{step(152, 30, 96, 'booking')}{step(152, 118, 96, 'ledger')}{step(296, 118, 96, 'report')}
    <Arrow x1={106} y1={48} x2={148} y2={48} color={tone.person} /><Arrow x1={200} y1={68} x2={200} y2={114} color={tone.person} /><Arrow x1={250} y1={136} x2={292} y2={136} color={tone.person} />
    {[[127, 24], [232, 96], [271, 160]].map(([x, y], index) => <Label key={index} x={x} y={y} size={13} mono tone={tone.person}>12.35</Label>)}
    <Wire d="M56 68V172H344V158" tone={tone.rest} dash="4 5" /><Label x={200} y={192} size={13} weight={500} tone={c.muted}>no line of code connects these two</Label>
  </>;
}

function SourceAndProcess() {
  return <>
    <Heading y={20}>In the source</Heading><Heading x={196} y={20}>While it runs</Heading>
    <rect x="8" y="32" width="160" height="146" rx="6" fill={c.surface} stroke={c.axis} />
    {[['loans/', 24], ['  booking', 40], ['  fees', 40], ['jobs/', 24], ['  late fees', 40]].map(([name, x], index) => <Label key={index} x={x} y={58 + index * 26} anchor="start" size={13} mono weight={name === '  fees' ? 700 : 500} tone={name === '  fees' ? tone.old : c.ink} halo="none">{name.trim()}</Label>)}
    <rect x="196" y="32" width="196" height="66" rx="8" fill="none" stroke={tone.old} strokeWidth="2" /><Label x={206} y={50} anchor="start" size={13} weight={500}>web process</Label><Cell x={206} y={60} w={82} tone={tone.rest}>booking</Cell><Cell x={300} y={60} w={82} tone={tone.old} strong>fees</Cell>
    <rect x="196" y="112" width="196" height="66" rx="8" fill="none" stroke={tone.old} strokeWidth="2" /><Label x={206} y={130} anchor="start" size={13} weight={500}>nightly process</Label><Cell x={206} y={140} w={82} tone={tone.rest}>late fees</Cell><Cell x={300} y={140} w={82} tone={tone.old} strong>fees</Cell>
    <Label x={200} y={204} size={13} weight={500}>one folder called fees, loaded in two processes</Label>
  </>;
}

function EvidenceOnTheMap() {
  const row = (y, from, to, dash, colour, mark, text) => <g><Cell x={8} y={y} w={92} h={32} tone={tone.rest}>{from}</Cell><Wire d={`M102 ${y + 16}H166`} tone={colour} dash={dash} /><Arrow x1={164} y1={y + 16} x2={172} y2={y + 16} color={colour} /><Cell x={176} y={y} w={76} h={32} tone={tone.old}>{to}</Cell>
    {mark}<Lines x={284} y={y + 29 - text.length * 8} anchor="start" gap={16} weight={500} lines={text} /></g>;
  return <>
    {row(16, 'booking', 'fees', undefined, tone.good, <Tick x={267} y={32} />, ['seen in a trace'])}
    {row(68, 'report', 'ledger', '7 4', tone.limit, <Label x={267} y={89} size={15} tone={tone.limit}>~</Label>, ['only in the', 'job settings'])}
    {row(120, 'reviewer', 'ledger?', '2 5', tone.stop, <Label x={267} y={141} size={15} tone={tone.stop}>?</Label>, ['ask the owner'])}
    <Label x={200} y={184} size={13} weight={500}>start where the fee change can reach</Label>
  </>;
}

function FeePathTwice() {
  const path = (y, after) => <g>
    <Cell x={8} y={y} w={112} h={38} tone={tone.rest}>Booking</Cell><Cell x={262} y={y} w={130} h={38} tone={after ? tone.next : tone.old} strong dash={after ? '6 4' : undefined}>{after ? 'Fee interface' : 'Calculator'}</Cell>
    <Wire d={`M122 ${y + 19}H252`} tone={after ? tone.next : tone.old} dash={after ? '6 4' : undefined} /><Arrow x1={250} y1={y + 19} x2={258} y2={y + 19} color={after ? tone.next : tone.old} /><Label x={190} y={y + 12} size={13} weight={500}>asks for a fee</Label>
    <Cell x={8} y={y + 74} w={112} h={38} tone={tone.old}>Loan ledger</Cell><Cell x={262} y={y + 74} w={130} h={38} tone={tone.rest}>Day-end report</Cell>
    <Arrow x1={64} y1={y + 40} x2={64} y2={y + 71} /><Label x={74} y={y + 61} anchor="start" size={13} weight={500}>writes</Label><Arrow x1={258} y1={y + 93} x2={124} y2={y + 93} /><Label x={190} y={y + 86} size={13} weight={500}>reads</Label>
  </g>;
  return <>
    <Heading y={20} tone={tone.old}>Now, as recovered</Heading>{path(32, false)}
    <path d="M8 162H392" stroke={c.line} /><Heading y={186} tone={tone.next}>Next, as proposed</Heading>{path(198, true)}
    <Label x={327} y={256} size={13} weight={500} tone={tone.next}>old or new inside</Label>
  </>;
}

function WhereItHurts() {
  const months = Array.from({ length: 12 }, (_, index) => index);
  return <>
    <Heading y={20}>Changes in the last year</Heading>
    {[['fee rule', [0, 2, 3, 5, 6, 8, 9, 11], tone.stop], ['old report', [], tone.old]].map(([name, dates, colour], row) => { const y = 62 + row * 52; return <g key={name}>
      <Label x={8} y={y + 5} anchor="start" size={13}>{name}</Label><path d={`M92 ${y}H384`} stroke={c.axis} strokeWidth="1.6" />{months.map(month => <path key={month} d={`M${98 + month * 25} ${y - 5}v10`} stroke={c.axis} />)}
      {dates.map(month => <rect key={month} x={91 + month * 25} y={y - 13} width="14" height="26" rx="3" fill={colour} fillOpacity=".7" />)}
    </g>; })}
    <Label x={238} y={98} size={13} tone={tone.stop}>8 × 6 hours of coordination</Label><Label x={238} y={146} size={13} weight={500}>ugly, and nobody had to touch it</Label>
  </>;
}

function BreakEven() {
  return <FigurePlot x={52} y={34} w={326} h={150} xDomain={[0, 10]} yDomain={[0, 40]} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[0, 20, 40]} yLabel="hours saved" xLabel="fee changes in the period">
    {(px, py) => <>
      <path d={`M${px(0)} ${py(30)}H${px(10)}`} stroke={tone.limit} strokeWidth="2.2" strokeDasharray="6 4" /><Label x={px(0) + 6} y={py(30) - 7} anchor="start" size={13} tone={tone.limit}>cost of the change: 30 h</Label>
      <Curve points={[[0, 0], [10, 40]]} px={px} py={py} tone={tone.next} />
      {[[3, 12, tone.stop], [8, 32, tone.good]].map(([x, y, colour]) => <g key={x}><circle cx={px(x)} cy={py(y)} r="6" fill={colour} /><Label x={px(x) + 10} y={py(y) + 18} anchor="start" size={13} tone={colour}>{y} h</Label></g>)}
    </>}
  </FigurePlot>;
}

function ZeroDays() {
  return <>
    <Screen x={110} y={10} w={180} h={74} title="Loan R1"><Label x={124} y={64} anchor="start" size={14} halo="none">Notice before due:</Label><Label x={276} y={64} anchor="end" size={16} mono weight={700} halo="none">0</Label></Screen>
    <Person x={62} y={186} /><Person x={338} y={186} /><Bubble x={8} y={118} w={176} tail={62}>“0 means that day.”</Bubble><Bubble x={206} y={118} w={186} tail={338}>“0 means the usual 7.”</Bubble>
    <Label x={200} y={182} size={13}>same screen,</Label><Label x={200} y={200} size={13}>two promises</Label>
  </>;
}

function ObservationCard() {
  return <>
    <Paper x={8} y={14} w={188} h={150} tone={tone.old}><Label x={20} y={36} anchor="start" size={13} weight={700} halo="none">What we saw</Label><Lines x={20} y={64} anchor="start" gap={23} weight={500} halo="none" lines={['version 3.8', 'notice field empty', 'saved as 7 days', 'pressed Save twice: 7']} /></Paper>
    <Arrow x1={200} y1={88} x2={224} y2={88} /><Label x={211} y={76} size={14} weight={700}>?</Label>
    <Paper x={228} y={14} w={164} h={150} tone={tone.good}><Label x={240} y={36} anchor="start" size={13} weight={700} halo="none">What is agreed</Label><Lines x={240} y={64} anchor="start" gap={23} weight={500} halo="none" lines={['keep it', 'change with notice', 'or correct it']} /><Label x={240} y={148} anchor="start" size={13} tone={tone.good} halo="none">policy owner</Label></Paper>
  </>;
}

function RequestAndReply() {
  return <>
    <Person x={36} y={64} /><Label x={36} y={98} size={13}>caller</Label><Cell x={316} y={36} w={76} h={150} tone={tone.old} strong>service</Cell>
    <Paper x={76} y={14} w={214} h={82} tone={tone.person}><Label x={88} y={36} anchor="start" size={13} mono weight={600} halo="none">PUT /loans/R1/notice</Label><Label x={88} y={72} anchor="start" size={13} mono weight={500} halo="none">{'{ "noticeDays": 0 }'}</Label></Paper>
    <Arrow x1={292} y1={56} x2={312} y2={56} color={tone.person} />
    <Paper x={76} y={122} w={214} h={82} tone={tone.old}><Label x={88} y={144} anchor="start" size={13} mono weight={600} halo="none">200 OK</Label><Label x={88} y={180} anchor="start" size={13} mono weight={500} halo="none">{'{ "noticeDays": 0 }'}</Label></Paper>
    <Arrow x1={312} y1={164} x2={294} y2={164} color={tone.old} />
    <Lines x={8} y={144} anchor="start" gap={18} weight={500} lines={['status', '', 'body']} />
  </>;
}

function FourPayloads() {
  return <>
    <Label x={8} y={20} anchor="start" size={13} weight={700}>what arrives</Label><Label x={392} y={20} anchor="end" size={13} weight={700}>what the workshop does</Label>
    {[['{ }', 'missing', '7 days, the default', tone.rest], ['null', 'no value', '7 days, the default', tone.rest], ['0', 'a number', 'on the due date', tone.good], ['"0"', 'text', 'refused', tone.stop]].map(([value, kind, result, colour], index) => { const y = 34 + index * 40; return <g key={value}>
      <Cell x={8} y={y} w={66} h={30} tone={tone.person} mono>{value}</Cell><Label x={86} y={y + 20} anchor="start" size={13} weight={500}>{kind}</Label><Arrow x1={158} y1={y + 15} x2={208} y2={y + 15} color={colour} /><Cell x={214} y={y} w={178} h={30} tone={colour} strong={index > 1}>{result}</Cell>
    </g>; })}
  </>;
}

function EffectsOutside() {
  const act = (y, name, reply, rows) => <g><Cell x={8} y={y} w={104} h={34} tone={tone.person}>{name}</Cell><Arrow x1={114} y1={y + 17} x2={138} y2={y + 17} color={tone.person} /><Label x={176} y={y + 22} size={13} mono weight={500}>{reply}</Label>
    {[0, 1].map(index => <rect key={index} x={250 + index * 58} y={y + 3} width="50" height="28" rx="4" fill={index < rows ? tone.good : 'none'} fillOpacity=".3" stroke={index < rows ? tone.good : c.axis} strokeWidth="1.6" strokeDasharray={index < rows ? undefined : '4 3'} />)}{rows > 0 && <Label x={275} y={y + 22} size={13} halo="none">K17</Label>}</g>;
  return <>
    <Label x={60} y={20} size={13} weight={700}>request</Label><Label x={176} y={20} size={13} weight={700}>reply</Label><Label x={304} y={20} size={13} weight={700}>loans in the ledger</Label>
    {act(34, 'quote', '12.35', 0)}{act(84, 'accept K17', 'saved', 1)}{act(134, 'accept K17', 'saved', 1)}
    <Label x={200} y={196} size={13} weight={500}>the second “accept K17” is a retry and adds nothing</Label>
  </>;
}

function ReplayRig() {
  const run = (y, name, colour, value) => <g><Arrow x1={104} y1={104} x2={146} y2={y + 20} color={tone.person} /><Cell x={150} y={y} w={98} h={40} tone={colour} strong>{name}</Cell><Arrow x1={250} y1={y + 20} x2={280} y2={y + 20} color={colour} /><Cell x={282} y={y + 4} w={72} h={32} tone={colour}>{value}</Cell></g>;
  return <>
    <Paper x={8} y={54} w={94} h={100} tone={tone.person}><Lines x={20} y={99} anchor="start" gap={21} weight={500} halo="none" lines={['12.344', '12.345', '{ }']} /><Label x={20} y={76} anchor="start" size={13} weight={700} halo="none">cases</Label></Paper>
    {run(38, 'old build', tone.old, '3 answers')}{run(130, 'new build', tone.next, '3 answers')}
    <path d="M356 58H372V150H356" fill="none" stroke={tone.good} strokeWidth="2" /><Tick x={380} y={104} />
    <Label x={200} y={20} size={13}>1. save what the old build does</Label><Label x={200} y={204} size={13}>2. replay the same cases on the new one</Label>
  </>;
}

function TieOnTheLine() {
  const x = thousandths => 30 + (thousandths - 340) * 34;
  return <>
    <path d={`M${x(340)} 92H${x(350)}`} stroke={c.axis} strokeWidth="2" />{Array.from({ length: 11 }, (_, index) => <path key={index} d={`M${x(340 + index)} ${index % 10 ? 87 : 80}V${index % 10 ? 97 : 104}`} stroke={c.axis} strokeWidth={index % 10 ? 1.4 : 2.4} />)}
    <Label x={x(340)} y={122} size={13} mono>12.34</Label><Label x={x(350)} y={122} size={13} mono>12.35</Label><circle cx={x(345)} cy="92" r="7" fill={tone.limit} /><Label x={x(345)} y={122} size={13} mono tone={tone.limit}>12.345</Label>
    <path d={`M${x(345)} 82Q${x(347.5)} 30 ${x(350) - 4} 72`} fill="none" stroke={tone.good} strokeWidth="2.4" /><Arrow x1={x(350) - 7} y1={66} x2={x(350) - 2} y2={76} color={tone.good} /><Label x={x(348)} y={36} size={13} tone={tone.good}>round half up</Label>
    <path d={`M${x(345)} 82Q${x(342.5)} 30 ${x(340) + 4} 72`} fill="none" stroke={tone.stop} strokeWidth="2.4" strokeDasharray="6 4" /><Arrow x1={x(340) + 7} y1={66} x2={x(340) + 2} y2={76} color={tone.stop} /><Label x={x(342)} y={36} size={13} tone={tone.stop}>round half to even</Label>
    <circle cx={x(344)} cy="92" r="4.5" fill={tone.rest} /><circle cx={x(346)} cy="92" r="4.5" fill={tone.rest} /><Label x={200} y={156} size={13} weight={500}>only the exact middle shows which rule is used</Label>
  </>;
}

function ObservedAndAgreed() {
  return <>
    <Label x={150} y={20} size={13} weight={700}>observed</Label><Label x={262} y={20} size={13} weight={700}>agreed</Label>
    {[['receipt total', '12.3', '12.30', false], ['late fee, Sunday', '2.00', '2.00', true], ['empty name', 'saved', 'refused', false]].map(([name, seen, agreed, same], index) => { const y = 34 + index * 44; return <g key={name}>
      <Label x={8} y={y + 21} anchor="start" size={13} weight={500}>{name}</Label><Cell x={116} y={y} w={70} h={32} tone={tone.old} mono>{seen}</Cell><Cell x={226} y={y} w={74} h={32} tone={tone.good} mono>{agreed}</Cell>
      {same ? <Label x={312} y={y + 21} anchor="start" size={13}>keep</Label> : <Label x={312} y={y + 21} anchor="start" size={13} tone={tone.stop}>correct it</Label>}
    </g>; })}
    <Label x={200} y={186} size={13} weight={500}>write down both, and release corrections on purpose</Label>
  </>;
}

function SameReplyTwoLoans() {
  const side = (x, name, colour, rows) => <g><Heading x={x} y={20} tone={colour}>{name}</Heading><Cell x={x} y={34} w={184} h={34} tone={tone.good}>reply: “loan K17 saved”</Cell><Arrow x1={x + 92} y1={70} x2={x + 92} y2={90} /><Store x={x} y={94} w={184} title="loans" tone={colour} rows={rows} /></g>;
  return <>{side(8, 'Earlier version', tone.old, [['K17', '12.35']])}{side(208, 'New version', tone.next, [['K17', '12.35'], ['K17', '12.35', tone.stop]])}
    <Label x={100} y={208} size={13} tone={tone.good}>one loan</Label><Label x={300} y={208} size={13} tone={tone.stop}>the retry saved a second loan</Label></>;
}

function LostInConversion() {
  return <>
    <Cell x={8} y={30} w={96} h={36} tone={tone.old} mono>"12.30"</Cell><Cell x={8} y={104} w={96} h={36} tone={tone.next} mono>"12.3"</Cell>
    <Label x={56} y={20} size={13} weight={500}>text on receipt</Label><path d="M160 24V146L220 104V66Z" fill={tone.rest} fillOpacity=".16" stroke={tone.rest} strokeWidth="1.8" strokeLinejoin="round" /><Label x={188} y={90} size={13} halo="none">number</Label>
    <Arrow x1={106} y1={48} x2={156} y2={56} /><Arrow x1={106} y1={122} x2={156} y2={114} /><Arrow x1={222} y1={85} x2={262} y2={85} /><Cell x={266} y={67} w={126} h={36} tone={tone.good} mono>12.3 = 12.3</Cell>
    <Label x={329} y={128} size={13} tone={tone.stop}>the lost zero</Label><Label x={329} y={146} size={13} tone={tone.stop}>is not reported</Label>
  </>;
}

function ThreeOutcomes() {
  return <>
    <Label x={110} y={20} size={13} weight={700}>earlier</Label><Label x={210} y={20} size={13} weight={700}>new</Label>
    {[['A1', '4.00', '4.00', 'match', tone.good], ['A2', '12.35', '12.34', 'divergence', tone.stop], ['A3', '7.10', 'no answer', 'indeterminate', tone.rest]].map(([id, a, b, result, colour], index) => { const y = 34 + index * 42; return <g key={id}>
      <Label x={8} y={y + 20} anchor="start" size={13} mono>{id}</Label><Cell x={70} y={y} w={80} h={30} tone={tone.old} mono>{a}</Cell><Cell x={166} y={y} w={88} h={30} tone={tone.next} mono={index < 2} dash={index === 2 ? '4 3' : undefined}>{b}</Cell>
      {index === 0 ? <Tick x={274} y={y + 15} /> : index === 1 ? <Cross x={274} y={y + 15} size={5} /> : <Label x={274} y={y + 20} size={15} tone={tone.rest}>?</Label>}<Label x={290} y={y + 20} anchor="start" size={13} tone={colour}>{result}</Label>
    </g>; })}
    <Label x={200} y={184} size={13} weight={500}>the last row is neither a pass nor a failure</Label>
  </>;
}

export default {
  'why-modernise': [214, ThreePromises],
  'goal-and-constraint': [234, GoalAndConstraint],
  'map-dependencies': [230, DependencyDirection],
  'trace-window': [148, TraceWindow],
  'indirect-link': [204, IndirectLink],
  'source-and-process': [216, SourceAndProcess],
  'evidence-on-the-map': [196, EvidenceOnTheMap],
  'recover-architecture': [320, FeePathTwice],
  'where-it-hurts': [160, WhereItHurts],
  'prioritise-debt': [232, BreakEven],
  'what-must-stay-true': [210, ZeroDays],
  'observation-card': [178, ObservationCard],
  'request-and-reply': [214, RequestAndReply],
  'read-a-behaviour-contract': [200, FourPayloads],
  'effects-outside': [208, EffectsOutside],
  'replay-rig': [214, ReplayRig],
  'characterise-before-change': [168, TieOnTheLine],
  'observed-and-agreed': [198, ObservedAndAgreed],
  'compare-behaviour': [218, SameReplyTwoLoans],
  'lost-in-conversion': [160, LostInConversion],
  'three-outcomes': [196, ThreeOutcomes],
};
