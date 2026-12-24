import React from 'react';
import { compressImage, makeImage } from '../labs/image-model.js';
import { imageBlock, codeGreyBlock, quantise } from '../labs/codec-models.js';
import { cosineBasis, cosineForward, haarForward, sampleSignals } from '../labs/representations.js';
import { Arrow, c, Cells, Curve, FigurePlot, inEights, Label, Mark, Note, num, Pixels, signed, Stems, tone } from './parts.jsx';

const basis = cosineBasis(8);
/** Eight values as sticks around their own zero line. */
function Sticks({ x, y, w, scale, values, color, r = 3.6, width = 2.2, line = true }) {
  const step = w / values.length;
  return <g>{line && <path d={`M${x} ${y}h${w}`} stroke={c.axis} strokeWidth="1.4" />}<Stems points={values.map((v, k) => [k, v])} px={k => x + (k + 0.5) * step} py={v => y - v * scale} tone={color} r={r} width={width} /></g>;
}

function FlatPlusSlope() {
  const pixels = [[100, 110, 120, 130, 140, 150, 160, 170]]; const mean = 135;
  return <><Mark x={14} y={22} anchor="start">a patch of sky</Mark><Pixels x={14} y={30} cell={46} rows={pixels} numbers />
    <Label x={14} y={112} anchor="start" size={16}>=</Label><Mark x={36} y={112} anchor="start">its mean, 135</Mark><Pixels x={14} y={122} cell={22} rows={[Array(8).fill(mean)]} /><Label x={200} y={140} size={18}>+</Label>
    <Mark x={218} y={112} anchor="start">a slope</Mark><path d="M218 132H390" stroke={c.axis} strokeWidth="1.4" />{pixels[0].map((v, k) => <rect key={k} x={222 + 21 * k} y={v > mean ? 132 - (v - mean) * 0.5 : 132} width="16" height={Math.abs(v - mean) * 0.5} fill={tone.model} fillOpacity=".5" />)}
    <Mark x={102} y={174} color={tone.model}>1 number</Mark><Mark x={304} y={174} color={tone.model}>1 more number</Mark><Note x={200} y={200}>two numbers describe all eight pixels</Note></>;
}

function KeepOrRound() {
  const row = (y, name, coefficients, decoded, exact) => <><Mark x={12} y={y} anchor="start">{name}</Mark><Cells x={12} y={y + 10} w={62} values={coefficients} color={tone.model} /><Arrow x1={144} y1={y + 23} x2={172} y2={y + 23} color={c.muted} /><Cells x={182} y={y + 10} w={46} values={decoded} color={exact ? tone.exact : tone.error} dash={exact ? undefined : '4 3'} /></>;
  return <>{row(26, 'numbers kept as they are', ['16.97', '5.66'], [16, 8], true)}<Mark x={286} y={54} anchor="start" color={tone.exact}>exactly 16 and 8</Mark>{row(92, 'numbers rounded to tens', ['20', '10'], ['21.2', '7.1'], false)}<Mark x={286} y={120} anchor="start" color={tone.error}>close to them</Mark><Note x={200} y={160}>changing the description loses nothing, rounding does</Note></>;
}

function WeightedSum() {
  const signal = [16, 16, 16, 16, 64, 64, 64, 64]; const pattern = basis[1]; const products = signal.map((v, k) => v * pattern[k]); const total = products.reduce((a, b) => a + b, 0);
  return <><Mark x={12} y={22} anchor="start" color={tone.original}>samples</Mark><Sticks x={110} y={78} w={200} scale={0.8} values={signal} color={tone.original} /><Mark x={12} y={108} anchor="start" color={tone.model}>pattern</Mark><Sticks x={110} y={122} w={200} scale={50} values={pattern} color={tone.model} />
    <Mark x={12} y={176} anchor="start">products</Mark><Sticks x={110} y={176} w={200} scale={1.1} values={products} color={tone.decoded} /><Label x={96} y={64} size={18}>×</Label><Label x={96} y={150} size={18}>=</Label><Arrow x1={318} y1={176} x2={342} y2={176} color={c.muted} /><Label x={366} y={172} size={15} mono tone={tone.decoded}>{num(total, 1)}</Label><Note x={362} y={192}>the sum</Note><Note x={200} y={238}>far from zero, so the samples hold much of this pattern</Note></>;
}

