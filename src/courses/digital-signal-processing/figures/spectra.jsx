import React from 'react';
import { cosine, poleSequence, recordSpectrum, response, runningTransform, windowWeights } from '../labs/models.js';
import { AngleArc, Arrow, c, Curve, FigurePlot, Indices, Label, Mark, Note, num, Plane, samples, StemRow, Stems, Tag, tone, Wire } from './parts.jsx';

const turn = 2 * Math.PI;

function ChordOneTrace() {
  const low = t => 0.6 * Math.sin(turn * 2 * t);
  const high = t => 0.3 * Math.sin(turn * 9 * t);
  const row = (y, f, name, color, width) => { const px = t => 20 + 360 * t; const py = v => y - v * 34; return <g><Mark x={20} y={y - 38} anchor="start" color={color}>{name}</Mark><path d={`M20 ${y}H380`} stroke={tone.world} strokeWidth="1.2" /><Curve points={samples(f, 0, 1, 220)} px={px} py={py} tone={color} width={width} /></g>; };
  return <>{row(60, low, 'low note: size 0.6', tone.reference, 2.4)}{row(138, high, 'high note: size 0.3', tone.weights, 2.4)}{row(226, t => low(t) + high(t), 'what the microphone records', tone.signal, 2.8)}<Mark x={200} y={274}>Time</Mark></>;
}

/** Arrows added tip to tail. `points` are running totals as [right, up] pairs. */
function TipToTail({ x, y, points, scale, color = tone.weights, total = tone.result }) {
  const at = ([a, b]) => [x + a * scale, y - b * scale];
  const end = at(points.at(-1));
  return <g>{points.slice(1).map((point, k) => { const [x1, y1] = at(points[k]); const [x2, y2] = at(point); return <Arrow key={k} x1={x1} y1={y1} x2={x2} y2={y2} color={color} width={2.4} head={8} />; })}
    {Math.hypot(end[0] - x, end[1] - y) > 2 ? <Arrow x1={x} y1={y} x2={end[0]} y2={end[1]} color={total} width={3.4} head={11} /> : <circle cx={x} cy={y} r="6" fill={total} />}</g>;
}

function RhythmMatch() {
  const record = Array.from({ length: 8 }, (_, n) => cosine(1, n / 8));
  const total = bin => runningTransform(record, turn * bin / 8);
  return <><Mark x={14} y={24} anchor="start">reference turns at the same rate</Mark><TipToTail x={40} y={78} points={total(1)} scale={78} /><Mark x={196} y={64} color={tone.result}>they add up to 4</Mark>
    <path d="M12 140H388" stroke={tone.world} strokeWidth="1.2" /><Mark x={14} y={164} anchor="start">reference turns twice as fast</Mark><TipToTail x={150} y={186} points={total(2)} scale={42} /><Mark x={218} y={222} anchor="start" color={tone.result}>back at the start: 0</Mark></>;
}

function SpectrumAndResponse() {
  const tones = [[5, 1], [25, 0.6]];
  const gain = f => response([0.5, 0.5], f).gain;
  const bars = (x, name, values, color) => <FigurePlot x={x} y={42} w={98} h={104} xDomain={[0, 40]} yDomain={[0, 1.15]} xTicks={[5, 25]} yTicks={x < 50 ? [0, 1] : []}>{(px, py) => <><Mark x={x} y={26} anchor="start" color={color}>{name}</Mark>{values(px, py)}</>}</FigurePlot>;
  const stick = color => amounts => (px, py) => amounts.map(([f, v]) => <g key={f}><path d={`M${px(f)} ${py(0)}V${py(v)}`} stroke={color} strokeWidth="9" /><Mark x={px(f)} y={py(v) - 6}>{num(v)}</Mark></g>);
  return <>{bars(30, 'signal', stick(tone.signal)(tones), tone.signal)}
    {bars(156, 'system', (px, py) => <><Curve points={samples(gain, 0, 40)} px={px} py={py} tone={tone.weights} width={3} />{tones.map(([f]) => <circle key={f} cx={px(f)} cy={py(gain(f))} r="5" fill={tone.weights} />)}</>, tone.weights)}
    {bars(284, 'output', stick(tone.result)(tones.map(([f, v]) => [f, v * gain(f)])), tone.result)}
    <Label x={142} y={100} size={18}>×</Label><Label x={269} y={100} size={18}>=</Label><Mark x={200} y={190}>Frequency (Hz)</Mark></>;
}

