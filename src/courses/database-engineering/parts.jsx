import React from 'react';
import { c, Label } from '../../components/lab/SystemFigure.jsx';

/*
 * One meaning per colour in every figure and lab of this course.
 * row: stored rows and the pages that hold them. key: keys, index entries and log positions.
 * good: matched, visible or committed. change: new or pending writes. limit: query bounds and waiting.
 * stop: rejected, lost or wrong. rest: skipped, idle or missing.
 */
export const tone = {
  row: c.primary, key: c.violet, good: c.secondary, change: c.accent, limit: c.warning, stop: c.danger, rest: c.muted,
};

export function Text({ size = 13, ...rest }) {
  return <Label size={size} weight={550} {...rest} />;
}

/** Short heading at the left edge of a drawing. */
export function Head({ x = 8, y, anchor = 'start', tone: colour, children }) {
  return <Label x={x} y={y} anchor={anchor} size={13} weight={700} tone={colour}>{children}</Label>;
}

/** One table cell, index entry or stored value. */
export function Cell({ x, y, w, h = 26, tone: colour = tone.row, strong = false, dash, mono = false, size = 13, ink, children }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="3" fill={c.plot} />
    <rect x={x} y={y} width={w} height={h} rx="3" fill={colour} fillOpacity={dash ? 0.03 : strong ? 0.3 : 0.12} stroke={colour}
      strokeWidth={strong ? 2 : 1.4} strokeDasharray={dash} />
    {children !== undefined && <Label x={x + w / 2} y={y + h / 2 + 5} size={size} mono={mono} tone={ink} halo="none">{children}</Label>}
  </g>;
}

export function Row({ x, y, widths, values, marks = {}, ...rest }) {
  return values.map((value, index) => <Cell key={index} x={x + widths.slice(0, index).reduce((sum, w) => sum + w, 0)} y={y} w={widths[index]}
    {...rest} {...marks[index]}>{value}</Cell>);
}

/** Table with column names. A row is an array, or { values, ...cell options }. `y` is the baseline of the names. */
export function Grid({ x, y, widths, names, rows, h = 26, ...rest }) {
  return <g>
    {names.map((name, index) => <Text key={index} x={x + widths.slice(0, index).reduce((sum, w) => sum + w, 0) + widths[index] / 2} y={y} tone={c.muted}>{name}</Text>)}
    {rows.map((row, index) => {
      const { values, ...options } = Array.isArray(row) ? { values: row } : row;
      return <Row key={index} x={x} y={y + 7 + index * h} widths={widths} values={values} h={h} {...rest} {...options} />;
    })}
  </g>;
}

/** Fixed-size page. `slots` are drawn as lines of stored rows: { tone, strong, dash, label }. */
export function Page({ x, y, w = 52, h = 60, tone: colour = tone.row, strong = false, dash, label, slots = [], slotHeight = 9 }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="3" fill={c.plot} stroke={colour} strokeWidth={strong ? 2.4 : 1.4} strokeDasharray={dash} />
    {strong && <rect x={x} y={y} width={w} height={h} rx="3" fill={colour} fillOpacity=".14" />}
    {slots.map((slot, index) => <rect key={index} x={x + 5} y={y + 6 + index * (slotHeight + 3)} width={w - 10} height={slotHeight} rx="1.5"
      fill={slot.tone ?? colour} fillOpacity={slot.dash ? 0 : slot.strong ? 0.85 : 0.3} stroke={slot.tone ?? colour} strokeWidth="1" strokeDasharray={slot.dash} />)}
    {label && <Text x={x + w / 2} y={y + h + 16}>{label}</Text>}
  </g>;
}

/** Bracket under or over a span, with a label at its middle. */
export function Span({ x1, x2, y, up = false, tone: colour = c.axis, label, labelTone = c.muted }) {
  const arm = up ? 7 : -7;
  return <g>
    <path d={`M${x1} ${y + arm}V${y}H${x2}V${y + arm}`} fill="none" stroke={colour} strokeWidth="1.6" />
    {label && <Text x={(x1 + x2) / 2} y={up ? y - 7 : y + 17} tone={labelTone}>{label}</Text>}
  </g>;
}

/** Station lamp: lit while the station reports. */
export function Lamp({ x, y, on, pending = false, label }) {
  const colour = pending ? tone.change : on ? tone.good : tone.stop;
  return <g>
    <circle cx={x} cy={y} r="13" fill={c.plot} stroke={colour} strokeWidth="2.4" strokeDasharray={pending ? '4 3' : undefined} />
    {on ? <circle cx={x} cy={y} r="7" fill={tone.good} /> : <path d={`M${x - 6} ${y - 6}l12 12m0 -12l-12 12`} stroke={tone.stop} strokeWidth="2.6" />}
    {label && <Text x={x} y={y + 30}>{label}</Text>}
  </g>;
}
