import React from 'react';
import { c, Mark, tone } from '../../../components/lab/ProjectFigure.jsx';

export * from '../../../components/lab/ProjectFigure.jsx';

/** Pump: a circle with its flow triangle. A stopped pump is grey with a cross. */
export function Pump({ x, y, name, on = true, r = 13 }) {
  const color = on ? tone.work : tone.fault;
  return <g><circle cx={x} cy={y} r={r} fill={c.plot} /><circle cx={x} cy={y} r={r} fill={color} fillOpacity=".16" stroke={color} strokeWidth="2.2" strokeDasharray={on ? undefined : '4 3'} />
    {on ? <path d={`M${x - 4} ${y - 6}L${x + 7} ${y}L${x - 4} ${y + 6}Z`} fill={color} /> : <path d={`M${x - 5} ${y - 5}L${x + 5} ${y + 5}M${x + 5} ${y - 5}L${x - 5} ${y + 5}`} stroke={color} strokeWidth="2.4" />}
    {name && <Mark x={x - r - 5} y={y + 5} anchor="end">{name}</Mark>}</g>;
}

/** Lightning bolt for an electrical feed. */
export function Bolt({ x, y, on = true, s = 1 }) {
  return <path transform={`translate(${x} ${y}) scale(${s})`} d="M2 -11L-6 2H-1L-3 11L6 -3H1Z" fill={on ? tone.limit : c.plot} stroke={on ? tone.limit : tone.fault} strokeWidth="1.6" strokeLinejoin="round" />;
}

/** The Alder loop: two pumps side by side feed one test bench. About 138 units wide and 118 high from the top left. */
export function Loop({ x, y, s = 1, a = true, b = true, feed = true, names = true }) {
  const [runA, runB] = [feed && a, feed && b];
  const flow = runA || runB;
  const pipe = on => ({ stroke: on ? tone.work : c.axis, strokeWidth: 3.4, strokeDasharray: on ? undefined : '5 4', fill: 'none' });
  const wire = { stroke: feed ? tone.limit : tone.fault, strokeWidth: 1.8, strokeDasharray: feed ? undefined : '4 3', fill: 'none' };
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M44 14V26M44 14H66V70H58" {...wire} /><Bolt x={44} y={8} on={feed} />
    <path d="M12 40H82M12 40V108H112V90" {...pipe(flow)} /><path d="M82 40V74H12" {...pipe(flow)} /><path d="M82 56H98" {...pipe(flow)} />
    <Pump x={44} y={40} on={runA} name={names ? undefined : null} /><Pump x={44} y={74} on={runB} />
        <rect x="98" y="34" width="36" height="56" rx="4" fill={c.plot} /><rect x="98" y={flow ? 46 : 78} width="36" height={flow ? 44 : 12} fill={tone.work} fillOpacity=".25" /><rect x="98" y="34" width="36" height="56" rx="4" fill="none" stroke={flow ? tone.work : c.axis} strokeWidth="2.2" />
    {names && ['A', 'B'].map((name, index) => <g key={name} transform={`translate(26 ${32 + index * 34}) scale(${1 / s})`}><Mark x={0} y={0}>{name}</Mark></g>)}
  </g>;
}

/** Shifts as a grid of small squares, filled in the order given: [[count, colour], ...]. */
export function Shifts({ x, y, columns, count, size = 11, gap = 3, groups }) {
  const colors = groups.flatMap(([many, color]) => Array.from({ length: many }, () => color));
  return Array.from({ length: count }, (_, index) => {
    const color = colors[index];
    return <rect key={index} x={x + index % columns * (size + gap)} y={y + Math.floor(index / columns) * (size + gap)} width={size} height={size} rx="2" fill={color ?? c.axis} fillOpacity={color ? 0.85 : 0.14} stroke={color ?? c.axis} strokeWidth="1" strokeOpacity={color ? 1 : 0.5} />;
  });
}

/** Tree nodes: a square is a choice, a circle is chance. */
export const Choice = ({ x, y, r = 9, strong = false }) => <g><rect x={x - r} y={y - r} width={2 * r} height={2 * r} fill={c.plot} /><rect x={x - r} y={y - r} width={2 * r} height={2 * r} fill={tone.change} fillOpacity={strong ? 0.4 : 0.16} stroke={tone.change} strokeWidth="2.2" /></g>;
export const Chance = ({ x, y, r = 9, strong = false }) => <g><circle cx={x} cy={y} r={r} fill={c.plot} /><circle cx={x} cy={y} r={r} fill={tone.limit} fillOpacity={strong ? 0.4 : 0.16} stroke={tone.limit} strokeWidth="2.2" /></g>;
