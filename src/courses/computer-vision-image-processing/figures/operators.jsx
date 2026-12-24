import React from 'react';
import { applyKernel, grid, histogram, maskOverlap, morphology, morphologyFixture, segmentationImage, sobelMagnitude, thresholdImage } from '../labs/image-models.js';
import { blur, capture, deblurLine, gaussianNoise, gaussianWeights, hysteresis, inverseGain, isVegetation, lineTruth, magnitudes, mapImage, otsuCurve, spectrum2, stripes, thinEdges, toCodes } from '../labs/scene-models.js';
import { Arrow, basin, c, Camera, CellMark, Cells, Curve, FigurePlot, GridLines, Label, Mark, Note, num, Picture, Pixels, samples, tone } from './parts.jsx';

const water = basin.slice(5).map(row => row.slice(0, 20));

function SpotOrTarget() {
  const field = target => grid(9, 7, (col, row) => (target && Math.abs(col - 4) < 2 && Math.abs(row - 3) < 2) || (col === 4 && row === 3) ? 210 : 55 + 5 * ((3 * col + 5 * row) % 4));
  return <>{[[18, false], [220, true]].map(([x, target]) => <g key={x}><Picture x={x} y={16} cell={18} rows={field(target)} /><CellMark x={x} y={16} cell={18} row={2} col={3} rows={3} cols={3} tone={tone.weights} /></g>)}
    <Mark x={99} y={164}>alone: could be noise</Mark><Mark x={301} y={164}>in a group: could be a target</Mark><Mark x={200} y={186} color={tone.weights}>the window that is compared</Mark></>;
}

function WindowPastTheEdge() {
  const [x, y, cell] = [150, 20, 30];
  return <><Pixels x={x} y={y} cell={cell} rows={basin.slice(9, 14).map(row => row.slice(5, 12))} />{[1, 2, 3].map(r => <g key={r}><rect x={x - cell} y={y + r * cell} width={cell} height={cell} fill={tone.unwanted} fillOpacity=".12" stroke={tone.unwanted} strokeWidth="1.8" strokeDasharray="4 3" /><Label x={x - cell / 2} y={y + (r + 0.5) * cell + 5} tone={tone.unwanted}>?</Label></g>)}
    <CellMark x={x} y={y} cell={cell} row={1} col={-1} rows={3} cols={3} tone={tone.weights} /><circle cx={x + cell / 2} cy={y + 2.5 * cell} r="5" fill={tone.weights} stroke="#fff" strokeWidth="1.6" /><Mark x={108} y={90} anchor="end" color={tone.unwanted}>nothing</Mark><Mark x={108} y={107} anchor="end" color={tone.unwanted}>recorded</Mark><Mark x={255} y={190}>picture starts at its first column</Mark></>;
}

function OneResponse() {
  const values = [20, 40, 70];
  const panel = (x, weights, name) => <g><Mark x={x + 72} y={20}>{name}</Mark><Pixels x={x} y={32} cell={48} rows={[values]} numbers size={15} />
    {weights.map((w, k) => <g key={k}><rect x={x + 48 * k + 4} y="90" width="40" height="34" rx="4" fill={tone.weights} fillOpacity=".18" stroke={tone.weights} strokeWidth="2" /><Label x={x + 48 * k + 24} y={112} mono>{num(w)}</Label><path d={`M${x + 48 * k + 24} 126v16`} stroke={c.muted} strokeWidth="1.6" /><Label x={x + 48 * k + 24} y={160} mono>{num(w * values[k])}</Label></g>)}
    <path d={`M${x + 4} 172h136`} stroke={tone.world} strokeWidth="1.6" /><Label x={x + 72} y={196} size={17} tone={tone.result} mono>{num(weights.reduce((sum, w, k) => sum + w * values[k], 0))}</Label></g>;
  return <>{panel(58, [-1, 0, 1], 'correlation')}{panel(248, [1, 0, -1], 'convolution')}<Mark x={8} y={61} anchor="start">pixels</Mark><Mark x={8} y={112} anchor="start" color={tone.weights}>weights</Mark><Mark x={8} y={196} anchor="start" color={tone.result}>sum</Mark></>;
}

function BorderRules() {
  return <>{[['zeros', 0], ['copy the edge', 20], ['mirror', 40]].map(([name, outside], k) => { const y = 34 + 62 * k; return <g key={name}><Mark x={8} y={y + 26} anchor="start">{name}</Mark><rect x="112" y={y} width="42" height="42" fill={tone.unwanted} fillOpacity=".12" stroke={tone.unwanted} strokeWidth="2" strokeDasharray="4 3" /><Label x={133} y={y + 27} size={15} mono>{outside}</Label><Pixels x={158} y={y} cell={42} rows={[[20, 40, 70]]} numbers size={15} /><path d={`M112 ${y + 47}h126`} stroke={tone.weights} strokeWidth="3" /><Arrow x1={294} y1={y + 21} x2={320} y2={y + 21} color={c.muted} /><Label x={352} y={y + 27} size={17} tone={tone.result} mono>{40 - outside}</Label></g>; })}<Mark x={133} y={22} color={tone.unwanted}>invented</Mark><Mark x={221} y={22}>recorded</Mark><Mark x={352} y={22} color={tone.result}>response</Mark></>;
}

