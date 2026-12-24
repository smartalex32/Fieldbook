import React from 'react';
import { cosine, digitise, realAlias } from '../labs/models.js';
import { AngleArc, Arrow, c, Curve, Dimension, FigurePlot, Label, Mark, Note, samples, Stems, Tag, tone } from './parts.jsx';

const wave = 2 * Math.PI;
const afternoon = hour => 20 + 5 * Math.sin(Math.PI * (hour - 12) / 6);

function TemperatureAfternoon() {
  return <FigurePlot x={44} y={36} w={336} h={130} xDomain={[12, 18]} yDomain={[18, 26]} xTicks={[[12, '12:00'], [14, '14:00'], [16, '16:00'], [18, '18:00']]} yTicks={[18, 22, 26]} yLabel="Temperature (°C)" xLabel="Time of day">{(px, py) => <>
    <path d={`M${px(14)} ${py(18)}V${py(afternoon(14))}`} stroke={c.ink} strokeWidth="1.6" strokeDasharray="4 4" />
    <Curve points={samples(afternoon, 12, 18)} px={px} py={py} tone={tone.signal} width={3} />
    <circle cx={px(14)} cy={py(afternoon(14))} r="6" fill={c.ink} />
    <Mark x={px(14) + 10} y={py(21)} anchor="start">one measurement: 24.3 °C</Mark>
    <Mark x={px(17.9)} y={py(24.6)} anchor="end" color={tone.signal}>the signal</Mark>
  </>}</FigurePlot>;
}

function SameListTwoClocks() {
  const list = [21, 19, 18.5, 18.2, 18];
  const panel = (y, unit) => <FigurePlot x={44} y={y} w={336} h={66} xDomain={[0, 4]} yDomain={[17, 22]} xTicks={[0, 1, 2, 3, 4]} yTicks={[18, 21]} yLabel="°C" xLabel={`Time (${unit})`}>{(px, py) => <>
    {list.map((value, k) => <circle key={k} cx={px(k)} cy={py(value)} r="5" fill={tone.signal} />)}
  </>}</FigurePlot>;
  return <>
    <Tag y={18}>THE STORED LIST</Tag>
    {list.map((value, k) => <g key={k}><rect x={44 + k * 67} y={28} width="67" height="30" fill={tone.signal} fillOpacity=".1" stroke={tone.signal} strokeWidth="1.5" /><Label x={77.5 + k * 67} y={48} mono size={14}>{value.toFixed(1)}</Label></g>)}
    {panel(94, 'hours')}{panel(234, 'seconds')}
  </>;
}

const mixed = Array.from({ length: 16 }, (_, n) => 2 + cosine(1, n / 16) + 0.5 * (-1) ** n);

function TwoDescriptions() {
  const averaged = mixed.map((value, n) => (value + mixed[(n + 15) % 16]) / 2);
  return <>
    <FigurePlot x={30} y={32} w={356} h={76} xDomain={[-0.5, 15.5]} yDomain={[0, 4]}>{(px, py) => <Stems points={mixed.map((v, n) => [n, v])} px={px} py={py} tone={tone.signal} />}</FigurePlot>
    <Mark x={30} y={20} anchor="start" color={tone.signal}>16 readings: a slow swing with a fast ripple</Mark>
    <Arrow x1={105} y1={118} x2={105} y2={142} color={c.muted} /><Arrow x1={300} y1={118} x2={300} y2={142} color={c.muted} />
    <FigurePlot x={30} y={172} w={156} h={76} xDomain={[-0.5, 15.5]} yDomain={[0, 4]}>{(px, py) => <Stems points={averaged.map((v, n) => [n, v])} px={px} py={py} tone={tone.result} r={3} width={1.8} />}</FigurePlot>
    <Mark x={30} y={161} anchor="start" color={tone.result}>average of neighbours</Mark>
    <FigurePlot x={232} y={172} w={154} h={76} xDomain={[0, 2]} yDomain={[0, 1.2]} xTicks={[[0.5, 'slow'], [1.5, 'fast']]}>{(px, py) => [[0.5, 1], [1.5, 0.5]].map(([x, v]) => <g key={x}><rect x={px(x) - 20} y={py(v)} width="40" height={py(0) - py(v)} fill={tone.result} fillOpacity=".4" stroke={tone.result} strokeWidth="1.8" /><Mark x={px(x)} y={py(v) + 18}>{v}</Mark></g>)}</FigurePlot>
    <Mark x={232} y={161} anchor="start" color={tone.result}>size of each rhythm</Mark>
  </>;
}

