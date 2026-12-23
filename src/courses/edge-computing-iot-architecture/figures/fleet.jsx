import React from 'react';
import { Arrow, c, Cross, Device, Fields, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Axis, Bar, Battery, Note, plot, Sampler, tone } from './parts.jsx';

function CheckIns() {
  const x = hour => 70 + hour * 50;
  const gateways = [['G1', 6], ['G2', 6], ['G3', 6], ['G4', 1.5]];
  return <>
    <Note x={8} y={18} anchor="start">Contacts of the last six hours</Note>
    {gateways.map(([name, last], row) => { const y = 46 + row * 32; return <g key={name}>
      <Label x={8} y={y + 5} anchor="start">{name}</Label><path d={`M${x(0)} ${y}H${x(6)}`} stroke={c.grid} strokeWidth="1.6" />
      {Array.from({ length: 13 }, (_, index) => index / 2).map(hour => <circle key={hour} cx={x(hour)} cy={y} r="5.5" fill={hour <= last ? tone.decision : c.plot} stroke={hour <= last ? tone.decision : tone.fault} strokeWidth="1.8" strokeDasharray={hour <= last ? undefined : '3 2'} />)}
    </g>; })}
    <Note x={x(3.8)} y={166} tone={tone.fault}>expected, but nothing came</Note>
    <Axis x={x} y={180} ticks={[0, 2, 4, 6]} format={hour => 6 - hour ? `${6 - hour} h ago` : 'now'} />
  </>;
}

function RequestPending() {
  const x = hour => 70 + (hour - 7) * 74;
  const row = (y, name, reported, applied) => <g>
    <Label x={8} y={y + 5} anchor="start">{name}</Label><path d={`M${x(7)} ${y}H${x(11)}`} stroke={c.axis} strokeWidth="1.8" />
    <circle cx={x(reported)} cy={y} r="7" fill={tone.idle} /><Note x={x(reported)} y={y - 14}>reports 17</Note>
    {applied ? <><circle cx={x(10.15)} cy={y} r="8" fill={tone.decision} /><Note x={x(10.15) - 4} y={y - 14} anchor="start" tone={tone.decision}>reports 18</Note></> : <><path d={`M${x(10)} ${y}H${x(11)}`} stroke={tone.wait} strokeWidth="7" /><Note x={x(10) + 4} y={y - 14} anchor="start" tone={tone.wait}>pending</Note></>}
  </g>;
  return <>
    <path d={`M${x(10)} 28V146`} stroke={c.ink} strokeWidth="2" strokeDasharray="5 4" /><Note x={x(10)} y={20}>version 18 is requested</Note>
    {row(66, 'G1', 9.4, true)}{row(122, 'G4', 7.3, false)}
    <Axis x={x} y={148} ticks={[7, 8, 9, 10, 11]} format={hour => String(hour).padStart(2, '0') + ':00'} />
  </>;
}

function FourSignals() {
  const cell = (left, top, name, note) => <g><Label x={left} y={top} anchor="start">{name}</Label><Note x={left} y={top + 84} anchor="start" weight={500} tone={c.muted}>{note}</Note></g>;
  return <>
    {cell(12, 20, 'Metric', 'how many records wait')}<path d="M12 76H176M12 34V76" stroke={c.axis} /><path d="M12 72L40 68L66 70L92 58L118 44L146 40L176 50" fill="none" stroke={tone.wait} strokeWidth="2.6" />
    {cell(212, 20, 'Log', 'what happened, and when')}{['14:02 sampler on', '14:03 link lost', '14:09 link back'].map((line, index) => <Note key={line} x={212} y={44 + index * 17} anchor="start" mono weight={500}>{line}</Note>)}
    <path d="M8 118H392M200 8V222" stroke={c.line} />
    {cell(12, 140, 'Trace', 'the way of one record')}{[[12, 40, 'spool'], [58, 52, 'send'], [116, 60, 'archive']].map(([x, w, name], index) => <Bar key={name} x={x} y={150 + index * 19} w={w} h={17} color={tone.link} label={name} />)}
    {cell(212, 140, 'Heartbeat', 'still in contact')}<path d="M212 196H386" stroke={c.axis} strokeWidth="1.8" />{[0, 1, 2, 3, 4, 5, 6].map(beat => <path key={beat} d={`M${220 + beat * 26} 196v-22`} stroke={tone.decision} strokeWidth="3" />)}
  </>;
}

