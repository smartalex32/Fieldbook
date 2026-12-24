import React from 'react';
import { compressImage, imageNames, makeImage } from '../labs/image-model.js';
import { clickSignal, clickStart, occupancy, pathTimes, scanPoints, scanWidth, windowCoding } from '../labs/codec-models.js';
import { measurementAudit } from '../labs/signal-model.js';
import { Arrow, c, Cells, Curve, FigurePlot, Label, Mark, Note, num, Stems, tone } from './parts.jsx';

const audit = measurementAudit(10, 216);
function TwoReaders() {
  const plot = (x, zoom) => <FigurePlot x={x} y={36} w={150} h={112} xDomain={[0, 11]} yDomain={zoom ? [21, 22.2] : [0, 40]} xTicks={[0, 11]} yTicks={zoom ? [21, 21.6, 22] : [0, 20, 40]}>{(px, py) => <>{zoom && <path d={`M${px(0)} ${py(21.6)}H${px(11)}`} stroke={tone.limit} strokeWidth="2" strokeDasharray="6 4" />}{[[audit.original, tone.original, undefined], [audit.reconstructed, tone.decoded, '5 4']].map(([values, color, dash]) => <Curve key={color} points={values.map((v, k) => [k, v]).filter(([, v]) => !zoom || v >= 21)} px={px} py={py} tone={color} dash={dash} />)}</>}</FigurePlot>;
  return <><Mark x={117} y={24}>seen by the operator</Mark>{plot(42, false)}<Mark x={315} y={24}>seen by the scientist</Mark>{plot(240, true)}<Mark x={117} y={190}>the same picture</Mark><Mark x={315} y={190} color={tone.error}>the alarm starts early</Mark><path d="M52 212h24" stroke={tone.original} strokeWidth="2.4" /><Mark x={84} y={216.5} anchor="start">recorded</Mark><path d="M168 212h24" stroke={tone.decoded} strokeWidth="2.4" strokeDasharray="5 4" /><Mark x={200} y={216.5} anchor="start">decoded</Mark><path d="M282 212h24" stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" /><Mark x={314} y={216.5} anchor="start">alarm</Mark></>;
}

function ProtectResult() {
  const panel = (x, name, a, b, color) => { const py = v => 150 - (v - 9) * 74; return <><Mark x={x + 80} y={22}>{name}</Mark><path d={`M${x} 150h160`} stroke={c.axis} strokeWidth="1.6" />{[a, b].map((v, k) => <g key={k}><rect x={x + 14 + 72 * k} y={py(v)} width="60" height={150 - py(v)} fill={color} fillOpacity=".25" stroke={color} strokeWidth="1.8" /><Mark x={x + 44 + 72 * k} y={py(v) - 8}>{`${v.toFixed(1)} m`}</Mark></g>)}<Mark x={x + 80} y={174}>{`step up: ${num(b - a, 1)} m`}</Mark></>; };
  return <>{panel(16, 'recorded levels', 9.8, 10.2, tone.original)}{panel(224, 'rounded to 0.5 m', 10, 10, tone.decoded)}<Arrow x1={186} y1={100} x2={212} y2={100} color={c.muted} /><Mark x={200} y={204} color={tone.error}>each level moved 0.2 m, and the step vanished</Mark></>;
}

