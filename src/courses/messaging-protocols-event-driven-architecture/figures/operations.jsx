import React from 'react';
import {
  Arrow, Cell, Cross, Curve, FigurePlot, Head, Label, Lanes, Note, Padlock, Page, Region, Rule, Screen, Slots, Tick, tone, Wire,
} from '../parts.jsx';

function ThreeKindsOfSilence() {
  const rows = [['calm sea', '2 s', '1 s', 'nothing wrong', tone.ack, [0, 0]], ['gateway offline', '34 min', '34 min', 'look at the link', tone.fault, [1, 1]], ['queue is stuck', '2 s', '34 min', 'look at the workers', tone.fault, [0, 1]]];
  return <>
    <Screen x={8} y={22} w={84} h={42} lines={['1.6 m']} tone={tone.machine} /><Note x={50} y={90}>not moving</Note>
    <Note x={266} y={18}>last accepted</Note><Note x={356} y={18}>last shown</Note>
    {rows.map(([name, accepted, shown, action, colour, late], index) => { const y = 28 + index * 56; return <g key={name}><Label x={112} y={y + 18} anchor="start" size={13} weight={700}>{name}</Label><Cell x={238} y={y} w={70} h={30} tone={late[0] ? tone.fault : tone.ack} mono>{accepted}</Cell><Cell x={322} y={y} w={70} h={30} tone={late[1] ? tone.fault : tone.ack} mono>{shown}</Cell><Label x={112} y={y + 38} anchor="start" size={13} tone={colour}>{action}</Label></g>; })}
  </>;
}

function RunbookPage() {
  return <>
    <Page x={8} y={12} w={384} h={166} tone={tone.stored} title="Dashboard older than 5 minutes" lines={['Owner: night operator, centre']} />
    {[['1', 'Compare last accepted and last shown.'], ['2', 'If accepted is old: check the gateway.'], ['3', 'If shown is old: check the oldest message.'], ['4', 'Never delete a queue. Call the duty engineer.']].map(([n, text], index) => <g key={n}><Cell x={18} y={60 + index * 28} w={22} h={22} tone={tone.limit}>{n}</Cell><Label x={50} y={76 + index * 28} anchor="start" size={13} weight={550} halo="none">{text}</Label></g>)}
  </>;
}

function FortyMinutes() {
  const px = minute => 24 + minute * 8.8;
  const spans = [[0, 34, 'before the centre: 34', tone.limit], [34, 35, '', tone.work], [35, 40, '5', tone.fault]];
  return <>
    {spans.map(([from, to, name, colour]) => <g key={from}><rect x={px(from)} y="46" width={px(to) - px(from)} height="36" fill={colour} fillOpacity=".25" stroke={colour} strokeWidth="1.8" />{name && <Label x={px((from + to) / 2)} y={69} size={13} halo="none">{name}</Label>}</g>)}
    <Label x={px(34.5)} y={34} size={13} tone={tone.work}>checks: 1</Label><path d={`M${px(34.5)} 38v8`} stroke={tone.work} />
    <path d={`M${px(0)} 92H${px(40)}`} stroke={tone.machine} />{[['10:00', 0, 'measured'], ['10:34', 34, 'accepted'], ['10:40', 40, 'alert']].map(([time, at, name]) => <g key={time}><path d={`M${px(at)} 88v8`} stroke={tone.machine} strokeWidth="2" /><Note x={at === 34 ? px(at) - 6 : px(at)} y={112} mono anchor={at === 0 ? 'start' : at === 40 ? 'end' : 'end'} >{at === 40 ? '' : time}</Note></g>)}
    <Note x={px(40)} y={112} anchor="end" mono>10:40</Note><Note x={px(0)} y={130} anchor="start">measured</Note><Note x={px(34) - 6} y={130} anchor="end">accepted</Note><Note x={px(40)} y={130} anchor="end">alert</Note>
    <Note x={200} y={18}>40 minutes, drawn to scale</Note>
  </>;
}

function SameDepthOlderWork() {
  const row = (y, title, stuck, age) => <g key={title}><Head y={y}>{title}</Head><Slots x={8} y={y + 14} w={34} h={30} items={['5', '4', '3', '2', '1'].map((_, index) => ({ label: index === 4 ? age[0] : ['1 s', '2 s', '3 s', '4 s'][index], tone: index === 4 && stuck ? tone.fault : tone.stored, strong: index === 4 }))} /><Label x={196} y={y + 24} anchor="start" size={13}>5 messages waiting</Label><Label x={196} y={y + 42} anchor="start" size={13} tone={stuck ? tone.fault : tone.ack}>oldest: {age[1]}</Label></g>;
  return <>{row(16, 'Morning', false, ['5 s', '5 seconds'])}<Rule y={82} />{row(104, 'Afternoon', true, ['!', '20 minutes'])}</>;
}

function CounterAndGauge() {
  const chart = (x, title, points, colour, top) => <FigurePlot x={x} y={48} w={150} h={92} xDomain={[0, 6]} yDomain={[0, top]} xTicks={[0, 3, 6]} yTicks={[0, top]} xLabel="hours" yLabel={title}>{(px, py) => <Curve points={points} px={px} py={py} tone={colour} width={2.8} />}</FigurePlot>;
  return <>{chart(38, 'Counter: retries', [[0, 0], [1, 4], [2, 6], [3, 20], [4, 31], [5, 33], [6, 36]], tone.message, 40)}{chart(238, 'Gauge: waiting', [[0, 2], [1, 5], [2, 4], [3, 18], [4, 12], [5, 3], [6, 4]], tone.stored, 20)}<Note x={113} y={20}>only goes up</Note><Note x={313} y={20}>up and down</Note></>;
}

