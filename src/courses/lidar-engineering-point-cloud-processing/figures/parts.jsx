import React from 'react';
import { Arrow, c, Label } from '../../../components/lab/SystemFigure.jsx';
import { Mark } from '../../../components/lab/SceneFigure.jsx';

export { Mark, Note, Water } from '../../../components/lab/SceneFigure.jsx';
export { Arrow, c, Cross, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
export { Curve, FigurePlot, linePath, samples } from '../../../components/lab/FigurePlot.jsx';
export { Area } from '../../../components/lab/MotionFigure.jsx';
export { AngleArc } from '../../../components/lab/FigureKit.jsx';

/*
 * One meaning per colour in every figure and lab of this course. A shape, dash or label repeats it.
 * sent: light on its way out, and the instrument's own settings. echo: light that comes back, and everything measured or worked out from it.
 * ground: the ground, and anything trusted as the reference. plants: leaves and branches.
 * fault: noise, errors, gaps and hidden parts. limit: a threshold or a rule. water: water. frame: equipment, walls, roofs and grids.
 */
export const tone = {
  sent: c.accent, echo: c.primary, ground: c.secondary, plants: c.violet, fault: c.danger, limit: c.warning, water: c.cyan, frame: c.axis,
};

/** Aircraft seen from the side, flying right. */
export function Plane({ x, y, s = 1, color = tone.frame }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-26 0Q-24 -6 -14 -6H14Q24 -5 27 0Q24 5 14 5H-14Q-22 5 -26 0ZM-24 -3L-30 -15H-23L-15 -6" fill={color} fillOpacity=".3" stroke={color} strokeWidth="1.8" strokeLinejoin="round" /><path d="M-4 1L-12 9H0L9 1" fill={color} fillOpacity=".5" stroke={color} strokeWidth="1.6" /></g>;
}

/** Aircraft seen from behind, so that its wings span the picture. `roll` is in degrees clockwise. */
export function PlaneBack({ x, y, s = 1, roll = 0, color = tone.frame }) {
  return <g transform={`translate(${x} ${y}) rotate(${roll}) scale(${s})`} stroke={color} strokeWidth="1.8" fill={color} fillOpacity=".3" strokeLinejoin="round">
    <path d="M-36 -3H36V1H-36ZM-13 -13H13V-10H-13ZM-1.500 -13V-7H1.500V-13Z" /><circle r="7" /><rect x="-4" y="6" width="8" height="5" fill={tone.sent} fillOpacity="1" stroke={tone.sent} />
  </g>;
}

/** Tree standing on y. */
export function Tree({ x, y, h = 40, w = 0.32, color = tone.plants }) {
  return <g><path d={`M${x} ${y}V${y - h * 0.45}`} stroke={tone.frame} strokeWidth="3" /><ellipse cx={x} cy={y - h * 0.65} rx={h * w} ry={h * 0.36} fill={color} fillOpacity=".28" stroke={color} strokeWidth="1.8" /></g>;
}

/** Scanner on a tripod standing on y. The beam leaves from (x, y - 34 s). */
export function Tripod({ x, y, s = 1 }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`} stroke={c.ink} strokeWidth="1.8" fill="none"><path d="M0 -26L-10 0M0 -26L10 0M0 -26V-3" /><rect x="-6" y="-41" width="12" height="15" rx="2" fill={c.plot} /><rect x="-6" y="-37" width="12" height="6" fill={tone.sent} stroke="none" /></g>;
}

/** Land seen in section: points joined and filled down to `base`. */
export function Land({ points, base, color = tone.ground, dash, fill = 0.18, width = 2.6 }) {
  const line = 'M' + points.map(([x, y]) => `${x} ${y}`).join('L');
  return <g>{fill > 0 && <path d={`${line}V${base}H${points[0][0]}Z`} fill={color} fillOpacity={fill} />}<path d={line} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" /></g>;
}

export function Dots({ points, open = false, r = 4.2, color = tone.echo }) {
  return points.map(([x, y], k) => <circle key={k} cx={x} cy={y} r={r} fill={open ? c.plot : color} stroke={color} strokeWidth="2" />);
}

/** Point symbol for a class: triangle for ground, circle for plants, square for buildings, diamond for water, cross for noise. */
export function Point({ x, y, kind = 'circle', r = 3.4, color = tone.echo, open = false }) {
  const paint = { fill: open ? c.plot : color, stroke: color, strokeWidth: 1.6 };
  if (kind === 'triangle') return <path d={`M${x} ${y - r * 1.15}l${r * 1.1} ${r * 2}h${-2.2 * r}Z`} {...paint} />;
  if (kind === 'square') return <rect x={x - r * 0.9} y={y - r * 0.9} width={1.8 * r} height={1.8 * r} {...paint} />;
  if (kind === 'diamond') return <path d={`M${x} ${y - r * 1.2}l${r * 1.2} ${r * 1.2}l${-r * 1.2} ${r * 1.2}l${-r * 1.2} ${-r * 1.2}Z`} {...paint} />;
  if (kind === 'cross') return <path d={`M${x - r} ${y - r}l${2 * r} ${2 * r}m0 ${-2 * r}l${-2 * r} ${2 * r}`} fill="none" stroke={color} strokeWidth="2" />;
  return <circle cx={x} cy={y} r={r} {...paint} />;
}

/** Two-way arrow. */
export function Span({ x1, y1, x2, y2, color = c.ink, width = 1.8 }) {
  return <g><Arrow x1={(x1 + x2) / 2} y1={(y1 + y2) / 2} x2={x2} y2={y2} color={color} width={width} /><Arrow x1={(x1 + x2) / 2} y1={(y1 + y2) / 2} x2={x1} y2={y1} color={color} width={width} /></g>;
}

export function Guide({ d, color = c.muted, dash = '4 4', width = 1.6 }) {
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} />;
}

/** Plain line. */
export function Line({ d, color = tone.frame, width = 2.2, dash }) {
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" strokeLinecap="round" />;
}

/** Bar with a value above it, standing on `base`. */
export function Bar({ x, base, w = 40, h, color, text, dash, opacity = 0.4 }) {
  return <g><rect x={x - w / 2} y={base - h} width={w} height={h} fill={color} fillOpacity={opacity} stroke={color} strokeWidth="1.8" strokeDasharray={dash} />{text && <Label x={x} y={base - h - 7} size={13} mono>{text}</Label>}</g>;
}

/** Card with rows of name and value. */
export function Card({ x, y, w, rows, title, color = tone.frame, row = 20 }) {
  const h = rows.length * row + 12;
  return <g><rect x={x} y={y} width={w} height={h} rx="5" fill={c.plot} stroke={color} strokeWidth="1.8" />{title && <Mark x={x + w / 2} y={y - 7}>{title}</Mark>}
    {rows.map(([name, value], k) => <g key={k}><Label x={x + 9} y={y + 6 + row * (k + 0.68)} anchor="start" size={13} weight={550} tone={c.muted}>{name}</Label><Label x={x + w - 9} y={y + 6 + row * (k + 0.68)} anchor="end" size={13} mono>{value}</Label></g>)}</g>;
}

/** Lines of a square grid. */
export function Grid({ x, y, cols, rows, size, h = size, color = tone.frame, width = 1.2 }) {
  return <path d={Array.from({ length: cols + 1 }, (_, k) => `M${x + k * size} ${y}v${rows * h}`).join('') + Array.from({ length: rows + 1 }, (_, k) => `M${x} ${y + k * h}h${cols * size}`).join('')} fill="none" stroke={color} strokeWidth={width} />;
}

/** Echo bump centred on `at`, with its full width at half height. */
export const bump = (x, at, width, height = 1) => height * Math.exp(-4 * Math.LN2 * ((x - at) / width) ** 2);

/** Fixed list of pseudo-random numbers in [0, 1), so that drawings never change. */
export const spread = (n, seed = 1) => Array.from({ length: n }, (_, k) => { const v = Math.sin((k + 1) * 12.9898 + seed * 78.233) * 43758.5453; return v - Math.floor(v); });
