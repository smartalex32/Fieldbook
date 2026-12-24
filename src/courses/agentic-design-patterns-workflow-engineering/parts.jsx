import React from 'react';
import { c, Label } from '../../components/lab/SystemFigure.jsx';

/*
 * One meaning per colour in every figure and lab of this course.
 * first: the first of two workers or versions, and anything a model chooses or writes.
 * second: the second worker, or the newer version. proof: checked evidence and passed steps.
 * saved: stored records, such as a board, a checkpoint or a result store.
 * limit: budgets, deadlines and waiting. stop: failed, blocked or lost. code: fixed rules, raw input and idle paths.
 */
export const tone = {
  first: c.primary, second: c.accent, proof: c.secondary, saved: c.violet, limit: c.warning, stop: c.danger, code: c.axis,
};

/** Consecutive lines of one label. */
export function Lines({ y, lines, gap = 16, size = 13, ...rest }) {
  return lines.map((line, index) => <Label key={index} y={y + index * gap} size={size} {...rest}>{line}</Label>);
}

/** Heading of one part of a drawing. */
export function Head({ x = 8, y, anchor = 'start', tone: colour, children }) {
  return <Label x={x} y={y} anchor={anchor} size={13} weight={700} tone={colour}>{children}</Label>;
}

export function Note({ tone: colour = c.muted, ...rest }) {
  return <Label size={13} weight={550} tone={colour} {...rest} />;
}

export function Rule({ y }) {
  return <path d={`M8 ${y}H392`} stroke={c.line} />;
}

/** One stored value, step or unit of budget. */
export function Cell({ x, y, w, h = 26, tone: colour = tone.first, strong = false, dash, mono = false, size = 13, children }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="3" fill={c.plot} />
    <rect x={x} y={y} width={w} height={h} rx="3" fill={colour} fillOpacity={dash ? 0.03 : strong ? 0.3 : 0.12} stroke={colour}
      strokeWidth={strong ? 2 : 1.4} strokeDasharray={dash} />
    {children !== undefined && <Label x={x + w / 2} y={y + h / 2 + 5} size={size} mono={mono} halo="none">{children}</Label>}
  </g>;
}

/** Page with a folded corner: a note, a ticket, a report or a test record. */
export function Page({ x, y, w, h, tone: colour = tone.proof, title, lines = [], dash, strong = false, mono = false, gap = 18 }) {
  const outline = `M${x} ${y}H${x + w - 12}L${x + w} ${y + 12}V${y + h}H${x}Z`;
  return <g>
    <path d={outline} fill={c.plot} />
    <path d={outline} fill={colour} fillOpacity={dash ? 0.03 : strong ? 0.24 : 0.08} stroke={colour} strokeWidth={strong ? 2.2 : 1.6} strokeDasharray={dash} />
    <path d={`M${x + w - 12} ${y}V${y + 12}H${x + w}`} fill="none" stroke={colour} strokeWidth="1.4" />
    {title && <Label x={x + 9} y={y + 19} anchor="start" size={13} weight={700} tone={colour === tone.code ? c.ink : colour} halo="none">{title}</Label>}
    <Lines x={x + 9} y={y + (title ? 38 : 20)} anchor="start" lines={lines} gap={gap} weight={550} mono={mono} halo="none" />
  </g>;
}

export function Person({ x, y, tone: colour = tone.first }) {
  return <g fill={colour} fillOpacity=".18" stroke={colour} strokeWidth="1.8">
    <circle cx={x} cy={y - 9} r="7" />
    <path d={`M${x - 13} ${y + 14}c0 -20 26 -20 26 0Z`} />
  </g>;
}

export function Padlock({ x, y, tone: colour = tone.limit }) {
  return <g fill="none" stroke={colour} strokeWidth="1.8">
    <path d={`M${x - 5} ${y - 2}v-5a5 5 0 0 1 10 0v5`} />
    <rect x={x - 8} y={y - 2} width="16" height="12" rx="2" fill={colour} fillOpacity=".3" />
  </g>;
}

export function Bolt({ x, y, tone: colour = tone.stop }) {
  return <path d={`M${x + 3} ${y - 13}L${x - 7} ${y + 2}H${x}L${x - 3} ${y + 13}L${x + 7} ${y - 3}H${x}Z`} fill={colour} stroke={c.plot} strokeWidth="1" />;
}

/** Round mark that carries a tick, a cross or a number. */
export function Disc({ x, y, r = 12, tone: colour = tone.proof, dash, children }) {
  return <g><circle cx={x} cy={y} r={r} fill={c.plot} stroke={colour} strokeWidth="2" strokeDasharray={dash} />{children}</g>;
}
