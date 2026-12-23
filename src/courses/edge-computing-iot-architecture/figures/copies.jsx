import React from 'react';
import { Arrow, c, Cross, Device, exchangeTone, Fields, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Axis, Bar, Kind, Note, plot, tone } from './parts.jsx';

const mono = { mono: true, weight: 500, tone: c.muted };

function TwoCopies() {
  const x = minute => 92 + minute * 2;
  return <>
    <Note x={8} y={56} anchor="start">Gateway</Note><Note x={8} y={73} anchor="start">copy</Note><Note x={8} y={146} anchor="start">Cloud</Note><Note x={8} y={163} anchor="start">copy</Note>
    <rect x={x(0)} y="88" width={x(120) - x(0)} height="34" fill={tone.fault} fillOpacity=".12" stroke={tone.fault} strokeWidth="1.5" strokeDasharray="5 3" /><Note x={x(60)} y={110} tone={tone.fault} halo="none">partition: neither sees the other</Note>
    <path d={`M${x(-12)} 60H${x(120)}M${x(-12)} 150H${x(120)}`} stroke={c.axis} strokeWidth="2" />
    <Kind kind="observation" x={x(10)} y={44} w={96} lines={['+12 mm']} /><Note x={x(10) + 48} y={36}>technician, 08:10</Note>
    <Kind kind="estimate" x={x(65)} y={134} w={96} lines={['+9 mm']} /><Note x={x(65) + 48} y={184}>analyst, 09:05</Note>
    <path d={`M${x(120)} 60L352 100M${x(120)} 150L352 110`} stroke={c.ink} strokeWidth="2" /><circle cx="366" cy="105" r="17" fill={c.plot} stroke={c.ink} strokeWidth="2.2" /><Label x={366} y={112} size={18} halo="none">?</Label>
    <Note x={366} y={144}>10:00</Note><Note x={8} y={206} anchor="start">Offset of N07: both people started from 0 mm.</Note>
  </>;
}

function ArrivalOrder() {
  const panel = (y, rule, left, right, same) => <g>
    <Label x={8} y={y} anchor="start">{rule}</Label>
    {[['Copy 1', ['+12', '+9'], left, 14], ['Copy 2', ['+9', '+12'], right, 210]].map(([name, order, result, x]) => <g key={name}>
      <Note x={x} y={y + 26} anchor="start" weight={500} tone={c.muted}>{name}</Note>
      {order.map((value, index) => <Bar key={value} x={x + index * 40} y={y + 34} w={36} h={28} color={value === '+12' ? tone.observation : tone.compute} label={value} />)}
      <Arrow x1={x + 82} y1={y + 48} x2={x + 100} y2={y + 48} color={c.ink} /><Bar x={x + 104} y={y + 34} w={64} h={28} color={same ? tone.decision : tone.fault} strong label={result} />
    </g>)}
    {same ? <Tick x={194} y={y + 48} size={6} /> : <Cross x={194} y={y + 48} size={5} />}
  </g>;
  return <>{panel(20, 'Rule: keep what arrives last', '+9', '+12', false)}<path d="M8 98H392" stroke={c.line} />{panel(120, 'Rule: keep both values', '+9, +12', '+9, +12', true)}<Note x={200} y={204}>The updates are the same, but they arrive in a different order.</Note></>;
}

function OffsetEvidence() {
  return <>
    <Note x={82} y={18}>staff gauge at N07</Note><Kind kind="observation" x={14} y={28} w={136} h={40} lines={['measured +12 mm']} />
    <Note x={82} y={106}>nearby sensor</Note><Kind kind="estimate" x={14} y={116} w={136} h={40} lines={['estimated +9 mm']} />
    <Arrow x1={154} y1={48} x2={244} y2={82} color={tone.decision} width={2.6} /><Note x={206} y={48} tone={tone.decision}>chosen</Note>
    <path d="M154 136L246 104" stroke={c.muted} strokeWidth="2" strokeDasharray="5 4" /><Note x={232} y={146} tone={c.muted}>kept as evidence</Note>
    <Kind kind="decision" x={250} y={68} w={142} h={48} lines={['use +12 mm', 'measured on site']} />
  </>;
}

