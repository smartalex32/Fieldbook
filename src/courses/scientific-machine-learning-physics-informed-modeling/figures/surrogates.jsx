import React from 'react';
import { Arrow, Block, c, Cells, Curve, Dots, FigurePlot, Guide, Line, Mark, samples, show } from '../../../components/lab/ModelParts.jsx';
import { exactTemperature, sineMode } from '../labs/heat-model.js';
import { network, trainCooling } from '../labs/network-model.js';
import { midpointGp, nominalModes, shiftedModes } from '../labs/surrogate-model.js';
import { dash, path, tone } from './parts.jsx';

const field = (z, modes) => x => exactTemperature(x, 1, z, modes);
/** Tiny profile: amplitude 1 K is `h` units tall. */
const Mini = ({ x, y, w = 70, h = 34, of, color = tone.exact, dash: strokeDash, width = 2.4 }) => <g><Line d={`M${x} ${y}h${w}`} width={1.2} /><path d={path(samples(of, 0, 1, 40).map(([a, b]) => [x + a * w, y - b * h]))} fill="none" stroke={color} strokeWidth={width} strokeDasharray={strokeDash} /></g>;

function PayFirst() {
  return <><Mark x={14} y={20} anchor="start">Solver, every design from the start</Mark>{Array.from({ length: 12 }, (_, k) => <Block key={k} x={14 + k * 31} y={32} w={31} h={30} color={tone.solver} rx={0} />)}<Mark x={14} y={100} anchor="start">Surrogate</Mark>{[0, 1, 2, 3].map(k => <Block key={k} x={14 + k * 31} y={112} w={31} h={30} color={tone.solver} rx={0} />)}<Block x={138} y={112} w={62} h={30} color={tone.learned} dash="4 3" rx={0} />{Array.from({ length: 12 }, (_, k) => <Block key={k} x={200 + k * 5} y={112} w={5} h={30} color={tone.learned} rx={0} />)}<Mark x={76} y={162}>4 example runs</Mark><Mark x={169} y={162}>fit</Mark><Mark x={212} y={162} anchor="start">12 quick answers</Mark><Arrow x1={14} y1={184} x2={386} y2={184} color={c.axis} /><Mark x={200} y={204}>Time</Mark></>;
}

function FieldOrNumber() {
  const of = field(0.04, nominalModes);
  return <><Mark x={74} y={20}>Whole profile</Mark><Mini x={20} y={112} w={108} h={78} of={of} />{Array.from({ length: 21 }, (_, k) => <circle key={k} cx={20 + k * 5.4} cy={112 - 78 * of(k / 20)} r="2.4" fill={tone.exact} />)}<Mark x={74} y={136}>21 numbers</Mark>
    <Mark x={204} y={20}>Two shapes</Mark><Block x={164} y={112 - 78 * Math.exp(-0.04 * Math.PI ** 2)} w={28} h={78 * Math.exp(-0.04 * Math.PI ** 2)} color={tone.learned} /><Block x={216} y={112 - 78 * 0.65 * Math.exp(-0.16 * Math.PI ** 2)} w={28} h={78 * 0.65 * Math.exp(-0.16 * Math.PI ** 2)} color={tone.learned} /><Line d="M156 112h96" width={1.2} /><Mark x={204} y={136}>2 amounts</Mark>
    <Mark x={330} y={20}>Probe only</Mark><Mini x={280} y={112} w={100} h={78} of={of} color={c.muted} dash="4 4" width={1.6} /><circle cx="330" cy={112 - 78 * of(0.5)} r="6" fill={tone.reading} /><Mark x={330} y={136}>1 number</Mark></>;
}

function KeepRunsTogether() {
  const times = 6;
  const scattered = (row, column) => (row * 2 + column) % 4 === 0;
  const grid = (x, title, held) => <g><Mark x={x + 72} y={20}>{title}</Mark><Cells x={x} y={34} cols={times} rows={6} size={24} h={22} paint={(row, column) => held(row, column) ? [tone.reading, 0.75] : [tone.learned, 0.22]} />{Array.from({ length: 36 }, (_, k) => [Math.floor(k / 6), k % 6]).filter(([row, column]) => held(row, column)).map(([row, column]) => <circle key={`${row}-${column}`} cx={x + 12 + column * 24} cy={45 + row * 22} r="4" fill={c.plot} stroke={c.ink} strokeWidth="1.6" />)}<Mark x={x + 72} y={186}>time in the run →</Mark></g>;
  return <>{Array.from({ length: 6 }, (_, k) => <Mark key={k} x={38} y={50 + k * 22} anchor="end">{k + 1}</Mark>)}{grid(48, 'Points held back', scattered)}{grid(236, 'Whole runs held back', row => row === 2 || row === 5)}<Mark x={8} y={20} anchor="start">Run</Mark><Block x={48} y={204} w={18} h={18} color={tone.learned} /><Mark x={74} y={218} anchor="start">training</Mark><Block x={156} y={204} w={18} h={18} color={tone.reading} opacity={0.75} /><circle cx="165" cy="213" r="4" fill={c.plot} stroke={c.ink} strokeWidth="1.6" /><Mark x={182} y={218} anchor="start">held back for the test</Mark></>;
}

