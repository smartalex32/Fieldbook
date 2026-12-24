import React from 'react';
import { routeStorm } from '../labs/water-models.js';
import { Arrow, Box, c, Column, Curve, FigurePlot, Flow, Frog, House, Mark, Note, Reeds, SolarPanel, Stream, Tank, tone, Tree, Wire, Workshop } from './parts.jsx';

function OneSiteManyNeeds() {
  return <><path d="M10 26H390V160H10Z" fill={tone.life} fillOpacity=".08" stroke={tone.life} strokeWidth="1.6" /><Stream d="M10 92C90 74 140 118 214 98S330 70 390 92" width={10} /><House x={64} y={66} w={30} /><House x={104} y={62} w={24} /><Workshop x={58} y={144} w={42} tone={tone.world} /><rect x="176" y="34" width="86" height="42" rx="6" fill={c.plot} stroke={c.ink} strokeWidth="2.2" strokeDasharray="6 4" /><Mark x={219} y={60}>free land</Mark><Reeds x={330} y={78} h={22} /><Reeds x={362} y={80} h={20} /><Frog x={344} y={112} />
    <Mark x={156} y={142}>safe streets</Mark><Mark x={256} y={142}>water supply</Mark><Mark x={346} y={142}>habitat</Mark><Note x={200} y={182}>One free plot, and three services that could use it</Note></>;
}

function DecideThenCheck() {
  const items = [['must', 'limits met'], ['compare', 'the rest'], ['build', 'one option'], ['measure', 'and adjust']];
  return <>{items.map(([a, b], k) => <g key={a}><Box x={8 + k * 98} y={24} w={86} h={50} lines={[a, b]} tone={[tone.load, tone.store, tone.land, tone.life][k]} size={13} />{k < 3 && <Flow x1={95 + k * 98} y1={49} x2={105 + k * 98} y2={49} color={c.ink} width={2.2} />}</g>)}<path d="M345 78V104H149V82" fill="none" stroke={tone.life} strokeWidth="2.4" strokeDasharray="6 4" /><Arrow x1={149} y1={92} x2={149} y2={79} color={tone.life} width={2.4} /><Mark x={247} y={122}>new evidence can reopen the choice</Mark></>;
}

function SitesOnTheMap() {
  return <><path d="M10 20H390V176H10Z" fill={tone.life} fillOpacity=".07" /><Stream d="M96 54C140 100 170 96 214 104S330 120 386 122" width={9} />{[40, 64, 88].map(x => <Tree key={x} x={x} y={64} h={34} />)}<Mark x={64} y={86}>upland planting</Mark><House x={132} y={60} w={26} /><House x={164} y={66} w={26} /><Mark x={148} y={34}>town</Mark><path d="M214 118H276L264 146H226Z" fill={tone.water} fillOpacity=".4" stroke={tone.water} strokeWidth="2" /><Mark x={245} y={164}>storm basin</Mark><circle cx="374" cy="122" r="6" fill={c.plot} stroke={c.ink} strokeWidth="2.6" /><Mark x={374} y={146}>gauge</Mark><ellipse cx="312" cy="62" rx="64" ry="28" fill={tone.life} fillOpacity=".25" stroke={tone.life} strokeWidth="1.8" /><Frog x={274} y={62} scale={0.8} /><Frog x={352} y={62} scale={0.8} /><Flow x1={290} y1={62} x2={336} y2={62} color={tone.life} dash="5 3" /><Mark x={312} y={26}>frog crossing</Mark></>;
}

function SoakOrSlow() {
  const run = (loss, hours) => routeStorm({ rainMm: 40, imperviousFraction: 0.3, perviousLossMm: loss, routingHours: hours }).points.map(p => [p.hour, p.dischargeM3s]);
  return <FigurePlot x={46} y={32} w={328} h={128} xDomain={[0, 24]} yDomain={[0, 4.6]} xTicks={[0, 6, 12, 18, 24]} yTicks={[0, 2, 4]} xLabel="Hours" yLabel="Outlet flow (m³/s)">{(px, py) => <><Curve points={run(12, 2)} px={px} py={py} tone={tone.world} width={2.6} /><Curve points={run(24, 2)} px={px} py={py} tone={tone.life} width={3} dash="7 4" /><Curve points={run(12, 6)} px={px} py={py} tone={tone.water} width={3} dash="2 4" /><Mark x={px(5)} y={py(3.9)} anchor="start">today</Mark><Mark x={px(7.4)} y={py(2.55)} anchor="start" color={tone.life}>soak it: less water in all</Mark><Mark x={px(10.4)} y={py(1.6)} anchor="start" color={tone.water}>hold it: same water, later</Mark></>}</FigurePlot>;
}

