import React, { useId } from 'react';
import { Axes, Legend, Metrics, color } from './PlotKit.jsx';
import { LabInstrument, PlaybackBar } from './LabBench.jsx';
import { HaloLabel } from './FigureKit.jsx';
import './apparatus.css';

export { usePlayhead } from './LabBench.jsx';

/** Theme-aware tones shared by the apparatus drawings, plots and badges. */
export const tone = {
  ...color,
  violet: 'var(--chart-violet)',
  cyan: 'var(--chart-cyan)',
  ink: 'var(--lab-ink, var(--text))',
  muted: 'var(--lab-muted, var(--muted))',
  success: 'var(--lab-success, var(--green))',
  danger: 'var(--lab-danger, var(--danger))',
  signal: 'var(--lab-signal, var(--chart-warning))',
  plot: 'var(--lab-plot, var(--plot))',
  card: 'var(--lab-card, var(--surface-muted))',
  axis: 'var(--lab-axis, var(--chart-axis))',
  grid: 'var(--lab-grid, var(--chart-grid))',
};

const dashes = { solid: undefined, dashed: '7 4', dotted: '2 3', dashdot: '8 3 2 3' };

/** Haloed SVG label with the course's legible default size. */
export function Label({ x, y, anchor = 'middle', size = 14, weight = 600, fill = tone.ink, mono = false, children }) {
  return <HaloLabel x={x} y={y} anchor={anchor} size={size} weight={weight} fill={fill} mono={mono} halo={tone.plot}>
    {children}
  </HaloLabel>;
}

/**
 * Benchtop frame: the apparatus and chart first, then controls, readouts and
 * the plain-language takeaway with the model limits.
 */
export function Bench({ children, controls, metrics, takeaway, notes }) {
  return <LabInstrument className="apparatus-lab">
    {children}
    <div className="apparatus-controls">{controls}</div>
    <Metrics items={metrics} />
    <div className="apparatus-notes">
      {takeaway && <p className="lab-caption apparatus-takeaway">{takeaway}</p>}
      <p className="lab-caption">{notes}</p>
    </div>
  </LabInstrument>;
}

/** Fixed-aspect apparatus drawing that scales with its stage. */
export function Schematic({ width = 400, height = 250, label, children }) {
  return <svg className="apparatus-schematic" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>
    {children}
  </svg>;
}

