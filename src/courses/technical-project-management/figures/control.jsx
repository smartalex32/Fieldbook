import React from 'react';
import { Activity, Arrow, c, Colleague, Curve, DayAxis, FigurePlot, Fixture, Guide, Label, Mark, Reach, Scribble, Sheet, Strip, Text, Thousands, Tick, tone, toneOf, Unknown } from './parts.jsx';
import { activities, daySixRecords } from '../content/case.js';
import { birchStatus } from '../content/status-model.js';
import { birchSchedule } from '../labs/schedule-model.js';

const status = birchStatus();
const baseline = Object.fromEntries(birchSchedule().rows.map(row => [row.id, row]));

function PlanAndPrediction() {
  const x = d => 26 + d * 26;
  return <><Mark x={14} y={24} anchor="start">Baseline: the promise that was approved</Mark><Strip x={x(0)} y={36} w={x(12) - x(0)} h={26} tone={tone.plan} dash="6 4" text="done on day 12" /><Mark x={14} y={94} anchor="start">Forecast: what we now expect</Mark><Strip x={x(0)} y={106} w={x(6) - x(0)} h={26} tone={tone.good} text="has happened" /><Strip x={x(6)} y={106} w={x(13) - x(6)} h={26} tone={tone.trial} text="still to come" /><path d={`M${x(12)} 28V72`} stroke={tone.plan} strokeWidth="3" /><path d={`M${x(13)} 98V142`} stroke={tone.late} strokeWidth="4" /><path d={`M${x(12)} 86H${x(13)}`} stroke={tone.late} strokeWidth="6" /><DayAxis x={x} y={150} days={[0, 3, 6, 9, 12, 13].filter(d => d !== 13)} title="Working days from the start" /></>;
}

function OneCutoff() {
  const x = d => 26 + d * 36;
  return <><rect x={x(6)} y="28" width={x(9.8) - x(6)} height="112" fill={tone.plan} fillOpacity=".07" /><Activity id="B" x={x} y={40} from={2} to={6} text="B firmware, done" /><Activity id="C" x={x} y={86} from={2} to={6} text="C fixture, open" /><Activity id="C" x={x} y={86} from={6} to={7} dash="5 3" text="1" /><path d={`M${x(6)} 26V148`} stroke={tone.limit} strokeWidth="3.4" /><Mark x={x(6) - 8} y={22} anchor="end">what we know</Mark><Mark x={x(6) + 8} y={22} anchor="start">what we expect</Mark><Mark x={x(7) + 8} y={104} anchor="start">day left</Mark><DayAxis x={x} y={148} days={[0, 2, 4, 6, 8]} title="Day" /></>;
}

function BaselineAndForecast() {
  const x = d => 40 + (d - 2) * 30.5;
  return <>{['C', 'D', 'E', 'F', 'G'].map((id, k) => { const y = 18 + k * 34; const now = status.forecast.get(id); const was = baseline[id]; return <g key={id}><Label x={20} y={y + 20} size={16}>{id}</Label><rect x={x(was.earlyStart)} y={y} width={x(was.earlyFinish) - x(was.earlyStart)} height="11" fill="none" stroke={tone.plan} strokeWidth="1.8" strokeDasharray="4 3" /><rect x={x(now.start)} y={y + 13} width={x(now.finish) - x(now.start)} height="14" fill={toneOf[id]} fillOpacity=".45" stroke={toneOf[id]} strokeWidth="1.6" /></g>; })}<path d={`M${x(6)} 10V190`} stroke={tone.limit} strokeWidth="2.8" strokeDasharray="7 4" /><DayAxis x={x} y={194} days={[2, 4, 6, 8, 10, 12, 13].filter(d => d < 13)} /></>;
}

function ThreeRecords() {
  const card = (x, id, title, lines, ok) => <g><Sheet x={x} y={28} w={116} h={96} title={title} tone={toneOf[id]}>{lines.map((line, k) => <Mark key={line} x={x + 10} y={72 + k * 18} anchor="start">{line}</Mark>)}</Sheet>{ok ? <Tick x={x + 58} y={148} size={10} /> : <Unknown x={x + 58} y={148} r={12} />}</g>;
  return <>{card(12, 'A', 'A', ['plan signed', 'on day 2'], true)}{card(142, 'B', 'B', ['build record', 'on day 6'], true)}{card(272, 'C', 'C', ['no record yet', '1 day to go'], false)}</>;
}