function PumpHours() {
  return <><SolarPanel x={52} y={48} length={62} tilt={24} ground={82} tone={c.warning} />{[0, 1, 2].map(k => <g key={k}><rect x={116 + k * 88} y="34" width="78" height="50" fill={k < 2 ? c.warning : c.plot} fillOpacity={k < 2 ? 0.34 : 1} stroke={k < 2 ? c.warning : tone.load} strokeWidth="2" strokeDasharray={k < 2 ? undefined : '5 4'} /><Mark x={155 + k * 88} y={64}>{k < 2 ? '4 kWh' : 'missing'}</Mark><Note x={155 + k * 88} y={102}>{`hour ${k + 1}`}</Note></g>)}<Mark x={243} y={22}>the pump needs 4 kW for three hours</Mark><Tank x={52} y={172} w={62} h={52} level={0.7} color={tone.water} /><Mark x={96} y={140} anchor="start">Fill the tank the day before,</Mark><Mark x={96} y={157} anchor="start">or keep a backup for the last hour.</Mark></>;
}

function SameService() {
  const row = (y, name, units, color) => <g><Mark x={12} y={y + 20} anchor="start">{name}</Mark>{Array.from({ length: units }, (_, k) => <g key={k}><rect x={84 + k * 58} y={y} width="50" height="30" rx="4" fill={color} fillOpacity=".34" stroke={color} strokeWidth="1.8" /></g>)}<Mark x={210} y={y + 20} anchor="start">{units === 1 ? 'one basin, 1,000 m³' : 'two basins, 500 m³ each'}</Mark></g>;
  return <>{row(18, 'design A', 1, tone.store)}{row(64, 'design B', 2, tone.water)}<Mark x={200} y={124}>Compare 1,000 m³ of storage for 20 years.</Mark><Note x={200} y={144}>One small basin against one large basin is not a fair test.</Note></>;
}

function TwentyYears() {
  return <FigurePlot x={52} y={32} w={316} h={130} xDomain={[0, 35]} yDomain={[0, 50]} xTicks={[0, 10, 20, 30]} yTicks={[0, 20, 40]} xLabel="Years in use" yLabel="Total (tonnes of CO₂e)">{(px, py) => <><Curve points={[[0, 20], [35, 44.5]]} px={px} py={py} tone={tone.load} width={3} /><Curve points={[[0, 30], [35, 40.5]]} px={px} py={py} tone={tone.water} width={3} dash="7 4" /><Wire d={`M${px(20)} ${py(0)}V${py(48)}`} dash="5 4" tone={c.ink} /><Mark x={px(20) - 6} y={py(44)} anchor="end">study ends</Mark><circle cx={px(25)} cy={py(37.5)} r="5" fill={c.ink} /><Mark x={px(25)} y={py(27)} anchor="start">level at 25 years</Mark><Mark x={px(1)} y={py(35)} anchor="start" color={tone.water}>B: more to build</Mark><Mark x={px(6)} y={py(15)} anchor="start" color={tone.load}>A: more each year</Mark></>}</FigurePlot>;
}

function DominatedOptions() {
  const pts = [['A', 30, 30, tone.life], ['B', 55, 62, tone.life], ['C', 82, 80, tone.life], ['D', 70, 44, tone.load]];
  return <><FigurePlot x={52} y={32} w={200} h={130} xDomain={[0, 100]} yDomain={[0, 100]} xTicks={[[20, 'low'], [85, 'high']]} yTicks={[[15, 'low'], [90, 'high']]} xLabel="Cost" yLabel="Habitat gained">{(px, py) => pts.map(([name, x, y, color]) => <g key={name}><circle cx={px(x)} cy={py(y)} r="8" fill={color} fillOpacity=".8" /><Mark x={px(x)} y={py(y) - 13}>{name}</Mark></g>)}</FigurePlot><Mark x={264} y={54} anchor="start">B costs less than D</Mark><Mark x={264} y={71} anchor="start">and gives more.</Mark><Mark x={264} y={88} anchor="start" color={tone.load}>Drop D.</Mark><Mark x={264} y={122} anchor="start">A, B and C each win</Mark><Mark x={264} y={139} anchor="start">something. Choose</Mark><Mark x={264} y={156} anchor="start">by what matters.</Mark></>;
}