export function Select({ name, value, onChange, choices }) {
  return <label className="lab-control apparatus-select">
    <span>{name}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {choices.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
    </select>
  </label>;
}

/** Round axis limits outwards to a 1–2–2.5–5 step. */
export function niceScale(min, max, count = 5) {
  let lo = Number.isFinite(min) ? min : 0;
  let hi = Number.isFinite(max) ? max : 1;
  if (!(hi > lo)) hi = lo + 1;
  const raw = (hi - lo) / Math.max(1, count);
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const normal = raw / magnitude;
  const step = (normal <= 1 ? 1 : normal <= 2 ? 2 : normal <= 2.5 ? 2.5 : normal <= 5 ? 5 : 10) * magnitude;
  const text = String(Number(step.toPrecision(10)));
  const digits = text.includes('.') ? text.length - text.indexOf('.') - 1 : 0;
  lo = Math.floor(lo / step + 1e-9) * step;
  hi = Math.ceil(hi / step - 1e-9) * step;
  const ticks = [];
  for (let value = lo; value <= hi + step / 2; value += step) ticks.push(Number(value.toFixed(digits)) || 0);
  return { domain: [ticks[0], ticks.at(-1)], ticks };
}

export function sampleCurve(start, end, ordinate, intervals = 160) {
  return Array.from({ length: intervals + 1 }, (_, index) => {
    const x = start + (end - start) * index / intervals;
    return [x, ordinate(x)];
  });
}

/**
 * Line chart on container-fitted axes. Each line has a dash pattern as well as a colour,
 * limits are dash-dot guides and markers carry a surface ring so they read on any curve.
 */
export function Trace({
  label, xLabel, yLabel, xRange, yRange, xTicks, compactXTicks, yTicks, lines = [], markers = [], limits = [],
  spans = [], cursor, overlay, height = 270, extraLegend = [],
}) {
  const clip = useId().replace(/:/g, '');
  const legend = [
    ...lines.filter(line => line.name).map(({ name, tone: stroke = tone.blue, pattern = 'solid' }) => [name, stroke, pattern]),
    ...spans.filter(span => span.name).map(({ name, tone: fill = tone.amber }) => [name, fill, 'band']),
    ...limits.filter(limit => limit.name).map(({ name, tone: stroke = tone.amber, pattern = 'dashdot' }) => [name, stroke, pattern]),
    ...markers.filter(marker => marker.name).map(({ name, tone: fill = tone.amber }) => [name, fill, 'marker']),
    ...extraLegend,
  ];
  return <>
    <Axes label={label} xLabel={xLabel} yUnit={yLabel} xDomain={xRange} yDomain={yRange} xTicks={xTicks}
      compactXTicks={compactXTicks} yTicks={yTicks} fitContainer height={height}>
      {(x, y, top, bottom, left, right) => {
        const points = rows => rows.filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b))
          .map(([a, b]) => x(a).toFixed(1) + ',' + y(b).toFixed(1)).join(' ');
        const clampY = value => Math.max(top, Math.min(bottom, y(value)));
        const clampX = value => Math.max(left, Math.min(right, x(value)));
        return <>
          <defs>
            <clipPath id={clip}><rect x={left} y={top - 3} width={right - left} height={bottom - top + 6} /></clipPath>
          </defs>
          {spans.map(({ from, to, tone: fill = tone.amber }, index) => <rect key={'s' + index} className="apparatus-shade"
            x={clampX(from)} y={top} width={Math.max(0, clampX(to) - clampX(from))} height={bottom - top} fill={fill} />)}
          <g clipPath={`url(#${clip})`}>
            {limits.map(({ name, value, vertical, tone: stroke = tone.amber, pattern = 'dashdot' }, index) => <line
              key={(name ?? '') + index}
              x1={vertical ? x(value) : left} x2={vertical ? x(value) : right}
              y1={vertical ? top : y(value)} y2={vertical ? bottom : y(value)}
              stroke={stroke} strokeWidth="1.8" strokeDasharray={dashes[pattern]} />)}
            {lines.map(({ name, data, tone: stroke = tone.blue, pattern = 'solid', width = 2.6, fill }, index) => <g key={(name ?? '') + index}>
              {fill && data.length > 1 && <polygon className="apparatus-band"
                points={points([[data[0][0], fill.base], ...data, [data.at(-1)[0], fill.base]])} fill={stroke} />}
              {data.length > 1 && <polyline points={points(data)} fill="none" stroke={stroke} strokeWidth={width}
                strokeDasharray={dashes[pattern]} strokeLinejoin="round" strokeLinecap="round" />}
            </g>)}
          </g>
          {Number.isFinite(cursor) && <line x1={clampX(cursor)} x2={clampX(cursor)} y1={top} y2={bottom}
            stroke={tone.ink} strokeOpacity="0.5" strokeWidth="1.25" strokeDasharray="4 3" />}
          {overlay?.(x, y, { top, bottom, left, right })}
          {markers.filter(({ at }) => at && Number.isFinite(at[0]) && Number.isFinite(at[1])).map(({ at, tone: fill = tone.amber, r = 5.5 }, index) =>
            <circle key={'m' + index} cx={clampX(at[0])} cy={clampY(at[1])} r={r} fill={fill} stroke={tone.plot} strokeWidth="2" />)}
        </>;
      }}
    </Axes>
    {legend.length > 0 && <div className="apparatus-legend"><Legend items={legend} /></div>}
  </>;
}

/** Stage foot with the shared playback controls. */
export function Playback({ playhead, readout, stepLabel }) {
  return <div className="apparatus-stage-foot">
    <PlaybackBar playing={playhead.playing} onTogglePlay={playhead.toggle} onStep={playhead.step}
      onReset={playhead.reset} readout={readout} stepLabel={stepLabel} disabled={playhead.disabled} />
  </div>;
}