function PcmLedger() {
  const wave = t => 3.2 * Math.sin(2 * Math.PI * t / 16); const s = 340 / 1536;
  return <><FigurePlot x={40} y={34} w={344} h={92} xDomain={[0, 32]} yDomain={[-4.4, 4.4]} xTicks={[]} yTicks={[-4, 0, 4]} yLabel="Amplitude (level)">{(px, py) => <><Curve points={Array.from({ length: 129 }, (_, k) => [k / 4, wave(k / 4)])} px={px} py={py} tone={tone.original} width={1.8} /><Stems points={Array.from({ length: 16 }, (_, k) => [2 * k, Math.round(wave(2 * k))])} px={px} py={py} tone={tone.model} r={4} /></>}</FigurePlot><Note x={212} y={146}>each dot becomes one number</Note>
    <Mark x={26} y={176} anchor="start">raw stereo: 48,000 × 16 bits × 2 channels each second</Mark><rect x="26" y="184" width={1536 * s} height="22" fill={tone.model} fillOpacity=".3" stroke={tone.model} strokeWidth="1.8" /><Mark x={196} y={200}>1,536 kbit/s</Mark><Mark x={26} y={230} anchor="start">coded</Mark><rect x="26" y="238" width={96 * s} height="22" fill={tone.decoded} fillOpacity=".45" stroke={tone.decoded} strokeWidth="1.8" /><Mark x={56} y={254} anchor="start">96 kbit/s, 16 times less</Mark></>;
}

function Masking() {
  const mask = f => 12 + 50 * Math.exp(-Math.abs(f - 5) * (f < 5 ? 1.5 : 0.65)); const tones = [[5, 78], [6.3, 24], [1.8, 30]];
  return <><FigurePlot x={34} y={34} w={350} h={150} xDomain={[0, 10]} yDomain={[0, 90]} xTicks={[]} yTicks={[]} xLabel="Frequency, low to high" yLabel="Loudness">{(px, py) => <><path d={'M' + Array.from({ length: 101 }, (_, k) => `${px(k / 10)} ${py(mask(k / 10))}`).join('L') + `V${py(0)}H${px(0)}Z`} fill={tone.limit} fillOpacity=".2" stroke={tone.limit} strokeWidth="1.8" />{tones.map(([f, v], k) => <g key={f}><path d={`M${px(f)} ${py(0)}V${py(v)}`} stroke={k === 1 ? tone.error : tone.original} strokeWidth="5" strokeDasharray={k === 1 ? '5 4' : undefined} /></g>)}<Mark x={px(5.2)} y={py(77)} anchor="start">loud tone</Mark><Mark x={px(6.75)} y={py(46)} anchor="start" color={tone.error}>covered, not heard</Mark><Mark x={px(1.8)} y={py(38)}>heard</Mark></>}</FigurePlot><Note x={210} y={244}>rounding errors can hide under the shaded curve</Note></>;
}

function TwoSoundModels() {
  const wave = t => Math.cos(2 * Math.PI * t / 12); const px = t => 20 + 25 * t; const py = v => 72 - 34 * v;
  const next = 2 * Math.cos(2 * Math.PI / 12) * wave(6) - wave(5);
  const bell = (x, w) => 'M' + Array.from({ length: 41 }, (_, k) => `${x + w * k / 40} ${230 - 52 * Math.sin(Math.PI * k / 40)}`).join('L');
  return <><Mark x={14} y={20} anchor="start">speech: guess the next sample from the last ones</Mark><path d="M20 72H384" stroke={c.axis} strokeWidth="1.4" />{Array.from({ length: 7 }, (_, t) => <circle key={t} cx={px(t)} cy={py(wave(t))} r="5" fill={t > 4 ? tone.model : tone.original} />)}<path d={`M${px(5)} ${py(wave(5))}L${px(6)} ${py(wave(6))}Q${px(6.6)} ${py(-1.05)} ${px(7)} ${py(next)}`} fill="none" stroke={tone.model} strokeWidth="2" strokeDasharray="5 4" /><circle cx={px(7)} cy={py(next)} r="7" fill="none" stroke={tone.model} strokeWidth="2.6" /><circle cx={px(7)} cy={py(wave(7)) - 6} r="4.4" fill={tone.original} /><Mark x={px(7) + 18} y={py(next) - 12} anchor="start" color={tone.model}>guess, then send</Mark><Mark x={px(7) + 18} y={py(next) + 6} anchor="start" color={tone.model}>the small miss</Mark>
    <Mark x={14} y={146} anchor="start">music: describe overlapping stretches by their waves</Mark><path d="M20 230H384" stroke={c.axis} strokeWidth="1.4" />{[0, 1, 2, 3].map(k => <path key={k} d={bell(20 + 73 * k, 146)} fill={tone.model} fillOpacity={k % 2 ? 0.1 : 0.2} stroke={k % 2 ? tone.decoded : tone.model} strokeWidth="2" />)}<Mark x={130} y={254}>overlap</Mark><path d="M93 236v6h73v-6" fill="none" stroke={c.muted} strokeWidth="1.8" /></>;
}

