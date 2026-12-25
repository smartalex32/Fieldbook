import React from 'react';
import { Arrow, Block, c, Curve, Dots, FigurePlot, Guide, Line, Mark, Note, samples, show } from '../../../components/lab/ModelParts.jsx';
import { fitConstraints } from '../labs/constraint-model.js';
import { exactTemperature, referenceAlpha } from '../labs/heat-model.js';
import { coolingAt, network, trainCooling } from '../labs/network-model.js';
import { dash, tone } from './parts.jsx';

function ThreePlaces() {
  return <FigurePlot x={52} y={26} w={196} h={190} xDomain={[0, 1]} yDomain={[0, 1.04]} xTicks={[[0, '0'], [1, '1 m']]} yTicks={[[0, '0'], [1, '1']]} yLabel="Time (s)">{(px, py) => <><Line d={`M${px(0)} ${py(0)}H${px(1)}`} color={tone.start} width={6} /><Line d={`M${px(0)} ${py(0.03)}V${py(1)}M${px(1)} ${py(0.03)}V${py(1)}`} color={c.muted} width={6} /><Dots points={[[0.2, 0.25], [0.5, 0.2], [0.8, 0.3], [0.32, 0.55], [0.66, 0.6], [0.24, 0.85], [0.52, 0.82], [0.8, 0.88]].map(([a, b]) => [px(a), py(b)])} color={tone.fault} r={5} /><Mark x={262} y={py(0.8)} anchor="start">Ends: held at</Mark><Mark x={262} y={py(0.8) + 18} anchor="start">0 K all the time?</Mark><Mark x={262} y={py(0.45)} anchor="start" color={tone.fault}>Inside: does it</Mark><Mark x={262} y={py(0.45) + 18} anchor="start" color={tone.fault}>obey the heat law?</Mark><Mark x={262} y={py(0.08)} anchor="start" color={tone.start}>Start: right</Mark><Mark x={262} y={py(0.08) + 18} anchor="start" color={tone.start}>warm shape?</Mark></>}</FigurePlot>;
}

const trained = Object.fromEntries(['readings', 'both'].map(mode => { const { readings, snapshots } = trainCooling(mode, 0.03); return [mode, { readings, last: snapshots.at(-1) }]; }));
function GuidedFit() {
  const panel = (x, title, mode) => { const { readings, last } = trained[mode]; return <g><Mark x={x + 78} y={20}>{title}</Mark><FigurePlot x={x} y={34} w={156} h={150} xDomain={[0, 2]} yDomain={[0, 1.2]} xTicks={[[0, '0'], [1, '1 s'], [2, '2 s']]} yTicks={x < 60 ? [0, 0.5, 1] : [[0, ''], [0.5, ''], [1, '']]}>{(px, py) => <><Curve points={samples(coolingAt, 0, 2)} px={px} py={py} tone={tone.exact} width={3} /><Curve points={samples(time => network(last.weights, time).value, 0, 2).filter(([, y]) => y <= 1.2 && y >= 0)} px={px} py={py} tone={tone.learned} dash={dash.learned} width={2.8} /><Dots points={readings.map(([a, b]) => [px(a), py(b)])} color={tone.reading} r={5} /></>}</FigurePlot></g>; };
  return <>{panel(38, 'Learns from readings', 'readings')}{panel(228, 'Also asked to obey the law', 'both')}<Line d="M40 228h34" color={tone.exact} width={3} /><Mark x={82} y={233} anchor="start">exact</Mark><Line d="M156 228h34" color={tone.learned} dash={dash.learned} width={2.8} /><Mark x={198} y={233} anchor="start">network</Mark><Dots points={[[292, 228]]} color={tone.reading} r={5} /><Mark x={304} y={233} anchor="start">reading</Mark></>;
}