function SignalAndReference() {
  const a = [31, 24, 29, 22, 30, 25, 19, 15, 18, 13, 17, 14]; const b = [30, 26, 28, 24, 29, 26, 28, 23, 29, 24, 27, 25];
  return <FigurePlot x={48} y={32} w={322} h={128} xDomain={[0, 12]} yDomain={[0, 42]} xTicks={[[3, 'before'], [9, 'after the works']]} yTicks={[0, 20, 40]} yLabel="Nutrient load (kg per event)">{(px, py) => <><Wire d={`M${px(6)} ${py(0)}V${py(42)}`} dash="5 4" tone={c.ink} /><Curve points={b.map((v, k) => [k + 0.5, v])} px={px} py={py} tone={tone.world} width={2.6} dash="6 4" /><Curve points={a.map((v, k) => [k + 0.5, v])} px={px} py={py} tone={tone.water} width={3} /><Mark x={px(9)} y={py(34)}>reference: no change</Mark><Mark x={px(8.8)} y={py(6)} color={tone.water}>treated creek: lower</Mark><Mark x={px(3)} y={py(10)}>both go up and down</Mark></>}</FigurePlot>;
}

function TriggerRule() {
  const peaks = [2.6, 4.4, 3.1, 3.7, 4.6, 2.9];
  return <><FigurePlot x={46} y={32} w={210} h={122} xDomain={[0, 6]} yDomain={[0, 6]} xTicks={peaks.map((_, k) => [k + 0.5, String(k + 1)])} yTicks={[0, 2, 4]} xLabel="Checked storm" yLabel="Peak (m³/s)">{(px, py) => <>{peaks.map((v, k) => <Column key={k} x={px(k + 0.5)} base={py(0)} w={22} h={py(0) - py(v)} color={v > 4 ? tone.load : tone.water} />)}<Wire d={`M${px(0)} ${py(4)}H${px(6)}`} tone={c.ink} dash="6 4" width={2.2} /></>}</FigurePlot><Mark x={270} y={62} anchor="start">Two peaks above 4:</Mark><Mark x={270} y={79} anchor="start">the operator checks</Mark><Mark x={270} y={96} anchor="start">the gauge and the</Mark><Mark x={270} y={113} anchor="start">settings within five</Mark><Mark x={270} y={130} anchor="start">working days.</Mark></>;
}

function LearningLoop() {
  const spot = [[200, 34, 'choose'], [330, 88, 'act'], [200, 142, 'watch'], [70, 88, 'compare']];
  return <>{[[250, 40, 296, 66], [300, 110, 250, 136], [150, 136, 104, 110], [104, 66, 150, 40]].map(([x1, y1, x2, y2], k) => <Flow key={k} x1={x1} y1={y1} x2={x2} y2={y2} color={tone.life} width={3.2} />)}{spot.map(([x, y, name]) => <Box key={name} x={x - 44} y={y - 17} w={88} h={34} lines={[name]} tone={tone.life} size={14} />)}<Mark x={200} y={84}>keep the old model,</Mark><Mark x={200} y={101}>data and reasons</Mark></>;
}

export default {
  'one-site-many-needs': [192, OneSiteManyNeeds], 'decide-then-check': [134, DecideThenCheck], 'compare-interventions': [184, SitesOnTheMap], 'soak-or-slow': [206, SoakOrSlow], 'pump-hours': [182, PumpHours],
  'same-service': [156, SameService], 'twenty-years': [208, TwentyYears], 'dominated-options': [208, DominatedOptions],
  'signal-and-reference': [190, SignalAndReference], 'trigger-rule': [200, TriggerRule], 'learning-loop': [170, LearningLoop],
};
