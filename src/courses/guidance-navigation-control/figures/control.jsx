import React from 'react';
import { tuningResponse } from '../labs/models.js';
import { Area, Arrow, c, Curve, FigurePlot, Label, samples, Tag, tone, Wire } from './parts.jsx';

function SameError() {
  return <FigurePlot x={50} y={34} w={330} h={104} xDomain={[0, 10]} yDomain={[18.4, 21.6]} xTicks={[[2, '2'], [8, '8']]} yTicks={[19, 20, 21]} yLabel="Temperature (°C)" xLabel="Time (min)">{(px, py) => <>
    <Curve points={[[0, 21], [10, 21]]} px={px} py={py} tone={tone.wanted} dash="6 4" />
    <Curve points={samples(t => 20 + 0.55 * Math.sin((t - 2) * Math.PI / 2) * Math.exp(-0.12 * t), 0, 10)} px={px} py={py} tone={tone.sensed} width={3} />
    {[2, 8].map(t => <g key={t}>
      <Arrow x1={px(t)} y1={py(20) - 2} x2={px(t)} y2={py(21) + 1} color={tone.fault} width={2.6} doubleEnded />
      <Label x={px(t) + 9} y={py(20.45)} anchor="start" size={13} tone={tone.fault}>1°</Label>
      <rect x={px(t) - 34} y="194" width="68" height="16" rx="3" fill={tone.wanted} fillOpacity=".6" />
      <Label x={px(t)} y={230} size={13}>same heat</Label>
    </g>)}
    <Label x={px(5)} y={207} size={13} tone={tone.wanted}>correction</Label>
  </>}</FigurePlot>;
}

function AreaAndSlope() {
  const bell = t => 1.6 * t * Math.exp(-0.62 * t);
  const [a, b] = [0.72, 2.85];
  const slope = t => 1.6 * Math.exp(-0.62 * t) * (1 - 0.62 * t);
  const tangent = t => [[t - 0.5, bell(t) - 0.5 * slope(t)], [t + 0.5, bell(t) + 0.5 * slope(t)]];
  return <FigurePlot x={40} y={34} w={340} h={160} xDomain={[0, 6]} yDomain={[0, 1.25]} yTicks={[0]} yLabel="Error" xLabel="Time">{(px, py) => <>
    <Area points={samples(bell, 0, b)} px={px} py={py} tone={tone.second} opacity={0.22} />
    <Curve points={samples(bell, 0, 6)} px={px} py={py} tone={tone.fault} width={3} />
    <Curve points={tangent(a)} px={px} py={py} tone={c.ink} width={3} />
    <Curve points={tangent(b)} px={px} py={py} tone={c.ink} width={3} />
    <circle cx={px(a)} cy={py(bell(a))} r="5" fill={tone.fault} /><circle cx={px(b)} cy={py(bell(b))} r="5" fill={tone.fault} />
    <Label x={px(1.6)} y={py(0.42)} size={13} tone={tone.second}>area so far:</Label>
    <Label x={px(1.6)} y={py(0.28)} size={13} tone={tone.second}>the integral</Label>
    <Label x={px(0.08)} y={py(1.12)} anchor="start" size={13}>growing</Label>
    <Label x={px(b) + 14} y={py(bell(b)) - 6} anchor="start" size={13}>similar, but shrinking</Label>
  </>}</FigurePlot>;
}