function NudgeChain() {
  const rows = [['t', 0.5, 0.01, tone.start, 'the input'], ['a = 2t', 1, 0.02, tone.solver, '2 times as large'], ['f = a²', 1, 0.0401, tone.learned, '2a = 2 times again']];
  return <>{rows.map(([name, from, nudge, color, note], k) => { const y = 44 + k * 66; const w = Math.round(nudge * 100) * 32; return <g key={name}><Mark x={14} y={y + 5} anchor="start" color={color}>{name}</Mark><Line d={`M88 ${y}H290`} width={1.6} /><Line d={`M108 ${y - 9}v18`} width={2} /><Arrow x1={108} y1={y} x2={108 + w} y2={y} color={color} width={4} /><Mark x={108} y={y + 26} mono>{from}</Mark><Mark x={108 + w + 10} y={y - 11} anchor="start" mono>{`+${show(nudge, 2)}`}</Mark><Note x={300} y={y + 5} anchor="start" color={c.ink}>{k ? `× 2` : note}</Note></g>; })}<Mark x={200} y={226}>0.04 ÷ 0.01 = 4, the slope of f</Mark></>;
}

function TwoDirections() {
  const weights = [44, 92, 140];
  const graph = (x, title, back) => <g><Mark x={x + 84} y={20}>{title}</Mark>{weights.map((y, k) => { const live = back || k === 0; const color = live ? (back ? tone.fault : tone.learned) : c.muted; return <g key={y}><circle cx={x + 16} cy={y} r="13" fill={c.plot} stroke={tone.learned} strokeWidth="2.2" /><Mark x={x + 16} y={y + 5}>{`w${'₁₂₃'[k]}`}</Mark>{back ? <Arrow x1={x + 74} y1={92 + (y - 92) * 0.18} x2={x + 33} y2={y} color={color} width={2.6} /> : <Arrow x1={x + 33} y1={y} x2={x + 74} y2={92 + (y - 92) * 0.18} color={color} width={live ? 3 : 1.6} />}</g>; })}<circle cx={x + 90} cy="92" r="14" fill={c.plot} stroke={c.axis} strokeWidth="2" /><Mark x={x + 90} y={97}>+</Mark>{back ? <Arrow x1={x + 134} y1={92} x2={x + 106} y2={92} color={tone.fault} width={2.6} /> : <Arrow x1={x + 106} y1={92} x2={x + 134} y2={92} color={tone.learned} width={3} />}<circle cx={x + 152} cy="92" r="15" fill={c.plot} stroke={tone.fault} strokeWidth="2.2" /><Mark x={x + 152} y={97}>J</Mark></g>;
  return <>{graph(10, 'Forward', false)}{graph(216, 'Reverse', true)}<Mark x={94} y={182}>one weight per pass</Mark><Mark x={300} y={182}>all weights in one pass</Mark></>;
}

function SlopeAtABend() {
  const f = x => Math.max(0, x - 0.5) * 2;
  return <FigurePlot x={48} y={34} w={328} h={150} xDomain={[0, 1]} yDomain={[-0.15, 1.1]} xTicks={[0, 0.5, 1]} yTicks={[0, 0.5, 1]} xLabel="Input" yLabel="Output">{(px, py) => <><Curve points={[[0, 0], [0.5, 0], [1, 1]]} px={px} py={py} tone={tone.exact} width={3} /><Line d={`M${px(0.3)} ${py(f(0.3))}L${px(0.7)} ${py(f(0.7))}`} color={tone.solver} dash={dash.solver} /><Dots points={[[px(0.3), py(0)], [px(0.7), py(f(0.7))]]} color={tone.solver} r={5} /><Mark x={px(0.17)} y={py(0) - 10}>slope 0</Mark><Mark x={px(0.88)} y={py(0.5)} anchor="start">slope 2</Mark><Mark x={px(0.44)} y={py(0.36)} anchor="end" color={tone.solver}>across the bend: 1</Mark></>}</FigurePlot>;
}

