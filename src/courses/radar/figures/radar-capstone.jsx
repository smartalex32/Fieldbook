import React from 'react';
import { Arrow, Card, c, Cross, Curve, Dots, FigurePlot, Guide, Label, Line, Mark, Note, Tick, tone } from './parts-b.jsx';

const Panel = ({ x, y, w, h, color = tone.frame, dash }) => <rect x={x} y={y} width={w} height={h} rx="6" fill={color} fillOpacity=".1" stroke={color} strokeWidth="1.8" strokeDasharray={dash} />;

function ClaimBoundary() {
  return <><Panel x={112} y={14} w={176} h={140} color={tone.truth} /><Mark x={200} y={38} color={tone.truth}>accepted for</Mark>{['version 2.1', 'clear weather', 'up to 10 km', 'range readings'].map((name, k) => <g key={name}><Tick x={134} y={60 + k * 24} size={5.5} tone={tone.echo} /><Mark x={150} y={65 + k * 24} anchor="start">{name}</Mark></g>)}
    {[[56, 46, 'heavy rain'], [56, 88, 'version 3.0'], [56, 130, '15 km'], [344, 60, 'speed'], [344, 112, 'another site']].map(([x, y, name]) => <Note key={name} x={x} y={y}>{name}</Note>)}<Note x={200} y={178}>outside the box: not decided</Note></>;
}

function MatchedRecords() {
  return <><Card x={10} y={34} w={172} title="Radar under test" color={tone.echo} rows={[['buoy', 'no. 4'], ['time', '10:32:05'], ['range', '3,012 m'], ['settings', 'file 17']]} /><Card x={218} y={34} w={172} title="Survey" color={tone.truth} rows={[['buoy', 'no. 4'], ['time', '10:32:05'], ['range', '3,004 m'], ['method', 'satellite fix']]} />
    {[54, 74].map(y => <Line key={y} d={`M184 ${y}H216`} color={tone.frame} />)}<Line d="M184 94H216" color={tone.truth} width={3} /><Mark x={200} y={154}>8 m apart, and 15 m is allowed</Mark></>;
}

function ThreeFindings() {
  const x = m => 150 + (m - 2980) * 3.4; const rows = [['agrees', 3012, true, 'pass', tone.echo], ['differs', 3034, true, 'failed', tone.fault], ['no reference', 3012, false, 'open', tone.frame]];
  return <><Note x={x(3004)} y={20}>survey ± 15 m</Note>{rows.map(([name, reading, known, result, color], k) => { const y = 34 + k * 46; return <g key={name}><Mark x={10} y={y + 20} anchor="start">{name}</Mark>{known ? <><rect x={x(2989)} y={y} width={x(3019) - x(2989)} height="28" fill={tone.truth} fillOpacity=".15" stroke={tone.truth} strokeWidth="1.8" strokeDasharray="5 4" /><Line d={`M${x(3004)} ${y}V${y + 28}`} color={tone.truth} /></> : <Label x={x(3004) - 18} y={y + 22} size={20} tone={c.muted}>?</Label>}<Dots points={[[x(reading), y + 14]]} r={6} /><Mark x={390} y={y + 20} anchor="end" color={color === tone.frame ? c.ink : color}>{result}</Mark></g>; })}<Note x={200} y={182}>dot: the radar’s reading</Note></>;
}

function FrozenPlan() {
  const steps = [['set pass marks', 12], ['build and tune', 142], ['final test', 272]];
  return <>{steps.map(([name, x], k) => <g key={name}><Panel x={x} y={24} w={116} h={40} color={k === 0 ? tone.truth : tone.frame} /><Note x={x + 58} y={49}>{name}</Note>{k < 2 && <Arrow x1={x + 117} y1={44} x2={x + 129} y2={44} color={tone.frame} head={6} />}</g>)}
    <Panel x={142} y={100} w={116} h={54} color={tone.echo} /><Mark x={200} y={122}>practice scenes</Mark><Note x={200} y={141}>use freely</Note><Arrow x1={200} y1={98} x2={200} y2={68} color={tone.echo} /><Panel x={272} y={100} w={116} h={54} color={tone.sent} dash="6 4" /><Mark x={330} y={122}>locked scenes</Mark><Note x={330} y={141}>open once</Note><Arrow x1={330} y1={98} x2={330} y2={68} color={tone.sent} />
    <Line d="M70 66V178H330V158" color={tone.truth} dash="5 4" width={1.8} /><Mark x={200} y={196} color={tone.truth}>the pass marks do not change</Mark></>;
}

