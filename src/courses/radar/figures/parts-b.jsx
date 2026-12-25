import React from 'react';
import { Arrow, c, Label } from '../../../components/lab/SystemFigure.jsx';
import { Mark } from '../../../components/lab/SceneFigure.jsx';

export { Mark, Note, Water } from '../../../components/lab/SceneFigure.jsx';
export { Arrow, c, Cross, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
export { Curve, FigurePlot, linePath, samples } from '../../../components/lab/FigurePlot.jsx';
export { Area, Ground, Person } from '../../../components/lab/MotionFigure.jsx';
export { AngleArc } from '../../../components/lab/FigureKit.jsx';

/*
 * One meaning per colour in every figure and lab of units 9 to 16. A shape, dash or label repeats it.
 * sent: the transmitted wave and the settings of the instrument. echo: the received signal and every measured value.
 * truth: a prediction, a reference or a requirement. clutter: ground, noise and unwanted echoes. fault: errors, false alarms, ambiguity and missed limits.
 * frame: equipment, buildings and axes.
 */
export const tone = { sent: c.accent, echo: 'var(--green)', truth: c.primary, clutter: c.muted, fault: c.danger, frame: c.axis };

const solid = (color, opacity = 0.3) => ({ fill: color, fillOpacity: opacity, stroke: color, strokeWidth: 1.8, strokeLinejoin: 'round' });

/** Radar dish on a mast standing on y, looking right. `flip` turns it to the left. The beam leaves from (x + 9 s, y - 36 s). */
export function Dish({ x, y, s = 1, flip = false, tilt = 0, color = c.ink }) {
  return <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round">
    <path d="M0 0V-26M-10 0H10" /><g transform={`rotate(${-tilt} 0 -36)`}><path d="M2 -52Q-15 -36 2 -20Z" fill={c.plot} /><path d="M-6 -36H9" /><circle cx="9" cy="-36" r="2.4" fill={color} /></g></g>;
}

/** One antenna element pointing up from (x, y). */
export function Element({ x, y, color = c.ink, s = 1 }) {
  return <path d={`M${x} ${y}V${y - 12 * s}M${x - 7 * s} ${y - 21 * s}L${x} ${y - 11 * s}L${x + 7 * s} ${y - 21 * s}Z`} {...solid(color, 0.25)} strokeWidth="2" />;
}

/** Aircraft seen from the side, flying right. */
export function Plane({ x, y, s = 1, color = tone.frame }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`} {...solid(color)}><path d="M-26 0Q-24 -6 -14 -6H14Q24 -5 27 0Q24 5 14 5H-14Q-22 5 -26 0ZM-24 -3L-30 -15H-23L-15 -6" /><path d="M-4 1L-12 9H0L9 1" /></g>;
}

/** Aircraft seen from above. `heading` is in degrees clockwise from up. */
export function PlaneTop({ x, y, s = 1, heading = 0, color = tone.frame }) {
  return <path transform={`translate(${x} ${y}) rotate(${heading}) scale(${s})`} d="M0 -20Q3 -17 3 -9L20 3V8L3 3V13L9 18V21L0 18L-9 21V18L-3 13V3L-20 8V3L-3 -9Q-3 -17 0 -20Z" {...solid(color)} />;
}

export function Satellite({ x, y, s = 1, color = tone.frame }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`} {...solid(color)}><rect x="-8" y="-9" width="16" height="18" rx="2" /><path d="M-8 0H-13M8 0H13M-34 -7H-13V7H-34ZM13 -7H34V7H13ZM-23.500 -7V7M23.500 -7V7" /><path d="M-6 9H6L9 15H-9Z" /></g>;
}

/** Ship seen from the side, floating on y. */
export function Ship({ x, y, s = 1, color = tone.frame, flip = false }) {
  return <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} {...solid(color)}><path d="M-32 -9H34L24 5H-26Z" /><path d="M-22 -9V-22H-2V-9M-16 -22V-32M2 -9V-15H20V-9" /></g>;
}

