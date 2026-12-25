import React from 'react';
import {
  Arrow, c, Cell, Cross, Dots, Head, Label, Lanes, Lines, Note, Page, Region, Rule, Screen, Tick, tone,
} from '../parts.jsx';

function WhoSaysYes() {
  return <>
    <Head y={16}>Each kiosk decides from its own list</Head>
    <Screen x={8} y={48} w={122} h={48} title="Kiosk A" lines={['Room 2, 14:00', 'is yours']} tone={tone.fault} />
    <Screen x={270} y={48} w={122} h={48} title="Kiosk B" lines={['Room 2, 14:00', 'is yours']} tone={tone.fault} />
    <Cross x={200} y={62} size={8} /><Label x={200} y={92} size={13} tone={tone.fault}>one room, twice</Label>
    <Rule y={124} /><Head y={146}>Both kiosks ask Bookings</Head>
    <Screen x={8} y={180} w={100} h={44} title="Kiosk A" lines={['yours: R401']} tone={tone.good} />
    <Screen x={292} y={180} w={100} h={44} title="Kiosk B" lines={['already taken']} />
    <Cell x={154} y={176} w={92} h={34} tone={tone.part} strong>Bookings</Cell><Cell x={164} y={228} w={72} h={28} tone={tone.stored} strong mono>R401</Cell><Arrow x1={200} y1={211} x2={200} y2={226} color={tone.stored} />
    <Arrow x1={110} y1={190} x2={152} y2={190} color={tone.request} /><Arrow x1={152} y1={204} x2={110} y2={204} color={tone.good} />
    <Arrow x1={290} y1={190} x2={248} y2={190} color={tone.request} /><Arrow x1={248} y1={204} x2={290} y2={204} color={tone.rest} />
  </>;
}

function ScenarioOnAClock() {
  return <Lanes lanes={[{ name: 'Reader' }, { name: 'Bookings' }, { name: 'Reminders', down: [[0.02, 0.5]] }]} x={84} w={300} y={42} gap={54} foot={22}
    domain={[0, 0.5]} ticks={[0, 0.1, 0.2, 0.3, 0.4, 0.5]} format={value => value.toFixed(1)} unit="seconds since the reader pressed Book"
    messages={[{ from: 0, to: 1, at: 0, arrive: 0.05, label: 'request', tone: tone.request, along: 0.6 }, { from: 1, to: 0, at: 0.21, arrive: 0.26, label: 'R401 is stored', tone: tone.good, along: 0.4 }]}
    spans={[{ lane: 1, from: 0.05, to: 0.21, tone: tone.part, label: 'save' }]} marks={[{ at: 0.4, label: 'limit 0.40 s', tone: tone.limit, lanes: [0, 1] }]}>
    {() => <><Rule y={222} /><Label x={8} y={244} anchor="start" size={13}>Conditions: 20 requests/s, reminders are down</Label><Label x={8} y={264} anchor="start" size={13}>Passes if 99 of 100 are confirmed inside the limit</Label></>}
  </Lanes>;
}

function TraceTheClaim() {
  const rows = [['N1', 'need', ['Readers must know whether', 'the room is theirs'], tone.request], ['Q1', 'requirement', ['99 of 100 confirmed in 0.40 s', 'while reminders are down'], tone.limit], ['D1', 'decision', ['Confirm first,', 'send the reminder later'], tone.part]];
  return <>
    {rows.map(([id, kind, lines, colour], index) => { const y = 10 + index * 62; return <g key={id}><Cell x={8} y={y} w={42} h={32} tone={colour} strong mono>{id}</Cell><Note x={62} y={y + 13} anchor="start">{kind}</Note><Lines x={152} y={y + 13} anchor="start" lines={lines} /><Arrow x1={29} y1={y + 35} x2={29} y2={y + 58} color={tone.rest} /></g>; })}
    <Cell x={8} y={196} w={42} h={32} tone={tone.good} strong mono>E1</Cell><Note x={62} y={209} anchor="start">test</Note><Dots x={157} y={204} count={100} cols={20} gap={10} toneOf={index => index === 99 ? tone.fault : tone.good} hollow={index => index === 99} /><Label x={152} y={270} anchor="start" size={13}>99 in time, 1 late: passes</Label>
    <path d="M356 82H384V216" fill="none" stroke={tone.limit} strokeWidth="1.8" strokeDasharray="5 4" /><Arrow x1={384} y1={152} x2={330} y2={152} color={tone.limit} dashed="5 4" /><Arrow x1={384} y1={216} x2={362} y2={216} color={tone.limit} dashed="5 4" />
    <Label x={392} y={296} anchor="end" size={13} tone={tone.limit}>If Q1 changes, D1 and E1 must be checked again.</Label>
  </>;
}