function LateSamples() {
  const x = k => 36 + (k - 1598) * 41; const hump = at => `M${x(at) - 34} 116Q${x(at) - 12} 116 ${x(at)} 44Q${x(at) + 12} 116 ${x(at) + 34} 116`;
  return <><Line d="M14 116H390" width={1.6} />{Array.from({ length: 9 }, (_, k) => 1598 + k).map(k => <g key={k}><Line d={`M${x(k)} 112V120`} width={1.4} />{k % 2 === 0 && <Mark x={x(k)} y={138}>{k.toLocaleString('en-US')}</Mark>}</g>)}<Mark x={200} y={160}>Range cell, each 7.5 m</Mark>
    <Line d={hump(1600)} color={tone.truth} dash="6 4" /><Line d={hump(1604)} color={tone.echo} width={3} /><Mark x={x(1600)} y={34} color={tone.truth}>expected</Mark><Mark x={x(1604)} y={34}>found</Mark><Arrow x1={x(1600) + 14} y1={62} x2={x(1604) - 14} y2={62} color={tone.fault} width={2.6} /><Mark x={x(1602)} y={54} color={tone.fault}>4 cells = 30 m</Mark></>;
}

function SpeedWrap() {
  return <FigurePlot x={52} y={34} w={326} h={164} xDomain={[-45, 45]} yDomain={[-18, 18]} xTicks={[[-30, '−30'], [-15, '−15'], [0, '0'], [15, '15'], [30, '30']]} yTicks={[[-15, '−15'], [0, '0'], [15, '15']]} xLabel="True closing speed (m/s)" yLabel="Reported speed (m/s)">{(px, py) => <>
    {[-30, 0, 30].map(at => <Curve key={at} points={[[at - 15, -15], [at + 15, 15]]} px={px} py={py} tone={at ? tone.fault : tone.echo} dash={at ? '6 4' : undefined} width={2.8} />)}<Guide d={`M${px(20)} ${py(-18)}V${py(-10)}H${px(-45)}`} /><Dots points={[[px(20), py(-10)]]} r={6} color={tone.fault} /><Mark x={px(20) + 11} y={py(-10) + 14} anchor="start">20 becomes −10</Mark></>}</FigurePlot>;
}

function TimeStamp() {
  const row = (y, shown, good) => <g>{[['measured', '10:00:00'], ['tracked', '10:00:00'], ['shown at 10:00:05', shown]].map(([name, value], k) => <g key={name}><Panel x={[10, 122, 234][k]} y={y} w={[98, 98, 156][k]} h={52} color={k === 2 ? (good ? tone.echo : tone.fault) : tone.frame} /><Note x={[59, 171, 312][k]} y={y + 21}>{name}</Note><Mark x={[59, 171, 312][k]} y={y + 41}>{value}</Mark>{k < 2 && <Arrow x1={[109, 221][k]} y1={y + 26} x2={[121, 233][k]} y2={y + 26} color={tone.frame} head={6} />}</g>)}</g>;
  return <><Mark x={10} y={22} anchor="start">time stamp kept</Mark>{row(32, '“5 s old”', true)}<Mark x={10} y={112} anchor="start">time stamp replaced</Mark>{row(122, '“now”', false)}</>;
}

function SixGates() {
  const gates = [['echoes found', 'at least 90%', '93%'], ['false alarms', 'at most 10 in 100,000', '2'], ['position error', 'at most 15 m', '11.8 m'], ['speed error', 'at most 2 m/s', '1.2 m/s'], ['display age', 'at most 100 ms', '92 ms'], ['coverage', 'at least 95%', '92%']];
  return <>{gates.map(([name, limit, value], k) => { const y = 34 + k * 27; const good = k < 5; return <g key={name}>{!good && <rect x="8" y={y - 17} width="384" height="25" rx="4" fill={tone.fault} fillOpacity=".14" />}<Mark x={16} y={y} anchor="start">{name}</Mark><Note x={136} y={y} anchor="start">{limit}</Note><Mark x={320} y={y} anchor="end">{value}</Mark>{good ? <Tick x={358} y={y - 4} tone={tone.echo} size={7} /> : <Cross x={358} y={y - 4} size={6} />}</g>; })}<Line d="M8 184H392" width={1.4} /><Mark x={16} y={206} anchor="start">decision</Mark><Mark x={320} y={206} anchor="end" color={tone.fault}>Hold</Mark></>;
}

function KnownLimits() {
  return <><Panel x={10} y={34} w={182} h={118} color={tone.echo} /><Panel x={208} y={34} w={182} h={118} dash="6 4" color={tone.fault} /><Mark x={101} y={22}>Observed</Mark><Mark x={299} y={22}>Still open</Mark>{['simulated coast', '40 boats, 2,000 scans', 'rain up to 10 mm/h'].map((name, k) => <Mark key={name} x={101} y={66 + k * 30}>{name}</Mark>)}{['overloaded amplifier', 'echoes at a real site', 'safety approval'].map((name, k) => <Mark key={name} x={299} y={66 + k * 30}>{name}</Mark>)}<Note x={299} y={174}>each needs an owner and a test</Note></>;
}

export default {
  'review-claim-boundary': [188, ClaimBoundary],
  'review-matched-records': [166, MatchedRecords],
  'review-three-findings': [192, ThreeFindings],
  'capstone-frozen-plan': [206, FrozenPlan],
  'capstone-late-samples': [170, LateSamples],
  'capstone-speed-wrap': [246, SpeedWrap],
  'acceptance-time-stamp': [186, TimeStamp],
  'acceptance-six-gates': [218, SixGates],
  'acceptance-known-limits': [184, KnownLimits],
};
