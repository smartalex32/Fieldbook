import React from 'react';
import { c, Cross, Mark, Note, tone } from '../../../components/lab/ProjectFigure.jsx';

export * from '../../../components/lab/ProjectFigure.jsx';

/** Station A is always blue and station B violet, and each is labelled as well. */
export const station = { A: tone.work, B: tone.change };

/** Water sample bottle from one station, 34 wide and 50 high, centred on x. */
export function Bottle({ x, y, name, value }) {
  const color = station[name];
  return <g><path d={`M${x - 7} ${y}H${x + 7}V${y + 10}L${x + 16} ${y + 20}V${y + 50}H${x - 16}V${y + 20}L${x - 7} ${y + 10}Z`} fill={c.plot} /><path d={`M${x - 16} ${y + 28}H${x + 16}V${y + 50}H${x - 16}Z`} fill={color} fillOpacity=".24" />
    <path d={`M${x - 7} ${y}H${x + 7}V${y + 10}L${x + 16} ${y + 20}V${y + 50}H${x - 16}V${y + 20}L${x - 7} ${y + 10}Z`} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" /><Mark x={x} y={y + 44} weight={700} halo="none">{name}</Mark>{value !== undefined && <Mark x={x} y={y + 68} mono>{value}</Mark>}</g>;
}

/** The published report with one row for each station. A wrong value is crossed. */
export function Report({ x, y, a = 23, b = 23, title = 'report', w = 92 }) {
  const row = (name, value, right, dy) => <g><Mark x={x + 12} y={y + dy} anchor="start" color={station[name]} weight={700} halo="none">{name}</Mark><Mark x={x + 46} y={y + dy} mono halo="none">{value}</Mark>{value !== '?' && (value === right ? <path d={`M${x + 68} ${y + dy - 5}l4 5l8 -10`} fill="none" stroke={tone.proof} strokeWidth="2.4" /> : <Cross x={x + 74} y={y + dy - 5} size={5} />)}</g>;
  return <g><path d={`M${x} ${y}H${x + w - 12}L${x + w} ${y + 12}V${y + 78}H${x}Z`} fill={c.plot} stroke={c.axis} strokeWidth="1.8" strokeLinejoin="round" /><path d={`M${x + w - 12} ${y}V${y + 12}H${x + w}`} fill="none" stroke={c.axis} strokeWidth="1.4" /><Mark x={x + 12} y={y + 19} anchor="start" halo="none">{title}</Mark><path d={`M${x + 10} ${y + 27}H${x + w - 10}`} stroke={c.line} />{row('A', a, 23, 46)}{row('B', b, 31, 67)}</g>;
}

/** The worker's shelf (cache). Each slot has a label and holds one value from one station. */
export function Shelf({ x, y, slots, w = 96, h = 40 }) {
  return <g>{slots.map(([label, name, value], index) => { const top = y + index * (h + 6); const color = name ? station[name] : c.axis; return <g key={index}><rect x={x} y={top} width={w} height={h} rx="3" fill={c.plot} /><rect x={x} y={top} width={w} height={h} rx="3" fill={color} fillOpacity={name ? 0.16 : 0.04} stroke={color} strokeWidth="2" strokeDasharray={name ? undefined : '4 3'} /><Note x={x + 8} y={top + 16} anchor="start" halo="none">{label}</Note><Mark x={x + 8} y={top + 33} anchor="start" mono halo="none">{name ? `${value} (${name})` : 'empty'}</Mark></g>; })}</g>;
}

/** A row of small icons for the route from sample to reader. `at` gives the five x positions. */
export function Passage({ y, at = [32, 116, 200, 284, 368], names = ['samples', 'record', 'worker', 'shelf', 'report'], bad = 9 }) {
  const color = index => index >= bad ? tone.fault : tone.work;
  const icon = [x => <path d={`M${x - 5} ${y - 16}h10v8l8 7v17h-26v-17l8 -7Z`} />, x => <path d={`M${x - 13} ${y - 16}H${x + 7}L${x + 13} ${y - 10}V${y + 16}H${x - 13}ZM${x - 7} ${y - 4}H${x + 7}M${x - 7} ${y + 4}H${x + 7}`} />,
    x => <><circle cx={x} cy={y} r="11" /><path d={`M${x} ${y - 16}V${y - 11}M${x} ${y + 11}V${y + 16}M${x - 16} ${y}H${x - 11}M${x + 11} ${y}H${x + 16}`} /></>, x => <path d={`M${x - 15} ${y - 15}H${x + 15}V${y + 15}H${x - 15}ZM${x - 15} ${y}H${x + 15}M${x} ${y - 15}V${y + 15}`} />, x => <path d={`M${x - 13} ${y - 16}H${x + 13}V${y + 16}H${x - 13}ZM${x - 7} ${y - 7}H${x + 7}M${x - 7} ${y}H${x + 7}M${x - 7} ${y + 7}H${x + 2}`} />];
  return <g>{at.map((x, index) => <g key={names[index]}>{index > 0 && <path d={`M${at[index - 1] + 21} ${y}H${x - 25}M${x - 30} ${y - 5}l6 5l-6 5`} fill="none" stroke={color(index)} strokeWidth="2" />}<g fill={color(index)} fillOpacity=".12" stroke={color(index)} strokeWidth="2" strokeLinejoin="round">{icon[index](x)}</g><Mark x={x} y={y + 36}>{names[index]}</Mark></g>)}</g>;
}

/** AND gate lying on its side, with inputs on the left and the output on the right. The label stays upright. */
export function SideGate({ x, y, color = tone.work }) {
  const d = `M${x - 15} ${y - 16}H${x}a16 16 0 0 1 0 32H${x - 15}Z`;
  return <g><path d={d} fill={c.plot} /><path d={d} fill={color} fillOpacity=".14" stroke={color} strokeWidth="2" strokeLinejoin="round" /><Mark x={x - 1} y={y + 5} weight={700} halo="none">&amp;</Mark></g>;
}
