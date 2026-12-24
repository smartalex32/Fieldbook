import React from 'react';
import { modeMotion, secondOrderStep } from '../labs/plants.js';
import { feedbackResponse } from '../labs/models.js';
import { Area, Arrow, c, Curve, FigurePlot, Label, RoverSide, samples, Tag, tone, Turn, Wire } from './parts.jsx';

function AxisClock() {
  const panel = (x, name, unit, points, color, note, moving) => <g>
    <Tag x={x} y={18}>{name}</Tag>
    <FigurePlot x={x + 8} y={34} w={164} h={92} xDomain={[0, 6]} yDomain={[0, 3]} xTicks={[[0, 'earlier'], [6, 'later']].map(([v, t], i) => [i ? 4.9 : 1.05, t])}>{(px, py) =>
      <Curve points={points} px={px} py={py} tone={color} width={3} />}</FigurePlot>
    <Label x={x + 90} y={58} size={13} tone={color}>{unit}</Label>
    <line x1={x + 8} x2={x + 172} y1="222" y2="222" stroke={tone.world} strokeWidth="2" />
    {moving && <g opacity=".4"><RoverSide x={x + 40} ground={222} scale={0.7} mast={false} /></g>}
    <RoverSide x={x + (moving ? 118 : 90)} ground={222} scale={0.7} mast={false} />
    {moving && <Arrow x1={x + 144} y1={202} x2={x + 172} y2={202} color={tone.body} width={2.8} />}
    <Label x={x + 90} y={182} size={13}>{note}</Label>
  </g>;
  return <>
    {panel(8, 'POSITION TRACE', 'level at 1.5 m', [[0, 1.5], [6, 1.5]], tone.body, 'the cart is at rest')}
    <line x1="200" x2="200" y1="8" y2="226" stroke={c.grid} strokeWidth="2" />
    {panel(212, 'SPEED TRACE', 'level at 1.5 m/s', [[0, 1.5], [6, 1.5]], tone.body, 'the cart keeps rolling', true)}
  </>;
}

const spring = (x, y1, y2, turns = 7) => 'M' + Array.from({ length: turns * 2 + 3 }, (_, i, n = turns * 2 + 2) =>
  `${x + (i === 0 || i === n ? 0 : i % 2 ? 9 : -9)} ${y1 + (y2 - y1) * i / n}`).join('L');

function RingDown() {
  const motion = time => modeMotion(-0.32, 2.4, time);
  const peaks = [0, 1, 2].map(k => k * 2 * Math.PI / 2.4);
  return <>
    <line x1="14" x2="92" y1="12" y2="12" stroke={c.ink} strokeWidth="3" />
    <Wire d={spring(52, 12, 98)} tone={tone.world} width={2} />
    <rect x="32" y="98" width="40" height="30" rx="3" fill={c.plot} /><rect x="32" y="98" width="40" height="30" rx="3" fill={tone.body} fillOpacity=".25" stroke={tone.body} strokeWidth="2" />
    <Arrow x1={86} y1={92} x2={86} y2={134} color={tone.body} doubleEnded />
    <Label x={52} y={152} size={13}>hanging mass</Label>
    <FigurePlot x={128} y={34} w={256} h={158} xDomain={[0, 9]} yDomain={[-1.1, 1.1]} xTicks={[0, 3, 6, 9]} yLabel="Height from rest" xLabel="Time since release (s)">{(px, py) => <>
      <line x1={px(0)} x2={px(9)} y1={py(0)} y2={py(0)} stroke={tone.world} strokeWidth="2" strokeDasharray="5 4" />
      <Curve points={samples(t => Math.exp(-0.32 * t), 0, 9)} px={px} py={py} tone={tone.second} dash="3 5" width={1.8} />
      <Curve points={samples(motion, 0, 9, 160)} px={px} py={py} width={3} />
      {peaks.map(t => <circle key={t} cx={px(t)} cy={py(motion(t))} r="4.5" fill={tone.second} />)}
      <Label x={px(3.1)} y={py(0.72)} anchor="start" size={13} tone={tone.second}>each peak is lower</Label>
      <Label x={px(8.9)} y={py(-0.55)} anchor="end" size={13} tone={c.muted}>dashed: resting height</Label>
    </>}</FigurePlot>
  </>;
}

