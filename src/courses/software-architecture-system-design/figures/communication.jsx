import React from 'react';
import {
  Arrow, c, Cell, Cross, Device, Envelope, Head, Label, Ladder, Lanes, Lines, Note, Page, Region, Rule, Slots, Tick, tone,
} from '../parts.jsx';

function ThreeWaysToAsk() {
  const part = (y, title, note, lanes, messages, spans, gap = 40) => <g transform={`translate(0 ${y})`}><Head y={16}>{title}</Head><Note x={392} y={16} anchor="end">{note}</Note><Lanes lanes={lanes} x={74} w={312} y={38} gap={gap} foot={0} domain={[0, 100]} messages={messages} spans={spans} /></g>;
  return <>
    {part(0, 'A call inside one process', 'caller is busy', [{ name: 'Reserve' }], [], [{ lane: 0, from: 6, to: 16, tone: tone.limit }])}
    <Rule y={56} />
    {part(60, 'A request over the network', 'caller waits', [{ name: 'Kiosk' }, { name: 'Bookings' }], [{ from: 0, to: 1, at: 6, arrive: 12, tone: tone.request }, { from: 1, to: 0, at: 40, arrive: 46, tone: tone.good }], [{ lane: 0, from: 6, to: 46, tone: tone.limit, label: 'waits' }, { lane: 1, from: 12, to: 40, tone: tone.part, label: 'works' }])}
    <Rule y={156} />
    {part(160, 'Work accepted for later', 'caller goes on', [{ name: 'Staff' }, { name: 'Export' }], [{ from: 0, to: 1, at: 6, arrive: 12, tone: tone.request }, { from: 1, to: 0, at: 16, arrive: 22, tone: tone.good, label: '“accepted”', along: 0.6, dy: 1 }, { from: 0, to: 1, at: 84, arrive: 90, tone: tone.request, label: 'done?', side: 'left', along: 0.4 }], [{ lane: 0, from: 6, to: 22, tone: tone.limit }, { lane: 1, from: 24, to: 80, tone: tone.part, label: 'builds the monthly file' }], 46)}
  </>;
}

function SpendTheBudget() {
  const px = value => 14 + value * 930;
  const parts = [[0, 0.1, 'network', tone.rest], [0.1, 0.18, 'access', tone.part], [0.18, 0.4, 'left: 0.22 s', tone.good]];
  return <>
    <Head y={16}>One booking request, 0.40 s in all</Head>
    {parts.map(([from, to, name, colour]) => <Cell key={name} x={px(from)} y={30} w={px(to) - px(from)} h={36} tone={colour} strong={to === 0.4}>{name}</Cell>)}
    {[0, 0.1, 0.18, 0.4].map(value => <Note key={value} x={px(value)} y={84} anchor={value === 0 ? 'start' : value === 0.4 ? 'end' : 'middle'} mono>{value.toFixed(2)}</Note>)}
    <Rule y={98} /><Head y={120}>A write fails. Is there time to try again?</Head>
    {[[0.26, 'fails at 0.26 s', 'try once more with K17', tone.good], [0.34, 'fails at 0.34 s', 'say “unknown”', tone.fault]].map(([at, when, what, colour], index) => { const y = 136 + index * 62; const left = 0.4 - at; return <g key={when}><Cell x={px(0.18)} y={y} w={px(at) - px(0.18)} h={28} tone={tone.rest} /><Cross x={px(at)} y={y + 14} /><Cell x={px(at) + 9} y={y} w={px(0.4) - px(at) - 9} h={28} tone={colour} strong={index === 0}>{index === 0 ? `${left.toFixed(2)} s` : ''}</Cell><Label x={14} y={y + 13} anchor="start" size={13}>{when}</Label><Note x={14} y={y + 30} anchor="start">{`${left.toFixed(2)} s left`}</Note><Label x={386} y={y + 47} anchor="end" size={13} tone={colour}>{what}</Label></g>; })}
  </>;
}

