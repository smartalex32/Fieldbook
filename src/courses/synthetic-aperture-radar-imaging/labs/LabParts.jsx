import React, { useId } from 'react';
import { Axes, Slider } from '../../../components/lab/PlotKit.jsx';
import { revealFocusedTable } from '../../../components/lab/reveal-focused-table.js';
import { scrollHorizontally } from '../../../components/scroll-horizontal.js';
import { fixed } from './models/common.js';
import './labs.css';

export const SEQUENTIAL = [[12, 24, 48], [32, 76, 112], [96, 132, 126], [186, 178, 108], [248, 231, 116]];
export const CYCLIC = [[26, 34, 68], [76, 118, 176], [228, 226, 216], [198, 118, 86], [108, 42, 74], [26, 34, 68]];

export function Lab({ frame, assumptions, children }) {
  return <div className="extra-lab sar-lab">
    <p className="sar-frame"><strong>Synthetic model</strong> · {frame}</p>
    {children}
    <p className="lab-caption"><strong>Model assumptions and limits.</strong> {assumptions}</p>
  </div>;
}

export function Select({ name, value, onChange, options }) {
  return <label className="sar-select">
    <span>{name}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
    </select>
  </label>;
}

export function Toggle({ name, value, onChange }) {
  return <label className="lab-toggle">
    <input type="checkbox" checked={value} onChange={event => onChange(event.target.checked)} />
    {name}
  </label>;
}

export function Range({ unit, digits = 0, ...props }) {
  const format = value => fixed(value, digits) + (unit === '%' ? '%' : unit ? ' ' + unit : '');
  return <Slider {...props} format={format} />;
}

export function DataTable({ name, headers, rows }) {
  const id = useId();
  return <details className="sar-data">
    <summary id={id}>Inspect exact data · {name}</summary>
    <div className="sar-table" role="region" aria-labelledby={id} tabIndex={0}
      onFocus={revealFocusedTable} onKeyDown={scrollHorizontally}>
      <table>
        <thead><tr>{headers.map(header => <th key={header} scope="col">{header}</th>)}</tr></thead>
        <tbody>{rows.map((row, index) => <tr key={index}>{row.map((value, col) => col === 0
          ? <th key={col} scope="row">{value}</th>
          : <td key={col}>{value}</td>)}</tr>)}</tbody>
      </table>
    </div>
  </details>;
}

export function Plot({ series, points, ...axes }) {
  return <Axes {...axes} responsive>{(x, y) => <>
    {series.map(({ data, tone, dash }, index) => <polyline key={index}
      points={data.map(([a, b]) => `${x(a)},${y(b)}`).join(' ')}
      fill="none" stroke={tone} strokeWidth={2} strokeDasharray={dash} vectorEffect="non-scaling-stroke" />)}
    {points?.map(({ x: px, y: py, tone, hollow }, i) => <circle key={i}
      cx={x(px)} cy={y(py)} r={3} fill={hollow ? 'var(--plot)' : tone} stroke={tone} />)}
  </>}</Axes>;
}

export function Strips({ rows, min = 0, max, unit }) {
  return <div className="sar-strips">{rows.map(([name, value, tone]) => <div key={name}>
    <span>{name}</span><strong>{fixed(value, 2, 'Unavailable')}{Number.isFinite(value) && unit ? ' ' + unit : ''}</strong>
    <div className="sar-bar" aria-hidden="true">
      <i style={{ width: value === null ? '0%' : Math.min(100, Math.max(0, (value - min) / (max - min) * 100)) + '%', background: tone }} />
    </div>
  </div>)}</div>;
}
