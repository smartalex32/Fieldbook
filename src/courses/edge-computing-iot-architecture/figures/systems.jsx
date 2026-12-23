import React from 'react';
import { Arrow, c, Cross, Device, Fields, Label, Region, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Axis, Bar, Camera, Kind, Limit, Note, tone } from './parts.jsx';

function SameRequirement() {
  const x = cost => 50 + cost * 3.3;
  const y = seconds => 164 - seconds * 17;
  const designs = [['all in the cloud', 40, 6.1, false], ['rules at the gateway', 58, 6, false], ['rule on the node', 72, 0.1, true]];
  return <>
    <Note x={8} y={16} anchor="start">Time until the sampler starts (s)</Note>
    {[0, 5].map(value => <Note key={value} x={42} y={y(value) + 5} anchor="end" mono weight={500} tone={c.muted}>{value}</Note>)}
    <rect x="50" y="26" width="336" height={y(5) - 26} fill={tone.fault} fillOpacity=".1" /><path d={`M50 ${y(5)}H386`} stroke={tone.wait} strokeWidth="2.4" strokeDasharray="6 4" /><Note x={384} y={y(5) + 18} anchor="end" tone={tone.wait}>limit: 5 s</Note><path d="M50 26V164" stroke={c.axis} />
    {designs.map(([name, cost, seconds, fits], index) => <g key={name}><circle cx={x(cost)} cy={y(seconds)} r="8" fill={fits ? tone.decision : c.plot} stroke={fits ? tone.decision : tone.fault} strokeWidth="2.4" />{!fits && <Cross x={x(cost)} y={y(seconds)} size={3.5} />}
      <Note x={x(cost) + (index === 0 ? -14 : index === 1 ? 14 : 0)} y={y(seconds) + (fits ? -16 : 5)} anchor={index === 0 ? 'end' : index === 1 ? 'start' : 'middle'} tone={fits ? tone.decision : tone.fault}>{name}</Note></g>)}
    <Axis x={x} y={164} ticks={[0, 25, 50, 75, 100]} unit="invented cost a month (units)" />
  </>;
}

function TwoPlanes() {
  return <>
    <Device kind="gateway" x={44} y={74} tone={tone.compute} label="Gateway" size={13} /><Device kind="cloud" x={356} y={74} tone={tone.compute} label="Region" size={13} />
    <Arrow x1={76} y1={56} x2={324} y2={56} color={tone.observation} width={4} head={11} /><Note x={200} y={42} tone={tone.observation}>data plane: readings, estimates</Note>
    <Arrow x1={324} y1={92} x2={76} y2={92} color={tone.decision} width={4} head={11} /><Note x={200} y={114} tone={tone.decision}>control plane: rules, versions</Note>
    <path d="M8 134H392" stroke={c.line} /><Note x={8} y={156} anchor="start">When the link fails</Note><Device kind="gateway" x={44} y={186} tone={tone.compute} /><Bar x={76} y={172} w={112} h={30} color={tone.decision} strong label="copy of rule R3" />
    <path d="M200 187H320" stroke={tone.fault} strokeWidth="2.2" strokeDasharray="5 4" /><Cross x={260} y={187} /><Device kind="cloud" x={356} y={186} tone={tone.compute} muted />
    <Note x={200} y={228}>The gateway goes on with the last approved rule.</Note>
  </>;
}

function ReopenDecision() {
  const outages = [4, 7, 3, 11, 9, 14, 6, 26];
  const x = index => 66 + index * 42;
  const y = hours => 158 - hours * 4.4;
  return <>
    <Note x={8} y={16} anchor="start">Longest outage of each month (h)</Note>{[0, 10, 20].map(value => <g key={value}><path d={`M44 ${y(value)}H388`} stroke={value ? c.grid : c.axis} /><Note x={36} y={y(value) + 5} anchor="end" mono weight={500} tone={c.muted}>{value}</Note></g>)}
    <path d={`M44 ${y(18)}H388`} stroke={tone.wait} strokeWidth="2.4" strokeDasharray="6 4" /><Note x={48} y={y(18) + 18} anchor="start" tone={tone.wait}>the design assumes at most 18 h</Note>
    {outages.map((hours, index) => <circle key={index} cx={x(index)} cy={y(hours)} r="6" fill={hours > 18 ? tone.fault : tone.observation} />)}<circle cx={x(7)} cy={y(26)} r="12" fill="none" stroke={tone.fault} strokeWidth="2.2" /><Note x={x(7) - 18} y={y(26) + 5} anchor="end" tone={tone.fault}>look at the decision again</Note>
    {outages.map((_, index) => <Note key={index} x={x(index)} y={176} mono weight={500} tone={c.muted}>{index + 1}</Note>)}<Note x={216} y={194} tone={c.muted}>month after the decision</Note>
  </>;
}