function ThreeMisses() {
  const pairs = [[0.4, 0.5], [0.6, 0.55], [0.2, 0.2]];
  return <FigurePlot x={52} y={34} w={324} h={150} xDomain={[0.4, 3.6]} yDomain={[0, 0.72]} xTicks={[[1, 'first'], [2, 'second'], [3, 'third']]} yTicks={[0, 0.3, 0.6]} yLabel="Temperature (K)">{(px, py) => pairs.map(([truth, guess], k) => <g key={k}>{truth !== guess && <Line d={`M${px(k + 1)} ${py(truth)}V${py(guess)}`} color={tone.fault} width={4} />}<rect x={px(k + 1) - 6} y={py(truth) - 6} width="12" height="12" fill={tone.exact} /><circle cx={px(k + 1)} cy={py(guess)} r={truth === guess ? 9 : 6} fill={truth === guess ? 'none' : tone.learned} stroke={tone.learned} strokeWidth="2.4" /><Mark x={px(k + 1) + 16} y={py((truth + guess) / 2) + 5} anchor="start">{truth === guess ? 'no miss' : show(guess - truth, 2).replace(/^(?=\d)/, '+')}</Mark></g>)}</FigurePlot>;
}
function MissKey() {
  return <><ThreeMisses /><rect x="80" y="226" width="12" height="12" fill={tone.exact} /><Mark x={100} y={237} anchor="start">reference</Mark><circle cx="212" cy="232" r="6" fill={tone.learned} /><Mark x={226} y={237} anchor="start">prediction</Mark></>;
}

function ThreeQueries() {
  const x = z => 40 + z * 2600;
  return <><Line d={`M${x(0)} 128H${x(0.13)}`} /><rect x={x(0.02)} y={116} width={x(0.08) - x(0.02)} height="24" fill={tone.learned} fillOpacity=".28" stroke={tone.learned} strokeWidth="1.6" />{[0, 0.02, 0.08, 0.12].map(z => <g key={z}><Line d={`M${x(z)} 124v8`} width={1.6} /><Mark x={x(z)} y={160} mono>{z}</Mark></g>)}<Mark x={x(0.05)} y={133}>trained here</Mark><Mark x={200} y={184}>Diffusivity × time (m²)</Mark>
    <Dots points={[[x(0.036), 108]]} color={tone.exact} r={5} /><Mini x={x(0.036) - 34} y={90} w={68} h={26} of={field(0, nominalModes)} /><Mark x={x(0.036)} y={24}>inside</Mark>
    <Dots points={[[x(0.064), 108]]} color={tone.fault} r={5} /><Mini x={x(0.064) - 26} y={90} w={62} h={26} of={field(0, shiftedModes)} color={tone.fault} dash="6 3" /><Mark x={x(0.064) + 6} y={24} color={tone.fault}>new shape</Mark>
    <Dots points={[[x(0.115), 108]]} color={tone.reading} r={5} /><Mini x={x(0.115) - 34} y={90} w={68} h={26} of={field(0, nominalModes)} /><Mark x={x(0.115) - 4} y={24}>outside</Mark></>;
}

function DotProduct() {
  const [x, y] = [value => 60 + value * 78, value => 186 - value * 78];
  const foot = [2.6 * 0.6, 2.6 * 0.8];
  return <><Line d={`M${x(0)} ${y(2.2)}V${y(0)}H${x(3.4)}`} width={1.4} />{[1, 2, 3].map(k => <Mark key={k} x={x(k)} y={y(0) + 20} mono>{k}</Mark>)}{[1, 2].map(k => <Mark key={k} x={x(0) - 8} y={y(k) + 5} anchor="end" mono>{k}</Mark>)}<Mark x={x(1.6)} y={y(0) + 42}>First site (K)</Mark><Mark x={14} y={16} anchor="start">Second site (K)</Mark>
    <Line d={`M${x(0)} ${y(0)}L${x(1.62)} ${y(2.16)}`} color={tone.learned} dash={dash.learned} width={2} /><Arrow x1={x(0)} y1={y(0)} x2={x(foot[0])} y2={y(foot[1])} color={tone.learned} width={4.5} /><Arrow x1={x(0)} y1={y(0)} x2={x(3)} y2={y(1)} color={tone.exact} width={3} /><Guide d={`M${x(3)} ${y(1)}L${x(foot[0])} ${y(foot[1])}`} color={tone.fault} width={2} /><Mark x={x(3) - 4} y={y(1) + 32}>snapshot (3, 1)</Mark><Mark x={x(foot[0]) + 14} y={y(foot[1]) - 6} anchor="start" color={tone.learned}>2.6 K along the shape</Mark><Mark x={x(2.55)} y={y(1.62)} anchor="start" color={tone.fault}>left over</Mark></>;
}

