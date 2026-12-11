import React from 'react';
import { scrollHorizontally } from '../../../components/scroll-horizontal.js';
import { revealFocusedTable } from '../../../components/lab/reveal-focused-table.js';
import './operations-labs.css';

export const nominal = 'var(--chart-primary)';
export const observed = 'var(--chart-secondary)';
export const limit = 'var(--chart-warning)';
export const alternate = 'var(--chart-blue)';
export const alert = 'var(--chart-rose)';

export function Scope({ children }) {
  return <p className="lab-caption ops-scope"><strong>Synthetic teaching simulation.</strong> {children}</p>;
}

export function Select({ name, options, value, onChange }) {
  return <label className="lab-control extra-control">
    <span>{name}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([id, label]) => <option value={id} key={id}>{label}</option>)}
    </select>
  </label>;
}

export function Ledger({ label, columns, rows }) {
  return <details className="ops-ledger">
    <summary>{label}</summary>
    <div className="ops-table-scroll" tabIndex={0} role="region" aria-label={label}
      onFocus={revealFocusedTable} onKeyDown={scrollHorizontally}>
      <table aria-label={label}>
        <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>{rows.map(([first, ...rest], index) => <tr key={index}>
          <th scope="row">{first}</th>
          {rest.map((value, col) => <td key={col}>{value}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
  </details>;
}

export function trace(points, x, y, readX, readY) {
  return points.map(point => x(readX(point)) + ',' + y(readY(point))).join(' ');
}

export function clockTime(seconds) {
  const whole = Math.round(seconds);
  return [Math.floor(whole / 3600), Math.floor(whole / 60) % 60, whole % 60]
    .map(value => String(value).padStart(2, '0')).join(':');
}

export function SectionPlot({ label, children, height = 210 }) {
  return <figure className="lab-figure extra-plot ops-plot">
    <svg viewBox={`0 0 560 ${height}`} role="img" aria-label={label}>{children}</svg>
  </figure>;
}
