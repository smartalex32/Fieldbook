import React from 'react';
import { c, Label } from '../../components/lab/SystemFigure.jsx';

/*
 * One meaning per colour in every figure and lab of this course.
 * source: raw input as it was delivered. reading: checked readings and the work done on them.
 * lookup: data about data, such as the station list, schemas, versions and saved positions.
 * good: published or passed. limit: deadlines, cut-offs and waiting. stop: lost, wrong or blocked. rest: idle or skipped.
 */
export const tone = {
  source: c.accent, reading: c.primary, lookup: c.violet, good: c.secondary, limit: c.warning, stop: c.danger, rest: c.muted,
};

/** Consecutive lines of one label. */
export function Lines({ y, lines, gap = 16, size = 13, ...rest }) {
  return lines.map((line, index) => <Label key={index} y={y + index * gap} size={size} {...rest}>{line}</Label>);
}

/** One table cell, stored value or record. */
export function Cell({ x, y, w, h = 26, tone: colour = tone.reading, strong = false, dash, mono = false, size = 13, children }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="3" fill={c.plot} />
    <rect x={x} y={y} width={w} height={h} rx="3" fill={colour} fillOpacity={dash ? 0.03 : strong ? 0.3 : 0.12} stroke={colour}
      strokeWidth={strong ? 2 : 1.4} strokeDasharray={dash} />
    {children !== undefined && <Label x={x + w / 2} y={y + h / 2 + 5} size={size} mono={mono} halo="none">{children}</Label>}
  </g>;
}

/** Table row. `marks` changes single cells by their position. */
export function Row({ x, y, widths, values, marks = {}, ...rest }) {
  return values.map((value, index) => <Cell key={index} x={x + widths.slice(0, index).reduce((sum, w) => sum + w, 0)} y={y} w={widths[index]}
    {...rest} {...marks[index]}>{value}</Cell>);
}

/** Column names above a table. */
export function Heads({ x, y, widths, names }) {
  return names.map((name, index) => <Label key={name} x={x + widths.slice(0, index).reduce((sum, w) => sum + w, 0) + widths[index] / 2} y={y}
    size={13} weight={500} tone={c.muted}>{name}</Label>);
}

/** File with a folded corner. */
export function File({ x, y, w, h, tone: colour = tone.reading, dash, strong = false, lines = [] }) {
  const outline = `M${x} ${y}H${x + w - 12}L${x + w} ${y + 12}V${y + h}H${x}Z`;
  return <g>
    <path d={outline} fill={c.plot} />
    <path d={outline} fill={colour} fillOpacity={dash ? 0.03 : strong ? 0.28 : 0.1} stroke={colour} strokeWidth={strong ? 2.2 : 1.6} strokeDasharray={dash} />
    <path d={`M${x + w - 12} ${y}V${y + 12}H${x + w}`} fill="none" stroke={colour} strokeWidth="1.4" />
    <Lines x={x + w / 2} y={y + h / 2 + 5 - (lines.length - 1) * 8 + 2} lines={lines} halo="none" />
  </g>;
}

export function Person({ x, y, tone: colour = tone.good }) {
  return <g fill={colour} fillOpacity=".18" stroke={colour} strokeWidth="1.8">
    <circle cx={x} cy={y - 9} r="7" />
    <path d={`M${x - 13} ${y + 14}c0 -20 26 -20 26 0Z`} />
  </g>;
}

export function Bolt({ x, y, tone: colour = tone.stop }) {
  return <path d={`M${x + 3} ${y - 13}L${x - 7} ${y + 2}H${x}L${x - 3} ${y + 13}L${x + 7} ${y - 3}H${x}Z`} fill={colour} stroke={c.plot} strokeWidth="1" />;
}

/** A step that changes or checks data. */
export function Gear({ x, y, r = 13, tone: colour = tone.reading }) {
  return <g stroke={colour} strokeWidth="2">
    {[0, 45, 90, 135].map(angle => <line key={angle} x1={x - r * Math.cos(angle * Math.PI / 180)} y1={y - r * Math.sin(angle * Math.PI / 180)}
      x2={x + r * Math.cos(angle * Math.PI / 180)} y2={y + r * Math.sin(angle * Math.PI / 180)} strokeWidth="5" />)}
    <circle cx={x} cy={y} r={r * 0.72} fill={c.plot} />
    <circle cx={x} cy={y} r={r * 0.28} fill={colour} />
  </g>;
}

/** Position marker under a log or a line. */
export function Pointer({ x, y, tone: colour = tone.lookup }) {
  return <path d={`M${x} ${y}l-7 12h14Z`} fill={colour} />;
}
