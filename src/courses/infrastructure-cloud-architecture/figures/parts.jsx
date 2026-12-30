import React from 'react';
import { Arrow, Device, Wire, Label, Cross, Tick, c } from '../../../components/lab/SystemFigure.jsx';

export { c };
export const text = (x, y, value, tone = c.ink, anchor = 'middle', size = 15) => (
  <Label {...{ x, y, tone, anchor, size }}>{value}</Label>
);
export const path = (d, tone = c.axis, dash, width = 2) => <Wire {...{ d, tone, dash, width }} />;
export const arrow = (x1, y1, x2, y2, color = c.accent, dashed) => (
  <Arrow {...{ x1, y1, x2, y2, color, dashed }} head={10} />
);
export const device = (x, y, kind = 'server', tone = c.primary) => <Device {...{ x, y, kind, tone }} />;
export const disc = (x, y, tone = c.violet) => device(x, y, 'database', tone);
export const dot = (x, y, tone = c.primary, r = 6) => (
  <circle cx={x} cy={y} r={r} fill={tone} stroke={c.plot} strokeWidth={1.5} />
);
export const mark = (x, y, pass) => (pass ? <Tick x={x} y={y} size={8} /> : <Cross x={x} y={y} size={9} />);
export const bar = (x, y, width, height, tone = c.primary, opacity = 0.25, dash) => (
  <rect
    {...{ x, y, width, height }}
    fill={tone}
    fillOpacity={opacity}
    stroke={tone}
    strokeWidth="1.6"
    strokeDasharray={dash}
  />
);
export const frame = (x, y, w, h, tone = c.axis, dash) => (
  <rect
    x={x}
    y={y}
    width={w}
    height={h}
    rx={8}
    stroke={tone}
    strokeWidth="1.6"
    fill={tone}
    fillOpacity=".055"
    strokeDasharray={dash}
  />
);
export function tile(x, y, color = c.secondary) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      {bar(-18, -18, 36, 36, color, 0.12)}
      {path('M-18 10Q-8 -8 4 0T18 -12M-18 3Q-13 -13 0 -9T11 -18M-5 18Q-1 8 7 8T18 2', color, undefined, 1.7)}
    </g>
  );
}
export function phone(x, y) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      {frame(-15, -25, 30, 50, c.ink)}
      {bar(-10, -18, 20, 29, c.primary)}
      {dot(0, 18, c.ink, 3)}
    </g>
  );
}
export function axes(xTicks, yTicks, xName, yName, xMax, yMax) {
  const x = (v) => 66 + (v * 299) / xMax,
    y = (v) => 197 - (v * 153) / yMax;
  const grid = (
    <>
      {text(13, 22, yName, c.ink, 'start')}
      {text(217, 248, xName)}
      {path('M66 40V197H368')}
      {xTicks.map((t) => (
        <g key={t}>
          {path('M' + x(t) + ' 197v6')}
          {text(x(t), 222, t)}
        </g>
      ))}
      {yTicks.map((t) => (
        <g key={t}>
          {path('M66 ' + y(t) + 'H365', c.grid)}
          {text(55, y(t) + 5, t, c.ink, 'end', 14)}
        </g>
      ))}
    </>
  );
  return { x, y, grid };
}
export const trace = (points, x, y, tone = c.primary, dash) =>
  path(points.map(([a, b], i) => (i ? 'L' : 'M') + x(a) + ' ' + y(b)).join(''), tone, dash, 2.8);