function DesiredReported() {
  const rows = [['sample every', '10 s', '60 s'], ['upload every', '300 s', '300 s'], ['offset', '+12 mm', '+12 mm']];
  return <>
    <Label x={176} y={18}>Desired</Label><Label x={330} y={18}>Reported</Label><Note x={176} y={35} weight={500} tone={c.muted}>version 18</Note><Note x={330} y={35} weight={500} tone={c.muted}>version 17</Note>
    {rows.map(([name, wanted, applied], index) => { const y = 46 + index * 42; const same = wanted === applied; return <g key={name}>
      <Note x={8} y={y + 21} anchor="start">{name}</Note><Bar x={130} y={y} w={92} h={32} color={same ? tone.idle : tone.wait} strong={!same} label={wanted} /><Bar x={284} y={y} w={92} h={32} color={same ? tone.idle : tone.wait} strong={!same} label={applied} />
      <Label x={253} y={y + 22} size={18} tone={same ? tone.decision : tone.wait}>{same ? '=' : '≠'}</Label>
    </g>; })}
    <Note x={8} y={192} anchor="start" tone={tone.wait}>delta: one field is still open. N07 really samples every 60 s.</Note>
  </>;
}

function FourTestNodes() {
  const nodes = [['18', tone.decision, 'confirmed'], ['18', tone.decision, 'confirmed'], ['17', tone.wait, 'not yet'], ['?', tone.fault, 'no contact']];
  return <>
    <Label x={8} y={20} anchor="start">Four test nodes report</Label>
    {nodes.map(([version, color, note], index) => { const x = 52 + index * 98; return <g key={index}><Device kind="sensor" x={x - 16} y={62} tone={tone.observation} /><Bar x={x + 6} y={46} w={34} h={30} color={color} strong label={version} /><Note x={x + 4} y={102} tone={color}>{note}</Note></g>; })}
    <path d="M8 118H392" stroke={tone.wait} strokeWidth="2.4" strokeDasharray="6 4" /><Note x={8} y={138} anchor="start">44 other nodes wait until all four are clear</Note>
    {Array.from({ length: 44 }, (_, index) => <circle key={index} cx={18 + (index % 22) * 17.2} cy={156 + Math.floor(index / 22) * 18} r="5.5" fill={tone.idle} fillOpacity=".3" stroke={tone.idle} />)}
  </>;
}

function OlderRequest() {
  return <>
    <Note x={8} y={20} anchor="start">Requests arrive at the node</Note>
    {[[150, 'version 18', tone.decision], [286, 'version 17, delayed', tone.fault]].map(([x, name, color]) => <g key={name}><Note x={x} y={46} tone={color}>{name}</Note><Arrow x1={x} y1={54} x2={x} y2={color === tone.fault ? 78 : 92} color={color} width={2.6} /></g>)}<Cross x={286} y={90} />
    <Note x={8} y={160} anchor="start">17</Note><Note x={8} y={112} anchor="start">18</Note><path d="M34 155H150V107H388" fill="none" stroke={tone.compute} strokeWidth="4" strokeLinejoin="round" />
    <Note x={286} y={132} tone={tone.fault}>older, so ignored</Note><Note x={90} y={176} tone={c.muted}>version in use</Note><Arrow x1={330} y1={176} x2={388} y2={176} color={c.muted} width={1.6} /><Note x={322} y={181} anchor="end" tone={c.muted}>time</Note>
  </>;
}

function EligibleNodes() {
  const nodes = [['N05', 0.82], ['N06', 0.64], ['N07', 0.71], ['N08', 0.18]];
  return <>
    <Note x={100} y={18}>battery</Note><Note x={226} y={18}>samples every</Note>
    {nodes.map(([name, level], index) => { const y = 28 + index * 34; const low = level < 0.3; return <g key={name}><Label x={8} y={y + 18} anchor="start">{name}</Label><Battery x={62} y={y} w={76} level={level} color={low ? tone.fault : tone.decision} /><Bar x={186} y={y - 1} w={80} h={26} color={low ? tone.idle : tone.decision} strong={!low} label={low ? '60 s' : '10 s'} /><Note x={280} y={y + 17} anchor="start" tone={low ? tone.fault : tone.decision}>{low ? 'battery is low' : 'version 18'}</Note></g>; })}
    <path d={`M${65 + 70 * 0.3} 24V158`} stroke={tone.wait} strokeWidth="2.2" strokeDasharray="5 4" /><Note x={88} y={174} tone={tone.wait}>at least 30 %</Note><Note x={280} y={174} anchor="start" weight={500} tone={c.muted}>N08 stays on 17</Note>
  </>;
}

