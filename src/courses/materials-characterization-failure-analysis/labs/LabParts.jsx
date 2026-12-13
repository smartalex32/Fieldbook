import React from 'react';
import { Axes, Legend, Metrics } from '../../../components/lab/PlotKit.jsx';
import { LabInstrument, PlaybackBar, PlotStage, StagePair } from '../../../components/lab/LabBench.jsx';
import { Arrow, Dimension, HaloLabel, svgColors } from '../../../components/lab/FigureKit.jsx';
import { revealFocusedTable } from '../../../components/lab/reveal-focused-table.js';
import { scrollHorizontally } from '../../../components/scroll-horizontal.js';
import './characterization-labs.css';

export { Arrow, Dimension, HaloLabel, PlaybackBar, PlotStage, StagePair as DualStage };

export const primary = 'var(--chart-primary)';
export const secondary = 'var(--chart-secondary)';
export const muted = 'var(--muted)';
export const warning = 'var(--chart-warning)';
export const number = (value, places = 2) => value == null ? 'Unavailable' : Number(value.toFixed(places)).toString();

/** Theme-aware tones for instrument and specimen drawings on the plot surface. */
export const tone = {
  ...svgColors,
  ink: 'var(--lab-ink, var(--text))',
  muted: 'var(--lab-muted, var(--muted))',
  plot: 'var(--lab-plot, var(--plot))',
  card: 'var(--lab-card, var(--surface-muted))',
  axis: 'var(--lab-axis, var(--chart-axis))',
  signal: 'var(--lab-signal-ink, var(--chart-warning))',
  success: 'var(--lab-success, var(--green))',
  danger: 'var(--lab-danger, var(--danger))',
};

export function Select({ label, value, change, choices }) {
  return <label className="lab-control characterization-select"><span>{label}</span>
    <select value={value} onChange={event => change(event.target.value)}>
      {choices.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
    </select>
  </label>;
}

/** Benchtop frame: visual stages first, then controls, readouts, status, interpretation and exact values. */
export function Lab({ controls, metrics, status, headers, rows, interpretation, children }) {
  return <LabInstrument className="characterization-lab">
    {children}
    <div className="characterization-controls">{controls}</div>
    <Metrics items={metrics} />
    {status && <p className="characterization-status" role="status">{status}</p>}
    <p className="lab-caption characterization-note">{interpretation}</p>
    <details className="characterization-details">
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
  </LabInstrument>;
}

/** Fixed-aspect instrument or specimen drawing; labels use halos matched to the plot surface. */
export function Schematic({ width = 360, height = 280, label, children }) {
  return <svg className="characterization-schematic" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>
    {children}
  </svg>;
}

export function Text({ x, y, anchor = 'middle', size = 13.5, weight = 600, fill = tone.ink, mono = false, halo = tone.plot, children }) {
  return <HaloLabel x={x} y={y} anchor={anchor} size={size} weight={weight} fill={fill} mono={mono} halo={halo}>{children}</HaloLabel>;
}

/** Plot annotation that keeps its own colour inside PlotKit axes, where CSS otherwise mutes text. */
export function Tag({ x, y, anchor = 'middle', fill = tone.ink, size = 11.5, weight = 600, children }) {
  return <text x={x} y={y} textAnchor={anchor} className="characterization-tag" style={{ fill, fontSize: size, fontWeight: weight }}>{children}</text>;
}

const linePattern = { predicted: '7 4', limit: '8 3 2 3', recorded: undefined, reference: '2 3' };
const legendPattern = { predicted: 'dashed', limit: 'dashdot', recorded: 'solid', reference: 'dotted' };

/**
 * Container-fitted plot with a horizontal unit label. Recorded series show their readings as dots;
 * `children(x, y, top, bottom, left, right)` draws overlays on the same axes.
 */
export function Plot({ axes, series = [], caption, legend, height = 250, children }) {
  const { yLabel, ...rest } = axes;
  const items = legend ?? series.filter(item => item.legend !== false).map(({ name, tone: stroke = primary, kind = 'recorded' }) =>
    [name, stroke, legendPattern[kind]]);
  return <div className="characterization-plot">
    <Axes {...rest} yUnit={yLabel} fitContainer height={height}>{(x, y, top, bottom, left, right) => <>
      {series.map(({ name, values, tone: stroke = primary, kind = 'recorded', opacity = 1 }) => <g key={name} opacity={opacity}>
        <polyline points={values.map(([vx, vy]) => x(vx).toFixed(1) + ',' + y(vy).toFixed(1)).join(' ')} fill="none"
          stroke={stroke} strokeWidth={2.4} strokeLinejoin="round" strokeDasharray={linePattern[kind]} />
        {kind === 'recorded' && values.map(([vx, vy]) => <circle key={vx} cx={x(vx)} cy={y(vy)} r="3.4" fill={stroke} />)}
      </g>)}
      {children?.(x, y, top, bottom, left, right)}
    </>}</Axes>
    {items.length > 0 && <div className="characterization-legend"><Legend items={items} /></div>}
    {caption && <p className="lab-caption characterization-plot-caption">{caption}</p>}
  </div>;
}

export { usePlayhead } from '../../../components/lab/LabBench.jsx';

/** Linear interpolation through [x, y] pairs sorted by x. */
export function interpolate(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let index = 1; index < points.length; index++) {
    const [x1, y1] = points[index];
    if (x <= x1) {
      const [x0, y0] = points[index - 1];
      return y0 + (y1 - y0) * (x - x0) / (x1 - x0 || 1);
    }
  }
  return points.at(-1)[1];
}

/** Deterministic pseudo-random value in [0, 1) so drawn specimens stay put between renders. */
export function hash(index, salt = 0) {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
  return value - Math.floor(value);
}