function OldAndNewMessages() {
  const fields = (x, y, extra) => <Page x={x} y={y} w={92} h={extra ? 68 : 50} tone={tone.request} lines={['room: 2', 'slot: 14:00', ...(extra ? ['zone: N'] : [])]} gap={17} />;
  return <>
    <Head y={16}>Old server, new kiosk</Head>{fields(8, 28, false)}<Arrow x1={104} y1={54} x2={148} y2={54} color={tone.request} /><Cell x={152} y={36} w={100} h={36} tone={tone.part}>new kiosk</Cell><Label x={264} y={50} anchor="start" size={13} tone={tone.good}>no zone:</Label><Label x={264} y={67} anchor="start" size={13} tone={tone.good}>shows “any zone”</Label>
    <Rule y={92} /><Head y={114}>New server, old kiosk</Head>{fields(8, 126, true)}<Arrow x1={104} y1={154} x2={148} y2={154} color={tone.request} /><Cell x={152} y={136} w={100} h={36} tone={tone.part}>old kiosk</Cell><Label x={264} y={150} anchor="start" size={13} tone={tone.good}>skips the field</Label><Label x={264} y={167} anchor="start" size={13} tone={tone.good}>it does not know</Label>
    <Note x={200} y={216}>Both directions must work during the changeover.</Note>
  </>;
}

function AskThenTell() {
  return <Lanes lanes={[{ name: 'Reader' }, { name: 'Bookings' }, { name: 'Reporting' }, { name: 'Reminders' }]} x={84} w={300} y={36} gap={62} foot={24} domain={[0, 100]}
    messages={[{ from: 0, to: 1, at: 3, arrive: 12, tone: tone.request, label: 'CancelBooking', along: 0.4 }, { from: 1, to: 2, at: 40, arrive: 50, tone: tone.stored, label: 'BookingCancelled', side: 'left', along: 0.55 }, { from: 1, to: 3, at: 48, arrive: 76, tone: tone.stored, label: 'BookingCancelled', along: 0.2 }]}
    spans={[{ lane: 1, from: 12, to: 38, tone: tone.part, label: 'may say no' }]} events={[{ lane: 2, at: 50, label: 'count goes down', tone: tone.part, below: true, anchor: 'end', dx: 6 }, { lane: 3, at: 76, label: 'reminder dropped', tone: tone.part, below: true }]} />;
}

function RelayCrash() {
  return <Lanes lanes={[{ name: 'Outbox' }, { name: 'Relay', down: [[52, 70]] }, { name: 'Reporting' }]} x={80} w={304} y={34} gap={76} foot={26} domain={[0, 100]}
    messages={[{ from: 0, to: 1, at: 12, arrive: 20, tone: tone.stored, label: 'E1', along: 0.4 }, { from: 1, to: 2, at: 26, arrive: 36, tone: tone.request, label: 'E1', along: 0.45 }, { from: 0, to: 1, at: 72, arrive: 78, tone: tone.stored, label: 'E1', along: 0.4 }, { from: 1, to: 2, at: 80, arrive: 90, tone: tone.request, label: 'E1 again', side: 'left', along: 0.5 }]}
    events={[{ lane: 0, at: 6, label: 'E1 saved with R401', tone: tone.stored, anchor: 'start' }, { lane: 2, at: 38, label: 'applied', tone: tone.good, below: true }, { lane: 2, at: 91, label: 'skipped', tone: tone.rest, below: true }]}>
    {(px, laneY) => <><Label x={px(56)} y={laneY(1) - 12} size={13} tone={tone.fault}>crash</Label><Label x={px(44)} y={laneY(0) + 22} anchor="start" size={13}>still “unsent”</Label></>}
  </Lanes>;
}