function QuarterTurn() {
  const [x, y, r] = [120, 124, 78];
  return <><Plane x={x} y={y} reach={100} r={r} />{[0, 1, 2, 3].map(n => { const a = turn * n / 4; return <g key={n}><circle cx={x + r * Math.cos(a)} cy={y - r * Math.sin(a)} r="7" fill={tone.signal} /><Mark x={x + (r - 26) * Math.cos(a) + (n % 2 ? 30 : 0)} y={y - (r + 20) * Math.sin(a) + (n % 2 ? 6 : 20)}>{`n = ${n}`}</Mark></g>; })}
    <Arrow x1={x} y1={y} x2={x} y2={y - r + 6} color={tone.signal} width={3} /><AngleArc cx={x} cy={y} r={26} startDeg={-90} endDeg={0} color={c.ink} />
    <Mark x={240} y={64} anchor="start">20 turns a second</Mark><Mark x={240} y={84} anchor="start">80 samples a second</Mark><Mark x={240} y={116} anchor="start" color={tone.signal}>¼ turn per sample</Mark><Note x={240} y={152} anchor="start">right: real part</Note><Note x={240} y={170} anchor="start">up: imaginary part, j</Note></>;
}

function SumTwoArrows() {
  const [x, y, s] = [70, 60, 100];
  return <><path d={`M40 ${y}H370M${x} 24V186`} stroke={tone.world} strokeWidth="1.4" />
    {[1, 2].map(v => <Label key={v} x={x + v * s} y={y - 10} size={13} mono tone={c.muted}>{v}</Label>)}<Label x={x - 18} y={y + s + 5} size={13} mono tone={c.muted}>−j</Label>
    <Arrow x1={x} y1={y} x2={x + 2 * s} y2={y} color={tone.weights} width={3.4} head={11} /><Arrow x1={x + 2 * s} y1={y} x2={x + 2 * s} y2={y + s} color={tone.weights} width={3.4} head={11} />
    <Arrow x1={x} y1={y} x2={x + 2 * s} y2={y + s} color={tone.result} width={3.4} head={11} /><AngleArc cx={x} cy={y} r={56} startDeg={0} endDeg={26.6} color={c.ink} label="−27°" labelRadius={80} size={13} />
    <Mark x={x + 104} y={y - 28} color={tone.weights}>2 × 1</Mark><Mark x={x + 2 * s + 12} y={y + 54} anchor="start" color={tone.weights}>1 × (−j)</Mark><Mark x={x + 60} y={y + 96} color={tone.result}>length √5 ≈ 2.24</Mark></>;
}

function AverageResponse() {
  const taps = [0.5, 0.5];
  const plot = (y, h, domain, ticks, yLabel, f, value, text, last) => <FigurePlot x={52} y={y} w={326} h={h} xDomain={[0, 40]} yDomain={domain} xTicks={last ? [0, 10, 20, 30, 40] : []} yTicks={ticks} yLabel={yLabel} xLabel={last && 'Frequency (Hz)'}>{(px, py) => <><path d={`M${px(20)} ${py(domain[0])}V${py(domain[1])}`} stroke={c.muted} strokeWidth="1.5" strokeDasharray="4 4" /><Curve points={samples(f, 0, 39.9)} px={px} py={py} tone={tone.weights} width={3} /><circle cx={px(20)} cy={py(value)} r="6" fill={tone.result} /><Mark x={px(20) + 12} y={py(value) - 8} anchor="start" color={tone.result}>{text}</Mark></>}</FigurePlot>;
  return <>{plot(36, 90, [0, 1.1], [0, 0.5, 1], 'Gain', f => response(taps, f).gain, response(taps, 20).gain, '× 0.707')}{plot(166, 80, [-90, 0], [0, -45, -90], 'Phase (degrees)', f => response(taps, f).phase * 180 / Math.PI, -45, '−45°', true)}</>;
}

