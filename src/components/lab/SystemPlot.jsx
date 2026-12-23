import React, { useLayoutEffect, useRef, useState } from 'react';
import { scrollHorizontally } from '../scroll-horizontal.js';
import { LabInstrument } from './LabBench.jsx';
import { color } from './PlotKit.jsx';
import './system-plot.css';

// Plot tones: primary paths and supply, demand and passive references, cautions and limits, failures and losses.
export const wave = `var(--lab-wave, ${color.blue})`;
export const secondary = `var(--lab-secondary, ${color.teal})`;
export const signal = `var(--lab-signal, ${color.amber})`;
export const danger = `var(--lab-danger, ${color.rose})`;
export const violet = 'var(--lab-violet, var(--chart-violet))';
export const success = 'var(--lab-success, var(--green))';
export const ink = 'var(--lab-ink, var(--text))';
export const muted = 'var(--lab-muted, var(--muted))';
export const axis = 'var(--lab-axis, var(--chart-axis))';
export const grid = 'var(--lab-grid, var(--chart-grid))';
export const plotFill = 'var(--lab-plot, var(--plot))';
export const cardFill = 'var(--lab-card, var(--surface-muted))';

export function SystemLab({ children }) {
  return <LabInstrument className="system-lab">{children}</LabInstrument>;
}

export function Select({ name, value, options, onChange }) {
  return <label className="lab-control extra-control">
    <span>{name}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
    </select>
  </label>;
}

export function Takeaway({ children }) {
  return <p className="system-takeaway">{children}</p>;
}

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

/** SVG drawn in CSS pixels: `children(width, height)` lays out for the measured width. */
export function SectionPlot({ label, height = 220, minWidth = 260, children }) {
  const [ref, measured] = useMeasuredWidth();
  const width = Math.max(minWidth, measured);
  const plotHeight = Math.round(typeof height === 'function' ? height(width) : height);
  return <figure ref={ref} className="lab-figure extra-plot fit-axes system-plot">
    <svg viewBox={`0 0 ${width} ${plotHeight}`} role="img" aria-label={label}>
      {children(width, plotHeight)}
    </svg>
  </figure>;
}

/** Haloed label; tone, size and weight are inline so plot defaults never override them. */
export function T({ x, y, anchor = 'start', tone, size, weight, children, ...rest }) {
  return <text x={x} y={y} textAnchor={anchor} style={{ fill: tone, fontSize: size, fontWeight: weight }} {...rest}>{children}</text>;
}

export const textWidth = (text, size = 12) => String(text).length * size * 0.6;

/** Linear or base-10 log scale from a domain onto a pixel range. */
function scale([d0, d1], [r0, r1], log = false) {
  const f = log ? Math.log10 : value => value;
  const a = f(d0);
  const b = f(d1);
  return value => r0 + (f(Math.max(log ? 1e-12 : -Infinity, value)) - a) * (r1 - r0) / (b - a);
}

/**
 * Plot frame inside a SectionPlot: grid, ticks and unit labels.
 * Returns the frame elements and the scales so the caller draws data on top.
 */
export function chartFrame({ width, height, x, y, left = 50, right = 14, top = 24, bottom = 40 }) {
  const box = { left, right: width - right, top, bottom: height - bottom };
  const sx = scale(x.domain, [box.left, box.right], x.log);
  const sy = scale(y.domain, [box.bottom, box.top], y.log);
  const frame = <g>
    {y.ticks.map(([value, text]) => <g key={'y' + value}>
      <line x1={box.left} x2={box.right} y1={sy(value)} y2={sy(value)} stroke={grid} />
      <T x={box.left - 6} y={sy(value) + 4} anchor="end">{text}</T>
    </g>)}
    {x.ticks.map(([value, text], index) => <g key={'x' + value}>
      <line x1={sx(value)} x2={sx(value)} y1={box.top} y2={box.bottom} stroke={grid} />
      <T x={sx(value)} y={box.bottom + 20}
        anchor={index === 0 && sx(value) - textWidth(text) / 2 < 2 ? 'start' : index === x.ticks.length - 1 && sx(value) + textWidth(text) / 2 > width - 2 ? 'end' : 'middle'}>{text}</T>
    </g>)}
    <path d={`M${box.left} ${box.top}V${box.bottom}H${box.right}`} fill="none" stroke={axis} />
    <T x={box.left} y={box.top - 10} tone={ink} weight={600}>{y.title}</T>
    <T x={(box.left + box.right) / 2} y={height - 6} anchor="middle" tone={ink} weight={600}>{x.title}</T>
  </g>;
  return { frame, sx, sy, box };
}

export function Ledger({ label, columns, rows }) {
  return <details className="system-ledger">
    <summary>{label}</summary>
    <div className="system-table-scroll" role="region" aria-label={label} tabIndex={0} onKeyDown={scrollHorizontally}>
      <table>
        <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>{rows.map(([first, ...rest], index) => <tr key={index}>
          <th scope="row">{first}</th>
          {rest.map((value, col) => <td key={col}>{value}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
  </details>;
}