function ColdField() {
  return <><FigurePlot x={48} y={34} w={176} h={150} xDomain={[0, 1]} yDomain={[-0.05, 0.75]} xTicks={[[0, '0 m'], [1, '1 m']]} yTicks={[0, 0.3, 0.6]} yLabel="Excess after 0.5 s (K)">{(px, py) => <><Curve points={samples(x => exactTemperature(x, 0.5, referenceAlpha), 0, 1)} px={px} py={py} tone={tone.exact} width={3} /><Curve points={[[0, 0], [1, 0]]} px={px} py={py} tone={tone.learned} dash={dash.learned} width={3.4} /><Line d={`M${px(0.5)} ${py(0.6)}V${py(0.02)}`} color={tone.fault} width={3} /><Mark x={px(0.5)} y={py(0.66)} color={tone.exact}>exact</Mark></>}</FigurePlot>
    <Mark x={246} y={60} anchor="start">Equation residual</Mark><Mark x={246} y={80} anchor="start" color={tone.learned}>0 K/s: looks perfect</Mark><Mark x={246} y={122} anchor="start">Error in the middle</Mark><Mark x={246} y={142} anchor="start" color={tone.fault}>0.61 K: wrong</Mark></>;
}

const losses = [0, 1, 20].map(weight => ({ weight, terms: fitConstraints(weight, 'soft').objective.terms }));
function LossScales() {
  const parts = [['probe', 'reading', tone.reading], ['equation', 'heat law', tone.fault], ['initial', 'start', tone.start], ['endpoint', 'ends', c.muted]];
  const top = 0.0066;
  return <>{losses.map(({ weight, terms }, column) => { const x = 74 + column * 78; let base = 200; return <g key={weight}>{parts.map(([name, , color]) => { const h = terms[name].contribution / top * 158; base -= h; return h > 0.5 && <Block key={name} x={x - 24} y={base} w={48} h={h} color={color} opacity={0.6} rx={0} />; })}<Mark x={x} y={218} mono>{weight}</Mark></g>; })}<Line d="M40 200H266" width={1.5} /><Mark x={152} y={240}>Weight on the heat law</Mark><Mark x={14} y={20} anchor="start">Total loss, and what it is made of</Mark><Mark x={74} y={190}>≈ 0</Mark>{parts.map(([name, text, color], k) => <g key={name}><Block x={286} y={52 + k * 30} w={18} h={18} color={color} opacity={0.6} /><Mark x={312} y={66 + k * 30} anchor="start">{text}</Mark></g>)}</>;
}

function TrialShapes() {
  const shape = (x, title, of, times) => <g><Mark x={x + 50} y={20}>{title}</Mark><FigurePlot x={x} y={32} w={100} h={76} xDomain={[0, 1]} yDomain={[-0.1, 1.15]} xTicks={[[0, '0'], [1, '1 m']]} yTicks={x < 40 ? [0, 1] : [[0, ''], [1, '']]}>{(px, py) => <Curve points={samples(of, 0, 1)} px={px} py={py} tone={tone.learned} dash={dash.learned} width={3} />}</FigurePlot><Mark x={x + 50} y={156}>{times}</Mark></g>;
  return <>{shape(28, 'hump', x => Math.sin(Math.PI * x), 'amount 1')}{shape(153, 'flat', () => 1, 'amount 2')}{shape(278, 'slope', x => x, 'amount 3')}<Mark x={200} y={186}>Each amount may change with time</Mark><Mark x={200} y={204}>as a + b·t + c·t², so nine numbers are fitted</Mark></>;
}