function HybridSplit() {
  return <>
    <Region x={8} y={16} w={164} h={142} label="Ridge" tone={tone.decision} /><Camera x={36} y={62} /><Arrow x1={56} y1={62} x2={74} y2={62} color={tone.observation} /><Bar x={78} y={46} w={56} h={32} color={tone.compute} label="model" /><Arrow x1={106} y1={82} x2={106} y2={102} color={tone.compute} />
    <Kind kind="decision" x={52} y={106} w={108} lines={['smoke advisory']} /><Note x={90} y={178} tone={tone.decision}>goes on as before</Note>
    <path d="M200 20V160" stroke={tone.fault} strokeWidth="2.4" strokeDasharray="6 5" /><Note x={200} y={178} tone={tone.fault}>link down</Note>
    <Region x={228} y={16} w={164} h={142} label="Region" tone={tone.wait} /><Device kind="database" x={260} y={58} tone={tone.compute} /><Note x={286} y={56} anchor="start">basin map</Note><Note x={286} y={73} anchor="start" tone={tone.wait}>getting old</Note>
    <Device kind="server" x={260} y={118} tone={tone.compute} /><Note x={286} y={116} anchor="start">training</Note><Note x={286} y={133} anchor="start" tone={tone.wait}>no new images</Note><Note x={310} y={178} tone={tone.wait}>works with old data</Note>
  </>;
}

function InferencePackage() {
  return <>
    <Note x={8} y={18} anchor="start">Approved together, as one package</Note><rect x="8" y="26" width="384" height="46" rx="6" fill={tone.decision} fillOpacity=".08" stroke={tone.decision} strokeWidth="2.4" />
    <Fields x={14} y={32} w={372} items={[{ size: 1.1, label: 'image size', tone: tone.idle }, { size: 1.15, label: 'model v1.3', tone: tone.compute, strong: true }, { size: 0.9, label: 'runtime', tone: tone.idle }, { size: 0.9, label: 'rule R3', tone: tone.decision, strong: true }, { size: 0.9, label: 'fallback', tone: tone.idle }]} />
    <Camera x={30} y={140} /><Note x={34} y={172}>G3-42</Note><Arrow x1={52} y1={140} x2={102} y2={140} color={tone.observation} /><Kind kind="estimate" x={106} y={122} w={104} h={36} lines={['smoke 0.87']} /><Arrow x1={214} y1={140} x2={256} y2={140} color={tone.compute} /><Kind kind="decision" x={260} y={122} w={104} h={36} lines={['advisory']} />
    <path d="M158 74V118" stroke={tone.compute} strokeWidth="2" strokeDasharray="4 3" /><path d="M289 74V118" stroke={tone.decision} strokeWidth="2" strokeDasharray="4 3" /><Note x={150} y={102} anchor="end" tone={tone.compute}>computed by</Note><Note x={297} y={102} anchor="start" tone={tone.decision}>decided by</Note>
    <Note x={200} y={196}>Months later, both links still tell why the warning came.</Note>
  </>;
}

function FeedbackLoop() {
  return <>
    <Device kind="gateway" x={60} y={50} tone={tone.compute} label="Gateway" size={13} /><Arrow x1={92} y1={50} x2={168} y2={50} color={tone.observation} width={2.6} /><Note x={130} y={40}>images</Note>
    <Device kind="laptop" x={200} y={50} tone={c.ink} label="Reviewer" size={13} /><Arrow x1={232} y1={50} x2={308} y2={50} color={tone.observation} width={2.6} /><Note x={270} y={40}>labels</Note><Device kind="server" x={340} y={50} tone={tone.compute} label="Training" size={13} />
    <Arrow x1={340} y1={94} x2={340} y2={132} color={tone.compute} width={2.6} /><Note x={332} y={118} anchor="end">model v1.4</Note>
    <Bar x={266} y={136} w={126} h={44} color={tone.wait} /><Note x={329} y={155} halo="none">test on images</Note><Note x={329} y={171} halo="none">it has never seen</Note>
    <Arrow x1={262} y1={158} x2={192} y2={158} color={tone.compute} width={2.6} /><Bar x={66} y={140} w={122} h={36} color={tone.wait} label="run in shadow" />
    <path d="M62 158H18V50" fill="none" stroke={tone.decision} strokeWidth="2.6" /><Arrow x1={18} y1={50} x2={36} y2={50} color={tone.decision} width={2.6} /><Note x={28} y={122} anchor="start" tone={tone.decision}>approved</Note>
  </>;
}

