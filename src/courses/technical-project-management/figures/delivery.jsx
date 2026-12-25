import React from 'react';
import { Activity, Arrow, c, Colleague, Cross, DayAxis, FigurePlot, Fixture, Guide, Label, Logger, Mark, Scribble, Sheet, Strip, Text, Tick, tone, Unknown } from './parts.jsx';

function DemoAndRelease() {
  return <><Mark x={96} y={22}>A demonstration</Mark><rect x="44" y="38" width="104" height="66" rx="5" fill={tone.firmware} fillOpacity=".08" stroke={tone.firmware} strokeWidth="2" /><Scribble x={56} y={58} w={80} widths={[1, 0.7, 0.9]} /><Text x={96} y={130} lines={['“Put the time first.”', 'cheap to change today']} /><path d="M200 12V178" stroke={c.grid} strokeWidth="2" /><Mark x={300} y={22}>A release</Mark>{[['the whole installation', 52], ['a practised handoff', 88], ['a person who may say yes', 124]].map(([name, y]) => <g key={name}><Tick x={222} y={y - 5} size={7} /><Mark x={238} y={y} anchor="start">{name}</Mark></g>)}<Text x={300} y={156} lines={['people will rely on it', 'tomorrow']} /></>;
}

function ForkInTheDays() {
  const x = d => 30 + (d - 6) * 48;
  return <><path d={`M${x(6)} 90H${x(7)}`} stroke={tone.start} strokeWidth="4" /><path d={`M${x(7)} 90C${x(7.6)} 90 ${x(7.4)} 50 ${x(8)} 50H${x(12)}`} fill="none" stroke={tone.good} strokeWidth="4" strokeDasharray="8 5" /><path d={`M${x(7)} 90C${x(7.6)} 90 ${x(7.4)} 130 ${x(8)} 130H${x(13)}`} fill="none" stroke={tone.late} strokeWidth="4" /><circle cx={x(7)} cy="90" r="9" fill={c.plot} stroke={tone.limit} strokeWidth="3" /><Mark x={x(8)} y={95} anchor="start">the sponsor decides by here</Mark><path d={`M${x(12)} 40v20M${x(13)} 120v20`} stroke={tone.start} strokeWidth="4" /><Mark x={x(8)} y={38} anchor="start">recover, if help is free</Mark><Mark x={x(8)} y={118} anchor="start">carry on as we are</Mark><DayAxis x={x} y={158} days={[6, 7, 8, 9, 10, 11, 12, 13]} title="Day" /></>;
}

function BookEarly() {
  return <>{Array.from({ length: 12 }, (_, d) => { const [x, y] = [22 + (d % 6) * 60, 34 + Math.floor(d / 6) * 56]; const trial = d >= 8 && d < 11; return <g key={d}><rect x={x} y={y} width="54" height="48" rx="3" fill={trial ? tone.trial : tone.plan} fillOpacity={trial ? 0.22 : 0.04} stroke={trial ? tone.trial : tone.frame} strokeWidth={trial ? 2.4 : 1.3} /><Label x={x + 8} y={y + 17} anchor="start" size={13} mono weight={500} tone={c.muted}>{d + 1}</Label>{trial && <Mark x={x + 27} y={y + 38}>booked</Mark>}</g>; })}<Mark x={22} y={22} anchor="start">Twelve working days</Mark><Guide d="M229 142V158" tone={tone.trial} /><Mark x={229} y={174}>one station, one witness, three days</Mark></>;
}

function SmallLoops() {
  const loop = (cx, y, name) => <g><path d={`M${cx - 30} ${y}a30 30 0 1 1 12 24`} fill="none" stroke={tone.good} strokeWidth="3" /><path d={`M${cx - 24} ${y + 17}l4 13 10-9Z`} fill={tone.good} /><Text x={cx} y={y - 2} lines={name} /></g>;
  return <>{loop(66, 92, ['time', 'first'])}{loop(198, 74, ['add', 'units'])}{loop(330, 56, ['match', 'the log'])}<Arrow x1={104} y1={84} x2={158} y2={78} color={c.muted} /><Arrow x1={236} y1={66} x2={290} y2={60} color={c.muted} /><Mark x={66} y={140}>build a little</Mark><Mark x={198} y={140}>show the operator</Mark><Mark x={330} y={140}>choose what is next</Mark></>;
}