function ClickSpread() {
  const panel = (y, size) => { const { decoded, windowStart } = windowCoding(clickSignal, size, 20); return <FigurePlot x={40} y={y} w={344} h={86} xDomain={[0, 63]} yDomain={[-70, 110]} xTicks={size === 64 ? [] : [[0, '0'], [16, '16'], [32, '32'], [48, '48'], [63, '63']]} yTicks={[0]}>{(px, py) => <><rect x={px(windowStart)} y={py(110)} width={px(clickStart) - px(windowStart)} height={86} fill={tone.error} fillOpacity=".13" /><Curve points={decoded.map((v, k) => [k, v])} px={px} py={py} tone={tone.decoded} width={2.2} /><Curve points={clickSignal.map((v, k) => [k, v])} px={px} py={py} tone={tone.original} width={1.5} dash="4 3" /></>}</FigurePlot>; };
  return <><Mark x={40} y={22} anchor="start">one window of 64 samples: noise before the click</Mark>{panel(30, 64)}<Mark x={40} y={146} anchor="start">windows of 16: it starts just before the click</Mark>{panel(154, 16)}<Mark x={212} y={278}>Sample</Mark><path d="M70 300h24" stroke={tone.original} strokeWidth="2" strokeDasharray="4 3" /><Mark x={102} y={304.5} anchor="start">recorded</Mark><path d="M220 300h24" stroke={tone.decoded} strokeWidth="2.4" /><Mark x={252} y={304.5} anchor="start">decoded</Mark></>;
}

function RateOrTolerance() {
  const spans = [2, 14, 5, 30]; const bitsFor = span => Math.ceil(Math.log2(span / 2 + 1)) || 1;
  const bars = (x, y, values, scale, color, label) => values.map((v, k) => <g key={k}><rect x={x + 40 * k} y={y - v * scale} width="30" height={v * scale} fill={color} fillOpacity=".4" stroke={color} strokeWidth="1.8" /><Label x={x + 15 + 40 * k} y={y - v * scale - 6} size={13} mono>{label(v)}</Label></g>);
  const fixed = 3; const errors = spans.map(span => span / (2 ** fixed - 1) / 2); const bits = spans.map(bitsFor);
  return <><Mark x={118} y={22}>fixed rate</Mark><Mark x={308} y={22}>fixed tolerance</Mark>{bars(40, 96, spans.map(() => fixed), 11, tone.model, v => v)}{bars(230, 96, bits, 11, tone.model, v => v)}<path d="M34 96H198M224 96H388" stroke={c.axis} strokeWidth="1.6" /><Mark x={210} y={116}>bits for each reading</Mark>{bars(40, 186, errors, 20, tone.error, v => num(v, 1))}{bars(230, 186, spans.map(() => 1), 20, tone.error, () => '≤ 1')}<path d="M34 186H198M224 186H388" stroke={c.axis} strokeWidth="1.6" /><Mark x={210} y={206}>largest error</Mark>{['calm', 'busy', 'calm', 'busy'].map((name, k) => <g key={k}><Note x={55 + 40 * k} y={228}>{name}</Note><Note x={245 + 40 * k} y={228}>{name}</Note></g>)}</>;
}

