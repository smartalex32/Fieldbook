import React from 'react';
import { inspectionTree } from '../labs/decision-model.js';
import { simulateOutages } from '../labs/sampling-model.js';
import { Arrow, Bar, c, Cell, Chance, Choice, Clock, Curve, Dots, FigurePlot, Guide, Lines, Mark, Note, Person, Rule, samples, Shifts, Span, Status, tone } from './parts.jsx';

const line = (d, color = c.ink, width = 2) => <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" />;

function ChooseChanceConsequence() {
  return <>
    <Person x={56} y={52} /><Choice x={56} y={92} r={11} /><Mark x={56} y={126} color={tone.change}>a choice</Mark><Note x={56} y={144}>the lead decides</Note>
    {line('M70 92H184')}<Chance x={200} y={92} r={12} /><Mark x={200} y={126} color={tone.limit}>chance</Mark><Note x={200} y={144}>tomorrow’s load</Note>
    <path d="M188 58q12 -26 24 0M194 58q6 -12 12 0" fill="none" stroke={tone.limit} strokeWidth="2" />{line('M214 92H326')}
    <Clock x={344} y={92} r={15} color={tone.need} /><Mark x={344} y={126} color={tone.need}>consequence</Mark><Note x={344} y={144}>hours spent</Note>
  </>;
}

function KnowBeforeYouChoose() {
  const chain = (y, stops) => stops.map(([kind, name], index) => { const x = 70 + index * 130; const Node = kind === 'choice' ? Choice : Chance; return <g key={name}>{index > 0 && line(`M${x - 116} ${y}H${x - 14}`)}<Node x={x} y={y} r={11} /><Mark x={x} y={y + 31}>{name}</Mark></g>; });
  return <><Mark x={12} y={20} anchor="start" weight={700}>look first</Mark>{chain(48, [['choice', 'inspect'], ['chance', 'load seen'], ['choice', 'pick setup']])}<Mark x={390} y={99} anchor="end" color={tone.proof}>can depend on the load</Mark><Rule y={114} />
    <Mark x={12} y={138} anchor="start" weight={700}>commit first</Mark>{chain(166, [['choice', 'pick a setup'], ['chance', 'load arrives']])}<Mark x={272} y={170} anchor="start" color={tone.fault}>too late to change</Mark></>;
}

function FullAlternatives() {
  const x = hour => 112 + hour * 8.4;
  const row = (y, name, blocks) => <g><Mark x={12} y={y + 19} anchor="start">{name}</Mark>{blocks.map(([from, to, text, color], index) => <g key={index}><rect x={x(from)} y={y} width={x(to) - x(from)} height="28" fill={color} fillOpacity=".24" stroke={color} strokeWidth="1.8" /><Mark x={(x(from) + x(to)) / 2} y={y + 19} halo="none">{text}</Mark></g>)}</g>;
  return <>{row(30, 'as it is', [[24, 32, 'run', tone.work]])}{row(72, 'reinforce', [[2, 20, 'prepare', tone.limit], [24, 32, 'run', tone.work]])}{row(114, 'inspect', [[2, 10, 'inspect', tone.limit], [10, 20, 'if needed', tone.limit], [24, 32, 'run', tone.work]])}
    <Guide d={`M${x(22)} 26V156`} color={tone.fault} width={2.2} /><Mark x={x(22)} y={18} color={tone.fault}>last moment to change</Mark><Arrow x1={x(0)} y1={160} x2={x(33)} y2={160} color={c.axis} /><Note x={x(0)} y={179} anchor="start">today</Note><Note x={x(33)} y={179} anchor="end">tomorrow</Note></>;
}

