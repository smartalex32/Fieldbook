import React from 'react';
import { cohorts, summarizeCohort } from '../labs/turnaround-model.js';
import { Arrow, c, Dots, FigurePlot, Guide, Mark, MixBlocks, Note, Requests, Rule, Status, tone, work } from './parts.jsx';

const { baseline, mix, pilot } = cohorts;
const percent = value => (value * 100).toFixed(1) + '%';

function WeekOfEasyWork() {
  const x = hours => 88 + hours * 5.6;
  const week = (y, name, fast, slow) => <g><Mark x={12} y={y + 5} anchor="start">{name}</Mark><path d={`M${x(0)} ${y}H${x(50)}`} stroke={c.grid} strokeWidth="1.6" />{Array.from({ length: fast }, (_, index) => <circle key={index} cx={x(6 + index % 3 * 3)} cy={y - 15 + Math.floor(index / 3) * 15} r="5.5" fill={work.routine} />)}{Array.from({ length: slow }, (_, index) => <circle key={index} cx={x(38 + index % 3 * 3)} cy={y - 15 + Math.floor(index / 3) * 15} r="5.5" fill={work.elevated} />)}</g>;
  return <><Guide d={`M${x(24)} 20V160`} color={tone.limit} width={2.4} /><Mark x={x(24)} y={14} color={tone.limit}>one day</Mark>{week(52, 'week 1', 3, 7)}{week(122, 'week 2', 7, 3)}<Mark x={x(9)} y={178} color={work.routine}>wording</Mark><Mark x={x(41)} y={178} color={work.elevated}>calculations</Mark></>;
}

function OpenAtTheCutOff() {
  const x = hour => 96 + hour * 3.9;
  const row = (y, name, from, to, open, verdict, color, end) => <g><Mark x={12} y={y + 5} anchor="start">{name}</Mark><path d={`M${x(from)} ${y}H${x(to)}`} stroke={color} strokeWidth="9" strokeOpacity=".45" />{!open && <circle cx={x(to)} cy={y} r="6" fill={color} />}<Guide d={`M${x(from + 24)} ${y - 13}V${y + 13}`} color={tone.limit} width={2} /><Mark x={end ? x(to) - 8 : x(from)} y={y + 28} anchor={end ? 'end' : 'start'} color={end ? c.muted : color}>{verdict}</Mark></g>;
  return <><path d={`M${x(66)} 18V170`} stroke={c.ink} strokeWidth="2.4" /><Mark x={x(66)} y={13}>report is made</Mark>{row(40, 'request 1', 0, 18, false, 'met the target', tone.proof)}{row(98, 'request 2', 20, 66, true, 'still open, already late', tone.fault)}{row(156, 'request 3', 50, 66, true, 'still open, too early to tell', c.axis, true)}</>;
}

function WhereTheClockStarts() {
  const x = hour => 24 + hour * 3.5;
  return <><path d={`M${x(96)} 66H${x(100)}`} stroke={c.axis} strokeWidth="2" /><rect x={x(0)} y="54" width={x(96) - x(0)} height="24" fill={tone.limit} fillOpacity=".3" stroke={tone.limit} strokeWidth="1.8" /><Mark x={x(48)} y={71} halo="none">waiting for review</Mark>{[[0, 'ready', 'start'], [96, 'merge', 'middle'], [100, 'release', 'middle']].map(([hour, name]) => hour === 100 ? null : <g key={name}><circle cx={x(hour)} cy="66" r="6" fill={tone.work} /><Mark x={x(hour)} y={42} anchor={hour ? 'end' : 'start'}>{name}</Mark></g>)}<circle cx={x(100)} cy="66" r="6" fill={tone.proof} /><path d={`M${x(0)} 94V102H${x(100)}V94`} fill="none" stroke={tone.proof} strokeWidth="2.2" /><Mark x={x(50)} y={122} color={tone.proof}>from ready to release: four days</Mark><path d={`M${x(96)} 30V22H${x(100)}V30`} fill="none" stroke={tone.fault} strokeWidth="2.2" /><Mark x={x(94)} y={20} anchor="end" color={tone.fault}>from merge to release: minutes</Mark></>;
}

