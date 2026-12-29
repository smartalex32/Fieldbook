import React from 'react';
import { Arrow, Box, c, Cell, Cross, Device, Head, Label, Lanes, lanesHeight, Note, Rule, Slots, Tick, tone } from '../parts.jsx';

function AtomicBoundary() {
  const shelf = (x, y, count, missing) => <g>
    {Array.from({ length: 3 }, (_, index) => <rect key={index} x={x + index * 15} y={y} width="11" height="28" rx="1.5" fill={index < count ? tone.stored : c.plot} fillOpacity={index < count ? 0.35 : 1}
      stroke={index < count ? tone.stored : missing ? tone.fault : tone.machine} strokeWidth="1.6" strokeDasharray={index < count ? undefined : '3 3'} />)}
    <path d={`M${x - 5} ${y + 31}h55`} stroke={tone.machine} strokeWidth="2.4" />
  </g>;
  const row = (y, name, east, west, good) => <g key={name}>
    <Label x={8} y={y + 20} anchor="start" size={13}>{name}</Label>{shelf(154, y, east)}{shelf(238, y, west, !good)}
    <Label x={330} y={y + 20} size={13} mono>{east + west} books</Label>{good ? <Tick x={380} y={y + 15} /> : <Cross x={380} y={y + 15} />}
  </g>;
  return <>
    <Label x={176} y={18} size={13} weight={700}>East</Label><Label x={260} y={18} size={13} weight={700}>West</Label>
    {row(32, 'before', 3, 1, true)}<Rule y={78} />
    {row(94, 'both save', 2, 2, true)}{row(146, 'both abandon', 3, 1, true)}<Rule y={192} />
    {row(208, 'only East saves', 2, 1, false)}
  </>;
}

function TwoPhases() {
  return <Lanes lanes={[{ name: 'Coordinator' }, { name: 'East' }, { name: 'West' }]} x={92} w={296} y={48} gap={72} foot={34} domain={[0, 60]} ticks={[0, 15, 30, 45, 60]} unit="milliseconds"
    spans={[{ lane: 1, from: 12, to: 45, tone: tone.limit }, { lane: 2, from: 12, to: 45, tone: tone.limit }]}
    messages={[{ from: 0, to: 1, at: 2, arrive: 10, label: 'prepare?', tone: tone.request }, { from: 0, to: 2, at: 2, arrive: 10, tone: tone.request },
      { from: 1, to: 0, at: 18, arrive: 26, tone: tone.reply }, { from: 2, to: 0, at: 18, arrive: 26, tone: tone.reply },
      { from: 0, to: 1, at: 37, arrive: 45, label: 'commit', tone: tone.stored }, { from: 0, to: 2, at: 37, arrive: 45, tone: tone.stored }]}
    events={[{ lane: 0, at: 35, tone: tone.stored, label: 'saves “commit”' }]}>
    {(px, laneY) => [1, 2].map(lane => <Note key={lane} x={px(33)} y={laneY(lane) + 25} tone={tone.limit}>copy locked</Note>).concat(<Label key="votes" x={px(19)} y={laneY(0) - 12} size={13} tone={tone.reply}>yes, yes</Label>)}
  </Lanes>;
}

function InDoubt() {
  return <Lanes lanes={[{ name: 'Coordinator', down: [[45, 105]] }, { name: 'East' }, { name: 'West' }]} x={92} w={296} y={48} gap={72} foot={36} domain={[0, 140]} ticks={[0, 35, 70, 105, 140]} unit="milliseconds"
    spans={[{ lane: 1, from: 12, to: 45, tone: tone.limit }, { lane: 2, from: 12, to: 120, tone: tone.limit, label: 'in doubt, still locked' }]}
    messages={[{ from: 0, to: 1, at: 37, arrive: 45, label: 'commit', tone: tone.stored, side: 'left' }, { from: 0, to: 2, at: 109, arrive: 120, label: 'commit', tone: tone.stored, side: 'left', along: 0.3 }]}
    events={[{ lane: 0, at: 35, tone: tone.stored, label: 'saves “commit”', dx: -18 }, { lane: 1, at: 45, tone: tone.stored, label: 'done', anchor: 'start', dx: 8 }]}>
    {(px, laneY) => <Label x={px(76)} y={laneY(0) - 12} size={13} tone={tone.fault}>down</Label>}
  </Lanes>;
}

