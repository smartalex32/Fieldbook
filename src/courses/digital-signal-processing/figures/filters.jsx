import React from 'react';
import { averagingTaps, cosine, linearConvolution, lowPassTaps, onePoleDelay, poleSequence, realAlias, recursiveStep, response } from '../labs/models.js';
import { Arrow, Box, c, Curve, Dimension, FigurePlot, Label, Mark, Note, num, samples, Stems, Tag, tone, Wire } from './parts.jsx';

const turn = 2 * Math.PI;

function AverageTwoSpeeds() {
  const row = (y, f, name) => { const px = n => 26 + n * 22; const input = Array.from({ length: 17 }, (_, n) => f(n)); const py = v => y - v * 30; const output = input.map((v, n) => n ? (v + input[n - 1]) / 2 : null).slice(1); return <g><Mark x={16} y={y - 42} anchor="start">{name}</Mark><path d={`M16 ${y}H388`} stroke={tone.world} strokeWidth="1.3" /><Stems points={input.map((v, n) => [n, v])} px={px} py={py} tone={tone.signal} r={4} width={1.6} /><Curve points={output.map((v, k) => [k + 1, v])} px={px} py={py} tone={tone.result} width={3} /></g>; };
  return <>{row(66, n => Math.cos(turn * n / 16), 'slow: neighbours agree, so the average keeps it')}{row(170, n => (-1) ** n, 'fast: neighbours cancel, so the average is zero')}
    <circle cx="86" cy="222" r="4.5" fill={tone.signal} /><Mark x={98} y={227} anchor="start">reading</Mark><path d="M208 222h28" stroke={tone.result} strokeWidth="3" /><Mark x={244} y={227} anchor="start">average</Mark></>;
}

function FirIirTails() {
  const panel = (x, values, name, note, color) => <FigurePlot x={x} y={40} w={158} h={96} xDomain={[-0.5, 12.5]} yDomain={[0, 0.56]} xTicks={[0, 4, 8, 12]} yLabel={name} xLabel="Tick after the reading">{(px, py) => <><Stems points={values.map((v, n) => [n, v])} px={px} py={py} tone={color} /><Mark x={px(12.3)} y={py(0.4)} anchor="end" color={color}>{note}</Mark></>}</FigurePlot>;
  return <>{panel(28, Array.from({ length: 13 }, (_, n) => n < 4 ? 0.25 : 0), 'average of four', 'stops', tone.weights)}{panel(226, poleSequence(0.75, 13).points.map(([, v]) => v / 4), 'keeps ¾ of itself', 'never quite ends', tone.result)}</>;
}

/** 25 Hz cosine on the 80 Hz clock and what every second sample suggests. */
function ClockHalved() {
  return <FigurePlot x={24} y={34} w={356} h={120} xDomain={[0, 200]} yDomain={[-1.25, 1.25]} xTicks={[0, 50, 100, 150, 200]} xLabel="Time (ms)">{(px, py) => <>
    <Curve points={samples(t => cosine(25, t / 1000), 0, 200, 300)} px={px} py={py} tone={tone.signal} width={1.8} /><Curve points={samples(t => cosine(realAlias(25, 40), t / 1000), 0, 200, 300)} px={px} py={py} tone={tone.unwanted} width={2.8} dash="7 4" />
    {Array.from({ length: 17 }, (_, n) => <circle key={n} cx={px(n * 12.5)} cy={py(cosine(25, n / 80))} r={n % 2 ? 4 : 6} fill={n % 2 ? c.plot : c.ink} stroke={n % 2 ? tone.signal : c.ink} strokeWidth="2" />)}
    <Mark x={px(0)} y={20} anchor="start" color={tone.signal}>25 Hz vibration</Mark><Mark x={px(200)} y={20} anchor="end" color={tone.unwanted}>15 Hz appears</Mark></>}</FigurePlot>;
}

const candidate = lowPassTaps(5, 20);

