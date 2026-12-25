import React from 'react';
import { Arrow, c, Label, Wire } from '../../../components/lab/SystemFigure.jsx';

export { Mark, Note, Water } from '../../../components/lab/SceneFigure.jsx';
export { Arrow, Box, c, Cross, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
export { Curve, FigurePlot, linePath, samples } from '../../../components/lab/FigurePlot.jsx';
export { Area, Person, Target, Turn } from '../../../components/lab/MotionFigure.jsx';
export { spread } from './spread.js';
export { AngleArc } from '../../../components/lab/FigureKit.jsx';

/*
 * One meaning per colour in every figure and lab of units 1 to 8. A shape, dash or label repeats it.
 * sent: the transmitted wave and the settings behind it. echo: what comes back and what is measured from it.
 * truth: a prediction, a known truth or a reference, drawn dashed or hollow. ground: noise, clutter, terrain.
 * fault: a false alarm, an ambiguity or a missed limit. frame: equipment and axes. limit: a threshold or a rule. i and q: the two readings of a receiver, or a first and a second source.
 */
export const tone = {
  sent: c.accent, echo: 'var(--green)', truth: c.primary, ground: c.muted, fault: c.danger, frame: c.axis, limit: c.warning, i: c.violet, q: c.cyan,
};

export function Line({ d, color = tone.frame, width = 2.2, dash }) {
  return <Wire d={d} tone={color} width={width} dash={dash} />;
}

export function Guide({ d, color = c.muted, dash = '4 4', width = 1.6 }) {
  return <Wire d={d} tone={color} width={width} dash={dash} />;
}

/** Arrowhead that never takes up more than its share of a short arrow, so the arrow keeps its direction. */
const headFor = ({ x1, y1, x2, y2 }, head, share) => Math.min(head, share * Math.hypot(x2 - x1, y2 - y1));

/** Two-way arrow for a length or a spacing. */
export function Span({ x1, y1, x2, y2, color = c.ink, width = 1.8, dashed }) {
  return <Arrow x1={x1} y1={y1} x2={x2} y2={y2} color={color} width={width} dashed={dashed} head={headFor({ x1, y1, x2, y2 }, 7, 0.45)} doubleEnded />;
}

/** Outgoing wave, always solid. */
export const Sent = props => <Arrow color={tone.sent} width={2.6} head={headFor(props, 7.5, 0.7)} {...props} />;
/** Returning echo, always dashed. */
export const Echo = props => <Arrow color={tone.echo} width={2.6} dashed="6 4" head={headFor(props, 7.5, 0.7)} {...props} />;

/** Sine wave drawn from x1 to x2 about the height y. */
export function wavePath(x1, x2, y, amplitude, wavelength, phase = 0, envelope = () => 1) {
  const count = Math.max(8, Math.ceil(Math.abs(x2 - x1) / 1.5));
  return 'M' + Array.from({ length: count + 1 }, (_, k) => {
    const x = x1 + (x2 - x1) * k / count;
    return `${x.toFixed(1)} ${(y - amplitude * envelope((x - x1) / (x2 - x1)) * Math.sin(2 * Math.PI * (x - x1) / wavelength + phase)).toFixed(1)}`;
  }).join('L');
}
/** Short packet of waves that swells and fades. */
export function Burst({ x, y, w = 40, a = 9, wavelength = 8, color = tone.sent, width = 2.2 }) {
  return <Line d={wavePath(x - w / 2, x + w / 2, y, a, wavelength, 0, u => Math.sin(Math.PI * u) ** 0.7)} color={color} width={width} />;
}

/** Dish antenna on a mast. (x, y) is the middle of the dish, which looks `tilt` degrees above the direction right. */
export function Dish({ x, y, s = 1, tilt = 0, base, flip = false }) {
  return <g>
    {base !== undefined && <path d={`M${x} ${y}V${base}M${x - 9 * s} ${base}H${x + 9 * s}`} stroke={tone.frame} strokeWidth={4 * s} strokeLinecap="round" fill="none" />}
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${-tilt})`}>
      <path d="M8 -18Q-12 0 8 18Z" fill={c.plot} stroke={c.ink} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M0 0H13" stroke={c.ink} strokeWidth="2" /><circle cx="14" r="2.6" fill={c.ink} />
    </g>
  </g>;
}

/** Circular wave crests spreading from (x, y) between two angles in degrees anticlockwise from right. */
export function Fronts({ x, y, radii, from = -25, to = 25, color = tone.sent, dash, width = 2, fade = 0.35 }) {
  return radii.map((r, k) => {
    const at = angle => `${(x + r * Math.cos(angle * Math.PI / 180)).toFixed(1)} ${(y - r * Math.sin(angle * Math.PI / 180)).toFixed(1)}`;
    return <path key={r} d={`M${at(to)}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${at(from)}`} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} opacity={1 - fade * k / Math.max(1, radii.length - 1)} />;
  });
}

export function RainCloud({ x, y, s = 1, drops = true, color = tone.frame }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-30 12a15 15 0 0 1-2-29 20 20 0 0 1 37-7 16 16 0 0 1 25 36Z" fill={c.plot} />
    <path d="M-30 12a15 15 0 0 1-2-29 20 20 0 0 1 37-7 16 16 0 0 1 25 36Z" fill={color} fillOpacity=".25" stroke={color} strokeWidth="2" />
    {drops && <path d="M-24 20l-4 11M-10 20l-4 11M4 20l-4 11M18 20l-4 11M-17 36l-4 11M-3 36l-4 11M11 36l-4 11" stroke={color} strokeWidth="2.4" strokeLinecap="round" />}
  </g>;
}

export function Building({ x, base, w = 34, h = 60, color = tone.frame }) {
  const rows = Math.max(1, Math.floor((h - 10) / 15));
  return <g><rect x={x - w / 2} y={base - h} width={w} height={h} fill={c.plot} /><rect x={x - w / 2} y={base - h} width={w} height={h} fill={color} fillOpacity=".22" stroke={color} strokeWidth="1.8" />
    {Array.from({ length: rows }, (_, k) => <path key={k} d={`M${x - w * 0.28} ${base - h + 11 + 15 * k}h${w * 0.18}m${w * 0.2} 0h${w * 0.18}`} stroke={color} strokeWidth="4" />)}</g>;
}

export function Buoy({ x, y, s = 1, color = tone.frame }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`} stroke={color} strokeWidth="2" strokeLinejoin="round"><path d="M-12 0H12L8 9H-8ZM-7 0L-2 -20H2L7 0" fill={color} fillOpacity=".28" /><path d="M0 -20V-26M-5 -31L5 -26M5 -31L-5 -26" fill="none" /></g>;
}

