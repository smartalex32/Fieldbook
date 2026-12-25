import React from 'react';
import { Arrow, Bubble, c, Colleague, Cross, Curve, Days, FigurePlot, Guide, Label, Lockers, Mark, Person, Scribble, Sheet, Signature, Strip, Text, Tick, tone } from './parts.jsx';

function WiderBoundary() {
  return <><rect x="12" y="34" width="376" height="134" rx="8" fill={tone.burden} fillOpacity=".06" stroke={tone.burden} strokeWidth="2" strokeDasharray="8 5" /><rect x="148" y="48" width="106" height="90" rx="6" fill={tone.people} fillOpacity=".12" stroke={tone.people} strokeWidth="2.2" /><path d="M36 110V74l16 10v-10l16 10v-10l16 10V110ZM92 110V60h8v50" fill={tone.work} fillOpacity=".15" stroke={tone.work} strokeWidth="1.8" /><Mark x={68} y={130}>made here</Mark><Lockers x={174} y={62} cols={3} rows={3} /><Mark x={201} y={130}>used here</Mark>
    <path d="M288 108h84M296 108q6 -22 22 -20q8 -16 22 -4q18 0 22 24" fill={tone.work} fillOpacity=".15" stroke={tone.work} strokeWidth="1.8" /><Mark x={328} y={130}>scrapped here</Mark><Arrow x1={114} y1={90} x2={142} y2={90} /><Arrow x1={260} y1={90} x2={286} y2={90} /><Mark x={200} y={24} color={tone.burden}>the whole life of the lockers</Mark><Mark x={201} y={157} color={tone.people}>the library sees only this</Mark></>;
}

function AWayBack() {
  return <><Person x={44} ground={112} color={tone.people} /><Bubble x={70} y={24} w={124} lines={['“My parcel went', 'the wrong way.”']} tone={tone.people} from="left" at={0.75} /><Arrow x1={200} y1={56} x2={246} y2={56} color={tone.people} /><Colleague x={278} y={58} tone={tone.decide} /><Mark x={278} y={98}>can change it</Mark><Arrow x1={308} y1={56} x2={332} y2={56} color={tone.decide} /><Lockers x={338} y={36} cols={3} rows={3} size={15} />
    <path d="M360 90V138H60V120" fill="none" stroke={tone.decide} strokeWidth="2.4" /><path d="M54 126l6 -11 6 11Z" fill={tone.decide} /><Mark x={206} y={156}>answer, and a corrected delivery</Mark></>;
}

function CrossesTheLine() {
  const failures = [1, 2, 1, 2, 3, 3, 5, 6];
  return <FigurePlot x={48} y={36} w={236} h={138} xDomain={[0.4, 8.6]} yDomain={[0, 7]} xTicks={[1, 4, 8]} yTicks={[0, 2, 4, 6]} xLabel="Month" yLabel="Locker failures">{(px, py) => <>{failures.map((v, k) => <rect key={k} x={px(k + 1) - 10} y={py(v)} width="20" height={py(0) - py(v)} fill={v > 4 ? tone.harm : tone.work} fillOpacity=".3" stroke={v > 4 ? tone.harm : tone.work} strokeWidth="1.6" />)}<path d={`M${px(0.4)} ${py(4)}H${px(8.6)}`} stroke={tone.unknown} strokeWidth="2.6" strokeDasharray="7 4" /><Text x={px(8.6) + 8} y={py(4) - 4} anchor="start" lines={['above this,', 'look again']} /></>}</FigurePlot>;
}

function ShiftedBurden() {
  const s = 5; const base = 186;
  return <><path d={`M44 ${base}H296`} stroke={c.axis} strokeWidth="1.8" /><rect x="66" y={base - 22.5 * s} width="70" height={22.5 * s} fill={tone.burden} fillOpacity=".3" stroke={tone.burden} strokeWidth="1.8" /><Label x={101} y={base - 50} size={14} mono halo="none">22.5</Label><rect x="66" y={base - 22.5 * s - 32} width="70" height="28" fill="none" stroke={tone.unknown} strokeWidth="1.8" strokeDasharray="4 3" /><Mark x={101} y={base - 22.5 * s - 13} color={tone.unknown}>parts?</Mark>
    <rect x="200" y={base - 15 * s} width="70" height={15 * s} fill={tone.burden} fillOpacity=".3" stroke={tone.burden} strokeWidth="1.8" /><Label x={235} y={base - 34} size={14} mono halo="none">15</Label><rect x="200" y={base - 24 * s} width="70" height={9 * s} fill={tone.harm} fillOpacity=".22" stroke={tone.harm} strokeWidth="1.8" /><Label x={235} y={base - 15 * s - 17} size={14} mono halo="none">9</Label>
    <Mark x={101} y={base + 20}>repair</Mark><Mark x={235} y={base + 20}>replace</Mark><Mark x={280} y={base - 34} anchor="start">at the library</Mark><Mark x={280} y={base - 15 * s - 17} anchor="start">at the factory</Mark><Mark x={12} y={22} anchor="start">Electricity over five years (GJ)</Mark></>;
}