function AddShapes() {
  const z = 0.04;
  const amounts = nominalModes.map((amount, k) => amount * Math.exp(-z * ((k + 1) * Math.PI) ** 2));
  return <><Mini x={14} y={92} w={96} h={70} of={x => amounts[0] * sineMode(x, 1)} color={tone.learned} dash={dash.learned} width={2.8} /><Mark x={128} y={88}>+</Mark><Mini x={146} y={92} w={96} h={70} of={x => amounts[1] * sineMode(x, 2)} color={tone.learned} dash={dash.learned} width={2.8} /><Mark x={262} y={88}>=</Mark><Mini x={282} y={92} w={104} h={70} of={x => amounts[0] * sineMode(x, 1) + amounts[1] * sineMode(x, 2)} width={3} /><Mark x={62} y={134}>{`${show(amounts[0], 2)} K of`}</Mark><Mark x={62} y={152}>one hump</Mark><Mark x={194} y={134}>{`${show(amounts[1], 2)} K of`}</Mark><Mark x={194} y={152}>up and down</Mark><Mark x={334} y={134}>the profile</Mark></>;
}

function CoefficientRule() {
  const inputs = [0.02, 0.03, 0.04, 0.05, 0.06, 0.07, 0.08];
  const amount = k => z => nominalModes[k] * Math.exp(-z * ((k + 1) * Math.PI) ** 2);
  const at = 0.055;
  return <FigurePlot x={52} y={34} w={250} h={176} xDomain={[0.015, 0.085]} yDomain={[0, 0.9]} xTicks={[0.02, 0.05, 0.08]} yTicks={[0, 0.4, 0.8]} xLabel="Diffusivity × time (m²)" yLabel="Amount of each shape (K)">{(px, py) => <>{[0, 1].map(k => { const middle = (amount(k)(0.05) + amount(k)(0.06)) / 2; return <g key={k}><Curve points={inputs.map(z => [z, amount(k)(z)])} px={px} py={py} tone={tone.learned} dash={dash.learned} width={2.8} /><Dots points={inputs.map(z => [px(z), py(amount(k)(z))])} color={tone.reading} r={4.5} /><rect x={px(at) - 6} y={py(middle) - 6} width="12" height="12" fill={tone.learned} stroke={c.plot} /><Mark x={312} y={py(middle) + 5} anchor="start">{show(middle, 2, 'K')}</Mark><Guide d={`M${px(at) + 8} ${py(middle)}H306`} /></g>; })}<Guide d={`M${px(at)} ${py(0)}V${py(0.9)}`} color={c.ink} /><Mark x={px(at) + 6} y={46} anchor="start">new input</Mark></>}</FigurePlot>;
}

function Likeness() {
  const like = z => Math.exp(-0.5 * ((z - 0.05) / 0.018) ** 2);
  return <FigurePlot x={48} y={34} w={328} h={150} xDomain={[0, 0.1]} yDomain={[0, 1.12]} xTicks={[0, 0.05, 0.1]} yTicks={[0, 0.5, 1]} xLabel="Diffusivity × time (m²)" yLabel="How alike the temperatures are taken to be">{(px, py) => <><Curve points={samples(like, 0, 0.1)} px={px} py={py} tone={tone.learned} dash={dash.learned} width={2.8} /><Guide d={`M${px(0.05)} ${py(0)}V${py(1)}`} color={c.ink} /><Dots points={[[px(0.06), py(like(0.06))], [px(0.09), py(like(0.09))]]} color={tone.reading} r={6} /><Mark x={px(0.06) + 12} y={py(like(0.06)) - 2} anchor="start">near: 0.86</Mark><Mark x={px(0.1)} y={py(0.3)} anchor="end">far: 0.08</Mark><Mark x={px(0.05) - 8} y={py(0.4)} anchor="end">new input</Mark></>}</FigurePlot>;
}