function CosinePatterns() {
  const bars = (x, name, signal) => { const values = cosineForward(sampleSignals[signal]); return <><Mark x={x + 76} y={176}>{name}</Mark><path d={`M${x} 232h152`} stroke={c.axis} strokeWidth="1.4" />{values.map((v, k) => <rect key={k} x={x + 3 + 19 * k} y={v > 0 ? 232 - 0.42 * v : 232} width="13" height={Math.max(1, 0.42 * Math.abs(v))} fill={tone.model} fillOpacity=".55" stroke={tone.model} />)}{[0, 1, 7].map(k => <Label key={k} x={x + 9.5 + 19 * k} y={278} size={13} tone={c.muted} mono>{k}</Label>)}</>; };
  return <><Mark x={14} y={20} anchor="start">the eight patterns, from flat to fast</Mark>{basis.map((pattern, k) => { const x = 14 + 96 * (k % 4); const y = 48 + 60 * Math.floor(k / 4); return <g key={k}><path d={`M${x} ${y}h84`} stroke={c.grid} strokeWidth="1.2" /><path d={'M' + Array.from({ length: 41 }, (_, n) => `${(x + 2.1 * n).toFixed(1)} ${(y - 34 * Math.sqrt((k ? 2 : 1) / 8) * Math.cos(Math.PI * k * n / 40)).toFixed(1)}`).join('L')} fill="none" stroke={tone.model} strokeWidth="2" />{pattern.map((v, n) => <circle key={n} cx={x + (n + 0.5) * 10.5} cy={y - 34 * v} r="2.6" fill={tone.model} />)}</g>; })}{bars(28, 'a ramp needs few', 'Ramp')}{bars(222, 'an edge needs more', 'Edge')}</>;
}

function HaarSplit() {
  const bar = (x, base, value, color, label) => <g><rect x={x - 22} y={value >= 0 ? base - 12 * value : base} width="44" height={12 * Math.abs(value)} fill={color} fillOpacity=".35" stroke={color} strokeWidth="1.8" /><Mark x={x} y={base - 12 * value - 8}>{label}</Mark></g>;
  return <><Mark x={74} y={20}>two samples</Mark>{bar(48, 122, 6, tone.original, '6')}{bar(100, 122, 2, tone.original, '2')}<path d="M20 122H128" stroke={c.axis} strokeWidth="1.6" /><Arrow x1={138} y1={90} x2={162} y2={90} color={c.muted} />
    <Mark x={226} y={20} color={tone.model}>stored</Mark>{bar(200, 122, 8 / Math.SQRT2, tone.model, '8/√2')}{bar(254, 122, 4 / Math.SQRT2, tone.model, '4/√2')}<path d="M172 122H282" stroke={c.axis} strokeWidth="1.6" /><Mark x={200} y={142}>sum</Mark><Mark x={256} y={142}>difference</Mark>
    <Arrow x1={296} y1={76} x2={318} y2={64} color={c.muted} /><Arrow x1={296} y1={142} x2={318} y2={160} color={c.muted} /><Mark x={354} y={36} color={tone.exact}>keep both</Mark><Cells x={326} y={46} w={29} values={['6', '2']} color={tone.exact} /><Mark x={350} y={146} color={tone.error}>drop one</Mark><Cells x={326} y={156} w={29} values={['4', '4']} color={tone.error} /><Note x={150} y={184}>without the difference both become the mean</Note></>;
}

function HaarLevels() {
  const signal = sampleSignals.Edge; const coefficients = haarForward(signal);
  const group = (y, from, count, name) => { const span = 320 / count; return <g><Mark x={8} y={y + 5} anchor="start">{name}</Mark>{coefficients.slice(from, from + count).map((v, k) => { const big = Math.abs(v) > 1e-9; return <g key={k}><rect x={72 + k * span + 2} y={y - 13} width={span - 4} height="28" rx="3" fill={big ? tone.model : c.plot} fillOpacity={big ? 0.32 : 1} stroke={big ? tone.model : c.axis} strokeWidth="1.6" /><Label x={72 + (k + 0.5) * span} y={y + 6} size={13} mono halo="none">{num(v, 1)}</Label></g>; })}</g>; };
  return <><Pixels x={72} y={18} cell={40} rows={[signal]} max={90} numbers /><Mark x={8} y={43} anchor="start">samples</Mark>{group(88, 4, 4, 'pairs')}{group(126, 2, 2, 'fours')}{group(164, 1, 1, 'halves')}{group(202, 0, 1, 'sum')}<Note x={200} y={238}>only the step between the halves needs a difference</Note></>;
}