const wild = x => 0.55 * Math.cos(7 * x) + 0.35;
const fence = x => 4 * x * (1 - x);
function VanishingFactor() {
  const panel = (x, title, of, color, stroke) => <g><Mark x={x + 50} y={20}>{title}</Mark><FigurePlot x={x} y={32} w={100} h={104} xDomain={[0, 1]} yDomain={[-0.45, 1.2]} xTicks={[[0, '0'], [1, '1 m']]} yTicks={[[0, x < 40 ? '0' : ''], [1, x < 40 ? '1' : '']]}>{(px, py) => <><Curve points={samples(of, 0, 1)} px={px} py={py} tone={color} dash={stroke} width={3} /><Dots points={[[px(0), py(of(0))], [px(1), py(of(1))]]} color={color} r={4.5} /></>}</FigurePlot></g>;
  return <>{panel(28, 'any correction', wild, tone.learned, dash.learned)}<Mark x={141} y={96}>×</Mark>{panel(154, 'factor', fence, c.muted, undefined)}<Mark x={267} y={96}>=</Mark>{panel(280, 'zero at the ends', x => wild(x) * fence(x), tone.exact, undefined)}</>;
}

function WrongEnd() {
  const right = x => 0.35 + 0.65 * Math.cos(Math.PI * x / 2) ** 2 * 1;
  const panel = (x, title, of, color, stroke, note) => <g><Mark x={x + 80} y={20}>{title}</Mark><FigurePlot x={x} y={36} w={150} h={110} xDomain={[0, 1.08]} yDomain={[0, 1.15]} xTicks={[[1, 'end']]} yTicks={[[0, '0'], [1, '1']]}>{(px, py) => <><Curve points={samples(of, 0, 1)} px={px} py={py} tone={color} dash={stroke} width={3} /><rect x={px(1)} y={36} width="9" height="110" fill={tone.start} fillOpacity=".7" /></>}</FigurePlot><Mark x={x + 76} y={194}>{note}</Mark></g>;
  return <>{panel(30, 'True, insulated end', x => right(x), tone.exact, undefined, 'warm, and level at the end')}{panel(226, 'With a factor (1 − x)', x => right(x) * (1 - x ** 6), tone.learned, dash.learned, 'forced to 0 K')}</>;
}

function FourChecks() {
  const [soft, hard] = ['soft', 'hard'].map(kind => fitConstraints(1, kind));
  const rows = [['Ends', 'boundaryError', 'K'], ['Start', 'initialError', 'K'], ['Field', 'fieldError', 'K'], ['Residual', 'equationError', 'K/s']];
  return <>{rows.map(([name, key, unit], k) => { const y = 22 + k * 58; return <g key={name}><Mark x={74} y={y + 24} anchor="end">{name}</Mark>{[[soft, tone.start], [hard, tone.learned]].map(([trial, color], row) => <g key={row}><Block x={84} y={y + row * 22} w={trial[key] * 4000} h={18} color={color} dash={row ? '4 3' : undefined} rx={0} /><Mark x={92 + trial[key] * 4000} y={y + row * 22 + 14} anchor="start" mono>{`${show(trial[key], 3)} ${unit}`}</Mark></g>)}</g>; })}<Line d="M84 14V244" width={1.5} /><Block x={84} y={256} w={18} h={18} color={tone.start} /><Mark x={110} y={270} anchor="start">soft penalties</Mark><Block x={222} y={256} w={18} h={18} color={tone.learned} dash="4 3" /><Mark x={248} y={270} anchor="start">hard constraints</Mark></>;
}

const cooling = (alpha, amplitude = 1) => time => amplitude * Math.exp(-alpha * Math.PI ** 2 * time);
function TurnAround() {
  return <><FigurePlot x={48} y={34} w={212} h={170} xDomain={[0, 1.25]} yDomain={[0, 1.08]} xTicks={[0, 0.5, 1]} yTicks={[0, 0.5, 1]} xLabel="Time (s)" yLabel="Middle excess (K)">{(px, py) => <>{[[0.05, c.muted], [0.1, tone.learned], [0.2, c.muted]].map(([alpha, color]) => <g key={alpha}><Curve points={samples(cooling(alpha), 0, 1.25)} px={px} py={py} tone={color} dash={color === c.muted ? undefined : dash.learned} width={color === c.muted ? 2 : 3} /><Mark x={272} y={py(cooling(alpha)(1.25)) + 5} anchor="start" color={color === c.muted ? c.ink : color}>{`${show(alpha, 2)} m²/s`}</Mark></g>)}<Dots points={[[px(0.7), py(0.5)]]} color={tone.reading} r={6} /><Guide d={`M${px(0.7)} ${py(0.9)}V${py(0.55)}`} color={c.ink} /><Mark x={px(0.62)} y={py(0.94)} anchor="start">0.50 K at 0.7 s</Mark></>}</FigurePlot><Mark x={272} y={24} anchor="start">Which material?</Mark></>;
}

