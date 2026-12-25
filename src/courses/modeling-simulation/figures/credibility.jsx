import React from 'react';
import { Arrow, Block, c, Cross, Curve, Dots, FigurePlot, Guide, Line, Mark, Note, samples, Span, show, Tick } from '../../../components/lab/ModelParts.jsx';
import { compareIntake, intakeExperiment, intakeTrace, simulateIntake, tankReadings, tankVolume } from '../labs/models.js';
import { Bay, tone, Truck, TruckRow } from './parts.jsx';

const { trucks } = simulateIntake(intakeTrace.arrivals, intakeTrace.durations, 1);
const byHand = [0, 80, 125, 165];

function CheckTheTrace() {
  const x = time => 30 + time * 1.46;
  return <>
    <Mark x={12} y={20} anchor="start">Program: bars. Hand trace: triangles.</Mark>
    {trucks.map((truck, k) => <g key={k}><Mark x={20} y={49 + 30 * k} anchor="end" mono>{k + 1}</Mark><TruckRow truck={truck} x={x} y={36 + 30 * k} label={false} /><path d={`M${x(byHand[k])} ${35 + 30 * k}l-6 -8h12Z`} fill={c.ink} />
      <Tick x={360} y={44 + 30 * k} /></g>)}
    <Line d={`M${x(0)} 158H${x(200)}`} width={1.5} />{[0, 50, 100, 150, 200].map(time => <Mark key={time} x={x(time)} y={176} color={c.muted} mono>{time}</Mark>)}<Note x={176} y={196}>Time (s)</Note><Mark x={360} y={176}>agree</Mark>
  </>;
}

const times = [0, 25, 50, 75, 100, 125, 150, 175, 200];
const readings = tankReadings(100, times);
function CompareWithReality() {
  const gap = readings.map(([time, volume]) => [time, Math.abs(volume - tankVolume(time))]).reduce((a, b) => b[1] > a[1] ? b : a);
  return <FigurePlot x={48} y={34} w={336} h={164} xDomain={[0, 205]} yDomain={[0, 104]} xTicks={[0, 50, 100, 150, 200]} yTicks={[0, 50, 100]} xLabel="Time (s)" yLabel="Volume (m³)">{(px, py) => <>
    <Curve points={samples(time => tankVolume(time), 0, 200)} px={px} py={py} tone={tone.estimate} dash="7 4" width={2.6} /><Dots points={readings.map(([time, volume]) => [px(time), py(volume)])} color={tone.water} />
    <Span x1={px(gap[0])} y1={py(tankVolume(gap[0]))} x2={px(gap[0])} y2={py(readings.find(([time]) => time === gap[0])[1])} color={tone.limit} /><Mark x={px(gap[0]) + 8} y={py(tankVolume(gap[0])) - 8} anchor="start" color={tone.limit}>{`gap ${show(gap[1], 1)} m³`}</Mark>
    <Mark x={px(44)} y={py(88)} anchor="start" color={tone.estimate}>dashed: the model</Mark><Mark x={px(18)} y={py(16)} anchor="start" color={tone.water}>dots: readings</Mark></>}</FigurePlot>;
}

function Domain() {
  const tested = [[26, 86], [44, 104], [60, 78], [82, 96], [98, 82], [120, 104], [52, 118], [104, 120]];
  return <>
    <path d="M60 24V178H384" fill="none" stroke={c.axis} strokeWidth="1.6" /><Mark x={52} y={60} anchor="end">2 bays</Mark><Mark x={52} y={140} anchor="end">1 bay</Mark><Mark x={140} y={198}>dry mornings</Mark><Mark x={300} y={198}>wet mornings</Mark>
    <rect x="72" y="100" width="142" height="66" rx="8" fill={tone.two} fillOpacity=".12" stroke={tone.two} strokeWidth="2" /><Dots points={tested.map(([x, y]) => [58 + x, y * 0.95 + 34])} color={tone.two} r={3.6} /><Mark x={143} y={92} color={tone.two}>checked against waits</Mark>
    <circle cx="300" cy="58" r="8" fill="none" stroke={tone.limit} strokeWidth="2.4" /><Cross x={300} y={58} size={4} /><Mark x={300} y={38} color={tone.limit}>proposed use</Mark><Guide d="M216 98L290 64" color={tone.limit} /><Mark x={318} y={106}>no evidence here</Mark>
  </>;
}