function HoldAndClip() {
  const wish = t => 1.45 * Math.sin(t * Math.PI / 8) ** 2 + 0.12;
  const stair = clip => Array.from({ length: 8 }, (_, k) => [[k, Math.min(clip, wish(k))], [k + 1, Math.min(clip, wish(k))]]).flat();
  return <FigurePlot x={48} y={34} w={332} h={160} xDomain={[0, 8]} yDomain={[0, 1.7]} xTicks={[0, 2, 4, 6, 8]} yTicks={[0, 1]} yLabel="Command" xLabel="Sample number">{(px, py) => <>
    <Curve points={samples(wish, 0, 8)} px={px} py={py} tone={c.muted} dash="3 4" width={1.8} />
    <Curve points={stair(9)} px={px} py={py} tone={tone.wanted} dash="6 4" />
    <Curve points={stair(1)} px={px} py={py} tone={tone.body} width={3.2} />
    <line x1={px(0)} x2={px(8)} y1={py(1)} y2={py(1)} stroke={tone.limit} strokeWidth="2" />
    <Label x={px(0.1)} y={py(1) - 8} anchor="start" size={13} tone={tone.limit}>actuator limit</Label>
    <Label x={px(5.1)} y={py(1.5)} anchor="start" size={13} tone={tone.wanted}>requested</Label>
    <Label x={px(4)} y={py(0.56)} size={13} tone={tone.body}>delivered:</Label>
    <Label x={px(4)} y={py(0.38)} size={13} tone={tone.body}>held, then cut off</Label>
  </>}</FigurePlot>;
}

function ThreeTerms() {
  const rows = [['Error now', '0.4 m/s', '× 2', 0.8, tone.body, 0], ['Error added up', '0.6 m', '× 1', 0.6, tone.second, 0.8], ['Error trend', '−0.2 m/s²', '× 0.5', -0.1, tone.sensed, 1.4]];
  const px = value => 206 + value * 118;
  return <>
    {rows.map(([name, value, gain, term, color, from], i) => { const y = 24 + i * 48; const left = Math.min(from, from + term); return <g key={name}>
      <Label x={8} y={y + 8} anchor="start" size={13}>{name}</Label>
      <Label x={8} y={y + 26} anchor="start" size={13} mono>{value}</Label>
      <Label x={122} y={y + 26} anchor="start" size={13} mono tone={color}>{gain}</Label>
      <rect x={px(left)} y={y} width={Math.abs(term) * 118} height="24" rx="2" fill={color} fillOpacity=".55" stroke={color} strokeWidth="1.6" />
      <Label x={term < 0 ? px(left) - 7 : px(from + term / 2)} y={y + 17} anchor={term < 0 ? 'end' : 'middle'} size={13} mono>{`${term > 0 ? '+' : '−'}${Math.abs(term).toFixed(1)} V`}</Label>
      <line x1={px(from + term)} x2={px(from + term)} y1={y + 24} y2={y + 48} stroke={tone.world} strokeWidth="1.5" strokeDasharray="3 3" />
    </g>; })}
    <rect x={px(0)} y="168" width={1.3 * 118} height="26" rx="2" fill={tone.wanted} fillOpacity=".5" stroke={tone.wanted} strokeWidth="2" />
    <Label x={px(0.65)} y={186} size={13} mono>1.3 V</Label>
    <Label x={8} y={186} anchor="start" size={13} tone={tone.wanted}>Command to the motor</Label>
    <line x1={px(0)} x2={px(0)} y1="14" y2="202" stroke={c.ink} strokeWidth="1.8" />
  </>;
}

function IntegralHolds() {
  // Closed loop of a 1 s lag with unit reference, Kp = 1 and Ki = 1 s⁻¹: error e^{-t}, integral 1 − e^{-t}.
  return <FigurePlot x={48} y={34} w={332} h={160} xDomain={[0, 6]} yDomain={[0, 1.3]} xTicks={[0, 2, 4, 6]} yTicks={[0, 1]} yLabel="Command (V)" xLabel="Time (s)">{(px, py) => <>
    <Curve points={samples(t => Math.exp(-t), 0, 6)} px={px} py={py} tone={tone.body} width={3} />
    <Curve points={samples(t => 1 - Math.exp(-t), 0, 6)} px={px} py={py} tone={tone.second} width={3} dash="8 4" />
    <Curve points={[[0, 1], [6, 1]]} px={px} py={py} tone={tone.wanted} dash="3 4" />
    <Label x={px(2.5)} y={py(1) - 10} anchor="start" size={13} tone={tone.wanted}>drive the motor needs: 1 V</Label>
    <Label x={px(2)} y={py(0.72)} anchor="start" size={13} tone={tone.second}>integral part takes over</Label>
    <Label x={px(2.2)} y={py(0.22)} anchor="start" size={13} tone={tone.body}>proportional part fades</Label>
  </>}</FigurePlot>;
}

