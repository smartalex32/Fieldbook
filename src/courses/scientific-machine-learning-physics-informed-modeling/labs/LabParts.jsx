import React from 'react';
import { Axes } from '../../../components/lab/PlotKit.jsx';
import { revealFocusedTable } from '../../../components/lab/reveal-focused-table.js';
import { scrollHorizontally } from '../../../components/scroll-horizontal.js';
import './labs.css';

const styles = {
  exact: { stroke: 'var(--chart-secondary)' },
  numerical: { stroke: 'var(--chart-primary)', strokeDasharray: '7 4' },
  learned: { stroke: 'var(--chart-violet)', strokeDasharray: '2 4' },
  input: { stroke: 'var(--chart-blue)', strokeDasharray: '10 3 3 3' },
  observed: { fill: 'var(--chart-warning)', stroke: 'var(--text)' },
};

export function LabSelect({ name, value, choices, onChange }) {
  return <label className="lab-control">
    <span>{name}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {choices.map(([key, title]) => <option key={key} value={key}>{title}</option>)}
    </select>
  </label>;
}

function Legend({ series }) {
  return <ul className="sciml-key" aria-label="Plot legend">
    {series.map(({ label, tone }) => <li key={label}>
      <svg aria-hidden="true" viewBox="0 0 28 10" width="28" height="10">
        {tone === 'observed'
          ? <circle cx="14" cy="5" r="3" {...styles[tone]} />
          : <line x1="1" y1="5" x2="27" y2="5" strokeWidth="2.2" {...styles[tone]} />}
      </svg>{label}
    </li>)}
  </ul>;
}

function plotBounds(series, minimumSpan = 0.001) {
  const flat = series.flatMap(item => item.points.map(pair => pair[1]));
  const high = Math.max(0, ...flat);
  const low = Math.min(0, ...flat);
  const spread = Math.max(high - low, minimumSpan);
  const roughStep = spread / 3;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const step = [1, 2, 2.5, 5, 10].map(value => value * magnitude).find(value => value >= roughStep);
  const start = Math.floor(low / step);
  const stop = Math.max(start + 2, Math.ceil(high / step));
  const yTicks = Array.from({ length: stop - start + 1 }, (_, i) => Number(((start + i) * step).toPrecision(3)));
  return { yDomain: [yTicks[0] - 0.04 * step, yTicks.at(-1) + 0.12 * step], yTicks };
}

export function PhysicalPlot({
  title, series, caption, xLabel = 'Position (m)', yLabel = 'Excess (K)', xDomain = [0, 1],
  xTicks = [0, 0.25, 0.5, 0.75, 1], minimumSpan,
}) {
  const scale = plotBounds(series, minimumSpan);
  return <div className="sciml-chart">
    <h3>{title}</h3>
    <p className="sciml-axis-label">Vertical axis · {yLabel}</p>
    <Legend series={series} />
    <Axes label={title + ', ' + yLabel + ' by ' + xLabel} xLabel={xLabel} yLabel="" xDomain={xDomain} xTicks={xTicks}
      {...scale} responsive>
      {(x, y) => series.map(({ points, label, tone }) => tone === 'observed'
        ? <g key={label} data-series={label}>{points.map(([a, b]) => <circle key={a} cx={x(a)} cy={y(b)} r="4.5" {...styles[tone]} />)}</g>
        : <polyline key={label} data-series={label} fill="none" vectorEffect="non-scaling-stroke" strokeWidth="2"
            {...styles[tone]} points={points.map(([a, b]) => x(a) + ',' + y(b)).join(' ')} />)}
    </Axes>
    <p className="lab-caption">{caption}</p>
  </div>;
}

export function ExactTable({ caption, columns, rows }) {
  return <details className="sciml-values">
    <summary>Inspect exact values</summary>
    <div className="sciml-scroll" role="region" aria-label={caption} tabIndex={0}
      onKeyDown={scrollHorizontally} onFocus={revealFocusedTable}>
      <table>
        <caption>{caption}</caption>
        <thead><tr>{columns.map(column => <th scope="col" key={column}>{column}</th>)}</tr></thead>
        <tbody>{rows.map(([position, ...values]) => <tr key={position}>
          <th scope="row">{position}</th>{values.map((value, i) => <td key={columns[i + 1]}>{value}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
  </details>;
}

export const curve = (label, tone, x, y) => ({ label, tone, points: x.map((point, i) => [point, y[i]]) });
export const decimal = (value, digits = 6) => value.toFixed(digits);
export const kelvin = value => decimal(value) + ' K';
