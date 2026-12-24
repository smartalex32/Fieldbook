import React from 'react';
import { c } from '../../../components/lab/SystemFigure.jsx';
import { capture, isVegetation, toCodes } from '../labs/scene-models.js';

export { Arrow, Box, c, Cross, Label, Tag, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
export { Curve, FigurePlot, linePath, samples } from '../../../components/lab/FigurePlot.jsx';
export { AngleArc, Dimension } from '../../../components/lab/FigureKit.jsx';
export { Mark, Note } from '../../../components/lab/SceneFigure.jsx';
export { CellMark, greyOf, Picture, Pixels, Stems } from '../../../components/lab/SignalFigure.jsx';

/*
 * One meaning per colour in every figure and lab of this course. A label, dash or marker repeats it.
 * Greys are always image data. signal: what the camera or a first image gives. result: what a rule or model makes of it.
 * weights: kernels, camera rays and model parameters. reference: known truth. unwanted: errors, false marks and lost data.
 * limit: cutoffs, tolerances and ceilings.
 */
export const tone = {
  signal: c.primary, result: c.accent, weights: c.violet, reference: c.secondary, unwanted: c.danger, limit: c.warning, world: c.axis,
};

/** Number with a true minus sign and at most `digits` decimals. */
export const num = (value, digits = 2) => String(Number(value.toFixed(digits))).replace('-', '−');

/** The invented drainage basin as the camera stores it, and the pixels that are mostly vegetation. */
export const basin = toCodes(capture(24, 16));
export const basinTruth = capture(24, 16, { light: (u, v) => Number(isVegetation(u, v)) }).map(row => row.map(value => Number(value > 0.5)));

/** Selected cells of a grid as one tinted shape. */
export function Cells({ x, y, cell, mask, color = tone.result, opacity = 0.55, outline = false }) {
  const d = mask.flatMap((row, r) => row.map((on, col) => on ? `M${x + col * cell} ${y + r * cell}h${cell}v${cell}h${-cell}z` : '')).join('');
  return d ? <path d={d} fill={outline ? 'none' : color} fillOpacity={opacity} stroke={color} strokeWidth={outline ? 1.8 : 0.6} strokeDasharray={outline ? '3 2' : undefined} /> : null;
}

/** Border and lines of an empty pixel grid. */
export function GridLines({ x, y, cell, cols, rows, color = c.grid }) {
  const d = Array.from({ length: cols + 1 }, (_, k) => `M${x + k * cell} ${y}v${rows * cell}`).join('') + Array.from({ length: rows + 1 }, (_, k) => `M${x} ${y + k * cell}h${cols * cell}`).join('');
  return <><rect x={x} y={y} width={cols * cell} height={rows * cell} fill={c.plot} /><path d={d} stroke={color} strokeWidth="1.2" /><rect x={x} y={y} width={cols * cell} height={rows * cell} fill="none" stroke={c.axis} strokeWidth="1.4" /></>;
}

/** Side view of a camera that looks along `turn` degrees, with its lens at (x, y). */
export function Camera({ x, y, turn = 0, color = c.ink, scale = 1 }) {
  return <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${scale})`}>
    <rect x="-34" y="-12" width="26" height="24" rx="3" fill={c.plot} stroke={color} strokeWidth="2.2" /><path d="M-8 -7L0 -11V11L-8 7Z" fill={c.plot} stroke={color} strokeWidth="2.2" strokeLinejoin="round" />
  </g>;
}

/** Camera seen from above as a triangle that opens towards the scene. */
export function CameraTop({ x, y, turn = 0, color = c.ink, size = 13 }) {
  return <g transform={`translate(${x} ${y}) rotate(${turn})`}><path d={`M0 0L${-size * 0.7} ${-size}H${size * 0.7}Z`} fill={color} fillOpacity=".18" stroke={color} strokeWidth="2" strokeLinejoin="round" /><circle r="3.4" fill={color} /></g>;
}
