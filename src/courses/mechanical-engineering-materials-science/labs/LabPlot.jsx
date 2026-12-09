import React from 'react';
import { Axes, Legend } from '../../../components/lab/PlotKit.jsx';
import './mechanics-labs.css';

// Round tick values that cover [low, high] in about `count` steps.
export function niceTicks(low, high, count = 5) {
  if (!(high > low)) return [low, low + 1];
  const raw = (high - low) / count;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map(factor => factor * magnitude).find(value => value >= raw);
  const start = Math.floor(low / step + 1e-9) * step;
  const ticks = [];
  for (let value = start; value < high + step * 0.999; value += step) ticks.push(Number(value.toPrecision(10)));
  return ticks;
}

export function significant(value, digits = 3) {
  if (!Number.isFinite(value)) return '—';
  if (value === 0) return '0';
  const magnitude = Math.abs(value);
  if (magnitude >= 1e5 || magnitude < 1e-3) return value.toExponential(digits - 1).replace('e+', ' × 10^').replace('e-', ' × 10^−');
  return Number(value.toPrecision(digits)).toString();
}

export function cyclesText(cycles) {
  if (cycles === Infinity) return 'No finite life in this model';
  if (!Number.isFinite(cycles)) return '—';
  if (cycles < 1000) return String(Math.round(cycles));
  const exponent = Math.floor(Math.log10(cycles));
  const digits = String(exponent).split('').map(digit => '⁰¹²³⁴⁵⁶⁷⁸⁹'[digit]).join('');
  return `${(cycles / 10 ** exponent).toFixed(1)} × 10${digits}`;
}

function Marker({ shape, x, y, tone, hollow }) {
  const common = { fill: hollow ? 'var(--plot)' : tone, stroke: tone, strokeWidth: 2.2 };
  if (shape === 'square') return <rect x={x - 5} y={y - 5} width="10" height="10" {...common} />;
  if (shape === 'diamond') return <path d={`M${x} ${y - 7}L${x + 7} ${y}L${x} ${y + 7}L${x - 7} ${y}Z`} {...common} />;
  if (shape === 'triangle') return <path d={`M${x} ${y - 7}L${x + 7} ${y + 5}L${x - 7} ${y + 5}Z`} {...common} />;
  return <circle cx={x} cy={y} r="5.5" {...common} />;
}

// A line chart with optional markers, vertical guides and halo-backed labels. Colours come from PlotKit tokens.
export default function LabPlot({ label, series = [], points = [], vlines = [], hlines = [], xTicks, yTicks, compactXTicks, xTickLabels, ...labels }) {
  const named = series.filter(line => line.name);
  return <>
    {named.length > 0 && <Legend items={named.map(line => [line.name + (line.dash ? ' (dashed)' : ''), line.tone])} />}
    <Axes responsive label={label} xTicks={xTickLabels ? [] : xTicks} compactXTicks={xTickLabels ? [] : compactXTicks} yTicks={yTicks}
      xDomain={[xTicks[0], xTicks.at(-1)]} yDomain={[yTicks[0], yTicks.at(-1)]} {...labels}>
      {(x, y, top, bottom) => <>
        {xTickLabels && xTicks.map((tick, index) => <g key={tick} className={compactXTicks && !compactXTicks.includes(tick) ? 'wide-axis-tick' : undefined}>
          <line className="gridline" x1={x(tick)} x2={x(tick)} y1={top} y2={bottom} />
          <text x={x(tick)} y={bottom + 18} textAnchor={index === xTicks.length - 1 ? 'end' : 'middle'}>{xTickLabels[index]}</text>
        </g>)}
        {vlines.map((line, index) => <line key={'v' + index} x1={x(line.x)} x2={x(line.x)} y1={top} y2={bottom}
          stroke={line.tone} strokeWidth="1.8" strokeDasharray={line.dash ?? '6 4'} />)}
        {hlines.map((line, index) => <line key={'h' + index} y1={y(line.y)} y2={y(line.y)} x1={x(xTicks[0])} x2={x(xTicks.at(-1))}
          stroke={line.tone} strokeWidth="1.8" strokeDasharray={line.dash ?? '6 4'} />)}
        {series.map((line, index) => <polyline key={index} vectorEffect="non-scaling-stroke"
          points={line.data.map(([u, v]) => `${x(u)},${y(v)}`).join(' ')}
          fill="none" stroke={line.tone} strokeWidth="2.6" strokeDasharray={line.dash} />)}
        {points.map((point, index) => <g key={index}>
          {point.description && <title>{point.description}</title>}
          <Marker shape={point.shape} x={x(point.x)} y={y(point.y)} tone={point.tone} hollow={point.hollow} />
          {point.label && <text x={x(point.x) + 8} y={y(point.y) - 8} className="plot-label"
            paintOrder="stroke" stroke="var(--chart-halo)" strokeWidth="3" strokeLinejoin="round">{point.label}</text>}
        </g>)}
      </>}
    </Axes>
  </>;
}

// Exact numbers for readers who cannot use the chart. The wrapper scrolls inside itself at narrow widths.
export function DataTable({ summary, columns, rows, caption }) {
  return <details className="lab-data-disclosure">
    <summary>{summary}</summary>
    <div className="lab-data-scroll" tabIndex={0} role="region" aria-label={caption}>
      <table>
        <caption>{caption}</caption>
        <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>{rows.map((row, index) => <tr key={index}>{row.map((cell, column) => column === 0
          ? <th key={column} scope="row">{cell}</th> : <td key={column}>{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
  </details>;
}
