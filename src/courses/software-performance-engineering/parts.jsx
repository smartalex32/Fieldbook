import React from 'react';
import { c, Label } from '../../components/lab/SystemFigure.jsx';

/*
 * One meaning per colour in every figure and lab of this course.
 * work: a processor or worker is busy. wait: waiting, queued or allowed for. good: inside the target, correct or improved.
 * bad: too late, wrong or refused. store: memory and stored data. link: bytes on their way or work on another computer.
 * rest: idle, unchanged or before the change.
 */
export const tone = {
  work: c.primary, wait: c.warning, good: c.secondary, bad: c.danger, store: c.violet, link: c.accent, rest: c.muted,
};

export function Text({ size = 13, ...rest }) {
  return <Label size={size} weight={550} {...rest} />;
}

/** Short heading at the left edge of a drawing. */
export function Head({ x = 8, y, anchor = 'start', tone: colour, children }) {
  return <Label x={x} y={y} anchor={anchor} size={13} weight={700} tone={colour}>{children}</Label>;
}

/** Interval, amount or stored value, with an optional label inside. */
export function Bar({ x, y, w, h = 26, tone: colour = tone.work, strong = false, dash, size = 13, mono = false, children }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="3" fill={c.plot} />
    <rect x={x} y={y} width={w} height={h} rx="3" fill={colour} fillOpacity={dash ? 0.05 : strong ? 0.36 : 0.17} stroke={colour}
      strokeWidth={strong ? 2 : 1.4} strokeDasharray={dash} />
    {children !== undefined && <Label x={x + w / 2} y={y + h / 2 + 5} size={size} weight={550} mono={mono} halo="none">{children}</Label>}
  </g>;
}

/** Horizontal scale with ticks. `at` maps a value to x. */
export function Scale({ at, from, to, y, ticks, format = String, label }) {
  return <g>
    <path d={`M${at(from)} ${y}H${at(to)}`} stroke={c.axis} strokeWidth="1.6" />
    {ticks.map(tick => <g key={tick}><path d={`M${at(tick)} ${y - 4}v8`} stroke={c.axis} strokeWidth="1.6" /><Text x={at(tick)} y={y + 20} tone={c.muted}>{format(tick)}</Text></g>)}
    {label && <Text x={(at(from) + at(to)) / 2} y={y + 38} tone={c.muted}>{label}</Text>}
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

/** Dashed limit, vertical at `x` or horizontal at `y`. */
export function Limit({ x, y, from, to, tone: colour = tone.bad }) {
  return x === undefined ? <line x1={from} x2={to} y1={y} y2={y} stroke={colour} strokeWidth="2.2" strokeDasharray="6 4" />
    : <line x1={x} x2={x} y1={from} y2={to} stroke={colour} strokeWidth="2.2" strokeDasharray="6 4" />;
}
