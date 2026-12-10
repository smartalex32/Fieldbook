import React from 'react';
import { revealFocusedTable } from '../../../components/lab/reveal-focused-table.js';
import { scrollHorizontally } from '../../../components/scroll-horizontal.js';
import './sonar-labs.css';

export function Select({ name, value, options, onChange }) {
  return <label className="lab-control extra-control">
    <span>{name}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([key, label]) => <option value={key} key={key}>{label}</option>)}
    </select>
  </label>;
}

export function DataTable({ title, columns, rows }) {
  return <details className="sonar-data">
    <summary>{title}</summary>
    <div className="sonar-table-scroll" role="region" aria-label={title} tabIndex={0}
      onFocus={revealFocusedTable} onKeyDown={scrollHorizontally}>
      <table>
        <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>{rows.map(([first, ...values]) => <tr key={first}>
          <th scope="row">{first}</th>{values.map((value, index) => <td key={columns[index + 1]}>{value}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
  </details>;
}

export function Line({ rows, x, y, stroke, dash }) {
  if (rows.length < 2) return null;
  return <polyline points={rows.map(([horizontal, vertical]) => x(horizontal) + ',' + y(vertical)).join(' ')}
    fill="none" stroke={stroke} strokeWidth="2" strokeDasharray={dash} />;
}

export const units = unit => value => value + ' ' + unit;
