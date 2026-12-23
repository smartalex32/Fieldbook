import React from 'react';
import { c, Label } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../tones.js';

const { log2 } = Math;

/** Log-log axes for a roofline. Domains are powers of two, and `children(x, y)` receives scales that take real values. */
export function RoofAxes({ box: { left, right, top, bottom }, xDomain, yDomain, xTicks, yTicks, children }) {
  const x = value => left + (log2(value) - xDomain[0]) * (right - left) / (xDomain[1] - xDomain[0]);
  const y = value => bottom - (log2(value) - yDomain[0]) * (bottom - top) / (yDomain[1] - yDomain[0]);
  return <g>
    {xTicks.map(tick => <g key={tick}>
      <line x1={x(tick)} x2={x(tick)} y1={top} y2={bottom} stroke={c.grid} />
      <Label x={x(tick)} y={bottom + 17} size={13} mono weight={500} tone={c.muted}>{tick < 1 ? `1/${1 / tick}` : tick}</Label>
    </g>)}
    {yTicks.map(tick => <g key={tick}>
      <line x1={left} x2={right} y1={y(tick)} y2={y(tick)} stroke={c.grid} />
      <Label x={left - 6} y={y(tick) + 4} anchor="end" size={13} mono weight={500} tone={c.muted}>{tick}</Label>
    </g>)}
    <path d={`M${left} ${top}V${bottom}H${right}`} fill="none" stroke={c.axis} strokeWidth="1.5" />
    <Label x={left - 34} y={top - 10} anchor="start" size={13}>GFLOP/s</Label>
    <Label x={(left + right) / 2} y={bottom + 36} size={13}>FLOP per byte</Label>
    {children(x, y)}
  </g>;
}

/** The lower of the memory limit and the compute limit, from one end of the axis to the other. */
export function Roof({ x, y, xDomain, floor, peak, bandwidth, stroke = c.ink, width = 2.8, dash }) {
  const first = 2 ** xDomain[0];
  const last = 2 ** xDomain[1];
  const knee = peak / bandwidth;
  const start = Math.max(first, floor / bandwidth);
  const points = [[start, Math.min(peak, start * bandwidth)], ...(knee > start && knee < last ? [[knee, peak]] : []), [last, Math.min(peak, last * bandwidth)]];
  return <polyline points={points.map(([i, p]) => `${x(i)},${y(p)}`).join(' ')} fill="none" stroke={stroke} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" />;
}

export function Kernel({ x, y, fill = tone.value, size = 7 }) {
  return <path d={`M${x} ${y - size}l${size} ${size}l${-size} ${size}l${-size} ${-size}Z`} fill={fill} stroke={c.plot} strokeWidth="1.5" />;
}
