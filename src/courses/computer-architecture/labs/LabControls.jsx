import React from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Drawing } from '../../../components/lab/SystemFigure.jsx';
import './architecture-labs.css';

export const count = (unit) => value => `${value} ${unit}`;
export const decimal = (value, digits = 2) => Number(value.toFixed(digits)).toString();
export const percent = (value) => `${decimal(value * 100, 1)}%`;

/** Lab drawing with a margin on both sides. `children(width)` receives the width that is left. */
export function PaddedDrawing({ children, ...props }) {
  return <Drawing {...props}>{width => <g transform="translate(8 0)">{children(width - 16)}</g>}</Drawing>;
}

export function Select({ label, value, onChange, options }) {
  return <label className="arch-control">
    <span>{label}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {Object.entries(options).map(([key, name]) =>
        <option key={key} value={key}>{typeof name === 'string' ? name : name.title}</option>)}
    </select>
  </label>;
}

export function Toggle({ label, checked, onChange }) {
  return <label className="arch-toggle">
    <input type="checkbox" checked={checked} onChange={event => onChange(event.target.checked)} />
    <span>{label}</span>
  </label>;
}

export function Stepper({ name, unit, value, max, onChange }) {
  return <div className="arch-stepper">
    {max > 1 && <Slider name={name} min={1} max={max} value={value} onChange={onChange} format={n => `${unit} ${n}`} />}
    <div className="arch-step-buttons">
      <button type="button" className="button" aria-disabled={value === 1} onClick={() => onChange(Math.max(1, value - 1))}>
        Previous {unit.toLowerCase()}
      </button>
      <button type="button" className="button" aria-disabled={value === max} onClick={() => onChange(Math.min(max, value + 1))}>
        Next {unit.toLowerCase()}
      </button>
    </div>
  </div>;
}

function ScrollRegion({ label, children }) {
  return <div className="arch-scroll" tabIndex={0} role="region" aria-label={label}>{children}</div>;
}

export function DataTable({ label, headers, rows }) {
  return <ScrollRegion label={label}>
    <table aria-label={label}>
      <thead><tr>{headers.map(header => <th scope="col" key={header}>{header}</th>)}</tr></thead>
      <tbody>{rows.map((cells, index) => <tr key={index}>
        {cells.map((cell, column) => column === 0
          ? <th scope="row" key={column}>{cell}</th>
          : <td key={column}>{cell}</td>)}
      </tr>)}</tbody>
    </table>
  </ScrollRegion>;
}

export function DataDisclosure({ summary, children }) {
  return <details className="lab-data-disclosure arch-data">
    <summary>{summary}</summary>
    {children}
  </details>;
}
