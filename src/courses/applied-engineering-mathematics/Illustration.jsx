import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { Arrow as Vector, Dimension, HaloLabel, LegendStrip, svgColors } from '../../components/lab/FigureKit.jsx';

const { muted: axis, axis: grid, primary, secondary, accent } = svgColors;

function Label({ x, y, children, tone = svgColors.ink, anchor = 'start' }) {
  return <HaloLabel x={x} y={y} fill={tone} size={16} anchor={anchor}>{children}</HaloLabel>;
}

function Arrow({ from, to, tone }) {
  return <Vector x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} color={tone} width={3} head={11} />;
}

function OutletFigure() {
  return <StaticFigure fitPhone viewBox="0 0 380 232" title="Flow rises with depth until the controller reaches its cap"
    caption="The linear model and capped model agree up to 0.80 m at an outlet coefficient of 0.50 m²/s. The controller then holds discharge at 0.40 m³/s.">
    <path d="M64 31 V174 H354" stroke={axis} fill="none" />
    <path d="M64 94 H209 V174" stroke={grid} fill="none" strokeDasharray="4 4" />
    <path d="M64 174 L344 19.52" stroke={axis} strokeDasharray="5 4" strokeWidth="2" fill="none" />
    <path d="M64 174 L209 94 H344" stroke={primary} strokeWidth="3" fill="none" />
    <path d="M209 94L344 19.52V94Z" fill={primary} fillOpacity=".12" />
    <circle cx="209" cy="94" r="4" fill={primary} />
    <Label x={53} y={99} anchor="end">0.40</Label>
    <Label x={209} y={194} anchor="middle">0.80</Label>
    <Label x={218} y={222} anchor="middle">Depth (m)</Label>
    <Label x={16} y={20}>Flow (m³/s)</Label>
    <Label x={245} y={41} tone={axis}>Linear</Label>
    <Label x={240} y={120} tone={primary}>Cap active</Label>
  </StaticFigure>;
}

function ComplexFigure() {
  return <StaticFigure fitPhone viewBox="0 0 380 210" title="Rectangular and polar coordinates for the same number"
    caption="The point has real part −3 and imaginary part 4. Its magnitude is 5. Measure its principal angle anticlockwise from the positive real axis.">
    <path d="M46 162 H337 M217 184 V22" stroke={axis} fill="none" />
    <path d="M139 58H217V162Z" fillOpacity=".11" stroke="none" fill={primary} />
    <path d="M139 58 V162 M139 58 H217 M207 58V68H217" stroke={grid} strokeDasharray="4 4" fill="none" />
    <Arrow from={[217, 162]} to={[139, 58]} tone={primary} />
    <path d="M251 162 A34 34 0 0 0 197 135" stroke={secondary} strokeWidth="2.5" fill="none" />
    <Label x={315} y={183}>Real</Label>
    <Label x={230} y={28}>Imaginary</Label>
    <Label x={101} y={49} tone={primary}>−3 + 4i</Label>
    <Label x={139} y={182} anchor="middle">−3</Label>
    <Label x={226} y={63}>4</Label>
    <Label x={159} y={120} tone={primary}>5</Label>
    <Label x={257} y={137} tone={secondary}>126.9°</Label>
  </StaticFigure>;
}

function tracePath(end, x, y, value) {
  return Array.from({ length: 81 }, (_, index) => {
    const time = end * index / 80;
    return (index === 0 ? 'M' : 'L') + x(time).toFixed(1) + ',' + y(value(time)).toFixed(1);
  }).join(' ');
}

function PhaseFigure() {
  const x = time => 42 + 77 * time;
  const y = displacement => 100 - 46 * displacement;
  const base = time => Math.cos(Math.PI * time / 2);
  const advanced = time => Math.cos(Math.PI * time / 2 + Math.PI / 2);

  return <StaticFigure fitPhone viewBox="0 0 380 210" title="A quarter-turn phase advance moves a peak earlier"
    caption="The solid trace is the original vibration and the dashed trace is 90° ahead. Read both at 0, 1, 2 and 3 seconds. The dashed trace peaks at 3 seconds, one second ahead of the next solid peak.">
    <path d="M42 39 V150 M42 100 H350" stroke={axis} fill="none" />
    <Label x={42} y={26}>Displacement (mm)</Label>
    <Label x={32} y={59} anchor="end">1</Label>
    <Label x={32} y={150} anchor="end">−1</Label>
    {[0, 1, 2, 3, 4].map(time => <g key={time}>
      <path d={`M${x(time)} 52 V154`} stroke={grid} strokeDasharray="2 5" fill="none" />
      <Label x={x(time)} y={171} anchor="middle">{time}</Label>
    </g>)}
    <Dimension x1={x(3)} y1={54} x2={x(4)} y2={54} offset={-22} label="1 s" size={15} color={secondary} />
    <path d={tracePath(4, x, y, base)} stroke={primary} strokeWidth="2.5" fill="none" />
    <path d={tracePath(4, x, y, advanced)} stroke={secondary} strokeWidth="2.5" strokeDasharray="7 4" fill="none" />
    {[0, 1, 2, 3].map(time => <g key={time}>
      <circle cx={x(time)} cy={y(base(time))} r="3" fill={primary} />
      <circle cx={x(time)} cy={y(advanced(time))} r="3" fill={secondary} />
    </g>)}
    <Label x={196} y={199} anchor="middle">Time (s)</Label>
  </StaticFigure>;
}