function ReleaseTheSeat() {
  return <Lanes lanes={[{ name: 'Workflow' }, { name: 'Seats' }, { name: 'Supplies' }]} x={76} w={312} y={34} gap={70} foot={24} domain={[0, 100]}
    messages={[{ from: 0, to: 1, at: 2, arrive: 8, tone: tone.request }, { from: 1, to: 0, at: 11, arrive: 17, tone: tone.reply },
      { from: 0, to: 2, at: 22, arrive: 32, tone: tone.request }, { from: 2, to: 0, at: 35, arrive: 45, label: 'none left', tone: tone.fault, along: 0.24 },
      { from: 0, to: 1, at: 50, arrive: 56, tone: tone.request }, { from: 1, to: 0, at: 58, arrive: 64, tone: tone.reply, lost: true },
      { from: 0, to: 1, at: 78, arrive: 84, tone: tone.request }, { from: 1, to: 0, at: 88, arrive: 94, tone: tone.reply }]}>
    {(px, laneY) => <>
      {[['hold', 6], ['reserve', 25], ['release', 54], ['release', 82]].map(([name, at]) => <Label key={at} x={px(at)} y={laneY(0) - 12} size={13} tone={tone.request}>{name}</Label>)}
      <Label x={8} y={laneY(2) + 62} anchor="start" size={13} weight={700}>Reader sees</Label>
      <Cell x={px(8)} y={laneY(2) + 74} w={px(94) - px(8)} h={28} tone={tone.limit}>pending</Cell><Cell x={px(94)} y={laneY(2) + 74} w={px(100) - px(94) + 4} h={28} tone={tone.reply} strong />
      <Label x={392} y={laneY(2) + 62} anchor="end" size={13} tone={tone.reply}>cancelled</Label>
    </>}
  </Lanes>;
}

function WhoMovesNext() {
  return <>
    <Head y={16}>Orchestration: one owner gives the orders</Head>
    <Device kind="server" x={56} y={78} tone={tone.request} label="Workflow" size={13} />
    {[['Seats', 40], ['Supplies', 82], ['Mail', 124]].map(([name, y], index) => <g key={name}><Arrow x1={84} y1={78} x2={272} y2={y + 1} color={tone.request} width={2} />
      <Label x={218} y={[45, 74, 133][index]} size={13}>{['1. hold', '2. reserve', '3. send'][index]}</Label><Box x={278} y={y - 15} w={104} h={30} lines={[name]} tone={tone.work} size={13} /></g>)}
    <Rule y={158} />
    <Head y={182}>Choreography: each step reacts to news</Head>
    {['Seats', 'Supplies', 'Mail'].map((name, index) => <Box key={name} x={8 + index * 150} y={222} w={84} h={32} lines={[name]} tone={tone.work} size={13} />)}
    <Arrow x1={94} y1={238} x2={154} y2={238} color={tone.reply} width={2.2} /><Arrow x1={244} y1={238} x2={304} y2={238} color={tone.reply} width={2.2} />
    <Label x={124} y={212} size={13}>“seat held”</Label><Label x={274} y={212} size={13}>“pens reserved”</Label>
  </>;
}

function LastSeat() {
  return <>
    <Head y={16}>One transaction at the seat service</Head>
    <Slots x={76} y={34} w={24} h={26} gap={4} items={Array.from({ length: 8 }, (_, index) => index < 7 ? { label: '', tone: tone.stored, strong: true } : { label: 'A', tone: tone.reply, strong: true })} />
    <Note x={186} y={80}>7 taken, then the last one</Note>
    <Label x={8} y={52} anchor="start" size={13}>8 seats</Label>
    <Label x={312} y={42} anchor="start" size={13} tone={tone.reply}>A gets it</Label><Label x={312} y={62} anchor="start" size={13} tone={tone.fault}>B refused</Label>
    <Rule y={98} />
    <Head y={122}>A saga for the rest</Head>
    {[['seat held', tone.reply], ['pens reserved?', tone.limit], ['mail sent', tone.request]].map(([name, colour], index) => <g key={name}><Cell x={8 + index * 134} y={138} w={112} h={32} tone={colour}>{name}</Cell>
      {index < 2 && <Arrow x1={122 + index * 134} y1={154} x2={140 + index * 134} y2={154} color={tone.machine} width={2} />}</g>)}
    <path d="M198 176V194H64V178" fill="none" stroke={tone.fault} strokeWidth="2" strokeDasharray="5 4" /><Arrow x1={64} y1={190} x2={64} y2={175} color={tone.fault} width={2} />
    <Label x={132} y={212} size={13} tone={tone.fault}>no pens: release the seat</Label>
  </>;
}

