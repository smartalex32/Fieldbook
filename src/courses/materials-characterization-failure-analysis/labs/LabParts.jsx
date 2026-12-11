import React from 'react';
import { Axes, Metrics } from '../../../components/lab/PlotKit.jsx';
import { revealFocusedTable } from '../../../components/lab/reveal-focused-table.js';
import { scrollHorizontally } from '../../../components/scroll-horizontal.js';
import './characterization-labs.css';

export const primary = 'var(--chart-primary)';
export const secondary = 'var(--chart-secondary)';
export const muted = 'var(--muted)';
export const warning = 'var(--chart-warning)';
export const number = (value, places = 2) => value == null ? 'Unavailable' : Number(value.toFixed(places)).toString();

export function Select({ label, value, change, choices }) {
  return <label className="characterization-select">{label}
    <select value={value} onChange={event => change(event.target.value)}>
      {choices.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
    </select>
  </label>;
}

export function Lab({ controls, metrics, status, headers, rows, interpretation, children }) {
  return <div className="extra-lab characterization-lab">
    <div className="characterization-controls">{controls}</div>
    <Metrics items={metrics} />
    {status && <p className="characterization-status" role="status">{status}</p>}
    {children}
    <details>
      <summary>Inspect exact values</summary>
      <div className="characterization-table" role="region" aria-label="Exact values" tabIndex={0}
        onFocus={revealFocusedTable} onKeyDown={scrollHorizontally}>
        <table>
          <thead><tr>{headers.map(header => <th key={header} scope="col">{header}</th>)}</tr></thead>
          <tbody>{rows.map(([label, ...cells]) => <tr key={label}>
            <th scope="row">{label}</th>
            {cells.map((cell, index) => <td key={headers[index + 1]}>{cell}</td>)}
          </tr>)}</tbody>
        </table>
      </div>
    </details>
    <p className="lab-caption">{interpretation}</p>
  </div>;
}

const linePattern = { predicted: '6 4', limit: '8 3 2 3', recorded: undefined, reference: undefined };

export function Plot({ axes, series = [], caption, children }) {
  return <div className="characterization-plot">
    <Axes {...axes} responsive>{(x, y, top, bottom) => <>
      {series.map(({ name, values, tone = primary, kind = 'recorded' }) => <g key={name}>
        <polyline points={values.map(([vx, vy]) => x(vx) + ',' + y(vy)).join(' ')} fill="none"
          stroke={tone} strokeWidth={2} strokeDasharray={linePattern[kind]} vectorEffect="non-scaling-stroke" />
        {kind === 'recorded' && values.map(([vx, vy]) => <circle key={vx} cx={x(vx)} cy={y(vy)} r="3" fill={tone} />)}
      </g>)}
      {children?.(x, y, top, bottom)}
    </>}</Axes>
    {caption && <p className="lab-caption">{caption}</p>}
  </div>;
}