function FunctionsFigures() {
  return <><OutletFigure /><PhaseFigure /></>;
}

function FreeResponseFigure() {
  const naturalFrequency = Math.sqrt(40);
  const x = time => 42 + 154 * time;
  const y = displacement => 126 - 75 * displacement;
  const underdamped = time => Math.exp(-2 * time) * (Math.cos(6 * time) + Math.sin(6 * time) / 3);
  const critical = time => (1 + naturalFrequency * time) * Math.exp(-naturalFrequency * time);
  const overdamped = time => (10 * Math.exp(-4 * time) - 4 * Math.exp(-10 * time)) / 6;

  return <StaticFigure fitPhone viewBox="0 0 380 252" title="Free vibration after release with three damping choices"
    caption="All traces start at the same displacement and zero velocity. The solid underdamped trace crosses zero, the dashed critical trace returns without oscillating, and the dotted overdamped trace also returns without oscillating but decays more slowly.">
    <path d="M42 39 V159 M42 126 H350" stroke={axis} fill="none" />
    <Label x={42} y={26}>Fraction of starting displacement</Label>
    <Label x={32} y={55} anchor="end">1</Label>
    <Label x={32} y={131} anchor="end">0</Label>
    <path d={tracePath(2, x, y, underdamped)} stroke={primary} strokeWidth="2.5" fill="none" />
    <path d={tracePath(2, x, y, critical)} stroke={secondary} strokeWidth="2.5" strokeDasharray="7 4" fill="none" />
    <path d={tracePath(2, x, y, overdamped)} stroke={accent} strokeWidth="2.5" strokeDasharray="2 4" fill="none" />
    <LegendStrip x={9} y={238} gap={126} size={14.5} items={[
      { label: 'Underdamped', color: primary },
      { label: 'Critical', color: secondary, pattern: 'dashed' },
      { label: 'Overdamped', color: accent, pattern: 'dotted' },
    ]} />
    {[0, 1, 2].map(time => <Label key={time} x={x(time)} y={180} anchor="middle">{time}</Label>)}
    <Label x={196} y={204} anchor="middle">Time since release (s)</Label>
  </StaticFigure>;
}

function VectorFigure() {
  return <StaticFigure fitPhone viewBox="0 0 380 238" title="A force points partly against the brace direction"
    caption="Positive z is up. The force projects onto the extended brace line in the direction opposite the chosen brace direction. The dashed segment is perpendicular to the brace.">
    <path d="M64 150 H302 M115 226 V28" stroke={axis} strokeWidth="1" fill="none" />
    <path d="M72 207 L204 31" stroke={grid} strokeWidth="1.5" strokeDasharray="4 4" fill="none" />
    <Arrow from={[115, 150]} to={[178, 66]} tone={secondary} />
    <Arrow from={[115, 150]} to={[166, 218]} tone={primary} />
    <path d="M166 218 L100.72 169.04 M106.72 161.04l8 6-6 8" stroke={axis} strokeWidth="1.5" strokeDasharray="4 4" fill="none" />
    <Arrow from={[115, 150]} to={[100.72, 169.04]} tone={accent} />
    <Label x={308} y={155}>x</Label>
    <Label x={102} y={26}>z</Label>
    <Label x={187} y={66} tone={secondary}>Brace direction</Label>
    <Label x={177} y={220} tone={primary}>Force (6, −8) kN</Label>
    <Label x={18} y={196} tone={accent}>−2.8 kN</Label>
  </StaticFigure>;
}

