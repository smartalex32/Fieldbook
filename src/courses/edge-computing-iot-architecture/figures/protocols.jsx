import React from 'react';
import { Arrow, c, Cross, Device, exchangeTone, Label, Ladder, ladderHeight, Region, Tag, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Axis, Bar, Kind, Note, tone } from './parts.jsx';

function ThreeHops() {
  const pin = (x, y, number) => <g><circle cx={x} cy={y} r="11" fill={c.plot} stroke={tone.link} strokeWidth="2" /><Label x={x} y={y + 5} halo="none" weight={700}>{number}</Label></g>;
  return <>
    <Device kind="sensor" x={28} y={74} tone={tone.observation} label="N07" size={13} />
    <Arrow x1={50} y1={74} x2={104} y2={74} color={tone.link} dashed="5 4" />{pin(76, 52, 1)}
    <Region x={108} y={24} w={184} h={104} label="Gateway" tone={tone.compute} />
    <Bar x={118} y={58} w={56} h={34} color={tone.link} label="broker" /><Arrow x1={176} y1={75} x2={222} y2={75} color={tone.link} />{pin(199, 53, 2)}<Bar x={226} y={58} w={58} h={34} color={tone.compute} label="rules" />
    <Arrow x1={296} y1={74} x2={344} y2={74} color={tone.link} dashed="9 5" />{pin(320, 52, 3)}<Device kind="cloud" x={370} y={74} tone={tone.compute} label="Cloud" size={13} />
    {[['1', 'field radio', 'tiny battery, few bytes'], ['2', 'inside one computer', 'fast and always there'], ['3', 'cellular', 'long, paid for, sometimes down']].map(([number, name, note], index) => <g key={number}>
      <Note x={16} y={158 + index * 21} tone={tone.link} weight={700}>{number}</Note><Note x={30} y={158 + index * 21} anchor="start">{name}</Note><Note x={172} y={158 + index * 21} anchor="start" weight={500} tone={c.muted}>{note}</Note></g>)}
  </>;
}

function ProtocolRoles() {
  const party = (x, y, name) => <Bar x={x - 32} y={y - 14} w={64} h={28} color={tone.idle} label={name} />;
  return <>
    <Tag y={16}>MQTT · a broker in the middle</Tag>
    {party(46, 48, 'gateway')}<Arrow x1={82} y1={48} x2={150} y2={48} color={tone.link} /><Bar x={154} y={32} w={92} h={32} color={tone.link} strong label="broker" />
    <Arrow x1={250} y1={42} x2={316} y2={36} color={tone.link} /><Arrow x1={250} y1={54} x2={316} y2={72} color={tone.link} />{party(352, 34, 'archive')}{party(352, 74, 'alerts')}
    <Tag y={112}>CoAP · ask, then answer</Tag>
    {party(46, 146, 'node')}<Arrow x1={82} y1={139} x2={316} y2={139} color={exchangeTone.request} /><Arrow x1={316} y1={153} x2={82} y2={153} color={exchangeTone.reply} />{party(352, 146, 'gateway')}
    <Note x={200} y={132} tone={exchangeTone.request}>request</Note><Note x={200} y={171} tone={exchangeTone.reply}>response</Note>
    <Tag y={202}>DDS · everyone shares a topic directly</Tag>
    <path d="M60 252H340" stroke={tone.link} strokeWidth="6" strokeOpacity=".5" />
    {[60, 200, 340].map((x, index) => <g key={x}><path d={`M${x} 236V252`} stroke={tone.link} strokeWidth="2" />{party(x, 224, ['arm', 'camera', 'pump'][index])}</g>)}<Note x={200} y={274}>topic: arm position</Note>
  </>;
}

function AckPerHop() {
  return <>
    <Device kind="sensor" x={30} y={62} tone={tone.observation} label="Bridge" size={13} />
    {[[150, 'Gateway', 'broker'], [270, 'Cloud', 'broker']].map(([x, a, b]) => <g key={a}><Bar x={x - 38} y={38} w={76} h={48} color={tone.link} /><Note x={x} y={58} halo="none">{a}</Note><Note x={x} y={75} halo="none">{b}</Note></g>)}
    <Device kind="database" x={366} y={62} tone={tone.idle} label="Database" size={13} labelY={38} />
    {[[54, 108], [192, 228]].map(([from, to], index) => <g key={from}>
      <Arrow x1={from} y1={52} x2={to} y2={52} color={exchangeTone.request} /><Arrow x1={to} y1={74} x2={from} y2={74} color={exchangeTone.reply} />
      <Note x={(from + to) / 2} y={118} tone={exchangeTone.reply}>{'receipt ' + (index + 1)}</Note><path d={`M${(from + to) / 2} 104V80`} stroke={exchangeTone.reply} strokeWidth="1.4" strokeDasharray="3 3" /></g>)}
    <Wire d="M312 62H344" tone={tone.fault} dash="5 4" /><Label x={328} y={52} tone={tone.fault} weight={700}>?</Label>
    <Note x={392} y={142} anchor="end" tone={tone.fault}>no receipt says this happened</Note><Note x={8} y={20} anchor="start">Each QoS 1 receipt covers one hop</Note>
  </>;
}