function ReviewSample() {
  const x = score => 24 + score * 352;
  const smoke = [0.12, 0.31, 0.44, 0.58, 0.72, 0.83, 0.94];
  const clear = [0.05, 0.09, 0.17, 0.22, 0.27, 0.36, 0.55, 0.66];
  return <>
    <rect x={x(0.5)} y="34" width={x(1) - x(0.5)} height="64" fill={tone.decision} fillOpacity=".12" /><rect x={x(0)} y="34" width={x(0.5) - x(0)} height="64" fill={tone.fault} fillOpacity=".08" />
    <Note x={x(0.75)} y={24} tone={tone.decision}>flagged</Note><Note x={x(0.25)} y={24} tone={tone.fault}>never shown to anyone?</Note>
    {smoke.map(score => <circle key={score} cx={x(score)} cy="52" r="7" fill={tone.observation} />)}{clear.map(score => <circle key={score} cx={x(score)} cy="80" r="7" fill={c.plot} stroke={tone.idle} strokeWidth="2.2" />)}
    {[0.12, 0.31, 0.44].map(score => <circle key={score} cx={x(score)} cy="52" r="12" fill="none" stroke={tone.fault} strokeWidth="2" />)}
    <Axis x={x} y={100} ticks={[0, 0.5, 1]} unit="score of the model" />
    <circle cx="22" cy="158" r="6" fill={tone.observation} /><Note x={36} y={163} anchor="start">real smoke</Note><circle cx="142" cy="158" r="6" fill={c.plot} stroke={tone.idle} strokeWidth="2.2" /><Note x={156} y={163} anchor="start">no smoke</Note><circle cx="256" cy="158" r="8" fill="none" stroke={tone.fault} strokeWidth="2" /><Note x={272} y={163} anchor="start">smoke it missed</Note>
  </>;
}

function OutboundOnly() {
  return <>
    <Region x={8} y={16} w={150} h={170} label="Partner station" tone={tone.decision} /><Device kind="gateway" x={60} y={70} tone={tone.compute} label="Gateway" size={13} /><Device kind="server" x={352} y={70} tone={tone.compute} label="Relay" size={13} />
    <rect x="154" y="44" width="8" height="52" fill={c.plot} /><Arrow x1={92} y1={60} x2={322} y2={60} color={tone.link} width={2.6} /><Note x={240} y={48}>1. opens the connection</Note>
    <Arrow x1={322} y1={82} x2={92} y2={82} color={tone.decision} width={2.6} /><Note x={240} y={102}>2. receives the answer</Note>
    <Arrow x1={330} y1={150} x2={178} y2={150} color={tone.fault} width={2.4} dashed="5 4" /><Cross x={167} y={150} /><Note x={250} y={138} tone={tone.fault}>a call from outside</Note><Note x={250} y={174} tone={c.muted}>no door opens for it</Note>
  </>;
}

function CourierTransfer() {
  const list = (left, title, rows) => <g><Label x={left} y={92} anchor="start">{title}</Label>{rows.map(([range, ok], index) => <g key={range}><Bar x={left} y={102 + index * 30} w={92} h={25} color={ok === false ? tone.fault : tone.observation} dash={ok === false ? '4 3' : undefined} label={range} />{ok !== undefined && (ok ? <Tick x={left + 108} y={114 + index * 30} /> : <Cross x={left + 108} y={114 + index * 30} size={5} />)}</g>)}</g>;
  return <>
    <Device kind="server" x={50} y={36} tone={tone.compute} /><Note x={76} y={26} anchor="start">Site</Note><Device kind="server" x={330} y={36} tone={tone.compute} /><Note x={304} y={26} anchor="end">Receiver</Note>
    <path d="M190 10V196" stroke={tone.wait} strokeWidth="2.4" strokeDasharray="6 5" /><Note x={182} y={76} anchor="end" tone={tone.wait}>air gap</Note><Arrow x1={78} y1={42} x2={302} y2={42} color={tone.observation} width={3} /><rect x="166" y="32" width="48" height="20" rx="3" fill={tone.observation} /><Note x={222} y={62} anchor="start">by courier</Note>
    {list(14, 'Manifest', [['1–400'], ['401–800'], ['801–900']])}{list(236, 'Arrived', [['1–400', true], ['401–800', false], ['801–900', true]])}
    <Arrow x1={228} y1={212} x2={114} y2={212} color={tone.decision} width={2.6} /><Note x={200} y={232} tone={tone.decision}>receipt: all but 401–800, so the site keeps those</Note>
  </>;
}

