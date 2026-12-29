import React from 'react';
import {
  Arrow, Cell, Cross, Device, Head, Label, Lanes, Note, Region, Rule, Slots, Tick, tone, Wire,
} from '../parts.jsx';

function RulesAndProduct() {
  return <>
    <Cell x={8} y={70} w={74} h={36} tone={tone.work}>gateway</Cell>
    <Arrow x1={86} y1={80} x2={214} y2={80} color={tone.message} /><Arrow x1={214} y1={98} x2={86} y2={98} color={tone.ack} />
    <Label x={150} y={70} size={13} mono>PUBLISH</Label><Label x={150} y={118} size={13} mono>PUBACK</Label>
    <path d="M90 136v8H210v-8" fill="none" stroke={tone.message} strokeWidth="2" /><Label x={150} y={164} size={13} tone={tone.message}>the specification</Label>
    <Region x={220} y={18} w={172} h={160} label="a broker product" tone={tone.stored} />
    <Cell x={234} y={42} w={144} h={28} tone={tone.message}>speaks the protocol</Cell><Cell x={234} y={76} w={144} h={28} tone={tone.stored}>stores on disk</Cell><Cell x={234} y={110} w={144} h={28} tone={tone.stored}>copies to 3 servers</Cell><Cell x={234} y={144} w={144} h={24} tone={tone.stored}>shows queue length</Cell>
    <Note x={200} y={200}>Another product may leave out the last three.</Note>
  </>;
}

function ThreeHops() {
  const row = (y, kind, name, limit, partner) => <g key={name}><Device kind={kind} x={34} y={y} tone={tone.machine} scale={0.9} /><Label x={66} y={y - 3} anchor="start" size={13} weight={700}>{name}</Label><Label x={66} y={y + 15} anchor="start" size={13} tone={tone.limit}>{limit}</Label><Arrow x1={248} y1={y} x2={296} y2={y} color={tone.message} /><Cell x={300} y={y - 16} w={92} h={32} tone={tone.work}>{partner}</Cell></g>;
  return <>{row(32, 'sensor', 'Battery sonde', 'awake for seconds', 'gateway')}<Rule y={64} />{row(98, 'chip', 'Depth instrument', 'no shore for days', 'position')}<Rule y={130} />{row(164, 'server', 'Forecast service', 'rereads seven days', 'quality')}</>;
}

function RetainedAndWill() {
  return <Lanes lanes={[{ name: 'Station', down: [[66]] }, { name: 'Broker' }, { name: 'Display' }]} y={34} gap={74} foot={36} domain={[0, 100]}
    messages={[{ from: 0, to: 1, at: 6, arrive: 14, label: '1.6 m, retain', tone: tone.message, along: 0.4 }, { from: 2, to: 1, at: 14, arrive: 22, label: 'subscribe', tone: tone.message, along: 0.35, side: 'left' }, { from: 1, to: 2, at: 26, arrive: 34, label: '1.6 m', tone: tone.message, along: 0.5 }, { from: 1, to: 2, at: 88, arrive: 96, label: 'offline', tone: tone.limit, along: 0.5, side: 'left' }]}
    spans={[{ lane: 1, from: 14, to: 98, tone: tone.stored, label: '' }]}>
    {(px, laneY) => <><Label x={px(58)} y={laneY(1) + 5} size={13} halo="none">keeps 1.6 m and the will</Label><Label x={px(83)} y={laneY(0) - 14} size={13} tone={tone.fault}>drops off</Label><Note x={px(50)} y={laneY(2) + 30}>late, but it knows the last value</Note></>}
  </Lanes>;
}

