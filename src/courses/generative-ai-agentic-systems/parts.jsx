import React from 'react';
import { c, Label } from '../../components/lab/SystemFigure.jsx';

/*
 * One meaning per colour in every figure and lab of this course.
 * ask: the question and its text. model: what the model computes or writes.
 * evidence: controlled records and results that passed a check.
 * state: saved data, such as a cache, a ledger or a history.
 * limit: budgets, waiting and thresholds. stop: refused, wrong or lost. app: ordinary code.
 */
export const tone = {
  ask: c.accent, model: c.primary, evidence: c.secondary, state: c.violet, limit: c.warning, stop: c.danger, app: c.axis,
};

/** Consecutive lines of one label. */
export function Lines({ y, lines, gap = 16, size = 13, ...rest }) {
  return lines.map((line, index) => <Label key={index} y={y + index * gap} size={size} {...rest}>{line}</Label>);
}

/** Small filled cell for a token, a stored number or a unit of budget. */
export function Cell({ x, y, w, h = 26, tone: colour = tone.model, strong = false, dash, mono = false, size = 13, children }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="3" fill={c.plot} />
    <rect x={x} y={y} width={w} height={h} rx="3" fill={colour} fillOpacity={dash ? 0.03 : strong ? 0.3 : 0.12} stroke={colour}
      strokeWidth={strong ? 2 : 1.4} strokeDasharray={dash} />
    {children !== undefined && <Label x={x + w / 2} y={y + h / 2 + 5} size={size} mono={mono} halo="none">{children}</Label>}
  </g>;
}

/** Page with a folded corner. */
export function Page({ x, y, w, h, tone: colour = tone.evidence, title, dash, children }) {
  return <g>
    <path d={`M${x} ${y}H${x + w - 14}L${x + w} ${y + 14}V${y + h}H${x}Z`} fill={c.plot} />
    <path d={`M${x} ${y}H${x + w - 14}L${x + w} ${y + 14}V${y + h}H${x}Z`} fill={colour} fillOpacity=".08" stroke={colour} strokeWidth="1.6" strokeDasharray={dash} />
    <path d={`M${x + w - 14} ${y}V${y + 14}H${x + w}`} fill="none" stroke={colour} strokeWidth="1.4" />
    {title && <Label x={x + 10} y={y + 19} anchor="start" size={13} weight={700} tone={colour}>{title}</Label>}
    {children}
  </g>;
}

export function Person({ x, y, tone: colour = tone.ask }) {
  return <g fill={colour} fillOpacity=".18" stroke={colour} strokeWidth="1.8">
    <circle cx={x} cy={y - 9} r="7" />
    <path d={`M${x - 13} ${y + 14}c0 -20 26 -20 26 0Z`} />
  </g>;
}

export function Padlock({ x, y, tone: colour = tone.limit, open = false }) {
  return <g fill="none" stroke={colour} strokeWidth="1.8">
    <path d={open ? `M${x - 5} ${y - 2}v-6a5 5 0 0 1 10 -2` : `M${x - 5} ${y - 2}v-5a5 5 0 0 1 10 0v5`} />
    <rect x={x - 8} y={y - 2} width="16" height="12" rx="2" fill={colour} fillOpacity=".3" />
  </g>;
}

export function Bolt({ x, y, tone: colour = tone.stop }) {
  return <path d={`M${x + 3} ${y - 13}L${x - 7} ${y + 2}H${x}L${x - 3} ${y + 13}L${x + 7} ${y - 3}H${x}Z`} fill={colour} stroke={c.plot} strokeWidth="1" />;
}
