import React from 'react';
import { Arrow, c } from '../../../components/lab/SystemFigure.jsx';
import { Line, tone } from '../../../components/lab/OpticsFigure.jsx';

export { Arrow, c, Cross, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
export { AngleArc } from '../../../components/lab/FigureKit.jsx';
export { Curve, FigurePlot, linePath, samples } from '../../../components/lab/FigurePlot.jsx';
export { Sun } from '../../../components/lab/GridFigure.jsx';
export { Area } from '../../../components/lab/MotionFigure.jsx';
export { Mark, Note } from '../../../components/lab/SceneFigure.jsx';
export { CellMark, greyOf, Picture, Pixels } from '../../../components/lab/SignalFigure.jsx';
export { Bar, Dot, Guide, show, showIn, Span, Trace, Wave } from '../../../components/lab/RadioFigure.jsx';
export { Beam, bump, Detector, Dots, Glass, Lens, Line, Photon, Ray, Screen, spread, Strip, tone, Unit } from '../../../components/lab/OpticsFigure.jsx';

/*
 * Colours follow the key in OpticsFigure.jsx. In this course `light` is light sent out by the thing being viewed,
 * and `second` is light that comes from somewhere else, such as the sun, the surroundings or a second wavelength.
 * `glass` also marks air on the path, because light passes through it and it adds light of its own.
 */

/** Leaf with its stalk at (x, y), pointing up. */
export function Leaf({ x, y, s = 1, fill = tone.reading, opacity = 0.35 }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 0C-26 -14 -24 -46 0 -62C24 -46 26 -14 0 0Z" fill={fill} fillOpacity={opacity} stroke={tone.reading} strokeWidth="2.2" /><path d="M0 12V-50M0 -14l-12 -9M0 -14l12 -9M0 -30l-10 -8M0 -30l10 -8" fill="none" stroke={tone.reading} strokeWidth="1.6" /></g>;
}

/** Length of pipe seen from the side, from x to x + w. */
export function Pipe({ x, y, w = 90, h = 24 }) {
  return <g><rect x={x} y={y - h / 2} width={w} height={h} fill={tone.light} fillOpacity=".25" stroke={tone.frame} strokeWidth="2" /><rect x={x - 5} y={y - h / 2 - 4} width="9" height={h + 8} rx="2" fill={c.plot} stroke={tone.frame} strokeWidth="2" /><rect x={x + w - 4} y={y - h / 2 - 4} width="9" height={h + 8} rx="2" fill={c.plot} stroke={tone.frame} strokeWidth="2" /></g>;
}

/** Camera with its lens front at (x, y). It looks left, or right when `flip` is set. */
export function Camera({ x, y, flip = false, s = 1 }) {
  return <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}><path d="M10 -9H0V9H10" fill={tone.glass} fillOpacity=".35" stroke={tone.glass} strokeWidth="2" /><rect x="10" y="-15" width="38" height="30" rx="4" fill={c.plot} stroke={tone.reading} strokeWidth="2.2" /><path d="M20 -15v-6h14v6" fill="none" stroke={tone.reading} strokeWidth="2" /></g>;
}

/** Upright slab standing for a wall or plate, with its front face at x on the right. */
export function Slab({ x, y, w = 16, h = 90, color = tone.frame, opacity = 0.3 }) {
  return <g><rect x={x - w} y={y - h / 2} width={w} height={h} fill={color} fillOpacity={opacity} stroke={tone.frame} strokeWidth="1.8" /><path d={`M${x} ${y - h / 2}v${h}`} stroke={color} strokeWidth="3.4" /></g>;
}

/** Arrow whose thickness shows how much light it stands for. */
export function Flow({ x1, y1, x2, y2, size, color = tone.light }) {
  if (size < 0.4) return null;
  const length = Math.hypot(x2 - x1, y2 - y1);
  const head = Math.min(length * 0.6, size * 0.7 + 7);
  const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length];
  const [bx, by] = [x2 - ux * head, y2 - uy * head];
  const wide = size / 2 + 5;
  return <g><path d={`M${x1} ${y1}L${bx + ux} ${by + uy}`} stroke={color} strokeWidth={size} strokeOpacity=".75" /><path d={`M${x2} ${y2}L${bx - uy * wide} ${by + ux * wide}L${bx + uy * wide} ${by - ux * wide}Z`} fill={color} /></g>;
}

/** Fan of short arrows leaving a face at (x, y). Angles are in degrees anticlockwise from right. */
export function Fan({ x, y, from = 12, to = 40, angles = [-50, -25, 0, 25, 50], color = tone.light, width = 2.2, dash }) {
  return <g>{angles.map(angle => { const [dx, dy] = [Math.cos(angle * Math.PI / 180), -Math.sin(angle * Math.PI / 180)]; return <Arrow key={angle} x1={x + from * dx} y1={y + from * dy} x2={x + to * dx} y2={y + to * dy} color={color} width={width} head={8} dashed={dash} />; })}</g>;
}

/** Cross-section of a pixel: a charge well `h` deep filled to `level`, with its rim at y. */
export function Well({ x, y, w = 60, h = 70, parts = [] }) {
  let base = y + h;
  return <g>{parts.map(([size, color, dash], k) => { const height = h * size; base -= height; return <rect key={k} x={x - w / 2} y={base} width={w} height={height} fill={color} fillOpacity=".4" stroke={color} strokeWidth="1.4" strokeDasharray={dash} />; })}<Line d={`M${x - w / 2 - 8} ${y}H${x - w / 2}V${y + h}H${x + w / 2}V${y}H${x + w / 2 + 8}`} width={2.6} /></g>;
}

/** Stripes of light, as brightness from 0 to 1 at a position in cycles. */
export const stripe = (cycles, modulation = 1) => 0.5 + 0.5 * modulation * Math.cos(2 * Math.PI * cycles);
