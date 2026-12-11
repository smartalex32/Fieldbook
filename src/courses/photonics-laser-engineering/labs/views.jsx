import React from 'react';
import { Axes } from '../../../components/lab/PlotKit.jsx';
import { revealFocusedTable } from '../../../components/lab/reveal-focused-table.js';
import { scrollHorizontally } from '../../../components/scroll-horizontal.js';
import './views.css';

export { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';

export const tone = {
  model: 'var(--chart-primary)',
  reference: 'var(--chart-blue)',
  threshold: 'var(--chart-warning)',
};

export function Lab({ controls, caption, children }) {
  return <div className="extra-lab photonics-lab">
    <div className="lab-controls">{controls}</div>
    <p className="lab-caption"><strong>Virtual model.</strong> {caption}</p>
    {children}
  </div>;
}

export function Plot(props) {
  return <Axes responsive {...props} />;
}

export function Curve({ points, x, y, stroke = tone.model, dash = '6 4' }) {
  const vertices = points.map(([input, result]) => x(input) + ',' + y(result)).join(' ');
  return <polyline points={vertices} fill="none" stroke={stroke} strokeDasharray={dash} strokeWidth="2.2" />;
}

export function Point({ x, y }) {
  return <circle data-plot-point cx={x} cy={y} r="5" fill="var(--accent)" stroke="var(--chart-halo)" strokeWidth="1.5" />;
}

export function ExactValues({ columns, rows, title = 'Inspect exact values' }) {
  return <details className="lab-model-note">
    <summary>{title}</summary>
    <div className="photonics-values" tabIndex={0} role="region" aria-label={title}
      onFocus={revealFocusedTable} onKeyDown={scrollHorizontally}>
      <table>
        <caption className="visually-hidden">{title}</caption>
        <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>{rows.map(([key, ...values], index) =>
          <tr key={index}><th scope="row">{key}</th>{values.map((value, cell) =>
            <td key={columns[cell + 1]}>{value}</td>)}</tr>)}</tbody>
      </table>
    </div>
  </details>;
}

export function sample(min, max, intervals, model) {
  return Array.from({ length: intervals + 1 }, (_, i) => {
    const input = min + i * (max - min) / intervals;
    return [input, model(input)];
  });
}

export const format = (unit, digits) => value => value.toFixed(digits) + ' ' + unit;