const matRow = Array.from({ length: 24 }, (_, k) => (k >= 8 && k < 16 ? 150 : 50));
function SignedResponse() {
  const response = applyKernel([matRow], [[-1, 0, 1]])[0];
  return <><FigurePlot x={48} y={24} w={336} h={70} xDomain={[-0.5, 23.5]} yDomain={[0, 200]} yTicks={[50, 150]}>{(px, py) => <><Curve points={matRow.flatMap((v, k) => [[k - 0.5, v], [k + 0.5, v]])} px={px} py={py} tone={tone.signal} width={2.8} /><Mark x={px(11.5)} y={py(166)}>bright mat</Mark></>}</FigurePlot>
    <FigurePlot x={48} y={122} w={336} h={110} xDomain={[-0.5, 23.5]} yDomain={[-140, 140]} xTicks={[0, 8, 16, 23]} yTicks={[-100, 0, 100]} xLabel="Column">{(px, py) => <><path d={`M${px(-0.5)} ${py(0)}H${px(23.5)}`} stroke={tone.world} strokeWidth="1.6" />{response.map((v, k) => v !== 0 && <rect key={k} x={px(k - 0.4)} width={px(0.8) - px(0)} y={Math.min(py(0), py(v))} height={Math.abs(py(v) - py(0))} fill={tone.result} fillOpacity=".6" stroke={tone.result} />)}<Mark x={px(9)} y={py(80)} anchor="start" color={tone.result}>rising: positive</Mark><Mark x={px(14)} y={py(-90)} anchor="end" color={tone.result}>falling: negative</Mark></>}</FigurePlot></>;
}

function GaussianAndStep() {
  const step = Array.from({ length: 25 }, (_, k) => (k >= 12 ? 1 : 0));
  const soft = sigma => { const w = gaussianWeights(sigma, 10); return step.map((_, k) => w.reduce((sum, v, j) => sum + v * step[Math.max(0, Math.min(24, k + j - 10))], 0)); };
  return <><Mark x={14} y={18} anchor="start">weights, σ = 1 and σ = 2.5 pixels</Mark>
    {[[1, 20, tone.weights], [2.5, 214, tone.weights]].map(([sigma, x, color]) => <g key={sigma}><path d={`M${x} 98h166`} stroke={tone.world} strokeWidth="1.4" />{gaussianWeights(sigma, 6).map((w, k) => <rect key={k} x={x + 5 + 12 * k} y={98 - 170 * w} width="10" height={170 * w} fill={color} fillOpacity=".5" stroke={color} />)}</g>)}
    <FigurePlot x={44} y={130} w={340} h={110} xDomain={[0, 24]} yDomain={[-0.05, 1.05]} xTicks={[0, 6, 12, 18, 24]} yTicks={[[0, 'dark'], [1, 'light']]} xLabel="Column">{(px, py) => <><Curve points={[[0, 0], [11.5, 0], [11.5, 1], [24, 1]]} px={px} py={py} tone={tone.signal} width={2} dash="6 4" /><Curve points={soft(1).map((v, k) => [k, v])} px={px} py={py} tone={tone.result} width={2.8} /><Curve points={soft(2.5).map((v, k) => [k, v])} px={px} py={py} tone={tone.result} width={2.4} dash="2 4" /><Mark x={px(13.8)} y={py(0.42)} anchor="start" color={tone.result}>dotted: the wider blur</Mark></>}</FigurePlot></>;
}

function MeanOrMedian() {
  const row = [20, 20, 20, 20, 200, 20, 20, 20];
  const mean = applyKernel([row], [[0.25, 0.5, 0.25]])[0].map(Math.round);
  return <>{[['recorded', row], ['weighted mean', mean], ['median of 3', row.map(() => 20)]].map(([name, values], k) => <g key={name}><Mark x={8} y={41 + 58 * k} anchor="start">{name}</Mark><Pixels x={112} y={16 + 58 * k} cell={35} rows={[values]} numbers size={14} /></g>)}<CellMark x={112} y={16} cell={35} row={0} col={2} cols={3} tone={tone.weights} /><Mark x={252} y={190}>the mean spreads it, the median drops it</Mark></>;
}

