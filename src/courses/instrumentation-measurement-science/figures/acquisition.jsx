import React from 'react';
import { normalSeries } from '../labs/models.js';
import { Arrow, Bath, c, Cross, Curve, Dimension, Dots, FigurePlot, Label, linePath, Mark, Note, Probe, samples, tone } from './parts.jsx';

const pulse = (t, start, length, tau) => t < start ? 0 : t < start + length ? 1 - Math.exp(-(t - start) / tau) : (1 - Math.exp(-length / tau)) * Math.exp(-(t - start - length) / tau);
const square = (start, length, end) => [[0, 0], [start, 0], [start, 1], [start + length, 1], [start + length, 0], [end, 0]];
/** Path through points in plain drawing units. */
const line = points => linePath(points, v => v, v => v);

function PeakAndAverage() {
  const day = h => 18 + 1.5 * Math.sin((h - 9) * Math.PI / 12) + 7 * Math.exp(-(((h - 14) / 0.22) ** 2));
  return <FigurePlot x={50} y={34} w={326} h={122} xDomain={[0, 24]} yDomain={[14, 28]} xTicks={[0, 6, 12, 18, 24]} yTicks={[15, 20, 25]} xLabel="Hour of the day" yLabel="Temperature (°C)">{(px, py) => <>
    <Curve points={samples(day, 0, 24, 480)} px={px} py={py} tone={tone.reading} /><path d={`M${px(0)} ${py(18.1)}H${px(24)}`} stroke={tone.model} strokeWidth="2.4" strokeDasharray="6 4" /><Mark x={px(15)} y={py(25.6)} anchor="start">brief warm peak</Mark><Mark x={px(0.6)} y={py(19.2)} anchor="start" color={tone.model}>daily mean</Mark></>}</FigurePlot>;
}

function SoftenAndMiss() {
  const row = (y, name, children) => <g><Mark x={8} y={y - 14} anchor="start">{name}</Mark><path d={`M112 ${y}H390`} stroke={c.axis} strokeWidth="1.6" />{children}</g>;
  const px = t => 112 + t * 27.8; const soft = t => pulse(t, 2, 2, 5);
  return <>
    {row(56, 'water', <path d={line(square(2, 2, 10).map(([t, v]) => [px(t), 56 - 40 * v]))} fill="none" stroke={tone.truth} strokeWidth="2.6" />)}
    {row(116, 'probe', <path d={line(samples(soft, 0, 10).map(([t, v]) => [px(t), 116 - 40 * v]))} fill="none" stroke={tone.reading} strokeWidth="2.6" />)}
    {row(176, 'logger', <><path d={line(samples(soft, 0, 10).map(([t, v]) => [px(t), 176 - 40 * v]))} fill="none" stroke={tone.reading} strokeWidth="1.4" strokeDasharray="3 4" /><Dots points={[1.5, 6, 10].map(t => [px(t), 176 - 40 * soft(t)])} /></>)}
    <Mark x={px(4.3)} y={30} anchor="start">10 °C for 2 s</Mark><Mark x={px(5.2)} y={84} anchor="start">softened to 3.3 °C</Mark><Mark x={px(4)} y={150} anchor="start">peak falls between samples</Mark>
  </>;
}

function SlowOrSparse() {
  const panel = (x, title, tau, every, note) => <g><FigurePlot x={x} y={48} w={150} h={84} xDomain={[0, 12]} yDomain={[0, 11]} xTicks={[0, 6, 12]} yTicks={[0, 10]} xLabel="Time (s)" yLabel="Rise (°C)">{(px, py) => <><Curve points={square(3, 2, 12).map(([t, v]) => [t, 10 * v])} px={px} py={py} tone={tone.truth} width={1.8} dash="5 4" /><Dots points={Array.from({ length: Math.floor(12 / every) + 1 }, (_, k) => k * every).map(t => [px(t), py(10 * pulse(t, 3, 2, tau))])} r={every < 1 ? 3 : 4.6} /></>}</FigurePlot><Mark x={x + 76} y={16}>{title}</Mark><Note x={x + 76} y={190}>{note}</Note></g>;
  return <>{panel(36, 'slow probe, fast logger', 5, 0.5, 'the peak is too low')}{panel(240, 'fast probe, slow logger', 0.2, 2.9, 'the peak is not there')}</>;
}