const waits = [6, 9, 11, 14, 16, 19, 22, 28, 34];
function TenRequests() {
  const x = hour => 74 + hour * 8.2;
  const row = (index, hours, open) => { const y = 34 + index * 15; const late = hours > 24; const pending = open && !late; const color = pending ? c.axis : late ? tone.fault : tone.proof; return <g key={index}><path d={`M${x(0)} ${y}H${x(hours)}`} stroke={color} strokeWidth="7" strokeOpacity=".5" strokeDasharray={pending ? '4 3' : undefined} />{!open && <circle cx={x(hours)} cy={y} r="4.5" fill={color} />}{open && <Mark x={x(hours) + 8} y={y + 5} anchor="start" color={color}>{late ? 'open' : 'too early to tell'}</Mark>}</g>; };
  return <><Guide d={`M${x(24)} 22V204`} color={tone.limit} width={2.4} /><Mark x={x(24)} y={15} color={tone.limit}>24 h</Mark>{waits.map((hours, index) => row(index, hours, false))}{row(9, 30, true)}{row(11, 6, true)}<Mark x={12} y={83} anchor="start" color={tone.proof}>on time</Mark><Mark x={12} y={100} anchor="start" color={tone.proof}>7</Mark><Mark x={12} y={151} anchor="start" color={tone.fault}>late</Mark><Mark x={12} y={168} anchor="start" color={tone.fault}>3</Mark><Mark x={200} y={228} mono>7 ÷ 10 = 70%</Mark></>;
}

function SevenDaysLater() {
  const x = day => 60 + day * 17;
  const today = 16;
  return <><path d={`M${x(today)} 18V160`} stroke={c.ink} strokeWidth="2.4" /><Mark x={x(today)} y={13}>today</Mark>{[2, 5, 8.5, 10, 11, 12.5, 14, 15].map((day, index) => { const y = 32 + index * 17; const full = day + 7 <= today; const color = full ? tone.proof : tone.limit; return <g key={day}><path d={`M${x(day)} ${y}H${x(Math.min(day + 7, today))}`} stroke={color} strokeWidth="8" strokeOpacity=".45" /><circle cx={x(day)} cy={y} r="5" fill={color} />{full ? <Mark x={40} y={y + 5}>{index + 1}</Mark> : <path d={`M${x(today)} ${y}H${Math.min(x(day + 7), 388)}`} stroke={color} strokeWidth="1.8" strokeDasharray="4 3" />}</g>; })}<Mark x={12} y={184} anchor="start" color={tone.proof}>3 watched for seven days</Mark><Mark x={388} y={184} anchor="end" color={tone.limit}>5 not yet</Mark></>;
}

function PoolTheCounts() {
  return <><Mark x={12} y={22} anchor="start" color={work.routine}>routine: 9 of 10</Mark><Requests x={12} y={32} count={10} on={9} color={work.routine} /><Mark x={12} y={76} anchor="start" color={work.elevated}>elevated: 10 of 20</Mark><Requests x={12} y={86} count={20} on={10} color={work.elevated} /><path d="M196 22V122" stroke={c.line} /><Mark x={212} y={36} anchor="start">count them all</Mark><Mark x={212} y={56} anchor="start" mono color={tone.proof}>19 ÷ 30 = 63.3%</Mark><Mark x={212} y={92} anchor="start">average the rates</Mark><Mark x={212} y={112} anchor="start" mono color={tone.fault}>(90 + 50) ÷ 2 = 70%</Mark><Note x={12} y={146} anchor="start">Filled squares were released on time.</Note></>;
}

function SameWidths() {
  const block = (x, cohort, name, total) => { const { routineRate, elevatedRate } = summarizeCohort(cohort); return <g><Mark x={x + 78} y={20} weight={700}>{name}</Mark><MixBlocks x={x} y={30} w={156} h={92} share={1 / 3} routine={routineRate} elevated={elevatedRate} /><Mark x={x + 26} y={112} halo="none">{Math.round(routineRate * 100)}</Mark><Mark x={x + 104} y={112} halo="none">{Math.round(elevatedRate * 100)}</Mark><Mark x={x + 78} y={144} mono>{total}</Mark></g>; };
  return <>{block(16, baseline, 'baseline', percent(summarizeCohort(baseline).fixedMixRate))}{block(228, pilot, 'pilot', percent(summarizeCohort(pilot).fixedMixRate))}<Note x={200} y={168}>One third routine and two thirds elevated in both.</Note></>;
}

function OnlyTheWidthsMove() {
  const block = (x, cohort, name) => { const { onTime, total, pooledRate } = summarizeCohort(cohort); const share = cohort.routine.eligible / total; const split = 156 * share; return <g><Mark x={x + 78} y={20} weight={700}>{name}</Mark><MixBlocks x={x} y={30} w={156} h={100} share={share} routine={0.9} elevated={0.5} /><Mark x={x + split / 2} y={104} halo="none">90</Mark><Mark x={x + (156 + split) / 2} y={104} halo="none">50</Mark><Note x={x + split / 2} y={121} halo="none">{cohort.routine.eligible}</Note><Note x={x + (156 + split) / 2} y={121} halo="none">{cohort.elevated.eligible}</Note><Guide d={`M${x} ${130 - 100 * pooledRate}H${x + 156}`} color={tone.fault} width={2.8} /><Mark x={x + 78} y={152} mono color={tone.fault}>{`${onTime} of ${total} = ${percent(pooledRate)}`}</Mark></g>; };
  return <>{block(16, baseline, 'baseline')}{block(228, mix, 'more easy work')}<Mark x={16} y={180} anchor="start" color={work.routine}>blue: routine</Mark><Mark x={136} y={180} anchor="start" color={work.elevated}>violet: elevated</Mark></>;
}