function ToneInToneOut() {
  const omega = Math.PI / 2;
  return <FigurePlot x={44} y={36} w={336} h={140} xDomain={[0, 8]} yDomain={[-2.2, 2.2]} xTicks={[0, 2, 4, 6, 8]} yTicks={[-2, 0, 2]} xLabel="Sample index n" yLabel="Acceleration (m/s²)">{(px, py) => <>
    <Curve points={samples(n => 2 * Math.cos(omega * n), 0, 8, 200)} px={px} py={py} tone={tone.signal} width={2.4} dash="6 4" /><Curve points={samples(n => 2 * Math.SQRT1_2 * Math.cos(omega * n - Math.PI / 4), 0, 8, 200)} px={px} py={py} tone={tone.result} width={3} />
    <path d={`M${px(4)} ${py(2)}V${py(-0.6)}M${px(4.5)} ${py(1.41)}V${py(-0.6)}`} stroke={c.ink} strokeWidth="1.5" strokeDasharray="3 3" /><Mark x={px(4)} y={py(2) - 12} anchor="start">half a sample later</Mark>
  </>}</FigurePlot>;
}

function FadingTail() {
  const row = (y, values, color, name, scale) => <><Mark x={14} y={y - 68} anchor="start" color={color}>{name}</Mark><StemRow x={40} y={y} values={values} step={62} scale={scale} tone={color} /></>;
  return <>{row(90, [1, 0.5, 0.25, 0.125, 0.063, 0.031], tone.weights, 'half is carried forward each tick', 40)}{row(214, [1, 2, 4, 8, 16, 32], tone.unwanted, 'double is carried forward each tick', 1.4)}<Indices x={40} y={238} count={6} step={62} /><Mark x={200} y={258}>Tick after the impulse</Mark></>;
}

