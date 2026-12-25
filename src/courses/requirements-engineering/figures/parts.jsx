import React from 'react';
import { c, Mark, Note, tone } from '../../../components/lab/ProjectFigure.jsx';

export * from '../../../components/lab/ProjectFigure.jsx';

/** Freshness states keep one colour each, and the word is always written beside it. */
export const stateTone = { Current: tone.proof, Stale: tone.limit, Unknown: tone.frame };

/** Weather station mast with turning cups and radio waves. */
export function Mast({ x, y, s = 1, color = tone.work, silent = false }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M-14 30L0 -18L14 30M-9 13H9M-5 -2H5" /><path d="M-14 -22H14" /><circle cx="-15" cy="-22" r="4" fill={c.plot} /><circle cx="15" cy="-22" r="4" fill={c.plot} />
    {!silent && <path d="M22 -14a14 14 0 0 1 0 18M29 -20a22 22 0 0 1 0 30" stroke={tone.need} />}
  </g>;
}

/** Freshness label as the operator sees it. */
export function Tag({ x, y, is = 'Current', w = 72, children }) {
  const color = stateTone[is] ?? tone.fault;
  return <g><rect x={x - w / 2} y={y - 12} width={w} height="24" rx="12" fill={c.plot} /><rect x={x - w / 2} y={y - 12} width={w} height="24" rx="12" fill={color} fillOpacity=".18" stroke={color} strokeWidth="1.8" strokeDasharray={is === 'Unknown' ? '4 3' : undefined} />
    <Mark x={x} y={y + 4.6} halo="none" weight={700}>{children ?? is}</Mark></g>;
}

/** Workspace screen with one station row: name, reading, time taken and freshness label. */
export function Screen({ x, y, w = 150, h = 92, station = 'North 07', value = '4.2 °C', time, state, color = tone.work, strong = false }) {
  return <g><rect x={x} y={y} width={w} height={h} rx="7" fill={c.plot} stroke={color} strokeWidth={strong ? 3 : 2} /><path d={`M${x} ${y + 26}H${x + w}`} stroke={color} strokeWidth="1.4" />
    <Mark x={x + 9} y={y + 18} anchor="start" weight={700} halo="none">{station}</Mark>
    {value && <Mark x={x + 9} y={y + 44} anchor="start" halo="none" mono>{value}</Mark>}
    {time && <Note x={x + 9} y={y + 62} anchor="start" halo="none">{time}</Note>}
    {state && <Tag x={x + w - 43} y={y + h - 17} is={state} />}</g>;
}

/** Magnifying glass. */
export function Glass({ x, y, r = 11, color = tone.change }) {
  return <path d={`M${x + r * 0.7} ${y + r * 0.7}l${r * 0.8} ${r * 0.8}M${x + r} ${y}a${r} ${r} 0 1 1 ${-2 * r} 0a${r} ${r} 0 1 1 ${2 * r} 0Z`} fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" />;
}
