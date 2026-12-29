import React from 'react';
import { c, Label, Line } from './parts.jsx';

// The displayed tick endpoints fix the scale, including while a slider moves.
export function axes(xs, ys, left = 66, right = 373, top = 46, bottom = 201) {
  const map = (ticks, a, b) => (value) => a + ((value - ticks[0]) * (b - a)) / (ticks.at(-1) - ticks[0]);
  const x = map(xs, left, right),
    y = map(ys, bottom, top);
  return { xs, ys, x, y, point: ([a, b]) => [x(a), y(b)], left, right, top, bottom };
}

export function Grid({ plot, horizontal, vertical, formatX = String, formatY = String }) {
  const { xs, ys, left, right, top, bottom, x, y } = plot;
  return (
    <>
      {vertical && (
        <Label x={left} y={21} anchor="start">
          {vertical}
        </Label>
      )}
      {ys.map((t) => (
        <g key={t}>
          <Line from={[left, y(t)]} to={[right, y(t)]} color={t === 0 ? c.axis : c.grid} />
          <Label x={left - 10} y={y(t) + 5} anchor="end">
            {formatY(t)}
          </Label>
        </g>
      ))}
      {xs.map((t) => (
        <g key={t}>
          <Line from={[x(t), top]} to={[x(t), bottom + 5]} color={t === 0 ? c.axis : c.grid} />
          <Label x={x(t)} y={bottom + 29}>
            {formatX(t)}
          </Label>
        </g>
      ))}
      <Label x={(left + right) / 2} y={bottom + 55}>
        {horizontal}
      </Label>
    </>
  );
}

export function Curve({ plot, fn, values, color = c.primary, dash, width = 3 }) {
  const { xs, point } = plot;
  const data =
    values ??
    Array.from({ length: 121 }, (_, i) => {
      const t = xs[0] + ((xs.at(-1) - xs[0]) * i) / 120;
      return [t, fn(t)];
    });
  return (
    <polyline
      points={data.map(point).join(' ')}
      stroke={color}
      strokeWidth={width}
      strokeDasharray={dash}
      strokeLinejoin="round"
      fill="none"
    />
  );
}
