import React from 'react';
import { Axes, Legend, Metrics } from '../../../components/lab/PlotKit.jsx';
import { revealFocusedTable } from '../../../components/lab/reveal-focused-table.js';
import { scrollHorizontally } from '../../../components/scroll-horizontal.js';
import './materials-labs.css';

export const primary = 'var(--chart-primary)';
export const secondary = 'var(--chart-secondary)';
export const blue = 'var(--chart-blue)';
export const warning = 'var(--chart-warning)';
export const format = (unit, digits = 0) => value => value.toFixed(digits) + ' ' + unit;

export function Select({ name, value, onChange, options }) {
  return <label className="materials-select">
    <span>{name}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
    </select>
  </label>;
}

export function Lab({ controls, scope, metrics, headers, rows, children }) {
  return <div className="extra-lab materials-lab">
    <div className="materials-controls">{controls}</div>
    <p className="lab-caption">{scope}</p>
    {children}
    <Metrics items={metrics} />
    <details>
      <summary>Inspect exact values</summary>
      <div className="materials-table" role="region" aria-label="Exact values" tabIndex={0}
        onFocus={revealFocusedTable} onKeyDown={scrollHorizontally}>
        <table>
          <thead><tr>{headers.map(header => <th key={header} scope="col">{header}</th>)}</tr></thead>
          <tbody>{rows.map(([label, ...values]) => <tr key={label}>
            <th scope="row">{label}</th>
            {values.map((value, index) => <td key={headers[index + 1]}>{value}</td>)}
          </tr>)}</tbody>
        </table>
      </div>
    </details>
  </div>;
}

export function ModelPlot({ axes, series, active = [], band, threshold }) {
  const description = [axes.label, ...active.map(point => point.label)].join('. ');
  return <>
    <Axes {...axes} label={description} responsive>
      {(x, y) => {
        const points = values => values.map(([a, b]) => x(a) + ',' + y(b)).join(' ');
        return <>
          {band && <polygon points={points([...band.upper, ...band.lower.toReversed()])}
            fill={primary} fillOpacity={0.16} />}
          {threshold && <line x1={x(axes.xDomain[0])} x2={x(axes.xDomain[1])}
            y1={y(threshold.value)} y2={y(threshold.value)} stroke={warning} strokeDasharray="8 3 2 3"
            strokeWidth={2} vectorEffect="non-scaling-stroke" />}
          {series.map(({ label, values, tone, dash = '6 4' }) => <polyline key={label}
            points={points(values)} fill="none" stroke={tone} strokeWidth={2}
            strokeDasharray={dash} vectorEffect="non-scaling-stroke" />)}
          {active.map(point => <circle key={point.label} data-point-label={point.label} cx={x(point.x)} cy={y(point.y)} r={4.5}
            fill="var(--plot)" stroke="var(--text)" strokeWidth={2} vectorEffect="non-scaling-stroke" />)}
        </>;
      }}
    </Axes>
    <Legend items={[
      ...series.map(({ label, tone }) => [label, tone]),
      ...(threshold ? [[threshold.label, warning]] : []),
    ]} />
  </>;
}
