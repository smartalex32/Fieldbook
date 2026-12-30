import React from 'react';
import { Legend, Metrics } from '../../../components/lab/PlotKit.jsx';
import { LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Arrow, HaloLabel } from '../../../components/lab/FigureKit.jsx';
import './optimization-labs.css';

export { Arrow };

export const plotHalo = 'var(--lab-plot, var(--plot))';

/** Mathematical object first, then the live reading, grouped controls and the values that check it. */
export function OptLab({ formula, status, tone, caption, legend, finding, controls, metrics, after, children }) {
  return <LabInstrument className="opt-lab">
    <PlotStage formula={formula} status={status} tone={tone} captionLeft={caption}>
      {children}
      {legend && <Legend items={legend.filter(([, , sample]) => !React.isValidElement(sample))} />}
      {legend?.some(([, , sample]) => React.isValidElement(sample)) && <div className="extra-legend">
        {legend.map(([name, , sample]) => React.isValidElement(sample) && <span key={name}>
          <svg className="extra-legend-swatch" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">{sample}</svg>
          {name}
        </span>)}
      </div>}
    </PlotStage>
    <p className="opt-finding" aria-live="polite" aria-atomic="true">{finding}</p>
    <div className="opt-controls">{controls}</div>
    <Metrics items={metrics} />
    {after}
  </LabInstrument>;
}

/** Direct plot label. Inline style wins over the shared muted plot text so tone and size hold in both themes. */
export function Tag({ x, y, anchor = 'middle', tone = 'var(--text)', size = 12, weight = 650, children }) {
  return <HaloLabel className="opt-tag" x={x} y={y} anchor={anchor} weight={weight} halo={plotHalo} strokeWidth={5}
    style={{ fill: tone, fontSize: size, fontFamily: 'var(--font-sans)', fontVariantNumeric: 'tabular-nums' }}>
    {children}
  </HaloLabel>;
}

/** Clip the line a·x + b·y = c to a rectangular window and return its two end points. */
export function clipLine(a, b, c, [x0, x1], [y0, y1]) {
  const points = [];
  if (b !== 0) for (const x of [x0, x1]) points.push([x, (c - a * x) / b]);
  if (a !== 0) for (const y of [y0, y1]) points.push([(c - b * y) / a, y]);
  const inside = points.filter(([x, y]) => x >= x0 - 1e-9 && x <= x1 + 1e-9 && y >= y0 - 1e-9 && y <= y1 + 1e-9);
  const unique = inside.filter(([x, y], i) => inside.findIndex(([u, v]) => Math.hypot(x - u, y - v) < 1e-9) === i);
  return unique.length >= 2 ? [unique[0], unique.at(-1)] : null;
}

/** Up to two decimals without trailing zeros, with a typographic minus. */
export function num(value, digits = 2) {
  const text = Number(value.toFixed(digits)).toString();
  return (Object.is(Number(text), -0) ? '0' : text).replace('-', '−');
}

/** Allocate optional annotations within a plot, in reading priority order.
 * A crowded mark still has its shape, legend and exact numerical readout. */
export function plotLabels(left, right, top, bottom, marks = [], segments = []) {
  const occupied = marks.map(([x, y]) => ({ start: x - 9, end: x + 9, y: y + 4 }));
  // Leave a gap around the entire line, including the space between its endpoints.
  for (const [[x0, y0], [x1, y1]] of segments) {
    const count = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6));
    for (let i = 0; i <= count; i++) {
      const x = x0 + i * (x1 - x0) / count;
      occupied.push({ start: x - 4, end: x + 4, y: y0 + i * (y1 - y0) / count + 4, gap: 11 });
    }
  }
  return (text, candidates) => {
    const width = String(text).length * 7.5 + 4;
    for (const [x, y, anchor = 'middle'] of candidates) {
      const start = x - (anchor === 'start' ? 0 : anchor === 'end' ? width : width / 2);
      const end = start + width;
      if (start < left || end > right || y - 13 < top || y + 4 > bottom) continue;
      if (occupied.some(label => start < label.end && end > label.start && Math.abs(y - label.y) < (label.gap ?? 17))) continue;
      occupied.push({ start, end, y });
      return { x, y, anchor };
    }
    return null;
  };
}