function BetweenBaths() {
  return <>
    <Bath x={24} y={70} w={92} h={76} /><Bath x={150} y={70} w={92} h={76} warm /><Probe x={70} y={120} cable={44} /><Probe x={196} y={120} cable={44} color={tone.model} /><Mark x={70} y={166}>20 °C</Mark><Mark x={196} y={166}>30 °C</Mark><path d="M78 40Q133 6 184 34" fill="none" stroke={c.ink} strokeWidth="2.2" /><Arrow x1={180} y1={31} x2={190} y2={40} color={c.ink} width={2.2} />
    <FigurePlot x={286} y={44} w={104} h={88} xDomain={[0, 20]} yDomain={[18, 32]} xTicks={[0, 10, 20]} yTicks={[20, 30]} xLabel="Time (s)" yLabel="Reading (°C)">{(px, py) => <><path d={`M${px(0)} ${py(30)}H${px(20)}`} stroke={tone.truth} strokeWidth="2" strokeDasharray="6 4" /><Curve points={samples(t => 20 + 10 * (1 - Math.exp(-t / 5)), 0, 20)} px={px} py={py} tone={tone.reading} width={3} /></>}</FigurePlot>
  </>;
}

function RemainingGap() {
  const left = [100, 37, 14, 5];
  return <>{left.map((gap, k) => { const x = 38 + k * 92; return <g key={k}>
    <rect x={x} y="30" width="52" height="110" fill={tone.reading} fillOpacity=".3" stroke={tone.reading} strokeWidth="1.6" /><rect x={x} y="30" width="52" height={1.1 * gap} fill={c.plot} stroke={tone.fault} strokeWidth="1.8" strokeDasharray="5 3" /><Mark x={x + 26} y={20} color={tone.fault}>{`${gap}%`}</Mark><Mark x={x + 26} y={160}>{`${k * 5} s`}</Mark>
    {k < 3 && <Arrow x1={x + 56} y1={86} x2={x + 88} y2={86} color={c.axis} />}</g>; })}<Note x={200} y={184}>dashed: gap still open, for a time constant of 5 s</Note></>;
}

const damped = (t, z) => { if (z === 1) return 1 - (1 + t) * Math.exp(-t); if (z < 1) { const w = Math.sqrt(1 - z * z); return 1 - Math.exp(-z * t) * (Math.cos(w * t) + z / w * Math.sin(w * t)); } const r = Math.sqrt(z * z - 1); return 1 - ((z + r) * Math.exp(-(z - r) * t) - (z - r) * Math.exp(-(z + r) * t)) / (2 * r); };

function SpringAndMass() {
  const coil = Array.from({ length: 9 }, (_, k) => `L${k % 2 ? 32 : 56} ${58 + k * 6}`).join('');
  return <>
    <path d="M14 46H98" stroke={c.axis} strokeWidth="3" /><path d={`M44 46V52${coil}L44 112V118`} fill="none" stroke={tone.reading} strokeWidth="2.4" /><path d="M78 46V84M68 74V96H88V74M70 84H86M78 96V118" fill="none" stroke={c.axis} strokeWidth="2.2" /><rect x="28" y="118" width="66" height="24" rx="3" fill={tone.reading} fillOpacity=".3" stroke={tone.reading} strokeWidth="2" /><Mark x={61} y={135}>mass</Mark><Arrow x1={61} y1={182} x2={61} y2={148} color={tone.truth} width={3} /><Mark x={61} y={198}>pressure</Mark><Mark x={20} y={34} anchor="start">spring, friction</Mark>
    <FigurePlot x={150} y={34} w={232} h={128} xDomain={[0, 10]} yDomain={[0, 1.5]} xTicks={[0, 5, 10]} yTicks={[[0, '0'], [0.5, '50'], [1, '100']]} xLabel="Time (s)" yLabel="Part of the step (%)">{(px, py) => <><path d={`M${px(0)} ${py(1)}H${px(10)}`} stroke={tone.truth} strokeWidth="1.8" strokeDasharray="6 4" />{[[0.3, undefined], [1, '8 4'], [1.5, '2 5']].map(([z, dash]) => <Curve key={z} points={samples(t => damped(t, z), 0, 10)} px={px} py={py} tone={tone.reading} width={2.8} dash={dash} />)}
      <Mark x={px(4.1)} y={py(1.32)} anchor="start">0.3 rings</Mark><Mark x={px(6)} y={py(0.42)} anchor="start">dashed: 1</Mark><Mark x={px(6)} y={py(0.42) + 17} anchor="start">dotted: 1.5</Mark></>}</FigurePlot>
  </>;
}