function OffsetDrift() {
  const x = day => 44 + day * 34;
  const y = second => 164 - second * 5.6;
  return <>
    <Note x={8} y={16} anchor="start">Device clock minus true time (s)</Note>
    {[0, 10, 20].map(value => <g key={value}><path d={`M44 ${y(value)}H388`} stroke={value ? c.grid : c.axis} /><Note x={36} y={y(value) + 5} anchor="end" {...mono}>{value}</Note></g>)}
    <path d={`M${x(0)} ${y(15)}H${x(10)}`} stroke={tone.compute} strokeWidth="3" /><Note x={x(0.2)} y={y(15) - 8} anchor="start" tone={tone.compute}>clock A: steady offset of 15 s</Note>
    <path d={plot([[x(0), y(0)], [x(7), y(21)], [x(7), y(0)], [x(10), y(9)]])} fill="none" stroke={tone.wait} strokeWidth="3" /><Note x={x(2.6)} y={y(3.4)} anchor="start" tone={tone.wait}>clock B: drifts 3 s a day</Note>
    <Note x={x(7) + 6} y={y(21) + 5} anchor="start" tone={tone.decision}>set right</Note><circle cx={x(7)} cy={y(0)} r="5" fill={tone.decision} />
    <Axis x={x} y={164} ticks={[0, 2, 4, 6, 8, 10]} unit="days" />
  </>;
}

function FourTimestamps() {
  const mark = (x, y, name, value, anchor) => <g><circle cx={x} cy={y} r="4" fill={c.ink} /><Note x={x + (anchor === 'end' ? -10 : 10)} y={y + 5} anchor={anchor} weight={700}>{name + ' = ' + value}</Note></g>;
  return <>
    <Label x={136} y={18}>Gateway</Label><Label x={264} y={18}>Time server</Label><path d="M136 28V158M264 28V158" stroke={c.axis} strokeWidth="2" />
    <Arrow x1={138} y1={44} x2={262} y2={74} color={exchangeTone.request} width={2.4} /><Arrow x1={262} y1={100} x2={138} y2={130} color={exchangeTone.reply} width={2.4} />
    {mark(136, 44, 'T1', '0.000', 'end')}{mark(264, 74, 'T2', '2400.060', 'start')}{mark(264, 100, 'T3', '2400.070', 'start')}{mark(136, 130, 'T4', '0.130', 'end')}
    <Note x={200} y={40}>what time is it?</Note><Note x={200} y={142}>answer</Note>
    <path d="M8 170H392" stroke={c.line} />
    <Note x={14} y={192} anchor="start" tone={exchangeTone.request}>there: T2 − T1 = 2400.060</Note><Note x={14} y={211} anchor="start" tone={exchangeTone.reply}>back: T3 − T4 = 2399.940</Note>
    <path d="M206 182q8 0 8 11q0 6 6 6q-6 0 -6 6q0 11 -8 11" fill="none" stroke={c.ink} strokeWidth="1.8" /><Note x={230} y={204} anchor="start">middle: +2,400 s</Note>
  </>;
}

function ClockStep() {
  const x = second => 40 + second * 5.6;
  const y = value => 164 - value * 1.55;
  return <>
    <Note x={8} y={16} anchor="start">What each clock shows</Note><path d={`M40 26V164H384`} fill="none" stroke={c.axis} />
    <path d={plot([[x(0), y(40)], [x(30), y(70)], [x(30), y(50)], [x(60), y(80)]])} fill="none" stroke={tone.wait} strokeWidth="3" /><Note x={x(29)} y={y(75)} anchor="end" tone={tone.wait}>wall clock is set back</Note>
    <path d={plot([[x(0), y(0)], [x(60), y(60)]])} fill="none" stroke={tone.decision} strokeWidth="3" /><Note x={384} y={y(14)} anchor="end" tone={tone.decision}>monotonic clock keeps counting</Note>
    <Axis x={x} y={164} ticks={[0, 20, 40, 60]} unit="real time (s)" />
  </>;
}