function HundredShifts() {
  return <>
    <Mark x={64} y={18} color={tone.limit} weight={700}>high load: 30</Mark><Shifts x={16} y={28} columns={6} count={30} size={13} gap={3} groups={[[18, tone.fault]]} /><Mark x={16} y={128} anchor="start" mono>18 ÷ 30 = 60%</Mark>
    <path d="M150 10V132" stroke={c.line} /><Mark x={278} y={18} weight={700}>ordinary load: 70</Mark><Shifts x={166} y={28} columns={14} count={70} size={13} gap={3} groups={[[7, tone.fault]]} /><Mark x={166} y={128} anchor="start" mono>7 ÷ 70 = 10%</Mark>
    <Rule y={146} /><rect x="16" y="160" width="13" height="13" rx="2" fill={tone.fault} /><Mark x={36} y={171} anchor="start">interrupted</Mark><Mark x={166} y={171} anchor="start" mono>25 ÷ 100 = 25% overall</Mark>
  </>;
}

function PathsAsAreas() {
  const [x0, y0, side] = [20, 34, 180];
  const split = x0 + side * 0.3;
  const area = (x, w, share) => <rect x={x} y={y0 + side * (1 - share)} width={w} height={side * share} fill={tone.fault} fillOpacity=".34" stroke={tone.fault} strokeWidth="1.8" />;
  return <>
    <rect x={x0} y={y0} width={side} height={side} fill={c.axis} fillOpacity=".08" stroke={c.axis} strokeWidth="1.8" />{area(x0, side * 0.3, 0.6)}{area(split, side * 0.7, 0.1)}<path d={`M${split} ${y0}V${y0 + side}`} stroke={c.axis} strokeWidth="1.8" />
    <Mark x={x0 + side * 0.15} y={24} color={tone.limit}>30%</Mark><Mark x={split + side * 0.35} y={24}>70%</Mark><Mark x={x0 + side * 0.15} y={y0 + 118} halo="none">18%</Mark><Mark x={split + side * 0.35} y={y0 + side - 24}>7%</Mark><Note x={x0 + side * 0.15} y={232}>high</Note><Note x={split + side * 0.35} y={232}>ordinary load</Note>
    <Mark x={222} y={62} anchor="start" color={tone.limit}>by way of high load</Mark><Mark x={222} y={82} anchor="start" mono>0.30 × 0.60 = 0.18</Mark><Mark x={222} y={122} anchor="start">by way of ordinary</Mark><Mark x={222} y={142} anchor="start" mono>0.70 × 0.10 = 0.07</Mark><path d="M222 158H374" stroke={c.axis} strokeWidth="1.8" /><Mark x={222} y={180} anchor="start" mono>together 0.25</Mark><Note x={222} y={202} anchor="start">area = share of shifts</Note>
  </>;
}

function FailuresCluster() {
  const heavy = new Set([2, 3, 7, 8, 12]);
  const [a, b] = [new Set([2, 8, 12, 5]), new Set([2, 3, 8, 12, 10])];
  const x = shift => 82 + shift * 21.5;
  return <>
    {Array.from({ length: 14 }, (_, shift) => <g key={shift}>{heavy.has(shift) && <rect x={x(shift) - 10} y="32" width="20" height="96" fill={tone.limit} fillOpacity=".22" />}{[[62, a], [102, b]].map(([y, set], row) => set.has(shift) ? <Status key={row} x={x(shift)} y={y} is="no" r={8} /> : <circle key={row} cx={x(shift)} cy={y} r="3.4" fill={c.axis} />)}</g>)}
    <Mark x={12} y={67} anchor="start">pump A</Mark><Mark x={12} y={107} anchor="start">pump B</Mark><Mark x={12} y={20} anchor="start" color={tone.limit}>shaded: shifts with heavy load</Mark><Arrow x1={72} y1={140} x2={376} y2={140} color={c.axis} width={1.6} /><Note x={224} y={159}>fourteen shifts in order</Note><Mark x={200} y={186}>Three of the four A failures have a B failure too.</Mark>
  </>;
}