function FrequencyMask() {
  return <FigurePlot x={48} y={36} w={332} h={140} xDomain={[0, 40]} yDomain={[0, 1.15]} xTicks={[0, 10, 20, 30, 40]} yTicks={[0, 0.25, 0.85]} xLabel="Frequency (Hz)" yLabel="Gain">{(px, py) => <>
    <rect x={px(0)} y={py(0.85)} width={px(10) - px(0)} height={py(0) - py(0.85)} fill={tone.unwanted} fillOpacity=".14" /><rect x={px(30)} y={py(1.15)} width={px(40) - px(30)} height={py(0.25) - py(1.15)} fill={tone.unwanted} fillOpacity=".14" />
    <path d={`M${px(0)} ${py(0.85)}H${px(10)}M${px(30)} ${py(0.25)}H${px(40)}`} stroke={tone.limit} strokeWidth="2.6" />
    <Curve points={samples(f => 1 / (1 + (f / 19) ** 6), 0, 40)} px={px} py={py} tone={tone.weights} width={3} />
    <Mark x={px(5)} y={py(0.5)}>passband</Mark><Mark x={px(5)} y={py(0.36)} color={tone.unwanted}>too weak</Mark><Mark x={px(20)} y={py(1.05)}>transition</Mark><Mark x={px(35)} y={py(0.78)}>stopband</Mark><Mark x={px(35)} y={py(0.64)} color={tone.unwanted}>too strong</Mark></>}</FigurePlot>;
}

function MovingAverageLobes() {
  const taps = Array(8).fill(1 / 8);
  return <FigurePlot x={48} y={36} w={332} h={126} xDomain={[0, 40]} yDomain={[0, 1.1]} xTicks={[0, 10, 20, 30, 40]} yTicks={[0, 0.5, 1]} xLabel="Frequency (Hz)" yLabel="Gain of an eight-reading average">{(px, py) => <><Curve points={samples(f => response(taps, f).gain, 0, 40, 240)} px={px} py={py} tone={tone.weights} width={3} />
    {[10, 20, 30, 40].map(f => <circle key={f} cx={px(f)} cy={py(0)} r="5" fill={tone.reference} />)}<circle cx={px(14.3)} cy={py(response(taps, 14.3).gain)} r="5.5" fill={tone.unwanted} /><Mark x={px(15)} y={py(0.33)} anchor="start" color={tone.unwanted}>rises again to 0.23</Mark><Mark x={px(10.6)} y={py(0.62)} anchor="start" color={tone.reference}>zero at 10 Hz</Mark><path d={`M${px(10.5)} ${py(0.58)}L${px(10.05)} ${py(0.06)}`} stroke={tone.reference} strokeWidth="1.5" /></>}</FigurePlot>;
}

const sinc = u => u === 0 ? 1 : Math.sin(Math.PI * u) / (Math.PI * u);

function WindowedSinc() {
  const range = Array.from({ length: 17 }, (_, k) => k - 8);
  const ideal = n => 0.5 * sinc(0.5 * n);
  const hann = n => Math.abs(n) > 5 ? 0 : 0.5 + 0.5 * Math.cos(Math.PI * n / 5);
  const row = (y, points, color, name, extra) => <FigurePlot x={24} y={y} w={356} h={64} xDomain={[-8.5, 8.5]} yDomain={[-0.14, 0.56]} yLabel={undefined}>{(px, py) => <><Mark x={24} y={y - 8} anchor="start" color={color}>{name}</Mark><path d={`M${px(-8.5)} ${py(0)}H${px(8.5)}`} stroke={tone.world} />{extra?.(px, py)}<Stems points={points} px={px} py={py} tone={color} r={4} /></>}</FigurePlot>;
  return <>{row(30, range.map(n => [n, ideal(n)]), tone.reference, 'ideal response: goes on for ever', (px, py) => <Curve points={samples(n => 0.5 * hann(n), -5, 5, 60)} px={px} py={py} tone={tone.limit} width={2.2} dash="5 4" />)}{row(134, range.filter(n => Math.abs(n) <= 5).map(n => [n, ideal(n) * hann(n)]), tone.weights, '× window: eleven taps remain')}
    <Mark x={380} y={22} anchor="end" color={tone.limit}>window</Mark><Mark x={202} y={220}>Taps from the centre</Mark></>;
}

function FirSymmetry() {
  return <FigurePlot x={24} y={36} w={356} h={128} xDomain={[-0.6, 4.6]} yDomain={[0, 0.72]} xTicks={[0, 1, 2, 3, 4]} xLabel="Tap index (samples)">{(px, py) => <>
    <path d={`M${px(2)} ${py(0.72)}V${py(0)}`} stroke={tone.reference} strokeWidth="2" strokeDasharray="5 4" /><Stems points={candidate.map((v, n) => [n, v])} px={px} py={py} tone={tone.weights} r={5.5} width={3} />
    {[0, 1, 3, 4].map(n => <Mark key={n} x={px(n)} y={py(candidate[n]) - 11}>{num(candidate[n], 4)}</Mark>)}<Mark x={px(2) + 12} y={py(candidate[2]) + 4} anchor="start">0.611</Mark><Mark x={px(2)} y={24} color={tone.reference}>mirror line</Mark>
    <Arrow x1={px(1)} y1={py(0.33)} x2={px(3)} y2={py(0.33)} color={c.ink} doubleEnded /><Mark x={px(0.95)} y={py(0.4)} anchor="end">equal</Mark></>}</FigurePlot>;
}