function SameNumberOfLockers() {
  return <><Mark x={96} y={22}>Not a fair pair</Mark><Lockers x={24} y={42} cols={4} rows={4} size={15} /><Lockers x={116} y={72} cols={4} rows={2} size={15} color={tone.private} /><Mark x={54} y={124}>16 doors</Mark><Mark x={146} y={124}>8 doors</Mark><Cross x={98} y={146} size={8} /><path d="M200 12V162" stroke={c.grid} strokeWidth="2" /><Mark x={300} y={22}>The same service</Mark><Lockers x={226} y={42} cols={4} rows={4} size={15} /><Lockers x={318} y={72} cols={4} rows={2} size={15} color={tone.private} /><Lockers x={318} y={40} cols={4} rows={2} size={15} color={tone.private} /><Mark x={256} y={124}>16 doors</Mark><Mark x={348} y={124}>two units</Mark><Tick x={302} y={146} size={8} /></>;
}

function YearsDecide() {
  return <FigurePlot x={44} y={36} w={250} h={160} xDomain={[0, 10]} yDomain={[0, 48]} xTicks={[0, 5, 6, 10]} yTicks={[0, 20, 40]} xLabel="Years in use" yLabel="Electricity so far (GJ)">{(px, py) => <><Curve points={[[0, 0], [10, 45]]} px={px} py={py} tone={tone.work} /><Curve points={[[0, 9], [10, 39]]} px={px} py={py} tone={tone.private} dash="7 4" /><Guide d={`M${px(6)} ${py(27)}V${py(0)}`} tone={tone.unknown} width={2} /><circle cx={px(6)} cy={py(27)} r="5.5" fill={c.plot} stroke={tone.unknown} strokeWidth="2.6" /><Mark x={px(10) + 8} y={py(45) + 4} anchor="start">repair</Mark><Mark x={px(10) + 8} y={py(39) + 6} anchor="start">replace</Mark></>}</FigurePlot>;
}

function ErrorsByGroup() {
  const field = (x, total, wrong) => Array.from({ length: 50 }, (_, k) => <rect key={k} x={x + (k % 10) * 15} y={48 + Math.floor(k / 10) * 15} width="11" height="11" fill={k < wrong ? tone.harm : tone.people} fillOpacity={k < wrong ? 0.85 : 0.22} stroke={k < wrong ? tone.harm : tone.people} strokeWidth="1" />);
  return <><Mark x={14} y={24} anchor="start">Main language</Mark><Mark x={218} y={24} anchor="start">Additional languages</Mark>{field(14, 50, 1)}{field(218, 50, 10)}<Mark x={14} y={148} anchor="start">1 wrong in every 50</Mark><Mark x={218} y={148} anchor="start">10 wrong in every 50</Mark><Label x={14} y={174} anchor="start" size={14} mono>8 of 400</Label><Label x={218} y={174} anchor="start" size={14} mono>6 of 30</Label><Mark x={200} y={204} color={c.muted}>together: 14 of 430, or about 3 in 100</Mark></>;
}

function WrongQueue() {
  const row = (y, title, wait, late) => <g><Mark x={14} y={y - 16} anchor="start">{title}</Mark><path d={`M14 ${y + 14}H386`} stroke={c.axis} strokeWidth="2" />{wait.map(([a, b, name, color]) => <Strip key={a} x={a} y={y} w={b - a} h={28} tone={color} text={name} />)}{late ? <Cross x={376} y={y + 14} size={8} /> : <Tick x={214} y={y + 14} size={8} />}</g>;
  return <>{row(46, 'Right queue first time', [[30, 190, 'helped', tone.people]], false)}{row(128, 'Wrong queue first', [[30, 176, 'wrong queue', tone.harm], [184, 352, 'helped', tone.people]], true)}<path d="M300 26V176" stroke={tone.unknown} strokeWidth="2.6" strokeDasharray="7 4" /><Mark x={300} y={190} color={tone.unknown}>last collection time</Mark></>;
}