function DerivativeKick() {
  const speed = t => t < 1 ? 0 : 1 - Math.exp(-(t - 1) / 1.2);
  const panel = (x, title, kick, color) => <g>
    <Tag x={x} y={18} tone={color}>{title}</Tag>
    <FigurePlot x={x + 6} y={34} w={160} h={58} xDomain={[0, 6]} yDomain={[0, 1.2]}>{(px, py) => <>
      <path d={`M${px(0)} ${py(0)}H${px(1)}V${py(1)}H${px(6)}`} fill="none" stroke={tone.wanted} strokeWidth="2.4" strokeDasharray="6 4" />
      <Curve points={samples(speed, 0, 6)} px={px} py={py} width={2.8} />
    </>}</FigurePlot>
    <FigurePlot x={x + 6} y={122} w={160} h={70} xDomain={[0, 6]} yDomain={[-1.1, 2.2]} xLabel="">{(px, py) => <>
      <line x1={px(0)} x2={px(6)} y1={py(0)} y2={py(0)} stroke={tone.world} strokeDasharray="3 3" />
      {kick && <path d={`M${px(1)} ${py(0)}V${py(2.1)}`} stroke={tone.fault} strokeWidth="4.5" />}
      <path d={`M${px(0)} ${py(0)}H${px(1)}`} stroke={color} strokeWidth="2.8" />
      <Curve points={samples(t => -0.83 * Math.exp(-(t - 1) / 1.2), 1.01, 6)} px={px} py={py} tone={color} width={2.8} />
    </>}</FigurePlot>
  </g>;
  return <>
    {panel(8, 'SLOPE OF THE ERROR', true, tone.fault)}
    {panel(214, 'SLOPE OF THE SPEED', false, tone.sensed)}
    <Label x={54} y={142} anchor="start" size={13} tone={tone.fault}>sudden kick</Label>
    <Label x={300} y={142} size={13} tone={tone.sensed}>no kick</Label>
    <Label x={128} y={80} size={13}>same speed step</Label>
    <Label x={200} y={216} size={13}>below: what the derivative part adds to the command</Label>
  </>;
}

function DerivativeNoise() {
  const wobble = [0.3, -0.7, 0.9, -0.4, 0.1, -0.9, 0.8, 0.2, -0.6, 1, -0.8, 0.4, -0.2, 0.7, -1, 0.5, 0.6, -0.5, 0.9, -0.3, -0.7, 0.8, -0.1, -0.6, 0.4];
  const step = 0.25;
  const readings = wobble.map((n, i) => [i * step, 0.2 + 0.15 * i * step + 0.03 * n]);
  const slopes = readings.slice(1).map(([t, v], i) => [t, (v - readings[i][1]) / step]);
  let state = 0.15;
  const calm = slopes.map(([t, v]) => [t, state += (v - state) * 0.12]);
  return <>
    <FigurePlot x={48} y={32} w={332} h={64} xDomain={[0, 6]} yDomain={[0, 1.3]} yTicks={[0, 1]} yLabel="Measured speed (m/s)">{(px, py) => <>
      <Curve points={[[0, 0.2], [6, 1.1]]} px={px} py={py} width={2} />
      {readings.map(([t, v]) => <circle key={t} cx={px(t)} cy={py(v)} r="3" fill={tone.sensed} />)}
      <Label x={px(2.9)} y={py(0.2)} anchor="start" size={13} tone={tone.sensed}>the noise is hardly visible</Label>
    </>}</FigurePlot>
    <FigurePlot x={48} y={134} w={332} h={90} xDomain={[0, 6]} yDomain={[-0.25, 0.5]} xTicks={[0, 2, 4, 6]} yTicks={[0, [0.15, '0.15']]} yLabel="Slope of the readings (m/s²)" xLabel="Time (s)">{(px, py) => <>
      <Curve points={slopes} px={px} py={py} tone={tone.fault} width={1.8} />
      <Curve points={calm} px={px} py={py} tone={tone.body} width={3.4} />
    </>}</FigurePlot>
    <Label x={48} y={286} anchor="start" size={13} tone={tone.fault}>thin: no filter</Label>
    <Label x={380} y={286} anchor="end" size={13} tone={tone.body}>thick: after a low-pass filter</Label>
  </>;
}