function DriverChanges() {
  const x = d => 28 + (d - 5) * 66;
  const row = (y, title, e) => <g><Mark x={14} y={y - 10} anchor="start">{title}</Mark><path d={`M${x(5)} ${y + 8}H${x(8)}`} stroke={tone.firmware} strokeWidth="4" /><circle cx={x(8)} cy={y + 8} r="9" fill={tone.firmware} /><Mark x={x(5)} y={y - 1 + 26} anchor="start" color={tone.firmware}>D</Mark><path d={`M${x(5)} ${y + 40}H${x(e)}`} stroke={tone.fixture} strokeWidth="4" /><circle cx={x(e)} cy={y + 40} r="9" fill={tone.fixture} /><Mark x={x(5)} y={y + 58} anchor="start" color={tone.fixture}>E</Mark><path d={`M${x(Math.max(8, e))} ${y - 1}V${y + 54}`} stroke={tone.trial} strokeWidth="3" strokeDasharray="6 4" /><Mark x={x(Math.max(8, e)) + 8} y={y + 26} anchor="start">trial starts</Mark></g>;
  return <>{row(40, 'As planned, the firmware comes last', 7)}{row(134, 'Now the fixture comes last', 9)}<DayAxis x={x} y={200} days={[5, 6, 7, 8, 9]} title="Day" /></>;
}

function CreditOnAcceptance() {
  const jar = (x, id, spent) => { const { budget } = activities.find(row => row.id === id); const done = daySixRecords[id].actualFinish !== null; return <g><Mark x={x + 40} y={24}>{id}</Mark><Thousands x={x} y={134} n={budget} color={toneOf[id]} cols={3} size={13} opacity={done ? 0.6 : 0} dash={done ? undefined : '3 2'} /><Thousands x={x + 48} y={134} n={spent} color={tone.late} cols={3} size={13} opacity={0.35} /><Mark x={x + 40} y={154}>{done ? 'accepted' : 'not yet'}</Mark></g>; };
  return <>{jar(26, 'A', 4)}{jar(156, 'B', 13)}{jar(286, 'C', 3)}<path d="M14 135H386" stroke={c.axis} strokeWidth="2" /><rect x="20" y="170" width="11" height="11" fill={tone.start} fillOpacity=".6" stroke={tone.start} /><Mark x={38} y={180} anchor="start">budget that earns credit</Mark><rect x="226" y="170" width="11" height="11" fill={tone.late} fillOpacity=".35" stroke={tone.late} /><Mark x={244} y={180} anchor="start">money spent</Mark></>;
}

function ThreeQuantities() {
  const finishes = [...new Set(Object.values(baseline).map(row => row.earlyFinish))].sort((a, b) => a - b);
  let sum = 0; const steps = [[0, 0]]; for (const day of finishes) { steps.push([day, sum]); sum += Object.values(baseline).filter(row => row.earlyFinish === day).reduce((total, row) => total + row.budget, 0); steps.push([day, sum]); }
  return <FigurePlot x={48} y={34} w={330} h={166} xDomain={[0, 12.6]} yDomain={[0, 54]} xTicks={[0, 2, 4, 6, 8, 10, 12]} yTicks={[0, 10, 20, 30, 40, 50]} xLabel="Working days from the start" yLabel="Thousands of euros">{(px, py) => <><Curve points={steps} px={px} py={py} tone={tone.plan} dash="6 4" width={2.8} /><path d={`M${px(6)} ${py(0)}V${py(50)}`} stroke={tone.limit} strokeWidth="2.4" /><Mark x={px(6)} y={py(50) - 6}>today, day 6</Mark>{[['planned 24', status.planned, tone.plan], ['spent 20', status.actual, tone.late], ['earned 16', status.earned, tone.good]].map(([name, value, color]) => <g key={name}><circle cx={px(6)} cy={py(value)} r="6.5" fill={color} stroke={c.plot} strokeWidth="1.5" /><Mark x={px(6) + 14} y={py(value) + { 'planned 24': -7, 'spent 20': 5, 'earned 16': 17 }[name]} anchor="start" color={color}>{name}</Mark></g>)}</>}</FigurePlot>;
}

