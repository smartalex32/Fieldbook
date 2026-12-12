import React, { useEffect, useRef, useState } from 'react';
import { Axes } from '../../../components/lab/PlotKit.jsx';
import { LabInstrument } from '../../../components/lab/LabBench.jsx';
import { revealFocusedTable } from '../../../components/lab/reveal-focused-table.js';
import { scrollHorizontally } from '../../../components/scroll-horizontal.js';
import './views.css';

export { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
export { ChipToggle, PlaybackBar, PlotStage, StatusBanner, usePlayback } from '../../../components/lab/LabBench.jsx';
export { svgColors, HaloLabel, Arrow, Dimension } from '../../../components/lab/FigureKit.jsx';

// Visual first, then the controls that drive it, then the status and readouts it explains.
export function Lab({ visual, controls, status, metrics, children }) {
  return <LabInstrument className="station-lab">
    {visual}
    {controls && <div className="lab-controls station-controls">{controls}</div>}
    {status}
    {metrics}
    {children}
  </LabInstrument>;
}

export function Select({ name, value, onChange, options }) {
  return <label className="lab-control">
    <span>{name}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([id, text]) => <option key={id} value={id}>{text}</option>)}
    </select>
  </label>;
}

export function Plot(props) {
  return <Axes fitContainer {...props} />;
}

// Track a figure's CSS width so hand-built SVG keeps true-size text at every viewport.
export function useMeasuredWidth(fallback = 360, min = 270) {
  const ref = useRef(null);
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    if (!ref.current) return undefined;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) setWidth(Math.round(entry.contentRect.width));
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, Math.max(min, width)];
}

export function ExactValues({ columns, rows, title = 'Inspect exact values' }) {
  return <details className="lab-model-note">
    <summary>{title}</summary>
    <div className="station-values" tabIndex={0} role="region" aria-label={title}
      onFocus={revealFocusedTable} onKeyDown={scrollHorizontally}>
      <table>
        <caption className="visually-hidden">{title}</caption>
        <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>{rows.map(([label, ...values]) => <tr key={label}>
          <th scope="row">{label}</th>
          {values.map((value, index) => <td key={columns[index + 1]}>{value}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
  </details>;
}

export const unit = suffix => value => value + ' ' + suffix;
export const signed = (value, digits = 0) => {
  const rounded = Number(value.toFixed(digits));
  return (rounded > 0 ? '+' : '') + rounded.toFixed(digits);
};
