import React from 'react';
import { Arrow, c, Label } from '../../../components/lab/SystemFigure.jsx';
import { Water } from '../../../components/lab/SceneFigure.jsx';

export { Mark, Note } from '../../../components/lab/SceneFigure.jsx';
export { Arrow, c, Cross, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
export { Curve, FigurePlot, linePath, samples } from '../../../components/lab/FigurePlot.jsx';
export { Area, Route } from '../../../components/lab/MotionFigure.jsx';
export { AngleArc } from '../../../components/lab/FigureKit.jsx';

/*
 * One meaning per colour in every figure and lab of this course. A shape, dash or label repeats it.
 * water: the water itself, its layers, its speed and its currents. sent: sound on its way out from a source.
 * echo: sound on its way back, and what a receiver records. derived: a value that was worked out, and its doubt.
 * fault: noise, errors, hidden and missing parts. limit: a threshold, a margin or a rule. frame: seabed, hulls and equipment.
 */
export const tone = {
  water: c.primary, sent: c.accent, echo: c.secondary, derived: c.violet, fault: c.danger, limit: c.warning, frame: c.axis,
};

const radians = degrees => degrees * Math.PI / 180;

/** Seabed seen from the side. `points` run left to right and are filled down to `base`. */
export function Bed({ points, base, color = tone.frame, fill = 0.3, dash }) {
  const line = 'M' + points.map(([x, y]) => `${x} ${y}`).join('L');
  return <g>{fill > 0 && <path d={`${line}V${base}H${points[0][0]}Z`} fill={color} fillOpacity={fill} />}<path d={line} fill="none" stroke={color} strokeWidth="2.4" strokeDasharray={dash} strokeLinejoin="round" /></g>;
}

/** Water between a wavy surface and a flat bed. */
export function Sea({ x1 = 8, x2 = 392, y = 34, bed = 150, base = bed + 12 }) {
  return <g><Water x={x1} y={y} w={x2 - x1} h={bed - y} opacity={0.13} /><Bed points={[[x1, bed], [x2, bed]]} base={base} /></g>;
}

/** Workboat floating at height y. Its sounder head is 9 units below. */
export function Boat({ x, y, s = 1, color = c.ink }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`} stroke={color} strokeWidth="1.8" strokeLinejoin="round">
    <path d="M-27 -7H29L20 6H-21Z" fill={c.plot} /><path d="M-27 -7H29L20 6H-21Z" fill={tone.frame} fillOpacity=".4" />
    <path d="M-14 -7V-19H4V-7M-6 -19V-26" fill="none" /><rect x="-4" y="6" width="8" height="4" fill={color} />
  </g>;
}

/** Hydrophone at (x, y), held above the bed by a mooring line and a float. */
export function Hydrophone({ x, y, bed, color = tone.echo }) {
  return <g>{bed !== undefined && <><path d={`M${x} ${y - 20}V${bed}`} stroke={c.ink} strokeWidth="1.6" /><circle cx={x} cy={y - 22} r="6" fill={c.plot} stroke={c.ink} strokeWidth="1.8" /><rect x={x - 8} y={bed - 5} width="16" height="5" fill={c.ink} /></>}
    <rect x={x - 5} y={y - 10} width="10" height="20" rx="5" fill={c.plot} stroke={color} strokeWidth="2.4" /><circle cx={x} cy={y} r="2.2" fill={color} /></g>;
}

export function Fish({ x, y, s = 1, color = c.ink }) {
  return <path transform={`translate(${x} ${y}) scale(${s})`} d="M-9 0Q0 -7 8 0L14 -5V5L8 0Q0 7 -9 0Z" fill={color} fillOpacity=".25" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />;
}
export function School({ x, y, s = 0.8 }) {
  return [[0, 0], [24, -9], [22, 10], [48, 1], [-20, 11]].map(([dx, dy]) => <Fish key={dx} x={x + dx * s} y={y + dy * s} s={s} />);
}

/** Wavefronts about a point. Angles are in degrees clockwise from right, so 90 points down. */
export function Arcs({ x, y, radii, from = 40, to = 140, color = tone.sent, width = 2.2, dash }) {
  const at = (r, a) => `${(x + r * Math.cos(radians(a))).toFixed(1)} ${(y + r * Math.sin(radians(a))).toFixed(1)}`;
  return <path d={radii.map(r => `M${at(r, from)}A${r} ${r} 0 ${Math.abs(to - from) > 180 ? 1 : 0} ${to > from ? 1 : 0} ${at(r, to)}`).join('')} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} />;
}

/** Sine wave from x1 to x2 about the level y. `size(t)` shapes it from 0 at the start to 1 at the end. */
export function Wave({ x1, x2, y, a = 14, cycles = 3, phase = 0, size = () => 1, color = tone.sent, width = 2.2, dash, limit = Infinity }) {
  const n = Math.max(24, Math.round(cycles * 20));
  return <path d={'M' + Array.from({ length: n + 1 }, (_, k) => { const t = k / n; const v = a * size(t) * Math.sin(2 * Math.PI * (cycles * t) + phase); return `${(x1 + (x2 - x1) * t).toFixed(1)} ${(y - Math.max(-limit, Math.min(limit, v))).toFixed(1)}`; }).join('L')} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" />;
}

/** Short burst that fades in and out. */
export const burst = t => Math.sin(Math.PI * t) ** 2;

export function Dots({ points, open = false, r = 4.6, color = tone.echo }) {
  return points.map(([x, y], k) => <circle key={k} cx={x} cy={y} r={r} fill={open ? c.plot : color} stroke={color} strokeWidth="2" />);
}

/** Two-way arrow. */
export function Span({ x1, y1, x2, y2, color = c.ink, width = 2 }) {
  return <g><Arrow x1={(x1 + x2) / 2} y1={(y1 + y2) / 2} x2={x2} y2={y2} color={color} width={width} /><Arrow x1={(x1 + x2) / 2} y1={(y1 + y2) / 2} x2={x1} y2={y1} color={color} width={width} /></g>;
}

/** Thin guide line. */
export function Guide({ d, color = c.muted, dash = '4 4', width = 1.6 }) {
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} />;
}

/** Bar with a value above it, standing on `base`. */
export function Bar({ x, base, w = 40, h, color, text, dash, opacity = 0.4 }) {
  return <g><rect x={x - w / 2} y={base - h} width={w} height={h} fill={color} fillOpacity={opacity} stroke={color} strokeWidth="1.8" strokeDasharray={dash} />{text && <Label x={x} y={base - h - 7} size={13} mono>{text}</Label>}</g>;
}

/** Side-looking towed instrument. */
export function Towfish({ x, y, s = 1 }) {
  return <path transform={`translate(${x} ${y}) scale(${s})`} d="M-15 0Q-13 -6 -6 -6H9L16 -10V10L9 6H-6Q-13 6 -15 0Z" fill={c.plot} stroke={c.ink} strokeWidth="1.8" strokeLinejoin="round" />;
}

/** Survey robot seen from the side. */
export function Robot({ x, y, s = 1 }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`} stroke={c.ink} strokeWidth="1.8"><path d="M-22 0Q-22 -7 -14 -7H14Q22 -7 24 0Q22 7 14 7H-14Q-22 7 -22 0ZM-22 0H-28M-28 -7V7M-2 -7V-13H5V-7" fill={c.plot} strokeLinejoin="round" /></g>;
}