function HybridClock() {
  const stamp = (x, y, text, color) => <Bar x={x} y={y} w={96} h={30} color={color} strong label={text} />;
  return <>
    <Note x={8} y={42} anchor="start">Cloud</Note><Note x={8} y={136} anchor="start">Gateway</Note><path d="M70 38H392M70 132H392" stroke={c.axis} strokeWidth="2" />
    {stamp(82, 23, '12:05 + 0', tone.compute)}<Arrow x1={140} y1={57} x2={196} y2={114} color={tone.link} width={2.4} /><Note x={178} y={80} anchor="start" tone={tone.link}>message</Note>
    {stamp(170, 117, '12:05 + 1', tone.compute)}{stamp(286, 117, '12:05 + 2', tone.compute)}
    <Note x={218} y={168} tone={tone.fault}>its own clock says 12:01</Note><Note x={334} y={105}>next edit</Note>
    <Note x={200} y={192}>Each later stamp is larger, although one clock is slow.</Note>
  </>;
}

function BothSides() {
  const flags = (x, y, w, names, color) => names.map((name, index) => <Bar key={name} x={x} y={y + index * 26} w={w} h={24} color={color ?? tone.observation} label={name} />);
  return <>
    <Note x={8} y={52} anchor="start">Ridge</Note><Note x={8} y={146} anchor="start">Cloud</Note>
    <rect x="148" y="24" width="122" height="158" fill={tone.fault} fillOpacity=".08" stroke={tone.fault} strokeDasharray="5 3" strokeWidth="1.5" /><Note x={209} y={106} tone={tone.fault} halo="none">link down</Note>
    {flags(60, 36, 78, ['none'], tone.idle)}{flags(60, 130, 78, ['none'], tone.idle)}
    {flags(162, 36, 94, ['cleaned'])}{flags(162, 130, 94, ['spike'])}
    {flags(284, 36, 94, ['cleaned', 'spike'], tone.decision)}{flags(284, 130, 94, ['cleaned', 'spike'], tone.decision)}
    <path d="M331 90V126" stroke={tone.decision} strokeWidth="2" /><Note x={340} y={112} anchor="start" tone={tone.decision}>the same</Note>
    <Note x={99} y={202} {...mono}>09:00</Note><Note x={209} y={202}>they disagree</Note><Note x={331} y={202} {...mono}>12:02</Note><Note x={209} y={16} tone={c.muted}>Flags on the record of N07</Note>
  </>;
}

function ReadYourWrites() {
  return <>
    <Device kind="laptop" x={44} y={98} tone={c.ink} label="Tablet" size={13} /><Note x={44} y={152} weight={500} tone={c.muted}>saved v8</Note>
    <Arrow x1={72} y1={84} x2={222} y2={42} color={tone.decision} width={2.6} /><Arrow x1={72} y1={112} x2={222} y2={150} color={tone.fault} width={2} dashed="5 4" />
    <Note x={132} y={48} tone={tone.decision}>sees the note</Note><Note x={132} y={152} tone={tone.fault}>note is gone?</Note>
    <Device kind="database" x={246} y={36} tone={tone.compute} label="Gateway" size={13} /><Device kind="database" x={246} y={138} tone={tone.compute} label="Cloud" size={13} />
    <Bar x={276} y={22} w={60} color={tone.decision} strong label="v8" /><Bar x={276} y={124} w={60} color={tone.idle} label="v7" /><Note x={344} y={41} anchor="start" weight={500}>new</Note><Note x={344} y={143} anchor="start" weight={500}>older</Note>
    <Note x={200} y={200}>Ask for “v8 or newer”. If the cloud cannot answer, stay local.</Note>
  </>;
}

