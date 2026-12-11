import React from 'react';
import { Axes, Legend, Metrics, Slider, color, fixed } from '../../../components/lab/PlotKit.jsx';
import { revealFocusedTable } from '../../../components/lab/reveal-focused-table.js';
import { scrollHorizontally } from '../../../components/scroll-horizontal.js';
import './spacecraft-labs.css';

export { Slider, color, fixed };

export const percent = value => fixed(value * 100, 1) + '%';
export const format = (unit, digits = 0) => value => fixed(value, digits) + ' ' + unit;
export const samplesBetween = (start, end, count = 40) =>
  Array.from({ length: count + 1 }, (_, index) => start + index * (end - start) / count);

export function Select({ name, value, onChange, choices }) {
  return <label className="spacecraft-select">
    <span>{name}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {choices.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
    </select>
  </label>;
}

export function Lab({ scope, controls, children, metrics, assumptions, headers, rows, tableTitle = 'Inspect exact model values' }) {
  return <div className="extra-lab spacecraft-lab">
    <p className="lab-caption">{scope} Synthetic teaching model.</p>
    <div className="spacecraft-controls">{controls}</div>
    {children}
    <Metrics items={metrics} />
    <p className="lab-caption">{assumptions}</p>
    <details>
      <summary>{tableTitle}</summary>
      <div className="spacecraft-table" role="region" aria-label={tableTitle} tabIndex={0}
        onFocus={revealFocusedTable} onKeyDown={scrollHorizontally}>
        <table>
          <thead><tr>{headers.map(header => <th scope="col" key={header}>{header}</th>)}</tr></thead>
          <tbody>{rows.map(([label, ...values]) => <tr key={label}>
            <th scope="row">{label}</th>{values.map((value, index) => <td key={headers[index + 1]}>{value}</td>)}
          </tr>)}</tbody>
        </table>
      </div>
    </details>
  </div>;
}

const estimateDash = '6 4';
const limitDash = '8 3 2 3';

export function Trace({ lines, limits = [], band, intervals = [], xRange, yRange, xTicks, yTicks, xLabel, yLabel, label }) {
  return <>
    <Axes label={label} xLabel={xLabel} yLabel={yLabel} xDomain={xRange} yDomain={yRange}
      xTicks={xTicks} yTicks={yTicks} responsive>
      {(x, y, top, bottom) => {
        const points = rows => rows.map(([a, b]) => x(a) + ',' + y(b)).join(' ');
        return <>
          {intervals.map(([from, to]) => <rect key={from} x={x(from)} y={top}
            height={bottom - top} width={x(to) - x(from)} fill="var(--chart-blue)" fillOpacity={0.12} />)}
          {band && <>
            <polygon points={points([...band.upper, ...band.lower.toReversed()])} fill={color.lime} fillOpacity={0.16} />
            {[band.upper, band.lower].map((edge, index) => <polyline key={index} points={points(edge)}
              fill="none" stroke={color.lime} strokeDasharray="2 3" />)}
          </>}
          {limits.map(({ name, value, vertical }) => <line key={name}
            x1={x(vertical ? value : xRange[0])} x2={x(vertical ? value : xRange[1])}
            y1={y(vertical ? yRange[0] : value)} y2={y(vertical ? yRange[1] : value)}
            stroke={color.amber} strokeWidth={2} strokeDasharray={limitDash} />)}
          {lines.map(({ name, data, tone = color.lime, dash = estimateDash, marker }) => <React.Fragment key={name}>
            {data.length > 1 && <polyline points={points(data)} fill="none"
              stroke={tone} strokeDasharray={dash} strokeWidth={2.2} />}
            {marker && <circle cx={x(marker[0])} cy={y(marker[1])} r={4} fill={tone} stroke="var(--text)" />}
          </React.Fragment>)}
        </>;
      }}
    </Axes>
    <Legend items={[
      ...lines.map(({ name, tone = color.lime }) => [name, tone]),
      ...limits.map(({ name }) => [name, color.amber]),
      ...(band ? [[band.label, color.lime]] : []),
      ...(intervals.length ? [['Eclipse intervals', color.blue]] : []),
    ]} />
  </>;
}

export function BudgetBars({ label, bars, limit, max, unit, limitLabel }) {
  const longest = Math.max(max, limit, ...bars.map(bar => bar.parts.reduce((sum, part) => sum + part.value, 0)));
  const left = 22;
  const right = 410;
  const position = value => left + (right - left) * value / longest;
  const height = 58 + 52 * bars.length;
  const limitX = position(limit);
  return <figure className="lab-figure extra-plot">
    <svg viewBox={'0 0 432 ' + height} role="img" aria-label={label}>
      {bars.map(({ name, parts }, index) => {
        const y = 37 + index * 52;
        let start = 0;
        return <g key={name}>
          <text x={left} y={y - 5}>{name}</text>
          {parts.map(({ key, value, tone, estimate }) => {
            const x = position(start);
            start += value;
            return <rect key={key} x={x} y={y} width={position(start) - x} height="18"
              fill={tone} fillOpacity={estimate ? 0.18 : 0.66}
              stroke={tone} strokeDasharray={estimate ? '4 3' : undefined} />;
          })}
          <text x={right} y={y + 34} textAnchor="end">{fixed(start, 1)} {unit}</text>
        </g>;
      })}
      <line x1={limitX} x2={limitX} y1="20" y2={height - 35} stroke={color.amber} strokeWidth="2" strokeDasharray={limitDash} />
      <text x={left} y={height - 5}>{limitLabel}</text>
    </svg>
  </figure>;
}

export function eclipseIntervals(periodMin, sunMin, orbits) {
  if (sunMin === periodMin) return [];
  return Array.from({ length: orbits }, (_, index) => [index * periodMin + sunMin, (index + 1) * periodMin]);
}