function PairsShareDelay() {
  const input = n => Math.cos(turn * (n - 3) / 8);
  const gain = response(candidate, 10).gain;
  return <FigurePlot x={44} y={36} w={336} h={132} xDomain={[0, 12]} yDomain={[-1.15, 1.15]} xTicks={[0, 3, 5, 8, 12]} yTicks={[-1, 0, 1]} xLabel="Sample index" yLabel="10 Hz cosine">{(px, py) => <>
    <path d={`M${px(3)} ${py(1)}V${py(-0.8)}M${px(5)} ${py(gain)}V${py(-0.8)}`} stroke={c.ink} strokeWidth="1.4" strokeDasharray="3 4" /><Curve points={samples(input, 0, 12, 160)} px={px} py={py} tone={tone.signal} width={2.4} dash="6 4" /><Curve points={samples(n => gain * input(n - 2), 0, 12, 160)} px={px} py={py} tone={tone.result} width={3} />
    <Dimension x1={px(3)} y1={py(-0.8)} x2={px(5)} y2={py(-0.8)} offset={0} color={c.ink} label="2 samples" size={13} mono={false} /></>}</FigurePlot>;
}

function SmootherLoop() {
  return <><Label x={34} y={58} size={15} tone={tone.signal}>20 °C</Label><Mark x={34} y={78} color={c.muted}>x[n]</Mark>
    <Arrow x1={60} y1={54} x2={100} y2={54} color={tone.signal} width={2.6} /><rect x="102" y="34" width="60" height="40" rx="5" fill={c.plot} stroke={c.ink} strokeWidth="1.8" /><Label x={132} y={59}>× 0.2</Label>
    <Arrow x1={162} y1={54} x2={208} y2={54} color={tone.signal} width={2.6} /><Mark x={184} y={42} color={tone.signal}>4</Mark><circle cx="224" cy="54" r="15" fill={c.plot} stroke={c.ink} strokeWidth="2" /><path d="M217 54h14M224 47v14" stroke={c.ink} strokeWidth="2.4" />
    <Arrow x1={240} y1={54} x2={340} y2={54} color={tone.result} width={2.8} /><Label x={367} y={58} size={15} tone={tone.result}>12 °C</Label><Mark x={367} y={78} color={c.muted}>y[n]</Mark>
    <circle cx="308" cy="54" r="4" fill={tone.result} /><Wire d="M308 54V88" tone={tone.weights} width={2.4} dash="5 4" /><Box x={258} y={90} w={100} h={48} lines={['holds 10 °C', 'y[n − 1]']} tone={tone.weights} /><Wire d="M258 114H254" tone={tone.weights} width={2.6} /><rect x="194" y="94" width="60" height="40" rx="5" fill={c.plot} stroke={tone.weights} strokeWidth="1.8" /><Label x={224} y={119}>× 0.8</Label><Arrow x1={224} y1={94} x2={224} y2={71} color={tone.weights} width={2.6} /><Mark x={214} y={87} anchor="end" color={tone.weights}>8</Mark>
    <Mark x={308} y={158} color={c.muted}>then stores 12 °C</Mark></>;
}

function StepTimeConstant() {
  const pole = Math.exp(-0.05);
  const output = recursiveStep(pole, 60, 1 - pole);
  return <FigurePlot x={48} y={36} w={332} h={136} xDomain={[0, 6]} yDomain={[0, 1.12]} xTicks={[0, 2, 4, 6]} yTicks={[0, 0.5, 1]} xLabel="Time (s)" yLabel="Share of the step">{(px, py) => <><path d={`M${px(0)} ${py(1)}H${px(6)}`} stroke={tone.signal} strokeWidth="2.2" strokeDasharray="7 4" /><path d={`M${px(2)} ${py(0)}V${py(output[19])}H${px(0)}`} stroke={c.ink} strokeWidth="1.4" strokeDasharray="3 4" fill="none" />
    <Curve points={[[0, 0], ...output.map((v, n) => [(n + 1) / 10, v])]} px={px} py={py} tone={tone.result} width={3} /><circle cx={px(2)} cy={py(output[19])} r="6" fill={tone.result} /><Mark x={px(2) + 12} y={py(output[19]) + 14} anchor="start" color={tone.result}>63.2% after 20 updates</Mark></>}</FigurePlot>;
}