function PoleTarget() {
  const [ox, oy, s] = [262, 128, 78];
  const at = (re, im) => [ox + re * s, oy - im * s];
  const [px, py] = at(-1.5, 1.323);
  return <>
    <rect x="8" y="8" width={ox - 8} height="238" fill={tone.sensed} fillOpacity=".08" />
    <path d={`M8 ${oy}H392M${ox} 8V246`} stroke={tone.world} strokeWidth="1.8" />
    <path d={Array.from({ length: 31 }, (_, i) => { const a = (138 + i * 2.8) * Math.PI / 180; return `${i ? 'L' : 'M'}${ox + 2 * s * Math.cos(a)} ${oy - 2 * s * Math.sin(a)}`; }).join('')} fill="none" stroke={tone.wanted} strokeWidth="1.8" strokeDasharray="5 4" />
    <Wire d={`M${ox} ${oy}L${px} ${py}`} tone={tone.wanted} width={2.4} />
    <Wire d={`M${px} ${py}V${oy}M${px} ${py}H${ox}`} tone={tone.sensed} width={1.6} dash="4 4" />
    {[1, -1].map(k => { const [x, y] = at(-1.5, 1.323 * k); return <path key={k} d={`M${x - 7} ${y - 7}l14 14M${x + 7} ${y - 7}l-14 14`} stroke={tone.body} strokeWidth="3.2" />; })}
    <Label x={ox - 50} y={oy - 72} anchor="start" size={13} tone={tone.wanted}>2 rad/s</Label>
    <Label x={px - 2} y={oy + 20} size={13} mono>−1.5</Label>
    <Label x={ox + 8} y={py + 5} anchor="start" size={13} mono>1.32</Label>
    <Label x={ox + 14} y={184} anchor="start" size={13} tone={tone.wanted}>distance out:</Label>
    <Label x={ox + 14} y={202} anchor="start" size={13} tone={tone.wanted}>how fast it moves</Label>
    <Label x={ox + 14} y={64} anchor="start" size={13} tone={tone.sensed}>further left:</Label>
    <Label x={ox + 14} y={82} anchor="start" size={13} tone={tone.sensed}>fades faster</Label>
  </>;
}

const windup = [false, true].map(antiWindup => tuningResponse({ proportional: 1, integral: 2, period: 0.05, limit: 1.05, antiWindup }));

function Windup() {
  return <FigurePlot x={48} y={34} w={332} h={170} xDomain={[0, 12]} yDomain={[0, 1.4]} xTicks={[0, 3, 6, 9, 12]} yTicks={[0, [0.2, '0.2'], 1]} yLabel="Speed (m/s)" xLabel="Time (s)">{(px, py) => <>
    <path d={`M${px(0)} ${py(1)}H${px(6)}V${py(0.2)}H${px(12)}`} fill="none" stroke={tone.wanted} strokeWidth="2.2" strokeDasharray="6 4" />
    <Curve points={windup[0].trace.map(r => [r.time, r.speed])} px={px} py={py} tone={tone.fault} width={3} />
    <Curve points={windup[1].trace.map(r => [r.time, r.speed])} px={px} py={py} tone={tone.sensed} width={3} dash="9 4" />
    <Label x={px(6.9)} y={py(0.98)} anchor="start" size={13} tone={tone.fault}>the sum kept growing</Label>
    <Label x={px(1.6)} y={py(0.55)} anchor="start" size={13} tone={tone.sensed}>stops adding</Label>
    <Label x={px(1.6)} y={py(0.42)} anchor="start" size={13} tone={tone.sensed}>at the limit</Label>
    <Label x={px(5.9)} y={py(1.2)} anchor="end" size={13} tone={tone.wanted}>reference falls at 6 s</Label>
  </>}</FigurePlot>;
}