function LevelledLoss() {
  return <FigurePlot x={48} y={26} w={330} h={140} xDomain={[0.4, 10.6]} yDomain={[0, 12]} xTicks={Array.from({ length: 10 }, (_, index) => index + 1)} yTicks={[0, 2, 4, 6, 8, 10]} xLabel="ten typical shifts" yLabel="bench hours lost">{(px, py) => <>
    {[3, 8].map(shift => <rect key={shift} x={px(shift) - 12} y={py(10)} width="24" height={py(0) - py(10)} fill={tone.fault} fillOpacity=".34" stroke={tone.fault} strokeWidth="1.8" />)}<rect x={px(0.4)} y={py(2)} width={px(10.6) - px(0.4)} height={py(0) - py(2)} fill={tone.work} fillOpacity=".12" /><Guide d={`M${px(0.4)} ${py(2)}H${px(10.6)}`} color={tone.work} width={2.4} /><Mark x={px(5.5)} y={py(2.7)} color={tone.work}>average 2 h</Mark>
  </>}</FigurePlot>;
}

function AverageHidesTail() {
  const x = hours => 98 + hours * 13;
  const row = (y, name, parts, mean) => <g><Mark x={12} y={y - 6} anchor="start" weight={700}>{name}</Mark><Note x={12} y={y + 12} anchor="start">{`mean ${mean} h`}</Note><path d={`M${x(0)} ${y + 14}H${x(22)}`} stroke={c.axis} strokeWidth="1.8" />{parts.map(([hours, share, text, color]) => <g key={hours}><rect x={x(hours) - 9} y={y + 14 - share * 52} width="18" height={share * 52} fill={color} fillOpacity=".4" stroke={color} strokeWidth="1.8" /><Mark x={x(hours) + (hours ? 0 : 13)} y={y + 14 - share * 52 + (hours ? -7 : 16)} anchor={hours ? 'middle' : 'start'}>{text}</Mark></g>)}</g>;
  return <><rect x={x(8)} y="26" width={x(22) - x(8)} height="152" fill={tone.fault} fillOpacity=".09" /><Guide d={`M${x(8)} 26V178`} color={tone.fault} width={2.2} /><Mark x={x(15)} y={18} color={tone.fault}>more than 8 h lost</Mark>{row(84, 'option A', [[0, 0.95, '95%', tone.work], [20, 0.05, '5%', tone.fault]], 1)}{row(162, 'option B', [[2, 1, '100%', tone.work]], 2)}{[0, 8, 16].map(at => <Note key={at} x={x(at)} y={196} mono>{at + ' h'}</Note>)}</>;
}

function HourThatHurtsMore() {
  return <FigurePlot x={48} y={26} w={330} h={140} xDomain={[0, 12]} yDomain={[0, 40]} xTicks={[0, 4, 8, 12]} xLabel="bench hours lost" yLabel="how much it hurts">{(px, py) => <>
    <Curve points={[[0, 0], [12, 12]]} px={px} py={py} tone={tone.work} width={2.8} /><Curve points={[[0, 0], [8, 8], [8, 26], [12, 34]]} px={px} py={py} tone={tone.fault} width={2.8} dash="7 4" /><Mark x={px(4)} y={py(9)} color={tone.work}>every hour counts the same</Mark><Mark x={px(7.7)} y={py(24)} anchor="end" color={tone.fault}>past 8 h the customer leaves</Mark>
  </>}</FigurePlot>;
}

const defaults = inspectionTree(0.3);
const [standardNow, reinforcedNow, inspectFirst] = defaults.children.map(({ node }) => node.value);