/** Ship seen from above. `heading` is in degrees clockwise from up. */
export function ShipTop({ x, y, s = 1, heading = 0, color = tone.frame, dash }) {
  return <path transform={`translate(${x} ${y}) rotate(${heading}) scale(${s})`} d="M0 -18Q8 -8 7 14H-7Q-8 -8 0 -18Z" {...solid(color)} strokeDasharray={dash} />;
}

export function Buoy({ x, y, s = 1, color = tone.frame }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`} {...solid(color)}><path d="M-9 -2H9L6 6H-6ZM-6 -2L-2 -22H2L6 -2" /><circle cy="-25" r="3.500" /></g>;
}

/** Car seen from the side, standing on y and driving right. */
export function Car({ x, y, s = 1, color = tone.frame, flip = false }) {
  return <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} {...solid(color)}><path d="M-24 -5V-13L-14 -15L-8 -24H8L15 -15L24 -12V-5Z" /><circle cx="-13" cy="-4" r="4" fill={c.plot} /><circle cx="14" cy="-4" r="4" fill={c.plot} /></g>;
}

/** Car seen from above. `heading` is in degrees clockwise from up. */
export function CarTop({ x, y, s = 1, heading = 0, color = tone.frame }) {
  return <g transform={`translate(${x} ${y}) rotate(${heading}) scale(${s})`} {...solid(color)}><rect x="-8" y="-17" width="16" height="34" rx="5" /><path d="M-6 -8H6M-6 9H6" /></g>;
}

/** Rain cloud centred on (x, y), with `drops` rows of rain below it. */
export function Cloud({ x, y, s = 1, color = tone.frame, drops = 2 }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-22 10a10 10 0 0 1-2-19 14 14 0 0 1 26-5 12 12 0 0 1 20 12 8 8 0 0 1-4 12Z" {...solid(color, 0.22)} />
    {Array.from({ length: drops }, (_, row) => <path key={row} d={[-15, -3, 9].map(at => `M${at - row * 3} ${16 + row * 11}l-3 7`).join('')} stroke={tone.echo} strokeWidth="2.200" strokeLinecap="round" />)}</g>;
}

/** Curved wavefronts leaving (x, y) towards `deg`, in degrees clockwise from the right. */
export function Fronts({ x, y, from = 14, step = 9, count = 3, deg = 0, half = 26, color = tone.sent, width = 2.2, dash }) {
  const at = (r, a) => `${(x + r * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(y + r * Math.sin(a * Math.PI / 180)).toFixed(1)}`;
  return <path d={Array.from({ length: count }, (_, k) => from + k * step).map(r => `M${at(r, deg - half)}A${r} ${r} 0 0 1 ${at(r, deg + half)}`).join('')} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinecap="round" />;
}

/** Land or water seen in section: points joined and filled down to `base`. */
export function Land({ points, base, color = tone.frame, fill = 0.2, width = 2.2, dash }) {
  const line = 'M' + points.map(([x, y]) => `${x} ${y}`).join('L');
  return <g><path d={`${line}V${base}H${points[0][0]}Z`} fill={color} fillOpacity={fill} /><path d={line} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" /></g>;
}

export function Dots({ points, open = false, r = 4.2, color = tone.echo }) {
  return points.map(([x, y], k) => <circle key={k} cx={x} cy={y} r={r} fill={open ? c.plot : color} stroke={color} strokeWidth="2" />);
}

export function Guide({ d, color = c.muted, dash = '4 4', width = 1.6 }) {
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} />;
}

export function Line({ d, color = tone.frame, width = 2.2, dash }) {
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" strokeLinecap="round" />;
}

/** Two-way arrow. */
export function Span({ x1, y1, x2, y2, color = c.ink, width = 1.8 }) {
  const mx = (x1 + x2) / 2; const my = (y1 + y2) / 2;
  return <g><Arrow x1={mx} y1={my} x2={x2} y2={y2} color={color} width={width} /><Arrow x1={mx} y1={my} x2={x1} y2={y1} color={color} width={width} /></g>;
}

/** Bar with a value above it, standing on `base`. */
export function Bar({ x, base, w = 40, h, color, text, dash, opacity = 0.35 }) {
  return <g><rect x={x - w / 2} y={base - h} width={w} height={h} fill={color} fillOpacity={opacity} stroke={color} strokeWidth="1.8" strokeDasharray={dash} />{text && <Label x={x} y={base - h - 7} size={13} mono>{text}</Label>}</g>;
}

/** Horizontal block of a time strip, with its name inside or a note below. */
export function Block({ x, y, w, h = 26, color, text, dash, opacity = 0.28 }) {
  return <g><rect x={x} y={y} width={w} height={h} fill={color} fillOpacity={opacity} stroke={color} strokeWidth="1.8" strokeDasharray={dash} />{text && <Mark x={x + w / 2} y={y + h / 2 + 5}>{text}</Mark>}</g>;
}

/** Card with rows of name and value. A third entry colours the value. */
export function Card({ x, y, w, rows, title, color = tone.frame, row = 20 }) {
  const h = rows.length * row + 12;
  return <g><rect x={x} y={y} width={w} height={h} rx="5" fill={c.plot} stroke={color} strokeWidth="1.8" />{title && <Mark x={x + w / 2} y={y - 7}>{title}</Mark>}
    {rows.map(([name, value, valueTone], k) => <g key={k}><Label x={x + 9} y={y + 6 + row * (k + 0.68)} anchor="start" size={13} weight={550} tone={c.muted}>{name}</Label><Label x={x + w - 9} y={y + 6 + row * (k + 0.68)} anchor="end" size={13} tone={valueTone ?? c.ink}>{value}</Label></g>)}</g>;
}

/** Arrow on a dial: `deg` anticlockwise from the right. */
export function Dial({ x, y, r = 20, deg, color = tone.echo, length = 1 }) {
  const a = deg * Math.PI / 180;
  return <g><circle cx={x} cy={y} r={r} fill={c.plot} stroke={tone.frame} strokeWidth="1.4" /><path d={`M${x - r} ${y}H${x + r}`} stroke={c.grid} /><Arrow x1={x} y1={y} x2={x + r * length * Math.cos(a)} y2={y - r * length * Math.sin(a)} color={color} width={2.4} head={6.5} /></g>;
}

/** Cells of an image or a map. `shade` turns a value into an opacity from 0 to 1. */
export function Cells({ x, y, w, h = w, rows, color = tone.echo, shade = value => value }) {
  return <g>{rows.map((row, j) => row.map((value, i) => { const o = Math.max(0, Math.min(1, shade(value))); return o > 0.02 && <rect key={i + ',' + j} x={x + i * w} y={y + j * h} width={w} height={h} fill={color} fillOpacity={o.toFixed(2)} />; }))}</g>;
}

/**
 * Greys of a radar image, the same in both themes: near-black for no echo, near-white for a strong one.
 * Ground that the radar cannot see uses `noEcho`, with an outline in a theme colour so that it stays visible on a dark page.
 */
export const imageGrey = strength => { const v = Math.round(18 + 226 * Math.max(0, Math.min(1, strength))); return `rgb(${v} ${v} ${v})`; };
export const noEcho = imageGrey(0);

/** Radar image: one cell per value, from 0 for no echo to 1 for the strongest. */
export function ImageCells({ x, y, w, h = w, rows }) {
  return <g><rect x={x} y={y} width={w * rows[0].length} height={h * rows.length} fill={noEcho} />{rows.map((row, j) => row.map((value, i) => <rect key={i + ',' + j} x={x + i * w} y={y + j * h} width={w + 0.3} height={h + 0.3} fill={imageGrey(value)} />))}<rect x={x} y={y} width={w * rows[0].length} height={h * rows.length} fill="none" stroke={tone.frame} strokeWidth="1.6" /></g>;
}

/** Fixed list of pseudo-random numbers in [0, 1), so that drawings never change. */
export const spread = (n, seed = 1) => Array.from({ length: n }, (_, k) => { const v = Math.sin((k + 1) * 12.9898 + seed * 78.233) * 43758.5453; return v - Math.floor(v); });

export const radians = degrees => degrees * Math.PI / 180;