function SineInOut() {
  return <FigurePlot x={30} y={34} w={350} h={156} xDomain={[0, 12]} yDomain={[-1.25, 1.25]} yLabel="Size" xLabel="Time, after the start-up has died away">{(px, py) => <>
    <line x1={px(0)} x2={px(12)} y1={py(0)} y2={py(0)} stroke={tone.world} strokeWidth="1.4" />
    <Curve points={samples(t => Math.sin(t), 0, 12, 140)} px={px} py={py} tone={tone.wanted} width={2.8} />
    <Curve points={samples(t => 0.6 * Math.sin(t - 0.9), 0, 12, 140)} px={px} py={py} width={2.8} />
    <Arrow x1={px(7.85)} y1={py(1.13)} x2={px(8.75)} y2={py(1.13)} color={tone.fault} width={2.2} />
    <Wire d={`M${px(7.854)} ${py(1)}V${py(1.2)}M${px(8.754)} ${py(0.6)}V${py(1.2)}`} tone={tone.fault} width={1.4} dash="3 3" />
    <Label x={px(8.95)} y={py(1.08)} anchor="start" size={13} tone={tone.fault}>arrives late</Label>
    <Label x={px(1.6)} y={py(1.07)} size={13} tone={tone.wanted}>input: height 1</Label>
    <Label x={px(5.8)} y={py(-0.78)} anchor="start" size={13} tone={tone.body}>output: height 0.6</Label>
  </>}</FigurePlot>;
}

function TimeConstant() {
  const rise = t => 1 - Math.exp(-t);
  return <FigurePlot x={54} y={34} w={330} h={164} xDomain={[0, 5]} yDomain={[0, 1.08]} xTicks={[0, 1, 2, 3, 4, 5]} yTicks={[[0, '0%'], [0.632, '63%'], [1, '100%']]} yLabel="Share of the change" xLabel="Time in time constants">{(px, py) => <>
    <rect x={px(0)} y={py(1.02)} width={px(5) - px(0)} height={py(0.98) - py(1.02)} fill={tone.sensed} fillOpacity=".3" />
    <Curve points={samples(rise, 0, 5)} px={px} py={py} width={3} />
    {[1, 2, 3].map(t => <g key={t}><line x1={px(t)} x2={px(t)} y1={py(rise(t))} y2={py(1)} stroke={tone.fault} strokeWidth="2" strokeDasharray="3 3" /><circle cx={px(t)} cy={py(rise(t))} r="5" fill={tone.body} /></g>)}
    <Label x={px(1) + 9} y={py(0.55)} anchor="start" size={13}>37% still to go</Label>
    <Label x={px(2) + 9} y={py(0.76)} anchor="start" size={13}>14% to go</Label>
    <circle cx={px(3.91)} cy={py(0.98)} r="5" fill={tone.sensed} />
    <Label x={px(3.91)} y={py(0.86)} size={13} tone={tone.sensed}>inside 2%</Label>
    <Label x={px(3.91)} y={py(0.75)} size={13} tone={tone.sensed}>at 3.91</Label>
  </>}</FigurePlot>;
}

function DampingFamily() {
  const cases = [[0.2, tone.fault, undefined], [0.5, tone.body, undefined], [1, tone.sensed, '8 4'], [2, tone.second, '2 5']];
  return <>
    <FigurePlot x={40} y={34} w={344} h={158} xDomain={[0, 12]} yDomain={[0, 1.6]} xTicks={[0, 4, 8, 12]} yTicks={[0, 1]} yLabel="Output" xLabel="Natural frequency × time">{(px, py) => <>
      <line x1={px(0)} x2={px(12)} y1={py(1)} y2={py(1)} stroke={tone.wanted} strokeWidth="2" strokeDasharray="4 4" />
      {cases.map(([zeta, color, dash]) => <Curve key={zeta} points={samples(t => secondOrderStep(zeta, 1, t), 0, 12, 140)} px={px} py={py} tone={color} dash={dash} width={2.8} />)}
      <Label x={px(4.1)} y={py(1.46)} anchor="start" size={13} tone={tone.fault}>0.2: rings for a long time</Label>
      <Label x={px(5.1)} y={py(0.56)} anchor="start" size={13} tone={tone.body}>0.5: one clear overshoot</Label>
      <Label x={px(5.1)} y={py(0.35)} anchor="start" size={13} tone={tone.sensed}>1: no overshoot</Label>
      <Label x={px(5.1)} y={py(0.14)} anchor="start" size={13} tone={tone.second}>2: slow approach</Label>
    </>}</FigurePlot>
  </>;
}

