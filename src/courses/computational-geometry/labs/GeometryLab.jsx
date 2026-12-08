import React from 'react';
import { Axes, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import './geometry-labs.css';

export { Slider, color };

export function Select({ name, value, options, onChange }) {
  return <label className="lab-control geometry-select">
    <span>{name}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
    </select>
  </label>;
}

export function Lab({ controls, items, note, children }) {
  return <div className="geometry-lab">
    <div className="geometry-controls">{controls}</div>
    {children}
    <div aria-live="polite" aria-atomic="true"><Metrics items={items} /></div>
    <p className="geometry-note">{note}</p>
  </div>;
}

export function Plane({ label, domain = [-4, 4], ticks = [-4, -2, 0, 2, 4], children }) {
  return <Axes label={label} square xDomain={domain} yDomain={domain} xTicks={ticks} yTicks={ticks}
    xLabel="x (m)" yLabel="y (m)">{children}</Axes>;
}

export function polygonPoints(points, x, y) {
  return points.map(([px, py]) => x(px) + ',' + y(py)).join(' ');
}

export function Mark({ point, x, y, label, tone = color.lime, square = false }) {
  const cx = x(point[0]);
  const cy = y(point[1]);
  return <g>
    {square
      ? <rect x={cx - 4} y={cy - 4} width="8" height="8" fill={tone} />
      : <circle cx={cx} cy={cy} r="4" fill={tone} />}
    {label && <text x={cx + 7} y={cy - 6} className="geometry-label">{label}</text>}
  </g>;
}

export function Segment({ points, x, y, tone = color.lime, dashed = false, width = 2 }) {
  return <polyline points={polygonPoints(points, x, y)} fill="none" stroke={tone} strokeWidth={width}
    strokeDasharray={dashed ? '5 4' : undefined} strokeLinecap="round" />;
}
