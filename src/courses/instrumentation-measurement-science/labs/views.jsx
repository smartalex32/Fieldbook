import React from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { revealFocusedTable } from '../../../components/lab/reveal-focused-table.js';
import { scrollHorizontally } from '../../../components/scroll-horizontal.js';
import './labs.css';

export { Legend, Metrics, Slider, color };

export const displayUnit = (unit, digits = 0) => value => value.toFixed(digits) + ' ' + unit;
export const series = (count, point) => Array.from({ length: count }, (_, index) => point(index));

export function Controls({ children }) {
  return <div className="lab-controls">{children}</div>;
}

export function ModelNote({ children }) {
  return <p className="lab-caption">{children}</p>;
}

export function Select({ name, value, onChange, options }) {
  return <label className="lab-control">
    <span>{name}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
    </select>
  </label>;
}

export function Plot(props) {
  return <Axes responsive {...props} />;
}

export function Curve({ points, x, y, stroke = color.lime, dash = '6 4' }) {
  return <polyline points={points.map(([a, b]) => x(a) + ',' + y(b)).join(' ')}
    stroke={stroke} strokeWidth="2.2" vectorEffect="non-scaling-stroke" strokeDasharray={dash} fill="none" />;
}

export function ExactValues({ title, columns, rows }) {
  return <details className="lab-model-note">
    <summary>{title}</summary>
    <div className="table-scroll"
      style={{ overflowX: 'auto', maxWidth: '100%', scrollMarginBlockStart: 'calc(var(--site-header-height, 0px) + var(--lesson-tabs-height, 0px) + 12px)' }}
      role="region" aria-label={title} tabIndex={0} onFocus={revealFocusedTable} onKeyDown={scrollHorizontally}>
      <table>
        <caption className="visually-hidden">{title}</caption>
        <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>
          {rows.map(([heading, ...cells]) => <tr key={heading}>
            <th scope="row">{heading}</th>
            {cells.map((cell, index) => <td key={columns[index + 1]}>{cell}</td>)}
          </tr>)}
        </tbody>
      </table>
    </div>
  </details>;
}