function SessionOrCleanStart() {
  const run = (y, title, keeps) => <g key={title}><Head y={y}>{title}</Head>
    <Lanes x={72} w={314} y={y + 24} gap={48} foot={0} lanes={[{ name: 'Broker' }, { name: 'Archive', down: [[18, 62]] }]} domain={[0, 100]}
      spans={keeps ? [{ lane: 0, from: 28, to: 72, tone: tone.stored, label: 'keeps r1, r2' }] : []}
      messages={keeps ? [{ from: 1, to: 0, at: 62, arrive: 72, tone: tone.message }, { from: 0, to: 1, at: 74, arrive: 84, tone: tone.message, label: 'r1, r2' }] : [{ from: 1, to: 0, at: 62, arrive: 72, tone: tone.message, label: 'fresh start', along: 0.4 }]} />
    {!keeps && <Label x={190} y={y + 53} size={13} tone={tone.fault}>r1 and r2 pass by</Label>}</g>;
  return <>{run(16, 'The session outlives the connection', true)}<Rule y={106} />{run(128, 'Clean Start: the session is thrown away', false)}</>;
}

function SeparateResponse() {
  return <>
    <Label x={92} y={18} size={13} weight={700}>Gateway</Label><Label x={318} y={18} size={13} weight={700}>Sonde</Label><path d="M92 26V228M318 26V228" stroke={tone.machine} strokeWidth="2" />
    {[[0, 'GET /salinity', 'message 17, token 5', tone.message, 1], [1, 'got it', 'message 17', tone.ack, 0], [2, '31.4', 'message 9, token 5', tone.message, 0], [3, 'got it', 'message 9', tone.ack, 1]].map(([index, name, ids, colour, forward]) => { const y = 50 + index * 46 + (index > 1 ? 22 : 0); return <g key={index}><Arrow x1={forward ? 94 : 316} y1={y} x2={forward ? 316 : 94} y2={y + 8} color={colour} width={2.4} /><Label x={205} y={y - 3} size={13}>{name}</Label><Note x={205} y={y + 20} mono>{ids}</Note></g>; })}
    <rect x="310" y="106" width="16" height="42" fill={tone.work} fillOpacity=".3" stroke={tone.work} /><Label x={334} y={132} anchor="start" size={13} tone={tone.work}>measures</Label>
  </>;
}

function ObserveIsNotHistory() {
  return <Lanes lanes={[{ name: 'Sonde' }, { name: 'Gateway', down: [[34, 70]] }]} y={36} gap={86} foot={30} domain={[0, 100]}
    messages={[{ from: 1, to: 0, at: 2, arrive: 9, label: 'observe', tone: tone.message, along: 0.5 }, { from: 0, to: 1, at: 25, arrive: 32, label: '31.4', tone: tone.message, along: 0.35 }, { from: 0, to: 1, at: 42, arrive: 49, label: '31.9', tone: tone.message, lost: true, along: 0.2 }, { from: 0, to: 1, at: 58, arrive: 65, label: '32.6', tone: tone.message, lost: true, along: 0.2 }, { from: 0, to: 1, at: 80, arrive: 87, label: '31.7', tone: tone.message, along: 0.35 }]}>
    {(px, laneY) => <><Label x={px(52)} y={laneY(1) + 24} size={13} tone={tone.fault}>out of reach</Label><Note x={px(50)} y={laneY(0) - 14}>Nobody stores 31.9 and 32.6.</Note></>}
  </Lanes>;
}

function BlockByBlock() {
  return <>
    <Head y={16}>A 160-byte report, 64 bytes at a time</Head>
    <rect x="70" y="28" width="260" height="30" fill={tone.stored} fillOpacity=".15" stroke={tone.stored} strokeWidth="1.8" /><path d="M174 28v30M278 28v30" stroke={tone.stored} strokeWidth="1.8" />{[[122, 'block 0'], [226, 'block 1'], [304, '2']].map(([x, name]) => <Label key={x} x={x} y={48} size={13} halo="none">{name}</Label>)}
    {[['block 0?', '64 B, more', 0], ['block 1?', '64 B, more', 1], ['block 2?', '32 B, last', 2]].map(([ask, answer, index]) => { const y = 84 + index * 36; return <g key={ask}><Label x={8} y={y + 5} anchor="start" size={13} weight={700}>{index === 0 ? 'Gateway' : ''}</Label><Arrow x1={76} y1={y} x2={186} y2={y} color={tone.message} /><Label x={131} y={y - 6} size={13}>{ask}</Label><Arrow x1={320} y1={y + 6} x2={200} y2={y + 6} color={tone.ack} /><Label x={260} y={y} size={13}>{answer}</Label>{index === 0 && <Label x={392} y={y + 5} anchor="end" size={13} weight={700}>Sonde</Label>}</g>; })}
  </>;
}