function UnsharpSteps() {
  const row = Array.from({ length: 48 }, (_, k) => 0.3 + 0.4 / (1 + Math.exp(-(k - 23.5) / 1.6)));
  const soft = blur([row], 3)[0];
  const result = row.map((v, k) => v + 1.5 * (v - soft[k]));
  const plot = (y, h, domain, curves, text) => <FigurePlot x={16} y={y} w={248} h={h} xDomain={[0, 47]} yDomain={domain}>{(px, py) => <>{curves.map(([values, color, dash]) => <Curve key={color + dash} points={values.map((v, k) => [k, v])} px={px} py={py} tone={color} dash={dash} width={2.6} />)}{text.map((line, k) => <Mark key={line} x={276} y={y + h / 2 + 18 * k - 2} anchor="start">{line}</Mark>)}</>}</FigurePlot>;
  return <>{plot(12, 66, [0.15, 0.85], [[row, tone.signal], [soft, tone.weights, '5 4']], ['original and', 'blurred copy'])}{plot(94, 66, [-0.15, 0.15], [[row.map((v, k) => v - soft[k]), tone.weights]], ['the difference', 'is the detail'])}{plot(176, 74, [0.1, 0.9], [[row, tone.signal, '5 4'], [result, tone.result]], ['original plus', '1.5 × detail'])}<Mark x={140} y={272} color={tone.unwanted}>overshoot on both sides is a halo</Mark></>;
}

function GradientTriangle() {
  const field = grid(9, 9, (col, row) => 60 + 130 / (1 + Math.exp(-(0.6 * (col - 4) + 0.8 * (row - 4)) * 1.3)));
  const [ox, oy, s] = [262, 40, 2.6];
  return <><Picture x={14} y={20} cell={20} rows={field} /><path d="M24 170L184 50" stroke={tone.limit} strokeWidth="3" strokeDasharray="7 5" /><Arrow x1={104} y1={110} x2={140} y2={158} color={tone.result} width={3.4} /><Mark x={104} y={220}>edge dashed, change arrowed</Mark>
    <Arrow x1={ox} y1={oy} x2={ox + 30 * s} y2={oy} color={tone.signal} width={3} /><Arrow x1={ox + 30 * s} y1={oy} x2={ox + 30 * s} y2={oy + 40 * s} color={tone.signal} width={3} /><Arrow x1={ox} y1={oy} x2={ox + 30 * s} y2={oy + 40 * s} color={tone.result} width={3.4} /><Mark x={ox + 15 * s} y={oy - 12}>across 30</Mark><Mark x={ox + 30 * s + 8} y={oy + 62} anchor="start">40</Mark><Mark x={ox + 30 * s + 8} y={oy + 45} anchor="start">down</Mark><Mark x={ox + 24} y={oy + 76} anchor="end" color={tone.result}>50</Mark><Note x={ox + 40} y={oy + 134}>√(30² + 40²) = 50</Note></>;
}

const cannySource = (() => { const next = gaussianNoise(4); return mapImage(grid(24, 18, (col, row) => 60 + 70 * Number(((col - 9) / 6) ** 2 + ((row - 9) / 5.4) ** 2 < 1) * (1 - 0.04 * col) + 24 * Number(col >= 19 && col <= 21 && row >= 3 && row <= 14)), value => value + 3 * next()); })();
function CannySteps() {
  const soft = blur(cannySource, 1);
  const { strength, thin } = thinEdges(soft);
  const kept = hysteresis(thin, 40, 120);
  const white = mask => mapImage(mask, value => 255 * value);
  const weak = mapImage(thin, value => value >= 120 ? 255 : value >= 40 ? 130 : 0);
  const panels = [[toCodes(mapImage(soft, v => v / 150)), '1 smooth'], [toCodes(mapImage(strength, v => v / 230)), '2 strength of change'], [weak, '3 thin: strong and weak'], [white(kept), '4 weak kept if joined']];
  return <>{panels.map(([rows, name], k) => <g key={name}><Picture x={14 + 200 * (k % 2)} y={26 + 160 * Math.floor(k / 2)} cell={7} rows={rows} /><Mark x={98 + 200 * (k % 2)} y={18 + 160 * Math.floor(k / 2)}>{name}</Mark></g>)}</>;
}

function ThreeKindsOfEdge() {
  const scene = grid(48, 14, (col, row) => col < 16 ? (col > 5 && col < 11 ? 78 : 175) : col < 32 ? (col > 20 && col < 28 ? 130 : 55) : Math.abs(col - 40) < 2 && row > 3 && row < 10 ? 245 : 55);
  const edges = mapImage(sobelMagnitude(scene), v => Math.min(255, v / 1.5));
  return <><Mark x={68} y={20}>shadow on sand</Mark><Mark x={200} y={20}>plants on water</Mark><Mark x={332} y={20}>sun on water</Mark><Picture x={8} y={30} cell={8} rows={scene} /><Picture x={8} y={156} cell={8} rows={edges} /><Mark x={200} y={288}>the edge detector marks all three</Mark></>;
}

