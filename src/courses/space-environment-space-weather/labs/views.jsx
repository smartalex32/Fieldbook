import React from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { revealFocusedTable } from '../../../components/lab/reveal-focused-table.js';
import { scrollHorizontally } from '../../../components/scroll-horizontal.js';

export const chart = {
  nominal: color.blue, // Solid --lab-wave / --chart-blue primary curve
  accent: color.lime, // --chart-primary secondary emphasis
  physical: color.teal, // --chart-secondary physical reference / Earth
  boundary: color.teal,
  decision: color.amber, // --chart-warning thresholds & limits
  danger: color.rose, // --chart-rose exceedances & loss
  violet: 'var(--chart-violet)',
  cyan: 'var(--chart-cyan)',
  muted: color.muted,
};

export function Select({ name, value, onChange, options }) {
  return (
    <label className="lab-control extra-control">
      <span>{name}</span>
      <select value={value} onChange={event => onChange(event.target.value)}>
        {options.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select>
    </label>
  );
}

export function ExactValues({ title = 'Inspect exact values', columns, rows }) {
  return (
    <details className="lab-model-note">
      <summary>{title}</summary>
      <div
        className="table-scroll"
        style={{
          overflowX: 'auto',
          maxWidth: '100%',
          scrollMarginBlockStart: 'calc(var(--site-header-height, 0px) + var(--lesson-tabs-height, 0px) + 12px)',
        }}
        role="region"
        aria-label={title}
        tabIndex={0}
        onFocus={revealFocusedTable}
        onKeyDown={scrollHorizontally}
      >
        <table>
          <caption className="visually-hidden">{title}</caption>
          <thead>
            <tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map(([heading, ...cells], index) => (
              <tr key={index}>
                <th scope="row">{heading}</th>
                {cells.map((cell, i) => <td key={columns[i + 1]}>{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

export function ModelNote({ children }) {
  return <p className="lab-model-note"><strong>Model assumptions and limits.</strong> {children}</p>;
}

export function Controls({ children }) {
  return <div className="lab-controls">{children}</div>;
}

export function line(points, x, y) {
  return points.map(([a, b]) => x(a).toFixed(2) + ',' + y(b).toFixed(2)).join(' ');
}

export function Curve({ points, x, y, stroke = chart.nominal, dash, width = 2.2 }) {
  if (!points || points.length < 2) return null;
  const strokeDasharray = dash && dash !== 'none' ? dash : undefined;
  return (
    <polyline
      points={line(points, x, y)}
      fill="none"
      stroke={stroke}
      strokeWidth={width}
      strokeDasharray={strokeDasharray}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

export function Band({ lower, upper, x, y, fill = chart.nominal, opacity = 0.18, outline = true }) {
  if (!lower || !upper || lower.length < 2 || upper.length < 2) return null;
  return (
    <>
      <polygon
        points={line([...lower, ...upper.toReversed()], x, y)}
        fill={fill}
        fillOpacity={opacity}
      />
      {outline && (
        <>
          <Curve points={lower} x={x} y={y} stroke={fill} dash="2 3" width={1.2} />
          <Curve points={upper} x={x} y={y} stroke={fill} dash="2 3" width={1.2} />
        </>
      )}
    </>
  );
}

export function Plot({ fitContainer = true, height = 276, topBand = 24, yUnit, ...props }) {
  return (
    <Axes
      fitContainer={fitContainer}
      height={height}
      topBand={topBand}
      yUnit={yUnit}
      {...props}
    />
  );
}

export const indexed = (count, map) => Array.from({ length: count }, (_, index) => map(index));
export const number = (value, digits = 3) => {
  if (!Number.isFinite(value)) return '0';
  if (Math.abs(value) < 1e-12) return '0';
  return Number(value.toPrecision(digits)).toString();
};
export const unit = (suffix) => (value) => value + ' ' + suffix;

export { Legend, Metrics, Slider, color };
