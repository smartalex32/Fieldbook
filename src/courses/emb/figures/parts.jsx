import React from 'react';
import { c, Label } from '../../../components/lab/SystemFigure.jsx';

/*
 * Colour map for every figure and lab in this course.
 * signal: events, requests and samples from outside    cpu: work the CPU does
 * hardware: parts that work without the CPU            store: memory, registers and records
 * wait: waiting, overhead and limits                   fault: missed, lost or broken
 * Compared tasks and nodes use the same order: most urgent signal, middle cpu, least urgent store.
 */
export const tone = {
  signal: c.accent, cpu: c.primary, hardware: c.secondary, store: c.violet, wait: c.warning, fault: c.danger,
};

/** Path for a two-level line. `edges` is [[time, level], ...] with the first level at the start. */
export function levels(edges, end, x, high, low) {
  const y = level => level ? high : low;
  const [[start, first], ...rest] = edges;
  return `M${x(start)} ${y(first)}` + rest.map(([time, level]) => `H${x(time)}V${y(level)}`).join('') + `H${x(end)}`;
}

export function Signal({ edges, end, x, high, low, color = tone.signal, dash, width = 2.4 }) {
  return <path d={levels(edges, end, x, high, low)} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" />;
}

/** Filled block with an optional label in the middle. */
export function Bar({ x, y, w, h = 26, color = tone.cpu, label, dash, strong = false, size = 13 }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="3" fill={c.plot} />
    <rect x={x} y={y} width={w} height={h} rx="3" fill={color} fillOpacity={dash ? 0.05 : strong ? 0.34 : 0.2} stroke={color} strokeWidth="1.6" strokeDasharray={dash} />
    {label !== undefined && <Label x={x + w / 2} y={y + h / 2 + 5} size={size} halo="none">{label}</Label>}
  </g>;
}

/** Row of bits, highest first. `lit` marks the columns the drawing is about. */
export function Bits({ x, y, bits, cell = 34, h = 28, color = tone.store, lit = [], litColor = tone.signal }) {
  return <g>{[...bits].map((bit, index) => {
    const own = lit.includes(index) ? litColor : color;
    return <g key={index}>
      <rect x={x + index * cell} y={y} width={cell} height={h} fill={c.plot} />
      <rect x={x + index * cell} y={y} width={cell} height={h} fill={own} fillOpacity={bit === '1' ? 0.32 : 0.05} stroke={own} strokeWidth={lit.includes(index) ? 2.4 : 1.3} />
      <Label x={x + (index + 0.5) * cell} y={y + h / 2 + 5} mono halo="none" weight={bit === '1' ? 750 : 500}>{bit}</Label>
    </g>;
  })}</g>;
}

export function Axis({ x, y, ticks, from = ticks[0], to = ticks.at(-1), unit, format = String }) {
  return <g>
    <line x1={x(from)} x2={x(to)} y1={y} y2={y} stroke={c.axis} strokeWidth="1.5" />
    {ticks.map(tick => <g key={tick}>
      <line x1={x(tick)} x2={x(tick)} y1={y} y2={y + 5} stroke={c.axis} strokeWidth="1.5" />
      <Label x={x(tick)} y={y + 19} size={13} mono weight={500} tone={c.muted}>{format(tick)}</Label>
    </g>)}
    {unit && <Label x={(x(from) + x(to)) / 2} y={y + 37} size={13} weight={550} tone={c.muted}>{unit}</Label>}
  </g>;
}

export function Limit({ x, top, bottom, label, anchor = 'middle', color = tone.fault }) {
  return <g>
    <line x1={x} x2={x} y1={top} y2={bottom} stroke={color} strokeWidth="2.2" strokeDasharray="6 4" />
    <Label x={x} y={top - 6} anchor={anchor} size={13} tone={color}>{label}</Label>
  </g>;
}

export const plot = points => 'M' + points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');
