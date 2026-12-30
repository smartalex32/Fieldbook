import React, { useRef, useState } from 'react';
import { Axes } from '../../../components/lab/PlotKit.jsx';
import { LabInstrument, PlaybackBar, PlotStage, usePlayback } from '../../../components/lab/LabBench.jsx';
import { Arrow, HaloLabel, svgColors } from '../../../components/lab/FigureKit.jsx';
import { revealFocusedTable } from '../../../components/lab/reveal-focused-table.js';
import { scrollHorizontally } from '../../../components/scroll-horizontal.js';
import './cfd-labs.css';

export { Arrow, PlaybackBar, PlotStage, svgColors };

export const seriesStyles = {
  reference: { stroke: 'var(--chart-secondary)' },
  model: { stroke: 'var(--chart-primary)', strokeDasharray: '6 4' },
  secondary: { stroke: 'var(--chart-violet)', strokeDasharray: '2 3' },
  alternate: { stroke: 'var(--chart-blue)', strokeDasharray: '10 3' },
  limit: { stroke: 'var(--chart-warning)', strokeDasharray: '8 3 2 3' },
};

export const ink = {
  fluid: 'var(--chart-blue)',
  reference: 'var(--chart-secondary)',
  model: 'var(--chart-primary)',
  tracer: 'var(--chart-violet)',
  limit: 'var(--chart-warning)',
  suction: 'var(--chart-rose)',
  wall: 'var(--lab-axis, var(--chart-axis))',
  text: 'var(--lab-ink, var(--text))',
  muted: 'var(--lab-muted, var(--muted))',
  plot: 'var(--lab-plot, var(--plot))',
  surface: 'var(--surface)',
};

export const samples = (start, end, count) =>
  Array.from({ length: count }, (_, i) => start + (end - start) * i / (count - 1));

/** Benchtop frame shared by every CFD lab. The class keeps the course status and table styles. */
export function CfdLab({ children }) {
  return <LabInstrument className="cfd-lab">{children}</LabInstrument>;
}

export { StagePair as DualStage } from '../../../components/lab/LabBench.jsx';

/** Container-fitted axes: one SVG unit per CSS pixel, so text stays legible at 320 px. */
export function Chart({ yLabel, height = 280, ...props }) {
  return <Axes fitContainer yUnit={yLabel} height={height} {...props} />;
}

/** Fixed-aspect schematic drawn from the same model state as the chart beside it. */
export function Schematic({ label, width = 400, height = 240, children }) {
  return <svg className="cfd-schematic" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>
    {children}
  </svg>;
}

/** Haloed schematic label. Default size keeps 15–16 units per 400 viewBox units. */
export function Tag({ size = 15, weight = 600, fill = ink.text, ...props }) {
  return <HaloLabel size={size} weight={weight} fill={fill} halo={ink.plot} style={{ fontSize: size, fill }} {...props} />;
}

export function PlotLine({ points, x, y, tone = 'reference', name, width = 2.4 }) {
  return <polyline data-series={name} fill="none" strokeWidth={width} vectorEffect="non-scaling-stroke"
    strokeLinejoin="round" {...seriesStyles[tone]} points={points.map(([a, b]) => x(a) + ',' + y(b)).join(' ')} />;
}

export function SeriesKey({ entries }) {
  return <ul className="cfd-series-key">
    {entries.map(([label, tone]) => <li key={label}>
      <svg viewBox="0 0 36 10" width="36" height="10" aria-hidden="true">
        {tone === 'dye' ? <circle cx="18" cy="5" r="4" fill={ink.tracer} />
          : tone === 'diamond' ? <path d="M18 0l5 5 -5 5 -5 -5Z" fill={ink.model} />
          : tone === 'positive' ? <rect x="1" y="1" width="34" height="8" fill={ink.model} />
          : tone === 'negative' || tone === 'hatched' ? <path d="M1 9l7 -8m0 8 7 -8m0 8 7 -8m0 8 7 -8m0 8 6 -7" stroke={tone === 'negative' ? ink.suction : ink.limit} strokeWidth="2" />
          : tone === 'band'
          ? <rect x="1" y="1" width="34" height="8" rx="2" fill="var(--chart-secondary)" fillOpacity="0.24" stroke="var(--chart-secondary)" />
          : tone === 'marker'
            ? <circle cx="18" cy="5" r="4" fill="var(--chart-blue)" />
            : <line x1="1" x2="35" y1="5" y2="5" strokeWidth="2.4" {...seriesStyles[tone]} />}
      </svg>
      {label}
    </li>)}
  </ul>;
}

export function Takeaway({ children }) {
  return <p className="cfd-takeaway"><strong>What to notice.</strong> {children}</p>;
}

export function LabSelect({ name, value, onChange, choices }) {
  return <label className="lab-control">
    <span>{name}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {choices.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
    </select>
  </label>;
}

export function Controls({ children }) {
  return <div className="lab-controls cfd-controls">{children}</div>;
}

/** A paused-by-default clock. Callers own the value so sliders and playback share one state. */
export function useStepper({ value, onChange, min, max, rate, loop = false }) {
  const [playing, setPlaying] = useState(false);
  const current = useRef(value);
  current.current = value;
  usePlayback({
    playing,
    onTick: dt => {
      let next = current.current + dt * rate;
      if (next >= max) {
        if (loop) next = min + (next - max);
        else {
          next = max;
          setPlaying(false);
        }
      }
      current.current = next;
      onChange(next);
    },
  });
  return {
    playing,
    toggle: () => {
      if (!playing && current.current >= max) onChange(min);
      setPlaying(on => !on);
    },
    pause: () => setPlaying(false),
  };
}

export function ExactValues({ label, columns, rows }) {
  return <details className="cfd-readouts">
    <summary>Inspect exact values</summary>
    <div className="cfd-table-scroll" role="region" aria-label={label} tabIndex={0}
      onFocus={revealFocusedTable} onKeyDown={scrollHorizontally}>
      <table>
        <caption>{label}</caption>
        <thead><tr>{columns.map(name => <th key={name} scope="col">{name}</th>)}</tr></thead>
        <tbody>{rows.map(([key, ...values]) => <tr key={key}>
          <th scope="row">{key}</th>{values.map((value, index) => <td key={columns[index + 1]}>{value}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
  </details>;
}

// The data use log coordinates, but the tick labels show the measured quantities.
export function LogChart({ label, xLabel, yLabel, xDomain, yDomain, xTicks, yTicks, children }) {
  const x = v => 64 + 219 * (v - xDomain[0]) / (xDomain[1] - xDomain[0]);
  const y = v => 222 - 182 * (v - yDomain[0]) / (yDomain[1] - yDomain[0]);
  return <Schematic width={310} height={282} label={label}>
    <Tag x={16} y={21} anchor="start">{yLabel}</Tag>
    {yTicks.map(([v, tick]) => <g key={v}>
      <path d={'M64 '+y(v)+'h219'} stroke={ink.wall} opacity=".4"/>
      <Tag x={57} y={y(v)+5} anchor="end">{tick}</Tag>
    </g>)}
    {xTicks.map(([v, tick]) => <g key={v}>
      <path d={'M'+x(v)+' 40V222'} stroke={ink.wall} opacity=".4"/>
      <Tag x={x(v)} y={245}>{tick}</Tag>
    </g>)}
    {children(x,y,40,222)}
    <Tag x={164} y={273}>{xLabel}</Tag>
  </Schematic>;
}
