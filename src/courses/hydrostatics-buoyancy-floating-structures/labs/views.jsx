import React from 'react';
import { Axes, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { revealFocusedTable } from '../../../components/lab/reveal-focused-table.js';
import { scrollHorizontally } from '../../../components/scroll-horizontal.js';
import './hydrostatics.css';

export const ink = {
  water: 'var(--chart-blue)', exact: 'var(--chart-secondary)', pressure: 'var(--chart-cyan)',
  model: 'var(--chart-violet)', guide: 'var(--chart-primary)', limit: 'var(--chart-warning)',
  flood: 'var(--chart-rose)', hull: 'var(--chart-axis)', text: 'var(--text)',
};

export function fixed(value, digits = 3) {
  const result = value.toFixed(digits);
  return Number(result) === 0 ? (0).toFixed(digits) : result;
}

export const unit = (suffix, digits = 2) => value => fixed(value, digits) + ' ' + suffix;
export const degrees = value => fixed(value, 0) + '°';

export function Select({ name, value, onChange, options }) {
  return <label className="lab-control">
    <span>{name}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
    </select>
  </label>;
}

export function Scope({ children }) {
  return <p className="lab-caption hydro-scope">{children}</p>;
}

export function Limits({ children }) {
  return <p className="lab-model-note"><strong>Model limits.</strong> {children}</p>;
}

export function ExactValues({ title, columns, rows }) {
  return <details className="lab-model-note">
    <summary>{title}</summary>
    <div className="table-scroll hydro-table" role="region" aria-label={title} tabIndex={0}
      onFocus={revealFocusedTable} onKeyDown={scrollHorizontally}>
      <table>
        <caption className="visually-hidden">{title}</caption>
        <thead><tr>{columns.map(column => <th scope="col" key={column}>{column}</th>)}</tr></thead>
        <tbody>{rows.map(([name, ...cells]) => (
          <tr key={name}><th scope="row">{name}</th>{cells.map((cell, index) => (
            <td key={columns[index + 1]}>{cell}</td>
          ))}</tr>
        ))}</tbody>
      </table>
    </div>
  </details>;
}

export function Plot(props) {
  return <Axes responsive {...props} />;
}

export function Curve({ points, x, y, stroke, dash, width = 2 }) {
  return <polyline points={points.map(([a, b]) => x(a) + ',' + y(b)).join(' ')}
    fill="none" stroke={stroke} strokeWidth={width} strokeDasharray={dash} vectorEffect="non-scaling-stroke" />;
}

export function Schematic({ label, viewBox = '0 0 340 218', children }) {
  return <figure className="lab-figure extra-plot square-plot hydro-schematic">
    <svg viewBox={viewBox} role="img" aria-label={label}>
      {children}
    </svg>
  </figure>;
}

export function Label({ children, ...props }) {
  return <text className="hydro-svg-label" fill={ink.text} paintOrder="stroke" stroke="var(--chart-halo)"
    strokeWidth="3" strokeLinejoin="round" {...props}>{children}</text>;
}

export function Arrow({ from, to, tone = ink.text, width = 2, head = 8 }) {
  const [x, y] = to;
  const [startX, startY] = from;
  const angle = Math.atan2(y - startY, x - startX);
  return <g stroke={tone} strokeWidth={width} fill="none" strokeLinejoin="round">
    <line x1={startX} y1={startY} x2={x} y2={y} />
    <polyline points={[
      [x - head * Math.cos(angle - 0.55), y - head * Math.sin(angle - 0.55)],
      to,
      [x - head * Math.cos(angle + 0.55), y - head * Math.sin(angle + 0.55)],
    ].map(point => point.join(',')).join(' ')} />
  </g>;
}

export { Metrics, Slider };