function SlopeError() {
  const px = t => 70 + 200 * t; const py = v => 112 - 340 * v;
  return <><Mark x={14} y={20} anchor="start">two readings 0.2 s apart, each off by at most 0.1 °C</Mark>{[0, 1].map(t => <g key={t}><rect x={px(t) - 16} y={py(0.1)} width="32" height={py(-0.1) - py(0.1)} rx="4" fill={tone.limit} fillOpacity=".18" stroke={tone.limit} strokeWidth="1.6" /><circle cx={px(t)} cy={py(0)} r="6" fill={tone.original} /></g>)}<path d={`M${px(0)} ${py(0)}H${px(1)}`} stroke={tone.original} strokeWidth="2.4" /><path d={`M${px(0)} ${py(-0.1)}L${px(1)} ${py(0.1)}`} stroke={tone.error} strokeWidth="2.4" strokeDasharray="6 4" /><circle cx={px(0)} cy={py(-0.1)} r="5" fill={tone.error} /><circle cx={px(1)} cy={py(0.1)} r="5" fill={tone.error} />
    <Mark x={298} y={py(0) + 5} anchor="start" color={tone.original}>true: 0 °C/s</Mark><Mark x={298} y={py(0.1) + 5} anchor="start" color={tone.error}>0.2 ÷ 0.2</Mark><Mark x={298} y={py(0.1) + 23} anchor="start" color={tone.error}>= 1 °C/s</Mark><Arrow x1={px(0)} y1={166} x2={px(1)} y2={166} color={c.muted} doubleEnded /><Mark x={170} y={184}>0.2 s</Mark></>;
}

function AlarmFlip() {
  const x = v => 50 + 300 * (v - 21) / 1.2;
  return <><path d="M30 100H380" stroke={c.axis} strokeWidth="2" />{[21, 21.5, 22].map(v => <g key={v}><path d={`M${x(v)} 94v12`} stroke={c.axis} strokeWidth="2" /></g>)}<rect x={x(21.6)} y="70" width={380 - x(21.6)} height="60" fill={tone.limit} fillOpacity=".16" /><path d={`M${x(21.6)} 58V142`} stroke={tone.limit} strokeWidth="2.6" strokeDasharray="6 4" /><Mark x={x(21.6)} y={48} color={tone.limit}>alarm at 21.6 °C or above</Mark><circle cx={x(21.5)} cy="100" r="7" fill={tone.original} /><circle cx={x(22)} cy="100" r="7" fill={tone.decoded} /><path d={`M${x(21.5)} 116C${x(21.6)} 176 ${x(21.9)} 176 ${x(22)} 118`} fill="none" stroke={tone.error} strokeWidth="2.2" /><path d={`M${x(22) - 7} 124l7 -9l6 10`} fill="none" stroke={tone.error} strokeWidth="2.2" />
    <Mark x={x(21.5) - 12} y={86} anchor="end" color={tone.original}>recorded 21.5</Mark><Mark x={x(21.5) - 12} y={126} anchor="end">silent</Mark><Mark x={x(22)} y={88} color={tone.decoded}>decoded 22.0</Mark><Mark x={x(22) + 12} y={126} anchor="start">rings</Mark><Mark x={x(21.76)} y={184} color={tone.error}>rounded to whole degrees</Mark></>;
}

const kindTone = { ground: c.muted, post: tone.decoded, wire: tone.original };
const at = (x, y, w) => ({ px: v => x + v * w / scanWidth, py: v => y + w - v * w / scanWidth });
const Dots = ({ points, x, y, w, r = 3 }) => { const { px, py } = at(x, y, w); return <g><rect x={x} y={y} width={w} height={w} fill={c.plot} stroke={c.axis} strokeWidth="1.4" />{points.map((p, k) => <circle key={k} cx={px(p.x)} cy={py(p.y)} r={r} fill={kindTone[p.kind]} />)}</g>; };