function OneKeyAllTheWay() {
  return <Lanes lanes={[{ name: 'Kiosk' }, { name: 'Holds' }, { name: 'Mailer' }]} x={62} w={326} y={34} gap={78} foot={34} domain={[0, 100]}
    messages={[{ from: 0, to: 1, at: 3, arrive: 11, label: 'L42', tone: tone.request }, { from: 1, to: 0, at: 17, arrive: 25, label: 'H7', tone: tone.reply, lost: true, along: 0.2 },
      { from: 0, to: 1, at: 40, arrive: 48, label: 'L42', tone: tone.request }, { from: 1, to: 0, at: 53, arrive: 61, label: 'H7', tone: tone.reply },
      { from: 1, to: 2, at: 66, arrive: 74, label: 'E9', tone: tone.request, side: 'left' }, { from: 1, to: 2, at: 82, arrive: 90, label: 'E9', tone: tone.request, side: 'left' }]}
    events={[{ lane: 1, at: 14, tone: tone.stored }, { lane: 2, at: 75, tone: tone.stored, label: '1 mail job', below: true, dx: -20 }]}>
    {(px, laneY) => <><Cell x={px(14) - 40} y={laneY(1) + 16} w={118} h={28} tone={tone.stored} strong>L42 → H7, E9</Cell><Note x={px(14) - 40} y={laneY(1) + 62} anchor="start">saved in one commit</Note>
      <Cross x={px(91)} y={laneY(2)} /><Label x={px(100)} y={laneY(2) + 20} anchor="end" size={13} tone={tone.machine}>repeat</Label></>}
  </Lanes>;
}

const stops = [['Holds', 'database'], ['Broker', 'server'], ['Mailer', 'server'], ['Provider', 'cloud'], ['Reader', 'laptop']];
function HowFarProofReaches() {
  const x = index => 40 + index * 80;
  return <>
    {stops.map(([name, kind], index) => <g key={name}>{index < 4 && <path d={`M${x(index) + 24} 34H${x(index + 1) - 24}`} stroke={tone.machine} strokeWidth="2" />}<Device kind={kind} x={x(index)} y={34} tone={tone.machine} label={name} size={13} /></g>)}
    {[['intent saved', 0], ['broker acknowledged', 1], ['mailer acknowledged', 2], ['provider accepted', 3]].map(([proof, reach], index) => {
      const y = 100 + index * 44;
      return <g key={proof}><path d={`M20 ${y}H${x(reach)}`} stroke={tone.reply} strokeWidth="7" strokeLinecap="round" /><path d={`M${x(reach) + 12} ${y}H372`} stroke={tone.limit} strokeWidth="2" strokeDasharray="2 6" />
        <Label x={20} y={y + 21} anchor="start" size={13}>{proof}</Label></g>;
    })}
    <Note x={384} y={279} anchor="end">dotted: nothing proved yet</Note>
  </>;
}

function OldIntents() {
  const px = value => 60 + value * 1.6;
  return <>
    <Note x={8} y={12} anchor="start">example: age of each unfinished mail job</Note>
    {[['E5', 15], ['E6', 40], ['E7', 90], ['E8', 190]].map(([name, age], index) => {
      const y = 48 + index * 38;
      const late = age > 120;
      return <g key={name}><Label x={50} y={y + 17} anchor="end" size={13} mono>{name}</Label><rect x={px(0)} y={y} width={px(age) - px(0)} height="24" fill={late ? tone.fault : tone.limit} fillOpacity=".28" stroke={late ? tone.fault : tone.limit} strokeWidth="1.8" />
        <Label x={late ? px(age) - 8 : px(age) + 8} y={y + 17} anchor={late ? 'end' : 'start'} size={13} mono>{age} s</Label></g>;
    })}
    <path d={`M${px(120)} 38V204`} stroke={tone.reply} strokeWidth="2.4" strokeDasharray="6 4" /><Label x={px(120)} y={33} anchor="start" size={13} tone={tone.reply}>goal: 120 s</Label>
    <path d={`M${px(0)} 38V204H${px(200)}`} fill="none" stroke={c.axis} strokeWidth="1.5" />{[0, 60, 120, 180].map(tick => <Note key={tick} x={px(tick)} y={222} mono>{tick}</Note>)}<Note x={px(100)} y={242}>age (s)</Note>
  </>;
}

export default {
  'atomic-boundary': [258, AtomicBoundary],
  'atomic-commit': [lanesHeight(3, { y: 48, gap: 72, foot: 34 }), TwoPhases],
  'in-doubt': [lanesHeight(3, { y: 48, gap: 72, foot: 36 }), InDoubt],
  'sagas-and-compensation': [286, ReleaseTheSeat],
  'who-moves-next': [266, WhoMovesNext],
  'last-seat': [224, LastSeat],
  'reliable-workflows': [lanesHeight(3, { y: 34, gap: 78, foot: 24, unit: false }), OneKeyAllTheWay],
  'proof-reach': [290, HowFarProofReaches],
  'old-intents': [252, OldIntents],
};