function OneBatchManyCauses() {
  return <>
    {[1, 2, 3].map((n, index) => { const y = 20 + index * 40; return <g key={n}><Cell x={8} y={y} w={118} h={28} tone={tone.message}>{`publish E${16 + n}`}</Cell><Wire d={`M128 ${y + 14}C180 ${y + 14} 190 74 236 74`} tone={tone.limit} dash="5 4" /></g>; })}
    <rect x="240" y="56" width="152" height="36" fill={tone.work} fillOpacity=".2" stroke={tone.work} strokeWidth="1.8" /><Label x={316} y={79} size={13} halo="none">process a batch</Label><Label x={186} y={36} size={13} tone={tone.limit}>links</Label><Note x={200} y={158}>One parent would hide two of the three.</Note>
  </>;
}

function WhoMayDoWhat() {
  const rows = [['station-07', 'publish', 'bay/station-07/#', true, 24], ['station-07', 'publish', 'bay/station-12/#', false, 66], ['public gateway', 'read', 'summary/#', true, 122], ['public gateway', 'publish', 'control/#', false, 164], ['control service', 'publish', 'control/#', true, 220]];
  return rows.map(([who, action, route, ok, y], index) => <g key={index}><Label x={8} y={y + 5} anchor="start" size={13} weight={700}>{index && rows[index - 1][0] === who ? '' : who}</Label><Arrow x1={124} y1={y} x2={196} y2={y} color={ok ? tone.message : tone.fault} dashed={ok ? undefined : '5 4'} /><Label x={160} y={y - 7} size={13}>{action}</Label><Cell x={202} y={y - 15} w={152} h={30} tone={ok ? tone.stored : tone.machine} dash={ok ? undefined : '4 3'} mono>{route}</Cell>{ok ? <Tick x={378} y={y} /> : <Cross x={378} y={y} />}{(index === 1 || index === 3) && <Rule y={y + 28} />}</g>);
}

function OneSidedOrMutual() {
  const row = (y, title, both) => <g key={title}><Head y={y - 3}>{title}</Head><Cell x={8} y={y + 18} w={86} h={38} tone={tone.work}>station</Cell><Cell x={306} y={y + 18} w={86} h={38} tone={tone.work}>broker</Cell><Arrow x1={302} y1={y + 28} x2={98} y2={y + 28} color={tone.ack} /><Label x={200} y={y + 21} size={13}>certificate</Label>{both ? <><Arrow x1={98} y1={y + 48} x2={302} y2={y + 48} color={tone.ack} /><Label x={200} y={y + 66} size={13}>certificate</Label></> : <Note x={200} y={y + 54}>station not yet known</Note>}<Padlock x={334} y={y + 6} tone={tone.ack} />{both && <Padlock x={87} y={y + 6} tone={tone.ack} />}</g>;
  return <>{row(16, 'TLS', false)}<Rule y={90} />{row(112, 'Mutual TLS', true)}</>;
}

function SignatureTravels() {
  return <>
    <Cell x={8} y={46} w={74} h={36} tone={tone.work}>station</Cell><Cell x={163} y={46} w={74} h={36} tone={tone.machine}>gateway</Cell><Cell x={318} y={46} w={74} h={36} tone={tone.work}>centre</Cell>
    <Arrow x1={84} y1={64} x2={159} y2={64} color={tone.message} /><Arrow x1={239} y1={64} x2={314} y2={64} color={tone.message} /><Label x={122} y={38} size={13} tone={tone.ack}>TLS 1</Label><Label x={277} y={38} size={13} tone={tone.ack}>TLS 2</Label>
    <path d="M86 90v8h70v-8M242 90v8h70v-8" fill="none" stroke={tone.ack} strokeWidth="2" /><Note x={200} y={106}>open here</Note>
    <path d="M12 124v8H388v-8" fill="none" stroke={tone.stored} strokeWidth="2.4" /><Label x={200} y={154} size={13} tone={tone.stored}>signature: from the station to the centre</Label>
  </>;
}

function KnownWithoutInternet() {
  return <>
    <Region x={122} y={18} w={138} h={132} label="centre" /><Cell x={8} y={64} w={74} h={36} tone={tone.work}>station</Cell><Arrow x1={84} y1={82} x2={134} y2={82} color={tone.message} /><Cell x={138} y={64} w={106} h={36} tone={tone.stored} strong>local check</Cell><Tick x={191} y={122} />
    <Wire d="M262 82H294M318 82H336" tone={tone.fault} dash="5 4" /><Cross x={306} y={82} /><Cell x={338} y={64} w={54} h={36} tone={tone.machine} dash="4 3">cloud</Cell><Label x={306} y={56} size={13} tone={tone.fault}>no internet</Label>
    <Note x={200} y={174}>Certificates must stay valid for longer than the outage.</Note>
  </>;
}

export default {
  'operations-orientation': [200, ThreeKindsOfSilence], 'runbook-page': [188, RunbookPage],
  'messaging-observability': [140, FortyMinutes], 'same-depth-older-work': [160, SameDepthOlderWork], 'counter-and-gauge': [190, CounterAndGauge], 'one-batch-many-causes': [168, OneBatchManyCauses],
  'messaging-security': [246, WhoMayDoWhat], 'one-sided-or-mutual': [188, OneSidedOrMutual], 'signature-travels': [164, SignatureTravels], 'known-without-internet': [184, KnownWithoutInternet],
};