function AgeOfView() {
  const x = hour => 44 + (hour - 8) * 64;
  const y = age => 158 - age * 38;
  return <>
    <Note x={8} y={16} anchor="start">Age of what you see (h)</Note>
    {[0, 1, 2, 3].map(age => <g key={age}><path d={`M44 ${y(age)}H386`} stroke={age ? c.grid : c.axis} /><Note x={36} y={y(age) + 5} anchor="end" {...mono}>{age}</Note></g>)}
    <rect x={x(9)} y="30" width={x(12.03) - x(9)} height={y(0) - 30} fill={tone.fault} fillOpacity=".08" /><Note x={x(9) + 6} y={44} anchor="start" tone={tone.fault}>link down</Note>
    <path d={plot([[x(8), y(0.06)], [x(9), y(0.06)], [x(12.03), y(3.03)], [x(12.03), y(0.06)], [x(13.2), y(0.06)]])} fill="none" stroke={tone.wait} strokeWidth="3" /><Note x={x(10.3)} y={y(2.2)} tone={tone.wait}>cloud view</Note>
    <path d={`M${x(8)} ${y(0.06) - 5}H${x(13.2)}`} stroke={tone.decision} strokeWidth="3" /><Note x={x(11.1)} y={y(0.3)} tone={tone.decision}>local view</Note>
    <Axis x={x} y={158} ticks={[8, 9, 10, 11, 12, 13]} format={hour => String(hour).padStart(2, '0') + ':00'} />
  </>;
}

function FastClockWins() {
  const x = minute => 64 + minute * 3;
  const dot = (minute, y, color) => <circle cx={x(minute)} cy={y} r="8" fill={color} />;
  return <>
    <Label x={8} y={20} anchor="start">What happened</Label><path d={`M${x(0)} 62H${x(100)}`} stroke={c.axis} strokeWidth="2" />
    {dot(30, 62, tone.observation)}{dot(60, 62, tone.compute)}<Note x={x(30)} y={46}>gateway edit</Note><Note x={x(60) + 6} y={46} anchor="start">cloud edit, newer</Note>
    <Label x={8} y={104} anchor="start">What the stamps say</Label><path d={`M${x(0)} 146H${x(100)}`} stroke={c.axis} strokeWidth="2" />
    <path d={`M${x(30)} 74L${x(90)} 134`} stroke={tone.fault} strokeWidth="2" strokeDasharray="5 4" /><Note x={x(66)} y={104} anchor="start" tone={tone.fault}>clock is 60 min fast</Note>
    {dot(60, 146, tone.compute)}{dot(90, 146, tone.observation)}<Note x={x(60)} y={130}>cloud</Note><circle cx={x(90)} cy="146" r="13" fill="none" stroke={tone.fault} strokeWidth="2.4" />
    <Axis x={x} y={164} ticks={[0, 30, 60, 90]} format={minute => ['09:00', '09:30', '10:00', '10:30'][minute / 30]} /><Note x={x(90)} y={204} tone={tone.fault}>the older edit wins</Note>
  </>;
}

function VectorPlane() {
  const x = value => 60 + (value - 3) * 48;
  const y = value => 178 - (value - 1) * 26;
  const point = (a, b, name, color, anchor, dy = 5) => <g><circle cx={x(a)} cy={y(b)} r="7" fill={color} /><Note x={x(a) + (anchor === 'start' ? 12 : 0)} y={y(b) + dy} anchor={anchor}>{name}</Note></g>;
  return <>
    <Note x={8} y={16} anchor="start">Cloud edits seen</Note>
    {[2, 4, 6].map(value => <g key={value}><path d={`M60 ${y(value)}H384`} stroke={c.grid} /><Note x={50} y={y(value) + 5} anchor="end" {...mono}>{value}</Note></g>)}{[4, 7].map(value => <path key={value} d={`M${x(value)} 26V178`} stroke={c.grid} />)}
    <path d="M60 26V178" stroke={c.axis} />
    <Arrow x1={x(4) + 10} y1={y(2)} x2={x(7) - 11} y2={y(2)} color={tone.observation} width={2.6} /><Arrow x1={x(4)} y1={y(2) - 10} x2={x(4)} y2={y(6) + 11} color={tone.compute} width={2.6} />
    <path d={`M${x(4) + 10} ${y(6)}H${x(7) - 12}M${x(7)} ${y(2) - 10}V${y(6) + 12}`} stroke={tone.decision} strokeWidth="2" strokeDasharray="5 4" />
    {point(4, 2, 'last common copy (4, 2)', c.ink, 'start', 21)}{point(7, 2, '(7, 2)', tone.observation, 'start')}{point(4, 6, 'cloud (4, 6)', tone.compute, 'start', -9)}
    <circle cx={x(7)} cy={y(6)} r="8" fill={c.plot} stroke={tone.decision} strokeWidth="2.6" /><Note x={x(7) + 12} y={y(6) - 8} anchor="start" tone={tone.decision}>merged (7, 6)</Note>
    <Note x={x(5.5)} y={y(2) - 9} tone={tone.observation}>3 gateway edits</Note><Note x={x(4) + 10} y={y(4) + 5} anchor="start" tone={tone.compute}>4 cloud edits</Note>
    <Axis x={x} y={178} ticks={[4, 5, 6, 7]} from={3} to={9.7} unit="Gateway edits seen" />
  </>;
}

