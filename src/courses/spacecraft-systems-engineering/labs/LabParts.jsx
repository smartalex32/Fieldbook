import React, { useEffect, useId, useRef, useState } from 'react';
import { Axes, Legend, Metrics, Slider, color, fixed } from '../../../components/lab/PlotKit.jsx';
import {
  ControlGroup, LabInstrument, PlaybackBar, PlotStage, Segmented, usePlayback,
} from '../../../components/lab/LabBench.jsx';
import { Arrow, Dimension, HaloLabel, svgColors } from '../../../components/lab/FigureKit.jsx';
import { revealFocusedTable } from '../../../components/lab/reveal-focused-table.js';
import { scrollHorizontally } from '../../../components/scroll-horizontal.js';
import './spacecraft-labs.css';

export { Arrow, ControlGroup, Dimension, HaloLabel, Legend, PlaybackBar, PlotStage, Segmented, Slider, color, fixed, svgColors };

/** Theme-aware tones shared by plots, schematics and badges. */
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

export const dashes = { solid: undefined, dashed: '7 4', dotted: '2 3', dashdot: '8 3 2 3' };

export const percent = value => fixed(value * 100, 1) + '%';
export const format = (unit, digits = 0) => value => fixed(value, digits) + ' ' + unit;
export const samplesBetween = (start, end, count = 40) =>
  Array.from({ length: count + 1 }, (_, index) => start + index * (end - start) / count);

function decimals(value) {
  const text = String(Number(Math.abs(value).toPrecision(10)));
  const point = text.indexOf('.');
  return point < 0 ? 0 : text.length - point - 1;
}

/** Round axis limits outwards to a 1–2–2.5–5 step so tick labels never collide or show float noise. */
export function niceScale(min, max, count = 5) {
  let lo = Number.isFinite(min) ? min : 0;
  let hi = Number.isFinite(max) ? max : 1;
  if (!(hi > lo)) hi = lo + 1;
  const raw = (hi - lo) / Math.max(1, count);
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const normal = raw / magnitude;
  const step = (normal <= 1 ? 1 : normal <= 2 ? 2 : normal <= 2.5 ? 2.5 : normal <= 5 ? 5 : 10) * magnitude;
  const digits = decimals(step);
  lo = Math.floor(lo / step + 1e-9) * step;
  hi = Math.ceil(hi / step - 1e-9) * step;
  const ticks = [];
  for (let value = lo; value <= hi + step / 2; value += step) ticks.push(Number(value.toFixed(digits)) || 0);
  return { domain: [ticks[0], ticks.at(-1)], ticks, step, digits };
}