/** Continuous PI loop on a lag of the given time constant, unit reference, small Euler steps. */
function piStep(tau, kp = 2, ki = 4) {
  const rows = [];
  let [y, area] = [0, 0];
  for (let i = 0; i <= 3000; i += 1) {
    if (i % 25 === 0) rows.push([i / 500, y]);
    const e = 1 - y;
    y += (kp * e + ki * area - y) / tau / 500;
    area += e / 500;
  }
  return rows;
}

function LoadCases() {
  return <FigurePlot x={48} y={34} w={332} h={160} xDomain={[0, 6]} yDomain={[0, 1.5]} xTicks={[0, 2, 4, 6]} yTicks={[0, 1]} yLabel="Speed (m/s)" xLabel="Time (s)">{(px, py) => <>
    <Curve points={[[0, 1], [6, 1]]} px={px} py={py} tone={tone.wanted} dash="5 4" />
    <Curve points={piStep(1)} px={px} py={py} width={3} />
    <Curve points={piStep(3)} px={px} py={py} tone={tone.fault} width={3} dash="8 4" />
    <Label x={px(2.7)} y={py(1.3)} anchor="start" size={13} tone={tone.fault}>heavy load: swings further</Label>
    <Label x={px(2.3)} y={py(0.42)} anchor="start" size={13} tone={tone.body}>load the gains were chosen for</Label>
    <Label x={px(2.3)} y={py(0.2)} anchor="start" size={13} tone={c.muted}>same gains in both runs</Label>
  </>}</FigurePlot>;
}

function StaircaseHold() {
  // Gain 1.5 on a unit-gain plant with a 1.5 s time constant, read every 0.5 s.
  const run = [];
  for (let k = 0, speed = 0; k < 6; k += 1) {
    const command = 1.5 * (1 - speed);
    run.push({ time: k / 2, speed, command });
    speed += (command - speed) * (1 - Math.exp(-1 / 3));
  }
  const stairs = run.flatMap(r => [[r.time, r.command], [r.time + 0.5, r.command]]);
  const smooth = run.flatMap(r => samples(t => r.speed + (r.command - r.speed) * (1 - Math.exp(-t / 1.5)), 0, 0.5, 8).map(([t, v]) => [r.time + t, v]));
  return <FigurePlot x={48} y={34} w={332} h={160} xDomain={[0, 3]} yDomain={[0, 1.7]} xTicks={[0, [0.5, '0.5'], 1, [1.5, '1.5'], 2, [2.5, '2.5'], 3]} yTicks={[0, 1]} yLabel="Speed and command (m/s)" xLabel="Time (s)">{(px, py) => <>
    <Curve points={stairs} px={px} py={py} tone={tone.wanted} width={3} />
    <Curve points={smooth} px={px} py={py} width={3} />
    {run.map(r => <circle key={r.time} cx={px(r.time)} cy={py(r.speed)} r="5" fill={c.plot} stroke={tone.sensed} strokeWidth="2.6" />)}
    <Label x={px(0.62)} y={py(1.42)} anchor="start" size={13} tone={tone.wanted}>command: held between readings</Label>
    <Label x={px(1.1)} y={py(0.22)} anchor="start" size={13} tone={tone.body}>speed: moves all the time</Label>
    <Label x={px(1.1)} y={py(0.05)} anchor="start" size={13} tone={tone.sensed}>circles: readings</Label>
  </>}</FigurePlot>;
}

