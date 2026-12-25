import React from 'react';
import {
  Arrow, c, Cell, Cross, Device, Dots, Head, Label, Lanes, Lines, Note, Page, Region, Rule, Slots, Tick, tone, Wire,
} from '../parts.jsx';

function ThreeWitnesses() {
  const writers = [['Web page', 34], ['Staff tool', 96], ['Night importer', 158]];
  return <>
    {writers.map(([name, y], index) => <g key={name}><Cell x={8} y={y} w={112} h={36} tone={tone.part} strong={index === 2} dash={index === 1 ? '4 3' : undefined}>{name}</Cell></g>)}
    <Device kind="database" x={352} y={114} tone={tone.stored} scale={1.35} label="Dates" size={13} labelY={42} />
    <Arrow x1={122} y1={52} x2={322} y2={98} color={tone.rest} dashed="2 5" /><Arrow x1={122} y1={114} x2={322} y2={114} color={tone.limit} dashed="6 4" /><Arrow x1={122} y1={176} x2={322} y2={130} color={tone.good} width={3} />
    <Label x={226} y={56} size={13}>only reads now</Label><Label x={222} y={106} size={13} tone={tone.limit}>switched off</Label><Label x={232} y={186} size={13} tone={tone.good}>wrote at 00:00</Label>
    <Rule y={212} />{[['2 5', tone.rest, 'in the old diagram only'], ['6 4', tone.limit, 'in the code, off in the settings'], [undefined, tone.good, 'in the code, the settings and the log']].map(([dash, colour, label], index) => <g key={label}><path d={`M8 ${232 + index * 20}H44`} stroke={colour} strokeWidth={index === 2 ? 3 : 2} strokeDasharray={dash} /><Label x={54} y={237 + index * 20} anchor="start" size={13}>{label}</Label></g>)}
  </>;
}

function WhoWritesAtMidnight() {
  return <Lanes lanes={[{ name: 'Web' }, { name: 'Importer' }, { name: 'Dates' }, { name: 'Traces' }]} x={74} w={302} y={34} gap={54} foot={24} domain={[18, 34]} ticks={[18, 22, 26, 30, 34]} format={value => `${String(value % 24).padStart(2, '0')}:00`}
    spans={[{ lane: 0, from: 18, to: 22, tone: tone.part, label: 'on' }, { lane: 0, from: 30, to: 34, tone: tone.part, label: 'on' }, { lane: 1, from: 23.8, to: 24.6, tone: tone.good }, { lane: 3, from: 33, to: 34, tone: tone.limit }]}
    messages={[{ from: 1, to: 2, at: 24, arrive: 24.4, tone: tone.stored }]} events={[{ lane: 1, at: 24.2, label: 'runs at 00:00', tone: tone.good }, { lane: 2, at: 24.4, label: 'a date changes', tone: tone.stored, below: true }]}>
    {(px, laneY) => <><Label x={px(26)} y={laneY(0) - 10} size={13}>off all night</Label><Label x={px(32.6)} y={laneY(3) - 12} anchor="end" size={13} tone={tone.limit}>one hour sampled: sees no writer</Label></>}
  </Lanes>;
}

function PinTheHoliday() {
  const days = ['Mon 21', 'Tue 22', 'Wed 23', 'Thu 24', 'Fri 25', 'Sat 26'];
  const strip = (y, marks) => days.map((day, index) => { const mark = marks[index]; return <Cell key={day} x={86 + index * 51} y={y} w={51} h={32} tone={mark ?? tone.rest} strong={Boolean(mark)}>{mark ? 'bins' : ''}</Cell>; });
  return <>
    {days.map((day, index) => <Lines key={day} x={111.5 + index * 51} y={16} gap={15} weight={550} lines={day.split(' ')} tone={index === 4 ? tone.limit : c.muted} />)}<Label x={341} y={48} anchor="middle" size={13} tone={tone.limit}>holiday</Label>
    <Label x={78} y={78} anchor="end" size={13} weight={700}>Old code</Label>{strip(58, { 5: tone.good })}<Label x={78} y={130} anchor="end" size={13} weight={700}>New code</Label>{strip(110, { 4: tone.fault })}
    <Arrow x1={320} y1={100} x2={352} y2={94} color={tone.good} /><Label x={312} y={105} anchor="end" size={13}>moves Friday’s round by a day</Label><Label x={8} y={168} anchor="start" size={13} tone={tone.fault}>The recorded holiday week catches the difference.</Label>
  </>;
}

