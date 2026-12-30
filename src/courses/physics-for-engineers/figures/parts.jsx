import React from 'react';
import { Arrow, HaloLabel, svgColors as c } from '../../../components/lab/FigureKit.jsx';
import { FigurePlot, Curve, samples, linePath } from '../../../components/lab/FigurePlot.jsx';

export { c, Curve, samples, linePath };
export const blue = c.primary,
  warm = c.accent,
  teal = c.secondary,
  ink = c.ink;
export const repeat = (n, draw) => Array.from({ length: n }, (_, i) => <g key={i}>{draw(i)}</g>);
export const label = (x, y, text, fill = ink, anchor = 'middle') => (
  <HaloLabel x={x} y={y} size={16} fill={fill} anchor={anchor}>
    {text}
  </HaloLabel>
);
export const path = (d, stroke = ink, width = 2, dash, fill = 'none', opacity = 0.16) => (
  <path
    d={d}
    stroke={stroke}
    strokeWidth={width}
    strokeDasharray={dash}
    fill={fill}
    fillOpacity={opacity}
    strokeLinejoin="round"
    strokeLinecap="round"
  />
);
export const dot = (cx, cy, stroke = blue, r = 5, fill = stroke) => (
  <circle cx={cx} cy={cy} r={r} stroke={stroke} strokeWidth={2} fill={fill} />
);
export const arrow = (x, y, u, v, color = blue, width = 3, doubleEnded = false) => (
  <Arrow
    x1={x}
    y1={y}
    x2={u}
    y2={v}
    color={color}
    width={width}
    head={Math.min(12, Math.hypot(u - x, v - y) * 0.6)}
    doubleEnded={doubleEnded}
  />
);
export const span = (x, y, u, v) => arrow(x, y, u, v, ink, 1.6, true);
export const guide = (d) => path(d, c.axis, 1.6, '5 5');
export const bar = (x, y, width, height, fill = blue, opacity = 0.75) => (
  <rect x={x} y={y} width={width} height={height} fill={fill} fillOpacity={opacity} />
);
export function Chart({
  xTicks,
  yTicks,
  xLabel,
  yLabel,
  children,
  xDomain = [0, xTicks.at(-1)],
  yDomain = [0, yTicks.at(-1)],
}) {
  return (
    <>
      {label(20, 20, yLabel, ink, 'start')}
      <FigurePlot x={54} y={40} w={316} h={148} {...{ xTicks, yTicks, xLabel, xDomain, yDomain }}>
        {children}
      </FigurePlot>
    </>
  );
}
export function cart(x, y, mass, color = blue) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {path('M-42 -54H42V-16H-42Z', color, 2, undefined, color)}
      {dot(-29, -8, ink, 8, c.plot)}
      {dot(29, -8, ink, 8, c.plot)}
      {mass && label(0, -29, mass + ' kg')}
    </g>
  );
}