const bell = (mean, sd) => at => Math.exp(-0.5 * ((at - mean) / sd) ** 2) / sd;
function TwoSpreads() {
  const { mean, latentSd, observationSd } = midpointGp(0.055);
  const top = bell(mean, latentSd)(mean) * 1.12;
  return <><FigurePlot x={24} y={14} w={352} h={150} xDomain={[0.53, 0.62]} yDomain={[0, top]} xTicks={[0.54, 0.56, 0.58, 0.6]} xLabel="Middle excess (K)">{(px, py) => <><Curve points={samples(bell(mean, latentSd), 0.53, 0.62, 120)} px={px} py={py} tone={tone.learned} dash={dash.learned} width={3} /><Curve points={samples(bell(mean, observationSd), 0.53, 0.62, 120)} px={px} py={py} tone={tone.reading} width={3} /><Mark x={px(0.5855)} y={py(top * 0.72)} anchor="start" color={tone.learned}>temperature</Mark><Mark x={px(0.5855)} y={py(top * 0.72) + 18} anchor="start" color={tone.learned}>spread 0.009 K</Mark><Mark x={px(0.596)} y={py(top * 0.3)} anchor="start" color={tone.reading}>new reading</Mark><Mark x={px(0.596)} y={py(top * 0.3) + 18} anchor="start" color={tone.reading}>spread 0.013 K</Mark></>}</FigurePlot></>;
}

function HiddenShape() {
  const { mean, latentSd } = midpointGp(0.025);
  const x = value => 30 + (value - 0.66) * 2300;
  const [low, high] = [mean - 1.96 * latentSd, mean + 1.96 * latentSd];
  const cases = [[nominalModes, 'familiar start', tone.exact, 74], [shiftedModes, 'third shape added', tone.fault, 284]];
  return <>{cases.map(([modes, name, color, at]) => <g key={name}><Mark x={at + 20} y={18} color={color}>{name}</Mark><Mini x={at - 26} y={84} w={92} h={26} of={field(0, modes)} color={color} dash={color === tone.fault ? '6 3' : undefined} /></g>)}<rect x={x(low)} y={132} width={x(high) - x(low)} height="30" fill={tone.learned} fillOpacity=".28" stroke={tone.learned} strokeWidth="1.8" /><Line d={`M${x(0.66)} 176H${x(0.81)}`} />{[0.7, 0.75, 0.8].map(value => <g key={value}><Line d={`M${x(value)} 172v8`} width={1.6} /><Mark x={x(value)} y={196} mono>{show(value, 2)}</Mark></g>)}<Dots points={[[x(0.7813), 147]]} color={tone.exact} r={6} /><rect x={x(0.6945) - 6} y={141} width="12" height="12" fill={tone.fault} /><Mark x={x(0.6945)} y={128} color={tone.fault}>true, 0.695</Mark><Mark x={x(high) - 2} y={124} anchor="end">same band for both starts</Mark><Mark x={200} y={218}>Middle excess (K)</Mark></>;
}