function ModesFigure() {
  return <StaticFigure fitPhone viewBox="0 0 380 206" title="The connector stretches only in the opposing mode"
    caption="Dashed rectangles mark the undisplaced platforms. Arrows indicate the chosen sign of each proposed mode shape, with equal displacement magnitudes in both modes.">
    <Label x={22} y={26}>Together</Label>
    <Label x={22} y={122}>Opposing</Label>
    <Label x={280} y={26} tone={primary}>2 kN/mm</Label>
    <Label x={280} y={122} tone={secondary}>4 kN/mm</Label>
    {[51, 147].map(y => <g key={y} stroke={grid} fill="none" strokeDasharray="4 3">
      <rect x={92} y={y} width={36} height={28} />
      <rect x={230} y={y} width={36} height={28} />
    </g>)}
    <path d="M152 65h11l5-9 10 18 10-18 10 18 10-18 10 18 10-18 10 18 5-9h11
      M104 161h11l8-9 16 18 16-18 16 18 16-18 16 18 16-18 16 18 8-9h11"
      stroke={axis} strokeWidth="2" fill="none" />
    <g fill={primary} fillOpacity=".15" stroke={primary} strokeWidth="2">
      <rect x="116" y="51" width="36" height="28" />
      <rect x="254" y="51" width="36" height="28" />
    </g>
    <g fill={secondary} fillOpacity=".15" stroke={secondary} strokeWidth="2">
      <rect x="68" y="147" width="36" height="28" />
      <rect x="254" y="147" width="36" height="28" />
    </g>
    <Arrow from={[108, 91]} to={[134, 91]} tone={primary} />
    <Arrow from={[246, 91]} to={[272, 91]} tone={primary} />
    <Arrow from={[111, 187]} to={[85, 187]} tone={secondary} />
    <Arrow from={[246, 187]} to={[272, 187]} tone={secondary} />
  </StaticFigure>;
}

function RateFigure() {
  // Axes map 0–150 s and 0–0.70 m to the plot area.
  const x = time => 60 + time * 1.76;
  const y = level => 176 - level * 200;
  return <StaticFigure fitPhone viewBox="0 0 380 225" title="The local rise is steeper than the earlier average"
    caption="For this accelerating depth curve the chord from 0 to 100 s rises at 0.0020 m/s. The tangent at 100 s rises at 0.0040 m/s.">
    <path d="M60 30 V176 H336" stroke={axis} fill="none" />
    <path d={`M${x(0)} ${y(0.2)} Q${x(75)} ${y(0.2)} ${x(150)} ${y(0.65)}`}
      stroke={primary} strokeWidth="3" fill="none" />
    <line x1={x(0)} y1={y(0.2)} x2={x(100)} y2={y(0.4)} stroke={axis} strokeWidth="2" strokeDasharray="4 4" />
    <line x1={x(55)} y1={y(0.22)} x2={x(150)} y2={y(0.6)} stroke={secondary} strokeWidth="2.5" strokeDasharray="6 3" />
    <line x1={x(100)} y1={y(0.4)} x2={x(100)} y2={176} stroke={grid} strokeDasharray="4 4" />
    <circle cx={x(100)} cy={y(0.4)} r={4} fill={primary} />
    {[0.2, 0.4, 0.6].map(v => <Label key={v} x={49} y={y(v) + 5} anchor="end">{v}</Label>)}
    <Label x={14} y={23}>Depth (m)</Label>
    <Label x={x(100)} y={196} anchor="middle">100</Label>
    <Label x={x(0)} y={196} anchor="middle">0</Label>
    <Label x={210} y={217} anchor="middle">Time (s)</Label>
    <Label x={83} y={100} tone={axis}>Chord</Label>
    <Label x={274} y={113} tone={secondary}>Tangent</Label>
  </StaticFigure>;
}

function IntegralFigure() {
  return <StaticFigure fitPhone viewBox="0 0 380 222" title="The area of a hydrograph gives event volume"
    caption="The triangular inflow contributes 36 m³ before the peak and 54 m³ after it. Together the shaded areas give 90 m³ of inflow.">
    <path d="M61 168 L175 42 V168 Z" fill={primary} fillOpacity=".15" stroke={primary} strokeWidth="2.5" />
    <path d="M175 42L346 168H175Z" fill={secondary} fillOpacity=".16" stroke={secondary} strokeWidth="2.5" />
    <path d="M61 37 V168 H350" stroke={axis} fill="none" />
    <path d="M61 42 H175 V168" stroke={grid} fill="none" strokeDasharray="4 4" />
    <Label x={12} y={23}>Flow (m³/s)</Label>
    <Label x={51} y={47} anchor="end">0.60</Label>
    <Label x={124} y={148} tone={primary}>36 m³</Label>
    <Label x={210} y={148} tone={secondary}>54 m³</Label>
    <Label x={61} y={191} anchor="middle">0</Label>
    <Label x={175} y={191} anchor="middle">120</Label>
    <Label x={346} y={191} anchor="middle">300</Label>
    <Label x={200} y={214} anchor="middle">Time (s)</Label>
  </StaticFigure>;
}

const figures = {
  'engineering-functions': FunctionsFigures,
  'complex-numbers': ComplexFigure,
  'vectors-and-projections': VectorFigure,
  'eigenvectors-and-modes': ModesFigure,
  'rates-and-derivatives': RateFigure,
  'accumulation-and-balance': IntegralFigure,
  'second-order-response': FreeResponseFigure,
};

export default function Illustration({ lesson }) {
  const Figure = figures[lesson.id];
  return Figure ? <Figure /> : null;
}