const coapMessages = [
  { from: 0, to: 1, label: 'reading 17', tone: exchangeTone.request, lost: true },
  { from: 0, to: 1, label: 'reading 17 again', tone: exchangeTone.request },
  { from: 1, to: 0, label: 'received', tone: exchangeTone.reply },
];
const ladder = { top: 30, step: 56, slope: 14, bottomPad: 34 };

function ConfirmableExchange() {
  return <>
    <Ladder actors={[{ x: 120, label: 'Node' }, { x: 330, label: 'Gateway' }]} messages={coapMessages} {...ladder} />
    <path d="M106 54h-6V106h6" fill="none" stroke={tone.wait} strokeWidth="1.8" /><Note x={94} y={78} anchor="end" tone={tone.wait}>no answer,</Note><Note x={94} y={95} anchor="end" tone={tone.wait}>2 to 3 s</Note>
    <rect x="112" y="186" width="16" height="42" fill={tone.idle} fillOpacity=".4" stroke={tone.idle} strokeWidth="1.6" /><Note x={104} y={212} anchor="end">sleeps again</Note>
    <Note x={226} y={218} tone={c.muted}>no connection to keep</Note>
  </>;
}

function KeepAlive() {
  const x = minute => 24 + minute * 36;
  const row = (y, title, note, minutes) => <g>
    <Note x={8} y={y - 40} anchor="start">{title}</Note><path d={`M${x(0)} ${y}H${x(10)}`} stroke={c.axis} strokeWidth="1.5" />
    {Array.from({ length: 11 }, (_, minute) => minute % 5 === 0 ? <rect key={minute} x={x(minute) - 4} y={y - 28} width="8" height="28" fill={tone.observation} /> : minutes && <rect key={minute} x={x(minute) - 4} y={y - 28} width="8" height="28" fill={tone.wait} />)}
    <Note x={392} y={y - 40} anchor="end" weight={700}>{note}</Note>
  </g>;
  return <>
    {row(58, 'Connection kept open', '11 wake-ups', true)}{row(130, 'Separate messages', '3 wake-ups', false)}
    <Axis x={x} y={130} ticks={[0, 5, 10]} unit="time (min)" />
    <rect x="24" y="182" width="10" height="14" fill={tone.observation} /><Note x={42} y={194} anchor="start">a reading</Note><rect x="150" y="182" width="10" height="14" fill={tone.wait} /><Note x={168} y={194} anchor="start">only says “still here”</Note>
  </>;
}

function SharedTopics() {
  return <>
    <Region x={8} y={16} w={384} h={186} label="One local network at the sampling station" tone={tone.link} />
    {[[70, 'Camera'], [200, 'Arm control'], [330, 'Pump control']].map(([x, name]) => <Bar key={name} x={x - 50} y={38} w={100} h={32} color={tone.compute} label={name} />)}
    <Bar x={28} y={104} w={180} h={28} color={tone.link} /><Note x={118} y={123} halo="none">topic: bottle position</Note><Bar x={28} y={156} w={344} h={28} color={tone.link} /><Note x={125} y={175} halo="none">topic: pump state</Note>
    <Arrow x1={60} y1={72} x2={60} y2={102} color={exchangeTone.request} /><Arrow x1={190} y1={102} x2={190} y2={72} color={tone.link} />
    <Arrow x1={320} y1={72} x2={320} y2={154} color={exchangeTone.request} /><Arrow x1={222} y1={154} x2={222} y2={72} color={tone.link} />
    <Note x={72} y={92} anchor="start">writes</Note><Note x={182} y={92} anchor="end">reads</Note><Note x={332} y={92} anchor="start">writes</Note><Note x={234} y={92} anchor="start">reads</Note>
  </>;
}