function HolidayClosure() {
  const rule = (x, y, title, line, colour, w = 118) => <Page x={x} y={y} w={w} h={48} title={title} lines={[line]} tone={colour} mono={false} />;
  return <>
    <Head y={16}>Every caller has its own copy of the rule</Head>
    {rule(8, 28, 'Web form', '25 Dec: closed', tone.good)}{rule(141, 28, 'Kiosk', '25 Dec: closed', tone.good)}{rule(274, 28, 'Reminders', '25 Dec: open', tone.fault)}
    <Label x={8} y={98} anchor="start" size={13}>3 edits, and one was forgotten</Label><Cross x={333} y={93} />
    <Rule y={114} /><Head y={136}>Availability owns the rule</Head>
    {['Web form', 'Kiosk', 'Reminders'].map((name, index) => <g key={name}><Cell x={8 + index * 133} y={148} w={118} h={30} tone={tone.part}>{name}</Cell><Arrow x1={67 + index * 133} y1={180} x2={160 + index * 40} y2={212} color={tone.request} /></g>)}
    <Page x={120} y={216} w={160} h={48} title="Availability" lines={['25 Dec: closed']} tone={tone.good} strong /><Label x={292} y={245} anchor="start" size={13}>1 edit</Label><Tick x={346} y={240} />
  </>;
}

function ReasonsToChange() {
  const items = [['opening hours', tone.limit], ['fee waivers', tone.stored], ['receipt layout', tone.request]];
  return <>
    <Head y={16}>One module, three reasons to change</Head><Region x={8} y={34} w={384} h={62} label="RoomTools" tone={tone.rest} />
    {items.map(([name, colour], index) => <Cell key={name} x={20 + index * 123} y={52} w={114} h={32} tone={colour} strong>{name}</Cell>)}
    {['branch staff', 'finance', 'designer'].map((name, index) => <g key={name}><Arrow x1={77 + index * 123} y1={118} x2={77 + index * 123} y2={88} color={items[index][1]} /><Note x={77 + index * 123} y={133}>{name}</Note></g>)}
    <Rule y={146} /><Head y={168}>One reason each</Head>
    {[['Availability', 'opening hours', 'closures', tone.limit], ['Fees', 'fee waivers', 'late returns', tone.stored], ['Receipts', 'layout', 'printing', tone.request]].map(([name, first, second, colour], index) => { const x = 8 + index * 133; return <g key={name}><Region x={x} y={184} w={118} h={92} label={name} tone={colour} dash="0" /><Cell x={x + 8} y={200} w={102} h={30} tone={colour}>{first}</Cell><Cell x={x + 8} y={236} w={102} h={30} tone={colour}>{second}</Cell></g>; })}
  </>;
}

function BreakTheCycle() {
  const node = (x, y, name, strong) => <Cell x={x} y={y} w={104} h={34} tone={tone.part} strong={strong}>{name}</Cell>;
  return <>
    <Head y={16}>Each one needs the other</Head>{node(20, 44, 'Availability')}{node(276, 44, 'Reporting')}
    <Arrow x1={126} y1={52} x2={274} y2={52} color={tone.fault} /><Arrow x1={274} y1={70} x2={126} y2={70} color={tone.fault} /><Label x={200} y={44} size={13}>needs</Label><Label x={200} y={88} size={13}>needs</Label>
    <Label x={200} y={110} size={13} tone={tone.fault}>a change in either can come back round</Label>
    <Rule y={124} /><Head y={146}>Reporting reads a published list</Head>{node(20, 166, 'Availability')}{node(276, 166, 'Reporting')}
    <Page x={152} y={160} w={96} h={50} tone={tone.stored} title="Confirmed" lines={['R401, R402']} /><Note x={72} y={218}>stands alone</Note><Cell x={148} y={242} w={104} h={34} tone={tone.part}>Bookings</Cell><Arrow x1={200} y1={239} x2={200} y2={213} color={tone.request} /><Note x={210} y={230} anchor="start">writes it</Note><Arrow x1={274} y1={183} x2={250} y2={183} color={tone.request} /><Note x={330} y={218}>needs its format</Note>
  </>;
}