function VersionGate() {
  const arrivals = [['E2', 'v2 cancelled', 'applied', 'v2 cancelled', tone.good], ['E1', 'v1 booked', 'older than v2', 'v2 cancelled', tone.limit], ['E2', 'v2 cancelled', 'seen before', 'v2 cancelled', tone.rest]];
  return <>
    <Head y={16}>Arrives</Head><Label x={208} y={16} size={13} weight={700}>Reporting checks</Label><Head x={392} anchor="end" y={16}>Its view of R401</Head>
    {arrivals.map(([id, body, verdict, view, colour], index) => { const y = 30 + index * 52; return <g key={index}><Envelope x={22} y={y + 17} tone={tone.request} /><Label x={42} y={y + 13} anchor="start" size={13} mono>{id}</Label><Note x={42} y={y + 30} anchor="start">{body}</Note><Arrow x1={130} y1={y + 17} x2={154} y2={y + 17} color={tone.request} /><Cell x={158} y={y} w={104} h={34} tone={colour} dash={index ? '4 3' : undefined}>{verdict}</Cell>{index === 0 ? <Arrow x1={264} y1={y + 17} x2={284} y2={y + 17} color={tone.good} /> : <Cross x={274} y={y + 17} tone={tone.rest} size={5} />}<Cell x={288} y={y} w={104} h={34} tone={tone.stored} strong={index === 0}>{view}</Cell></g>; })}
  </>;
}

function SkipWorksForSnapshots() {
  return <>
    <Head y={16}>Each event carries the whole state</Head><Slots x={8} y={28} w={86} h={32} items={[{ label: 'v2: 2', strong: true }, { label: 'v1: 1', dash: '4 3' }]} tone={tone.request} /><Note x={137} y={77}>skipped</Note><Arrow x1={186} y1={44} x2={236} y2={44} color={tone.good} /><Cell x={240} y={28} w={76} h={32} tone={tone.stored} strong>count 2</Cell><Tick x={336} y={44} />
    <Rule y={92} /><Head y={114}>Each event carries a change</Head><Slots x={8} y={126} w={86} h={32} items={[{ label: 'v2: +1', strong: true }, { label: 'v1: +1', dash: '4 3' }]} tone={tone.request} /><Note x={137} y={175}>skipped</Note><Arrow x1={186} y1={142} x2={236} y2={142} color={tone.fault} /><Cell x={240} y={126} w={76} h={32} tone={tone.fault} strong>count 1</Cell><Cross x={336} y={142} /><Label x={278} y={176} size={13} tone={tone.fault}>one booking lost</Label>
  </>;
}

function ThreeQuestions() {
  const w = 122;
  return <>
    {['Who uses it?', 'What knows what?', 'What runs where?'].map((title, index) => <g key={title}><rect x={8 + index * 131} y={28} width={w} height={186} rx="6" fill="none" stroke={c.line} strokeWidth="1.6" /><Label x={69 + index * 131} y={18} size={13} weight={700}>{title}</Label></g>)}
    {[[32, 'Reader'], [106, 'Librarian']].map(([x, name]) => <g key={name}><circle cx={x + 1} cy={48} r="6" fill="none" stroke={tone.rest} strokeWidth="2" /><path d={`M${x - 8} 70a9 11 0 0 1 18 0`} fill="none" stroke={tone.rest} strokeWidth="2" /><Label x={x + (x < 50 ? 4 : -8)} y={88} size={13}>{name}</Label></g>)}
    <Arrow x1={38} y1={94} x2={56} y2={114} color={tone.request} /><Arrow x1={98} y1={94} x2={82} y2={114} color={tone.request} /><Cell x={18} y={118} w={102} h={34} tone={tone.part} strong>booking system</Cell><Arrow x1={69} y1={154} x2={69} y2={172} color={tone.request} /><Cell x={18} y={176} w={102} h={28} tone={tone.rest}>sign-in service</Cell>
    <Cell x={150} y={42} w={100} h={32} tone={tone.part}>Bookings</Cell><Cell x={150} y={106} w={100} h={32} tone={tone.part}>Availability</Cell><Cell x={150} y={170} w={100} h={32} tone={tone.stored}>store port</Cell><Arrow x1={200} y1={76} x2={200} y2={103} color={tone.limit} dashed="5 4" /><path d="M150 58H143V186H147" fill="none" stroke={tone.limit} strokeWidth="2" strokeDasharray="5 4" /><Arrow x1={143} y1={186} x2={149} y2={186} color={tone.limit} />
    <Region x={278} y={44} w={106} h={78} label="server 1" tone={tone.rest} dash="0" /><Cell x={284} y={60} w={94} h={26} tone={tone.part}>Booking App</Cell><Cell x={284} y={90} w={94} h={26} tone={tone.part}>Reminders</Cell><Region x={278} y={152} w={106} h={52} label="server 2" tone={tone.rest} dash="0" /><Cell x={284} y={168} w={94} h={28} tone={tone.stored}>booking store</Cell><path d="M356 123V151M362 123V151" stroke={tone.request} strokeWidth="2" />
    <Arrow x1={8} y1={234} x2={38} y2={234} color={tone.request} /><Label x={44} y={239} anchor="start" size={13}>uses</Label><Arrow x1={140} y1={234} x2={170} y2={234} color={tone.limit} dashed="5 4" /><Label x={176} y={239} anchor="start" size={13}>imports</Label><path d="M278 231H308M278 237H308" stroke={tone.request} strokeWidth="2" /><Label x={314} y={239} anchor="start" size={13}>connects to</Label>
  </>;
}