function InformationModel() {
  const entries = [['variable', 'speed', '1,450 rev/min', tone.observation], ['variable', 'state', 'running', tone.observation], ['alarm', 'over-temperature', 'not active', tone.wait], ['method', 'stop()', 'may be refused', tone.decision]];
  return <>
    <circle cx="58" cy="96" r="30" fill={tone.idle} fillOpacity=".15" stroke={c.muted} strokeWidth="2.4" /><path d="M58 96L58 74M58 96L77 107M58 96L39 107" stroke={c.muted} strokeWidth="5" strokeLinecap="round" /><path d="M28 96H8M88 74H104V60" fill="none" stroke={c.muted} strokeWidth="7" /><Note x={58} y={148}>the real pump</Note>
    <Region x={128} y={18} w={264} h={186} label="OPC UA server" tone={tone.compute} />
    <Bar x={142} y={34} w={106} h={28} color={tone.compute} strong label="Pump 3" />
    <path d="M154 62V184" stroke={tone.compute} strokeWidth="2" />
    {entries.map(([kind, name, value, color], index) => { const y = 88 + index * 31; return <g key={name}><path d={`M154 ${y - 4}H168`} stroke={tone.compute} strokeWidth="2" /><circle cx="172" cy={y - 4} r="4.5" fill={color} /><Note x={182} y={y} anchor="start">{name}</Note><Note x={384} y={y} anchor="end" weight={500} tone={c.muted}>{value}</Note></g>; })}
  </>;
}

function BridgeOneWay() {
  return <>
    <Region x={6} y={18} w={130} h={132} label="Plant" tone={tone.idle} /><Region x={256} y={18} w={138} h={132} label="Basin" tone={tone.link} />
    <Bar x={18} y={36} w={106} h={28} color={tone.observation} label="turbidity" /><Bar x={18} y={70} w={106} h={28} color={tone.observation} label="valve position" /><Bar x={18} y={108} w={106} h={28} color={tone.decision} label="open valve()" />
    <Device kind="gateway" x={196} y={70} tone={tone.compute} label="Gateway" size={13} />
    <Arrow x1={128} y1={50} x2={172} y2={62} color={tone.observation} /><Arrow x1={128} y1={84} x2={172} y2={76} color={tone.observation} /><Arrow x1={220} y1={68} x2={264} y2={68} color={tone.link} width={2.6} />
    <Kind kind="observation" x={262} y={42} w={128} h={50} lines={['inflow turbidity', 'in NTU, from plant']} />
    <path d="M326 96V124H146" fill="none" stroke={tone.fault} strokeWidth="2" strokeDasharray="5 4" /><Cross x={196} y={124} /><Note x={196} y={150} tone={tone.fault}>no writes</Note>
  </>;
}

function ItAndOt() {
  return <>
    <Region x={6} y={18} w={150} h={182} label="IT: business data" tone={tone.link} /><Region x={176} y={18} w={218} h={182} label="OT: running equipment" tone={tone.observation} />
    <Device kind="laptop" x={52} y={64} tone={tone.link} label="Dashboard" size={13} /><Device kind="database" x={116} y={120} tone={tone.link} label="Archive" size={13} />
    <Note x={80} y={184} tone={c.muted}>late is annoying</Note>
    <path d="M200 142V174H262V142" fill="none" stroke={c.ink} strokeWidth="2" /><path d="M201 154q15 -5 30 0t30 0V173H201Z" fill={tone.idle} fillOpacity=".35" /><Note x={276} y={170} anchor="start">tank</Note>
    <Arrow x1={214} y1={140} x2={214} y2={78} color={tone.observation} /><Note x={222} y={112} anchor="start" tone={tone.observation}>level</Note>
    <Bar x={194} y={44} w={96} h={32} color={tone.compute} label="controller" /><Arrow x1={294} y1={60} x2={340} y2={60} color={tone.decision} /><circle cx="360" cy="60" r="16" fill={tone.decision} fillOpacity=".2" stroke={tone.decision} strokeWidth="2" /><Note x={360} y={96}>valve</Note>
    <path d="M360 104V130H254" fill="none" stroke={tone.idle} strokeWidth="5" /><path d="M254 128V140" stroke={tone.idle} strokeWidth="5" /><Note x={384} y={148} anchor="end">water</Note>
    <Note x={285} y={192} tone={c.muted}>late can cause damage</Note>
  </>;
}