function CounterMerge() {
  const row = (y, name, gateway, cloud, color) => <g><Note x={8} y={y + 22} anchor="start">{name}</Note><Fields x={126} y={y} w={176} items={[{ size: 1, label: gateway, tone: gateway ? color ?? tone.observation : tone.idle, strong: gateway > 0 }, { size: 1, label: cloud, tone: cloud ? color ?? tone.compute : tone.idle, strong: cloud > 0 }]} /></g>;
  return <>
    <Note x={170} y={18}>by gateway</Note><Note x={258} y={18}>by cloud</Note>{row(28, 'Gateway copy', 360, 0)}{row(76, 'Cloud copy', 0, 40)}
    <Arrow x1={170} y1={114} x2={170} y2={138} color={tone.decision} /><Arrow x1={258} y1={114} x2={258} y2={138} color={tone.decision} /><Note x={312} y={132} anchor="start" tone={tone.decision}>larger of</Note><Note x={312} y={149} anchor="start" tone={tone.decision}>each part</Note>
    {row(144, 'Merged', 360, 40, tone.decision)}<Note x={200} y={202}>10,000 + 360 + 40 = 10,400 readings</Note>
  </>;
}

function AddWins() {
  const flag = (x, y, text, gone, w = 88) => <g><Bar x={x} y={y} w={w} h={28} color={gone ? tone.idle : tone.observation} dash={gone ? '4 3' : undefined} strong={!gone} label={text} />{gone && <path d={`M${x + 6} ${y + 14}H${x + w - 6}`} stroke={tone.fault} strokeWidth="2.4" />}</g>;
  return <>
    <Note x={52} y={76}>Before</Note>{flag(8, 86, 'icing #1')}
    <Arrow x1={100} y1={94} x2={136} y2={56} color={c.axis} /><Arrow x1={100} y1={106} x2={136} y2={144} color={c.axis} />
    <Note x={186} y={26}>Technician removes #1</Note>{flag(142, 38, 'icing #1', true)}
    <Note x={186} y={128}>Cloud adds #2</Note>{flag(142, 138, 'icing #1')}{flag(142, 170, 'icing #2')}
    <Arrow x1={236} y1={56} x2={288} y2={88} color={tone.decision} /><Arrow x1={236} y1={168} x2={288} y2={124} color={tone.decision} />
    <Note x={340} y={70}>Merged</Note>{flag(296, 80, 'icing #1', true)}{flag(296, 112, 'icing #2')}<Note x={340} y={160} tone={tone.decision}>flag stays on</Note>
  </>;
}