function LoopsMeetThePlan() {
  const x = d => 30 + d * 28;
  return <>{[0, 1, 2].map(k => <path key={k} d={`M${x(1.2 + k * 1.7)} 62a14 14 0 1 1 6 11`} fill="none" stroke={tone.good} strokeWidth="2.8" />)}<Mark x={x(0)} y={30} anchor="start">export work, in small loops</Mark><Arrow x1={x(5.8)} y1={62} x2={x(7.3)} y2={62} color={tone.good} /><Sheet x={x(7.4)} y={40} w={64} h={44} tone={tone.good}><Mark x={x(7.4) + 10} y={62} anchor="start">export</Mark><Mark x={x(7.4) + 10} y={78} anchor="start">v1</Mark></Sheet><Activity id="D" x={x} y={114} from={0} to={8} text="planned work" color={tone.firmware} /><Activity id="F" x={x} y={114} from={8} to={11} text="trial" /><path d={`M${x(8)} 88V112`} stroke={tone.limit} strokeWidth="4" /><Mark x={x(10) + 8} y={62} anchor="start">agreed day,</Mark><Mark x={x(10) + 8} y={79} anchor="start">agreed form</Mark><DayAxis x={x} y={150} days={[0, 2, 4, 6, 8, 10, 12]} title="Day" /></>;
}

function ThreeStates() {
  const box = (cx, color, dash, extra) => <g><path d={`M${cx - 34} 56h68v46h-68Z`} fill={color} fillOpacity={dash ? 0 : 0.14} stroke={color} strokeWidth="2.2" strokeDasharray={dash} />{extra}</g>;
  return <>{box(68, tone.plan, '6 4', null)}<Mark x={68} y={130}>planned</Mark><Text x={68} y={150} lines={['someone said', 'it will come']} tone={c.muted} />{box(200, tone.fixture, undefined, <path d="M166 74H234M200 56V74" stroke={tone.fixture} strokeWidth="2" />)}<Mark x={200} y={130}>received</Mark><Text x={200} y={150} lines={['it is here,', 'still closed']} tone={c.muted} />{box(332, tone.good, undefined, <><path d="M298 56l-14 -16M366 56l14 -16" stroke={tone.good} strokeWidth="2.4" /><Fixture x={332} y={72} s={0.62} /></>)}<Mark x={332} y={130}>accepted</Mark><Text x={332} y={150} lines={['opened, checked,', 'and the right one']} tone={c.muted} /><Tick x={382} y={96} size={8} /><Arrow x1={110} y1={80} x2={158} y2={80} color={c.muted} /><Arrow x1={242} y1={80} x2={290} y2={80} color={c.muted} /></>;
}

function WrongVersion() {
  const row = (y, name, tested, installed) => { const ok = tested === installed; return <g><Mark x={14} y={y + 5} anchor="start">{name}</Mark>{[[150, tested], [262, installed]].map(([x, v]) => <g key={x}><rect x={x - 28} y={y - 16} width="56" height="32" rx="4" fill={ok ? tone.good : tone.late} fillOpacity=".14" stroke={ok ? tone.good : tone.late} strokeWidth="2" /><Label x={x} y={y + 6} size={15} mono>{v}</Label></g>)}<path d={`M182 ${y - 4}H230M182 ${y + 4}H230`} stroke={ok ? tone.good : tone.late} strokeWidth="2.4" strokeDasharray={ok ? undefined : '4 4'} />{ok ? <Tick x={330} y={y} size={9} /> : <Cross x={330} y={y} size={8} />}</g>; };
  return <><Mark x={150} y={22}>tested</Mark><Mark x={262} y={22}>on site</Mark>{row(54, 'interface', 'v1', 'v1')}{row(98, 'firmware', 'v1', 'v1')}{row(142, 'fixture', 'v1', 'v2')}<Mark x={200} y={184}>one mismatch holds the gate</Mark></>;
}

function OldWayStillWorks() {
  return <><path d="M20 92H118" stroke={tone.start} strokeWidth="5" /><path d="M118 92C160 92 160 46 204 46H290" fill="none" stroke={tone.late} strokeWidth="4" strokeDasharray="8 5" /><path d="M118 92C160 92 160 136 204 136H290" fill="none" stroke={tone.good} strokeWidth="5" /><Logger x={320} y={46} s={0.8} color={tone.late} /><Cross x={250} y={46} size={9} /><Sheet x={300} y={112} w={48} h={52} tone={tone.good}><Scribble x={307} y={132} w={32} widths={[1, 0.8]} /></Sheet><Mark x={20} y={76} anchor="start">cold room</Mark><Mark x={228} y={26} anchor="middle">export fails</Mark><Mark x={214} y={164}>checks by hand go on</Mark><circle cx="118" cy="92" r="8" fill={c.plot} stroke={tone.start} strokeWidth="3" /></>;
}

