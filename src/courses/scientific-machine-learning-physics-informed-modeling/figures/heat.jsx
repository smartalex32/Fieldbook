import React from 'react';
import { Arrow, Block, c, Curve, Dots, FigurePlot, Guide, Line, Mark, Note, samples, show } from '../../../components/lab/ModelParts.jsx';
import { exactTemperature, finiteDifference, referenceAlpha } from '../labs/heat-model.js';
import { dash, Strip, tone } from './parts.jsx';

const alongStrip = [[0, '0 m'], [0.5, '0.5 m'], [1, '1 m']];
const cooled = (time, modes) => x => exactTemperature(x, time, referenceAlpha, modes);

function CoolingStrip() {
  return <><FigurePlot x={48} y={34} w={312} h={126} xDomain={[0, 1]} yDomain={[0, 1.12]} xTicks={[]} yTicks={[0, 0.5, 1]} yLabel="Excess temperature (K)">{(px, py) => <>
    <Curve points={samples(cooled(0), 0, 1)} px={px} py={py} tone={tone.start} dash={dash.start} width={2.8} /><Curve points={samples(cooled(0.5), 0, 1)} px={px} py={py} tone={tone.exact} width={3} /><Guide d={`M${px(0.5)} ${py(0.61)}V196`} /><Dots points={[[px(0.5), py(cooled(0.5)(0.5))]]} color={tone.reading} r={6} /><Mark x={px(0.5) + 12} y={py(0.61) + 24} anchor="start">0.61 K</Mark><Mark x={px(0.86)} y={py(0.86)} color={tone.start}>start</Mark><Mark x={px(0.3)} y={py(0.22)} color={tone.exact}>after 0.5 s</Mark></>}</FigurePlot>
  <Strip x={48} y={196} w={312} at={cooled(0.5)} /><circle cx="204" cy="196" r="5" fill={tone.reading} /><Mark x={48} y={250}>0 m</Mark><Mark x={204} y={250}>probe, 0.5 m</Mark><Mark x={360} y={250}>1 m</Mark><Note x={204} y={274}>The mounts hold both ends at 0 K</Note></>;
}

const leaky = time => Math.exp(-(referenceAlpha * Math.PI ** 2 + 0.5) * time);
const plain = time => Math.exp(-referenceAlpha * Math.PI ** 2 * time);
const probe = [[0.15, 0.03], [0.45, -0.025], [0.75, 0.02], [1.05, -0.02]].map(([time, miss]) => [time, leaky(time) + miss]);
function ThreeModels() {
  const panel = (x, title, draw) => <g><Mark x={x + 50} y={20}>{title}</Mark><FigurePlot x={x} y={36} w={104} h={110} xDomain={[0, 1.25]} yDomain={[0, 1.08]} xTicks={[[0, '0'], [1, '1 s']]} yTicks={x < 40 ? [[0, '0'], [1, '1']] : [[0, ''], [1, '']]}>{(px, py) => <>{draw(px, py)}<Dots points={probe.map(([a, b]) => [px(a), py(b)])} color={tone.reading} r={3.6} /></>}</FigurePlot></g>;
  return <>{panel(30, 'Heat law only', (px, py) => <Curve points={samples(plain, 0, 1.25)} px={px} py={py} tone={tone.solver} dash={dash.solver} />)}{panel(158, 'Readings only', (px, py) => <Curve points={probe} px={px} py={py} tone={tone.learned} dash={dash.learned} width={2.8} />)}{panel(286, 'Both', (px, py) => <><path d={`M${samples(plain, 0, 1.25, 30).map(([a, b]) => `${px(a)} ${py(b)}`).join('L')}L${samples(leaky, 0, 1.25, 30).reverse().map(([a, b]) => `${px(a)} ${py(b)}`).join('L')}Z`} fill={tone.learned} fillOpacity=".25" /><Curve points={samples(plain, 0, 1.25)} px={px} py={py} tone={tone.solver} dash={dash.solver} width={2} /><Curve points={samples(leaky, 0, 1.25)} px={px} py={py} tone={tone.learned} dash={dash.learned} width={2.8} /></>)}
    <Dots points={[[36, 194]]} color={tone.reading} /><Mark x={48} y={199} anchor="start">reading</Mark><Line d="M126 194h34" color={tone.solver} dash={dash.solver} width={2.6} /><Mark x={168} y={199} anchor="start">solver</Mark><Line d="M238 194h34" color={tone.learned} dash={dash.learned} width={2.6} /><Mark x={280} y={199} anchor="start">fitted</Mark></>;
}