function UnitCircle() {
  const [cx, cy, r] = [102, 118, 62];
  const poles = [[0.62, tone.sensed, 'fades', 34], [-0.7, tone.body, 'flips side and fades', 108], [-1.53, tone.fault, 'flips side and grows', 182]];
  return <>
    <circle cx={cx} cy={cy} r={r} fill={tone.sensed} fillOpacity=".1" stroke={tone.sensed} strokeWidth="2.4" />
    <path d={`M4 ${cy}H184M${cx} 44V192`} stroke={tone.world} strokeWidth="1.5" />
    {poles.map(([z, color]) => <path key={z} d={`M${cx + z * r - 6} ${cy - 6}l12 12M${cx + z * r + 6} ${cy - 6}l-12 12`} stroke={color} strokeWidth="3.2" />)}
    <Label x={cx} y={206} size={13} tone={tone.sensed}>inside: fades</Label>
    <Label x={cx + r + 6} y={cy + 20} anchor="start" size={13} mono>1</Label>
    <Tag y={18}>SAMPLED POLES</Tag><Tag x={204} y={18}>GAP AT EACH TICK</Tag>
    {poles.map(([z, color, note, y]) => <g key={note}>
      <line x1="204" x2="312" y1={y + 22} y2={y + 22} stroke={tone.world} strokeWidth="1.4" />
      {Array.from({ length: 7 }, (_, k) => { const v = Math.max(-1, Math.min(1, (z < -1 ? 0.1 : 0.95) * z ** k)); return <g key={k} stroke={color} fill={color}><line x1={210 + k * 16} x2={210 + k * 16} y1={y + 22} y2={y + 22 - v * 20} strokeWidth="3" /><circle cx={210 + k * 16} cy={y + 22 - v * 20} r="3" /></g>; })}
      <Label x={320} y={y + 14} anchor="start" size={13} mono tone={color}>{String(z).replace('-', '−')}</Label>
      <Label x={204} y={y + (z > 0 ? 42 : 60)} anchor="start" size={13}>{note}</Label>
    </g>)}
  </>;
}

function TwoClocks() {
  const row = (y, name, period, color, marks) => <g>
    <Label x={14} y={y - 14} anchor="start" size={13} tone={color}>{name}</Label>
    <line x1="14" x2="386" y1={y + 8} y2={y + 8} stroke={tone.world} strokeWidth="1.8" />
    {Array.from({ length: Math.round(372 / period) + 1 }, (_, i) => <line key={i} x1={14 + i * period} x2={14 + i * period} y1={y + 8 - marks} y2={y + 8 + marks} stroke={color} strokeWidth={marks > 7 ? 3 : 1.8} />)}
  </g>;
  return <>
    {row(36, 'controller: a new command every 0.05 s', 93, tone.wanted, 10)}
    {row(100, 'simulator: 4 solver steps in between', 23.25, tone.body, 6)}
    {row(164, 'finer check: 8 solver steps in between', 11.625, tone.sensed, 6)}
    <path d="M14 48V72M107 48V72M14 92V134M107 92V134M14 156V166M107 156V166" stroke={tone.wanted} strokeWidth="1.2" strokeDasharray="3 4" />
    <Label x={200} y={204} size={13} tone={c.muted}>change the lower clock only, and compare the results</Label>
  </>;
}

export default {
  'same-error': [240, SameError], 'area-and-slope': [240, AreaAndSlope], 'hold-and-clip': [240, HoldAndClip],
  'three-terms': [208, ThreeTerms], 'integral-holds': [240, IntegralHolds], 'derivative-kick': [226, DerivativeKick],
  'derivative-noise': [296, DerivativeNoise],
  'pole-target': [254, PoleTarget], windup: [250, Windup], 'load-cases': [240, LoadCases],
  'staircase-hold': [240, StaircaseHold], 'unit-circle': [250, UnitCircle], 'two-clocks': [214, TwoClocks],
};