function Overshoot() {
  const y = t => 10 * secondOrderStep(0.5, 4, t);
  const peak = Math.PI / (4 * Math.sqrt(0.75));
  return <FigurePlot x={48} y={34} w={332} h={170} xDomain={[0, 3]} yDomain={[0, 13]} xTicks={[0, [0.907, '0.91'], [2.02, '2.02'], 3]} yTicks={[0, 5, 10]} yLabel="Stage position (mm)" xLabel="Time since the step (s)">{(px, py) => <>
    <rect x={px(0)} y={py(10.2)} width={px(3) - px(0)} height={py(9.8) - py(10.2)} fill={tone.sensed} fillOpacity=".34" />
    <Curve points={samples(y, 0, 3, 140)} px={px} py={py} width={3} />
    <Arrow x1={px(peak)} y1={py(10)} x2={px(peak)} y2={py(11.63)} color={tone.fault} width={2.2} head={7} doubleEnded />
    <Label x={px(peak) + 12} y={py(11.7)} anchor="start" size={13} tone={tone.fault}>overshoot: peak at 11.6 mm</Label>
    <line x1={px(2.02)} x2={px(2.02)} y1={py(0)} y2={py(9.8)} stroke={tone.sensed} strokeWidth="2" strokeDasharray="5 4" />
    <Label x={px(2.02) - 8} y={py(3.6)} anchor="end" size={13} tone={tone.sensed}>settled: inside the</Label>
    <Label x={px(2.02) - 8} y={py(2.2)} anchor="end" size={13} tone={tone.sensed}>2% band for good</Label>
  </>}</FigurePlot>;
}

function PoleMap() {
  const [cx, cy] = [218, 128];
  const mini = (x, y, sigma, omega, color, dash) => <g>
    <rect x={x} y={y} width="74" height="44" rx="4" fill={c.plot} stroke={c.line} strokeWidth="1.4" />
    <line x1={x} x2={x + 74} y1={y + 22} y2={y + 22} stroke={c.grid} strokeWidth="1.4" />
    <Curve points={samples(t => Math.max(-1, Math.min(1, (sigma > 0 ? 0.16 : 0.92) * modeMotion(sigma, omega, t))), 0, 5, 120)} px={v => x + 3 + v * 13.6} py={v => y + 22 - v * 19} tone={color} width={2.4} dash={dash} />
  </g>;
  const pole = (x, y, color) => <path d={`M${x - 6} ${y - 6}l12 12M${x + 6} ${y - 6}l-12 12`} stroke={color} strokeWidth="3" />;
  return <>
    <rect x="8" y="26" width={cx - 8} height="204" fill={tone.sensed} fillOpacity=".09" />
    <rect x={cx} y="26" width={392 - cx} height="204" fill={tone.fault} fillOpacity=".09" />
    <Label x={12} y={18} anchor="start" size={13} tone={tone.sensed}>left: motion fades</Label>
    <Label x={390} y={18} anchor="end" size={13} tone={tone.fault}>right: motion grows</Label>
    <path d={`M8 ${cy}H392M${cx} 26V230`} stroke={tone.world} strokeWidth="1.8" />
    <Label x={390} y={cy + 18} anchor="end" size={13} tone={c.muted}>real part σ</Label>
    <Label x={cx + 7} y={224} anchor="start" size={13} tone={c.muted}>imaginary part ω</Label>
    {pole(150, 66, tone.body)}{pole(150, 190, tone.body)}
    {mini(60, 44, -0.55, 4, tone.body)}
    <Label x={97} y={106} size={13}>a pair: swings</Label>
    {pole(110, cy, tone.sensed)}
    {mini(14, 146, -1.3, 0, tone.sensed)}
    <Label x={51} y={208} size={13}>fades fast</Label>
    {pole(cx, 74, tone.wanted)}
    {mini(236, 38, 0, 4, tone.wanted)}
    <Label x={318} y={64} anchor="start" size={13}>keeps</Label><Label x={318} y={81} anchor="start" size={13}>swinging</Label>
    {pole(270, cy, tone.fault)}
    {mini(236, 146, 0.34, 0, tone.fault)}
    <Label x={318} y={173} anchor="start" size={13}>grows</Label>
  </>;
}

