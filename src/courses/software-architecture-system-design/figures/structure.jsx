import React from 'react';
import {
  Arrow, c, Cell, Cross, Device, Head, Label, Lanes, Lines, Note, Page, Region, Rule, Tick, tone, Wire,
} from '../parts.jsx';

function LayersAndTiers() {
  const layers = ['screens', 'booking rules', 'storage code'];
  return <>
    <Head y={16}>Three layers, one tier</Head><Region x={8} y={34} w={140} h={156} label="one process" tone={tone.part} dash="0" />
    {layers.map((name, index) => <g key={name}><Cell x={20} y={52 + index * 46} w={116} h={30} tone={tone.part}>{name}</Cell>{index < 2 && <Arrow x1={78} y1={84 + index * 46} x2={78} y2={96 + index * 46} color={tone.request} />}</g>)}
    <Note x={78} y={216}>direct calls</Note>
    <Head x={184} y={16}>Three layers, three tiers</Head>
    {[['laptop', 'reader’s browser', 'screens'], ['server', 'library server', 'booking rules'], ['database', 'database host', 'storage']].map(([kind, place, layer], index) => { const y = 52 + index * 64; return <g key={kind}><Device kind={kind} x={212} y={y} tone={index === 2 ? tone.stored : tone.part} /><Label x={246} y={y - 1} anchor="start" size={13}>{layer}</Label><Note x={246} y={y + 16} anchor="start">{place}</Note>{index < 2 && <Arrow x1={212} y1={y + 22} x2={212} y2={y + 42} color={tone.request} />}</g>; })}
    <Note x={392} y={216} anchor="end">calls over a network</Note>
  </>;
}

function PortsAndAdapters() {
  return <>
    <Region x={128} y={40} w={144} h={142} label="application" tone={tone.part} dash="0" fill={0.1} />
    <Cell x={142} y={62} w={116} h={36} tone={tone.part} strong>Reserve</Cell><Arrow x1={200} y1={100} x2={200} y2={124} color={tone.request} /><Cell x={142} y={128} w={116} h={36} tone={tone.limit} strong>saveIfFree()</Cell><Label x={200} y={200} size={13} tone={tone.limit}>the port</Label>
    <Cell x={8} y={62} w={84} h={36} tone={tone.rest}>web page</Cell><Arrow x1={94} y1={80} x2={138} y2={80} color={tone.request} />
    <Cell x={306} y={52} w={86} h={44} tone={tone.stored} /><Lines x={349} y={70} lines={['database', 'adapter']} /><Cell x={306} y={122} w={86} h={44} tone={tone.stored} dash="4 3" /><Lines x={349} y={140} lines={['memory', 'adapter']} /><Note x={349} y={183}>used in tests</Note>
    <Arrow x1={260} y1={138} x2={303} y2={88} color={tone.request} /><Arrow x1={304} y1={100} x2={262} y2={150} color={tone.limit} dashed="5 4" />
    <Rule y={214} /><Arrow x1={8} y1={234} x2={44} y2={234} color={tone.request} /><Label x={52} y={239} anchor="start" size={13}>a call while the program runs</Label><Arrow x1={8} y1={256} x2={44} y2={256} color={tone.limit} dashed="5 4" /><Label x={52} y={261} anchor="start" size={13}>source code that must know the other</Label>
  </>;
}

function InwardOnly() {
  const rings = [[8, 10, 384, 224, 'outside tools', tone.rest], [52, 44, 296, 164, 'adapters', tone.stored], [96, 80, 208, 104, 'use cases', tone.part], [132, 116, 136, 50, 'rule', tone.limit]];
  return <>
    {rings.map(([x, y, w, h, name, colour], index) => <g key={name}><rect x={x} y={y} width={w} height={h} rx="14" fill={colour} fillOpacity={0.06 + index * 0.04} stroke={colour} strokeWidth="1.8" /></g>)}
    <Label x={200} y={31} size={13}>database driver, web server</Label><Label x={200} y={66} size={13}>booking table, web page</Label><Label x={200} y={102} size={13}>Reserve, Cancel</Label><Lines x={200} y={132} lines={['one reader', 'per room and slot']} />
    <Arrow x1={30} y1={157} x2={66} y2={157} color={tone.limit} dashed="5 4" /><Arrow x1={114} y1={157} x2={140} y2={157} color={tone.limit} dashed="5 4" /><Arrow x1={286} y1={157} x2={260} y2={157} color={tone.limit} dashed="5 4" /><Arrow x1={76} y1={157} x2={108} y2={157} color={tone.limit} dashed="5 4" /><Arrow x1={370} y1={157} x2={334} y2={157} color={tone.limit} dashed="5 4" /><Arrow x1={324} y1={157} x2={292} y2={157} color={tone.limit} dashed="5 4" />
    <Label x={200} y={257} size={13} tone={tone.limit}>Source code only knows what lies further in.</Label>
  </>;
}