function RoundToStep() {
  const x = v => 200 + 9.6 * v; const { decoded } = quantise(-11, 6);
  return <><Mark x={14} y={22} anchor="start">step 6: every value goes to the nearest mark</Mark><path d="M14 104H386" stroke={c.axis} strokeWidth="1.8" />{[-3, -2, -1, 0, 1, 2, 3].map(k => <g key={k}><rect x={x(6 * k - 3) + 2} y="88" width={9.6 * 6 - 4} height="32" fill={tone.model} fillOpacity={k === -2 ? 0.42 : 0.13} /><path d={`M${x(6 * k)} 84v40`} stroke={tone.model} strokeWidth="2.6" /><Label x={x(6 * k)} y={142} size={13} mono>{num(6 * k)}</Label><Label x={x(6 * k)} y={166} size={13} mono tone={tone.model}>{num(k)}</Label></g>)}
    <circle cx={x(-11)} cy="104" r="6" fill={tone.original} /><path d={`M${x(-11)} 74V96`} stroke={tone.original} strokeWidth="2" /><Mark x={x(-11) - 2} y={64} color={tone.original}>−11</Mark><Arrow x1={x(-11) + 26} y1={60} x2={x(-11) + 48} y2={60} color={c.muted} /><Mark x={x(-11) + 54} y={64} anchor="start">{`send index −2, decode ${num(decoded)}`}</Mark><Mark x={386} y={188} anchor="end" color={tone.model}>index that is sent</Mark></>;
}

const pairs = [[33, 36], [40, 64], [66, 41], [64, 66], [88, 108], [102, 86], [112, 124], [127, 101], [138, 160], [168, 144], [170, 170], [147, 136], [36, 118], [50, 146], [74, 122], [122, 66], [140, 80], [160, 52]];
const book = [[49, 50], [107, 104], [155, 154], [54, 126], [142, 60]];
function Codebook() {
  const nearest = p => book.reduce((best, b, k) => Math.hypot(p[0] - b[0], p[1] - b[1]) < Math.hypot(p[0] - book[best][0], p[1] - book[best][1]) ? k : best, 0);
  return <><FigurePlot x={52} y={34} w={208} h={176} xDomain={[20, 180]} yDomain={[20, 180]} xTicks={[40, 100, 160]} yTicks={[40, 100, 160]} xLabel="First pixel of a pair" yLabel="Second pixel">{(px, py) => <>{pairs.map((p, k) => { const b = book[nearest(p)]; return <g key={k}><path d={`M${px(p[0])} ${py(p[1])}L${px(b[0])} ${py(b[1])}`} stroke={tone.model} strokeWidth="1.4" /><circle cx={px(p[0])} cy={py(p[1])} r="3.8" fill={tone.original} /></g>; })}{book.map((b, k) => <g key={k}><rect x={px(b[0]) - 9} y={py(b[1]) - 9} width="18" height="18" rx="3" fill={c.plot} stroke={tone.model} strokeWidth="2" /><Label x={px(b[0])} y={py(b[1]) + 4.7} size={13} mono halo="none">{k}</Label></g>)}</>}</FigurePlot>
    <Mark x={334} y={34}>shared list</Mark>{book.map((b, k) => <g key={k}><Label x={286} y={62 + 34 * k} size={14} mono tone={tone.model}>{k}</Label><Pixels x={302} y={46 + 34 * k} cell={24} rows={[b]} /></g>)}<Note x={334} y={230}>send 0 to 4</Note></>;
}

function Saturation() {
  const curve = (from, to) => Array.from({ length: 401 }, (_, k) => { const v = from + (to - from) * k / 400; return [v, quantise(v, 10, 40).error]; });
  return <FigurePlot x={52} y={34} w={326} h={164} xDomain={[-60, 60]} yDomain={[-22, 22]} xTicks={[-60, -40, -20, 0, 20, 40, 60]} yTicks={[-20, -5, 5, 20]} xLabel="Input" yLabel="Decoded minus input">{(px, py) => <><rect x={px(-45)} y={py(5)} width={px(45) - px(-45)} height={py(-5) - py(5)} fill={tone.exact} fillOpacity=".16" /><Curve points={curve(-45, 45)} px={px} py={py} tone={tone.model} /><Curve points={curve(45.01, 60)} px={px} py={py} tone={tone.error} width={3} /><Curve points={curve(-60, -45.01)} px={px} py={py} tone={tone.error} width={3} /><Mark x={px(0)} y={py(8)} color={tone.exact}>step 10: at most 5 either way</Mark><Mark x={px(43)} y={py(-17)} anchor="end" color={tone.error}>past the last level, 40</Mark></>}</FigurePlot>;
}

const detail = imageBlock('Fine detail', 8, 8);
function SmallOnesVanish() {
  const panel = (x, step) => { const { indices, steps, kept } = codeGreyBlock(detail, step); return <><Mark x={x + 80} y={20}>{`first step ${step}`}</Mark><Pixels x={x} y={30} cell={20} rows={inEights(indices)} fill={v => v ? `color-mix(in srgb, ${tone.model} ${Math.min(85, 30 + 9 * Math.abs(v))}%, var(--plot))` : c.plot} /><Mark x={x + 80} y={212}>{`${kept} of 64 left`}</Mark><Note x={x + 80} y={232}>{`last step ${steps[63]}`}</Note></>; };
  return <>{panel(20, 4)}{panel(220, 40)}</>;
}

