import React, { useLayoutEffect, useRef, useState } from 'react';
import { scrollHorizontally } from '../../../components/scroll-horizontal.js';
import { revealFocusedTable } from '../../../components/lab/reveal-focused-table.js';
import { LabInstrument } from '../../../components/lab/LabBench.jsx';
import { color } from '../../../components/lab/PlotKit.jsx';
import './operations-labs.css';

// Plot tones: nominal or primary curves, observed tracks, limits and cautions, alarms and losses.
export const wave = `var(--lab-wave, ${color.blue})`;
export const secondary = `var(--lab-secondary, ${color.teal})`;
export const signal = `var(--lab-signal, ${color.amber})`;
export const danger = `var(--lab-danger, ${color.rose})`;
export const violet = 'var(--lab-violet, var(--chart-violet))';
export const ink = 'var(--lab-ink, var(--text))';
export const muted = 'var(--lab-muted, var(--muted))';
export const axis = 'var(--lab-axis, var(--chart-axis))';
export const grid = 'var(--lab-grid, var(--chart-grid))';
export const plotFill = 'var(--lab-plot, var(--plot))';
export const cardFill = 'var(--lab-card, var(--surface-muted))';

/** Course lab frame: the instrument styling plus the synthetic-simulation scope note. */
export function OpsLab({ className, children }) {
  return <LabInstrument className={'ops-lab' + (className ? ' ' + className : '')}>{children}</LabInstrument>;
}

export function Scope({ children }) {
  return <p className="lab-caption ops-scope"><strong>Synthetic teaching simulation.</strong> {children}</p>;
}

export function Controls({ children }) {
  return <div className="ops-controls">{children}</div>;
}

export function Select({ name, options, value, onChange }) {
  return <label className="lab-control extra-control">
    <span>{name}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([id, label]) => <option value={id} key={id}>{label}</option>)}
    </select>
  </label>;
}

export function Ledger({ label, columns, rows }) {
  return <details className="ops-ledger">
    <summary>{label}</summary>
    <div className="ops-table-scroll" tabIndex={0} role="region" aria-label={label}
      onFocus={revealFocusedTable} onKeyDown={scrollHorizontally}>
      <table aria-label={label}>
        <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>{rows.map(([first, ...rest], index) => <tr key={index}>
          <th scope="row">{first}</th>
          {rest.map((value, col) => <td key={col}>{value}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
  </details>;
}

export function trace(points, x, y, readX, readY) {
  return points.map(point => x(readX(point)) + ',' + y(readY(point))).join(' ');
}

/** SVG path data through points in order. */
export function pathThrough(points, x, y, readX, readY) {
  return points.map((point, index) => (index ? 'L' : 'M') + x(readX(point)).toFixed(1) + ' ' + y(readY(point)).toFixed(1)).join('');
}

export function clockTime(seconds) {
  const whole = Math.round(seconds);
  return [Math.floor(whole / 3600), Math.floor(whole / 60) % 60, whole % 60]
    .map(value => String(value).padStart(2, '0')).join(':');
}

/** Width of an element in CSS pixels, kept current with a ResizeObserver. */
export function useMeasuredWidth(fallback = 560) {
  const ref = useRef(null);
  const [width, setWidth] = useState(fallback);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const measure = value => { if (value > 0) setWidth(Math.round(value)); };
    measure(element.clientWidth);
    const observer = new ResizeObserver(([entry]) => measure(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

/**
 * An SVG whose user units match CSS pixels, so 11 px labels stay 11 px at every width.
 * `children(width, height)` draws the content. `height` may depend on the measured width.
 */
export function SectionPlot({ label, height = 210, minWidth = 248, className, children }) {
  const [ref, measured] = useMeasuredWidth();
  const width = Math.max(minWidth, measured);
  const plotHeight = Math.round(typeof height === 'function' ? height(width) : height);
  return <figure ref={ref} className={'lab-figure extra-plot fit-axes ops-plot' + (className ? ' ' + className : '')}>
    <svg viewBox={`0 0 ${width} ${plotHeight}`} role="img" aria-label={label}>
      {children(width, plotHeight)}
    </svg>
  </figure>;
}

/** Haloed SVG label. Tone and weight are inline so stylesheet defaults never override them. */
export function T({ x, y, anchor = 'start', tone, size, weight, baseline, children, ...rest }) {
  return <text x={x} y={y} textAnchor={anchor} dominantBaseline={baseline}
    style={{ fill: tone, fontSize: size, fontWeight: weight }} {...rest}>{children}</text>;
}

/** Approximate rendered width of 11 px IBM Plex Mono text. */
export const textWidth = (text, size = 11) => String(text).length * size * 0.6;

/** Evenly spaced ticks with a 1, 2 or 5 step, at most `count` intervals. */
export function niceTicks(low, high, count = 5) {
  const span = Math.max(1e-9, high - low);
  const raw = span / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map(value => value * power).find(value => value >= raw);
  const first = Math.floor(low / step + 1e-9) * step;
  const last = Math.ceil(high / step - 1e-9) * step;
  const ticks = [];
  for (let value = first; value <= last + step / 2; value += step) ticks.push(Number(value.toFixed(6)));
  return ticks;
}
