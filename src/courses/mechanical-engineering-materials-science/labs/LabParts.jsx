import React, { useRef, useState } from 'react';
import { Metrics, color } from '../../../components/lab/PlotKit.jsx';
import {
  ChipToggle, LabInstrument, PlaybackBar, PlotStage, Segmented, usePlayback,
} from '../../../components/lab/LabBench.jsx';
import { Arrow, Dimension, HaloLabel } from '../../../components/lab/FigureKit.jsx';
import { DataTable } from './LabPlot.jsx';

export { Arrow, ChipToggle, Dimension, HaloLabel, PlaybackBar, PlotStage, Segmented };

/** Theme-aware tones shared by plots, schematics and stage badges. */
export const tone = {
  ...color,
  violet: 'var(--chart-violet)',
  cyan: 'var(--chart-cyan)',
  ink: 'var(--lab-ink, var(--text))',
  muted: 'var(--lab-muted, var(--muted))',
  success: 'var(--lab-success, var(--green))',
  danger: 'var(--lab-danger, var(--danger))',
  signal: 'var(--lab-signal-ink, var(--chart-warning))',
  plot: 'var(--lab-plot, var(--plot))',
  card: 'var(--lab-card, var(--surface-muted))',
  axis: 'var(--lab-axis, var(--chart-axis))',
  grid: 'var(--lab-grid, var(--chart-grid))',
};

/** Schematic text: haloed, 15 units on a 400-unit-wide drawing unless a size is given. */
export function Text({ x, y, anchor = 'start', size = 15, weight = 600, fill = tone.ink, mono = false, children }) {
  return <HaloLabel x={x} y={y} anchor={anchor} size={size} weight={weight} fill={fill} mono={mono} halo={tone.plot}>{children}</HaloLabel>;
}

/** Fixed-aspect drawing that scales with the stage. Kept outside `.extra-plot` so its label sizes hold. */
export function Schematic({ width = 400, height = 240, label, children }) {
  return <svg className="mech-schematic" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>
    {children}
  </svg>;
}

export { StagePair as DualStage } from '../../../components/lab/LabBench.jsx';

/**
 * Benchtop frame: the visuals first, controls directly below, then readouts, a plain-English takeaway,
 * the model notes and the exact table.
 */
export function MechLab({ children, controls, metrics, takeaway, notes = [], table }) {
  return <LabInstrument className="mech-lab">
    {children}
    <div className="mech-controls">{controls}</div>
    <Metrics items={metrics} />
    {takeaway && <p className="mech-takeaway"><strong>What this shows: </strong>{takeaway}</p>}
    <div className="mech-notes">{notes.filter(Boolean).map((note, index) => <p key={index} className="lab-caption">{note}</p>)}</div>
    {table && <DataTable {...table} />}
  </LabInstrument>;
}

/** Native select styled by the benchtop rules. */
export function Select({ name, value, onChange, choices, wide = false, parse = String }) {
  return <label className={'lab-control mech-select' + (wide ? ' mech-wide' : '')}>
    <span>{name}</span>
    <select value={value} onChange={event => onChange(parse(event.target.value))}>
      {choices.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
    </select>
  </label>;
}

/**
 * Playback clock that drives a lab parameter from `from` to `to` over `seconds`. It starts paused, so
 * reduced-motion readers and the still view see the chosen state. Reset returns to `from`.
 */
export function useSweep({ value, setValue, from, to, seconds = 6, steps = 20 }) {
  const [playing, setPlaying] = useState(false);
  // The playhead runs continuously even when the lab rounds the value it stores to a slider step.
  const head = useRef(value);
  if (!playing) head.current = value;
  const span = to - from;
  const past = next => (span > 0 ? next >= to : next <= to);
  usePlayback({
    playing,
    onTick: dt => {
      const next = head.current + span * dt / seconds;
      if (past(next)) {
        head.current = to;
        setValue(to);
        setPlaying(false);
      } else {
        head.current = next;
        setValue(next);
      }
    },
  });
  const atEnd = Math.abs(value - to) <= Math.abs(span) * 1e-3 || past(value);
  return {
    playing,
    toggle: () => {
      if (!playing && atEnd) {
        head.current = from;
        setValue(from);
      }
      setPlaying(state => !state);
    },
    step: () => {
      setPlaying(false);
      const next = (atEnd ? from : value) + span / steps;
      setValue(past(next) ? to : next);
    },
    reset: () => {
      setPlaying(false);
      setValue(from);
    },
  };
}

/** Angle arc from the +x axis to θ, anticlockwise on screen. */
export function ThetaArc({ cx, cy, r, theta }) {
  const end = -theta * Math.PI / 180;
  const x2 = cx + r * Math.cos(end);
  const y2 = cy + r * Math.sin(end);
  return <g>
    <path d={`M${cx + r} ${cy}A${r} ${r} 0 ${Math.abs(theta) > 180 ? 1 : 0} ${theta > 0 ? 0 : 1} ${x2.toFixed(2)} ${y2.toFixed(2)}`}
      fill="none" stroke={tone.amber} strokeWidth="1.6" />
  </g>;
}

/** Linear map helper for schematics. */
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