function GreenButStale() {
  return <>
    <rect x="70" y="16" width="92" height="66" rx="8" fill={tone.fault} fillOpacity=".12" stroke={tone.fault} strokeDasharray="5 3" strokeWidth="1.6" /><Note x={116} y={34} tone={tone.fault} halo="none">look here</Note>
    <Device kind="sensor" x={44} y={58} tone={tone.observation} label="N12" size={13} /><path d="M66 58H164" stroke={tone.fault} strokeWidth="2.4" strokeDasharray="5 4" /><Label x={116} y={74} size={18} tone={tone.fault}>?</Label>
    <Device kind="gateway" x={190} y={58} tone={tone.compute} label="Gateway" size={13} /><Arrow x1={216} y1={58} x2={322} y2={58} color={tone.link} width={2.6} /><Device kind="cloud" x={350} y={58} tone={tone.compute} label="Region" size={13} />
    {[[56, 'last reading', 'a day ago', tone.fault], [196, 'last heartbeat', 'just now', tone.decision], [336, 'last upload', '2 min ago', tone.decision]].map(([x, name, age, color]) => <g key={name}><Note x={x} y={126} weight={500} tone={c.muted}>{name}</Note><Bar x={x - 48} y={134} w={96} h={30} color={color} strong label={age} /></g>)}
  </>;
}

function HealthBudget() {
  const rows = [['All readings', 1.66, tone.observation], ['Health reports', 1.66, tone.wait], ['Smoke results and images', 6.34, tone.compute]];
  return <>
    {rows.map(([name, megabytes, color], index) => <g key={name}><Note x={14} y={20 + index * 50} anchor="start">{name}</Note><Bar x={14} y={27 + index * 50} w={megabytes * 48} h={24} color={color} strong /><Note x={22 + megabytes * 48} y={44 + index * 50} anchor="start">{megabytes.toFixed(2) + ' MB'}</Note></g>)}
    <Axis x={value => 14 + value * 48} y={156} ticks={[0, 2, 4, 6]} to={7.6} unit="MB a day, whole basin" />
  </>;
}

function TraceId() {
  const row = (y, name, ids, hit) => <g><Note x={8} y={y + 20} anchor="start">{name}</Note><Fields x={130} y={y} w={256} h={30} mono items={ids.map(id => ({ size: 1, label: id, tone: id === '861' ? tone.link : tone.idle, strong: id === '861' }))} />{!hit && <Cross x={258} y={y + 15} />}</g>;
  return <>
    {row(18, 'Received', ['860', '861', '862'], true)}{row(74, 'Stored', ['860', '861', '862'], true)}{row(130, 'In the archive', ['860', '', '862'], false)}
    <path d="M258 50V72" stroke={tone.link} strokeWidth="2.6" /><path d="M258 106V128" stroke={tone.fault} strokeWidth="2.6" strokeDasharray="4 3" /><Note x={268} y={122} anchor="start" tone={tone.fault}>lost after the spool</Note>
  </>;
}

function SecurityEvents() {
  const x = hour => 40 + hour * 54;
  const events = [[0.2, 'key renewed', tone.decision, 58], [2, 'update blocked', tone.wait, 34], [3.2, 'recovery boot', tone.wait, 58]];
  return <>
    <path d={`M${x(0)} 90H${x(3.4)}`} stroke={c.ink} strokeWidth="2.4" /><path d={`M${x(3.4)} 90H${x(6.3)}`} stroke={tone.fault} strokeWidth="2.4" strokeDasharray="5 4" />
    {events.map(([hour, name, color, y]) => <g key={name}><path d={`M${x(hour)} ${y + 5}V82`} stroke={color} strokeWidth="1.6" /><circle cx={x(hour)} cy="90" r="7" fill={color} /><Note x={x(hour)} y={y} anchor={hour < 1 ? 'start' : 'middle'} tone={color}>{name}</Note></g>)}
    <Note x={x(4.8)} y={78} tone={tone.fault}>no reports</Note><Bar x={x(5.2) - 30} y={104} w={92} h={28} color={tone.fault} strong label="alert" />
    <Axis x={x} y={140} ticks={[0, 2, 4, 6]} unit="hours, security events of gateway G3" />
  </>;
}

function WatchdogRestart() {
  const x = second => 40 + second * 11;
  const y = value => 124 - value * 8;
  return <>
    <Note x={8} y={16} anchor="start">Watchdog timer counts down</Note><path d={`M40 26V124H384`} fill="none" stroke={c.axis} />
    <path d={plot([[x(0), y(10)], [x(4), y(6)], [x(4), y(10)], [x(8), y(6)], [x(8), y(10)], [x(12), y(6)], [x(12), y(10)], [x(22), y(0)]])} fill="none" stroke={tone.wait} strokeWidth="2.8" />
    <Note x={x(6)} y={y(2.4)} tone={tone.decision}>program resets it</Note><Note x={x(18) + 6} y={y(7.6)} anchor="start" tone={tone.fault}>program hangs</Note><circle cx={x(22)} cy={y(0)} r="7" fill={tone.fault} /><Note x={x(22) + 10} y={y(0) - 10} anchor="start" tone={tone.fault}>restart</Note>
    <path d="M8 142H392" stroke={c.line} /><Note x={8} y={164} anchor="start">After the restart, first read the record:</Note>
    <Bar x={14} y={174} w={148} h={30} color={tone.decision} strong label="S-118: sampler on" /><Arrow x1={168} y1={189} x2={194} y2={189} color={c.ink} /><Sampler x={214} y={190} /><Note x={236} y={185} anchor="start">It already runs,</Note><Note x={236} y={202} anchor="start">so do not start it twice.</Note>
  </>;
}

