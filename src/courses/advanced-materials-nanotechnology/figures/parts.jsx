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

// Each cell represents an equal area in a section through the specimen.
export function Grid({ x, y, size, colour }) {
  return repeat(100, (i) =>
    bar(x + (i % 10) * size, y + Math.floor(i / 10) * size, size - 1.5, size - 1.5, colour(i), 0.87),
  );
}

// All bars start at zero. The optional line is a requirement in the same units.
export function Compare({ rows, max, unit, limit, limitName = 'Limit' }) {
  const scale = (value) => 105 + (192 * value) / max;
  const bottom = rows.length * 44 + 39;
  return (
    <>
      {rows.map(([name, value, colour = blue, display = value], i) => {
        const y = 42 + i * 44;
        return (
          <g key={name}>
            {label(96, y + 6, name, ink, 'end')}
            {bar(105, y - 10, scale(value) - 105, 20, colour)}
            {label(311, y + 6, display, colour, 'start')}
          </g>
        );
      })}
      {limit !== undefined && (
        <>
          {path('M' + scale(limit) + ' 17V' + (bottom - 23), warm, 2, '5 4')}
          {label(200, bottom + 32, limitName + ' ' + limit + ' ' + unit, warm)}
        </>
      )}
      {path('M105 14V' + (bottom - 13) + 'H297', ink, 1.4)}
      {label(105, bottom + 7, 0)}
      {label(200, bottom + 7, unit)}
      {label(297, bottom + 7, max)}
    </>
  );
}
