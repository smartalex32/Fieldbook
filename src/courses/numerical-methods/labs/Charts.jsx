import React from 'react';
import { ControlGroup, LabInstrument } from '../../../components/lab/LabBench.jsx';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { HaloLabel } from '../../../components/lab/FigureKit.jsx';
import { tone } from '../../../components/lab/Apparatus.jsx';

export { tone };

// Keep annotation colours tied to the plotted series even inside the axes' tick styles.
export function Label({ fill = tone.ink, ...props }) {
  return <HaloLabel {...props} halo={tone.plot} style={{ fill }} />;
}

/** Log₁₀ magnitude with zero and anything at or below 10⁻¹⁶ held on the display floor. */
export const FLOOR = -16;
export const logError = (value, floor = FLOOR) => Math.max(floor, Math.log10(value));

const dashes = { solid: undefined, dashed: '7 4', dotted: '2 3', dashdot: '8 3 2 3' };

/** Marker shapes give every series a second cue besides colour. */
export function Shape({ x, y, shape = 'circle', color = tone.blue, size = 5, hollow = false, strokeWidth = 1.8 }) {
  const fill = hollow ? tone.plot : color;
  const stroke = hollow ? color : tone.plot;
  const common = { fill, stroke, strokeWidth: hollow ? strokeWidth : 1.4 };
  if (shape === 'square') return <rect x={x - size * 0.9} y={y - size * 0.9} width={size * 1.8} height={size * 1.8} {...common} />;
  if (shape === 'triangle') {
    const s = size * 1.2;
    return <path d={`M${x} ${y - s}L${x + s * 0.95} ${y + s * 0.7}L${x - s * 0.95} ${y + s * 0.7}Z`} {...common} />;
  }
  if (shape === 'diamond') {
    const s = size * 1.25;
    return <path d={`M${x} ${y - s}L${x + s} ${y}L${x} ${y + s}L${x - s} ${y}Z`} {...common} />;
  }
  return <circle cx={x} cy={y} r={size} {...common} />;
}

/** Legend swatches that repeat each series' colour, dash pattern and marker shape. */
export function Key({ items, label }) {
  return <div className="apparatus-legend">
    <div className="extra-legend" role="list" aria-label={label}>
      {items.filter(Boolean).map(({ label: name, color = tone.blue, pattern, shape, hollow, band }) => <span key={name} role="listitem">
        <svg className="extra-legend-swatch" width="28" height="12" viewBox="0 0 28 12" aria-hidden="true">
          {band && <rect x="1" y="1.5" width="26" height="9" rx="2" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="1" />}
          {pattern && <line x1="1" y1="6" x2="27" y2="6" stroke={color} strokeWidth="2.2" strokeDasharray={dashes[pattern]} strokeLinecap="round" />}
          {shape && <Shape x={14} y={6} shape={shape} color={color} size={3.6} hollow={hollow} strokeWidth={1.4} />}
        </svg>
        {name}
      </span>)}
    </div>
  </div>;
}

/** Edge arrow for a value beyond the displayed range, with its true value as text. */
export function OffScale({ x, y, dir = 'up', color = tone.ink, label, anchor = 'middle', dx = 0, dy }) {
  const s = 6;
  const heads = {
    up: `M${x - s} ${y + s}L${x} ${y - s * 0.4}L${x + s} ${y + s}Z`,
    down: `M${x - s} ${y - s}L${x} ${y + s * 0.4}L${x + s} ${y - s}Z`,
    right: `M${x - s} ${y - s}L${x + s * 0.4} ${y}L${x - s} ${y + s}Z`,
    left: `M${x + s} ${y - s}L${x - s * 0.4} ${y}L${x + s} ${y + s}Z`,
  };
  const offset = dy ?? (dir === 'up' ? 20 : dir === 'down' ? -12 : 4);
  return <g>
    <path d={heads[dir]} fill={color} stroke={tone.plot} strokeWidth="1.2" />
    {label && <Label x={x + dx} y={y + offset} anchor={anchor} size={12} fill={color} mono>{label}</Label>}
  </g>;
}

/** Clip a data-space segment to a rectangle (Liang–Barsky). Returns null when nothing is visible. */
export function clipSegment([x1, y1], [x2, y2], [xmin, xmax], [ymin, ymax]) {
  let t0 = 0;
  let t1 = 1;
  const dx = x2 - x1;
  const dy = y2 - y1;
  for (const [p, q] of [[-dx, x1 - xmin], [dx, xmax - x1], [-dy, y1 - ymin], [dy, ymax - y1]]) {
    if (p === 0) {
      if (q < 0) return null;
    } else {
      const r = q / p;
      if (p < 0) t0 = Math.max(t0, r);
      else t1 = Math.min(t1, r);
    }
  }
  if (t0 > t1) return null;
  return [[x1 + t0 * dx, y1 + t0 * dy], [x1 + t1 * dx, y1 + t1 * dy], t1 < 1];
}

/** Horizontal display floor drawn on a log axis. */
export function Floor({ x, y, left, right, value = FLOOR, text = 'display floor 10⁻¹⁶' }) {
  return <g>
    <line x1={left} x2={right} y1={y(value)} y2={y(value)} stroke={tone.muted} strokeWidth="1.4" strokeDasharray="2 3" />
    <Label x={right - 4} y={y(value) - 6} anchor="end" size={11.5} weight={550} fill={tone.muted} mono>{text}</Label>
  </g>;
}

/** Subject first, then grouped controls, readouts and a state-driven explanation. */
export function NumericLab({ children, controls, metrics, takeaway, notes }) {
  return <LabInstrument className="apparatus-lab numerical-lab">
    {children}
    <div className="lab-controls numerical-controls">
      {controls.map(([title, content]) => <ControlGroup key={title} title={title}>{content}</ControlGroup>)}
    </div>
    <Metrics items={metrics} />
    <div className="apparatus-notes">
      <p className="lab-caption apparatus-takeaway" aria-live="polite">{takeaway}</p>
      <p className="lab-caption">{notes}</p>
    </div>
  </LabInstrument>;
}

/** Compact scientific notation for labels and readouts. */
export const sci = (value, digits = 2) => value === 0 ? '0' : value.toExponential(digits);