function HiddenMode() {
  return <>
    <Tag y={18} tone={tone.sensed}>WHAT THE SENSOR SHOWS</Tag>
    <Tag x={214} y={18} tone={tone.fault}>WHAT IT MISSES</Tag>
    {[[12, t => Math.exp(-2 * t), tone.sensed, 'state 1 dies away'], [218, t => 0.02 * Math.exp(t), tone.fault, 'state 2 keeps growing']].map(([x, fn, color, note]) => <g key={x}>
      <FigurePlot x={x + 22} y={34} w={146} h={122} xDomain={[0, 4]} yDomain={[0, 1.15]} xTicks={[0, 2, 4]} yTicks={[0, 1]} xLabel="Time (s)">{(px, py) => <Curve points={samples(fn, 0, 4)} px={px} py={py} tone={color} width={3} />}</FigurePlot>
      <Label x={x + 96} y={216} size={13} tone={color}>{note}</Label>
    </g>)}
    <Label x={298} y={84} size={13}>starts at only 0.02</Label>
  </>;
}

function WrongWayZero() {
  const y = t => 1 - Math.exp(-t) - 2 * t * Math.exp(-t);
  return <FigurePlot x={48} y={34} w={332} h={160} xDomain={[0, 7]} yDomain={[-0.4, 1.15]} xTicks={[0, 2, 4, 6]} yTicks={[0, 1]} yLabel="Output after a step up" xLabel="Time (s)">{(px, py) => <>
    <Curve points={[[0, 1], [7, 1]]} px={px} py={py} tone={tone.wanted} dash="6 4" />
    <line x1={px(0)} x2={px(7)} y1={py(0)} y2={py(0)} stroke={tone.world} strokeWidth="1.6" />
    <Area points={samples(t => Math.min(0, y(t)), 0, 1.26)} px={px} py={py} tone={tone.fault} opacity={0.3} />
    <Curve points={samples(y, 0, 7, 140)} px={px} py={py} width={3} />
    <Label x={px(1.35)} y={py(-0.2)} anchor="start" size={13} tone={tone.fault}>first it moves the wrong way</Label>
    <Label x={px(3)} y={py(0.42)} anchor="start" size={13}>then towards its final value</Label>
  </>}</FigurePlot>;
}

function SlowAndFast() {
  const panel = (y, omega, gain, lag, title, note) => <g>
    <Tag y={y - 10}>{title}</Tag>
    <FigurePlot x={14} y={y} w={250} h={76} xDomain={[0, 12.57]} yDomain={[-1.15, 1.15]}>{(px, py) => <>
      <line x1="14" x2="264" y1={py(0)} y2={py(0)} stroke={c.grid} strokeWidth="1.4" />
      <Curve points={samples(t => Math.sin(omega * t), 0, 12.57, 200)} px={px} py={py} tone={tone.wanted} />
      <Curve points={samples(t => gain * Math.sin(omega * t - lag), 0, 12.57, 200)} px={px} py={py} width={3} />
    </>}</FigurePlot>
    {note.map((line, i) => <Label key={line} x={276} y={y + 24 + i * 19} anchor="start" size={13} tone={i ? c.ink : tone.body}>{line}</Label>)}
  </g>;
  const at = omega => [omega, 1 / Math.hypot(1, omega), Math.atan(omega)];
  return <>
    {panel(32, ...at(0.5), 'SLOW: 0.5 rad/s', ['belt follows', '89% of the size', '27° behind'])}
    {panel(148, ...at(3), 'FAST: 3 rad/s', ['belt barely moves', '32% of the size', '72° behind'])}
    <Label x={14} y={244} anchor="start" size={13} tone={tone.wanted}>thin: speed command</Label>
    <Label x={186} y={244} anchor="start" size={13} tone={tone.body}>thick: belt speed</Label>
  </>;
}