function CarriedState() {
  const pole = 0.7;
  const whole = recursiveStep(pole, 24, 0.3).map(v => 18 * v);
  const reset = whole.map((_, n) => whole[n % 12]);
  return <FigurePlot x={44} y={36} w={336} h={132} xDomain={[-0.5, 24]} yDomain={[0, 21]} xTicks={[0, 6, 12, 18, 24]} yTicks={[0, 6, 12, 18]} xLabel="Update" yLabel="Output (°C) for a steady 18 °C">{(px, py) => <><path d={`M${px(11.5)} ${py(0)}V${py(21)}`} stroke={tone.limit} strokeWidth="2" strokeDasharray="6 4" />
    {reset.map((v, n) => n > 11 && <circle key={'r' + n} cx={px(n)} cy={py(v)} r="4.4" fill={c.plot} stroke={tone.unwanted} strokeWidth="2.2" />)}{whole.map((v, n) => <circle key={n} cx={px(n)} cy={py(v)} r="4" fill={tone.result} />)}
    <Mark x={px(5)} y={py(9.3)} anchor="start">block 1</Mark><Mark x={px(23.5)} y={py(9.3)} anchor="end" color={tone.unwanted}>block 2, memory lost</Mark></>}</FigurePlot>;
}

function DelayCompare() {
  return <FigurePlot x={44} y={36} w={336} h={140} xDomain={[0, 40]} yDomain={[-1, 4.4]} xTicks={[0, 10, 20, 30, 40]} yTicks={[0, 2, 4]} xLabel="Frequency (Hz)" yLabel="Group delay (samples)">{(px, py) => <><Curve points={[[0, 2], [40, 2]]} px={px} py={py} tone={tone.weights} width={3} dash="7 4" /><Curve points={samples(f => onePoleDelay(0.8, turn * f / 80), 0, 40)} px={px} py={py} tone={tone.result} width={3} /><Mark x={px(18)} y={py(2.2)} anchor="start" color={tone.weights}>five symmetric taps</Mark><Mark x={px(4)} y={py(3.4)} anchor="start" color={tone.result}>one-pole smoother, a = 0.8</Mark></>}</FigurePlot>;
}

function FilterThenDrop() {
  const taps = averagingTaps(4);
  const input = Array.from({ length: 60 }, (_, n) => cosine(25, n / 80));
  const filtered = linearConvolution(input, taps).slice(20, 37);
  const row = (y, values, name, color) => <FigurePlot x={24} y={y} w={356} h={70} xDomain={[-0.5, 16.5]} yDomain={[-1.15, 1.15]}>{(px, py) => <><Mark x={24} y={y - 9} anchor="start" color={color}>{name}</Mark><path d={`M${px(-0.5)} ${py(0)}H${px(16.5)}`} stroke={tone.world} />{values.map((v, n) => n % 2 === 1 && <circle key={n} cx={px(n)} cy={py(v)} r="4" fill={c.plot} stroke={c.axis} strokeWidth="1.8" />)}<Stems points={values.map((v, n) => [n, v]).filter(([n]) => n % 2 === 0)} px={px} py={py} tone={color} r={5} /></>}</FigurePlot>;
  return <>{row(32, input.slice(20, 37), 'no filter: a full-size 15 Hz alias', tone.unwanted)}{row(142, filtered, 'filter first: under a tenth is left', tone.result)}
    <circle cx="104" cy="236" r="5" fill={c.ink} /><Mark x={116} y={241} anchor="start">kept</Mark><circle cx="214" cy="236" r="4" fill={c.plot} stroke={c.axis} strokeWidth="1.8" /><Mark x={226} y={241} anchor="start">dropped</Mark></>;
}

const coarse = [0.4, 1, 0.7, -0.3, -0.8, -0.2, 0.5];

