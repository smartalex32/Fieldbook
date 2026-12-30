import React from 'react';
import { Arrow, HaloLabel, svgColors as c } from '../../../components/lab/FigureKit.jsx';
import { rectangle } from '../labs/constructions.js';

export const blue = c.primary,
  teal = c.secondary,
  orange = c.accent,
  grey = c.muted;
export const minus = (value) => String(value).replace(/^-/, '−');
export const label = (x, y, text, fill = c.ink, anchor = 'middle') => (
  <HaloLabel x={x} y={y} size={15} baseline="middle" anchor={anchor} fill={fill}>
    {text}
  </HaloLabel>
);

// Use a single scale on both axes and reverse y only at the drawing boundary.
export function plane(ox, oy, scale) {
  const X = (x) => ox + x * scale,
    Y = (y) => oy - y * scale;
  const project = (points) => points.map(([x, y]) => [X(x), Y(y)].join(',')).join(' ');
  function line(points, tone = blue, dashed = false, width = 2.6) {
    return (
      <polyline
        points={project(points)}
        fill="none"
        stroke={tone}
        strokeWidth={width}
        strokeDasharray={dashed ? '6 4' : undefined}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  }
  function shape(points, tone = blue, opacity = 0.14, dashed = false, width = 2) {
    return (
      <polygon
        points={project(points)}
        fill={tone}
        fillOpacity={opacity}
        stroke={tone}
        strokeWidth={width}
        strokeDasharray={dashed ? '5 4' : undefined}
      />
    );
  }
  const box = (x, y, w, h, ...args) => shape(rectangle(x, y, w, h), ...args);
  const arrow = ([x, y], [u, v], tone = blue, dashed = false) => (
    <Arrow
      x1={X(x)}
      y1={Y(y)}
      x2={X(u)}
      y2={Y(v)}
      color={tone}
      width={2.4}
      head={11}
      dashed={dashed ? '5 4' : undefined}
    />
  );
  const ring = ([x, y], r, tone = blue, dashed = false, opacity = 0.06) => (
    <circle
      cx={X(x)}
      cy={Y(y)}
      r={r * scale}
      fill={tone}
      fillOpacity={opacity}
      stroke={tone}
      strokeWidth="2"
      strokeDasharray={dashed ? '5 4' : undefined}
    />
  );
  const text = ([x, y], value, dx = 0, dy = 0, ...args) => label(X(x) + dx, Y(y) + dy, value, ...args);
  const dot = ([x, y], name, dx = 0, dy = -16, tone = orange) => (
    <>
      <circle cx={X(x)} cy={Y(y)} r="4.8" fill={tone} stroke={c.plot} strokeWidth="1.4" />
      {name !== undefined && text([x, y], name, dx, dy)}
    </>
  );
  const grid = (x, y, w, h) => (
    <>
      {Array.from({ length: w + 1 }, (_, i) => (
        <g key={i}>
          {line(
            [
              [x + i, y],
              [x + i, y + h],
            ],
            c.grid,
            false,
            1,
          )}
        </g>
      ))}
      {Array.from({ length: h + 1 }, (_, i) => (
        <g key={i}>
          {line(
            [
              [x, y + i],
              [x + w, y + i],
            ],
            c.grid,
            false,
            1,
          )}
        </g>
      ))}
    </>
  );
  return { line, box, shape, arrow, ring, dot, grid, text };
}

export function pair(draw) {
  return [0, 1].map((i) => (
    <g key={i} transform={'translate(' + i * 200 + ' 0)'}>
      {draw(i)}
    </g>
  ));
}
