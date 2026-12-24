import React from 'react';
import { c, Label } from '../../../components/lab/SystemFigure.jsx';
import { covarianceEllipse } from '../labs/covariance.js';

export { Area, Axes2, Ground, RoverSide, RoverTop, Route, Target, Turn } from '../../../components/lab/MotionFigure.jsx';
export { Arrow, Box, c, Cross, Label, Tag, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
export { Curve, FigurePlot, linePath, samples } from '../../../components/lab/FigurePlot.jsx';

/*
 * One meaning per colour in every figure and lab of this course. Shape, dash or a label repeats it.
 * truth: the cart and its real motion. reading: what a sensor reports. before: a prediction or prior.
 * after: the estimate once the reading is used. fault: errors and wrong answers. limit: gates and tolerances.
 */
export const tone = {
  truth: c.primary, reading: c.secondary, before: c.violet, after: c.accent,
  fault: c.danger, limit: c.warning, world: c.axis,
};

/** Bell-shaped density with area 1, for a mean and a variance. */
export const bell = (mean, variance) => x => Math.exp(-((x - mean) ** 2) / (2 * variance)) / Math.sqrt(2 * Math.PI * variance);

/** Filled bell standing on `base`. `px` maps position and `scale` is the height in pixels of density 1. */
export function Bell({ mean, variance, px, base, scale, color, dash, width = 2.6, reach = 3.2 }) {
  const f = bell(mean, variance);
  const spread = Math.sqrt(variance);
  const points = Array.from({ length: 61 }, (_, index) => {
    const x = mean + (index / 30 - 1) * reach * spread;
    return `${px(x).toFixed(1)} ${(base - f(x) * scale).toFixed(1)}`;
  }).join('L');
  return <g>
    <path d={`M${points}Z`} fill={color} fillOpacity=".14" />
    <path d={`M${points}`} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" />
  </g>;
}

/** Contour of a position covariance [xx, xy, yy] around (cx, cy). `scale` is pixels per metre. */
export function Ellipse({ cx, cy, covariance, scale, level, color, dash, width = 2.6, fill = 0.14 }) {
  const { points } = covarianceEllipse([0, 0], covariance, level);
  return <path d={'M' + points.map(([x, y]) => `${(cx + x * scale).toFixed(1)} ${(cy - y * scale).toFixed(1)}`).join('L') + 'Z'}
    fill={color} fillOpacity={fill} stroke={color} strokeWidth={width} strokeDasharray={dash} />;
}

/** Marked rail. `at` maps metres to x, and each mark is a number of metres. */
export function Rail({ at, marks, y, unit = true }) {
  return <g>
    <line x1={at(marks[0]) - 14} x2={at(marks.at(-1)) + 14} y1={y} y2={y} stroke={tone.world} strokeWidth="3" />
    {marks.map((mark, index) => <g key={mark}>
      <line x1={at(mark)} x2={at(mark)} y1={y} y2={y + 7} stroke={tone.world} strokeWidth="2" />
      <Label x={at(mark)} y={y + 22} size={13} weight={500} tone={c.muted} mono>{String(mark).replace('-', '−') + (unit && index === marks.length - 1 ? ' m' : '')}</Label>
    </g>)}
  </g>;
}

/** Camera seen from the side. `turn` is in degrees, with 0 looking down. */
export function Camera({ x, y, turn = 0, color = tone.reading, view = 0 }) {
  return <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    {view > 0 && <path d={`M0 10L${-view * 0.32} ${view}H${view * 0.32}Z`} fill={color} fillOpacity=".12" />}
    <rect x="-13" y="-9" width="26" height="16" rx="3" fill={c.plot} />
    <rect x="-13" y="-9" width="26" height="16" rx="3" fill={color} fillOpacity=".25" stroke={color} strokeWidth="2" />
    <path d="M-6 7L-8 13H8L6 7Z" fill={color} />
  </g>;
}

/** Dots, one per [x, y] pair in pixels. */
export function Dots({ points, color, r = 3.4, hollow = false }) {
  return <g fill={hollow ? c.plot : color} stroke={color} strokeWidth={hollow ? 2 : 0}>
    {points.map(([x, y], index) => <circle key={index} cx={x} cy={y} r={r} />)}
  </g>;
}
