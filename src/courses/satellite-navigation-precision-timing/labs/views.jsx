import React from 'react';
import { Axes } from '../../../components/lab/PlotKit.jsx';
import { revealFocusedTable } from '../../../components/lab/reveal-focused-table.js';
import { scrollHorizontally } from '../../../components/scroll-horizontal.js';
import './views.css';

export { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';

export function Lab({ controls, children }) {
  return <div className="extra-lab station-lab">
    <div className="lab-controls">{controls}</div>
    {children}
  </div>;
}

export function Select({ name, value, onChange, options }) {
  return <label className="lab-control">
    <span>{name}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([id, text]) => <option key={id} value={id}>{text}</option>)}
    </select>
  </label>;
}

export function Plot(props) {
  return <Axes responsive {...props} />;
}

export function ExactValues({ columns, rows, title = 'Inspect exact values' }) {
  return <details className="lab-model-note">
    <summary>{title}</summary>
    <div className="station-values" tabIndex={0} role="region" aria-label={title}
      onFocus={revealFocusedTable} onKeyDown={scrollHorizontally}>
      <table>
        <caption className="visually-hidden">{title}</caption>
        <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>{rows.map(([label, ...values]) => <tr key={label}>
          <th scope="row">{label}</th>
          {values.map((value, index) => <td key={columns[index + 1]}>{value}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
  </details>;
}

export const unit = suffix => value => value + ' ' + suffix;
export const signed = (value, digits = 0) => {
  const rounded = Number(value.toFixed(digits));
  return (rounded > 0 ? '+' : '') + rounded.toFixed(digits);
};
