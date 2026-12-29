import React from 'react';
import { c, Label } from '../../components/lab/SystemFigure.jsx';

export * from '../../components/lab/FigureParts.jsx';

/*
 * One meaning per colour in every figure and lab of this course.
 * person: where the user looks, points, types or has the focus. screen: windows, buttons and other parts of the interface.
 * data: measurements and their times. good: current, saved or passed. limit: stale data, thresholds and waiting.
 * stop: errors, failures and losses. rest: unknown, idle or secondary.
 */
export const tone = {
  person: c.accent, screen: c.primary, data: c.violet, good: c.secondary, limit: c.warning, stop: c.danger, rest: c.muted,
};

export const stateTone = { Current: tone.good, Stale: tone.limit, Unknown: tone.rest };

/** Status shape: a disc for current, a triangle for stale and an open square for unknown. */
export function StateMark({ x, y, state, size = 6 }) {
  if (state === 'Stale') return <path d={`M${x} ${y - size}L${x + size} ${y + size * 0.8}H${x - size}Z`} fill={stateTone.Stale} />;
  if (state === 'Unknown') return <rect x={x - size * 0.8} y={y - size * 0.8} width={size * 1.6} height={size * 1.6} fill="none" stroke={stateTone.Unknown} strokeWidth="2" />;
  return <circle cx={x} cy={y} r={size * 0.85} fill={stateTone.Current} />;
}

/** Labelled status with its shape. */
export function Badge({ x, y, state, text = state, w = String(text).length * 8 + 32, h = 24 }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={c.plot} />
    <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={stateTone[state]} fillOpacity=".14" stroke={stateTone[state]} strokeWidth="1.5" />
    <StateMark x={x + 13} y={y + h / 2} state={state} size={5} />
    <Label x={x + 23} y={y + h / 2 + 4.5} anchor="start" size={13} halo="none">{text}</Label>
  </g>;
}
