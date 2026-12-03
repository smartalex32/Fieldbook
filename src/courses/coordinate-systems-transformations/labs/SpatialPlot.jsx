import React from 'react';
import { color, fixed } from '../../../components/lab/PlotKit.jsx';
import { radians } from './geometry.js';

export const tuple = (values, digits = 2) =>
  '(' + values.map(value => fixed(Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value, digits)).join(', ') + ')';

export function project([x, y, z], viewDeg) {
  const azimuth = radians(viewDeg);
  const tilt = radians(24);
  const depth = x * Math.sin(azimuth) + y * Math.cos(azimuth);
  return [x * Math.cos(azimuth) - y * Math.sin(azimuth), z * Math.cos(tilt) - depth * Math.sin(tilt)];
}

export default function SpatialPlot({ label, viewDeg = 38, extent, lines, points = [], axes = ['x', 'y', 'z'] }) {
  const screen = point => {
    const [x, y] = project(point, viewDeg);
    return [160 + x * 85 / extent, 109 - y * 85 / extent];
  };
  const origin = [0, 0, 0];
  const endpoints = [[extent, 0, 0], [0, extent, 0], [0, 0, extent]];

  return <figure className="lab-figure extra-plot">
    <svg viewBox="0 0 320 210" role="img" aria-label={label}>
      {endpoints.map((endpoint, i) => {
        const [x, y] = screen(endpoint);
        return <g key={axes[i]}>
          <line x1="160" y1="109" x2={x} y2={y} stroke={color.muted} strokeDasharray="3 4" />
          <text x={x} y={y - 7} textAnchor="middle">{axes[i]}</text>
        </g>;
      })}
      {lines.map(({ name, from = origin, to, tone, dashed }) => {
        const [x1, y1] = screen(from);
        const [x2, y2] = screen(to);
        return <line key={name} x1={x1} y1={y1} x2={x2} y2={y2}
          stroke={tone} strokeWidth={dashed ? 1.5 : 2.5} strokeDasharray={dashed ? '4 4' : undefined} />;
      })}
      {points.map(({ name, position, tone }) => {
        const [x, y] = screen(position);
        return <circle key={name} cx={x} cy={y} r="4" fill={tone} />;
      })}
    </svg>
  </figure>;
}