function ConfirmBeforeReminder() {
  return <Ladder top={26} step={40} slope={10} actors={[{ x: 44, label: 'Kiosk' }, { x: 156, label: 'Bookings' }, { x: 262, label: 'Store' }, { x: 352, label: 'Reminders' }]} messages={[
    { from: 0, to: 1, label: 'reserve', tone: tone.request }, { from: 1, to: 2, label: 'save R401', tone: tone.stored, side: '+ reminder', sideAt: 2 }, { from: 2, to: 1, label: 'saved', tone: tone.good }, { from: 1, to: 0, label: 'confirmed', tone: tone.good }, { from: 2, to: 3, label: 'later', tone: tone.request, dash: '5 4' },
  ]} />;
}

function OneNameTwoViews() {
  const page = (x, title, dated, body) => <g><Region x={x} y={30} w={186} h={112} label={title} tone={tone.rest} dash="0" />{body}<Note x={x + 93} y={160}>{dated}</Note></g>;
  return <>
    <Head y={14}>Drawn in March</Head><Head x={206} y={14}>Read from the server in June</Head>
    {page(8, 'release 12', 'one process', <><Cell x={20} y={52} w={162} h={32} tone={tone.part}>Bookings</Cell><Cell x={20} y={96} w={162} h={32} tone={tone.part}>Reminders</Cell></>)}
    {page(206, 'release 14', 'two processes', <><Cell x={218} y={52} w={162} h={32} tone={tone.part}>Bookings</Cell><Cell x={218} y={96} w={162} h={32} tone={tone.fault} strong>Notifier</Cell></>)}
    <Tick x={200} y={68} size={5} /><Cross x={200} y={112} size={5} /><Rule y={172} /><Label x={8} y={194} anchor="start" size={13} tone={tone.fault}>Is Notifier the same part under a new name?</Label><Note x={8} y={212} anchor="start">Without a shared name and a date, nobody can tell.</Note>
  </>;
}

export default {
  'api-communication': [256, ThreeWaysToAsk],
  'spend-the-budget': [256, SpendTheBudget],
  'old-and-new-messages': [226, OldAndNewMessages],
  'ask-then-tell': [256, AskThenTell],
  'relay-crash': [222, RelayCrash],
  'events-and-delivery': [186, VersionGate],
  'whole-state-or-change': [186, SkipWorksForSnapshots],
  'communicating-views': [250, ThreeQuestions],
  'confirm-before-reminder': [272, ConfirmBeforeReminder],
  'one-name-two-views': [220, OneNameTwoViews],
};