function TreeInOrder() {
  const end = (y, text, value, on) => <g><Mark x={300} y={y + 5} anchor="start" weight={on ? 700 : 550} color={on ? c.ink : c.muted}>{text}</Mark><Mark x={390} y={y + 5} anchor="end" mono color={on ? c.ink : c.muted}>{value}</Mark></g>;
  return <>
    {line('M30 120L112 36M30 120L112 72', c.axis)}{line('M30 120L112 180', tone.change, 4)}<Choice x={24} y={120} r={11} strong />
    <Mark x={120} y={41} anchor="start">standard now</Mark><Mark x={390} y={41} anchor="end" mono>{standardNow.toFixed(1)}</Mark><Mark x={120} y={77} anchor="start">reinforced now</Mark><Mark x={390} y={77} anchor="end" mono>{reinforcedNow.toFixed(1)}</Mark>
    <Mark x={76} y={204}>inspect</Mark><Mark x={390} y={184} anchor="end" mono color={tone.change}>{inspectFirst.toFixed(1)}</Mark><Rule y={94} x1={114} />
    {line('M122 180L206 138M122 180L206 226')}<Chance x={122} y={180} r={11} /><Mark x={146} y={142} anchor="middle">70%</Mark><Mark x={146} y={226}>30%</Mark>
    {line('M214 138L292 122', tone.change, 3.4)}{line('M214 138L292 152M214 226L292 210', c.axis)}{line('M214 226L292 240', tone.change, 3.4)}<Choice x={212} y={138} /><Choice x={212} y={226} /><Mark x={212} y={120}>ordinary</Mark><Mark x={212} y={254}>high load</Mark>
    {end(122, 'standard', '18', true)}{end(152, 'reinforced', '31', false)}{end(210, 'standard', '68', false)}{end(240, 'reinforced', '36', true)}
    <Note x={390} y={18} anchor="end">average labour h</Note>
  </>;
}

function AverageOrChoose() {
  return <>
    <Mark x={100} y={20} color={tone.limit} weight={700}>chance: average</Mark>{line('M50 82L130 48M50 82L130 116')}<Chance x={44} y={82} r={13} /><Mark x={138} y={53} anchor="start" mono>18 h</Mark><Mark x={138} y={121} anchor="start" mono>36 h</Mark><Mark x={80} y={52}>70%</Mark><Mark x={80} y={122}>30%</Mark><Mark x={100} y={154} mono>0.7×18 + 0.3×36</Mark><Mark x={100} y={174} mono>= 23.4 h</Mark>
    <path d="M200 10V180" stroke={c.line} /><Mark x={300} y={20} color={tone.change} weight={700}>choice: take the best</Mark>{line('M246 82L326 48', tone.change, 4)}{line('M246 82L326 116', c.axis)}<Choice x={240} y={82} r={12} /><Mark x={334} y={53} anchor="start" mono>36 h</Mark><Mark x={334} y={121} anchor="start" mono color={c.muted}>68 h</Mark><Mark x={300} y={154}>after “high load”</Mark><Mark x={300} y={174} mono>keep 36 h</Mark>
  </>;
}

function PriceOfKnowing() {
  const known = 0.7 * 10 + 0.3 * 28;
  const x = hours => 116 + hours * 9.6;
  const row = (y, name, hours, extra) => <g><Mark x={12} y={y + 18} anchor="start">{name}</Mark><rect x={x(0)} y={y} width={hours * 9.6} height="26" fill={tone.work} fillOpacity=".28" stroke={tone.work} strokeWidth="1.8" />{extra && <><rect x={x(hours)} y={y} width={extra * 9.6} height="26" fill={tone.limit} fillOpacity=".34" stroke={tone.limit} strokeWidth="1.8" /><Mark x={x(hours + extra / 2)} y={y + 18} halo="none">look 8 h</Mark></>}<Mark x={x(0) + 8} y={y + 18} anchor="start" mono halo="none">{hours.toFixed(1)}</Mark></g>;
  return <>{row(18, 'best guess', reinforcedNow)}{row(62, 'told for free', known)}{row(130, 'inspect', known, 8)}
    <Guide d={`M${x(known)} 12V100M${x(reinforcedNow)} 44V160`} color={c.muted} /><Span x1={x(known) + 2} y1={106} x2={x(reinforcedNow) - 2} y2={106} color={tone.proof} /><Mark x={x((known + reinforcedNow) / 2)} y={100} color={tone.proof}>worth 9.1</Mark><Note x={x(0)} y={178} anchor="start">average labour hours for one shift</Note></>;
}

const [none, four, severe] = simulateOutages(37, 20, 0.05).rows;