function OneDoorToTheRecord() {
  const callers = [['Web form', 28], ['Kiosk', 78], ['Importer', 128]];
  return <>
    {callers.map(([name, y]) => <g key={name}><Cell x={8} y={y} w={84} h={34} tone={tone.part}>{name}</Cell><Arrow x1={94} y1={y + 17} x2={152} y2={78 + (y - 28) * 0.34} color={tone.request} /></g>)}
    <Region x={156} y={40} w={104} h={110} label="Bookings" tone={tone.part} dash="0" fill={0.14} /><Lines x={208} y={84} lines={['Is Room 2', 'at 14:00', 'still free?']} />
    <Arrow x1={262} y1={95} x2={312} y2={95} color={tone.stored} /><Device kind="database" x={344} y={95} tone={tone.stored} label="R401" size={13} scale={1.3} labelY={42} />
    <Wire d="M50 164V194H344" tone={tone.fault} dash="5 4" /><Arrow x1={344} y1={194} x2={344} y2={146} color={tone.fault} dashed="5 4" /><Cross x={206} y={194} size={8} /><Label x={206} y={222} size={13} tone={tone.fault}>a direct write skips the question</Label>
  </>;
}

function RaceForOneSlot() {
  return <Lanes lanes={[{ name: 'Reader A' }, { name: 'Store' }, { name: 'Reader B' }]} x={76} w={308} y={36} gap={78} foot={26} domain={[-0.01, 0.16]} ticks={[0, 0.05, 0.1, 0.15]} format={value => value.toFixed(2)} unit="seconds"
    messages={[{ from: 0, to: 1, at: 0.085, arrive: 0.1, tone: tone.request, label: 'claim', side: 'left', along: 0.45 }, { from: 2, to: 1, at: 0.085, arrive: 0.1, tone: tone.request, label: 'claim', side: 'left', along: 0.45 }, { from: 1, to: 0, at: 0.12, arrive: 0.13, tone: tone.good, label: 'R401', along: 0.5 }, { from: 1, to: 2, at: 0.12, arrive: 0.13, tone: tone.fault, label: 'taken', along: 0.7 }]}
    spans={[{ lane: 1, from: 0.1, to: 0.12, tone: tone.limit }]}
    events={[{ lane: 0, at: 0, label: 'sees “free”', tone: tone.rest, anchor: 'start' }, { lane: 2, at: 0, label: 'sees “free”', tone: tone.rest, anchor: 'start' }, { lane: 1, at: 0.12, tone: tone.stored }]}>
    {(px, laneY) => <Label x={px(0.126)} y={laneY(1) + 19} anchor="start" size={13} tone={tone.stored}>one claim</Label>}
  </Lanes>;
}

function CopyLagsBehind() {
  return <Lanes lanes={[{ name: 'Bookings' }, { name: 'Room list' }, { name: 'Reader' }]} x={82} w={302} y={34} gap={72} foot={24} domain={[0, 100]}
    messages={[{ from: 0, to: 1, at: 50, arrive: 58, tone: tone.request, label: 'refresh', along: 0.4 }, { from: 1, to: 2, at: 26, arrive: 32, tone: tone.rest, label: 'free', along: 0.5, side: 'left' }]}
    spans={[{ lane: 0, from: 0, to: 14, tone: tone.stored, label: 'free' }, { lane: 0, from: 15, to: 100, tone: tone.stored }, { lane: 1, from: 0, to: 57, tone: tone.part }, { lane: 1, from: 59, to: 100, tone: tone.part, label: 'says booked' }]}>
    {(px, laneY) => <><Label x={px(77)} y={laneY(0) + 5} size={13} halo="none">booked by A: R401</Label><Label x={px(13)} y={laneY(1) + 5} size={13} halo="none">says free</Label><path d={`M${px(40)} ${laneY(2)}V${laneY(1) + 11}M${px(40)} ${laneY(1) - 11}V${laneY(0) + 14}`} stroke={tone.request} strokeWidth="2.2" /><Arrow x1={px(40)} y1={laneY(0) + 22} x2={px(40)} y2={laneY(0) + 11} color={tone.request} /><Label x={px(42)} y={laneY(2) - 18} anchor="start" size={13}>books anyway</Label><Label x={px(50)} y={laneY(2) + 26} size={13}>Bookings still answers “taken”.</Label></>}
  </Lanes>;
}