function RealReview() {
  return <><Mark x={98} y={22}>A review in name</Mark><Colleague x={42} y={76} tone={c.muted} /><Sheet x={78} y={44} w={96} h={62} tone={c.muted}><Mark x={126} y={74}>“Queue B”</Mark></Sheet><Mark x={98} y={134}>five seconds, one button:</Mark><Mark x={98} y={151}>approve</Mark><path d="M200 12V180" stroke={c.grid} strokeWidth="2" />
    <Mark x={302} y={22}>A real one</Mark><Colleague x={236} y={76} tone={tone.decide} /><Sheet x={270} y={36} w={112} h={78} title="the request" tone={tone.people}><Scribble x={280} y={72} w={88} /></Sheet><Mark x={302} y={134}>time to read it</Mark><rect x="222" y="146" width="74" height="26" rx="5" fill={tone.decide} fillOpacity=".15" stroke={tone.decide} strokeWidth="1.8" /><Mark x={259} y={164}>change</Mark><rect x="306" y="146" width="74" height="26" rx="5" fill={tone.people} fillOpacity=".15" stroke={tone.people} strokeWidth="1.8" /><Mark x={343} y={164}>agree</Mark></>;
}

function PauseAndRestart() {
  return <><Mark x={14} y={24} anchor="start">Manual service</Mark><Strip x={14} y={32} w={372} h={26} tone={tone.people} text="never stops" /><Mark x={14} y={86} anchor="start">Trial beside it</Mark><Strip x={60} y={94} w={118} h={26} tone={tone.decide} text="version 1" /><Strip x={178} y={94} w={104} h={26} tone={tone.unknown} dash="5 3" text="paused" /><Strip x={282} y={94} w={104} h={26} tone={tone.decide} text="version 2" /><Days y={138} stops={[[60, 'signed'], [178, 'staff gap'], [282, 'signed again']]} /><Mark x={200} y={180} color={c.muted}>version 1 stays in the record</Mark></>;
}

function FindingAndDecision() {
  return <><Sheet x={16} y={34} w={150} h={98} title="Finding" tone={tone.work}><Mark x={26} y={76} anchor="start">6 of 30 misrouted</Mark><Mark x={26} y={96} anchor="start">replay only, small</Mark><Mark x={26} y={116} anchor="start">group</Mark></Sheet><Arrow x1={172} y1={82} x2={224} y2={82} color={tone.decide} width={2.6} /><Mark x={198} y={70}>supports</Mark><Sheet x={232} y={34} w={152} h={98} title="Decision" tone={tone.decide}><Mark x={242} y={76} anchor="start">keep people routing,</Mark><Mark x={242} y={96} anchor="start">test beside them</Mark><Signature x={316} y={122} /></Sheet>
    <Colleague x={62} y={164} s={0.8} tone={tone.work} /><Mark x={84} y={172} anchor="start">what was seen</Mark><Colleague x={262} y={164} s={0.8} tone={tone.decide} /><Mark x={284} y={172} anchor="start">what to do</Mark></>;
}

function WhoOwnsWhat() {
  return <>{[[52, 'engineer', 'writes the', 'finding', tone.work], [150, 'director', 'signs or', 'refuses', tone.decide], [250, 'triage lead', 'staffs it,', 'can pause it', tone.decide], [350, 'reviewer', 'checks it', 'each week', tone.work]].map(([x, name, a, b, color], k) => <g key={name}>
    {k === 0 && <Sheet x={x - 18} y={16} w={36} h={42} tone={color}><Scribble x={x - 11} y={36} w={22} widths={[1, 0.6]} /></Sheet>}{k === 1 && <Sheet x={x - 30} y={16} w={60} h={42} tone={color}><Signature x={x - 25} y={44} /></Sheet>}{k === 2 && <><circle cx={x} cy="37" r="20" fill={color} fillOpacity=".12" stroke={color} strokeWidth="2" /><path d={`M${x - 6} 27v20M${x + 6} 27v20`} stroke={color} strokeWidth="5" /></>}{k === 3 && <><circle cx={x - 4} cy="33" r="14" fill={color} fillOpacity=".1" stroke={color} strokeWidth="2.4" /><path d={`M${x + 6} 43l12 13`} stroke={color} strokeWidth="4" /></>}
    <Colleague x={x} y={90} tone={color} name={name} /><Text x={x} y={146} lines={[a, b]} tone={c.muted} />{k < 3 && <Arrow x1={x + 32} y1={90} x2={x + 66} y2={90} head={7} color={c.muted} />}</g>)}</>;
}

export default {
  'decisions-outlive-release': [184, WiderBoundary], 'a-way-back': [166, AWayBack], 'crosses-the-line': [220, CrossesTheLine],
  'compare-environmental-burdens': [216, ShiftedBurden], 'same-number-of-lockers': [168, SameNumberOfLockers], 'years-decide': [242, YearsDecide],
  'govern-ai-in-use': [214, ErrorsByGroup], 'wrong-queue': [200, WrongQueue], 'real-review': [184, RealReview],
  'write-and-revisit-a-decision': [190, PauseAndRestart], 'finding-and-decision': [190, FindingAndDecision], 'who-owns-what': [174, WhoOwnsWhat],
};
