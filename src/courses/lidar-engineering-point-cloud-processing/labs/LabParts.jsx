import React from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { revealFocusedTable } from '../../../components/lab/reveal-focused-table.js';
import { scrollHorizontally } from '../../../components/scroll-horizontal.js';
import './lidar-lab.css';

export const primary = 'var(--chart-primary)';
export const secondary = 'var(--chart-secondary)';
export const warning = 'var(--chart-warning)';
export const noise = 'var(--chart-rose)';
export const muted = 'var(--chart-axis)';
export const metres = value => value.toFixed(3) + ' m';

export function Range({ label, value, set, min, max, step = 1, unit = '' }) {
  return <Slider name={label} value={value} onChange={set} min={min} max={max} step={step}
    format={number => unit === '°' ? number + unit : [number, unit].filter(part => part !== '').join(' ')} />;
}

export function Choice({ label, value, set, options }) {
  return <label className="lab-control extra-control">
    <span>{label}</span>
    <select value={value} onChange={event => set(event.target.value)}>
      {Object.entries(options).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
    </select>
  </label>;
}

export function Lab({ frame, note, children }) {
  return <div className="extra-lab lidar-lab">
    {frame && <p className="lab-caption lidar-frame">{frame}</p>}
    {children}
    <p className="lab-caption">{note}</p>
  </div>;
}

export function Controls({ children }) {
  return <div className="lab-controls lidar-controls">{children}</div>;
}

export function DataTable({ title, headers, rows }) {
  return <details className="lidar-data">
    <summary>{title}</summary>
    <div className="lidar-table" role="region" aria-label={title} tabIndex={0}
      onKeyDown={scrollHorizontally} onFocus={revealFocusedTable}>
      <table>
        <thead><tr>{headers.map(header => <th key={header} scope="col">{header}</th>)}</tr></thead>
        <tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
  </details>;
}

export function Trace({ values, x, y, tone = primary, dash }) {
  return <polyline fill="none" stroke={tone} strokeWidth="2" strokeDasharray={dash}
    points={values.map(([a, b]) => x(a) + ',' + y(b)).join(' ')} />;
}

export function Mark({ x, y, tone, shape = 'circle', size = 3, open = false }) {
  const fill = open ? 'var(--plot)' : tone;
  if (shape === 'triangle') return <path d={`M${x} ${y - size}L${x - size} ${y + size}H${x + size}Z`} fill={fill} stroke={tone} />;
  if (shape === 'square') return <rect x={x - size} y={y - size} width={2 * size} height={2 * size} fill={fill} stroke={tone} />;
  if (shape === 'cross') return <path d={`M${x - size} ${y - size}l${2 * size} ${2 * size}m0 ${-2 * size}l${-2 * size} ${2 * size}`} fill="none" stroke={tone} strokeWidth="1.5" />;
  if (shape === 'diamond') return <path d={`M${x} ${y - size}l${size} ${size}l${-size} ${size}l${-size} ${-size}Z`} fill={fill} stroke={tone} />;
  return <circle cx={x} cy={y} r={size} fill={fill} stroke={tone} />;
}