function TwoWaysToCompare() {
  const values = [baseline, mix, pilot].map(cohort => summarizeCohort(cohort));
  return <FigurePlot x={48} y={26} w={330} h={140} xDomain={[0, 3]} yDomain={[50, 100]} xTicks={[[0.5, 'baseline'], [1.5, 'mix only'], [2.5, 'pilot']]} yTicks={[[50, '50%'], [75, '75%'], [100, '100%']]} yLabel="released within a day">{(px, py) => <>
    {[['pooledRate', tone.fault, -12], ['fixedMixRate', tone.proof, 21]].map(([key, color, shift]) => <g key={key}><path d={`M${values.map((value, index) => `${px(index + 0.5)} ${py(value[key] * 100)}`).join('L')}`} fill="none" stroke={color} strokeWidth="2" strokeDasharray={key === 'pooledRate' ? '5 4' : undefined} />{values.map((value, index) => <g key={index}><circle cx={px(index + 0.5)} cy={py(value[key] * 100)} r="6" fill={key === 'pooledRate' ? c.plot : color} stroke={color} strokeWidth="2.4" />{(index > 0 || key === 'fixedMixRate') && <Mark x={px(index + 0.5)} y={py(value[key] * 100) + shift} color={color} mono>{(value[key] * 100).toFixed(1)}</Mark>}</g>)}</g>)}
    <Mark x={px(1.42)} y={py(93)} anchor="end" color={tone.fault}>as counted</Mark><Mark x={px(2.95)} y={py(56)} anchor="end" color={tone.proof}>same mix each time</Mark>
  </>}</FigurePlot>;
}

function FasterAndMoreRework() {
  const x = share => 150 + (share - 40) * 3.5;
  const row = (y, name, before, after, color) => <g><Mark x={12} y={y + 5} anchor="start">{name}</Mark><path d={`M${x(before)} ${y}H${x(after)}`} stroke={color} strokeWidth="3" /><circle cx={x(before)} cy={y} r="6" fill={c.plot} stroke={color} strokeWidth="2.4" /><circle cx={x(after)} cy={y} r="7" fill={color} /><Mark x={x(before) - 12} y={y + 5} anchor="end" mono>{before}</Mark><Mark x={x(after) + 13} y={y + 5} anchor="start" mono>{after + '%'}</Mark></g>;
  return <>{row(24, 'routine', 90, 95, work.routine)}{row(56, 'elevated', 50, 70, work.elevated)}<path d={`M${x(40)} 80H${x(100)}M${x(40)} 75V85M${x(100)} 75V85`} stroke={c.axis} strokeWidth="1.8" /><Note x={x(40)} y={101} mono>40%</Note><Note x={(x(40) + x(100)) / 2} y={101}>released within a day</Note><Note x={x(100)} y={101} mono>100%</Note><Note x={12} y={126} anchor="start">open mark: baseline, filled mark: pilot</Note><Rule y={140} /><Mark x={12} y={168} anchor="start">needed rework</Mark>{[[3, 160, 'baseline'], [4, 280, 'pilot']].map(([count, start, name]) => <g key={name}>{Array.from({ length: count }, (_, index) => <rect key={index} x={start + index * 19} y="155" width="15" height="15" rx="2" fill={tone.fault} fillOpacity=".6" stroke={tone.fault} />)}<Note x={start} y={190} anchor="start">{name}</Note></g>)}</>;
}

export default {
  'ask-what-changed': [186, WeekOfEasyWork],
  'open-at-the-cut-off': [198, OpenAtTheCutOff],
  'where-the-clock-starts': [132, WhereTheClockStarts],
  'define-a-useful-measure': [238, TenRequests],
  'seven-days-later': [194, SevenDaysLater],
  'read-counts-before-percentages': [156, PoolTheCounts],
  'same-widths': [178, SameWidths],
  'compare-process-performance': [190, OnlyTheWidthsMove],
  'two-ways-to-compare': [200, TwoWaysToCompare],
  'faster-and-more-rework': [200, FasterAndMoreRework],
};