function AllowedExport() {
  return <>
    <Region x={8} y={16} w={244} h={150} label="Stays at the station" tone={tone.decision} /><Camera x={40} y={58} />
    {[0, 1, 2].map(index => <rect key={index} x={70 + index * 8} y={42 + index * 5} width="46" height="32" rx="2" fill={c.plot} stroke={tone.observation} strokeWidth="1.8" />)}<Note x={98} y={104}>raw images</Note>
    <Arrow x1={138} y1={62} x2={164} y2={62} color={tone.compute} /><Bar x={168} y={46} w={70} h={32} color={tone.compute} label="count" />
    <Arrow x1={242} y1={62} x2={290} y2={62} color={tone.compute} width={2.6} /><Kind kind="estimate" x={294} y={44} w={98} h={38} lines={['14:00', '2 with smoke']} /><Note x={343} y={102} tone={tone.decision}>may leave</Note>
    <path d="M94 112V138H262" fill="none" stroke={tone.fault} strokeWidth="2.4" strokeDasharray="5 4" /><Cross x={252} y={138} size={8} /><Note x={270} y={143} anchor="start" tone={tone.fault}>may not leave</Note>
  </>;
}

function SpreadPurchase() {
  return <>
    <Bar x={14} y={30} w={90} h={90} color={tone.compute} strong label="600 units" /><Note x={59} y={20}>paid once</Note><Arrow x1={112} y1={75} x2={138} y2={75} color={c.ink} />
    {Array.from({ length: 36 }, (_, index) => <rect key={index} x={146 + (index % 12) * 20} y={30 + Math.floor(index / 12) * 31} width="16" height="27" rx="2" fill={tone.compute} fillOpacity={index ? 0.2 : 0.7} stroke={tone.compute} strokeWidth="1.4" />)}<Note x={264} y={20}>spread over 36 months</Note>
    <path d="M154 58V152" stroke={tone.compute} strokeWidth="1.6" strokeDasharray="4 3" /><Label x={8} y={150} anchor="start">Each month</Label>
    <Bar x={14} y={160} w={16.67 * 7} h={32} color={tone.compute} strong label="16.67" /><Bar x={14 + 16.67 * 7} y={160} w={140} h={32} color={tone.idle} strong label="20 support" /><Note x={284} y={181} anchor="start">= 36.67 units</Note>
  </>;
}

function Sensitivity() {
  const x = value => 200 + value * 1.72;
  const base = 44.75;
  const rows = [['link price', '3 to 12 units/GB', -6.13, 85.47], ['site support', '60 to 10 a month', 4.75, 54.75], ['service life', '24 to 60 months', 36.42, 51.42]];
  return <>
    <Note x={8} y={16} anchor="start">Saved each month by the local design (units)</Note>
    {rows.map(([name, range, low, high], index) => { const y = 34 + index * 42; return <g key={name}><Note x={8} y={y + 12} anchor="start">{name}</Note><Note x={8} y={y + 28} anchor="start" weight={500} tone={c.muted}>{range}</Note>
      <rect x={x(low)} y={y} width={x(high) - x(low)} height="28" fill={tone.compute} fillOpacity=".35" stroke={tone.compute} strokeWidth="1.6" />{low < 0 && <rect x={x(low)} y={y} width={x(0) - x(low)} height="28" fill={tone.fault} fillOpacity=".7" />}</g>; })}
    <path d={`M${x(0)} 28V162`} stroke={c.ink} strokeWidth="2" /><Limit x={x(base)} top={34} bottom={162} label="" />
    <Axis x={x} y={162} ticks={[-20, 0, 40, 80]} to={104} format={value => String(value).replace('-', '−')} /><Note x={x(base)} y={200} tone={tone.wait}>as planned: 45</Note><Note x={x(0) - 8} y={200} anchor="end" tone={tone.fault}>the choice flips</Note>
  </>;
}

export default {
  'systems-orientation': [202, SameRequirement],
  'two-planes': [238, TwoPlanes],
  'reopen-decision': [202, ReopenDecision],
  'hybrid-edge-cloud': [206, InferencePackage],
  'hybrid-ages': [188, HybridSplit],
  'feedback-loop': [190, FeedbackLoop],
  'review-sample': [174, ReviewSample],
  'restricted-networks': [196, OutboundOnly],
  'courier-transfer': [242, CourierTransfer],
  'allowed-export': [176, AllowedExport],
  'edge-economics': [210, Sensitivity],
  'spread-purchase': [202, SpreadPurchase],
};