const patch = x => cooled(0.5)(x) + 0.22 * Math.sin(2 * Math.PI * x) ** 2 * (x > 0.5 ? 1 : 0);
function ProbeAndProfile() {
  return <FigurePlot x={52} y={34} w={324} h={164} xDomain={[0, 1]} yDomain={[0, 0.82]} xTicks={alongStrip} yTicks={[0, 0.4, 0.8]} yLabel="Excess (K)">{(px, py) => <><Curve points={samples(cooled(0.5), 0, 1)} px={px} py={py} tone={tone.learned} dash={dash.learned} width={2.8} /><Curve points={samples(patch, 0, 1)} px={px} py={py} tone={tone.exact} width={3} /><Dots points={[[px(0.5), py(cooled(0.5)(0.5))]]} color={tone.reading} r={6} /><Line d={`M${px(0.75)} ${py(cooled(0.5)(0.75)) - 2}V${py(patch(0.75)) + 2}`} color={tone.fault} width={3} /><Mark x={px(0.75) - 10} y={py(0.3)} anchor="end" color={tone.fault}>0.22 K too low</Mark><Mark x={px(0.36)} y={py(0.7)}>equal here</Mark><Mark x={px(0.26)} y={py(0.13)} color={tone.learned}>predicted</Mark><Mark x={px(0.77)} y={py(0.75)} color={tone.exact}>true</Mark></>}</FigurePlot>;
}

function TwoTriples() {
  const panel = (x, title, values, result) => { const [a, , b] = values; const place = k => x + 32 + k * 52; const y = value => 176 - (value - 0.5) * 200; return <g><Mark x={x + 84} y={20}>{title}</Mark><Line d={`M${place(0)} ${y(a)}L${place(1)} ${y(values[1])}L${place(2)} ${y(b)}`} color={tone.exact} /><Line d={`M${place(0)} ${y(a)}L${place(2)} ${y(b)}`} color={c.muted} dash="4 4" width={1.8} /><Dots points={values.map((value, k) => [place(k), y(value)])} color={tone.reading} r={6} />{values.map((value, k) => <Mark key={k} x={place(k)} y={y(value) - 13}>{show(value, 1)}</Mark>)}{result && <Line d={`M${place(1)} ${y(1) + 9}V${y(0.8) - 2}`} color={tone.fault} width={3} />}<Mark x={x + 84} y={196}>{result ? 'average of neighbours: 0.8' : 'average of neighbours: 0.8'}</Mark><Mark x={x + 84} y={218} color={result ? tone.fault : c.ink}>{result ? '0.2 K warmer: it cools' : 'equal: no change'}</Mark></g>; };
  return <>{panel(14, 'On a peak', [0.8, 1, 0.8], true)}{panel(214, 'On a straight slope', [0.6, 0.8, 1], false)}</>;
}

const humps = [1, 0, 0.6];
const rate = x => -referenceAlpha * [1, 2, 3].reduce((sum, k) => sum + humps[k - 1] * (k * Math.PI) ** 2 * Math.sin(k * Math.PI * x), 0);
function CurvatureRates() {
  const at = [0.08, 0.2, 0.35, 0.5, 0.65, 0.8, 0.92].filter(x => Math.abs(rate(x)) > 0.4);
  return <><FigurePlot x={48} y={34} w={328} h={186} xDomain={[0, 1]} yDomain={[0, 1.4]} xTicks={alongStrip} yTicks={[0, 0.5, 1]} yLabel="Excess (K)">{(px, py) => <><Curve points={samples(cooled(0, humps), 0, 1)} px={px} py={py} tone={tone.exact} width={3} />{at.map(x => { const y = py(cooled(0, humps)(x)); return <Arrow key={x} x1={px(x)} y1={y} x2={px(x)} y2={y - rate(x) * 9} color={rate(x) > 0 ? tone.start : tone.solver} width={2.6} />; })}<Mark x={px(0.5)} y={py(0.22)} color={tone.start}>dip: warms</Mark><Mark x={px(0.5)} y={py(1.26)} color={tone.solver}>peaks: cool</Mark></>}</FigurePlot></>;
}

