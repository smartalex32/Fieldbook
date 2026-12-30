import React, { useRef, useState } from 'react';
import { Axes, Legend, Metrics } from '../../../components/lab/PlotKit.jsx';
import { LabInstrument, PlaybackBar, PlotStage, usePlayback } from '../../../components/lab/LabBench.jsx';
import { Arrow, Dimension, HaloLabel, svgColors } from '../../../components/lab/FigureKit.jsx';
import { revealFocusedTable } from '../../../components/lab/reveal-focused-table.js';
import { scrollHorizontally } from '../../../components/scroll-horizontal.js';
import './materials-labs.css';

export { Arrow, Dimension, HaloLabel, PlaybackBar, PlotStage };

export const primary = 'var(--chart-primary)';
export const secondary = 'var(--chart-secondary)';
export const blue = 'var(--chart-blue)';
export const warning = 'var(--chart-warning)';
export const format = (unit, digits = 0) => value => value.toFixed(digits) + ' ' + unit;

/** Theme-aware tones for schematics drawn on the instrument plot surface. */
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

export function Select({ name, value, onChange, options }) {
  return <label className="lab-control materials-select">
    <span>{name}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
    </select>
  </label>;
}

/** Benchtop frame: visual stages first, controls below, then readouts, scope and the exact table. */
export function Lab({ controls, scope, metrics, headers, rows, children }) {
  return <LabInstrument className="materials-lab">
    {children}
    <div className="materials-controls">{controls}</div>
    <Metrics items={metrics} />
    <p className="lab-caption materials-scope">{scope}</p>
    <details className="materials-details">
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
  </LabInstrument>;
}

export { StagePair as DualStage } from '../../../components/lab/LabBench.jsx';

/** Fixed-aspect specimen or instrument drawing. One label unit is about one CSS pixel on a desktop stage. */
export function Schematic({ width = 360, height = 280, label, children }) {
  return <svg className="materials-schematic" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>
    {children}
  </svg>;
}

export function Text({ x, y, anchor = 'middle', size = 13.5, weight = 600, fill = tone.ink, mono = false, halo = tone.plot, children }) {
  return <HaloLabel x={x} y={y} anchor={anchor} size={size} weight={weight} fill={fill} mono={mono} halo={halo}>{children}</HaloLabel>;
}

/** Plot annotation that keeps its own colour inside PlotKit axes, where CSS otherwise mutes text. */
export function Tag({ x, y, anchor = 'start', fill = tone.muted, size = 11.5, weight = 600, children }) {
  return <text x={x} y={y} textAnchor={anchor} className="materials-tag" style={{ fill, fontSize: size, fontWeight: weight }}>{children}</text>;
}

const dashes = { solid: undefined, dashed: '7 4', dotted: '2 3', dashdot: '8 3 2 3' };
const dashName = dash => (dash === 'none' || dash === undefined ? 'solid'
  : dash === '2 3' ? 'dotted' : dash.split(' ').length > 2 ? 'dashdot' : 'dashed');

/**
 * Model curves on container-fitted axes with a horizontal unit label. Selected states are rings
 * that carry `data-point-label` so the chart and the readouts can be checked together.
 */
export function ModelPlot({ axes, series, active = [], band, threshold, overlay, height = 270 }) {
  const description = [axes.label, ...active.map(point => point.label)].join('. ');
  const { yLabel, ...rest } = axes;
  return <>
    <Axes {...rest} yUnit={yLabel} label={description} fitContainer height={height}>
      {(x, y, top, bottom, left, right) => {
        const points = values => values.map(([a, b]) => x(a).toFixed(1) + ',' + y(b).toFixed(1)).join(' ');
        return <>
          {band && <polygon points={points([...band.upper, ...band.lower.toReversed()])}
            fill={primary} fillOpacity={0.14} />}
          {threshold && <>
            <line x1={x(axes.xDomain[0])} x2={x(axes.xDomain[1])}
              y1={y(threshold.value)} y2={y(threshold.value)} stroke={warning} strokeDasharray={dashes.dashdot} strokeWidth={2} />
            {threshold.tag && <Tag x={right - 4} y={y(threshold.value) - 6} anchor="end" fill={tone.signal}>{threshold.tag}</Tag>}
          </>}
          {series.map(({ label, values, tone: stroke, dash = '6 4', width = 2.4 }) => <polyline key={label}
            points={points(values)} fill="none" stroke={stroke} strokeWidth={width} strokeLinejoin="round"
            strokeDasharray={dash === 'none' ? undefined : dash} />)}
          {overlay?.(x, y, top, bottom, left, right)}
          {active.map(point => <circle key={point.label} data-point-label={point.label}
            cx={x(point.x)} cy={Math.max(top, Math.min(bottom, y(point.y)))} r={5.5}
            fill={point.fill ?? 'var(--plot)'} stroke="var(--text)" strokeWidth={2.2} />)}
        </>;
      }}
    </Axes>
    <div className="materials-legend"><Legend items={[
      ...series.map(({ label, tone: stroke, dash = '6 4' }) => [label, stroke, dashName(dash)]),
      ...(band ? [[band.label ?? 'Ideal envelope', primary, 'band']] : []),
      ...(threshold ? [[threshold.label, warning, 'dashdot']] : []),
      ...active.filter(point => point.legend).slice(0, 1).map(point => [point.legend, 'var(--text)', 'open']),
    ]} /></div>
  </>;
}

/**
 * Discrete step-through clock. It starts on the complete still view; Reset returns to the first
 * frame and Play advances one step per interval until the final frame.
 */
export function useStepper(count, { interval = 0.9, initial = count } = {}) {
  const [shown, setShown] = useState(initial);
  const [playing, setPlaying] = useState(false);
  const elapsed = useRef(0);
  const current = useRef(initial);
  const set = value => {
    current.current = value;
    setShown(value);
  };
  usePlayback({
    playing,
    onTick: dt => {
      elapsed.current += dt;
      if (elapsed.current < interval) return;
      elapsed.current = 0;
      const next = current.current + 1;
      set(Math.min(count, next));
      if (next >= count) setPlaying(false);
    },
  });
  return {
    shown: Math.min(shown, count),
    playing,
    toggle: () => {
      if (!playing && current.current >= count) set(0);
      elapsed.current = 0;
      setPlaying(value => !value);
    },
    step: () => {
      setPlaying(false);
      set(current.current >= count ? 0 : current.current + 1);
    },
    reset: () => {
      setPlaying(false);
      set(0);
    },
    complete: () => {
      setPlaying(false);
      set(count);
    },
  };
}

export { usePlayhead } from '../../../components/lab/LabBench.jsx';

/** Deterministic pseudo-random value in [0, 1) so drawn specimens do not jump between renders. */
export function hash(index, salt = 0) {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
  return value - Math.floor(value);
}