function AddMoveRemove() {
  const stage = (y, title, record, users) => <g><Head y={y}>{title}</Head><Slots x={8} y={y + 12} w={86} h={32} items={record} tone={tone.stored} />{users.map(([name, colour, at]) => <g key={name + at}>{at === 'zone' ? <><Wire d={`M250 ${y + (users.length > 1 ? 38 : 28)}H206V${y + 53}H51`} tone={colour} width={2.3} /><Arrow x1={51} y1={y + 54} x2={51} y2={y + 46} color={colour} /></> : <Arrow x1={250} y1={y + (users.length > 1 ? 21 : 28)} x2={186} y2={y + (users.length > 1 ? 21 : 28)} color={colour} />}</g>)}<Lines x={258} y={y + (users.length > 1 ? 25 : 33)} anchor="start" lines={users.map(([name, , at]) => `${name}: ${at}`)} /></g>;
  return <>
    {stage(16, '1. Add', [{ label: 'zone: N' }, { label: 'region: 4', strong: true }], [['every caller', tone.request, 'zone']])}<Rule y={82} />
    {stage(104, '2. Move the callers', ['zone: N', { label: 'region: 4', strong: true }], [['new app', tone.request, 'region'], ['old app', tone.rest, 'zone']])}<Rule y={170} />
    {stage(192, '3. Remove', [{ label: '', dash: '3 4', tone: tone.rest }, { label: 'region: 4', strong: true }], [['every caller', tone.request, 'region']])}
  </>;
}

function CompareInTheShadow() {
  return <>
    <Cell x={8} y={68} w={84} h={36} tone={tone.part}>reader</Cell><Cell x={134} y={68} w={70} h={36} tone={tone.limit} strong>switch</Cell><Arrow x1={94} y1={80} x2={130} y2={80} color={tone.request} /><Arrow x1={130} y1={94} x2={94} y2={94} color={tone.good} />
    <Cell x={270} y={28} w={122} h={36} tone={tone.part}>old calendar</Cell><Cell x={270} y={108} w={122} h={36} tone={tone.part} dash="5 4">new calendar</Cell><Arrow x1={206} y1={74} x2={266} y2={42} color={tone.request} /><Arrow x1={266} y1={56} x2={206} y2={86} color={tone.good} /><Arrow x1={206} y1={98} x2={266} y2={126} color={tone.request} dashed="5 4" />
    <Label x={51} y={126} size={13} tone={tone.good}>old answer</Label><Label x={222} y={134} size={13}>a copy</Label><Note x={331} y={162}>only compared</Note>
    <Rule y={176} /><Head y={198}>200 pairs of answers</Head><Dots x={14} y={212} count={200} cols={50} gap={7.4} r={2.6} toneOf={index => index === 67 || index === 141 ? tone.fault : tone.good} hollow={index => index === 67 || index === 141} />
    <Label x={8} y={262} anchor="start" size={13} tone={tone.fault}>2 differ, 1 is allowed: do not go on yet</Label>
  </>;
}

function OneWriterAtATime() {
  return <Lanes lanes={[{ name: 'Old writer' }, { name: 'New writer' }, { name: 'Old store' }]} x={80} w={304} y={42} gap={64} foot={22} domain={[0, 100]}
    spans={[{ lane: 0, from: 0, to: 30, tone: tone.good, label: 'writes' }, { lane: 0, from: 30, to: 100, tone: tone.rest, dash: '4 3' }, { lane: 1, from: 44, to: 80, tone: tone.good, label: 'writes 3 dates' }]}
    messages={[{ from: 1, to: 2, at: 84, arrive: 92, tone: tone.stored, label: 'copy the 3 back', side: 'left', along: 0.55 }]}>
    {(px, laneY) => <><path d={`M${px(30)} 24V${laneY(1) + 12}M${px(44)} 24V${laneY(1) + 12}`} stroke={tone.limit} strokeWidth="2" strokeDasharray="5 4" /><Label x={px(72)} y={laneY(0) + 5} size={13} halo="none">fenced: refuses writes</Label><Label x={px(37)} y={17} size={13} tone={tone.limit}>check records</Label><Label x={px(0)} y={laneY(2) - 12} anchor="start" size={13} tone={tone.fault}>3 dates missing</Label><Note x={px(50)} y={laneY(2) + 28}>Only then may the old writer start again.</Note></>}
  </Lanes>;
}

