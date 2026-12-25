import React from 'react';
import { Arrow, c } from '../../../components/lab/SystemFigure.jsx';
import { Line } from '../../../components/lab/OpticsFigure.jsx';
import { Mark } from '../../../components/lab/SceneFigure.jsx';
import { dbToPower, wrapPhase } from '../labs/models/common.js';

export { Arrow, c, Cross, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
export { AngleArc } from '../../../components/lab/FigureKit.jsx';
export { Curve, FigurePlot, linePath, samples } from '../../../components/lab/FigurePlot.jsx';
export { Sun } from '../../../components/lab/GridFigure.jsx';
export { Area } from '../../../components/lab/MotionFigure.jsx';
export { Mark, Note } from '../../../components/lab/SceneFigure.jsx';
export { CellMark, greyOf, Picture, Pixels, Plane } from '../../../components/lab/SignalFigure.jsx';
export { Bar, Dot, Guide, show, showIn, Span, Wave } from '../../../components/lab/RadioFigure.jsx';
export { bump, Dots, FieldArrow, Line, spread } from '../../../components/lab/OpticsFigure.jsx';

/*
 * One meaning per colour in this course. A label, dash or shape repeats it.
 * sent: the radar pulse, the beam and the direction of view. echo: a returning wave and anything measured from it.
 * second: the second pass, date, channel or sensor. total: a sum or a value that was worked out.
 * limit: a threshold, a reference and a true value to compare with. fault: errors, noise and ground that cannot be seen. frame: land, the platform and its path.
 * Radar images use fixed greys: dark is little echo and light is a strong echo in both themes.
 * Wrapped phase uses one fixed cycle of colours, and each picture of it has a graph, a contour or a number beside it.
 */
export const tone = {
  sent: c.accent, echo: c.secondary, second: c.primary, total: c.violet, limit: c.warning, fault: c.danger, frame: c.axis,
};

export const radians = degrees => degrees * Math.PI / 180;

/** Satellite with two panels, centred on (x, y). */
export function Satellite({ x, y, s = 1, color = tone.frame }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-8 -7H8V7H-8ZM-27 -5H-11V5H-27ZM11 -5H27V5H11ZM-19 -5V5M19 -5V5M-11 0H-8M8 0H11" fill={c.plot} stroke={color} strokeWidth="2" /><path d="M-5 7L0 12L5 7" fill={color} stroke={color} strokeWidth="1.4" /></g>;
}

/** Land with its surface through `points`, filled down to `base`. */
export function Land({ points, base, color = tone.frame, fill = 0.2, width = 2.4 }) {
  const top = points.map(p => p.join(' ')).join('L');
  return <g><path d={`M${top}L${points.at(-1)[0]} ${base}L${points[0][0]} ${base}Z`} fill={color} fillOpacity={fill} /><path d={`M${top}`} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" /></g>;
}

/** Tree standing on (x, y). */
export function Tree({ x, y, h = 46, color = tone.frame }) {
  return <g><path d={`M${x} ${y}V${y - h * 0.5}`} stroke={color} strokeWidth="3.4" /><ellipse cx={x} cy={y - h * 0.66} rx={h * 0.27} ry={h * 0.34} fill={color} fillOpacity=".28" stroke={color} strokeWidth="1.8" /></g>;
}

export function Cloud({ x, y, s = 1 }) {
  return <path transform={`translate(${x} ${y}) scale(${s})`} d="M-34 14C-50 14 -50 -6 -34 -7C-32 -24 -8 -26 -2 -14C8 -24 28 -18 28 -4C46 -4 46 14 32 14Z" fill={c.muted} fillOpacity=".3" stroke={c.muted} strokeWidth="1.8" />;
}

/** Grey for echo strength from 0 to 1. It is the same in both themes, because it is image data. */
export const imageGrey = strength => { const v = Math.round(18 + 226 * Math.max(0, Math.min(1, Number.isFinite(strength) ? strength : 0))); return `rgb(${v} ${v} ${v})`; };
export const noEcho = imageGrey(0);
/** Strength for a power in decibels, on a display that runs from `low` to `high`. */
export const inDisplay = (db, low = -26, high = 2) => (db - low) / (high - low);

const runs = (rows, x, y, cell, key) => {
  const shapes = new Map();
  rows.forEach((row, r) => { for (let from = 0; from < row.length;) { const name = key(row[from]); let to = from + 1; while (to < row.length && key(row[to]) === name) to++; shapes.set(name, (shapes.get(name) ?? '') + `M${+(x + from * cell).toFixed(2)} ${+(y + r * cell).toFixed(2)}h${+((to - from) * cell).toFixed(2)}v${+cell.toFixed(2)}h${-((to - from) * cell).toFixed(2)}z`); from = to; } });
  return [...shapes];
};
const frameOf = (rows, x, y, cell) => <rect x={x} y={y} width={rows[0].length * cell} height={rows.length * cell} fill="none" stroke={c.axis} strokeWidth="1.4" />;

/** Radar picture from rows of strengths from 0 to 1. */
export function EchoPicture({ x, y, cell, rows }) {
  return <g>{runs(rows, x, y, cell, v => Math.round(Math.max(0, Math.min(1, v)) * 40)).map(([level, d]) => <path key={level} d={d} fill={imageGrey(level / 40)} shapeRendering="crispEdges" />)}{frameOf(rows, x, y, cell)}</g>;
}

const cycle = [[26, 34, 68], [76, 118, 176], [228, 226, 216], [198, 118, 86], [108, 42, 74], [26, 34, 68]];
/** Fixed colour for a phase in radians. A whole turn comes back to the same colour. */
export function phaseColor(phase) {
  const at = (wrapPhase(phase) + Math.PI) / (2 * Math.PI) * (cycle.length - 1);
  const from = Math.min(cycle.length - 2, Math.floor(at));
  return `rgb(${cycle[from].map((v, k) => Math.round(v + (cycle[from + 1][k] - v) * (at - from))).join(' ')})`;
}
const steps = 32;
/** Picture of wrapped phase from rows of angles in radians. A cell that is not a number is left plain and crossed. */
export function PhasePicture({ x, y, cell, rows }) {
  return <g>{runs(rows, x, y, cell, v => Number.isFinite(v) ? Math.floor((wrapPhase(v) + Math.PI) / (2 * Math.PI) * steps * 0.99999) : -1).map(([level, d]) => <path key={level} d={d} fill={level < 0 ? c.plot : phaseColor(((level + 0.5) / steps) * 2 * Math.PI - Math.PI)} shapeRendering="crispEdges" />)}{frameOf(rows, x, y, cell)}</g>;
}

/** Scale for wrapped phase, from minus half a turn to plus half a turn. */
export function PhaseScale({ x, y, w, h = 12, labels = ['−π', '0', '+π'] }) {
  const n = 40;
  return <g>{Array.from({ length: n }, (_, k) => <rect key={k} x={(x + k * w / n).toFixed(2)} y={y} width={(w / n + 0.3).toFixed(2)} height={h} fill={phaseColor((k + 0.5) / n * 2 * Math.PI - Math.PI)} />)}<rect x={x} y={y} width={w + 0.3} height={h} fill="none" stroke={c.axis} strokeWidth="1.4" />
    {labels.map((text, k) => <Mark key={k} x={x + w * k / (labels.length - 1)} y={y + h + 17} anchor={['start', 'middle', 'end'][k]} mono>{text}</Mark>)}</g>;
}

/** Scale for a radar picture. */
export function EchoScale({ x, y, w, h = 12, low = 'little echo', high = 'strong echo' }) {
  const n = 40;
  return <g>{Array.from({ length: n }, (_, k) => <rect key={k} x={(x + k * w / n).toFixed(2)} y={y} width={(w / n + 0.3).toFixed(2)} height={h} fill={imageGrey((k + 0.5) / n)} />)}<rect x={x} y={y} width={w + 0.3} height={h} fill="none" stroke={c.axis} strokeWidth="1.4" /><Mark x={x} y={y + h + 17} anchor="start">{low}</Mark><Mark x={x + w} y={y + h + 17} anchor="end">{high}</Mark></g>;
}

/** Dial for the phase of one echo. The angle is in degrees anticlockwise from right. */
export function Dial({ x, y, r = 22, degrees, color = tone.echo, dash }) {
  return <g><circle cx={x} cy={y} r={r} fill={c.plot} stroke={c.axis} strokeWidth="1.6" /><path d={`M${x} ${y}h${r}`} stroke={c.grid} strokeWidth="1.4" /><Arrow x1={x} y1={y} x2={x + r * 0.94 * Math.cos(radians(degrees))} y2={y - r * 0.94 * Math.sin(radians(degrees))} color={color} width={2.6} head={8} dashed={dash} /></g>;
}

/** Arrows laid head to tail from (x, y). Each part is [length, degrees]. The last arrow is their sum. */
export function Chain({ x, y, parts, color = tone.echo, sum = tone.total, width = 2.2 }) {
  let at = [x, y];
  const legs = parts.map(([length, degrees], k) => { const to = [at[0] + length * Math.cos(radians(degrees)), at[1] - length * Math.sin(radians(degrees))]; const leg = <Arrow key={k} x1={at[0]} y1={at[1]} x2={to[0]} y2={to[1]} color={color} width={width} head={6.5} />; at = to; return leg; });
  return <g>{legs}{Math.hypot(at[0] - x, at[1] - y) > 3 && <Arrow x1={x} y1={y} x2={at[0]} y2={at[1]} color={sum} width={3.4} head={10} />}</g>;
}

/** Straight view line with an arrow head at its middle. */
export function View({ x1, y1, x2, y2, color = tone.sent, dash, at = 0.55, width = 2.4 }) {
  const [mx, my] = [x1 + (x2 - x1) * at, y1 + (y2 - y1) * at];
  return <g><Line d={`M${x1} ${y1}L${x2} ${y2}`} color={color} dash={dash} width={width} /><Arrow x1={x1 + (x2 - x1) * (at - 0.04)} y1={y1 + (y2 - y1) * (at - 0.04)} x2={mx} y2={my} color={color} width={0.1} head={10} /></g>;
}

export const fromDb = dbToPower;