const room = t => 18.2 + 0.8 * Math.sin(Math.PI * t / 4);

function SampleGrid() {
  return <FigurePlot x={44} y={36} w={336} h={138} xDomain={[-0.15, 2.15]} yDomain={[18, 19.2]} xTicks={[[0, '0'], [0.5, '0.5'], [1, '1.0'], [1.5, '1.5'], [2, '2.0']]} yTicks={[18, 18.5, 19]} yLabel="Temperature (°C)">{(px, py) => <>
    <Curve points={samples(room, 0, 2)} px={px} py={py} tone={tone.signal} width={2.4} dash="6 4" />
    {[0, 1, 2, 3, 4].map(n => <g key={n}><path d={`M${px(n / 2)} ${py(18)}V${py(room(n / 2))}`} stroke={c.muted} strokeWidth="1.4" strokeDasharray="3 4" /><circle cx={px(n / 2)} cy={py(room(n / 2))} r="5.5" fill={tone.signal} /><Label x={px(n / 2)} y={232} mono size={14}>{n}</Label></g>)}
    <Dimension x1={px(1.5)} y1={py(18.2)} x2={px(2)} y2={py(18.2)} offset={0} label="0.5 s" size={13} color={c.ink} />
    <Mark x={px(1)} y={210}>Time (s)</Mark><Mark x={px(1)} y={250}>Index n</Mark>
  </>}</FigurePlot>;
}

function RoundingSteps() {
  const input = t => 18.25 + 0.3 * t;
  const at = 0.4;
  const value = input(at);
  return <FigurePlot x={56} y={36} w={324} h={176} xDomain={[0, 1]} yDomain={[18.2, 18.6]} yTicks={[[18.2, '18.2'], [18.3, '18.3'], [18.4, '18.4'], [18.5, '18.5'], [18.6, '18.6']]} xLabel="Time" yLabel="Temperature (°C)">{(px, py) => <>
    <rect x={px(0)} y={py(18.45)} width={px(1) - px(0)} height={py(18.35) - py(18.45)} fill={tone.result} fillOpacity=".13" />
    <Curve points={[[0, input(0)], [1, input(1)]]} px={px} py={py} tone={tone.signal} width={2.6} />
    <circle cx={px(at)} cy={py(value)} r="5.5" fill={tone.signal} />
    <circle cx={px(at)} cy={py(18.4)} r="6" fill={c.plot} stroke={tone.result} strokeWidth="2.6" />
    <Mark x={px(at) + 12} y={py(18.324)} anchor="start" color={tone.signal}>measured 18.37</Mark>
    <Mark x={px(at) - 12} y={py(18.414)} anchor="end" color={tone.result}>stored 18.4</Mark>
    <Mark x={px(0.99)} y={py(18.424)} anchor="end" color={tone.result}>all of this</Mark><Mark x={px(0.99)} y={py(18.384)} anchor="end" color={tone.result}>becomes 18.4</Mark>
  </>}</FigurePlot>;
}

