import React from 'react';
import { Arrow, c, Label } from '../../../components/lab/SystemFigure.jsx';
import { Mark } from '../../../components/lab/SceneFigure.jsx';

export { Mark, Note } from '../../../components/lab/SceneFigure.jsx';
export { House, Sun } from '../../../components/lab/GridFigure.jsx';
export { Arrow, c, Cross, Label, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
export { Curve, FigurePlot, linePath, samples } from '../../../components/lab/FigurePlot.jsx';

/*
 * One meaning per colour in every figure and lab of this course. A shape, dash or label repeats it.
 * object: things drawn as shapes, such as gauges, streams, water and boundaries.
 * land: the ground and what grows on it, and grid values that describe it.
 * signal: light, sightlines, pulses and requests. derived: a value that was worked out, and its doubt.
 * fault: wrong, missing, hidden or burnt. limit: the Sun, a threshold or a rule. frame: grids, zeros and equipment.
 * Spectral bands keep their own set: blue is object, red is fault, near infrared is derived and shortwave infrared is signal.
 */
export const tone = {
  object: c.primary, land: c.secondary, signal: c.accent, derived: c.violet, fault: c.danger, limit: c.warning, frame: c.axis,
};

const outline = [[18, 62], [8, 40], [20, 14], [46, 6], [78, 12], [94, 34], [86, 58], [58, 74], [34, 74]];
const streams = 'M34 22Q44 34 52 40T58 74M74 26Q66 36 52 40';
export const basinGauges = [[44, 31], [66, 33], [55.5, 60]];

/** Cascade Basin seen from above, 100 by 80 units before scaling. Its streams leave at the lower edge. */
export function Basin({ x, y, s = 1, fill = 0.12, stream = true, gauges = false, color = tone.object, dash }) {
  return <g>
    <path d={'M' + outline.map(([a, b]) => `${x + a * s} ${y + b * s}`).join('L') + 'Z'} fill={color} fillOpacity={fill} stroke={color} strokeWidth="2" strokeDasharray={dash} strokeLinejoin="round" />
    {stream && <path d={streams} transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={tone.object} strokeWidth={1.8 / s} strokeOpacity=".8" />}
    {gauges && basinGauges.map(([a, b]) => <Gauge key={a} x={x + a * s} y={y + b * s} />)}
  </g>;
}

/** True where a basin point lies inside the outline, in the same 100 by 80 units. */
export function inBasin(a, b) {
  return outline.reduce((inside, [x1, y1], k) => {
    const [x2, y2] = outline[(k + 1) % outline.length];
    return (y1 > b) !== (y2 > b) && a < x1 + (b - y1) * (x2 - x1) / (y2 - y1) ? !inside : inside;
  }, false);
}

/** Water gauge on a map. */
export function Gauge({ x, y, r = 5, color = tone.object, open = false }) {
  return <circle cx={x} cy={y} r={r} fill={open ? c.plot : color} stroke={open ? color : c.plot} strokeWidth={open ? 2.2 : 1.4} />;
}

/** Grid of square cells. `fill(col, row)` returns [colour, opacity] or nothing, and `text(col, row)` a short value. */
export function Cells({ x, y, cols, rows, size, h = size, fill = () => null, text, line = tone.frame, mono = true, font = 13 }) {
  return <g>
    {Array.from({ length: cols * rows }, (_, k) => { const col = k % cols; const row = Math.floor(k / cols); const paint = fill(col, row); return paint && <rect key={k} x={x + col * size} y={y + row * h} width={size} height={h} fill={paint[0]} fillOpacity={paint[1]} />; })}
    <path d={Array.from({ length: cols + 1 }, (_, k) => `M${x + k * size} ${y}v${rows * h}`).join('') + Array.from({ length: rows + 1 }, (_, k) => `M${x} ${y + k * h}h${cols * size}`).join('')} fill="none" stroke={line} strokeWidth="1.2" />
    {text && Array.from({ length: cols * rows }, (_, k) => { const value = text(k % cols, Math.floor(k / cols)); return value !== undefined && <Label key={k} x={x + (k % cols + 0.5) * size} y={y + (Math.floor(k / cols) + 0.5) * h + 4.5} size={font} mono={mono} strokeWidth={0}>{value}</Label>; })}
  </g>;
}

/** Short record: a card with rows of name and value. */
export function Card({ x, y, w, rows, title, color = tone.frame, row = 20 }) {
  const h = rows.length * row + 12;
  return <g><rect x={x} y={y} width={w} height={h} rx="5" fill={c.plot} stroke={color} strokeWidth="1.8" />
    {title && <Mark x={x + w / 2} y={y - 7}>{title}</Mark>}
    {rows.map(([name, value], k) => <g key={k}><Label x={x + 9} y={y + 6 + row * (k + 0.68)} anchor="start" size={13} weight={550} tone={c.muted}>{name}</Label><Label x={x + w - 9} y={y + 6 + row * (k + 0.68)} anchor="end" size={13} mono>{value}</Label></g>)}
  </g>;
}

/** Satellite with two panels, looking down. */
export function Satellite({ x, y, s = 1, color = tone.frame }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`} stroke={color} strokeWidth="1.8" fill={color} fillOpacity=".2">
    <rect x="-8" y="-8" width="16" height="15" rx="2" /><rect x="-31" y="-6" width="17" height="11" /><rect x="14" y="-6" width="17" height="11" /><path d="M-14 0H-8M8 0H14M-5 7L-8 14H8L5 7" fill="none" />
  </g>;
}

/** Aircraft seen from the side. */
export function Plane({ x, y, s = 1, color = tone.frame }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-26 0Q-24 -6 -14 -6H14Q24 -5 27 0Q24 5 14 5H-14Q-22 5 -26 0ZM-24 -3L-30 -15H-23L-15 -6" fill={color} fillOpacity=".3" stroke={color} strokeWidth="1.8" strokeLinejoin="round" /><path d="M-4 1L-12 9H0L9 1" fill={color} fillOpacity=".5" stroke={color} strokeWidth="1.6" /></g>;
}

/** Tree seen from the side, standing on y. */
export function Tree({ x, y, h = 40, color = tone.land }) {
  return <g><path d={`M${x} ${y}V${y - h * 0.45}`} stroke={tone.frame} strokeWidth="3" /><ellipse cx={x} cy={y - h * 0.65} rx={h * 0.32} ry={h * 0.36} fill={color} fillOpacity=".35" stroke={color} strokeWidth="1.8" /></g>;
}

/** Land seen in section: height points joined and filled down to `base`. */
export function Land({ points, base, color = tone.land, dash, fill = 0.18 }) {
  const line = 'M' + points.map(([x, y]) => `${x} ${y}`).join('L');
  return <g>{fill > 0 && <path d={`${line}V${base}H${points[0][0]}Z`} fill={color} fillOpacity={fill} />}<path d={line} fill="none" stroke={color} strokeWidth="2.6" strokeDasharray={dash} strokeLinejoin="round" /></g>;
}

export function Dots({ points, open = false, r = 4.6, color = tone.object }) {
  return points.map(([x, y], k) => <circle key={k} cx={x} cy={y} r={r} fill={open ? c.plot : color} stroke={color} strokeWidth="2" />);
}

/** Two-way arrow. */
export function Span({ x1, y1, x2, y2, color = c.ink, width = 2 }) {
  return <g><Arrow x1={(x1 + x2) / 2} y1={(y1 + y2) / 2} x2={x2} y2={y2} color={color} width={width} /><Arrow x1={(x1 + x2) / 2} y1={(y1 + y2) / 2} x2={x1} y2={y1} color={color} width={width} /></g>;
}

/** Points of an orthographic globe. Hidden points come back as null. */
export function globe(cx, cy, r, lon0 = 0, lat0 = 0) {
  const rad = Math.PI / 180; const [s0, c0] = [Math.sin(lat0 * rad), Math.cos(lat0 * rad)];
  return (lon, lat) => {
    const l = (lon - lon0) * rad; const [sp, cp] = [Math.sin(lat * rad), Math.cos(lat * rad)];
    if (s0 * sp + c0 * cp * Math.cos(l) < 0) return null;
    return [cx + r * cp * Math.sin(l), cy - r * (c0 * sp - s0 * cp * Math.cos(l))];
  };
}
export const trace = points => { let pen = false; return points.map(p => { if (!p) { pen = false; return ''; } const d = `${pen ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`; pen = true; return d; }).join(''); };

/** Globe with lines of latitude and longitude. */
export function Globe({ cx, cy, r, lon0 = 0, lat0 = 20, step = 30 }) {
  const at = globe(cx, cy, r, lon0, lat0); const run = (n, f) => Array.from({ length: n }, (_, k) => f(k));
  const lines = [...run(Math.round(180 / step) - 1, k => run(73, j => at(-180 + j * 5, -90 + step * (k + 1)))), ...run(Math.round(360 / step), k => run(37, j => at(-180 + step * k, -90 + j * 5)))];
  return <g><circle cx={cx} cy={cy} r={r} fill={tone.object} fillOpacity=".1" stroke={tone.frame} strokeWidth="1.8" /><path d={lines.map(trace).join('')} fill="none" stroke={tone.frame} strokeWidth="1" strokeOpacity=".7" /></g>;
}