function SameCodeThreeWays() {
  const row = (y, title, releases) => <g key={title}><Head y={y}>{title}</Head>{releases.map(({ x, w, name, processes }) => <g key={name}><Region x={x} y={y + 18} w={w} h={62} label={name} tone={tone.limit} />{processes.map(({ x: px, w: pw, parts }) => <g key={px}><rect x={px} y={y + 34} width={pw} height="36" rx="4" fill={tone.part} fillOpacity=".08" stroke={tone.part} strokeWidth="2" />{parts.map(([label, cx]) => <Label key={label} x={cx} y={y + 57} size={13}>{label}</Label>)}</g>)}</g>)}</g>;
  return <>
    {row(16, 'One process', [{ x: 8, w: 384, name: 'release 12', processes: [{ x: 20, w: 360, parts: [['Bookings', 110], ['Reminders', 290]] }] }])}
    {row(122, 'Two processes, shipped together', [{ x: 8, w: 384, name: 'release 12', processes: [{ x: 20, w: 172, parts: [['Bookings', 106]] }, { x: 208, w: 172, parts: [['Reminders', 294]] }] }])}
    {row(228, 'Two services, shipped separately', [{ x: 8, w: 188, name: 'release 12', processes: [{ x: 20, w: 164, parts: [['Bookings', 102]] }] }, { x: 208, w: 184, name: 'release 3', processes: [{ x: 220, w: 160, parts: [['Reminders', 300]] }] }])}
  </>;
}

function SplitButWaiting() {
  const part = (y, title, messages, spans, note, colour) => <g transform={`translate(0 ${y})`}><Head y={16}>{title}</Head><Lanes lanes={[{ name: 'Kiosk' }, { name: 'Bookings' }, { name: 'Reminders', down: [[4, 100]] }]} x={84} w={300} y={46} gap={46} foot={0} domain={[0, 100]} messages={messages} spans={spans}>{(px, laneY) => <Label x={px(98)} y={laneY(0) - 12} anchor="end" size={13} tone={colour}>{note}</Label>}</Lanes></g>;
  return <>
    {part(0, 'Bookings waits for Reminders', [{ from: 0, to: 1, at: 8, arrive: 13, tone: tone.request }, { from: 1, to: 2, at: 20, arrive: 25, tone: tone.request }], [{ lane: 1, from: 13, to: 98, tone: tone.limit, label: 'no answer, no booking' }], 'no confirmation', tone.fault)}
    <Rule y={160} />
    {part(166, 'Bookings notes the reminder and goes on', [{ from: 0, to: 1, at: 8, arrive: 13, tone: tone.request }, { from: 1, to: 0, at: 44, arrive: 49, tone: tone.good }], [{ lane: 1, from: 13, to: 44, tone: tone.stored, label: 'save both' }], 'confirmed: R401', tone.good)}
  </>;
}

function ReleasesOverlap() {
  return <Lanes lanes={[{ name: 'Bookings' }, { name: 'Reminders' }]} x={84} w={300} y={44} gap={70} foot={26} domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} format={value => `wk ${value}`}
    spans={[{ lane: 0, from: 1, to: 2.5, tone: tone.part, label: 'release 12' }, { lane: 0, from: 2.53, to: 5, tone: tone.part, label: 'release 13' }, { lane: 1, from: 1, to: 3.5, tone: tone.part, label: 'release 3' }, { lane: 1, from: 3.53, to: 5, tone: tone.part, label: 'release 4' }]}
    marks={[{ at: 2.5, label: '', tone: tone.rest }, { at: 3.5, label: '', tone: tone.rest }]}>
    {(px, laneY) => <>{[[1.75, '12 with 3'], [3, '13 with 3'], [4.25, '13 with 4']].map(([at, label], index) => <Label key={label} x={px(at)} y={laneY(0) + 39} size={13} tone={index === 1 ? tone.limit : c.ink}>{label}</Label>)}<Label x={200} y={16} size={13}>All three pairs must understand each other.</Label></>}
  </Lanes>;
}

export default {
  'layers-and-tiers': [218, LayersAndTiers],
  'application-architectures': [270, PortsAndAdapters],
  'inward-only': [266, InwardOnly],
  'one-door': [232, OneDoorToTheRecord],
  'state-and-invariants': [262, RaceForOneSlot],
  'copy-lags-behind': [214, CopyLagsBehind],
  'deployment-boundaries': [316, SameCodeThreeWays],
  'split-but-waiting': [318, SplitButWaiting],
  'releases-overlap': [166, ReleasesOverlap],
};