function StripeSpectra() {
  return <>{[[4, 0, 'side to side'], [0, 2, 'up and down'], [3, 3, 'diagonal']].map(([a, b, name], k) => { const x = 12 + 132 * k; const image = stripes(16, a, b); const spectrum = magnitudes(spectrum2(image)); return <g key={name}><Mark x={x + 56} y={18}>{name}</Mark><Picture x={x} y={28} cell={7} rows={toCodes(image)} /><Picture x={x} y={172} cell={7} rows={mapImage(spectrum, v => v * 3)} /><path d={`M${x} ${172 + 59.5}h112M${x + 59.5} 172v112`} stroke={tone.weights} strokeWidth="1" strokeDasharray="2 4" /></g>; })}<Mark x={200} y={160}>spectrum of each, zero frequency in the centre</Mark></>;
}

function PhasePlaces() {
  const bar = at => grid(16, 16, (col, row) => Number(col >= at && col < at + 3 && row > 3 && row < 12));
  return <>{[3, 10].map((at, k) => { const x = 66 + 160 * k; return <g key={at}><Picture x={x} y={24} cell={7} rows={toCodes(bar(at))} /><Picture x={x} y={172} cell={7} rows={toCodes(mapImage(magnitudes(spectrum2(bar(at))), v => Math.log1p(v) / Math.log(28)))} /></g>; })}<Mark x={202} y={18}>the same post in two places</Mark><Mark x={202} y={161}>strengths are identical</Mark><Mark x={202} y={304}>the difference is only in the phase</Mark></>;
}

function CircularWrap() {
  const row = [0, 0, 0, 0, 0, 0, 0, 240];
  const out = row.map((_, k) => (row[(k + 7) % 8] + 2 * row[k] + row[(k + 1) % 8]) / 4);
  const straight = [0, 0, 0, 0, 0, 0, 60, 120];
  return <><Mark x={8} y={40} anchor="start">recorded</Mark><Pixels x={98} y={18} cell={36} rows={[row]} numbers size={13} /><Mark x={8} y={118} anchor="start">no padding</Mark><Pixels x={98} y={96} cell={36} rows={[out]} numbers size={13} /><Mark x={8} y={178} anchor="start">padded</Mark><Pixels x={98} y={156} cell={36} rows={[straight]} numbers size={13} />
    <path d="M368 58Q368 78 340 78H138Q116 78 116 90" fill="none" stroke={tone.unwanted} strokeWidth="2.4" /><path d="M110 84l6 9 6-9" fill="none" stroke={tone.unwanted} strokeWidth="2.4" /><Mark x={242} y={73} color={tone.unwanted}>right edge leaks into the left</Mark></>;
}

const restored = deblurLine({ sigma: 1.5, noise: 0.01, lambda: 0.01 });
function EnhancedOrRestored() {
  const enhanced = restored.observed.map(v => Math.min(1.15, Math.max(-0.1, 0.5 + 1.6 * (v - 0.5))));
  const plot = (y, values, color, name) => <FigurePlot x={14} y={y} w={372} h={74} xDomain={[0, 63]} yDomain={[-0.15, 1.2]}>{(px, py) => <><Curve points={lineTruth.flatMap((v, k) => [[Math.max(0, k - 0.5), v], [Math.min(63, k + 0.5), v]])} px={px} py={py} tone={tone.reference} width={1.8} dash="4 3" /><Curve points={values.map((v, k) => [k, v])} px={px} py={py} tone={color} width={2.6} /><Mark x={20} y={y - 7} anchor="start" color={color}>{name}</Mark></>}</FigurePlot>;
  return <>{plot(26, restored.observed, tone.signal, 'recorded: blurred')}{plot(134, enhanced, tone.limit, 'enhanced: more contrast, still blurred')}{plot(242, restored.restored, tone.result, 'restored: uses a model of the blur')}<Mark x={200} y={336} color={tone.reference}>dashed: the true row of light</Mark></>;
}

function InverseGain() {
  return <FigurePlot x={44} y={34} w={336} h={150} xDomain={[0, 1]} yDomain={[0, 12]} xTicks={[[0.1, '0.1'], [0.5, '0.5'], [1, '1']]} yTicks={[0, 2, 10]} xLabel="Share of the detail that survived the blur" yLabel="Gain">{(px, py) => <><Curve points={samples(h => 1 / h, 1 / 12, 1, 160)} px={px} py={py} tone={tone.unwanted} width={3} /><Curve points={samples(h => inverseGain(h, 0.04), 0, 1, 160)} px={px} py={py} tone={tone.result} width={3} /><path d={`M${px(0.1)} ${py(0)}V${py(12)}`} stroke={c.muted} strokeDasharray="4 4" /><circle cx={px(0.1)} cy={py(10)} r="5.5" fill={tone.unwanted} /><circle cx={px(0.1)} cy={py(2)} r="5.5" fill={tone.result} /><Mark x={px(0.17)} y={py(8.6)} anchor="start" color={tone.unwanted}>plain inverse: noise × 10</Mark><Mark x={px(0.36)} y={py(4)} anchor="start" color={tone.result}>held back: noise × 2</Mark></>}</FigurePlot>;
}