function ThreePossibleLosses() {
  return <FigurePlot x={48} y={26} w={330} h={140} xDomain={[-2, 14]} yDomain={[0, 100]} xTicks={[[0, '0 h'], [4, '4 h'], [12, '12 h']]} yTicks={[[0, '0'], [25, '25%'], [50, '50%'], [75, '75%'], [100, '100%']]} xLabel="bench time lost in one window" yLabel="chance">{(px, py) => <>
    {[[none, tone.proof], [four, tone.limit], [severe, tone.fault]].map(([{ loss, exact }, color]) => <Bar key={loss} x={px(loss)} base={py(0)} h={py(0) - py(exact * 100)} w={38} color={color} text={Math.round(exact * 100) + '%'} />)}
  </>}</FigurePlot>;
}

function DrawLandsOnLine() {
  const x = u => 20 + u * 360;
  return <>
    <Mark x={x(0.8)} y={18} color={tone.change}>draw 0.80</Mark><Arrow x1={x(0.8)} y1={26} x2={x(0.8)} y2={58} color={tone.change} width={3} />
    {[[0, 0.75, '0 h', tone.proof], [0.75, 0.95, '4 h', tone.limit], [0.95, 1, '12 h', tone.fault]].map(([from, to, text, color]) => <g key={text}><rect x={x(from)} y="62" width={x(to) - x(from)} height="40" fill={color} fillOpacity=".28" stroke={color} strokeWidth="1.8" />{to - from > 0.1 && <Mark x={(x(from) + x(to)) / 2} y={87} halo="none">{text}</Mark>}</g>)}
    <Mark x={x(0.975)} y={54} color={tone.fault}>12 h</Mark>{[[0, '0'], [0.75, '0.75'], [0.95, '0.95']].map(([at, text]) => <g key={text}><path d={`M${x(at)} 102V110`} stroke={c.axis} strokeWidth="1.8" /><Note x={x(at)} y={126} mono>{text}</Note></g>)}
    <Mark x={x(0.375)} y={152}>75% of the line</Mark><Mark x={x(0.85)} y={152}>20%</Mark>
  </>;
}

function ClimbToPercentile() {
  return <FigurePlot x={52} y={26} w={326} h={150} xDomain={[-1, 14]} yDomain={[0, 100]} xTicks={[[0, '0 h'], [4, '4 h'], [8, '8 h'], [12, '12 h']]} yTicks={[[0, '0'], [10, '10%'], [50, '50%'], [90, '90%']]} xLabel="bench time lost" yLabel="share of windows at or below">{(px, py) => <>
    <Curve points={[[0, 0], [0, 75], [4, 75], [4, 95], [12, 95], [12, 100], [14, 100]]} px={px} py={py} tone={tone.work} width={3} /><Guide d={`M${px(-1)} ${py(10)}H${px(0)}`} color={tone.proof} width={2.6} /><Guide d={`M${px(-1)} ${py(90)}H${px(4)}`} color={tone.limit} width={2.6} /><Dots points={[[px(0), py(10)]]} color={tone.proof} r={5} /><Dots points={[[px(4), py(90)]]} color={tone.limit} r={5} /><Mark x={px(0.5)} y={py(10) + 5} anchor="start" color={tone.proof}>P10 is 0 h</Mark><Mark x={px(4.5)} y={py(80)} anchor="start" color={tone.limit}>P90 is 4 h</Mark>
  </>}</FigurePlot>;
}

const runs = [20, 40, 60, 80, 100, 150, 200, 300, 400, 500, 700, 900, 1200, 1500, 1800, 2000];
const settled = seed => runs.map(trials => [trials, simulateOutages(seed, trials, 0.05).sample.exceedance * 100]);