function SharedFate() {
  const sun = (x, down) => <g><rect x={x - 34} y="28" width="68" height="26" rx="3" fill={c.plot} stroke={down ? tone.fault : tone.decision} strokeWidth="2.2" /><Note x={x} y={46} tone={down ? tone.fault : tone.decision} halo="none">solar</Note>{down && <Cross x={x + 34} y={30} size={5} />}</g>;
  const gateway = (x, name, down) => <Device kind="gateway" x={x} y={114} tone={down ? tone.idle : tone.compute} label={name} size={13} />;
  return <>
    <Label x={98} y={18}>One supply</Label><rect x="8" y="24" width="180" height="140" rx="8" fill={tone.fault} fillOpacity=".08" stroke={tone.fault} strokeDasharray="5 3" />
    {sun(98, true)}<path d="M98 54V74H50V92M98 74H146V92" fill="none" stroke={tone.fault} strokeWidth="2.2" />{gateway(50, 'main', true)}{gateway(146, 'backup', true)}<Note x={98} y={184} tone={tone.fault}>both stop together</Note>
    <Label x={302} y={18}>Two supplies</Label><rect x="212" y="24" width="86" height="140" rx="8" fill={tone.fault} fillOpacity=".08" stroke={tone.fault} strokeDasharray="5 3" /><rect x="306" y="24" width="86" height="140" rx="8" fill={tone.decision} fillOpacity=".08" stroke={tone.decision} strokeDasharray="5 3" />
    {sun(252, true)}{sun(349, false)}<path d="M252 54V92" stroke={tone.fault} strokeWidth="2.2" /><path d="M349 54V92" stroke={tone.decision} strokeWidth="2.2" />{gateway(252, 'main', true)}{gateway(349, 'backup', false)}<Note x={302} y={184} tone={tone.decision}>the backup takes over</Note>
  </>;
}

function RecoveryEvidence() {
  const x = minute => 20 + minute * 6;
  const kind = minute => minute >= 24 && minute < 30 ? 'lost' : minute >= 15 && minute < 40 ? 'late' : 'live';
  return <>
    <Note x={8} y={18} anchor="start">Readings of N07 in the archive, by time measured</Note>
    <rect x={x(15) - 6} y="34" width={x(40) - x(15)} height="40" rx="5" fill={tone.wait} fillOpacity=".14" />
    {Array.from({ length: 21 }, (_, index) => index * 3).map(minute => { const what = kind(minute); return <circle key={minute} cx={x(minute)} cy="54" r="6" fill={what === 'lost' ? c.plot : what === 'late' ? tone.wait : tone.observation} stroke={what === 'lost' ? tone.fault : what === 'late' ? tone.wait : tone.observation} strokeWidth="2" strokeDasharray={what === 'lost' ? '3 2' : undefined} />; })}
    <Axis x={x} y={86} ticks={[0, 15, 40, 60]} format={minute => ({ 0: '', 15: 'power drops', 40: 'gateway is back', 60: 'now' })[minute]} />
    {[[tone.observation, 'fresh readings arrive again', 132], [tone.wait, 'stored readings were sent later', 154], [tone.fault, 'two are lost, and a marker says so', 176]].map(([color, text, y], index) => <g key={text}><circle cx="22" cy={y - 5} r="6" fill={index === 2 ? c.plot : color} stroke={color} strokeWidth="2" strokeDasharray={index === 2 ? '3 2' : undefined} /><Note x={38} y={y} anchor="start">{text}</Note><Tick x={300} y={y - 5} /></g>)}
  </>;
}

export default {
  'fleet-orientation': [206, CheckIns],
  'request-pending': [176, RequestPending],
  'four-signals': [232, FourSignals],
  'fleet-management': [202, DesiredReported],
  'four-test-nodes': [186, FourTestNodes],
  'older-request': [190, OlderRequest],
  'eligible-nodes': [184, EligibleNodes],
  'edge-observability': [174, GreenButStale],
  'health-budget': [200, HealthBudget],
  'trace-id': [172, TraceId],
  'security-events': [184, SecurityEvents],
  'watchdog-restart': [214, WatchdogRestart],
  'fault-tolerance-and-recovery': [194, SharedFate],
  'recovery-evidence': [186, RecoveryEvidence],
};
