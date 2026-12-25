import React from 'react';
import { Arrow, Block, c, Cross, Curve, Dots, FigurePlot, Guide, Line, Mark, Note, samples, show, Span, Tick } from '../../../components/lab/ModelParts.jsx';
import { cooling, eulerPath, twoZoneCooling } from '../labs/models.js';
import { Band, Probe, Rig, Sheet, tone } from './parts.jsx';

const exact = samples(time => cooling(time), 0, 600);

function TwoSettings() {
  const rig = (x, high) => <g><Rig x={x} y={132} w={118} h={84} high={high}><Probe x={x + 59} y={84} /></Rig><Mark x={x + 59} y={34} color={high ? tone.high : tone.low}>{high ? 'high fan' : 'low fan'}</Mark>
    <Arrow x1={x + 24} y1={98} x2={x + 104} y2={98} color={c.muted} width={high ? 3.4 : 1.8} dashed="7 5" /><Mark x={x + 59} y={156}>excess at 600 s?</Mark></g>;
  return <><Line d="M12 133H388" />{rig(34, false)}{rig(232, true)}<Note x={200} y={182}>Same rig, heater off, vent half open</Note></>;
}

function TemperatureExcess() {
  return <FigurePlot x={48} y={34} w={336} h={150} xDomain={[0, 640]} yDomain={[288, 302]} xTicks={[0, 300, 600]} yTicks={[290, 295, 300]} xLabel="Time since heater shutoff (s)" yLabel="Air temperature (K), axis from 288">{(px, py) => <>
    <Curve points={exact.map(([time, excess]) => [time, 290 + excess])} px={px} py={py} tone={tone.model} width={3} /><Guide d={`M${px(0)} ${py(290)}H${px(640)}`} color={c.ink} dash="7 4" width={2} />
    <Span x1={px(14)} y1={py(290)} x2={px(14)} y2={py(299.7)} /><Mark x={px(26)} y={py(294)} anchor="start">10 K</Mark><Span x1={px(600)} y1={py(290)} x2={px(600)} y2={py(293.68)} /><Mark x={px(588)} y={py(291.4)} anchor="end">3.7 K at 600 s</Mark>
    <Mark x={px(190)} y={py(298.4)} anchor="start" color={tone.model}>inside air</Mark><Mark x={px(200)} y={py(288.6)} anchor="start">dashed: outside air</Mark></>}</FigurePlot>;
}

function Envelope() {
  const x = excess => 84 + (excess - 6) * 28;
  return <><Line d={`M${x(6)} 24V170H${x(16.6)}`} width={1.6} /><Mark x={76} y={58} anchor="end">sunny,</Mark><Mark x={76} y={75} anchor="end">planted</Mark><Mark x={76} y={124} anchor="end">bench,</Mark><Mark x={76} y={141} anchor="end">heater off</Mark>
    <Band x1={x(8)} x2={x(12)} y={102} h={56} /><Mark x={x(10)} y={94} color={tone.bench}>covered: 8–12 K</Mark>
    {[8, 10, 12, 14, 16].map(value => <Mark key={value} x={x(value)} y={188} color={c.muted} mono>{value}</Mark>)}<Note x={x(11)} y={208}>Starting excess (K)</Note>
    <Tick x={x(10)} y={130} /><Cross x={x(14)} y={130} /><Mark x={x(14)} y={154} color={tone.limit}>too warm</Mark><Cross x={x(10)} y={56} /><Mark x={x(10) + 14} y={61} anchor="start" color={tone.limit}>sun adds heat</Mark></>;
}

function ThreeQuestions() {
  const mini = (x, children) => <g transform={`translate(${x} 34)`}><Line d="M0 0V86H108" width={1.6} />{children}</g>;
  const at = ([time, excess]) => [time * 0.17, 86 - excess * 8];
  const path = points => 'M' + points.map(point => at(point).join(' ')).join('L');
  const steps = eulerPath(4);
  const readings = [0, 150, 300, 450, 600].map((time, k) => [time, cooling(time, { rate: 0.00153 }) + [0, 0.25, -0.2, 0.2, 0][k]]);
  return <>
    <Mark x={68} y={20}>Verification</Mark><Mark x={204} y={20}>Validation</Mark><Mark x={336} y={20}>Accreditation</Mark>
    {mini(14, <><Line d={path(exact)} color={tone.exact} width={2} /><Line d={path(steps)} color={tone.model} dash="6 4" /><Dots points={steps.map(at)} color={tone.model} r={3.2} /></>)}
    {mini(150, <><Line d={path(steps)} color={tone.model} dash="6 4" /><Dots points={readings.map(at)} color={tone.bench} r={4} /></>)}
    <Sheet x={302} y={36} w={68} h={84}><Tick x={316} y={56} size={5} /><Line d="M328 56H354" width={2} /><Tick x={316} y={74} size={5} /><Line d="M328 74H354" width={2} /><path d="M314 104q6 -14 10 0t10 -2 10 0 8 -4" fill="none" stroke={c.ink} strokeWidth="1.8" /></Sheet>
    <Mark x={68} y={144}>steps against</Mark><Mark x={68} y={161} color={tone.exact}>exact answer</Mark><Mark x={204} y={144}>steps against</Mark><Mark x={204} y={161} color={tone.bench}>rig readings</Mark><Mark x={336} y={144}>supervisor signs</Mark><Mark x={336} y={161}>for one use</Mark>
  </>;
}