function InsideTheCall() {
  const exits = [['reserved: R401', tone.good, 'booking stored'], ['slot taken', tone.limit, 'nothing stored'], ['not allowed', tone.fault, 'nothing stored']];
  return <>
    <Head y={16}>The caller supplies</Head><Page x={8} y={28} w={126} h={104} title="reserve" lines={['reader 12', 'Room 2, 14:00', 'key K17']} tone={tone.request} strong />
    <Arrow x1={136} y1={80} x2={164} y2={80} color={tone.request} /><Region x={168} y={46} w={82} h={70} label="Bookings" tone={tone.part} dash="0" fill={0.12} /><Lines x={209} y={77} lines={['may they?', 'is it free?']} />
    <Head x={274} y={16}>It can expect</Head>{exits.map(([name, colour, effect], index) => { const y = 28 + index * 58; return <g key={name}><Arrow x1={252} y1={70 + index * 12} x2={272} y2={y + 17} color={colour} /><Cell x={274} y={y} w={118} h={32} tone={colour} strong={index === 0}>{name}</Cell><Note x={333} y={y + 48}>{effect}</Note></g>; })}
    <Note x={8} y={158} anchor="start">Checked when the call</Note><Note x={8} y={175} anchor="start">arrives, not when the</Note><Note x={8} y={192} anchor="start">screen was drawn</Note>
  </>;
}

function LostReplyRetry() {
  return <Lanes lanes={[{ name: 'Kiosk' }, { name: 'Bookings' }]} x={74} w={310} y={40} gap={104} foot={44} domain={[0, 100]}
    messages={[{ from: 0, to: 1, at: 2, arrive: 14, label: 'K17', tone: tone.request, along: 0.4 }, { from: 1, to: 0, at: 22, arrive: 34, label: 'R401', tone: tone.good, lost: true, along: 0.35 }, { from: 0, to: 1, at: 62, arrive: 74, label: 'K17 again', tone: tone.request, along: 0.35 }, { from: 1, to: 0, at: 80, arrive: 92, label: 'R401', tone: tone.good, side: 'right', along: 0.5 }]}
    spans={[{ lane: 0, from: 8, to: 60, label: 'waits, then gives up', tone: tone.limit, dash: '4 3' }]}
    events={[{ lane: 1, at: 18, label: 'stores K17 → R401', tone: tone.stored, below: true, anchor: 'start', dx: -34 }, { lane: 1, at: 77, label: 'finds K17', tone: tone.stored, below: true }]}>
    {(px, laneY) => <Note x={px(50)} y={laneY(1) + 46}>one booking, although two requests arrived</Note>}
  </Lanes>;
}

function FourTestCalls() {
  const calls = [['K17', 'Room 2', 'R401', 'first success', tone.good], ['K17', 'Room 2', 'R401', 'same answer again', tone.good], ['K17', 'Room 3', 'refused', 'key used for another room', tone.fault], ['K18', 'Room 2', 'taken', 'a real conflict', tone.limit]];
  return <>
    <Head y={16}>Sent in this order</Head><Label x={196} y={16} size={13} weight={700}>Reply</Label><Head x={252} y={16}>What it tests</Head>
    {calls.map(([key, room, reply, meaning, colour], index) => { const y = 28 + index * 46; return <g key={index}><Cell x={8} y={y} w={42} h={32} tone={key === 'K17' ? tone.request : tone.stored} strong mono>{key}</Cell><Cell x={50} y={y} w={66} h={32} tone={key === 'K17' ? tone.request : tone.stored}>{room}</Cell><Arrow x1={120} y1={y + 16} x2={158} y2={y + 16} color={tone.rest} /><Cell x={162} y={y} w={68} h={32} tone={colour} strong>{reply}</Cell><Lines x={252} y={y + (meaning.length > 20 ? 13 : 21)} anchor="start" lines={meaning.length > 20 ? ['key already used', 'for Room 2'] : [meaning]} weight={550} /></g>; })}
    <Label x={8} y={226} anchor="start" size={13} tone={tone.stored}>Stored at the end: one booking, R401</Label>
  </>;
}

export default {
  'architecture-drivers': [268, WhoSaysYes],
  'quality-scenario': [274, ScenarioOnAClock],
  'trace-the-claim': [304, TraceTheClaim],
  'holiday-closure': [272, HolidayClosure],
  'reasons-to-change': [284, ReasonsToChange],
  'modules-and-dependencies': [284, BreakTheCycle],
  'inside-the-call': [204, InsideTheCall],
  'software-contracts': [204, LostReplyRetry],
  'four-test-calls': [234, FourTestCalls],
};