function Net({ x, y, inputs, outputs }) {
  const place = (count, column) => Array.from({ length: count }, (_, k) => [x + column * 44, y + (k - (count - 1) / 2) * 24]);
  const layers = [place(inputs, 0), place(4, 1), place(outputs, 2)];
  return <g>{[0, 1].flatMap(k => layers[k].flatMap((a, i) => layers[k + 1].map((b, j) => <line key={`${k}-${i}-${j}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c.muted} strokeWidth="1" />)))}{layers.flat().map(([a, b], k) => <circle key={k} cx={a} cy={b} r="7" fill={c.plot} stroke={tone.learned} strokeWidth="2.2" />)}</g>;
}
function TwoInterfaces() {
  const of = field(0.05, [1]);
  return <><Mark x={14} y={20} anchor="start">One question, one temperature</Mark><Mark x={84} y={62} anchor="end">x = 0.5 m</Mark><Mark x={84} y={86} anchor="end">t = 0.5 s</Mark><Net x={106} y={70} inputs={2} outputs={1} /><Arrow x1={204} y1={70} x2={240} y2={70} color={tone.learned} /><Dots points={[[256, 70]]} color={tone.learned} r={6} /><Mark x={272} y={75} anchor="start">0.61 K</Mark><Line d="M14 128H386" color={c.grid} width={1.4} /><Mark x={14} y={152} anchor="start">One run, the whole profile</Mark><Mark x={84} y={208} anchor="end">αt = 0.05</Mark><Net x={106} y={204} inputs={1} outputs={4} /><Arrow x1={204} y1={204} x2={240} y2={204} color={tone.learned} /><Mini x={252} y={234} w={130} h={92} of={of} color={tone.learned} width={1.6} />{Array.from({ length: 11 }, (_, k) => <circle key={k} cx={252 + k * 13} cy={234 - 92 * of(k / 10)} r="3.6" fill={tone.learned} />)}</>;
}

const { readings, snapshots } = trainCooling('readings', 0.03);
function TrainingStages() {
  return <>{[0, 8, 60].map((index, k) => { const { pass, weights, loss } = snapshots[index]; const x = 30 + k * 126; return <g key={index}><Mark x={x + 52} y={20}>{`pass ${pass.toLocaleString('en-GB')}`}</Mark><FigurePlot x={x} y={34} w={106} h={128} xDomain={[0, 1]} yDomain={[-1.2, 1.15]} xTicks={[[0, '0'], [1, '1']]} yTicks={k ? [[0, ''], [1, '']] : [0, 1]}>{(px, py) => <><Curve points={samples(time => network(weights, time).value, 0, 1, 50)} px={px} py={py} tone={tone.learned} dash={dash.learned} width={2.8} /><Dots points={readings.map(([a, b]) => [px(a), py(b)])} color={tone.reading} r={5} />{readings.map(([a, b]) => <Line key={a} d={`M${px(a)} ${py(b)}V${py(network(weights, a).value)}`} color={tone.fault} width={2.4} />)}</>}</FigurePlot>{k === 1 && <Mark x={x + 53} y={200}>Time (s)</Mark>}<Mark x={x + 52} y={226}>loss</Mark><Mark x={x + 52} y={244} mono>{loss < 1e-6 ? 'below 10⁻⁶' : loss.toFixed(loss < 1e-4 ? 6 : loss < 0.01 ? 5 : 3)}</Mark></g>; })}</>;
}

function WhereLabelsAre() {
  const places = [0.1, 0.3, 0.5, 0.7, 0.9];
  const endTimes = Array.from({ length: 11 }, (_, k) => k / 10);
  return <FigurePlot x={52} y={34} w={250} h={196} xDomain={[-0.04, 1.04]} yDomain={[-0.05, 1.42]} xTicks={[[0, '0 m'], [0.5, '0.5 m'], [1, '1 m']]} yTicks={[0, 0.5, 1]} yLabel="Time (s)">{(px, py) => <><Line d={`M${px(0)} ${py(0)}H${px(1)}`} color={tone.start} width={5} />{[0, 1].flatMap(x => endTimes.map(time => <rect key={`${x}-${time}`} x={px(x) - 4} y={py(time) - 4} width="8" height="8" fill={tone.start} stroke={c.plot} />))}<Dots points={[0.1, 0.3, 0.65, 0.85].flatMap(time => places.map(x => [px(x), py(time)]))} color={tone.reading} r={5} /><Line d={`M${px(0.04)} ${py(0.5)}H${px(0.96)}`} color={tone.exact} dash="2 5" width={3.4} /><Line d={`M${px(0)} ${py(1.3)}H${px(1)}`} color={tone.fault} dash="2 5" width={3.4} /><Mark x={312} y={py(1.3) + 5} anchor="start" color={tone.fault}>test, 1.3 s</Mark><Mark x={312} y={py(1) + 5} anchor="start" color={tone.start}>ends taught</Mark><Mark x={312} y={py(0.72) + 5} anchor="start">readings</Mark><Guide d={`M${px(0.9) + 7} ${py(0.65)}L308 ${py(0.71)}`} /><Mark x={312} y={py(0.5) + 5} anchor="start" color={tone.exact}>test, 0.5 s</Mark><Mark x={312} y={py(0) + 5} anchor="start" color={tone.start}>start taught</Mark></>}</FigurePlot>;
}

export default {
  'surrogate-brief': [214, PayFirst],
  'field-or-number': [148, FieldOrNumber],
  'compare-surrogates': [230, KeepRunsTogether],
  'three-misses': [248, MissKey],
  'three-queries': [196, ThreeQueries],
  'dot-product': [236, DotProduct],
  'pod-surrogates': [164, AddShapes],
  'coefficient-rule': [258, CoefficientRule],
  'gp-surrogates': [232, Likeness],
  'two-spreads': [212, TwoSpreads],
  'hidden-shape': [228, HiddenShape],
  'neural-surrogates': [250, TwoInterfaces],
  'training-stages': [254, TrainingStages],
  'where-labels-are': [266, WhereLabelsAre],
};
