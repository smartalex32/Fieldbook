import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { revealFocusedTable } from '../../../components/lab/reveal-focused-table.js';
import { scrollHorizontally } from '../../../components/scroll-horizontal.js';

export function useSettings(defaults, options) {
  const [settings, setSettings] = useState(() => ({ ...defaults, ...options }));
  return [settings, (key, value) => setSettings(current => ({ ...current, [key]: value }))];
}

export const quantity = (value, unit, digits = 2) => Number.isFinite(value) ? `${value.toFixed(digits)} ${unit}` : 'Unavailable';
export const percent = value => quantity(value * 100, '%', 1);

export function Range({ name, value, onChange, min, max, step = 1, unit, digits = 0 }) {
  return <Slider name={name} min={min} max={max} step={step} value={value}
    format={number => unit ? quantity(number, unit, digits) : String(number)} onChange={onChange} />;
}

export function Select({ name, value, onChange, options }) {
  return <label className="lab-control extra-control">
    {name}
    <select value={value} onChange={event => onChange(event.target.value)}>
      {Object.entries(options).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
    </select>
  </label>;
}

export function Toggle({ name, checked, onChange }) {
  return <label className="edge-toggle">
    <input type="checkbox" checked={checked} onChange={event => onChange(event.target.checked)} />
    {name}
  </label>;
}

export function Scope({ input, model, choice }) {
  return <details open className="edge-assumptions">
    <summary>Model assumptions and limits</summary>
    <dl>
      <dt>Inputs</dt><dd>{input}</dd>
      <dt>Model estimate</dt><dd>{model}</dd>
      <dt>Engineering decision</dt><dd>{choice}</dd>
    </dl>
  </details>;
}

export function DataTable({ title, headers, rows }) {
  return <details className="edge-data-table">
    <summary>{title}</summary>
    <div className="edge-table-scroll" role="region" aria-label={title} tabIndex={0}
      onFocus={revealFocusedTable} onKeyDown={scrollHorizontally}>
      <table>
        <thead><tr>{headers.map(header => <th key={header} scope="col">{header}</th>)}</tr></thead>
        <tbody>{rows.map(([label, ...cells]) => (
          <tr key={label}><th scope="row">{label}</th>{cells.map((cell, index) => <td key={index}>{cell}</td>)}</tr>
        ))}</tbody>
      </table>
    </div>
  </details>;
}

export function Breakdown({ title, items }) {
  const total = items.reduce((sum, [, value]) => sum + value, 0);
  return <figure className="edge-breakdown">
    <figcaption>{title}</figcaption>
    {total > 0 && <div className="edge-breakdown-bar" aria-hidden="true">
      {items.map(([label, value, , tone]) => value > 0 && (
        <span key={label} style={{ flexGrow: value, background: tone }} />
      ))}
    </div>}
    <ol>
      {items.map(([label, , formatted]) => <li key={label}>{label} · {formatted}</li>)}
    </ol>
  </figure>;
}

export const polyline = (points, x, y) => points.map(([a, b]) => `${x(a)},${y(b)}`).join(' ');