function RecordIdentity() {
  const id = (x, y, parts, value, color, w = 176) => <Fields x={x} y={y} w={w} h={30} mono items={[...parts.map(label => ({ size: 1, label, tone: c.ink })), { size: 1.6, label: value, tone: color, strong: true }]} />;
  return <>
    <Fields x={14} y={36} w={210} items={[{ size: 1, label: 'N07', tone: c.ink, above: 'origin' }, { size: 1, label: '4', tone: c.ink, above: 'epoch' }, { size: 1, label: '861', tone: c.ink, above: 'number' }]} /><Note x={240} y={58} anchor="start">one identity, for ever</Note>
    <path d="M8 86H392" stroke={c.line} /><Note x={8} y={106} anchor="start">In the archive</Note>{id(14, 114, ['N07', '4', '861'], '612 mm', tone.observation)}
    <Note x={8} y={170} anchor="start">Then arrives</Note>
    {[[['N07', '4', '861'], '612 mm', tone.observation, 'a repeat: keep one', tone.decision], [['N07', '4', '861'], '640 mm', tone.fault, 'does not match: quarantine', tone.fault], [['N07', '5', '1'], '615 mm', tone.observation, 'after a restart: new', tone.decision]].map(([parts, value, color, note, noteTone], index) => <g key={note}>{id(14, 178 + index * 38, parts, value, color)}<Note x={200} y={198 + index * 38} anchor="start" tone={noteTone}>{note}</Note></g>)}
  </>;
}

function CursorAtGap() {
  const x = record => 14 + (record - 800) * 3.7;
  return <>
    <Note x={8} y={18} anchor="start">Records of N07 in the archive</Note>
    <Bar x={x(800)} y={58} w={x(850) - x(800)} h={36} color={tone.observation} strong label="801–850" /><rect x={x(850)} y="58" width={x(860) - x(850)} height="36" fill={c.plot} stroke={tone.fault} strokeWidth="2.2" strokeDasharray="4 3" /><Bar x={x(860)} y={58} w={x(900) - x(860)} h={36} color={tone.observation} strong label="861–900" />
    <path d={`M${x(850)} 50V102`} stroke={c.ink} strokeWidth="3" /><path d={`M${x(850) - 7} 42h14l-7 10Z`} fill={c.ink} /><Note x={x(850) - 12} y={48} anchor="end">cursor: 850</Note>
    <Arrow x1={x(855)} y1={136} x2={x(855)} y2={100} color={tone.link} width={2.6} /><Note x={x(855)} y={152} tone={tone.link}>ask only for 851–860</Note>
    <Note x={x(880)} y={48}>kept, but not counted</Note><Note x={x(825)} y={118} tone={tone.decision}>complete</Note>
  </>;
}

function TwoDirections() {
  return <>
    <Device kind="gateway" x={40} y={76} tone={tone.compute} label="Site" size={13} /><Device kind="cloud" x={360} y={76} tone={tone.compute} label="Region" size={13} />
    <Arrow x1={70} y1={36} x2={330} y2={36} color={tone.observation} width={3} /><Note x={200} y={26} tone={tone.observation}>history: old readings fill the gaps</Note>
    <Arrow x1={330} y1={82} x2={70} y2={82} color={tone.decision} width={3} /><Note x={200} y={72} tone={tone.decision}>instruction: version 18</Note>
    <Arrow x1={70} y1={122} x2={330} y2={122} color={tone.decision} width={2} dashed="6 4" /><Note x={200} y={112}>report: version 18 is applied</Note>
    <path d="M8 146H392" stroke={c.line} /><Bar x={14} y={158} w={116} h={30} color={tone.observation} label="old readings" /><Arrow x1={136} y1={173} x2={236} y2={173} color={tone.fault} dashed="5 4" /><Cross x={186} y={173} /><Bar x={242} y={158} w={144} h={30} color={tone.idle} dash="5 3" label="a guessed instruction" />
  </>;
}

export default {
  'sync-orientation': [216, TwoCopies],
  'arrival-order': [214, ArrivalOrder],
  'offset-evidence': [168, OffsetEvidence],
  'offset-drift': [206, OffsetDrift],
  'edge-time': [222, FourTimestamps],
  'clock-step': [206, ClockStep],
  'hybrid-clock': [202, HybridClock],
  'eventual-consistency': [212, BothSides],
  'read-your-writes': [210, ReadYourWrites],
  'age-of-view': [184, AgeOfView],
  'fast-clock-wins': [214, FastClockWins],
  'conflict-resolution': [222, VectorPlane],
  'counter-merge': [212, CounterMerge],
  'add-wins': [206, AddWins],
  'record-identity': [294, RecordIdentity],
  'reconciliation-protocols': [164, CursorAtGap],
  'two-directions': [198, TwoDirections],
};
