import React from 'react';
import { scrollHorizontally } from '../../../components/scroll-horizontal.js';
import './evidence-labs.css';

export function Choice({ label, value, options, onChange }) {
  return <label className="evaluation-choice">
    <span>{label}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
    </select>
  </label>;
}

export function Table({ title, columns, rows }) {
  return <div className="evaluation-table" role="region" aria-label={title} tabIndex={0}
    onKeyDown={scrollHorizontally}>
    <table>
      <caption>{title}</caption>
      <thead><tr>{columns.map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
      <tbody>
        {rows.map(([label, ...values]) => <tr key={label}>
          <th scope="row">{label}</th>
          {values.map((value, column) => <td key={columns[column + 1]}>{value}</td>)}
        </tr>)}
      </tbody>
    </table>
  </div>;
}

export function percent(value) {
  return value === null ? 'Undefined' : (value * 100).toFixed(2) + '%';
}

export function rate(value, count, eligible) {
  return value === null ? 'Undefined · 0 eligible' : percent(value) + ' · ' + count + '/' + eligible;
}