function FindTheCounterexample() {
  const row = (y, title, down, result, colour) => <g><Head y={y}>{title}</Head><Cell x={8} y={y + 14} w={64} h={32} tone={tone.part}>kiosk</Cell><Cell x={112} y={y + 14} w={78} h={32} tone={tone.part}>Bookings</Cell><Cell x={230} y={y + 14} w={60} h={32} tone={down === 'store' ? tone.fault : tone.stored} dash={down === 'store' ? '4 3' : undefined}>store</Cell><Cell x={312} y={y + 14} w={80} h={32} tone={down === 'reminders' ? tone.fault : tone.part} dash={down === 'reminders' ? '4 3' : undefined}>reminders</Cell><Arrow x1={74} y1={y + 30} x2={108} y2={y + 30} color={tone.request} />{down === 'store' ? <><Wire d={`M192 ${y + 30}H228`} tone={tone.fault} dash="5 4" /><Cross x={210} y={y + 30} size={7} /></> : <><Arrow x1={192} y1={y + 30} x2={226} y2={y + 30} color={tone.request} /><Cross x={301} y={y + 30} size={7} /></>}<Label x={8} y={y + 66} anchor="start" size={13} tone={colour}>{result}</Label></g>;
  return <>
    {row(16, 'Tested: reminders are down', 'reminders', '99 of 100 confirmed inside 0.40 s', tone.good)}<Rule y={94} />{row(116, 'Asked by the reviewer: the store is down', 'store', 'No booking can be confirmed. The claim ends here.', tone.fault)}
  </>;
}

function CountTheTimeouts() {
  const part = (x, title, count, hidden, result, colour) => <g><Head x={x} y={16}>{title}</Head><Dots x={x + 6} y={34} count={count} cols={13} gap={13} r={4.4} toneOf={index => index >= 100 ? tone.fault : tone.good} hollow={index => index >= 100} />{hidden}<Label x={x} y={150} anchor="start" size={13} mono>{result}</Label></g>;
  return <>{part(8, 'Timeouts left out', 100, null, '100/100 = 100%')}{part(212, 'Every request counted', 104, null, '100/104 = 96.2%')}<path d="M196 8V178" stroke={c.line} strokeWidth="1.5" /><Label x={8} y={172} anchor="start" size={13} tone={tone.good}>seems to pass 99%</Label><Label x={212} y={172} anchor="start" size={13} tone={tone.fault}>4 waited in vain: fails</Label></>;
}

function MapOfTheEvidence() {
  const faults = ['none', 'reminders', 'store', 'whole host']; const loads = ['20/s', '40/s'];
  const state = { '0-0': 'tested', '1-0': 'tested', '1-1': 'Ana, May', '2-0': 'Ops, June', '3-0': 'accepted' };
  return <>
    <Label x={236} y={16} size={13} weight={700}>What is down</Label>{faults.map((name, index) => <Label key={name} x={122 + index * 77} y={38} size={13}>{name}</Label>)}
    {loads.map((load, row) => <g key={load}><Label x={76} y={74 + row * 50} anchor="end" size={13}>{load}</Label>{faults.map((fault, column) => { const text = state[`${column}-${row}`]; const colour = text === 'tested' ? tone.good : text === 'accepted' ? tone.limit : text ? tone.request : tone.rest; return <Cell key={fault} x={84 + column * 77} y={48 + row * 50} w={77} h={42} tone={colour} strong={text === 'tested'} dash={text === 'tested' ? undefined : '4 3'}>{text ?? 'unknown'}</Cell>; })}</g>)}
    <Note x={8} y={74} anchor="start">load</Note><Label x={84} y={168} anchor="start" size={13} tone={tone.request}>a name and a month: evidence is on its way</Label><Label x={84} y={188} anchor="start" size={13} tone={tone.limit}>accepted: the library closes for the day</Label>
  </>;
}

export default {
  'recovering-legacy-architecture': [286, ThreeWitnesses],
  'who-writes-at-midnight': [240, WhoWritesAtMidnight],
  'pin-the-holiday': [176, PinTheHoliday],
  'add-move-remove': [250, AddMoveRemove],
  'incremental-modernisation': [270, CompareInTheShadow],
  'one-writer-at-a-time': [208, OneWriterAtATime],
  'architecture-review': [190, FindTheCounterexample],
  'count-the-timeouts': [180, CountTheTimeouts],
  'map-of-the-evidence': [196, MapOfTheEvidence],
};
