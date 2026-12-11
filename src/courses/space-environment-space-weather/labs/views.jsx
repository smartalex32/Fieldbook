import React from 'react';
import { Axes, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { revealFocusedTable } from '../../../components/lab/reveal-focused-table.js';
import { scrollHorizontally } from '../../../components/scroll-horizontal.js';

export const chart = {
  nominal: 'var(--chart-primary)',
  physical: 'var(--chart-blue)',
  boundary: 'var(--chart-secondary)',
  decision: 'var(--chart-warning)',
};

export function Select({ name, value, onChange, options }) {
  return <label className="lab-control">
    <span>{name}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
    </select>
  </label>;
}

export function ExactValues({ title = 'Inspect exact values', columns, rows }) {
  return <details className="lab-model-note">
    <summary>{title}</summary>
    <div className="table-scroll" style={{ overflowX: 'auto', maxWidth: '100%', scrollMarginBlockStart: 'calc(var(--site-header-height, 0px) + var(--lesson-tabs-height, 0px) + 12px)' }}
      role="region" aria-label={title} tabIndex={0} onFocus={revealFocusedTable} onKeyDown={scrollHorizontally}>
      <table>
        <caption className="visually-hidden">{title}</caption>
        <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>{rows.map(([heading, ...cells], index) => (
          <tr key={index}><th scope="row">{heading}</th>{cells.map((cell, i) => <td key={columns[i + 1]}>{cell}</td>)}</tr>
        ))}</tbody>
      </table>
    </div>
  </details>;
}

export function ModelNote({ children }) {
  return <p className="lab-model-note"><strong>Model assumptions and limits.</strong> {children}</p>;
}

export function Controls({ children }) {
  return <div className="lab-controls">{children}</div>;
}

export function line(points, x, y) {
  return points.map(([a, b]) => x(a) + ',' + y(b)).join(' ');
}

export function Curve({ points, x, y, stroke = chart.nominal, dash = '6 4' }) {
  return <polyline points={line(points, x, y)} fill="none" stroke={stroke} strokeWidth={2} strokeDasharray={dash} />;
}

export function Band({ lower, upper, x, y, fill = chart.nominal }) {
  return <>
    <polygon points={line([...lower, ...upper.toReversed()], x, y)} fill={fill} fillOpacity={0.16} />
    <Curve points={lower} x={x} y={y} stroke={fill} dash="2 3" />
    <Curve points={upper} x={x} y={y} stroke={fill} dash="2 3" />
  </>;
}

export function Plot(props) {
  return <Axes responsive {...props} />;
}

export const indexed = (count, map) => Array.from({ length: count }, (_, index) => map(index));
export const number = (value, digits = 3) => Number(value.toPrecision(digits)).toString();
export const unit = (suffix) => (value) => value + ' ' + suffix;

export { Metrics, Slider };