function BestMoment() {
  const gap = time => cooling(0.08)(time) - cooling(0.12)(time);
  return <FigurePlot x={56} y={34} w={318} h={150} xDomain={[0, 6]} yDomain={[0, 0.18]} xTicks={[0, 1, 2, 3, 4, 5, 6]} yTicks={[0, 0.05, 0.1, 0.15]} xLabel="Time of the reading (s)" yLabel="Gap between two materials (K)">{(px, py) => <><Curve points={samples(gap, 0, 6)} px={px} py={py} tone={tone.learned} width={3} dash={dash.learned} /><Guide d={`M${px(0)} ${py(0.02)}H${px(6)}`} color={tone.fault} width={2} /><Mark x={px(2.1)} y={py(0.148)} anchor="start">best near 1 s</Mark><Mark x={px(0.75)} y={py(0.02) - 8} anchor="start" color={tone.fault}>probe error, 0.02 K</Mark></>}</FigurePlot>;
}

function UndoTheDecay() {
  const line = time => -0.100329 * Math.PI ** 2 * time;
  return <FigurePlot x={62} y={34} w={314} h={160} xDomain={[0, 1.1]} yDomain={[-1.1, 0.05]} xTicks={[0, 0.35, 0.7, 1.05]} yTicks={[[0, '0'], [-0.5, '−0.5'], [-1, '−1']]} xLabel="Time (s)" yLabel="Logarithm of the share left">{(px, py) => <><Curve points={samples(line, 0, 1.1, 4)} px={px} py={py} tone={tone.learned} dash={dash.learned} width={3} /><Dots points={[[px(0.7), py(line(0.7))]]} color={tone.reading} r={6} /><Guide d={`M${px(0)} ${py(line(0.7))}H${px(0.7)}V${py(0)}`} color={tone.fault} width={2} /><Mark x={px(0.72)} y={py(-0.28)} anchor="start" color={tone.fault}>down 0.693</Mark><Mark x={px(0.08)} y={py(-0.93)} anchor="start">slope −0.99 per second</Mark></>}</FigurePlot>;
}

function TwoStories() {
  const other = -Math.log(cooling(0.1)(0.7) / 1.2) / (0.7 * Math.PI ** 2);
  return <FigurePlot x={48} y={34} w={328} h={170} xDomain={[0, 1.6]} yDomain={[0, 1.3]} xTicks={[0, 0.7, 1.4]} yTicks={[0, 0.5, 1]} xLabel="Time (s)" yLabel="Middle excess (K)">{(px, py) => <><Curve points={samples(cooling(0.1), 0, 1.6)} px={px} py={py} tone={tone.exact} width={3} /><Curve points={samples(cooling(other, 1.2), 0, 1.6)} px={px} py={py} tone={tone.learned} dash={dash.learned} width={3} /><Dots points={[[px(0.7), py(cooling(0.1)(0.7))]]} color={tone.reading} r={6} /><Line d={`M${px(1.4)} ${py(cooling(0.1)(1.4))}V${py(cooling(other, 1.2)(1.4))}`} color={tone.fault} width={4} /><Mark x={px(0.24)} y={py(1.08)} anchor="start" color={tone.learned}>{`starts at 1.2 K, ${show(other, 3)} m²/s`}</Mark><Mark x={px(0.02) + 4} y={py(0.42)} anchor="start" color={tone.exact}>starts at 1 K,</Mark><Mark x={px(0.02) + 4} y={py(0.42) + 18} anchor="start" color={tone.exact}>0.100 m²/s</Mark><Mark x={px(1.4)} y={py(0.42)} color={tone.fault}>they part</Mark></>}</FigurePlot>;
}