function TwoGaps() {
  const x = v => 78 + v * 11.6; const row = (y, name, value, color, dash) => <g><Mark x={14} y={y + 20} anchor="start">{name}</Mark><Strip x={x(0)} y={y} w={x(value) - x(0)} h={30} tone={color} dash={dash} text={'€' + value + 'k'} /></g>;
  return <>{row(30, 'planned', status.planned, tone.plan, '6 4')}{row(84, 'earned', status.earned, tone.good)}{row(138, 'spent', status.actual, tone.late)}<Reach x1={x(16)} y1={72} x2={x(24)} y2={72} tone={tone.start} /><Mark x={x(20)} y={104}>€8k behind</Mark><Mark x={x(20)} y={121}>in work</Mark><Reach x1={x(16)} y1={128} x2={x(20)} y2={128} tone={tone.start} /><Mark x={x(20) + 10} y={150} anchor="start">€4k over</Mark><Mark x={x(20) + 10} y={167} anchor="start">in money</Mark><Guide d={`M${x(16)} 62V174`} /></>;
}

function AddWhatRemains() {
  const x = v => 14 + v * 6.9; let at = status.actual;
  return <><Strip x={x(0)} y={40} w={x(20) - x(0)} h={38} tone={tone.late} text="spent 20" />{['C', 'D', 'E', 'F', 'G'].map(id => { const cost = daySixRecords[id].remainingCost; const from = at; at += cost; return <Strip key={id} x={x(from)} y={40} w={x(at) - x(from)} h={38} tone={toneOf[id]} text={cost < 5 ? '4' : `${id} ${cost}`} />; })}<path d={`M${x(50)} 28V104`} stroke={tone.plan} strokeWidth="3" strokeDasharray="6 4" /><Mark x={x(50)} y={22} anchor="end">approved budget 50</Mark><path d={`M${x(20)} 90v8H${x(51)}v-8`} fill="none" stroke={tone.frame} strokeWidth="2" /><Mark x={x(34)} y={118}>ask each owner again: 31</Mark><Mark x={x(0)} y={148} anchor="start">20 + 31 = 51 thousand euros</Mark></>;
}

function TwoPurses() {
  return <><Mark x={100} y={22}>Approved</Mark><Thousands x={42} y={146} n={50} color={tone.plan} cols={10} size={12} dash="3 2" opacity={0.05} /><Mark x={100} y={168}>budget €50k</Mark><path d="M200 12V178" stroke={c.grid} strokeWidth="2" /><Mark x={300} y={22}>Expected</Mark><Thousands x={242} y={146} n={20} color={tone.late} cols={10} size={12} /><Thousands x={242} y={122} n={31} color={tone.trial} cols={10} size={12} /><Mark x={300} y={168}>€20k spent + €31k to come</Mark></>;
}

function TwoWaysAhead() {
  return <FigurePlot x={48} y={34} w={300} h={166} xDomain={[0, 53]} yDomain={[0, 68]} xTicks={[0, 16, 50]} yTicks={[0, 20, 51, 62.5]} xLabel="Budgeted work accepted, thousands of euros" yLabel="Money spent, thousands of euros">{(px, py) => <><Curve points={[[0, 0], [50, 50]]} px={px} py={py} tone={tone.plan} dash="6 4" /><Curve points={[[0, 0], [4, 4], [16, 17], [16, 20]]} px={px} py={py} tone={tone.late} width={3} /><Curve points={[[16, 20], [50, 62.5]]} px={px} py={py} tone={tone.limit} width={3} /><Curve points={[[16, 20], [50, 51]]} px={px} py={py} tone={tone.good} width={3} /><circle cx={px(16)} cy={py(20)} r="6" fill={tone.late} /><Mark x={px(13)} y={py(20) - 8} anchor="end">today</Mark><Mark x={px(31)} y={py(45)} anchor="end" color={tone.limit}>every task runs over too</Mark><Mark x={px(35)} y={py(24)} anchor="start" color={tone.good}>owners’ own</Mark><Mark x={px(35)} y={py(24) + 17} anchor="start" color={tone.good}>new estimates</Mark></>}</FigurePlot>;
}

export default {
  'why-evidence-changes-a-forecast': [198, PlanAndPrediction], 'one-cutoff': [196, OneCutoff],
  'three-records': [166, ThreeRecords], 'status-a-baseline': [242, BaselineAndForecast], 'driver-changes': [246, DriverChanges],
  'credit-on-acceptance': [190, CreditOnAcceptance], 'measure-earned-value': [246, ThreeQuantities], 'two-gaps': [182, TwoGaps],
  'two-purses': [182, TwoPurses], 'forecast-cost-to-complete': [160, AddWhatRemains], 'two-ways-ahead': [246, TwoWaysAhead],
};
