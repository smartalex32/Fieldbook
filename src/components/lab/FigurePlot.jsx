import React from 'react';
import { Label, c } from './SystemFigure.jsx';

/** SVG path through [x, y] data points, using the scales a FigurePlot supplies. */
export const linePath = (points, px, py) => 'M' + points.map(([x, y]) => px(x).toFixed(1) + ' ' + py(y).toFixed(1)).join('L');

/** Evenly spaced samples of a function, ready for linePath. */
export const samples = (fn, from, to, count = 80) => Array.from({ length: count + 1 }, (_, index) => {
  const x = from + (to - from) * index / count;
  return [x, fn(x)];
});

/** Data line drawn with the scales of a FigurePlot. */
export function Curve({ points, px, py, tone = c.primary, width = 2.4, dash }) {
  return <path d={linePath(points, px, py)} fill="none" stroke={tone} strokeWidth={width} strokeDasharray={dash}
    strokeLinejoin="round" strokeLinecap="round" />;
}

/**
 * Small chart inside a 400-unit figure or a measured lab Drawing. `x`, `y`, `w` and `h` place the
 * plotting area. A tick is a number or a [value, label] pair. `children(px, py)` draws the data.
 */
export function FigurePlot({ x, y, w, h, xDomain, yDomain, xTicks = [], yTicks = [], xLabel, yLabel, children }) {
  const px = value => x + (value - xDomain[0]) * w / (xDomain[1] - xDomain[0]);
  const py = value => y + h - (value - yDomain[0]) * h / (yDomain[1] - yDomain[0]);
  const pair = tick => Array.isArray(tick) ? tick : [tick, String(tick).replace('-', '−')];
  return <g>
    {yTicks.map(pair).map(([value, text]) => <g key={'y' + value}>
      <line x1={x} x2={x + w} y1={py(value)} y2={py(value)} stroke={c.grid} strokeWidth="1.2" />
      <Label x={x - 6} y={py(value) + 4.5} anchor="end" size={13} weight={500} tone={c.muted} mono>{text}</Label>
    </g>)}
    {xTicks.map(pair).map(([value, text]) => <g key={'x' + value}>
      <line x1={px(value)} x2={px(value)} y1={y} y2={y + h} stroke={c.grid} strokeWidth="1.2" />
      <Label x={px(value)} y={y + h + 20} size={13} weight={500} tone={c.muted} mono>{text}</Label>
    </g>)}
    <path d={`M${x} ${y}V${y + h}H${x + w}`} fill="none" stroke={c.axis} strokeWidth="1.4" />
    {yLabel && <Label x={Math.max(6, x - 30)} y={y - 10} anchor="start" size={13} weight={600}>{yLabel}</Label>}
    {xLabel && <Label x={x + w / 2} y={y + h + 38} size={13} weight={600}>{xLabel}</Label>}
    {children(px, py)}
  </g>;
}