function ReadingRange() {
  const at = reading => -Math.log(reading) / (0.7 * Math.PI ** 2);
  return <FigurePlot x={58} y={34} w={318} h={166} xDomain={[0.09, 0.111]} yDomain={[0.46, 0.54]} xTicks={[0.09, 0.1, 0.11]} yTicks={[0.48, 0.5, 0.52]} xLabel="Diffusivity (m²/s)" yLabel="Reading at 0.7 s (K)">{(px, py) => <><rect x={px(0.09)} y={py(0.51)} width={px(at(0.51)) - px(0.09)} height={py(0.49) - py(0.51)} fill={tone.reading} fillOpacity=".22" /><path d={`M${px(at(0.51))} ${py(0.51)}L${px(at(0.49))} ${py(0.49)}V${py(0.46)}H${px(at(0.51))}Z`} fill={tone.learned} fillOpacity=".25" /><Curve points={samples(alpha => cooling(alpha)(0.7), 0.0905, 0.1105)} px={px} py={py} tone={tone.exact} width={3} />{[0.49, 0.51].map(value => <Guide key={value} d={`M${px(0.09)} ${py(value)}H${px(at(value))}V${py(0.46)}`} />)}<Mark x={px(0.0905)} y={py(0.5) + 5} anchor="start">0.49–0.51 K</Mark><Mark x={px(at(0.5))} y={py(0.467)}>0.097–0.103</Mark></>}</FigurePlot>;
}

function JumpInSteps() {
  const run = alpha => alpha <= 0.12 ? 1 - 4 * alpha : (1 - 2 * alpha) ** 2;
  return <FigurePlot x={52} y={34} w={324} h={160} xDomain={[0.08, 0.16]} yDomain={[0.42, 0.715]} xTicks={[0.08, 0.1, 0.12, 0.14, 0.16]} yTicks={[0.5, 0.6, 0.7]} xLabel="Diffusivity (m²/s)" yLabel="Final value (K)">{(px, py) => <><Curve points={samples(run, 0.08, 0.12, 20)} px={px} py={py} tone={tone.solver} width={3} /><Curve points={samples(alpha => (1 - 2 * alpha) ** 2, 0.12, 0.16, 20)} px={px} py={py} tone={tone.solver} width={3} /><Guide d={`M${px(0.12)} ${py(0.42)}V${py(0.7)}`} color={tone.fault} width={2} /><Line d={`M${px(0.115)} ${py(run(0.115))}L${px(0.125)} ${py(run(0.125))}`} color={tone.fault} width={2.6} /><Dots points={[[px(0.115), py(run(0.115))], [px(0.125), py(run(0.125))]]} color={tone.fault} r={5} /><Mark x={px(0.095)} y={py(0.47)}>one step</Mark><Mark x={px(0.142)} y={py(0.6)}>two steps</Mark></>}</FigurePlot>;
}

function CarryAndAdd() {
  const x = [70, 200, 330];
  const box = (k, y, text, color, stroke) => <g><Block x={x[k] - 38} y={y} w={76} h={34} color={color} dash={stroke} /><Mark x={x[k]} y={y + 22} mono>{text}</Mark></g>;
  return <><Mark x={14} y={20} anchor="start" color={tone.solver}>Amplitude (K)</Mark>{box(0, 32, '1', tone.solver)}{box(1, 32, '0.8', tone.solver)}{box(2, 32, '0.64', tone.solver)}{[0, 1].map(k => <g key={k}><Arrow x1={x[k] + 40} y1={49} x2={x[k + 1] - 40} y2={49} color={tone.solver} /><Mark x={x[k] + 65} y={42}>× 0.8</Mark><Arrow x1={x[k] + 24} y1={68} x2={x[k + 1] - 26} y2={138} color={tone.start} /><Mark x={x[k] + 78} y={92} anchor="start" color={tone.start}>{k ? '−1.6' : '−2'}</Mark><Arrow x1={x[k] + 40} y1={158} x2={x[k + 1] - 40} y2={158} color={tone.learned} /><Mark x={x[k] + 62} y={176} color={tone.learned}>{k ? '−1.6' : '0'}</Mark></g>)}{box(0, 141, '0', tone.learned, '4 3')}{box(1, 141, '−2', tone.learned, '4 3')}{box(2, 141, '−3.2', tone.learned, '4 3')}<Mark x={14} y={200} anchor="start" color={tone.learned}>Sensitivity (K per m²/s)</Mark></>;
}