function EdgePositionError() {
  const edge = (at, width) => samples(x => 0.1 + 0.8 / (1 + Math.exp(-(x - at) / width)), 0, 24, 160);
  return <FigurePlot x={24} y={40} w={356} h={130} xDomain={[0, 24]} yDomain={[0, 1]} xTicks={[0, 6, 12, 14, 18, 24]} xLabel="Column (pixels)">{(px, py) => <><path d={`M${px(12)} ${py(1)}V${py(0)}`} stroke={tone.reference} strokeWidth="2.4" strokeDasharray="6 4" /><Curve points={edge(12, 1.9)} px={px} py={py} tone={tone.signal} width={2.8} /><Curve points={edge(14, 0.35)} px={px} py={py} tone={tone.result} width={3} /><Arrow x1={px(12)} y1={py(0.5)} x2={px(14)} y2={py(0.5)} color={tone.unwanted} width={3} /><Mark x={px(12)} y={28} color={tone.reference}>true edge</Mark><Mark x={px(8.6)} y={py(0.42)} anchor="end" color={tone.signal}>soft, right place</Mark><Mark x={px(15)} y={py(0.42)} anchor="start" color={tone.result}>sharp, 2 pixels off</Mark></>}</FigurePlot>;
}

function ImageToMask() {
  const mask = mapImage(water, value => 255 * Number(value > 100));
  return <><Mark x={86} y={20}>stored codes</Mark><Picture x={6} y={30} cell={8} rows={water} /><Arrow x1={172} y1={74} x2={226} y2={74} color={tone.limit} width={2.6} /><Mark x={199} y={62} color={tone.limit}>&gt; 100?</Mark><Mark x={314} y={20}>mask: yes or no</Mark><Picture x={234} y={30} cell={8} rows={mask} /><Mark x={200} y={142}>every pixel gets one answer</Mark></>;
}

const corner = grid(6, 5, (col, row) => Number((col >= 1 && col <= 2 && row >= 1 && row <= 2) || (col >= 3 && col <= 4 && row >= 3)));
function CornerTouch() {
  const [cell, y] = [26, 30];
  const first = mapImage(corner, (on, row) => Number(on && row <= 2));
  const second = mapImage(corner, (on, row) => Number(on && row >= 3));
  return <>{[[18, tone.reference], [226, tone.result]].map(([x, color], k) => <g key={x}><GridLines x={x} y={y} cell={cell} cols={6} rows={5} /><Cells x={x} y={y} cell={cell} mask={first} color={tone.result} /><Cells x={x} y={y} cell={cell} mask={second} color={color} /><circle cx={x + 3 * cell} cy={y + 3 * cell} r="7" fill="none" stroke={c.ink} strokeWidth="2.4" /><Mark x={x + 78} y={20}>{k ? 'corners join' : 'corners do not join'}</Mark><Mark x={x + 78} y={182}>{k ? 'one region' : 'two regions'}</Mark></g>)}</>;
}

function CutoffPolarity() {
  const row = (y, name, values, fill) => <g><Mark x={150} y={y + 29} anchor="end">{name}</Mark><Pixels x={166} y={y} cell={48} rows={[values]} numbers size={16} fill={fill} /></g>;
  const light = value => value ? tone.result : c.plot;
  return <><g>{row(16, 'pixel codes', [79, 80, 81])}</g><path d="M166 74H310" stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" /><Mark x={320} y={79} anchor="start" color={tone.limit}>cutoff 80</Mark>
    {[['bright rule: > 80', [0, 0, 1]], ['inverse rule: ≤ 80', [1, 1, 0]]].map(([name, values], k) => <g key={name}><Mark x={150} y={113 + 62 * k} anchor="end">{name}</Mark>{values.map((v, i) => <g key={i}><rect x={166 + 48 * i} y={86 + 62 * k} width="46" height="42" fill={light(v)} fillOpacity={v ? 0.35 : 1} stroke={v ? tone.result : c.axis} strokeWidth="2" /><Label x={189 + 48 * i} y={113 + 62 * k} size={16} mono halo="none">{v}</Label></g>)}</g>)}</>;
}

