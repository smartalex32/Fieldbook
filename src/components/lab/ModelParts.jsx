import React from 'react';
import { Arrow, c, Label } from './SystemFigure.jsx';

/*
 * Small marks and number formats shared by the simulation courses. Coordinates are SVG units, so the
 * parts work in a 400-unit StaticFigure and in a measured lab Drawing.
 */
export { Arrow, Box, c, Cross, Drawing, Label, Tick } from './SystemFigure.jsx';
export { Mark, Note } from './SceneFigure.jsx';
export { Curve, FigurePlot, linePath, samples } from './FigurePlot.jsx';
export { Area, Route } from './MotionFigure.jsx';

/** Number with fixed digits, a true minus sign and a unit. Percent and degree signs sit against the number. */
export const show = (value, digits = 1, unit = '') => ((Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value).toFixed(digits) + (unit && !/^[°%×]/.test(unit) ? ' ' : '') + unit).replace('-', '−');
/** The same with a plus sign above zero. */
export const signed = (value, digits = 1, unit = '') => (value >= 0.5 * 10 ** -digits ? '+' : '') + show(value, digits, unit);
export const inUnit = (unit, digits = 0) => value => show(value, digits, unit);

const superscript = value => String(value).replace(/./g, sign => ({ '-': '⁻' })[sign] ?? '⁰¹²³⁴⁵⁶⁷⁸⁹'[sign]);
/** Power of ten with a superscript exponent. */
export const power = exponent => '10' + superscript(exponent);
/** Two-figure scientific notation. */
export const scientific = value => {
  if (value === 0) return '0';
  let exponent = Math.floor(Math.log10(Math.abs(value)));
  let lead = value / 10 ** exponent;
  if (Math.abs(lead) >= 9.95) { lead /= 10; exponent += 1; }
  return (lead.toFixed(1) + '×' + power(exponent)).replace(/^-/, '−');
};

/** Plain line. */
export function Line({ d, color = c.axis, width = 2.2, dash }) {
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" strokeLinecap="round" />;
}

/** Thin dashed guide. */
export function Guide({ d, color = c.muted, dash = '4 4', width = 1.6 }) {
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} />;
}

/** Two-way arrow. */
export function Span({ x1, y1, x2, y2, color = c.ink, width = 1.8 }) {
  const [x, y] = [(x1 + x2) / 2, (y1 + y2) / 2];
  return <g><Arrow x1={x} y1={y} x2={x2} y2={y2} color={color} width={width} /><Arrow x1={x} y1={y} x2={x1} y2={y1} color={color} width={width} /></g>;
}

export function Dots({ points, open = false, r = 4, color = c.primary }) {
  return points.map(([x, y], index) => <circle key={index} cx={x} cy={y} r={r} fill={open ? c.plot : color} stroke={color} strokeWidth="2" />);
}

/** Filled bar with an outline. A dash or `open` repeats a difference in colour. */
export function Block({ x, y, w, h, color = c.primary, dash, open = false, rx = 2, opacity = 0.32, width = 1.7 }) {
  return <g><rect x={x} y={y} width={Math.max(0, w)} height={Math.max(0, h)} rx={rx} fill={c.plot} />
    <rect x={x} y={y} width={Math.max(0, w)} height={Math.max(0, h)} rx={rx} fill={color} fillOpacity={open ? 0.06 : opacity} stroke={color} strokeWidth={width} strokeDasharray={dash} /></g>;
}

/** Column with a value above it, standing on `base`. */
export function Column({ x, base, w = 40, h, color, text, dash, open, tone = c.ink }) {
  return <g><Block x={x - w / 2} y={base - h} w={w} h={h} color={color} dash={dash} open={open} />{text && <Label x={x} y={base - h - 7} size={13} tone={tone} mono>{text}</Label>}</g>;
}

/** Grid of cells. `paint(row, column)` returns a colour, or [colour, opacity], or nothing. */
export function Cells({ x, y, cols, rows, size, h = size, paint, line = c.axis, width = 1 }) {
  return <g>{Array.from({ length: rows * cols }, (_, index) => {
    const [row, col] = [Math.floor(index / cols), index % cols];
    const [color, opacity = 0.4] = [paint?.(row, col)].flat();
    return <rect key={index} x={x + col * size} y={y + row * h} width={size} height={h} fill={color ?? c.plot} fillOpacity={color ? opacity : 1} stroke={line} strokeWidth={width} />;
  })}</g>;
}

/** Points of a line up to where it first leaves [low, high], ending on the limit it crosses. */
export function upToLimit(points, [low, high]) {
  const at = points.findIndex(([, y]) => !(y >= low && y <= high));
  if (at < 0) return points;
  if (at === 0) return [];
  const [[x0, y0], [x1, y1]] = [points[at - 1], points[at]];
  const limit = y1 > high ? high : low;
  return [...points.slice(0, at), [Number.isFinite(y1) ? x0 + (x1 - x0) * (limit - y0) / (y1 - y0) : x1, limit]];
}

/** Inset for a key inside a drawing frame. */
export const Key = ({ children }) => <div style={{ padding: '0 10px 8px' }}>{children}</div>;