function PulseEndsEarly() {
  return <FigurePlot x={48} y={34} w={328} h={128} xDomain={[0, 16]} yDomain={[0, 11]} xTicks={[0, 2, 5, 10, 15]} yTicks={[0, 5, 10]} xLabel="Time (s)" yLabel="Rise (°C)">{(px, py) => <>
    <Curve points={[[0, 0], [0, 10], [2, 10], [2, 0], [16, 0]]} px={px} py={py} tone={tone.truth} width={2} /><Curve points={samples(t => 10 * (1 - Math.exp(-t / 5)), 2, 16)} px={px} py={py} tone={tone.model} dash="6 4" /><Curve points={samples(t => 10 * pulse(t, 0, 2, 5), 0, 16, 160)} px={px} py={py} tone={tone.reading} width={3} /><circle cx={px(2)} cy={py(3.3)} r="5" fill={tone.reading} />
    <Mark x={px(2.4)} y={py(9.6)} anchor="start" color={tone.truth}>2 s pulse in the water</Mark><Mark x={px(7.4)} y={py(6.2)} anchor="start" color={tone.model}>if the warmth stayed</Mark><Mark x={px(5.4)} y={py(2.7)} anchor="start" color={tone.reading}>peak 3.3 °C, then falls</Mark></>}</FigurePlot>;
}