const loop = feedbackResponse(1, 2);
const log = value => Math.log10(value);

function MarginReading() {
  const at = log(Math.sqrt(3));
  const ticks = [[-1, '0.1'], [0, '1'], [1, '10']];
  return <>
    <FigurePlot x={64} y={30} w={312} h={78} xDomain={[-1, 1]} yDomain={[-16, 8]} xTicks={ticks.map(([v]) => [v, ''])} yTicks={[[-12, '−12'], 0, [6, '6']]} yLabel="Loop size (dB)">{(px, py) => <>
      <Curve points={loop.frequency.filter(r => Math.abs(r.decade) <= 1).map(r => [r.decade, r.magnitudeDb])} px={px} py={py} width={3} />
      <line x1={px(-1)} x2={px(1)} y1={py(0)} y2={py(0)} stroke={tone.wanted} strokeWidth="2" strokeDasharray="5 4" />
      <line x1={px(at)} x2={px(at)} y1={py(0)} y2="238" stroke={tone.sensed} strokeWidth="2" strokeDasharray="4 3" />
      <circle cx={px(at)} cy={py(0)} r="5" fill={tone.sensed} />
      <Label x={px(at) + 9} y={py(0) - 8} anchor="start" size={13} tone={tone.sensed}>① size is 1 here</Label>
    </>}</FigurePlot>
    <FigurePlot x={64} y={142} w={312} h={96} xDomain={[-1, 1]} yDomain={[-190, 0]} xTicks={ticks} yTicks={[0, [-60, '−60'], [-180, '−180']]} yLabel="Phase (degrees)" xLabel="Frequency (rad/s)">{(px, py) => <>
      <Curve points={loop.frequency.filter(r => Math.abs(r.decade) <= 1).map(r => [r.decade, r.phaseDegrees])} px={px} py={py} width={3} />
      <line x1={px(-1)} x2={px(1)} y1={py(-180)} y2={py(-180)} stroke={tone.fault} strokeWidth="2" strokeDasharray="5 4" />
      <circle cx={px(at)} cy={py(-60)} r="5" fill={tone.sensed} />
      <Arrow x1={px(at)} y1={py(-64)} x2={px(at)} y2={py(-179)} color={tone.sensed} width={2.6} doubleEnded />
      <Label x={px(at) - 10} y={py(-104)} anchor="end" size={13} tone={tone.sensed}>② margin: 120°</Label>
      <Label x={px(at) - 10} y={py(-140)} anchor="end" size={13} tone={tone.sensed}>left before −180°</Label>
    </>}</FigurePlot>
  </>;
}

const threeLags = [4, 1]; // gain, and the time constant of each of three equal lags in seconds
const lagsAt = omega => ({ size: threeLags[0] / (1 + (omega * threeLags[1]) ** 2) ** 1.5, phase: -3 * Math.atan(omega * threeLags[1]) * 180 / Math.PI });