function GeometryAttributes() {
  const list = [scanPoints[4], scanPoints[33], scanPoints[46]]; const { px, py } = at(16, 30, 180);
  return <><Mark x={106} y={20}>scan of a bank, a post and a wire</Mark><Dots points={scanPoints} x={16} y={30} w={180} />{list.map((p, k) => <circle key={k} cx={px(p.x)} cy={py(p.y)} r="8" fill="none" stroke={c.ink} strokeWidth="1.8" />)}<Mark x={262} y={40}>position (m)</Mark><Mark x={356} y={40}>class</Mark>{list.map((p, k) => <g key={k}><Cells x={218} y={54 + 44 * k} w={92} values={[`${p.x.toFixed(2)}, ${p.y.toFixed(2)}`]} color={tone.model} /><Cells x={322} y={54 + 44 * k} w={68} values={[p.kind]} color={kindTone[p.kind]} /></g>)}<Mark x={262} y={196}>geometry</Mark><Mark x={356} y={196}>attribute</Mark></>;
}

function OccupancyTree() {
  const { levels } = occupancy(scanPoints, 4);
  return <>{[1, 2, 3, 4].map((level, k) => { const { size, cells } = levels[level]; const x = 12 + 98 * k; const s = 84 / (scanWidth / size); return <g key={level}><rect x={x} y="32" width="84" height="84" fill={c.plot} stroke={c.axis} strokeWidth="1.4" />{cells.map(([col, row]) => <rect key={col + ',' + row} x={x + col * s} y={32 + 84 - (row + 1) * s} width={s} height={s} fill={tone.model} fillOpacity=".34" stroke={tone.model} strokeWidth="1.2" />)}<Mark x={x + 42} y={22}>{`${size} m`}</Mark><Mark x={x + 42} y={136}>{`${cells.length} of ${4 ** level}`}</Mark></g>; })}<Mark x={200} y={164}>only filled squares are split again</Mark><Note x={200} y={184}>in three dimensions each cube splits into eight</Note></>;
}

function MergedPoints() {
  const coarse = occupancy(scanPoints, 3); const { px, py } = at(214, 30, 172);
  return <><Mark x={98} y={20}>recorded</Mark><Dots points={scanPoints} x={12} y={30} w={172} /><Mark x={300} y={20}>snapped to 0.2 m cells</Mark><g><rect x="214" y="30" width="172" height="172" fill={c.plot} stroke={c.axis} strokeWidth="1.4" /><path d={Array.from({ length: 7 }, (_, k) => `M${214 + 21.5 * (k + 1)} 30v172M214 ${30 + 21.5 * (k + 1)}h172`).join('')} stroke={c.grid} strokeWidth="1" />{[...Map.groupBy(coarse.snapped, p => p.x + ',' + p.y).values()].map((group, k) => { const mixed = new Set(group.map(p => p.kind)).size > 1; return <circle key={k} cx={px(group[0].x)} cy={py(group[0].y)} r={mixed ? 7.5 : 5} fill={mixed ? tone.error : kindTone[group[0].kind]} />; })}</g><Arrow x1={187} y1={116} x2={211} y2={116} color={c.muted} head={6} /><Mark x={98} y={224}>{`${scanPoints.length} points`}</Mark><Mark x={300} y={224}>{`${scanPoints.length - coarse.merged} points left`}</Mark><circle cx="106" cy="246" r="6.5" fill={tone.error} /><Mark x={120} y={250.5} anchor="start">two classes fell into one point</Mark></>;
}

const slow = pathTimes({ size: 120, link: 60, ratio: 4, encode: 150, decode: 300 });
const fast = pathTimes({ size: 120, link: 120, ratio: 4, encode: 150, decode: 300 });
function TransferBars() {
  const s = 160; const x0 = 24; const names = ['encode', 'send', 'decode'];
  const part = (y, title, { raw, stages, serial }) => <><Mark x={x0} y={y} anchor="start">{title}</Mark><rect x={x0} y={y + 10} width={raw * s} height="24" fill={tone.original} fillOpacity=".3" stroke={tone.original} strokeWidth="1.8" /><Mark x={x0 + raw * s / 2} y={y + 27}>{`raw: ${num(raw)} s`}</Mark>{stages.map((time, k) => { const x = x0 + s * stages.slice(0, k).reduce((a, b) => a + b, 0); return <g key={k}><rect x={x} y={y + 42} width={time * s} height="24" fill={k === 1 ? tone.original : tone.model} fillOpacity=".3" stroke={k === 1 ? tone.original : tone.model} strokeWidth="1.8" /><Mark x={x + time * s / 2} y={y + 59}>{time * s > 50 ? names[k] : 'send'}</Mark></g>; })}<Mark x={x0 + serial * s + 8} y={y + 59} anchor="start" color={serial < raw ? tone.exact : tone.error}>{`${num(serial)} s`}</Mark></>;
  return <>{part(22, 'link at 60 MB/s: compression helps', slow)}{part(116, 'link at 120 MB/s: it costs time', fast)}</>;
}