function RunsSettle() {
  return <FigurePlot x={48} y={26} w={330} h={150} xDomain={[0, 2000]} yDomain={[0, 15]} xTicks={[[20, '20'], [500, '500'], [1000, '1000'], [1500, '1500'], [2000, '2000']]} yTicks={[[0, '0'], [5, '5%'], [10, '10%'], [15, '15%']]} xLabel="windows simulated so far" yLabel="share losing 12 h">{(px, py) => <>
    <Guide d={`M${px(0)} ${py(5)}H${px(2000)}`} color={tone.proof} width={2.4} />{[[37, tone.work], [11, tone.change], [104, tone.limit]].map(([seed, color]) => <Curve key={seed} points={settled(seed)} px={px} py={py} tone={color} width={2.2} />)}<Mark x={px(1980)} y={py(7)} anchor="end" color={tone.proof}>the model says 5%</Mark>
  </>}</FigurePlot>;
}

function CountToNinetieth() {
  const x = index => 24 + index * 18.4;
  return <>
    <Mark x={12} y={20} anchor="start">20 simulated losses, smallest first</Mark>{Array.from({ length: 20 }, (_, index) => { const loss = index < none.count ? 0 : 4; const color = loss ? tone.limit : tone.proof; return <g key={index}><rect x={x(index) - 8} y={loss ? 44 : 84} width="16" height={loss ? 52 : 12} fill={color} fillOpacity=".32" stroke={color} strokeWidth="1.6" /></g>; })}
    <Note x={x(0) - 8} y={76} anchor="start">0 h</Note><Note x={x(18)} y={38}>4 h</Note><Arrow x1={x(17)} y1={136} x2={x(17)} y2={102} color={tone.change} width={2.8} /><Mark x={x(17) + 8} y={154} anchor="end" color={tone.change}>18th of 20: P90 is 4 h</Mark><Arrow x1={x(1)} y1={136} x2={x(1)} y2={102} color={tone.change} width={2.8} /><Mark x={x(0) - 8} y={154} anchor="start" color={tone.change}>2nd: P10 is 0 h</Mark>
  </>;
}

function MoreDrawsWrongModel() {
  return <FigurePlot x={48} y={26} w={330} h={150} xDomain={[0, 2000]} yDomain={[0, 15]} xTicks={[[0, '0'], [500, '500'], [1000, '1000'], [1500, '1500'], [2000, '2000']]} yTicks={[[0, '0'], [5, '5%'], [10, '10%'], [15, '15%']]} xLabel="windows simulated" yLabel="share losing 12 h">{(px, py) => <>
    <Guide d={`M${px(0)} ${py(10)}H${px(2000)}`} color={tone.fault} width={2.6} /><Curve points={settled(37)} px={px} py={py} tone={tone.work} width={2.6} /><Mark x={px(1980)} y={py(11)} anchor="end" color={tone.fault}>the real loop: 10%</Mark><Mark x={px(1980)} y={py(2.6)} anchor="end" color={tone.work}>the simulation</Mark><Span x1={px(1000)} y1={py(9.6)} x2={px(1000)} y2={py(5.6)} /><Mark x={px(1050)} y={py(7.2)} anchor="start">draws cannot close this</Mark>
  </>}</FigurePlot>;
}

export default {
  'choose-chance-consequence': [156, ChooseChanceConsequence],
  'structure-a-decision': [208, KnowBeforeYouChoose],
  'full-alternatives': [188, FullAlternatives],
  'conditional-probability-and-dependence': [182, HundredShifts],
  'paths-as-areas': [240, PathsAsAreas],
  'failures-cluster': [196, FailuresCluster],
  'expected-value-and-tail-risk': [212, LevelledLoss],
  'average-hides-tail': [206, AverageHidesTail],
  'hour-that-hurts-more': [212, HourThatHurtsMore],
  'decision-tree-rollback': [264, TreeInOrder],
  'average-or-choose': [186, AverageOrChoose],
  'price-of-knowing': [188, PriceOfKnowing],
  'three-possible-losses': [212, ThreePossibleLosses],
  'prepare-a-sampling-model': [164, DrawLandsOnLine],
  'climb-to-percentile': [222, ClimbToPercentile],
  'monte-carlo-replay': [222, RunsSettle],
  'count-to-ninetieth': [166, CountToNinetieth],
  'more-draws-wrong-model': [222, MoreDrawsWrongModel],
};