function AlreadyAndMaybe() {
  return <><Mark x={96} y={22}>An issue: it has happened</Mark><Fixture x={96} y={78} s={1.2} /><path d="M104 56l-10 16 12 8-10 18" fill="none" stroke={tone.late} strokeWidth="3.4" /><Text x={96} y={136} lines={['the alignment is wrong,', 'one day to finish C']} /><path d="M200 12V166" stroke={c.grid} strokeWidth="2" /><Mark x={302} y={22}>A risk: it may happen</Mark><g opacity=".9"><path d="M262 60h80v44h-80Z" fill="none" stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" /><Label x={302} y={90} size={22} tone={tone.limit}>?</Label></g><Text x={302} y={136} lines={['the second station may', 'not be free by day 7']} /></>;
}

function TwoStations() {
  const x = d => 120 + (d - 6) * 78;
  return <><Mark x={14} y={32} anchor="start">one after</Mark><Mark x={14} y={49} anchor="start">the other</Mark><Activity id="E" x={x} y={24} from={7} to={8} text="setup 1" /><Activity id="E" x={x} y={24} from={8} to={9} text="setup 2" /><Mark x={14} y={86} anchor="start">side by side</Mark><Activity id="E" x={x} y={68} from={7} to={8} text="setup 1" /><Activity id="E" x={x} y={98} from={7} to={8} text="setup 2" /><Mark x={14} y={152} anchor="start">firmware</Mark><Activity id="D" x={x} y={136} from={6} to={8} text="D" /><path d={`M${x(8)} 60V172`} stroke={tone.good} strokeWidth="3.4" /><path d={`M${x(9)} 16V58`} stroke={tone.late} strokeWidth="3.4" /><Mark x={x(8) + 8} y={90} anchor="start">trial starts</Mark><Mark x={x(8) + 8} y={107} anchor="start">a day sooner</Mark><DayAxis x={x} y={172} days={[6, 7, 8, 9]} title="Day" /></>;
}

function CostAgainstDay() {
  return <FigurePlot x={52} y={36} w={300} h={156} xDomain={[11, 14]} yDomain={[49, 57]} xTicks={[11, 12, 13, 14]} yTicks={[50, 52, 54, 56]} xLabel="Day the pilot finishes" yLabel="Expected cost, thousands of euros">{(px, py) => <><rect x={px(11)} y={py(54)} width={px(12) - px(11)} height={py(49) - py(54)} fill={tone.good} fillOpacity=".12" /><path d={`M${px(11)} ${py(54)}H${px(14)}`} stroke={tone.limit} strokeWidth="2.6" strokeDasharray="7 4" /><path d={`M${px(12)} ${py(57)}V${py(49)}`} stroke={tone.limit} strokeWidth="2.6" strokeDasharray="7 4" /><circle cx={px(13)} cy={py(51)} r="7" fill={tone.late} /><Mark x={px(13)} y={py(51) + 22}>carry on</Mark><rect x={px(12) - 7} y={py(53) - 7} width="14" height="14" fill={tone.good} /><Mark x={px(12) + 14} y={py(53) + 5} anchor="start">second station, €2k</Mark><path d={`M${px(12)} ${py(55) - 9}l9 16h-18Z`} fill={tone.late} /><Mark x={px(12) + 14} y={py(55) + 5} anchor="start">the same at €4k</Mark><Mark x={px(14)} y={py(54) - 7} anchor="end" color={tone.limit}>ceiling 54</Mark></>}</FigurePlot>;
}

export default {
  'why-releases-need-evidence': [190, DemoAndRelease], 'fork-in-the-days': [206, ForkInTheDays],
  'book-early': [184, BookEarly], 'choose-a-delivery-approach': [154, SmallLoops], 'loops-meet-the-plan': [198, LoopsMeetThePlan],
  'wrong-version': [196, WrongVersion], 'build-a-release-gate': [178, ThreeStates], 'old-way-still-works': [178, OldWayStillWorks],
  'already-and-maybe': [166, AlreadyAndMaybe], 'manage-risk-and-plan-recovery': [220, TwoStations], 'cost-against-day': [238, CostAgainstDay],
};