function GainAndHeadroom() {
  const y = v => 150 - v * 48;
  const wave = (x, gain) => samples(t => Math.min(2, gain * (0.05 * Math.exp(-(((t - 0.5) / 0.2) ** 2)) + 0.01 * Math.exp(-(((t - 0.5) / 0.05) ** 2)))), 0, 1, 90).map(([t, v]) => [x + t * 120, y(v)]);
  const panel = (x, title, gain, note, ok) => <g><Mark x={x + 60} y={18}>{title}</Mark><path d={`M${x} ${y(2)}H${x + 120}`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="8 4" /><path d={`M${x} ${y(0)}H${x + 120}`} stroke={c.axis} strokeWidth="1.6" /><path d={line(wave(x, gain))} fill="none" stroke={ok ? tone.reading : tone.fault} strokeWidth="2.8" /><Mark x={x + 60} y={172}>{note}</Mark></g>;
  return <>{panel(56, 'gain 25', 25, 'peak 1.50 V', true)}{panel(244, 'gain 40', 40, 'wants 2.40 V, gets 2.00', false)}<Mark x={48} y={y(2) + 5} anchor="end">2 V</Mark><Mark x={48} y={y(0) + 5} anchor="end">0 V</Mark><Dimension x1={184} y1={y(2)} x2={184} y2={y(1.5)} offset={0} color={tone.truth} /><Mark x={192} y={y(1.75) - 1} anchor="start" color={tone.truth}>0.5 V</Mark><Mark x={192} y={y(1.75) + 16} anchor="start" color={tone.truth}>room</Mark></>;
}

/** Eighty independent values that never repeat, the same on every visit. */
const hiss = normalSeries(80, 359);

function NoiseKinds() {
  const panel = (y, title, fn, note) => <g><Mark x={8} y={y - 2} anchor="start">{title}</Mark><Note x={8} y={y + 15} anchor="start">{note}</Note><path d={`M150 ${y}H388`} stroke={c.axis} strokeWidth="1.2" strokeDasharray="3 5" /><path d={line(Array.from({ length: 80 }, (_, k) => [150 + k * 3, y - fn(k)]))} fill="none" stroke={tone.reading} strokeWidth="1.8" /></g>;
  return <>{panel(34, 'random', k => 7 * hiss[k], 'no pattern')}{panel(100, 'hum from mains', k => 14 * Math.sin(k * 0.5), 'one steady tone')}{panel(160, 'both together', k => 9 * Math.sin(k * 0.5) + 5 * hiss[k], 'what you record')}</>;
}

function FilterBeforeDigitising() {
  const slow = x => 13 * Math.sin(x * 0.07); const fast = x => 9 * Math.sin(x * 0.75);
  const trace = (x, w, fn, color) => <path d={line(Array.from({ length: w + 1 }, (_, k) => [x + k, 72 - fn(k)]))} fill="none" stroke={color} strokeWidth="2.2" />;
  return <>
    {trace(8, 90, k => slow(k) + fast(k), tone.reading)}<Mark x={53} y={26}>slow + fast</Mark><Arrow x1={102} y1={72} x2={120} y2={72} color={c.axis} />
    <rect x="124" y="44" width="62" height="56" rx="6" fill={tone.truth} fillOpacity=".14" stroke={tone.truth} strokeWidth="2" /><path d="M132 60H154Q162 60 166 88H178" fill="none" stroke={tone.truth} strokeWidth="2.8" /><Mark x={155} y={26} color={tone.truth}>low-pass</Mark><Arrow x1={190} y1={72} x2={208} y2={72} color={c.axis} />
    {trace(212, 78, slow, tone.reading)}<Mark x={251} y={26}>slow part</Mark><Arrow x1={294} y1={72} x2={312} y2={72} color={c.axis} /><rect x="316" y="44" width="70" height="56" rx="6" fill={c.surfaceMuted} stroke={tone.reading} strokeWidth="2" /><Label x={351} y={69} size={13} mono>0110</Label><Label x={351} y={87} size={13} mono>0101</Label><Mark x={351} y={26}>ADC</Mark>
    <path d="M155 104V132H351V104" fill="none" stroke={c.axis} strokeWidth="1.6" strokeDasharray="4 4" /><Mark x={253} y={152}>a fast part that gets past looks slow</Mark>
  </>;
}

const sine = (t, f, phase = 0) => Math.sin(2 * Math.PI * f * t + phase);

function SameDotsTwoWaves() {
  const px = t => 20 + t * 360; const y = v => 84 - v * 44;
  return <><path d="M20 84H380" stroke={c.axis} strokeWidth="1.2" strokeDasharray="3 5" /><path d={line(samples(t => sine(t, 7), 0, 1, 280).map(([t, v]) => [px(t), y(v)]))} fill="none" stroke={tone.truth} strokeWidth="1.8" /><path d={line(samples(t => -sine(t, 3), 0, 1, 160).map(([t, v]) => [px(t), y(v)]))} fill="none" stroke={tone.model} strokeWidth="2.6" strokeDasharray="7 5" /><Dots points={Array.from({ length: 11 }, (_, k) => [px(k / 10), y(sine(k / 10, 7))])} r={5} />
    <Mark x={20} y={24} anchor="start" color={tone.truth}>thin: 7 Hz input</Mark><Mark x={380} y={24} anchor="end" color={tone.model}>dashed: 3 Hz through the dots</Mark><Mark x={20} y={154} anchor="start">0 s</Mark><Mark x={200} y={154}>10 samples in one second</Mark><Mark x={380} y={154} anchor="end">1 s</Mark></>;
}

function HalfRatePhase() {
  const row = (y, phase, title) => <g><Mark x={8} y={y - 32} anchor="start">{title}</Mark><path d={`M20 ${y}H380`} stroke={c.axis} strokeWidth="1.2" strokeDasharray="3 5" /><path d={line(samples(t => sine(t, 6, phase), 0, 1, 260).map(([t, v]) => [20 + t * 360, y - v * 22]))} fill="none" stroke={tone.truth} strokeWidth="1.8" /><Dots points={Array.from({ length: 13 }, (_, k) => [20 + k * 30, y - 22 * Math.round(sine(k / 12, 6, phase))])} r={4.4} /></g>;
  return <>{row(58, 0, 'starts at zero: every sample is flat')}{row(144, Math.PI / 2, 'starts at a peak: samples alternate')}</>;
}

function CodeSteps() {
  return <FigurePlot x={52} y={34} w={324} h={136} xDomain={[0, 1]} yDomain={[0, 4]} xTicks={[0, 0.5, 1]} yTicks={[0, 1, 2, 3, 4]} xLabel="Time (s)" yLabel="Voltage (V)">{(px, py) => { const v = t => 2 + 1.7 * Math.sin(2 * Math.PI * t); const code = t => Math.min(7, Math.floor(v(t) / 0.5)); return <>
    {Array.from({ length: 8 }, (_, k) => k % 2 === 0 && <rect key={k} x={px(0)} y={py((k + 1) * 0.5)} width={px(1) - px(0)} height={py(0) - py(0.5)} fill={tone.reading} fillOpacity=".1" />)}<Curve points={samples(v, 0, 1)} px={px} py={py} tone={tone.truth} width={2} />
    {Array.from({ length: 12 }, (_, k) => (k + 0.5) / 12).map(t => <g key={t}><path d={`M${px(t)} ${py(v(t))}V${py((code(t) + 0.5) * 0.5)}`} stroke={tone.fault} strokeWidth="2.4" /><circle cx={px(t)} cy={py((code(t) + 0.5) * 0.5)} r="3.2" fill={tone.reading} /></g>)}<Mark x={px(0.98)} y={py(3.62)} anchor="end">3 bits: 8 bins of 0.5 V</Mark><Mark x={px(0.03)} y={py(0.62)} anchor="start">dots sit mid-bin</Mark></>; }}</FigurePlot>;
}

function ScanOffset() {
  const bump = (t, at) => Math.exp(-(((t - at) / 0.02) ** 2));
  const px = t => 30 + (t - 4.94) * 340 / 0.16;
  return <>
    <path d={`M${px(5)} 26V150`} stroke={tone.reading} strokeWidth="1.8" strokeDasharray="5 4" /><path d={`M${px(5.025)} 26V150`} stroke={tone.truth} strokeWidth="1.8" /><path d={line(samples(t => bump(t, 5.025), 4.94, 5.1).map(([t, v]) => [px(t), 128 - 62 * v]))} fill="none" stroke={tone.truth} strokeWidth="2.8" /><path d={line(samples(t => bump(t, 5), 4.94, 5.1).map(([t, v]) => [px(t), 128 - 62 * v]))} fill="none" stroke={tone.reading} strokeWidth="2.2" strokeDasharray="6 4" /><path d="M30 128H370" stroke={c.axis} strokeWidth="1.6" />
    <Arrow x1={px(5)} y1={44} x2={px(5.025)} y2={44} color={tone.fault} width={2.6} /><Mark x={px(5) - 6} y={49} anchor="end">labelled 5.000 s</Mark><Mark x={px(5.025) + 6} y={49} anchor="start">sampled 5.025 s</Mark><Mark x={px(5.0125)} y={18} color={tone.fault}>25 ms</Mark><Note x={200} y={170}>temperature channel, read second in each scan</Note>
  </>;
}

function RecordWithFlags() {
  const codes = [128, 141, 170, 255, 255, null, null, 176, 150, 131];
  return <>{codes.map((code, k) => { const x = 36 + k * 36; const missing = code === null; const full = code === 255; return <g key={k}>
    {missing ? <><rect x={x - 13} y="40" width="26" height="90" fill={tone.fault} fillOpacity=".1" stroke={tone.fault} strokeWidth="1.8" strokeDasharray="4 4" /><Cross x={x} y={85} size={6} /></> : <><path d={`M${x} 130V${130 - code * 0.34}`} stroke={full ? tone.limit : tone.reading} strokeWidth="3" /><circle cx={x} cy={130 - code * 0.34} r="5" fill={full ? tone.limit : tone.reading} /></>}<Label x={x} y={150} size={13} mono weight={500}>{missing ? '?' : code}</Label></g>; })}
    <path d="M18 130H382M18 43.3H200" stroke={c.axis} strokeWidth="1.4" /><Mark x={160} y={30} color={tone.limit}>at the limit</Mark><Mark x={235} y={30} color={tone.fault}>missing</Mark><Mark x={200} y={174}>raw codes from an 8-bit converter, one each second</Mark><Mark x={200} y={192} color={c.muted}>channel 2 · probe P17 · gain 25 · conversion version 3</Mark></>;
}

function MeanWithGap() {
  const t = Array.from({ length: 21 }, (_, k) => k / 2); const value = m => 20 + 0.5 * Math.sin((m - 1) * 0.55); const lost = m => m >= 5.5 && m <= 7;
  return <FigurePlot x={54} y={34} w={322} h={112} xDomain={[0, 10]} yDomain={[19, 21]} xTicks={[[0, '12:00'], [5, '12:05'], [10, '12:10']]} yTicks={[19, 20, 21]} yLabel="Temperature (°C)" xLabel="17 of 21 readings present: 81%">{(px, py) => <><rect x={px(5.25)} y={py(21)} width={px(7.25) - px(5.25)} height={py(19) - py(21)} fill={tone.fault} fillOpacity=".12" /><Mark x={px(6.25)} y={py(20.64)} color={tone.fault}>gap</Mark><Dots points={t.filter(m => !lost(m)).map(m => [px(m), py(value(m))])} r={4} /></>}</FigurePlot>;
}

export default {
  'why-timing-matters': [202, PeakAndAverage], 'soften-and-miss': [188, SoftenAndMiss], 'slow-or-sparse': [198, SlowOrSparse],
  'between-baths': [176, BetweenBaths], 'remaining-gap': [192, RemainingGap], 'spring-and-mass': [206, SpringAndMass], 'pulse-ends-early': [208, PulseEndsEarly],
  'gain-and-headroom': [182, GainAndHeadroom], 'noise-kinds': [186, NoiseKinds], 'condition-a-signal': [162, FilterBeforeDigitising],
  'same-dots-two-waves': [164, SameDotsTwoWaves], 'half-rate-phase': [174, HalfRatePhase], 'code-steps': [216, CodeSteps],
  'scan-offset': [180, ScanOffset], 'design-data-acquisition': [202, RecordWithFlags], 'mean-with-gap': [192, MeanWithGap],
};