export function Boat({ x, y, s = 1, color = tone.frame, flip = false }) {
  return <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} stroke={color} strokeWidth="2" strokeLinejoin="round"><path d="M-26 -8H28L20 4H-20ZM-16 -8V-20H6V-8M-5 -20V-30" fill={color} fillOpacity=".25" /></g>;
}

/** Aircraft seen from the side, flying right. */
export function Plane({ x, y, s = 1, color = tone.frame, flip = false }) {
  return <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}><path d="M-26 0Q-24 -6 -14 -6H14Q24 -5 27 0Q24 5 14 5H-14Q-22 5 -26 0ZM-24 -3L-30 -15H-23L-15 -6" fill={color} fillOpacity=".3" stroke={color} strokeWidth="1.8" strokeLinejoin="round" /><path d="M-4 1L-12 9H0L9 1" fill={color} fillOpacity=".5" stroke={color} strokeWidth="1.6" /></g>;
}

/** Outline joined through points and filled down to `base`. */
export function Land({ points, base, color = tone.ground, fill = 0.2 }) {
  const line = 'M' + points.map(([x, y]) => `${x} ${y}`).join('L');
  return <g><path d={`${line}V${base}H${points[0][0]}Z`} fill={color} fillOpacity={fill} /><path d={line} fill="none" stroke={color} strokeWidth="2.2" strokeLinejoin="round" /></g>;
}

