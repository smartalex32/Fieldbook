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
  if (magnitude >= 1e5 || magnitude < 1e-3) {
    const [base, power] = value.toExponential(digits - 1).split('e');
    return base + ' × 10' + superscript(Number(power));
  }
  return Number(value.toPrecision(digits)).toString();
}

function superscript(n) {
  return Array.from(String(n), c => c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('');
}

export function cyclesText(cycles) {
  if (cycles === Infinity) return 'No finite life in this model';
  if (!Number.isFinite(cycles)) return '—';
  if (cycles < 1000) return String(Math.round(cycles));
  const exponent = Math.floor(Math.log10(cycles));
  const digits = superscript(exponent);
  return `${(cycles / 10 ** exponent).toFixed(1)} × 10${digits}`;
}

function Marker({ shape, x, y, tone, hollow }) {
  const common = { fill: hollow ? 'var(--plot)' : tone, stroke: tone, strokeWidth: 2.2 };
  if (shape === 'square') return <rect x={x - 5} y={y - 5} width="10" height="10" {...common} />;
  if (shape === 'diamond') return <path d={`M${x} ${y - 7}L${x + 7} ${y}L${x} ${y + 7}L${x - 7} ${y}Z`} {...common} />;
  if (shape === 'down') return <path d={`M${x} ${y}l-6 -10h12Z`} {...common} />;
  if (shape === 'triangle') return <path d={`M${x} ${y - 7}L${x + 7} ${y + 5}L${x - 7} ${y + 5}Z`} {...common} />;
  return <circle cx={x} cy={y} r="5.5" {...common} />;
}

// A line chart with optional markers, vertical guides and halo-backed labels. Colours come from PlotKit tokens.
// Inside a PlotStage the chart fits its container (one viewBox unit per CSS pixel) and puts the
// y unit above the axis, so tick labels stay legible at 320 px.
export default function LabPlot({ label, series = [], points = [], vlines = [], hlines = [], bands = [], xTicks, yTicks, compactXTicks, xTickLabels, yTickLabels, lastTickOffset = 0,
  xLabel, yLabel, height = 262, overlay, extraLegend = [] }) {
  const named = series.filter(line => line.name);
  const legend = [...named.map(line => [line.name + (line.dash ? ' (dashed)' : ''), line.tone, line.dash ? 'dashed' : 'solid']), ...extraLegend];
  return <>
    <Axes fitContainer height={height} label={label} xTicks={xTickLabels ? [] : xTicks} compactXTicks={xTickLabels ? [] : compactXTicks} yTicks={yTickLabels ? [] : yTicks}
      xDomain={[xTicks[0], xTicks.at(-1)]} yDomain={[yTicks[0], yTicks.at(-1)]} xLabel={xLabel} yUnit={yLabel}>
      {(x, y, top, bottom, left, right) => <>
        {bands.map((band, index) => {
          const y1 = Math.max(top, y(Math.min(yTicks.at(-1), band.to)));
          const y2 = Math.min(bottom, y(Math.max(yTicks[0], band.from)));
          return y2 > y1 && <rect key={'b' + index} x={left} width={right - left} y={y1} height={y2 - y1} fill={band.tone} fillOpacity="0.12" />;
        })}
        {yTickLabels && yTicks.map((tick, index) => <g key={tick}>
          <line className="gridline" x1={left} x2={right} y1={y(tick)} y2={y(tick)} />
          <text x={left - 6} y={y(tick) + 4} textAnchor="end">{yTickLabels[index]}</text>
        </g>)}
        {xTickLabels && xTicks.map((tick, index) => <g key={tick} className={compactXTicks && !compactXTicks.includes(tick) ? 'wide-axis-tick' : undefined}>
          <line className="gridline" x1={x(tick)} x2={x(tick)} y1={top} y2={bottom} />
          <text x={x(tick) + (index === xTicks.length - 1 ? lastTickOffset : 0)} y={bottom + 18} textAnchor={index === xTicks.length - 1 ? 'end' : 'middle'}>{xTickLabels[index]}</text>
        </g>)}
        {vlines.map((line, index) => <line key={'v' + index} x1={x(line.x)} x2={x(line.x)} y1={top} y2={bottom}
          stroke={line.tone} strokeWidth="1.8" strokeDasharray={line.dash ?? '6 4'} />)}
        {hlines.map((line, index) => <line key={'h' + index} y1={y(line.y)} y2={y(line.y)} x1={x(xTicks[0])} x2={x(xTicks.at(-1))}
          stroke={line.tone} strokeWidth="1.8" strokeDasharray={line.dash ?? '6 4'} />)}
        {series.map((line, index) => <polyline key={index} vectorEffect="non-scaling-stroke"
          points={line.data.map(([u, v]) => `${x(u)},${y(v)}`).join(' ')}
          fill="none" stroke={line.tone} strokeWidth="2.6" strokeDasharray={line.dash} strokeLinejoin="round" />)}
        {overlay?.(x, y, top, bottom, left, right)}
        {points.map((point, index) => <g key={index}>
          {point.description && <title>{point.description}</title>}
          <Marker shape={point.shape} x={x(point.x)} y={y(point.y)} tone={point.tone} hollow={point.hollow} />
          {point.label && <text x={point.labelBelow ? Math.min(x(point.x), right - 9) : x(point.x) + (point.labelRight ? 16 : 8)}
            textAnchor={point.labelBelow ? 'middle' : 'start'} y={y(point.y) + (point.labelBelow ? 24 : point.labelRight ? 24 : -8)} className="plot-label"
            paintOrder="stroke" stroke="var(--chart-halo)" strokeWidth="3" strokeLinejoin="round">{point.label}</text>}
        </g>)}
      </>}
    </Axes>
    {legend.length > 0 && <div className="mech-legend"><Legend items={legend} /></div>}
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