function WeightSpirals() {
  const spiral = (x, growth, name, note, color) => { const y = 96; const r = 34; const points = samples(t => t, 0, 8, 130).map(([t]) => [x + r * growth ** t * Math.cos(turn * t / 8), y + r * growth ** t * Math.sin(turn * t / 8)]); return <g><Plane x={x} y={y} reach={58} r={r} dash="4 4" /><path d={'M' + points.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')} fill="none" stroke={color} strokeWidth="1.6" />{Array.from({ length: 9 }, (_, n) => <circle key={n} cx={x + r * growth ** n * Math.cos(turn * n / 8)} cy={y + r * growth ** n * Math.sin(turn * n / 8)} r={n ? 4 : 6} fill={color} />)}<Mark x={x} y={24}>{name}</Mark><Note x={x} y={178}>{note}</Note></g>; };
  return <>{spiral(68, 0.86, 'shrinks', 'tail counts less', tone.weights)}{spiral(200, 1, 'only turns', 'Fourier weight', tone.signal)}{spiral(332, 1.07, 'grows', 'tail counts more', tone.unwanted)}</>;
}

/** Plane with the region of convergence of one pole on the real axis shaded. */
export function PolePlane({ x, y, unit, pole, reach, backwards = false }) {
  const box = `M${x - reach} ${y - reach}h${2 * reach}v${2 * reach}h${-2 * reach}Z`;
  const circle = r => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  return <g><path d={backwards ? circle(pole * unit) : box + circle(pole * unit)} fillRule="evenodd" fill={tone.reference} fillOpacity=".2" />
    <Plane x={x} y={y} reach={reach} /><path d={circle(unit)} fill="none" stroke={c.ink} strokeWidth="2.6" /><path d={circle(pole * unit)} fill="none" stroke={tone.weights} strokeWidth="2" strokeDasharray="5 4" />
    <path d={`M${x + pole * unit - 6} ${y - 6}l12 12m0 -12l-12 12`} stroke={tone.weights} strokeWidth="3.4" strokeLinecap="round" /></g>;
}

function UnitCircle() {
  const [x, y, unit] = [122, 124, 74];
  return <><PolePlane x={x} y={y} unit={unit} pole={0.5} reach={110} /><circle cx={x + unit} cy={y} r="5" fill={c.ink} /><circle cx={x + 0.25 * unit} cy={y} r="5" fill={tone.unwanted} />
    <Wire d={`M${x + unit + 6} ${y}H250`} tone={c.ink} width={1.5} /><Mark x={254} y={y + 5} anchor="start">z = 1: terms shrink</Mark>
    <Wire d={`M${x + 0.5 * unit + 4} ${y - 10}L208 66H250`} tone={tone.weights} width={1.5} /><Mark x={254} y={70} anchor="start" color={tone.weights}>pole at 0.5</Mark>
    <Wire d={`M${x + 0.25 * unit} ${y + 6}L166 196H250`} tone={tone.unwanted} width={1.5} /><Mark x={254} y={200} anchor="start" color={tone.unwanted}>z = 0.25: terms grow</Mark>
    <Mark x={254} y={28} anchor="start" color={tone.reference}>shaded: sum settles</Mark></>;
}

function PartialSums() {
  const panel = (x, ratio, name, top, ticks, color) => { let sum = 0; const points = [0, 1, 2, 3].map(n => { const from = sum; sum += ratio ** n; return [n, from, sum]; }); return <FigurePlot x={x} y={42} w={146} h={124} xDomain={[0.4, 4.6]} yDomain={[0, top]} xTicks={[1, 2, 3, 4]} yTicks={ticks} xLabel="Terms added" yLabel={name}>{(px, py) => <>
    {ratio < 1 && <path d={`M${px(0.4)} ${py(2)}H${px(4.6)}`} stroke={tone.reference} strokeWidth="2" strokeDasharray="6 4" />}{points.map(([n, from, to]) => <g key={n}><rect x={px(n + 0.65)} width={px(0.7) - px(0)} y={py(from)} height={py(0) - py(from)} fill={color} fillOpacity=".12" /><rect x={px(n + 0.65)} width={px(0.7) - px(0)} y={py(to)} height={py(from) - py(to)} fill={color} fillOpacity=".6" /></g>)}</>}</FigurePlot>; };
  return <>{panel(40, 0.5, 'at z = 1', 2.2, [0, 1, 2], tone.weights)}{panel(238, 2, 'at z = 0.25', 16, [0, 5, 10, 15], tone.unwanted)}</>;
}

function DelayInTheLoop() {
  return <><Mark x={30} y={60}>1, 0, 0</Mark><Arrow x1={58} y1={56} x2={128} y2={56} color={tone.signal} width={2.8} /><circle cx="144" cy="56" r="15" fill={c.plot} stroke={c.ink} strokeWidth="2" /><path d="M137 56h14M144 49v14" stroke={c.ink} strokeWidth="2.4" />
    <Arrow x1={159} y1={56} x2={300} y2={56} color={tone.result} width={2.8} /><Mark x={306} y={60} anchor="start" color={tone.result}>1, 0.5, 0.25</Mark><circle cx="272" cy="56" r="4" fill={tone.result} />
    <Wire d="M272 56V130H252M196 130H188" tone={tone.weights} width={2.6} /><Wire d="M144 112V80" tone={tone.weights} width={2.6} /><Arrow x1={144} y1={90} x2={144} y2={72} color={tone.weights} width={2.6} />
    <rect x="196" y="110" width="56" height="40" rx="5" fill={c.plot} stroke={tone.weights} strokeWidth="2" /><Label x={224} y={135}>z⁻¹</Label><rect x="136" y="110" width="52" height="40" rx="5" fill={c.plot} stroke={tone.weights} strokeWidth="2" /><Label x={162} y={135}>× 0.5</Label>
    <Mark x={224} y={170} color={c.muted}>holds one tick</Mark></>;
}

function TwoSequences() {
  const forward = poleSequence(0.5, 5).points;
  const back = poleSequence(0.5, 4, true).points;
  const plot = (y, points, domain, ticks, name, color) => <FigurePlot x={44} y={y} w={336} h={78} xDomain={[-4.6, 4.6]} yDomain={domain} xTicks={[-4, -2, 0, 2, 4]} yTicks={ticks} yLabel={name}>{(px, py) => <><path d={`M${px(-4.6)} ${py(0)}H${px(4.6)}`} stroke={tone.world} /><Stems points={points} px={px} py={py} tone={color} r={4.6} /></>}</FigurePlot>;
  return <>{plot(36, forward, [0, 1.15], [0, 1], 'region outside 0.5: fades to the right', tone.weights)}{plot(174, back, [-17, 0], [0, -8, -16], 'region inside 0.5: grows to the left', tone.unwanted)}<Mark x={212} y={294}>Index n</Mark></>;
}

function FinitePiece() {
  const f = t => Math.sin(turn * 1.1 * t);
  return <FigurePlot x={16} y={40} w={368} h={96} xDomain={[0, 10]} yDomain={[-1.25, 1.25]}>{(px, py) => <><rect x={px(3)} y={py(1.25)} width={px(7) - px(3)} height={py(-1.25) - py(1.25)} fill={tone.signal} fillOpacity=".14" stroke={tone.signal} strokeWidth="2" />
    <Curve points={samples(f, 0, 10, 300)} px={px} py={py} tone={c.muted} width={1.6} dash="4 4" /><Curve points={samples(f, 3, 7, 160)} px={px} py={py} tone={tone.signal} width={3} /><Mark x={px(5)} y={28} color={tone.signal}>the record</Mark><Mark x={px(1.5)} y={160}>never seen</Mark><Mark x={px(8.5)} y={160}>never seen</Mark><Mark x={px(5)} y={160} color={tone.signal}>all the transform gets</Mark></>}</FigurePlot>;
}

function CyclesFit() {
  const panel = (y, cycles, name) => { const { points } = recordSpectrum({ tones: [[cycles, 1]], from: 6, to: 15 }); return <FigurePlot x={44} y={y} w={336} h={80} xDomain={[5.5, 15.5]} yDomain={[0, 1.15]} xTicks={[6, 8, 10, 12, 14]} yTicks={[0, 1]} yLabel={name}>{(px, py) => points.map(([f, v]) => <rect key={f} x={px(f) - 11} y={py(v)} width="22" height={py(0) - py(v)} fill={tone.result} fillOpacity=".45" stroke={tone.result} strokeWidth="1.8" />)}</FigurePlot>; };
  return <>{panel(36, 10, '10 cycles in the record')}{panel(174, 10.5, '10½ cycles in the record')}<Mark x={212} y={296}>Bin (cycles per record)</Mark></>;
}

function MarksOrDuration() {
  const tones = [[10, 1], [10.5, 1]];
  const panel = (y, seconds, padding, name) => { const { points } = recordSpectrum({ tones, seconds, padding, kind: 'hann', from: 7, to: 14 }); return <FigurePlot x={44} y={y} w={336} h={72} xDomain={[7, 14]} yDomain={[0, 1.7]} yTicks={[0, 1]} yLabel={name} xTicks={y > 250 ? [7, 8, 9, 10, 11, 12, 13, 14] : []}>{(px, py) => <>{points.length > 10 && <Curve points={points} px={px} py={py} tone={tone.result} width={1.8} />}{points.map(([f, v]) => <circle key={f} cx={px(f)} cy={py(v)} r="3.6" fill={tone.result} />)}</>}</FigurePlot>; };
  return <>{panel(36, 1, 1, '1 s recorded')}{panel(162, 1, 8, '1 s recorded, zeros added')}{panel(288, 8, 1, '8 s recorded')}<Mark x={212} y={398}>Frequency (Hz)</Mark></>;
}

function FourBins() {
  const record = [2, 1, 0, 0];
  return <><Mark x={14} y={44} anchor="start" color={tone.signal}>record</Mark><StemRow x={120} y={62} values={record} step={62} scale={16} tone={tone.signal} />
    {[0, 1, 2, 3].map(k => { const x = 22 + k * 96; const points = runningTransform(record, turn * k / 4); const [a, b] = points[2]; return <g key={k}><path d={`M${x} 150h80M${x + 2} 118v64`} stroke={tone.world} strokeWidth="1.3" /><TipToTail x={x + 2} y={150} points={points.slice(0, 3)} scale={24} /><Label x={x + 38} y={206}>{`bin ${k}`}</Label><Mark x={x + 38} y={226} color={tone.result}>{Math.abs(b) < 1e-9 ? num(a) : `${num(a)} ${b < 0 ? '−' : '+'} j`}</Mark></g>; })}</>;
}

function MirrorBins() {
  const row = (y, at, ticks, name, marks) => <g><Mark x={14} y={y - 48} anchor="start">{name}</Mark><path d={`M30 ${y}H384`} stroke={tone.world} strokeWidth="1.8" />{ticks.map(v => <g key={v}><path d={`M${at(v)} ${y}v6`} stroke={tone.world} strokeWidth="1.8" /><Label x={at(v)} y={y + 22} size={13} mono tone={c.muted}>{num(v)}</Label></g>)}
    {marks.map(([v, color, text]) => <g key={v}><path d={`M${at(v)} ${y}V${y - 26}`} stroke={color} strokeWidth="5" /><Mark x={at(v)} y={y - 32} color={color}>{text}</Mark></g>)}</g>;
  return <>{row(76, v => 34 + v * 4.3, [0, 20, 40, 60, 80], 'bin number', [[5, tone.result, '5'], [75, tone.unwanted, '75']])}{row(178, v => 34 + (v + 40) * 4.3, [-40, -20, 0, 20, 40], 'signed frequency (Hz)', [[-5, tone.unwanted, '−5'], [5, tone.result, '5']])}</>;
}

function FftSplit() {
  const x = n => 45 + n * 44;
  return <><Tag y={18}>EIGHT SAMPLES</Tag>{[0, 1, 2, 3, 4, 5, 6, 7].map(n => { const even = n % 2 === 0; const color = even ? tone.signal : tone.reference; const to = even ? 45 + n / 2 * 44 : 45 + (4 + (n - 1) / 2) * 44; return <g key={n}><path d={`M${x(n)} 58L${to} 96`} stroke={color} strokeWidth="1.8" /><rect x={x(n) - 17} y="28" width="34" height="30" rx="4" fill={c.plot} stroke={color} strokeWidth="2" /><Label x={x(n)} y={48} mono>{n}</Label><rect x={to - 17} y="96" width="34" height="30" rx="4" fill={c.plot} stroke={color} strokeWidth="2" /><Label x={to} y={116} mono>{n}</Label></g>; })}
    <path d="M28 134V146H194V134M204 134V146H370V134" fill="none" stroke={c.ink} strokeWidth="1.8" /><Mark x={111} y={166} color={tone.signal}>4-sample transform</Mark><Mark x={287} y={166} color={tone.reference}>4-sample transform</Mark>
    <Arrow x1={111} y1={174} x2={170} y2={200} color={tone.signal} /><Arrow x1={287} y1={174} x2={230} y2={200} color={tone.reference} /><Mark x={200} y={218} color={tone.result}>turn the odd half, then add and subtract</Mark><Mark x={200} y={238} color={tone.result}>8 coefficients</Mark></>;
}

function Wraparound() {
  const cells = (x, y, values, size, name, color) => <g><Mark x={14} y={y + 22} anchor="start">{name}</Mark>{values.map((v, k) => <g key={k}><rect x={x + k * size} y={y} width={size} height="34" fill={color} fillOpacity=".12" stroke={color} strokeWidth="1.8" /><Label x={x + (k + 0.5) * size} y={y + 23} size={15}>{v}</Label></g>)}</g>;
  return <>{cells(150, 34, [1, 3, 2], 60, 'true output', tone.reference)}{[0, 1, 2].map(k => <Label key={k} x={180 + k * 60} y={26} size={13} mono tone={c.muted}>{k}</Label>)}
    <Wire d="M300 68V92H180V104" tone={tone.unwanted} width={2.4} /><Arrow x1={180} y1={98} x2={180} y2={114} color={tone.unwanted} /><Mark x={308} y={90} anchor="start" color={tone.unwanted}>no index 2</Mark>
    {cells(150, 116, ['1 + 2', 3], 60, 'size 2', tone.unwanted)}{cells(150, 174, [1, 3, 2], 60, 'size 3', tone.reference)}</>;
}

function TaperedRecord() {
  const count = 80;
  const weights = windowWeights('hann', count);
  const f = n => cosine(10.5, n / count);
  const row = (y, values, name, color, envelope) => { const px = n => 20 + n * 4.6; const py = v => y - v * 26; return <g><Mark x={20} y={y - 34} anchor="start" color={color}>{name}</Mark><path d={`M20 ${y}H384`} stroke={tone.world} />{envelope && <><Curve points={weights.map((w, n) => [n, w])} px={px} py={py} tone={tone.weights} width={2} dash="5 4" /><Curve points={weights.map((w, n) => [n, -w])} px={px} py={py} tone={tone.weights} width={2} dash="5 4" /></>}<Curve points={values} px={px} py={py} tone={color} width={2.2} /></g>; };
  return <>{row(56, samples(f, 0, 79, 400), 'record of 10½ cycles, all weights 1', tone.signal)}{row(142, samples(n => f(n) * (0.5 - 0.5 * Math.cos(turn * n / count)), 0, 79, 400), 'Hann window: faded in and out', tone.result, true)}<Mark x={202} y={190}>One second</Mark></>;
}

const decibels = v => 20 * Math.log10(Math.max(v, 1e-9));

function LobesInDecibels() {
  const tones = [[10.5, 1], [17, 0.01]];
  const curve = kind => recordSpectrum({ tones, padding: 8, kind, from: 4, to: 24 }).points.map(([f, v]) => [f, decibels(v)]);
  return <FigurePlot x={48} y={36} w={332} h={166} xDomain={[4, 24]} yDomain={[-60, 3]} xTicks={[4, 8, 12, 16, 20, 24]} yTicks={[0, -20, -40, -60]} xLabel="Frequency (Hz)" yLabel="Amplitude (dB)">{(px, py) => <><clipPath id="lobes-in-decibels-plot"><rect x={px(4)} y={py(3)} width={px(24) - px(4)} height={py(-60) - py(3)} /></clipPath>
    <g clipPath="url(#lobes-in-decibels-plot)"><Curve points={curve('rectangular')} px={px} py={py} tone={tone.signal} width={1.8} dash="5 3" /><Curve points={curve('hann')} px={px} py={py} tone={tone.weights} width={3} /></g>
    <Mark x={px(12.4)} y={py(-6)} anchor="start" color={tone.signal}>rectangular</Mark><Mark x={px(8.9)} y={py(-7)} anchor="end" color={tone.weights}>Hann</Mark><Arrow x1={px(17)} y1={py(-20)} x2={px(17)} y2={py(-37)} color={c.ink} /><Mark x={px(17)} y={py(-17)}>weak tone</Mark></>}</FigurePlot>;
}

function GridAgainstDuration() {
  const panel = (y, seconds, padding, name, last) => { const fine = recordSpectrum({ tones: [[10.3, 1]], seconds, padding: 16 / seconds, from: 6, to: 15 }).points; const { points, spacing } = recordSpectrum({ tones: [[10.3, 1]], seconds, padding, from: 6, to: 15 }); return <FigurePlot x={44} y={y} w={336} h={70} xDomain={[6, 15]} yDomain={[0, 1.15]} yTicks={[0, 1]} xTicks={last ? [6, 8, 10, 12, 14] : []} yLabel={`${name}, marks every ${num(spacing)} Hz`}>{(px, py) => <><Curve points={fine} px={px} py={py} tone={c.muted} width={1.6} dash="4 3" />{points.map(([f, v]) => <circle key={f} cx={px(f)} cy={py(v)} r="4" fill={tone.result} />)}</>}</FigurePlot>; };
  return <>{panel(36, 1, 1, '1 s')}{panel(142, 1, 4, '1 s and zeros')}{panel(248, 4, 1, '4 s', true)}<Mark x={212} y={358}>Frequency (Hz)</Mark></>;
}

/** Tone that steps from 10 Hz to 24 Hz after one of two seconds. */
const stepped = Array.from({ length: 160 }, (_, n) => cosine(n < 80 ? 10 : 24, n / 80));

function Frames() {
  const panel = (y, size, hop, name) => { const weights = windowWeights('hann', size); const total = size / 2; const frames = Array.from({ length: Math.floor((160 - size) / hop) + 1 }, (_, k) => k * hop); const w = 324 * hop / 160; const bins = Array.from({ length: 19 }, (_, k) => 2 * k);
    const cell = (start, f) => { let re = 0; let im = 0; weights.forEach((weight, n) => { const a = turn * f * n / 80; re += weight * stepped[start + n] * Math.cos(a); im -= weight * stepped[start + n] * Math.sin(a); }); return 2 * Math.hypot(re, im) / total; };
    return <FigurePlot x={56} y={y} w={324} h={90} xDomain={[0, 2]} yDomain={[-2, 38]} xTicks={[0, 1, 2]} yTicks={[[10, '10 Hz'], [24, '24 Hz']]} yLabel={name}>{(px, py) => <>{frames.flatMap(start => bins.map(f => { const v = Math.min(1, cell(start, f)); return v > 0.04 && <rect key={start + '-' + f} x={px((start + size / 2) / 80) - w / 2} y={py(f + 1)} width={w} height={py(0) - py(2)} fill={tone.result} fillOpacity={v} />; }))}</>}</FigurePlot>; };
  return <>{panel(36, 16, 8, 'frames of 0.2 s: frequency is blurred')}{panel(172, 80, 8, 'frames of 1 s: the change is blurred')}<Mark x={212} y={308}>Time (s)</Mark></>;
}

function AmplitudeScale() {
  const bar = (x, h, color, text, note) => <g><rect x={x - 24} y={140 - h} width="48" height={h} fill={color} fillOpacity=".35" stroke={color} strokeWidth="2" /><Label x={x} y={140 - h - 8} size={15}>{text}</Label><Mark x={x} y={160} color={c.muted}>{note}</Mark></g>;
  return <><path d="M14 140H386" stroke={tone.world} strokeWidth="1.6" />{bar(50, 40, tone.result, '20 V', '10 Hz bin')}<Label x={94} y={124} size={18}>+</Label>{bar(138, 40, tone.unwanted, '20 V', 'its mirror')}<path d="M22 168V177H166V168" fill="none" stroke={c.ink} strokeWidth="1.8" /><Label x={94} y={196} size={15}>40 V</Label><Label x={190} y={124} size={18}>÷</Label>{bar(246, 80, tone.weights, '40', 'window sum')}<Label x={300} y={124} size={18}>=</Label><Label x={350} y={120} size={20} tone={tone.signal}>1 V</Label><Mark x={350} y={160} color={c.muted}>tone peak</Mark></>;
}

export default {
  'what-a-frequency-view-shows': [284, ChordOneTrace],
  'rhythm-match': [290, RhythmMatch],
  'spectrum-and-response': [200, SpectrumAndResponse],
  'discrete-time-fourier-transform': [244, QuarterTurn],
  'sum-two-arrows': [196, SumTwoArrows],
  'average-response': [292, AverageResponse],
  'tone-in-tone-out': [222, ToneInToneOut],
  'how-a-recursive-memory-fades': [268, FadingTail],
  'weight-spirals': [190, WeightSpirals],
  'z-transform-and-stability': [246, UnitCircle],
  'partial-sums': [214, PartialSums],
  'delay-in-the-loop': [180, DelayInTheLoop],
  'two-sequences': [304, TwoSequences],
  'a-spectrum-from-a-short-record': [172, FinitePiece],
  'cycles-fit': [306, CyclesFit],
  'marks-or-duration': [408, MarksOrDuration],
  'dft-and-fft': [238, FourBins],
  'mirror-bins': [210, MirrorBins],
  'fft-split': [250, FftSplit],
  wraparound: [220, Wraparound],
  'windows-and-spectral-measurement': [200, TaperedRecord],
  'lobes-in-decibels': [248, LobesInDecibels],
  'grid-against-duration': [368, GridAgainstDuration],
  'spectrogram-frames': [318, Frames],
  'amplitude-scale': [206, AmplitudeScale],
};