function ZerosThenFill() {
  const stuffed = coarse.flatMap((v, k) => k === coarse.length - 1 ? [v] : [v, 0]);
  const filled = Array.from({ length: stuffed.length }, (_, n) => n % 2 ? (coarse[(n - 1) / 2] + coarse[(n + 1) / 2]) / 2 : coarse[n / 2]);
  const row = (y, values, name, color, step) => { const px = n => 34 + n * step; const py = v => y - v * 28; return <g><Mark x={16} y={y - 38} anchor="start" color={color}>{name}</Mark><path d={`M16 ${y}H388`} stroke={tone.world} strokeWidth="1.3" /><Stems points={values.map((v, n) => [n, v])} px={px} py={py} tone={color} r={4.6} /></g>; };
  return <>{row(62, coarse, 'original samples', tone.signal, 54)}{row(164, stuffed, 'a zero put into every gap', tone.reference, 27)}{row(266, filled, 'after a filter that joins neighbours', tone.result, 27)}</>;
}

function RatePath() {
  const row = (y, count, name, color) => <g><Mark x={16} y={y - 14} anchor="start" color={color}>{name}</Mark><path d={`M16 ${y}H384`} stroke={tone.world} strokeWidth="1.4" />{Array.from({ length: count + 1 }, (_, n) => <path key={n} d={`M${20 + n * 360 / count} ${y - 7}V${y + 7}`} stroke={color} strokeWidth="3" />)}</g>;
  return <>{row(42, 6, '120 Hz in: 6 steps in 50 ms', tone.signal)}<Arrow x1={330} y1={56} x2={330} y2={82} color={c.muted} /><Mark x={318} y={76} anchor="end">insert one zero per gap</Mark>{row(116, 12, '240 Hz: filter here, gain 2 at 0 Hz', tone.weights)}<Arrow x1={330} y1={130} x2={330} y2={156} color={c.muted} /><Mark x={318} y={150} anchor="end">keep every third</Mark>{row(190, 4, '80 Hz out: 4 steps in 50 ms', tone.result)}</>;
}

function Polyphase() {
  const px = k => 44 + k * 58;
  const fine = [3, 0, 1, 0, 2, 0];
  const row = (y, parity, name) => <g><Mark x={16} y={y - 24} anchor="start" color={parity ? tone.weights : tone.reference}>{name}</Mark>{[0, 1, 2, 3, 4, 5].map(k => { const used = k % 2 === parity; const color = parity ? tone.weights : tone.reference; return <g key={k}><rect x={px(k) - 23} y={y - 14} width="46" height="32" rx="4" fill={used ? color : 'none'} fillOpacity=".22" stroke={used ? color : c.axis} strokeWidth={used ? 2.2 : 1.2} strokeDasharray={used ? undefined : '3 3'} /><Label x={px(k)} y={y + 7} tone={used ? c.ink : c.muted}>{'h' + '₀₁₂₃₄₅'[k]}</Label></g>; })}</g>;
  return <><Tag x={16} y={20}>STORED INPUTS AND INSERTED ZEROS</Tag>{fine.map((v, k) => <g key={k}><rect x={px(k) - 23} y="32" width="46" height="32" rx="4" fill={tone.signal} fillOpacity={k % 2 ? 0 : 0.2} stroke={k % 2 ? c.axis : tone.signal} strokeWidth={k % 2 ? 1.2 : 2.2} strokeDasharray={k % 2 ? '3 3' : undefined} /><Label x={px(k)} y={53} tone={k % 2 ? c.muted : c.ink}>{k % 2 ? '0' : 'x'}</Label></g>)}
    {row(112, 0, 'one output uses the even taps')}{row(182, 1, 'the next output uses the odd taps')}</>;
}

export default {
  'what-a-digital-filter-keeps': [238, AverageTwoSpeeds],
  'fir-iir-tails': [186, FirIirTails],
  'clock-halved': [204, ClockHalved],
  'frequency-mask': [224, FrequencyMask],
  'moving-average-lobes': [212, MovingAverageLobes],
  'windowed-sinc': [230, WindowedSinc],
  'fir-filter-design': [214, FirSymmetry],
  'pairs-share-delay': [216, PairsShareDelay],
  'iir-filter-design': [170, SmootherLoop],
  'step-time-constant': [220, StepTimeConstant],
  'delay-compare': [222, DelayCompare],
  'carried-state': [216, CarriedState],
  resampling: [252, FilterThenDrop],
  'zeros-then-fill': [306, ZerosThenFill],
  'rate-path': [206, RatePath],
  polyphase: [210, Polyphase],
};