function Clipping() {
  const actual = t => 18.5 + 2.3 * Math.sin(Math.PI * t / 4);
  const points = Array.from({ length: 9 }, (_, n) => [n / 2, digitise(actual(n / 2), 0.1, 16, 20)]);
  return <FigurePlot x={44} y={36} w={336} h={140} xDomain={[0, 4]} yDomain={[18, 21.4]} xTicks={[0, 1, 2, 3, 4]} yTicks={[18, 19, 20, 21]} xLabel="Time (s)" yLabel="Temperature (°C)">{(px, py) => <>
    <path d={`M${px(0)} ${py(20)}H${px(4)}`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="7 4" />
    <Curve points={samples(actual, 0, 4)} px={px} py={py} tone={tone.signal} width={2.6} />
    {points.map(([t, { code, clipped }]) => <circle key={t} cx={px(t)} cy={py(code)} r="5" fill={clipped ? tone.unwanted : tone.result} />)}
    <Mark x={px(2)} y={py(19.45)} color={tone.unwanted}>five readings stuck at 20.0</Mark>
    <Mark x={px(2.75)} y={py(20.95)} anchor="start" color={tone.signal}>real peak 20.8</Mark>
    <Mark x={px(0.05)} y={py(20) - 8} anchor="start" color={tone.limit}>top of range</Mark>
  </>}</FigurePlot>;
}

function WheelAndWave() {
  const angle = Math.PI / 3;
  const [cx, cy, r] = [66, 108, 44];
  return <>
    <circle cx={cx} cy={cy} r={r} fill="none" stroke={tone.world} strokeWidth="2.4" /><path d={`M${cx} ${cy}L${cx + r * Math.cos(angle)} ${cy - r * Math.sin(angle)}`} stroke={tone.world} strokeWidth="2" />
    <AngleArc cx={cx} cy={cy} r={16} startDeg={-60} endDeg={0} color={c.ink} />
    <circle cx={cx + r * Math.cos(angle)} cy={cy - r * Math.sin(angle)} r="6" fill={tone.signal} />
    <Mark x={cx} y={30}>turning wheel</Mark>
    <FigurePlot x={150} y={52} w={236} h={112} xDomain={[0, 1.5]} yDomain={[-1.27, 1.27]}>{(px, py) => <>
      <path d={`M${px(0)} ${py(0)}H${px(1.5)}`} stroke={c.grid} strokeWidth="1.6" />
      <path d={`M${cx + r * Math.cos(angle)} ${cy - r * Math.sin(angle)}H${px(1 / 6)}`} stroke={c.muted} strokeWidth="1.4" strokeDasharray="3 4" />
      <Curve points={samples(t => Math.sin(wave * t), 0, 1.5)} px={px} py={py} tone={tone.signal} width={2.8} />
      <circle cx={px(1 / 6)} cy={py(Math.sin(angle))} r="6" fill={tone.signal} />
      <Arrow x1={px(0.75)} y1={py(0)} x2={px(0.75)} y2={py(-1)} color={c.ink} doubleEnded /><Mark x={px(0.75)} y={py(0.12)}>amplitude</Mark>
      <Dimension x1={px(0.25)} y1={py(1)} x2={px(1.25)} y2={py(1)} offset={-14} label="one period" size={13} color={c.ink} mono={false} />
    </>}</FigurePlot>
    <Mark x={268} y={186}>Time</Mark><Mark x={156} y={44} anchor="start">Height</Mark>
  </>;
}

function SharedSamples() {
  const px = tick => 40 + tick * 80;
  const py = value => 176 - 40 * value;
  const trace = turns => samples(tick => Math.sin(wave * turns * tick), 0, 4, 200);
  return <>
    <Tag y={18}>FIVE PHOTOGRAPHS OF EITHER WHEEL</Tag>
    {[0, 1, 2, 3, 4].map(tick => { const a = wave * tick / 4; return <g key={tick}>
      <circle cx={px(tick)} cy={60} r="24" fill="none" stroke={tone.world} strokeWidth="2.2" /><path d={`M${px(tick)} 60L${px(tick) + 24 * Math.cos(a)} ${60 - 24 * Math.sin(a)}`} stroke={tone.world} strokeWidth="2" />
      <circle cx={px(tick) + 24 * Math.cos(a)} cy={60 - 24 * Math.sin(a)} r="5.5" fill={c.ink} />
      <path d={`M${px(tick)} 92V226`} stroke={c.muted} strokeWidth="1.3" strokeDasharray="3 4" /><Label x={px(tick)} y={244} size={13} mono tone={c.muted}>{tick}</Label>
    </g>; })}
    <path d={`M${px(0)} ${py(0)}H${px(4)}`} stroke={tone.world} strokeWidth="1.4" />
    <Curve points={trace(1.25)} px={px} py={py} tone={tone.unwanted} dash="6 4" width={2.2} /><Curve points={trace(0.25)} px={px} py={py} tone={tone.signal} width={3} />
    {[0, 1, 2, 3, 4].map(tick => <circle key={tick} cx={px(tick)} cy={py(Math.sin(wave * tick / 4))} r="5.5" fill={c.ink} />)}
    <Mark x={200} y={264}>Photograph number</Mark>
    <path d="M30 283h26" stroke={tone.signal} strokeWidth="3" /><Mark x={62} y={288} anchor="start">¼ turn each time</Mark><path d="M210 283h26" stroke={tone.unwanted} strokeWidth="2.4" strokeDasharray="6 4" /><Mark x={242} y={288} anchor="start">1¼ turns each time</Mark>
  </>;
}

/** Wheel seen after one clock tick, with a spiral for the turns it made. */
function TurnDial({ x, turns, name, note }) {
  const cy = 88;
  const spiral = samples(t => t, 0, Math.abs(turns), 90).map(([t]) => { const a = Math.sign(turns) * wave * t; const r = 18 + 9 * t; return [x + r * Math.cos(a), cy - r * Math.sin(a)]; });
  const a = wave * turns;
  const color = turns < 0 ? tone.signal : tone.unwanted;
  return <g>
    <circle cx={x} cy={cy} r="42" fill="none" stroke={tone.world} strokeWidth="2.2" /><path d={`M${x} ${cy}h42`} stroke={c.muted} strokeWidth="1.4" strokeDasharray="3 4" />
    <path d={`M${x} ${cy}L${x + 42 * Math.cos(a)} ${cy - 42 * Math.sin(a)}`} stroke={c.ink} strokeWidth="2.2" />
    <path d={'M' + spiral.map(point => point.map(v => v.toFixed(1)).join(' ')).join('L')} fill="none" stroke={color} strokeWidth="2.6" /><circle cx={x + 42 * Math.cos(a)} cy={cy - 42 * Math.sin(a)} r="6" fill={c.ink} />
    <Mark x={x} y={28}>{name}</Mark><Mark x={x} y={154} color={color}>{note}</Mark>
  </g>;
}

function TurnsPerTick() {
  return <><TurnDial x={68} turns={55 / 80} name="55 Hz" note="0.69 turn" /><TurnDial x={200} turns={-25 / 80} name="25 Hz, backwards" note="0.31 turn back" /><TurnDial x={332} turns={135 / 80} name="135 Hz" note="1.69 turns" />
    <Note x={200} y={178}>All three marks end at the same place after one tick.</Note></>;
}

function FoldingRuler() {
  return <FigurePlot x={44} y={36} w={336} h={134} xDomain={[0, 160]} yDomain={[0, 48]} xTicks={[0, 40, 80, 120, 160]} yTicks={[0, 20, 40]} xLabel="Real tone frequency (Hz)" yLabel="Reported frequency (Hz)">{(px, py) => <>
    <path d={`M${px(0)} ${py(40)}H${px(160)}`} stroke={tone.limit} strokeWidth="2" strokeDasharray="7 4" /><path d={`M${px(0)} ${py(25)}H${px(105)}`} stroke={c.muted} strokeWidth="1.5" strokeDasharray="3 4" />
    <Curve points={[0, 40, 80, 120, 160].map(f => [f, realAlias(f, 80)])} px={px} py={py} tone={tone.result} width={3} />
    {[25, 55, 105].map(f => <g key={f}><circle cx={px(f)} cy={py(realAlias(f, 80))} r="6" fill={f === 25 ? tone.signal : tone.unwanted} /><Mark x={px(f) + (f === 55 ? 10 : -10)} y={py(25) - 9} anchor={f === 55 ? 'start' : 'end'}>{f}</Mark></g>)}
  </>}</FigurePlot>;
}

function SpectralCopies() {
  const panel = (y, rate, title, color) => {
    const px = f => 200 + f * 1.28;
    // Copies that start before the end of the axis. The last ones are cut there.
    const copies = [-3, -2, -1, 0, 1, 2, 3].map(k => k * rate).filter(f => px(Math.abs(f) - 30) < 390);
    const clip = `spectral-copies-${rate}`;
    return <g><Mark x={12} y={y - 62} anchor="start" color={color}>{title}</Mark>
      <clipPath id={clip}><rect x="10" y={y - 50} width="380" height="52" /></clipPath>
      <g clipPath={`url(#${clip})`}>{copies.map(f => <path key={f} d={`M${px(f - 30)} ${y}L${px(f)} ${y - 46}L${px(f + 30)} ${y}Z`} fill={f ? tone.unwanted : tone.signal} fillOpacity=".25" stroke={f ? tone.unwanted : tone.signal} strokeWidth="2" strokeDasharray={f ? '5 3' : undefined} />)}</g>
      <path d={`M10 ${y}H390`} stroke={tone.world} strokeWidth="1.6" />
      {[-rate, 0, rate].map(f => <Label key={f} x={px(f)} y={y + 18} size={13} mono tone={c.muted}>{String(f).replace('-', '−')}</Label>)}</g>;
  };
  return <>{panel(92, 100, '100 Hz clock: the copies keep apart', c.ink)}{panel(200, 45, '45 Hz clock: neighbours overlap', tone.unwanted)}<Mark x={200} y={240}>Frequency (Hz)</Mark></>;
}

const sinc = u => u === 0 ? 1 : Math.sin(Math.PI * u) / (Math.PI * u);

function SincRebuild() {
  const values = [0.2, 0.9, 1, 0.3, -0.5, -0.4];
  return <FigurePlot x={24} y={26} w={356} h={160} xDomain={[-1, 6]} yDomain={[-0.75, 1.35]} xTicks={[0, 1, 2, 3, 4, 5]} xLabel="Sample index n">{(px, py) => <>
    <path d={`M${px(-1)} ${py(0)}H${px(6)}`} stroke={tone.world} strokeWidth="1.4" />
    {values.map((v, n) => <Curve key={n} points={samples(t => v * sinc(t - n), -1, 6, 160)} px={px} py={py} tone={tone.weights} width={n === 2 ? 2.4 : 1.2} dash={n === 2 ? undefined : '4 3'} />)}
    <Curve points={samples(t => values.reduce((sum, v, n) => sum + v * sinc(t - n), 0), -1, 6, 160)} px={px} py={py} tone={tone.result} width={3.2} />
    {values.map((v, n) => <circle key={n} cx={px(n)} cy={py(v)} r="5.5" fill={tone.signal} />)}
    <Mark x={px(2.55)} y={py(1.12)} anchor="start" color={tone.result}>sum of all the curves</Mark><Mark x={px(3.1)} y={py(-0.5)} anchor="end" color={tone.weights}>sinc for sample 2</Mark>
  </>}</FigurePlot>;
}

function NyquistSine() {
  const row = (y, phase, title, color) => { const px = n => 34 + n * 58; const py = v => y - v * 28; return <g>
    <Mark x={12} y={y - 38} anchor="start" color={color}>{title}</Mark><path d={`M20 ${y}H386`} stroke={tone.world} strokeWidth="1.4" />
    <Curve points={samples(n => Math.sin(Math.PI * n + phase), 0, 6, 200)} px={px} py={py} tone={tone.signal} width={2.2} />
    {[0, 1, 2, 3, 4, 5, 6].map(n => <circle key={n} cx={px(n)} cy={py(Math.sin(Math.PI * n + phase))} r="5.5" fill={color} />)}</g>; };
  return <>{row(70, 0, 'starts at zero: every sample is zero', tone.unwanted)}{row(170, Math.PI / 2, 'starts at its peak: the samples alternate', c.ink)}<Mark x={200} y={222}>40 Hz tone on an 80 Hz clock</Mark></>;
}

function FilterHeadroom() {
  return <FigurePlot x={48} y={36} w={332} h={140} xDomain={[0, 100]} yDomain={[-48, 6]} xTicks={[0, 30, 50, 75, 100]} yTicks={[0, -20, -40]} xLabel="Frequency before sampling (Hz)" yLabel="Gain (dB)">{(px, py) => <>
    <rect x={px(0)} y={py(6)} width={px(30) - px(0)} height={py(-6) - py(6)} fill={tone.signal} fillOpacity=".14" /><rect x={px(50)} y={py(-32)} width={px(100) - px(50)} height={py(-48) - py(-32)} fill={tone.reference} fillOpacity=".16" />
    <path d={`M${px(50)} ${py(-32)}H${px(100)}`} stroke={tone.limit} strokeWidth="2" strokeDasharray="6 4" />
    <Curve points={samples(f => f < 30 ? 0 : -36 * Math.sin(Math.PI / 2 * Math.min(1, (f - 30) / 20)) ** 2, 0, 100, 160)} px={px} py={py} tone={tone.weights} width={3} />
    <path d={`M${px(75)} ${py(0)}V${py(-36)}`} stroke={tone.unwanted} strokeWidth="2.4" strokeDasharray="4 4" /><circle cx={px(75)} cy={py(0)} r="5" fill={tone.unwanted} /><circle cx={px(75)} cy={py(-36)} r="5" fill={tone.unwanted} />
    <Mark x={px(15)} y={py(-13)} color={tone.signal}>keep</Mark><Mark x={px(76.5)} y={py(-5)} anchor="start" color={tone.unwanted}>vibration</Mark><Mark x={px(99)} y={py(-26)} anchor="end" color={tone.limit}>−32 dB limit</Mark>
  </>}</FigurePlot>;
}

function DecibelLadder() {
  const steps = [[1, '0 dB'], [0.5, '−6 dB'], [0.1, '−20 dB'], [0.025, '−32 dB']];
  return <>{steps.map(([gain, text], k) => { const x = 58 + k * 95; return <g key={gain}>
    <path d={Array.from({ length: 61 }, (_, i) => `${i ? 'L' : 'M'}${(x - 36 + i * 1.2).toFixed(1)} ${(78 - 40 * gain * Math.sin(wave * i / 30)).toFixed(1)}`).join('')} fill="none" stroke={k ? tone.result : tone.signal} strokeWidth="2.6" />
    <Label x={x} y={146} size={15}>{text}</Label><Mark x={x} y={166} color={c.muted} mono>{'× ' + gain}</Mark></g>; })}
    <path d="M12 38H388M12 118H388" stroke={tone.world} strokeWidth="1.2" strokeDasharray="4 4" /><Mark x={12} y={26} anchor="start" color={c.muted}>Amplitude, all on one scale</Mark></>;
}

export default {
  'what-is-a-digital-signal': [216, TemperatureAfternoon],
  'same-list-two-clocks': [344, SameListTwoClocks],
  'two-descriptions': [276, TwoDescriptions],
  'sampled-signals': [260, SampleGrid],
  'rounding-steps': [258, RoundingSteps],
  clipping: [222, Clipping],
  'wheel-and-wave': [200, WheelAndWave],
  'what-the-clock-can-miss': [300, SharedSamples],
  'sampling-and-aliasing': [190, TurnsPerTick],
  'folding-ruler': [216, FoldingRuler],
  'spectral-copies': [250, SpectralCopies],
  'sinc-rebuild': [232, SincRebuild],
  'nyquist-sine': [232, NyquistSine],
  'filter-headroom': [222, FilterHeadroom],
  'decibel-ladder': [178, DecibelLadder],
};