export function Dots({ points, open = false, r = 4.2, color = tone.echo }) {
  return points.map(([x, y], k) => <circle key={k} cx={x} cy={y} r={r} fill={open ? c.plot : color} stroke={color} strokeWidth="2" />);
}

/** Bar with a value above it, standing on `base`. */
export function Bar({ x, base, w = 40, h, color, text, dash, opacity = 0.35 }) {
  return <g><rect x={x - w / 2} y={base - h} width={w} height={Math.max(0, h)} fill={color} fillOpacity={opacity} stroke={color} strokeWidth="1.8" strokeDasharray={dash} />{text && <Label x={x} y={base - h - 7} size={13} mono>{text}</Label>}</g>;
}

/** Card with rows of name and value. */
export function Card({ x, y, w, rows, title, color = tone.frame, row = 21 }) {
  const h = rows.length * row + 12;
  return <g><rect x={x} y={y} width={w} height={h} rx="5" fill={c.plot} stroke={color} strokeWidth="1.8" />{title && <Label x={x + w / 2} y={y - 8} size={13}>{title}</Label>}
    {rows.map(([name, value], k) => <g key={k}><Label x={x + 9} y={y + 6 + row * (k + 0.7)} anchor="start" size={13} weight={550} tone={c.muted}>{name}</Label><Label x={x + w - 9} y={y + 6 + row * (k + 0.7)} anchor="end" size={13} mono>{value}</Label></g>)}</g>;
}

/** Named stages joined by arrows, left to right. An item is [label, colour, second line]. */
export function Chain({ y, items, x = 10, w = 380, h = 44, gap = 16, color = tone.frame }) {
  const width = (w - gap * (items.length - 1)) / items.length;
  return items.map(([label, shade = color, second], k) => <g key={k}>
    <rect x={x + k * (width + gap)} y={y} width={width} height={h} rx="5" fill={c.plot} /><rect x={x + k * (width + gap)} y={y} width={width} height={h} rx="5" fill={shade} fillOpacity=".12" stroke={shade} strokeWidth="1.8" />
    <Label x={x + k * (width + gap) + width / 2} y={y + h / 2 + (second ? -3 : 5)} size={13}>{label}</Label>{second && <Label x={x + k * (width + gap) + width / 2} y={y + h / 2 + 14} size={13} weight={500} tone={c.muted}>{second}</Label>}
    {k > 0 && <Arrow x1={x + k * (width + gap) - gap} y1={y + h / 2} x2={x + k * (width + gap) - 1} y2={y + h / 2} color={tone.frame} width={2} />}
  </g>);
}

/** Lines of a grid. */
export function Grid({ x, y, cols, rows, size, h = size, color = c.grid, width = 1.2 }) {
  return <path d={Array.from({ length: cols + 1 }, (_, k) => `M${x + k * size} ${y}v${rows * h}`).join('') + Array.from({ length: rows + 1 }, (_, k) => `M${x} ${y + k * h}h${cols * size}`).join('')} fill="none" stroke={color} strokeWidth={width} />;
}

/** Bump centred on `at`, with its full width at half height. */
export const bump = (x, at, width, height = 1) => height * Math.exp(-4 * Math.LN2 * ((x - at) / width) ** 2);

/** Point at `angle` degrees clockwise from north, for maps and scopes. */
export const bearing = (x, y, r, angle) => [x + r * Math.sin(angle * Math.PI / 180), y - r * Math.cos(angle * Math.PI / 180)];
/** Wedge of a map between two bearings. */
export function Wedge({ x, y, r, from, to, inner = 0, color = tone.sent, opacity = 0.18, stroke = true }) {
  const p = (radius, angle) => bearing(x, y, radius, angle).map(v => v.toFixed(1)).join(' ');
  const large = Math.abs(to - from) > 180 ? 1 : 0;
  return <path d={`M${p(inner, from)}L${p(r, from)}A${r} ${r} 0 ${large} 1 ${p(r, to)}L${p(inner, to)}${inner ? `A${inner} ${inner} 0 ${large} 0 ${p(inner, from)}` : ''}Z`} fill={color} fillOpacity={opacity} stroke={stroke ? color : 'none'} strokeWidth="1.6" />;
}