function UnevenLight() {
  const at = 5;
  const local = applyKernel(segmentationImage, Array.from({ length: 5 }, () => Array(5).fill(1 / 25)))[at];
  const row = segmentationImage[at];
  return <><FigurePlot x={44} y={34} w={340} h={150} xDomain={[-0.5, 17.5]} yDomain={[0, 220]} xTicks={[0, 5, 10, 15]} yTicks={[0, 126, 200]} xLabel="Column" yLabel="Code">{(px, py) => <><rect x={px(1.5)} width={px(3) - px(0)} y={py(220)} height={py(0) - py(220)} fill={tone.reference} fillOpacity=".14" /><rect x={px(11.5)} width={px(3) - px(0)} y={py(220)} height={py(0) - py(220)} fill={tone.reference} fillOpacity=".14" /><Curve points={row.flatMap((v, k) => [[k - 0.5, v], [k + 0.5, v]])} px={px} py={py} tone={tone.signal} width={2.6} /><path d={`M${px(-0.5)} ${py(126)}H${px(17.5)}`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="7 4" /><Curve points={local.map((v, k) => [k, v + 6])} px={px} py={py} tone={tone.result} width={2.6} dash="2 4" /><Mark x={px(3)} y={py(204)} color={tone.reference}>target</Mark><Mark x={px(13)} y={py(204)} color={tone.reference}>target</Mark><Mark x={px(8)} y={py(136)} color={tone.limit}>one cutoff</Mark></>}</FigurePlot><path d="M70 246h28" stroke={tone.result} strokeWidth="2.6" strokeDasharray="2 4" /><Mark x={106} y={251} anchor="start">local mean plus 6 follows the light</Mark></>;
}

function OtsuSplit() {
  const counts = histogram(water.flat(), 32);
  const curve = otsuCurve(counts);
  const [top, best] = [Math.max(...counts), curve.indexOf(Math.max(...curve))];
  const cutoff = 8 * (best + 1);
  return <FigurePlot x={24} y={34} w={356} h={130} xDomain={[0, 192]} yDomain={[0, 1.12]} xTicks={[0, [cutoff, String(cutoff)], 128, 192]} xLabel="Pixel code">{(px, py) => <>{counts.slice(0, 24).map((n, k) => n > 0 && <rect key={k} x={px(8 * k)} width={px(8) - px(0) - 1} y={py(n / top)} height={py(0) - py(n / top)} fill={tone.signal} fillOpacity=".5" />)}<Curve points={curve.slice(0, 24).map((v, k) => [8 * (k + 1), v / Math.max(...curve)])} px={px} py={py} tone={tone.weights} width={2.6} /><path d={`M${px(cutoff)} ${py(1.12)}V${py(0)}`} stroke={tone.limit} strokeWidth="2.6" strokeDasharray="6 4" /><Mark x={px(cutoff) - 8} y={24} anchor="end">water</Mark><Mark x={px(cutoff) + 8} y={24} anchor="start">plants</Mark><Mark x={px(154)} y={py(0.74)} color={tone.weights}>how well a</Mark><Mark x={px(154)} y={py(0.6)} color={tone.weights}>split separates</Mark></>}</FigurePlot>;
}

function ValidRegion() {
  const [x, y, cell] = [80, 28, 10];
  return <><Picture x={x} y={y} cell={cell} rows={basin} /><rect x={x + 160} y={y} width="80" height="160" fill={tone.unwanted} fillOpacity=".42" /><path d={Array.from({ length: 11 }, (_, k) => `M${x + 160} ${y + 14 + 14 * k}l${Math.min(80, 14 + 14 * k)} ${-Math.min(80, 14 + 14 * k)}`).join('')} stroke={tone.unwanted} strokeWidth="1.6" /><rect x={x + 10} y={y + 50} width="190" height="100" fill="none" stroke={tone.reference} strokeWidth="3" /><Mark x={x + 200} y={20} color={tone.unwanted}>glare: not usable</Mark><Mark x={x + 60} y={20} color={tone.reference}>region to measure</Mark><Mark x={200} y={210}>15 of 19 columns usable: 79% coverage</Mark></>;
}

const blob = grid(9, 8, (col, row) => Number((row >= 2 && row <= 5 && col >= 2 && col <= 5) || (row === 3 && col === 6) || (row === 6 && col === 7)));
function ErodeDilate() {
  const cell = 13;
  const [less, more] = [morphology(blob, 'erosion'), morphology(blob, 'dilation')];
  return <>{[['mask', blob], ['erosion', less], ['dilation', more]].map(([name, mask], k) => { const x = 8 + 132 * k; return <g key={name}><Mark x={x + 58} y={20}>{name}</Mark><GridLines x={x} y={30} cell={cell} cols={9} rows={8} /><Cells x={x} y={30} cell={cell} mask={mask} />{k > 0 && <Cells x={x} y={30} cell={cell} mask={blob} color={c.ink} outline />}</g>; })}
    <rect x="30" y="160" width="39" height="39" fill={tone.weights} fillOpacity=".3" stroke={tone.weights} strokeWidth="2.4" /><circle cx="49.5" cy="179.5" r="4" fill={tone.weights} /><Mark x={86} y={176} anchor="start" color={tone.weights}>3 × 3 element</Mark><Mark x={86} y={194} anchor="start">erosion: all nine on. dilation: any one on.</Mark></>;
}

function OpeningClosing() {
  const cell = 8.4;
  return <>{[['original', morphologyFixture], ['opening', morphology(morphologyFixture, 'opening')], ['closing', morphology(morphologyFixture, 'closing')]].map(([name, mask], k) => { const x = 5 + 132 * k; return <g key={name}><Mark x={x + 63} y={20}>{name}</Mark><GridLines x={x} y={30} cell={cell} cols={15} rows={10} /><Cells x={x} y={30} cell={cell} mask={mask} />{k > 0 && <Cells x={x} y={30} cell={cell} mask={mapImage(mask, (on, r, col) => Number(Boolean(on) !== Boolean(morphologyFixture[r][col])))} color={k === 1 ? tone.unwanted : tone.reference} opacity={0.75} />}</g>; })}<Mark x={200} y={136} color={tone.unwanted}>removed</Mark><Mark x={332} y={136} color={tone.reference}>added</Mark></>;
}

function FourOrEight() {
  const cell = 34;
  const colors = [tone.result, tone.reference, tone.weights];
  return <>{[[50, '4 neighbours', '3 groups'], [248, '8 neighbours', '1 group']].map(([x, name, count], k) => <g key={x}><Mark x={x + 51} y={20}>{name}</Mark><GridLines x={x} y={30} cell={cell} cols={3} rows={3} />{[0, 1, 2].map(i => <g key={i}><rect x={x + i * cell + 1} y={30 + i * cell + 1} width={cell - 2} height={cell - 2} fill={k ? tone.result : colors[i]} fillOpacity=".5" stroke={k ? tone.result : colors[i]} strokeWidth="2" /><Label x={x + (i + 0.5) * cell} y={30 + (i + 0.5) * cell + 5} mono halo="none">{k ? 1 : i + 1}</Label></g>)}<Mark x={x + 51} y={154}>{count}</Mark></g>)}</>;
}

const fine = toCodes(capture(48, 32)).slice(9, 31).map(row => row.slice(0, 38));
const fineTruth = capture(48, 32, { light: (u, v) => Number(isVegetation(u, v)) }).slice(9, 31).map(row => row.slice(0, 38).map(value => Number(value > 0.5)));
function MaskPipeline() {
  const next = gaussianNoise(12);
  const image = mapImage(fine, value => Math.max(0, Math.min(255, value + 16 * next())));
  const raw = thresholdImage(image, 98);
  const clean = morphology(morphology(raw, 'opening'), 'closing');
  const score = maskOverlap(clean, fineTruth);
  const panel = (k, name) => ({ x: 14 + 200 * (k % 2), y: 28 + 136 * Math.floor(k / 2), name });
  const names = ['1 image', '2 above the cutoff', '3 specks removed', '4 checked by labels'];
  return <>{names.map((name, k) => { const { x, y } = panel(k, name); return <g key={name}><Mark x={x + 86} y={y - 8}>{name}</Mark>{k === 0 ? <Picture x={x} y={y} cell={4.5} rows={image} /> : <><rect x={x} y={y} width={171} height={99} fill={c.plot} stroke={c.axis} /><Cells x={x} y={y} cell={4.5} mask={k === 1 ? raw : k === 2 ? clean : mapImage(clean, (on, r, col) => on && fineTruth[r][col])} color={tone.result} />{k === 3 && <><Cells x={x} y={y} cell={4.5} mask={mapImage(clean, (on, r, col) => on && !fineTruth[r][col])} color={tone.limit} opacity={0.85} /><Cells x={x} y={y} cell={4.5} mask={mapImage(clean, (on, r, col) => !on && fineTruth[r][col])} color={tone.unwanted} opacity={0.85} /></>}</>}</g>; })}
    <Mark x={200} y={290}>{`${score.intersection} right, ${score.falsePositive} extra, ${score.falseNegative} missed: overlap ${num(score.iou)}`}</Mark></>;
}

function Watershed() {
  const ground = x => 150 - 82 * Math.exp(-(((x - 200) / 26) ** 2)) - 110 * Math.exp(-(((x - 40) / 34) ** 2)) - 110 * Math.exp(-(((x - 360) / 34) ** 2));
  const line = samples(ground, 40, 360, 160);
  const level = 78;
  const left = line.filter(([x, y]) => x < 200 && y > level);
  const right = line.filter(([x, y]) => x >= 200 && y > level);
  const pool = (points, color) => <path d={`M${points[0][0]} ${level}L${points.map(p => p.join(' ')).join('L')}L${points.at(-1)[0]} ${level}Z`} fill={color} fillOpacity=".35" stroke={color} />;
  return <>{pool(left, tone.result)}{pool(right, tone.reference)}<path d={'M' + line.map(p => p.join(' ')).join('L')} fill="none" stroke={c.ink} strokeWidth="2.6" /><circle cx="118" cy="146" r="5" fill={tone.result} /><circle cx="282" cy="146" r="5" fill={tone.reference} /><Mark x={118} y={170}>seed 1</Mark><Mark x={282} y={170}>seed 2</Mark><path d="M200 62V216" stroke={tone.limit} strokeWidth="2.4" strokeDasharray="5 4" /><Mark x={200} y={50} color={tone.limit}>fronts meet here</Mark>
    <path d="M200 208A38 38 0 1 0 200 262Z" fill={tone.result} fillOpacity=".4" stroke={tone.result} strokeWidth="2" /><path d="M200 208A38 38 0 1 1 200 262Z" fill={tone.reference} fillOpacity=".4" stroke={tone.reference} strokeWidth="2" /><path d="M200 204V266" stroke={tone.limit} strokeWidth="3" /><Mark x={20} y={240} anchor="start">two touching</Mark><Mark x={20} y={257} anchor="start">patches</Mark></>;
}

function OverlapCounts() {
  const truth = grid(9, 6, (col, row) => Number(col >= 2 && col <= 6 && row >= 1 && row <= 4));
  const guess = grid(9, 6, (col, row) => Number(col >= 2 && col <= 7 && row >= 1 && row <= 3));
  const [x, y, cell] = [14, 16, 26];
  const pick = rule => mapImage(truth, (on, r, col) => Number(rule(on, guess[r][col])));
  const keys = [[tone.result, '15 in both'], [tone.limit, '3 extra'], [tone.unwanted, '5 missed']];
  return <><GridLines x={x} y={y} cell={cell} cols={9} rows={6} /><Cells x={x} y={y} cell={cell} mask={pick((t, p) => t && p)} color={tone.result} /><Cells x={x} y={y} cell={cell} mask={pick((t, p) => !t && p)} color={tone.limit} /><Cells x={x} y={y} cell={cell} mask={pick((t, p) => t && !p)} color={tone.unwanted} />
    {keys.map(([color, text], k) => <g key={text}><rect x="268" y={22 + 30 * k} width="18" height="18" fill={color} fillOpacity=".55" stroke={color} /><Mark x={296} y={36 + 30 * k} anchor="start">{text}</Mark></g>)}<path d="M268 116h112" stroke={tone.world} /><Mark x={268} y={138} anchor="start">15 ÷ 23</Mark><Mark x={268} y={158} anchor="start" color={tone.result}>IoU = 0.652</Mark></>;
}

function ObliqueFootprint() {
  const [cx, cy, ground] = [52, 44, 170];
  const angles = [28, 38, 48, 58, 68];
  const hits = angles.map(a => cx + (ground - cy) * Math.tan(a * Math.PI / 180));
  return <><Camera x={cx} y={cy} turn={42} color={c.ink} /><path d={`M10 ${ground}H392`} stroke={tone.world} strokeWidth="2.4" />{hits.map((x, k) => <path key={k} d={`M${cx} ${cy}L${x} ${ground}`} stroke={tone.weights} strokeWidth="1.8" />)}{hits.slice(1).map((x, k) => <g key={k}><path d={`M${hits[k] + 2} ${ground + 9}H${x - 2}`} stroke={k === 0 ? tone.reference : k === 3 ? tone.unwanted : tone.signal} strokeWidth="6" /></g>)}<Mark x={(hits[0] + hits[1]) / 2} y={ground + 34} color={tone.reference}>near</Mark><Mark x={(hits[3] + hits[4]) / 2} y={ground + 34} color={tone.unwanted}>far pixel covers more</Mark><Mark x={236} y={36}>equal steps in the picture</Mark></>;
}

export default {
  'image-operators-introduction': [200, SpotOrTarget],
  'window-past-the-edge': [204, WindowPastTheEdge],
  'spatial-kernels': [212, OneResponse],
  'border-rules': [218, BorderRules],
  'signed-response': [280, SignedResponse],
  'smoothing-and-sharpening': [288, GaussianAndStep],
  'mean-or-median': [202, MeanOrMedian],
  'unsharp-steps': [284, UnsharpSteps],
  'sobel-and-canny': [232, GradientTriangle],
  'canny-steps': [322, CannySteps],
  'three-kinds-of-edge': [300, ThreeKindsOfEdge],
  'spatial-frequency': [296, StripeSpectra],
  'phase-places-detail': [316, PhasePlaces],
  'circular-wrap': [206, CircularWrap],
  'restoration-and-enhancement': [350, EnhancedOrRestored],
  'inverse-gain': [234, InverseGain],
  'edge-position-error': [220, EdgePositionError],
  'image-regions-introduction': [156, ImageToMask],
  'corner-touch': [196, CornerTouch],
  thresholding: [204, CutoffPolarity],
  'uneven-light-profile': [262, UnevenLight],
  'otsu-split': [214, OtsuSplit],
  'valid-region': [224, ValidRegion],
  'morphology-and-components': [212, ErodeDilate],
  'opening-and-closing': [148, OpeningClosing],
  'four-or-eight': [168, FourOrEight],
  'classical-segmentation': [302, MaskPipeline],
  watershed: [282, Watershed],
  'overlap-counts': [186, OverlapCounts],
  'oblique-footprint': [216, ObliqueFootprint],
};