function Zones() {
  return <>
    <Region x={6} y={18} w={106} h={92} label="A field" tone={tone.observation} /><Region x={147} y={18} w={106} h={92} label="B ridge" tone={tone.compute} /><Region x={288} y={18} w={106} h={92} label="C cloud" tone={tone.link} />
    <Device kind="sensor" x={59} y={58} tone={tone.observation} label="48 nodes" size={13} /><Device kind="gateway" x={200} y={58} tone={tone.compute} label="4 gateways" size={13} /><Device kind="cloud" x={341} y={58} tone={tone.link} label="archive" size={13} />
    <Region x={6} y={156} w={388} h={86} label="D water plant" tone={tone.decision} />
    <Bar x={22} y={180} w={108} h={42} color={tone.decision} label="plant control" /><Bar x={164} y={180} w={108} h={42} color={tone.idle} label="read-only copy" />
    {[[80, 176, 58], [224, 317, 58]].map(([from, to, y]) => <Arrow key={from} x1={from} y1={y} x2={to} y2={y} color={c.ink} width={3} />)}
    <Arrow x1={134} y1={201} x2={160} y2={201} color={c.ink} width={3} /><Arrow x1={212} y1={178} x2={212} y2={114} color={c.ink} width={3} /><Note x={222} y={140} anchor="start">reads two values</Note>
    <Wire d="M341 112V200H290" tone={tone.fault} dash="6 4" /><Cross x={341} y={170} /><Note x={330} y={216} anchor="start" tone={tone.fault}>no path</Note>
  </>;
}

function OneWayExport() {
  return <>
    <Tag y={16}>READ-ONLY COPY · questions still travel in</Tag>
    <Bar x={8} y={34} w={84} h={36} color={tone.decision} label="plant" /><Arrow x1={96} y1={52} x2={146} y2={52} color={tone.observation} width={2.6} /><Bar x={150} y={34} w={84} h={36} color={tone.idle} label="copy" /><Bar x={308} y={34} w={84} h={36} color={tone.compute} label="basin" />
    <Arrow x1={304} y1={44} x2={238} y2={44} color={exchangeTone.request} /><Arrow x1={238} y1={62} x2={304} y2={62} color={exchangeTone.reply} /><Note x={271} y={34} tone={exchangeTone.request}>asks</Note><Note x={271} y={84} tone={exchangeTone.reply}>values</Note>
    <Tag y={122}>ONE-WAY LINK · nothing can travel in</Tag>
    <Bar x={8} y={140} w={84} h={36} color={tone.decision} label="plant" /><Arrow x1={96} y1={158} x2={304} y2={158} color={tone.observation} width={2.6} /><Bar x={308} y={140} w={84} h={36} color={tone.compute} label="basin" />
    <rect x="184" y="144" width="32" height="28" rx="3" fill={c.plot} stroke={c.ink} strokeWidth="2" /><path d="M192 150L206 158L192 166ZM208 149V167" fill={c.ink} stroke={c.ink} strokeWidth="2.4" /><Note x={200} y={194}>light goes one way only</Note>
  </>;
}

function LateJoiner() {
  const x = step => 128 + step * 62;
  const join = x(2) + 31;
  const samples = (y, shown, moved = {}) => [1, 2, 3, 4].map((number, index) => shown.includes(number) && <g key={number}><circle cx={moved[number] ?? x(index)} cy={y} r="12" fill={tone.link} fillOpacity=".3" stroke={tone.link} strokeWidth="2" /><Note x={moved[number] ?? x(index)} y={y + 5} halo="none">{number}</Note></g>);
  return <>
    <path d={`M${join} 26V178`} stroke={tone.wait} strokeWidth="2.4" strokeDasharray="5 4" /><Note x={join} y={18} tone={tone.wait}>arm control starts</Note>
    <Note x={8} y={49} anchor="start">Camera sends</Note><path d="M110 44H392" stroke={c.grid} />{samples(44, [1, 2, 3, 4])}
    <path d="M8 74H392" stroke={c.line} />
    <Note x={8} y={99} anchor="start">Arm control</Note><Note x={8} y={116} anchor="start">gets, by default</Note>{samples(104, [4])}<Note x={join - 12} y={109} anchor="end" tone={tone.fault}>missed 1, 2, 3</Note>
    <Note x={8} y={155} anchor="start">Arm control gets,</Note><Note x={8} y={172} anchor="start">last two kept</Note>
    <g transform="translate(8 0)">{samples(160, [2, 3, 4], { 2: join + 8, 3: join + 34, 4: join + 66 })}</g><Note x={392} y={194} anchor="end" tone={tone.decision}>2 and 3 at once, then 4</Note>
  </>;
}

export default {
  'late-joiner': [204, LateJoiner],
  'field-protocols-orientation': [212, ThreeHops], 'protocol-roles': [284, ProtocolRoles],
  'ack-per-hop': [154, AckPerHop], 'constrained-link-protocols': [ladderHeight(3, ladder), ConfirmableExchange], 'keep-alive': [206, KeepAlive],
  'shared-topics': [212, SharedTopics], 'dds-and-opc-ua': [214, InformationModel], 'one-way-bridge': [162, BridgeOneWay],
  'it-and-ot': [210, ItAndOt], 'industrial-iot': [250, Zones], 'one-way-export': [204, OneWayExport],
};