function TwoEnds() {
  const panel = (x, title, points, color, note) => <g><Mark x={x + 80} y={20}>{title}</Mark><FigurePlot x={x} y={36} w={150} h={116} xDomain={[0, 1.08]} yDomain={[0, 1.1]} xTicks={[[1, 'end']]} yTicks={[[0, '0'], [1, '1']]}>{(px, py) => <><Curve points={points} px={px} py={py} tone={tone.exact} width={3} /><rect x={px(1)} y={36} width="9" height="116" fill={color} fillOpacity=".7" /></>}</FigurePlot><Mark x={x + 76} y={200}>{note[0]}</Mark><Mark x={x + 76} y={218}>{note[1]}</Mark></g>;
  return <>{panel(30, 'End held at 0 K', samples(x => Math.cos(Math.PI * x / 2), 0, 1), c.muted, ['value fixed,', 'heat flows out'])}{panel(226, 'Insulated end', samples(x => 0.75 + 0.25 * Math.cos(Math.PI * x), 0, 1), tone.start, ['no heat flows out,', 'curve arrives level'])}</>;
}

function SameFraction() {
  const times = [0, 0.25, 0.5, 0.75, 1];
  return <><FigurePlot x={48} y={34} w={196} h={170} xDomain={[0, 1]} yDomain={[0, 1.1]} xTicks={alongStrip} yTicks={[0, 0.5, 1]} yLabel="Excess (K)">{(px, py) => times.map((time, k) => <Curve key={time} points={samples(cooled(time), 0, 1)} px={px} py={py} tone={k ? tone.exact : tone.start} dash={k ? undefined : dash.start} width={k ? 2.4 : 2.8} />)}</FigurePlot>
    <Mark x={326} y={24}>Middle value</Mark>{times.map((time, k) => { const y = 204 - 170 * exactTemperature(0.5, time, referenceAlpha) / 1.1; return <g key={time}><Guide d={`M146 ${y}H262`} /><Mark x={270} y={y + 5} anchor="start" mono>{`${show(time, 2)} s: ${show(exactTemperature(0.5, time, referenceAlpha), 2)}`}</Mark></g>; })}<Mark x={318} y={222}>× 0.78 each time</Mark></>;
}

function WeightedStep() {
  const x = [80, 200, 320];
  const old = [0.951057, 1, 0.951057];
  const next = 0.25 * old[0] + 0.5 * old[1] + 0.25 * old[2];
  return <><Mark x={14} y={20} anchor="start" color={tone.start}>Old row (K)</Mark>{old.map((value, k) => <g key={k}><Block x={x[k] - 42} y={32} w={84} h={34} color={tone.start} dash={dash.start} /><Mark x={x[k]} y={54} mono>{value.toFixed(4)}</Mark><Arrow x1={x[k]} y1={68} x2={200 + (k - 1) * 18} y2={134} color={tone.start} width={k === 1 ? 5 : 2.8} /></g>)}<Mark x={112} y={110}>25%</Mark><Mark x={224} y={98}>50%</Mark><Mark x={290} y={110}>25%</Mark><Block x={150} y={138} w={100} h={36} color={tone.solver} /><Mark x={200} y={161} mono>{next.toFixed(4)}</Mark><Mark x={14} y={161} anchor="start" color={tone.solver}>New row (K)</Mark><Note x={200} y={196}>Middle of the strip after 0.025 s</Note></>;
}

function Refinement() {
  const grids = [10, 20, 40].map(intervals => { const { values, updates } = finiteDifference(0.5, referenceAlpha, intervals); return { intervals, updates, error: Math.abs(values[intervals / 2] - exactTemperature(0.5, 0.5, referenceAlpha)) }; });
  const y = k => 62 + k * 52;
  return <><Mark x={14} y={20} anchor="start">Intervals</Mark><Mark x={96} y={20} anchor="start" color={tone.fault}>Error at the middle (K)</Mark><Mark x={386} y={20} anchor="end">Updates</Mark>{grids.map(({ intervals, updates, error }, k) => <g key={intervals}><Mark x={44} y={y(k) + 5} mono>{intervals}</Mark><Block x={96} y={y(k) - 14} w={error * 112000} h={28} color={tone.fault} /><Mark x={96 + error * 112000 + 8} y={y(k) + 5} anchor="start" mono>{error.toFixed(5)}</Mark><Mark x={386} y={y(k) + 5} anchor="end" mono>{updates.toLocaleString('en-GB')}</Mark></g>)}<Note x={200} y={204}>Bars start at zero and share one scale</Note></>;
}

export default {
  'heat-brief': [286, CoolingStrip],
  'three-models': [212, ThreeModels],
  'probe-and-profile': [228, ProbeAndProfile],
  'heat-model': [230, TwoTriples],
  'curvature-rates': [250, CurvatureRates],
  'two-ends': [230, TwoEnds],
  'same-fraction': [236, SameFraction],
  'weighted-step': [208, WeightedStep],
  'heat-baselines': [216, Refinement],
};