function GainMarginReading() {
  const turn = log(Math.sqrt(3) / threeLags[1]); // three lags of 60° each
  const ticks = [[-1, '0.1'], [0, '1'], [1, '10']];
  const decibels = decade => 20 * log(lagsAt(10 ** decade).size);
  return <>
    <FigurePlot x={64} y={30} w={312} h={110} xDomain={[-1, 1]} yDomain={[-14, 20]} xTicks={ticks.map(([v]) => [v, ''])} yTicks={[[-6, '−6'], [0, '0'], [12, '12']]} yLabel="Loop size (dB)">{(px, py) => <>
      <Curve points={samples(decibels, -1, 0.38)} px={px} py={py} width={3} />
      <line x1={px(-1)} x2={px(1)} y1={py(0)} y2={py(0)} stroke={tone.wanted} strokeWidth="2" strokeDasharray="5 4" />
      <line x1={px(turn)} x2={px(turn)} y1={py(-6)} y2="236" stroke={tone.sensed} strokeWidth="2" strokeDasharray="4 3" />
      <Arrow x1={px(turn)} y1={py(-6)} x2={px(turn)} y2={py(0)} color={tone.sensed} width={3} doubleEnded head={6} />
      <Label x={px(-0.95)} y={py(0) + 17} anchor="start" size={13} tone={tone.wanted}>size 1 is 0 dB</Label>
      <Label x={px(turn) + 12} y={py(13)} anchor="start" size={13} tone={tone.sensed}>② size is only 0.5,</Label>
      <Label x={px(turn) + 12} y={py(7.6)} anchor="start" size={13} tone={tone.sensed}>so gain can double</Label>
    </>}</FigurePlot>
    <FigurePlot x={64} y={174} w={312} h={100} xDomain={[-1, 1]} yDomain={[-280, 0]} xTicks={ticks} yTicks={[0, [-90, '−90'], [-180, '−180'], [-270, '−270']]} yLabel="Phase (degrees)" xLabel="Frequency (rad/s)">{(px, py) => <>
      <line x1={px(-1)} x2={px(1)} y1={py(-180)} y2={py(-180)} stroke={tone.fault} strokeWidth="2" strokeDasharray="5 4" />
      <Curve points={samples(decade => lagsAt(10 ** decade).phase, -1, 1)} px={px} py={py} width={3} />
      <circle cx={px(turn)} cy={py(-180)} r="5" fill={tone.sensed} />
      <Label x={px(turn) + 12} y={py(-140)} anchor="start" size={13} tone={tone.sensed}>① phase is −180°</Label>
    </>}</FigurePlot>
  </>;
}

function DelayDial() {
  const dial = (cx, title, phase, margin, color) => {
    const [cy, r] = [92, 62];
    const at = (angle, size = r) => [cx + size * Math.cos(angle * Math.PI / 180), cy - size * Math.sin(angle * Math.PI / 180)];
    const [x, y] = at(phase);
    const wedge = Array.from({ length: 25 }, (_, i) => at(phase + (-180 - phase) * i / 24, r - 1).map(v => v.toFixed(1)).join(' ')).join('L');
    return <g>
      <Label x={cx} y={18} size={13}>{title}</Label>
      <path d={`M${cx} ${cy}L${wedge}Z`} fill={color} fillOpacity=".22" />
      <path d={`M${cx - r} ${cy}A${r} ${r} 0 0 0 ${cx + r} ${cy}Z`} fill="none" stroke={tone.world} strokeWidth="1.8" />
      <Arrow x1={cx} y1={cy} x2={x} y2={y} color={tone.body} width={3} />
      <Label x={cx + r + 4} y={cy - 8} anchor="middle" size={13} tone={c.muted}>0°</Label>
      <Label x={cx - r} y={cy - 8} size={13} tone={tone.fault}>−180°</Label>
      <Label x={cx} y={176} size={13} tone={tone.body}>{`loop phase −${-phase}°`}</Label>
      <Label x={cx} y={196} size={13} tone={color}>{`margin left ${margin}°`}</Label>
    </g>;
  };
  return <>
    {dial(100, 'no delay', -60, 120, tone.sensed)}
    {dial(300, 'reading 0.3 s late', -90, 90, tone.limit)}
    <Arrow x1={178} y1={122} x2={222} y2={122} color={tone.fault} width={2.6} />
    <Label x={200} y={110} size={13} tone={tone.fault}>30° lost</Label>
  </>;
}

export default {
  'axis-clock': [232, AxisClock], 'what-a-response-looks-like': [238, RingDown], 'sine-in-out': [236, SineInOut],
  'time-constant': [242, TimeConstant], 'damping-family': [238, DampingFamily], 'overshoot-anatomy': [250, Overshoot],
  'poles-zeros-and-stability': [236, PoleMap], 'hidden-mode': [226, HiddenMode], 'wrong-way-zero': [240, WrongWayZero],
  'slow-and-fast': [252, SlowAndFast], 'margin-reading': [284, MarginReading], 'gain-margin-reading': [320, GainMarginReading], 'delay-dial': [204, DelayDial],
};