function ChunkedRead() {
  const wanted = [13, 14]; const row = (y, name, size) => { const from = Math.floor(wanted[0] / size) * size; return <><Mark x={14} y={y} anchor="start">{name}</Mark>{Array.from({ length: 20 }, (_, k) => { const want = wanted.includes(k); const must = k >= from && k <= wanted[1]; return <rect key={k} x={14 + 18.4 * k + 3 * Math.floor(k / size) * (size < 20)} y={y + 12} width="16" height="28" rx="2" fill={want ? tone.decoded : must ? tone.limit : c.plot} fillOpacity={want ? 0.7 : must ? 0.35 : 1} stroke={want ? tone.decoded : must ? tone.limit : c.axis} strokeWidth="1.5" />; })}</>; };
  return <>{row(24, 'one long stream', 20)}{row(94, 'chunks of five, with a list of where each starts', 5)}<rect x="40" y="152" width="14" height="14" fill={tone.decoded} fillOpacity=".7" /><Mark x={62} y={164} anchor="start">wanted</Mark><rect x="150" y="152" width="14" height="14" fill={tone.limit} fillOpacity=".4" stroke={tone.limit} /><Mark x={172} y={164} anchor="start">decoded only to get there</Mark></>;
}

const mix = imageNames.map(name => [{ 'Smooth gradient': 'smooth', 'Edge across blocks': 'one edge', 'Fine detail': 'busy texture', 'Faint point source': 'dark, one lamp' }[name], compressImage(makeImage(name), 12).bpp]);
function RepresentativeMix() {
  const mean = mix.reduce((sum, [, v]) => sum + v, 0) / mix.length; const s = 36;
  return <><Mark x={14} y={22} anchor="start">four test pictures, one codec, one setting</Mark>{mix.map(([name, bpp], k) => <g key={name}><Mark x={122} y={54 + 34 * k} anchor="end">{name}</Mark><rect x="132" y={39 + 34 * k} width={bpp * s} height="22" fill={tone.model} fillOpacity=".35" stroke={tone.model} strokeWidth="1.8" /><Mark x={138 + bpp * s} y={54.5 + 34 * k} anchor="start" mono>{bpp.toFixed(2)}</Mark></g>)}<Mark x={14} y={196} anchor="start">bits per pixel, mean {mean.toFixed(2)}</Mark><Note x={14} y={218} anchor="start">one picture alone would have promised any of these</Note></>;
}

export default {
  'when-a-small-error-matters': [228, TwoReaders], 'protect-the-result': [214, ProtectResult],
  'audio-compression': [272, PcmLedger], masking: [252, Masking], 'two-sound-models': [264, TwoSoundModels], 'click-spread': [314, ClickSpread],
  'rate-or-tolerance': [238, RateOrTolerance], 'slope-error': [194, SlopeError], 'scientific-data-compression': [194, AlarmFlip],
  'point-cloud-compression': [222, GeometryAttributes], 'occupancy-tree': [194, OccupancyTree], 'merged-points': [260, MergedPoints],
  'compression-resource-budget': [200, TransferBars], 'chunked-read': [176, ChunkedRead], 'representative-mix': [228, RepresentativeMix],
};