const curves = ['Cosine blocks', 'Haar blocks'].map(mode => [4, 8, 12, 20, 28, 36, 48, 64].map(step => { const r = compressImage(makeImage('Fine detail'), step, mode); return { step, bpp: r.bpp, rmse: Math.sqrt(r.mse) }; }));
function RatePlot() {
  return <><FigurePlot x={48} y={34} w={330} h={186} xDomain={[0, 8]} yDomain={[0, 10]} xTicks={[0, 2, 4, 6, 8]} yTicks={[0, 2, 4, 6, 8, 10]} xLabel="Stored bits per pixel" yLabel="Typical error (levels)">{(px, py) => <><rect x={px(0)} y={py(5)} width={px(3) - px(0)} height={py(0) - py(5)} fill={tone.limit} fillOpacity=".14" stroke={tone.limit} strokeWidth="1.8" strokeDasharray="6 4" />{curves.map((points, k) => <g key={k}><Curve points={points.map(p => [p.bpp, p.rmse])} px={px} py={py} tone={k ? tone.decoded : tone.model} dash={k ? undefined : '6 4'} />{points.map(p => <circle key={p.step} cx={px(p.bpp)} cy={py(p.rmse)} r="4.4" fill={k ? tone.decoded : tone.model} />)}</g>)}<Mark x={px(0.15)} y={py(0.6)} anchor="start" color={tone.limit}>both limits met</Mark><Mark x={px(4.6)} y={py(7.4)} anchor="start" color={tone.model}>cosine blocks</Mark><Mark x={px(2.15)} y={py(7.3)} anchor="start" color={tone.decoded}>Haar blocks</Mark></>}</FigurePlot><Note x={200} y={282}>down and to the left is better</Note></>;
}

function ErrorLedger() {
  const rows = [['pixel errors', [0, -2, 2, 0], tone.error], ['squared', [0, 4, 4, 0], tone.model]];
  return <>{rows.map(([name, values, color], r) => <g key={name}><Mark x={14} y={40 + 52 * r} anchor="start">{name}</Mark><Cells x={120} y={22 + 52 * r} w={44} values={values.map(v => num(v))} color={color} /></g>)}<Arrow x1={306} y1={87} x2={328} y2={87} color={c.muted} /><Mark x={362} y={82}>mean</Mark><Label x={362} y={102} size={16} mono>2</Label><path d="M362 112V134" stroke={c.muted} strokeWidth="2" /><Mark x={362} y={150}>√2 ≈ 1.41</Mark>
    {[['mean squared error', '2 squared levels'], ['root mean square error', '1.41 levels'], ['largest error', '2 levels']].map(([name, value], k) => <g key={name}><Mark x={14} y={150 + 24 * k} anchor="start">{name}</Mark><Mark x={186} y={150 + 24 * k} anchor="start" color={k === 2 ? tone.error : tone.model}>{value}</Mark></g>)}</>;
}

function SameAverage() {
  const spread = Array.from({ length: 16 }, (_, k) => (k * 7) % 3 ? 1 : -1); const single = Array.from({ length: 16 }, (_, k) => k === 9 ? 4 : 0);
  const panel = (x, name, values) => <><Mark x={x + 84} y={22}>{name}</Mark><path d={`M${x} 110h168`} stroke={c.axis} strokeWidth="1.4" />{values.map((v, k) => v ? <rect key={k} x={x + 2 + 10.5 * k} y={v > 0 ? 110 - 17 * v : 110} width="7" height={17 * Math.abs(v)} fill={tone.error} fillOpacity=".6" /> : null)}<path d={`M${x} ${110 - 34}h168`} stroke={tone.limit} strokeWidth="2" strokeDasharray="6 4" /></>;
  return <>{panel(16, 'sixteen errors of 1', spread)}{panel(216, 'one error of 4', single)}<Mark x={100} y={156}>mean square: 16 ÷ 16 = 1</Mark><Mark x={300} y={156}>mean square: 16 ÷ 16 = 1</Mark><Mark x={100} y={178} color={tone.exact}>largest 1</Mark><Mark x={300} y={178} color={tone.error}>largest 4, over the limit</Mark><path d="M96 200h26" stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" /><Mark x={130} y={204.5} anchor="start">limit of 2 for any pixel</Mark></>;
}

export default {
  'what-can-the-decoder-reconstruct': [212, FlatPlusSlope], 'keep-or-round': [174, KeepOrRound],
  'weighted-sum': [250, WeightedSum], 'cosine-patterns': [288, CosinePatterns], 'cosines-and-wavelets': [196, HaarSplit], 'haar-levels': [250, HaarLevels],
  'coefficient-quantisation': [200, RoundToStep], codebook: [262, Codebook], saturation: [250, Saturation], 'small-ones-vanish': [244, SmallOnesVanish],
  'rate-distortion-and-metrics': [294, RatePlot], 'error-ledger': [212, ErrorLedger], 'same-average': [218, SameAverage],
};