function InstancesByKey() {
  const row = (y, key, samples, gone) => <g key={key}><Cell x={8} y={y} w={92} h={32} tone={tone.message}>{key}</Cell><Cell x={130} y={y} w={56} h={32} tone={tone.machine} dash="4 3">{gone}</Cell><Slots x={194} y={y} w={56} h={32} items={samples} tone={tone.stored} strong /><Arrow x1={312} y1={y + 16} x2={336} y2={y + 16} color={tone.message} /></g>;
  return <>
    <Head y={16}>Topic Position</Head><Note x={158} y={42}>dropped</Note><Note x={250} y={42}>history: last 2</Note>
    {row(52, 'GPS bow', ['12.42', '12.43'], '12.41')}{row(98, 'GPS stern', ['12.39', '12.40'], '12.38')}
    <Region x={340} y={44} w={52} h={92} label="" tone={tone.work} dash="0" fill={0.12} /><Label x={366} y={86} size={13}>late</Label><Label x={366} y={103} size={13}>reader</Label>
    <Note x={200} y={162}>A reader that joins late still gets two samples of each.</Note>
  </>;
}

function OfferedAndRequested() {
  const row = (y, offers, wants, ok) => <g key={y}><Cell x={8} y={y} w={122} h={34} tone={tone.message}>{offers}</Cell><Wire d={`M132 ${y + 17}H${ok ? 266 : 188}`} tone={ok ? tone.ack : tone.fault} dash={ok ? undefined : '5 4'} />{!ok && <Wire d={`M212 ${y + 17}H266`} tone={tone.fault} dash="5 4" />}{ok ? <Tick x={200} y={y + 5} /> : <Cross x={200} y={y + 17} />}<Cell x={270} y={y} w={122} h={34} tone={tone.work}>{wants}</Cell></g>;
  return <><Label x={69} y={18} size={13} weight={700}>Writer offers</Label><Label x={331} y={18} size={13} weight={700}>Reader asks for</Label>{row(30, 'best effort', 'reliable', false)}{row(78, 'reliable', 'reliable', true)}{row(126, 'reliable', 'best effort', true)}<Note x={200} y={184}>The offer must be at least as strong as the request.</Note></>;
}

function MissedDeadline() {
  return <Lanes lanes={[{ name: 'Writer', down: [[6]] }, { name: 'Reader' }]} y={40} gap={74} foot={26} domain={[0, 10]} ticks={[0, 2, 4, 6, 8, 10]} unit="seconds"
    messages={[1, 3, 5].map(at => ({ from: 0, to: 1, at, arrive: at + 0.4, tone: tone.message }))} marks={[{ at: 7.6, label: 'deadline missed', lanes: [1, 1], tone: tone.limit, labelY: 92 }, { at: 9.4, lanes: [1, 1], tone: tone.fault }]}>
    {(px, laneY) => <><Label x={px(6) + 12} y={laneY(0) - 12} anchor="start" size={13} tone={tone.fault}>stops</Label><Note x={px(3)} y={laneY(0) - 14}>a sample every 2 s</Note><Label x={px(9.8)} y={laneY(1) - 38} anchor="end" size={13} tone={tone.fault}>writer lost</Label></>}
  </Lanes>;
}

export default {
  'protocol-orientation': [212, RulesAndProduct], 'three-hops': [194, ThreeHops],
  'mqtt-5': [224, RetainedAndWill], 'session-or-clean-start': [212, SessionOrCleanStart],
  coap: [238, SeparateResponse], 'observe-is-not-history': [160, ObserveIsNotHistory], 'block-by-block': [176, BlockByBlock],
  'dds-rtps': [172, InstancesByKey], 'offered-and-requested': [194, OfferedAndRequested], 'missed-deadline': [184, MissedDeadline],
};