const cases = [[60, 'one bay, 60 s', 'oneCount'], [45, 'one bay, 45 s', 'oneCount'], [60, 'two bays, 60 s', 'twoCount'], [45, 'two bays, 45 s', 'twoCount']]
  .map(([arrivalSpacing, name, key]) => [name, compareIntake({ ...intakeExperiment, arrivalSpacing, replications: 256 })[key], key === 'oneCount' ? tone.one : tone.two]);
function RuleApplied() {
  const x = share => 116 + 260 * share;
  return <><rect x={x(0.4)} y="30" width={x(1) - x(0.4)} height="140" fill={tone.limit} fillOpacity=".07" /><Guide d={`M${x(0.4)} 30V170`} color={tone.limit} width={2.2} dash="7 4" /><Mark x={x(0.4) + 8} y={22} anchor="start" color={tone.limit}>breaks the 40% rule</Mark>
    {cases.map(([name, count, color], k) => { const share = count / 256; const doubt = Math.sqrt(share * (1 - share) / 255); const y = 40 + 34 * k; return <g key={name}><Mark x={108} y={y + 14} anchor="end">{name}</Mark>
      {count > 0 ? <Block x={x(0)} y={y} w={x(share) - x(0)} h={20} color={color} /> : <Line d={`M${x(0)} ${y}V${y + 20}`} color={color} width={3} />}{count > 0 && <Line d={`M${x(share - doubt)} ${y + 10}H${x(share + doubt)}M${x(share - doubt)} ${y + 5}V${y + 15}M${x(share + doubt)} ${y + 5}V${y + 15}`} color={c.ink} width={1.8} />}
      <Mark x={388} y={y + 15} anchor="end" mono>{`${count}/256`}</Mark></g>; })}
    {[0, 0.4, 1].map(share => <Mark key={share} x={x(share)} y={190} color={c.muted} mono>{`${100 * share}%`}</Mark>)}<Note x={246} y={210}>Waves with a wait over 60 s</Note></>;
}

const record = [
  ['as reported', {}], ['seed 2027', { seed: 2027 }], ['long jobs 30%', { longProbability: 0.3 }], ['gap 55 s', { arrivalSpacing: 55 }],
].map(([name, change]) => [name, compareIntake({ ...intakeExperiment, replications: 256, ...change }).oneCount]);
function WhatTheRecordFixes() {
  return <><Mark x={12} y={20} anchor="start">One-bay waves over the limit, out of 256</Mark>{record.map(([name, count], k) => { const y = 34 + 36 * k; return <g key={name}><Mark x={112} y={y + 17} anchor="end">{name}</Mark><Block x={122} y={y} w={count * 1.7} h={24} color={k ? c.axis : tone.one} dash={k ? '5 3' : undefined} /><Mark x={132} y={y + 17} anchor="start" mono>{count}</Mark></g>; })}<Guide d={`M${122 + record[0][1] * 1.7} 28V178`} color={tone.one} /></>;
}

function NextEvidence() {
  return <>
    <rect x="12" y="34" width="176" height="112" rx="10" fill={tone.one} fillOpacity=".04" stroke={tone.one} strokeWidth="1.8" strokeDasharray="6 4" /><Mark x={100} y={24} color={tone.one}>tested in the model</Mark>
    <Bay x={56} y={122} w={62} h={46} name="bay 1"><Truck x={54} y={122} color={tone.one} /></Bay><Bay x={142} y={122} w={62} h={46} name="bay 2" color={tone.two}><Truck x={140} y={122} color={tone.two} /></Bay><Line d="M20 122H180" />
    <Mark x={300} y={24} color={tone.limit}>not tested</Mark><rect x="248" y="112" width="104" height="10" fill={tone.limit} fillOpacity=".14" stroke={tone.limit} strokeWidth="2" strokeDasharray="5 3" /><path d="M352 112V78M344 78H360V66H344Z" fill="none" stroke={tone.limit} strokeWidth="2" /><Mark x={300} y={52}>one shared scale</Mark><Truck x={294} y={112} color={c.muted} />
    <Arrow x1={188} y1={98} x2={236} y2={98} color={c.muted} dashed="4 3" /><Mark x={200} y={172}>Next evidence: time real trucks at the scale</Mark><Note x={200} y={192}>If both bays wait for it, two bays may not help</Note>
  </>;
}

export default {
  'check-the-trace': [204, CheckTheTrace],
  'compare-with-readings': [244, CompareWithReality],
  'evidence-domain': [208, Domain],
  'rule-applied': [218, RuleApplied],
  'what-the-record-fixes': [184, WhatTheRecordFixes],
  'next-evidence': [202, NextEvidence],
};
