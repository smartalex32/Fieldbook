import React from 'react';
import { revealFocusedTable } from '../../../components/lab/reveal-focused-table.js';
import { scrollHorizontally } from '../../../components/scroll-horizontal.js';
import './cfd-labs.css';

export const seriesStyles = {
  reference: { stroke: 'var(--chart-secondary)' },
  model: { stroke: 'var(--chart-primary)', strokeDasharray: '6 4' },
  secondary: { stroke: 'var(--chart-violet)', strokeDasharray: '2 3' },
  alternate: { stroke: 'var(--chart-blue)', strokeDasharray: '10 3' },
  limit: { stroke: 'var(--chart-warning)', strokeDasharray: '8 3 2 3' },
};

export const samples = (start, end, count) =>
  Array.from({ length: count }, (_, i) => start + (end - start) * i / (count - 1));

export function PlotLine({ points, x, y, tone = 'reference', name }) {
  return <polyline data-series={name} fill="none" strokeWidth="2.2" vectorEffect="non-scaling-stroke"
    {...seriesStyles[tone]} points={points.map(([a, b]) => x(a) + ',' + y(b)).join(' ')} />;
}

export function SeriesKey({ entries }) {
  return <ul className="cfd-series-key">
    {entries.map(([label, tone]) => <li key={label}>
      <svg viewBox="0 0 36 10" width="36" height="10" aria-hidden="true">
        <line x1="1" x2="35" y1="5" y2="5" strokeWidth="2.2" {...seriesStyles[tone]} />
      </svg>
      {label}
    </li>)}
  </ul>;
}

export function LabSelect({ name, value, onChange, choices }) {
  return <label className="lab-control">
    <span>{name}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {choices.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
    </select>
  </label>;
}

export function ExactValues({ label, columns, rows }) {
  return <details className="cfd-readouts">
    <summary>Inspect exact values</summary>
    <div className="cfd-table-scroll" role="region" aria-label={label} tabIndex={0}
      onFocus={revealFocusedTable} onKeyDown={scrollHorizontally}>
      <table>
        <caption>{label}</caption>
        <thead><tr>{columns.map(name => <th key={name} scope="col">{name}</th>)}</tr></thead>
        <tbody>{rows.map(([key, ...values]) => <tr key={key}>
          <th scope="row">{key}</th>{values.map((value, index) => <td key={columns[index + 1]}>{value}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
  </details>;
}