function RefineSlope() {
  const total = 0.7 * Math.PI ** 2;
  const slope = steps => -total * (1 - 0.1 * total / steps) ** (steps - 1);
  const exact = -total * Math.exp(-0.1 * total);
  return <FigurePlot x={54} y={34} w={322} h={160} xDomain={[0.6, 6.4]} yDomain={[-4.8, -2.9]} xTicks={[2, 4, 8, 16, 32].map((steps, k) => [k + 1.2, String(steps)])} yTicks={[-4.5, -4, -3.5, -3]} xLabel="Solver steps" yLabel="Sensitivity (K per m²/s)">{(px, py) => <><Line d={`M${px(0.6)} ${py(exact)}H${px(6.4)}`} color={tone.exact} width={3} /><Dots points={[2, 4, 8, 16, 32].map((steps, k) => [px(k + 1.2), py(slope(steps))])} color={tone.solver} r={6} /><Mark x={px(1.2)} y={py(exact) - 10} color={tone.exact}>exact</Mark><Mark x={px(2.6)} y={py(-4.45)} anchor="start" color={tone.solver}>correct for its own steps,</Mark><Mark x={px(2.6)} y={py(-4.45) + 18} anchor="start" color={tone.solver}>but not yet for the strip</Mark></>}</FigurePlot>;
}

function TwoOpinions() {
  const bell = (mean, sd) => at => 0.05 * Math.exp(-0.5 * ((at - mean) / sd) ** 2) / sd;
  return <FigurePlot x={20} y={26} w={360} h={160} xDomain={[0.1, 1.1]} yDomain={[0, 0.66]} xTicks={[0.2, 0.4, 0.6, 0.8, 1]} xLabel="Temperature at the probe (K)">{(px, py) => <><Curve points={samples(bell(0.6, 0.2), 0.1, 1.1, 120)} px={px} py={py} tone={tone.solver} dash={dash.solver} width={2.8} /><Curve points={samples(bell(0.5, 0.1), 0.1, 1.1, 120)} px={px} py={py} tone={tone.reading} width={2.8} /><Curve points={samples(bell(0.52, Math.sqrt(0.008)), 0.1, 1.1, 120)} px={px} py={py} tone={tone.learned} dash={dash.learned} width={3.2} /><Mark x={px(0.82)} y={py(0.22)} anchor="start" color={tone.solver}>forecast 0.60</Mark><Mark x={px(0.36)} y={py(0.36)} anchor="end" color={tone.reading}>reading 0.50</Mark><Mark x={px(0.6)} y={py(0.52)} anchor="start" color={tone.learned}>combined 0.52</Mark></>}</FigurePlot>;
}

