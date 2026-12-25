import React from 'react';
import { c, Cross, Mark, Note, tone } from '../../../components/lab/ProjectFigure.jsx';

export * from '../../../components/lab/ProjectFigure.jsx';

/** Routine work is blue and elevated work is violet, and each is labelled as well. */
export const work = { routine: tone.work, elevated: tone.change };

export function Tick({ x, y, size = 6, color = tone.proof }) {
  return <path d={`M${x - size} ${y}l${size * 0.7} ${size * 0.8}l${size * 1.3} ${-size * 1.7}`} fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />;
}

/** The laboratory report with its one displayed value. */
export function Reading({ x, y, value, ok, w = 84 }) {
  const color = ok === undefined ? c.axis : ok ? tone.proof : tone.fault;
  return <g><path d={`M${x} ${y}H${x + w - 12}L${x + w} ${y + 12}V${y + 54}H${x}Z`} fill={c.plot} stroke={color} strokeWidth="2" strokeLinejoin="round" /><Note x={x + 10} y={y + 19} anchor="start" halo="none">stress</Note><Mark x={x + 10} y={y + 41} anchor="start" mono halo="none">{value}</Mark></g>;
}

/** Saved versions along a branch. `names` run from left to right. */
export function Commits({ x, y, gap = 90, names, strong = [], line = true, color = tone.work }) {
  return <g>{line && <path d={`M${x} ${y}H${x + gap * (names.length - 1)}`} stroke={color} strokeWidth="2.6" />}{names.map((name, index) => <g key={name}><circle cx={x + index * gap} cy={y} r="10" fill={c.plot} /><circle cx={x + index * gap} cy={y} r="10" fill={color} fillOpacity={strong.includes(name) ? 0.6 : 0.14} stroke={color} strokeWidth="2.4" /><Mark x={x + index * gap} y={y + 29} mono>{name}</Mark></g>)}</g>;
}

/** A checklist with ticked, open or missed lines. */
export function Checklist({ x, y, w = 150, title, rows, color = tone.work }) {
  return <g><rect x={x} y={y} width={w} height={34 + rows.length * 23} rx="5" fill={c.plot} stroke={color} strokeWidth="2" /><Mark x={x + 12} y={y + 21} anchor="start" weight={700} color={color} halo="none">{title}</Mark>{rows.map(([name, state = 'yes'], index) => { const at = y + 45 + index * 23; return <g key={name}>{state === 'yes' ? <Tick x={x + 17} y={at - 4} size={5} /> : state === 'no' ? <Cross x={x + 18} y={at - 4} size={4.5} /> : <rect x={x + 12} y={at - 10} width="11" height="11" fill="none" stroke={c.axis} strokeWidth="1.6" />}<Mark x={x + 32} y={at} anchor="start" halo="none">{name}</Mark></g>; })}</g>;
}

/** Requests as squares, `on` of them filled. */
export function Requests({ x, y, count, on, columns = 10, size = 13, gap = 4, color }) {
  return <g>{Array.from({ length: count }, (_, index) => <rect key={index} x={x + index % columns * (size + gap)} y={y + Math.floor(index / columns) * (size + gap)} width={size} height={size} rx="2" fill={color} fillOpacity={index < on ? 0.72 : 0.08} stroke={color} strokeWidth="1.4" />)}</g>;
}

/** Two groups side by side. Width is the share of requests and height is the share on time. */
export function MixBlocks({ x, y, w, h, routine, elevated, share }) {
  const split = w * share;
  return <g><rect x={x} y={y} width={w} height={h} fill={c.plot} stroke={c.line} />{[[0, split, routine, work.routine], [split, w, elevated, work.elevated]].map(([from, to, rate, color]) => <rect key={color} x={x + from} y={y + h - h * rate} width={to - from} height={h * rate} fill={color} fillOpacity=".34" stroke={color} strokeWidth="1.8" />)}</g>;
}