function RigBoundary() {
  return <><rect x="60" y="36" width="230" height="146" rx="6" fill="none" stroke={tone.model} strokeWidth="2" strokeDasharray="7 5" /><Mark x={64} y={26} anchor="start" color={tone.model}>model boundary</Mark>
    <Rig x={92} y={164} w={166} h={110} opening={0.3}><Probe x={176} y={104} top={50} /><Probe x={242} y={148} top={16} /></Rig><Mark x={186} y={102} anchor="start" color={tone.bench}>centre</Mark><Mark x={228} y={142} anchor="end" color={tone.bench}>corner</Mark>
    <Arrow x1={274} y1={109} x2={326} y2={109} color={c.muted} width={2.6} /><Mark x={332} y={106} anchor="start">air out</Mark><Arrow x1={176} y1={54} x2={176} y2={16} color={c.warning} width={2.2} /><Mark x={188} y={26} anchor="start">heat out through walls</Mark>
    <Arrow x1={22} y1={109} x2={76} y2={109} color={c.muted} width={2.6} /><Mark x={28} y={98}>air in</Mark><Line d="M12 183H388" /><Note x={200} y={204}>The heater is off for the whole cooldown</Note></>;
}

const nearlyShut = twoZoneCooling(0.1);
function WarmCorner() {
  const end = nearlyShut.at(-1);
  return <FigurePlot x={44} y={34} w={300} h={156} xDomain={[0, 600]} yDomain={[0, 10.4]} xTicks={[0, 300, 600]} yTicks={[0, 5, 10]} xLabel="Time since heater shutoff (s)" yLabel="Excess (K)">{(px, py) => <>
    <Curve points={nearlyShut.map(({ time, corner }) => [time, corner])} px={px} py={py} tone={tone.bench} dash="8 4" width={2.8} /><Curve points={nearlyShut.map(({ time, centre }) => [time, centre])} px={px} py={py} tone={tone.bench} width={2.8} />
    <Mark x={px(240)} y={py(8.3)} anchor="start">dashed: corner probe</Mark><Mark x={px(60)} y={py(3.4)} anchor="start">solid: centre probe</Mark>
    <Line d={`M${px(600) + 6} ${py(end.corner)}h8V${py(end.centre)}h-8`} color={tone.limit} /><Mark x={px(600) + 18} y={py(4.6) + 5} anchor="start" color={tone.limit}>{show(end.corner - end.centre, 1)} K</Mark></>}</FigurePlot>;
}

function Transfer() {
  return <><Line d="M8 150H392" /><Rig x={28} y={149} w={76} h={56} opening={0.5}><Probe x={66} y={122} top={14} /></Rig><Mark x={66} y={84}>tested rig</Mark>
    <path d="M190 149V80L266 44L342 80V149" fill={c.plot} stroke={tone.frame} strokeWidth="3" strokeLinejoin="round" /><Line d="M190 80H342" width={1.6} />
    {[212, 238, 294, 320].map(x => <g key={x}><Line d={`M${x} 149v-22`} color={tone.bench} /><path d={`M${x} 136q-12 -2 -12 -12q12 0 12 12q12 -2 12 -12q-12 0 -12 12`} fill={tone.bench} fillOpacity=".35" stroke={tone.bench} strokeWidth="1.5" /></g>)}
    <circle cx="370" cy="26" r="10" fill={c.warning} fillOpacity=".5" stroke={c.warning} strokeWidth="2" /><Arrow x1={356} y1={34} x2={308} y2={62} color={c.warning} /><Arrow x1={360} y1={42} x2={326} y2={78} color={c.warning} />
    <path d="M232 112q34 -26 68 0q-34 18 -68 0" fill="none" stroke={c.muted} strokeWidth="1.8" strokeDasharray="5 4" /><Mark x={266} y={30}>greenhouse</Mark><Arrow x1={122} y1={112} x2={176} y2={112} color={tone.gap} dashed="5 4" /><Mark x={148} y={100} color={tone.gap}>reuse?</Mark>
    <Mark x={12} y={176} anchor="start">Same: the cooling rule, the probe type</Mark><Mark x={12} y={196} anchor="start" color={tone.limit}>New: sun, plants, size, air paths</Mark></>;
}

export default {
  'two-settings': [192, TwoSettings],
  'temperature-excess': [234, TemperatureExcess],
  'operating-envelope': [218, Envelope],
  'intended-use': [172, ThreeQuestions],
  'conceptual-validation': [214, RigBoundary],
  'warm-corner': [240, WarmCorner],
  'evidence-transfer': [208, Transfer],
};