/** Track an element's content width so an SVG can use one viewBox unit per CSS pixel. */
export function useMeasuredWidth(initial = 520) {
  const ref = useRef(null);
  const [width, setWidth] = useState(initial);
  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const observer = new ResizeObserver(([entry]) => {
      const next = Math.round(entry.contentRect.width);
      if (next > 0) setWidth(next);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

/** Playback clock for animated benches. Starts paused so reset and reduced motion stay calm. */
export function usePlayhead({ duration, rate, step, loop = false }) {
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const current = useRef(0);
  const set = value => {
    current.current = value;
    setTime(value);
  };
  usePlayback({
    playing,
    onTick: dt => {
      let next = current.current + dt * rate;
      if (next >= duration) {
        if (loop) next %= duration;
        else {
          next = duration;
          setPlaying(false);
        }
      }
      set(next);
    },
  });
  return {
    time: Math.min(time, duration),
    playing,
    toggle: () => {
      if (!playing && !loop && current.current >= duration) set(0);
      setPlaying(value => !value);
    },
    step: () => {
      setPlaying(false);
      const next = current.current + step;
      set(loop ? next % duration : Math.min(duration, next));
    },
    reset: () => {
      setPlaying(false);
      set(0);
    },
  };
}

export function Select({ name, value, onChange, choices, wide = false }) {
  return <label className={'lab-control spacecraft-select' + (wide ? ' spacecraft-wide' : '')}>
    <span>{name}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {choices.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
    </select>
  </label>;
}

export function DualStage({ children }) {
  return <div className="lab-dual-stage spacecraft-dual">{children}</div>;
}

/** Benchtop frame: visuals first, controls directly below, then telemetry, notes and the exact table. */
export function Lab({ scope, controls, children, metrics, assumptions, headers, rows, tableTitle = 'Inspect exact model values' }) {
  return <LabInstrument className="spacecraft-lab">
    {children}
    <div className="spacecraft-controls">{controls}</div>
    <Metrics items={metrics} />
    <div className="spacecraft-notes">
      <p className="lab-caption">{scope} The numbers are made up for this example.</p>
      <p className="lab-caption">{assumptions}</p>
    </div>
    <details className="spacecraft-details">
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
  </LabInstrument>;
}

/** Fixed-aspect SVG for schematics; text uses haloed labels sized for the dual stage. */
export function Schematic({ width = 320, height = 240, label, children }) {
  return <svg className="spacecraft-schematic" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>
    {children}
  </svg>;
}

/** Plot annotation text that keeps its own colour and size inside PlotKit axes. */
export function Tag({ x, y, anchor = 'start', fill = tone.muted, size = 11, weight = 600, children }) {
  return <text x={x} y={y} textAnchor={anchor} className="spacecraft-tag"
    style={{ fill, fontSize: size, fontWeight: weight }}>{children}</text>;
}

/**
 * Line plot on fitted PlotKit axes. The first model curve is solid; comparison curves carry
 * their own dash so each series stays distinguishable without colour.
 */
export function Trace({
  lines, limits = [], band, intervals = [], intervalLabel = 'Eclipse', spans = [], hBands = [],
  orbits, cursor, overlay, xRange, yRange, xTicks, yTicks, compactXTicks, xLabel, yLabel, label, height = 286,
}) {
  const clip = useId().replace(/:/g, '');
  const legend = [
    ...lines.filter(line => line.name).map(({ name, tone: stroke = tone.blue, pattern = 'solid' }) => [name, stroke, pattern]),
    ...(band ? [[band.label, band.tone ?? tone.lime, 'band']] : []),
    ...hBands.filter(item => item.name).map(item => [item.name, item.tone ?? tone.success, 'band']),
    ...(intervals.length ? [[intervalLabel, tone.blue, 'band']] : []),
    ...spans.filter(span => span.name).map(span => [span.name, span.tone ?? tone.amber, 'band'])
      .filter(([name], index, all) => all.findIndex(item => item[0] === name) === index),
    ...limits.filter(limit => limit.legend !== false).map(({ name, tone: stroke = tone.amber, pattern = 'dashdot' }) => [name, stroke, pattern]),
  ];
  return <>
    <Axes label={label} xLabel={xLabel} yUnit={yLabel} xDomain={xRange} yDomain={yRange}
      xTicks={xTicks} compactXTicks={compactXTicks} yTicks={yTicks} fitContainer height={height + (orbits ? 18 : 0)}
      topBand={orbits ? 50 : 22}>
      {(x, y, top, bottom, left, right) => {
        const points = rows => rows.map(([a, b]) => x(a).toFixed(1) + ',' + y(b).toFixed(1)).join(' ');
        const clampX = value => Math.min(right, Math.max(left, x(value)));
        return <>
          <defs>
            <clipPath id={clip}><rect x={left} y={top - 2} width={right - left} height={bottom - top + 4} /></clipPath>
          </defs>
          {intervals.map(([from, to]) => <rect key={'i' + from} className="spacecraft-shade" x={clampX(from)} y={top}
            height={bottom - top} width={Math.max(0, clampX(to) - clampX(from))} fill={tone.blue} />)}
          {spans.map(({ from, to, tone: fill = tone.amber }, index) => <rect key={'s' + index} className="spacecraft-shade"
            x={clampX(from)} y={top} height={bottom - top} width={Math.max(0, clampX(to) - clampX(from))} fill={fill} />)}
          {hBands.map(({ from, to, tone: fill = tone.success }, index) => {
            const y1 = Math.max(top, Math.min(bottom, y(Math.max(from, to))));
            const y2 = Math.max(top, Math.min(bottom, y(Math.min(from, to))));
            return <g key={'h' + index}>
              <rect className="spacecraft-shade" x={left} width={right - left} y={y1} height={Math.max(1.5, y2 - y1)} fill={fill} />
              <line x1={left} x2={right} y1={y1} y2={y1} stroke={fill} strokeWidth="1" strokeDasharray="3 3" />
              <line x1={left} x2={right} y1={y2} y2={y2} stroke={fill} strokeWidth="1" strokeDasharray="3 3" />
            </g>;
          })}
          {orbits && <OrbitBands x={x} top={top} bottom={bottom} {...orbits} />}
          <g clipPath={`url(#${clip})`}>
            {band && <>
              <polygon className="spacecraft-band" points={points([...band.upper, ...band.lower.toReversed()])} fill={band.tone ?? tone.lime} />
              {[band.upper, band.lower].map((edge, index) => <polyline key={index} points={points(edge)}
                fill="none" stroke={band.tone ?? tone.lime} strokeWidth="1" strokeOpacity="0.7" />)}
            </>}
            {limits.map(({ name, value, vertical, tone: stroke = tone.amber, pattern = 'dashdot' }) => <line key={name}
              x1={x(vertical ? value : xRange[0])} x2={x(vertical ? value : xRange[1])}
              y1={y(vertical ? yRange[0] : value)} y2={y(vertical ? yRange[1] : value)}
              stroke={stroke} strokeWidth={2} strokeDasharray={dashes[pattern]} />)}
            {lines.map(({ name, data, tone: stroke = tone.blue, pattern = 'solid', width = 2.4, opacity = 1 }, index) =>
              data.length > 1 && <polyline key={name ?? index} points={points(data)} fill="none" stroke={stroke}
                strokeOpacity={opacity} strokeDasharray={dashes[pattern]} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" />)}
          </g>
          {overlay?.(x, y, top, bottom, left, right)}
          {Number.isFinite(cursor) && <line x1={x(cursor)} x2={x(cursor)} y1={top} y2={bottom}
            stroke={tone.ink} strokeOpacity="0.55" strokeWidth="1.25" strokeDasharray="4 3" />}
          {lines.map(({ name, marker, tone: fill = tone.blue }, index) => marker && Number.isFinite(marker[1]) &&
            <circle key={'m' + (name ?? index)} cx={x(marker[0])} cy={Math.max(top, Math.min(bottom, y(marker[1])))} r={5}
              fill={fill} stroke={tone.plot} strokeWidth="2" />)}
        </>;
      }}
    </Axes>
    {legend.length > 0 && <div className="spacecraft-legend"><Legend items={legend} /></div>}
  </>;
}

function OrbitBands({ x, top, bottom, periodMin, sunMin, count }) {
  return <g>
    {Array.from({ length: count }, (_, index) => {
      const start = index * periodMin;
      const sunEnd = start + sunMin;
      const end = start + periodMin;
      return <g key={index}>
        {index > 0 && <line x1={x(start)} x2={x(start)} y1={top} y2={bottom} stroke={tone.axis} strokeDasharray="2 3" />}
        <rect x={x(start)} y={bottom - 6} width={Math.max(0, x(sunEnd) - x(start))} height="6" fill={tone.amber} fillOpacity="0.85" />
        <rect x={x(sunEnd)} y={bottom - 6} width={Math.max(0, x(end) - x(sunEnd))} height="6" fill={tone.blue} fillOpacity="0.85" />
        {x(end) - x(start) > 44 && <Tag x={(x(start) + x(end)) / 2} y={top - 26} anchor="middle" fill={tone.ink} size={10.5}>
          {'Orbit ' + (index + 1)}
        </Tag>}
      </g>;
    })}
  </g>;
}

const valueCharWidth = 7.3;

/**
 * Horizontal budget bars on a container-fitted SVG (one viewBox unit per CSS pixel). Values sit
 * outside the plotting region: in a right-hand column when there is room, otherwise on each
 * bar's label row. The limit is drawn only across the bar bands, so it never crosses any text.
 */
export function BudgetBars({ label, bars, limit, max, unit, limitLabel, limitTag, brackets = [], extraLegend = [] }) {
  const [ref, width] = useMeasuredWidth();
  const id = useId().replace(/:/g, '');
  const totals = bars.map(bar => bar.parts.reduce((sum, part) => sum + part.value, 0));
  const texts = bars.map((bar, index) => bar.valueText ?? fixed(totals[index], 1) + ' ' + unit);
  const scale = niceScale(0, Math.max(max ?? 0, limit ?? 0, ...totals), width < 420 ? 4 : 6);
  const valueWidth = Math.ceil(Math.max(...texts.map(text => text.length)) * valueCharWidth) + 16;
  const left = 12;
  const inline = width - valueWidth - 12 - left < 260;
  const right = inline ? width - 14 : width - valueWidth - 12;
  const position = value => left + (right - left) * Math.max(0, value) / scale.domain[1];
  const top = limit === undefined ? 14 : 30;
  // On narrow stages a value that does not fit beside its name takes its own line above the bar.
  // Some systems round each character up to a whole pixel, so allow 8 rather than the measured 7.5.
  const stacked = bars.map(({ name }, index) => inline && (name.length + texts[index].length) * 8 + 20 > width - left);
  const rowHeights = bars.map((_, index) => (brackets.some(item => item.row === index) ? 74 : 54) + (stacked[index] ? 16 : 0));
  const rowTops = rowHeights.map((_, index) => top + rowHeights.slice(0, index).reduce((sum, value) => sum + value, 0));
  const axisY = top + rowHeights.reduce((sum, value) => sum + value, 0) + 2;
  const height = axisY + 36;
  const lastTick = scale.domain[1];
  const lastTickText = inline ? lastTick + ' ' + unit : String(lastTick);
  // The last number carries the unit on narrow stages, so a neighbour it would cover is left out.
  const hidesTick = tick => inline && tick !== 0 && tick !== lastTick
    && position(tick) + String(tick).length * 3.5 + 6 > right - lastTickText.length * 7;
  const limitX = limit === undefined ? null : position(limit);
  const hatched = [...new Set(bars.flatMap(bar => bar.parts.filter(part => part.estimate).map(part => part.tone)))];
  const hatchId = fill => id + '-h' + hatched.indexOf(fill);
  const legend = [];
  for (const bar of bars) {
    for (const part of bar.parts) {
      if (part.label && !legend.some(item => item[0] === part.label)) legend.push([part.label, part.tone, part.outline ? 'dashed' : 'band']);
    }
  }
  for (const bracket of brackets) if (bracket.legend) legend.push([bracket.legend, bracket.tone ?? tone.amber, 'solid']);
  if (limitLabel) legend.push([limitLabel, tone.amber, 'dashdot']);
  legend.push(...extraLegend);
  return <figure ref={ref} className="lab-figure spacecraft-bars">
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>
      <defs>
        {hatched.map(fill => <pattern key={fill} id={hatchId(fill)} width="7" height="7" patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)">
          <rect width="7" height="7" fill={fill} fillOpacity="0.28" />
          <line x1="0" y1="0" x2="0" y2="7" stroke={fill} strokeWidth="3.2" />
        </pattern>)}
      </defs>
      {scale.ticks.map(tick => <g key={tick}>
        <line x1={position(tick)} x2={position(tick)} y1={top - 4} y2={axisY} stroke={tone.grid} />
        {!hidesTick(tick) && <text x={position(tick)} y={axisY + 17} className="spacecraft-tick"
          textAnchor={tick === 0 ? 'start' : inline && tick === lastTick ? 'end' : 'middle'}>
          {tick === lastTick ? lastTickText : tick}
        </text>}
      </g>)}
      <line x1={left} x2={right} y1={axisY} y2={axisY} stroke={tone.axis} />
      {!inline && <text x={width - 12} y={axisY + 17} textAnchor="end" className="spacecraft-tick spacecraft-unit">{unit}</text>}
      {bars.map(({ name, parts, valueTone }, index) => {
        const rowTop = rowTops[index];
        const barY = rowTop + 20 + (stacked[index] ? 16 : 0);
        let start = 0;
        return <g key={name}>
          <HaloLabel x={left} y={rowTop + 13} anchor="start" size={12.5} weight={600} fill={tone.ink} halo={tone.plot}>{name}</HaloLabel>
          {parts.map(({ key, value, tone: fill, estimate, outline }) => {
            const x = position(start);
            start += value;
            const w = Math.max(0, position(start) - x);
            return <rect key={key} x={x} y={barY} width={w} height="22" rx="2"
              fill={outline ? fill : estimate ? `url(#${hatchId(fill)})` : fill}
              fillOpacity={outline ? 0.12 : estimate ? 1 : 0.82}
              stroke={fill} strokeWidth={outline ? 1.6 : 1.2} strokeDasharray={outline ? '5 3' : undefined} />;
          })}
          <text x={width - 12} y={inline ? barY - 7 : barY + 15.5} textAnchor="end" className="spacecraft-value"
            style={{ fill: valueTone ?? tone.ink }}>{texts[index]}</text>
          {brackets.filter(item => item.row === index).map(({ from, to, text, tone: stroke = tone.amber }) => {
            const x1 = position(from);
            const x2 = position(to);
            const y = barY + 30;
            const roomLeft = x1 - left > text.length * 7 + 8;
            return <g key={text}>
              <path d={`M${x1} ${y - 5}V${y}H${x2}V${y - 5}`} fill="none" stroke={stroke} strokeWidth="1.8" />
              <HaloLabel x={roomLeft ? x1 - 6 : x2 + 6} y={y + 4} anchor={roomLeft ? 'end' : 'start'}
                size={11.5} weight={600} mono fill={stroke} halo={tone.plot}>{text}</HaloLabel>
            </g>;
          })}
        </g>;
      })}
      {limitX !== null && <>
        {rowTops.map((rowTop, index) => <line key={rowTop} x1={limitX} x2={limitX}
          y1={rowTop + 16 + (stacked[index] ? 16 : 0)} y2={rowTop + 46 + (stacked[index] ? 16 : 0)}
          stroke={tone.amber} strokeWidth="2" strokeDasharray={dashes.dashdot} />)}
        <line x1={limitX} x2={limitX} y1={axisY - 6} y2={axisY + 4} stroke={tone.amber} strokeWidth="2" />
        <line x1={limitX} x2={limitX} y1={top - 8} y2={top - 2} stroke={tone.amber} strokeWidth="2" />
        {limitTag && (() => {
          const tagWidth = limitTag.length * 7 + 6;
          const end = limitX > (left + right) / 2 ? limitX - tagWidth >= 2 : limitX + tagWidth > width - 2;
          return <HaloLabel x={end ? limitX - 5 : limitX + 5} y={top - 11} anchor={end ? 'end' : 'start'}
            size={11.5} weight={600} mono fill={tone.signal} halo={tone.plot}>{limitTag}</HaloLabel>;
        })()}
      </>}
    </svg>
    {legend.length > 0 && <div className="spacecraft-legend"><Legend items={legend} /></div>}
  </figure>;
}

export function eclipseIntervals(periodMin, sunMin, orbits) {
  if (sunMin === periodMin) return [];
  return Array.from({ length: orbits }, (_, index) => [index * periodMin + sunMin, (index + 1) * periodMin]);
}

/** Collapse a sampled on/off flag into [start, end] intervals. */
export function flagIntervals(samples, isOn) {
  const spans = [];
  let start = null;
  samples.forEach((sample, index) => {
    const on = isOn(sample);
    if (on && start === null) start = index > 0 ? samples[index - 1][0] : sample[0];
    if (!on && start !== null) {
      spans.push([start, sample[0]]);
      start = null;
    }
  });
  if (start !== null) spans.push([start, samples.at(-1)[0]]);
  return spans;
}

/** Linear interpolation of a sampled column at time t (samples sorted by column 0). */
export function sampleAt(samples, t, column) {
  if (!samples.length) return 0;
  if (t <= samples[0][0]) return samples[0][column];
  const last = samples.at(-1);
  if (t >= last[0]) return last[column];
  let lo = 0;
  let hi = samples.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (samples[mid][0] <= t) lo = mid;
    else hi = mid;
  }
  const [t0, ...a] = samples[lo];
  const [t1, ...b] = samples[hi];
  const f = (t - t0) / (t1 - t0 || 1);
  return a[column - 1] + (b[column - 1] - a[column - 1]) * f;
}