function ForecastCycle() {
  const [gap, factor, share] = [0.5, Math.exp(-referenceAlpha * Math.PI ** 2 * 0.5), 0.6];
  const rows = [];
  for (let k = 0, value = 0.7; k < 4; k++) { const forecast = k ? value * factor : value; const truth = factor ** k; const reading = truth + [0.05, -0.15, 0.15, -0.12][k]; value = forecast + share * (reading - forecast); rows.push({ time: k * gap, forecast, reading, value }); }
  return <FigurePlot x={48} y={34} w={328} h={166} xDomain={[-0.06, 1.7]} yDomain={[0, 1.15]} xTicks={[0, 0.5, 1, 1.5]} yTicks={[0, 0.5, 1]} xLabel="Time (s)" yLabel="Middle excess (K)">{(px, py) => <><Curve points={samples(cooling(0.1), 0, 1.7)} px={px} py={py} tone={tone.exact} width={2.4} />{rows.slice(0, 3).map(({ time, value }) => <Curve key={time} points={samples(t => value * cooling(0.1)(t - time), time, time + gap, 20)} px={px} py={py} tone={tone.solver} dash={dash.solver} width={2.8} />)}{rows.map(({ time, forecast, value }) => <Line key={time} d={`M${px(time)} ${py(forecast)}V${py(value)}`} color={tone.learned} width={6} />)}<Dots points={rows.map(({ time, reading }) => [px(time), py(reading)])} color={tone.reading} r={5} /><Mark x={px(0.12)} y={py(1.05)} anchor="start">reading pulls the forecast up</Mark><Mark x={px(0.6)} y={py(0.72)} anchor="start" color={tone.solver}>the model carries it forward</Mark></>}</FigurePlot>;
}

function OneProbe() {
  const forecast = x => 0.6 * Math.sin(Math.PI * x);
  const local = x => forecast(x) - 0.08 * Math.exp(-(((x - 0.5) / 0.1) ** 2));
  const whole = x => 0.52 * Math.sin(Math.PI * x);
  const panel = (x, title, of) => <g><Mark x={x + 80} y={20}>{title}</Mark><FigurePlot x={x} y={34} w={158} h={132} xDomain={[0, 1]} yDomain={[0, 0.72]} xTicks={[[0, '0'], [0.5, 'probe'], [1, '1 m']]} yTicks={[[0, '0'], [0.6, '0.6']]}>{(px, py) => <><Curve points={samples(forecast, 0, 1)} px={px} py={py} tone={tone.solver} dash={dash.solver} width={2.4} /><Curve points={samples(of, 0, 1)} px={px} py={py} tone={tone.learned} dash={dash.learned} width={3} /><Dots points={[[px(0.5), py(0.5)]]} color={tone.reading} r={6} /></>}</FigurePlot></g>;
  return <>{panel(34, 'Errors only linked nearby', local)}{panel(230, 'Errors rise together', whole)}<Line d="M44 210h34" color={tone.solver} dash={dash.solver} width={2.6} /><Mark x={86} y={215} anchor="start">forecast</Mark><Line d="M176 210h34" color={tone.learned} dash={dash.learned} width={2.8} /><Mark x={218} y={215} anchor="start">updated</Mark><Dots points={[[304, 210]]} color={tone.reading} r={5} /><Mark x={316} y={215} anchor="start">reading</Mark></>;
}

export default {
  'constraints-brief': [250, ThreePlaces],
  'guided-fit': [242, GuidedFit],
  'derivative-bridge': [238, NudgeChain],
  'two-directions': [194, TwoDirections],
  'slope-at-a-bend': [232, SlopeAtABend],
  'cold-field': [214, ColdField],
  'residual-fit': [250, LossScales],
  'trial-shapes': [214, TrialShapes],
  'enforce-constraints': [166, VanishingFactor],
  'wrong-end': [206, WrongEnd],
  'four-checks': [284, FourChecks],
  'inverse-brief': [252, TurnAround],
  'best-moment': [232, BestMoment],
  'estimate-diffusivity': [242, UndoTheDecay],
  'two-stories': [252, TwoStories],
  'reading-range': [248, ReadingRange],
  'jump-in-steps': [242, JumpInSteps],
  'differentiate-the-solver': [212, CarryAndAdd],
  'refine-slope': [242, RefineSlope],
  'assimilate-readings': [234, TwoOpinions],
  'forecast-cycle': [248, ForecastCycle],
  'one-probe': [226, OneProbe],
};
