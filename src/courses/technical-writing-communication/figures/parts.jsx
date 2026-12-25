import React from 'react';
import { c } from '../../../components/lab/SystemFigure.jsx';
import { Mark } from '../../../components/lab/SceneFigure.jsx';

export { Arrow, c, Cross, Device, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
export { Mark } from '../../../components/lab/SceneFigure.jsx';
export { Curve, FigurePlot } from '../../../components/lab/FigurePlot.jsx';
export { Bubble, Colleague, Days, Guide, Reach, Scribble, Sheet, Strip, Text, Unknown } from '../../../components/lab/WorkFigure.jsx';

/*
 * One meaning per colour in every figure and lab of this course. A label, dash or symbol repeats it.
 * gateway: the gateway, the queue design and the engineers. service: the dashboard service and its log.
 * reader: the operator or the sponsor, and the action a text asks for. good: confirmed, clear, in time.
 * gap: a limit, or something nobody knows yet. bad: missing, late, or wording that misleads.
 * record: readings, pages and the design used today.
 */
export const tone = {
  gateway: c.primary, service: c.violet, reader: c.accent, good: c.secondary, gap: c.warning, bad: c.danger, record: c.ink, frame: c.axis,
};

/** One reading with its ID. A missing reading has a dashed outline. */
export const Reading = ({ x, y, id, color = tone.record, lost, w = 30 }) => <g><rect x={x - w / 2} y={y - 11} width={w} height="22" rx="4" fill={c.plot} /><rect x={x - w / 2} y={y - 11} width={w} height="22" rx="4" fill={color} fillOpacity={lost ? 0 : 0.16} stroke={lost ? tone.bad : color} strokeWidth="1.7" strokeDasharray={lost ? '4 3' : undefined} /><Mark x={x} y={y + 5} color={lost ? tone.bad : c.ink}>{id}</Mark></g>;

/** One written line. Each piece is a string or [string, 'cut' | 'new' | 'mark']. */
export function Written({ x, y, pieces, size = 14, anchor = 'start' }) {
  const looks = {
    cut: { fill: tone.bad, textDecoration: 'line-through' },
    new: { fill: tone.good, fontWeight: 700, textDecoration: 'underline' },
    mark: { fill: tone.reader, fontWeight: 700, textDecoration: 'underline' },
  };
  return <text x={x} y={y} fontSize={size} textAnchor={anchor} fill={c.ink} fontWeight="500">{pieces.map((piece, k) => typeof piece === 'string' ? <tspan key={k}>{piece}</tspan> : <tspan key={k} {...looks[piece[1]]}>{piece[0]}</tspan>)}</text>;
}

/** Recorded time with its error bound, on a time scale. */
export const Span = ({ x, low, high, y, color = tone.record }) => <g stroke={color} fill="none" strokeWidth="2.6"><path d={`M${low} ${y}H${high}M${low} ${y - 7}v14M${high} ${y - 7}v14`} /><circle cx={x} cy={y} r="4.5" fill={color} stroke="none" /></g>;

/** Stopwatch with a hand at `share` of a turn. */
export const Watch = ({ x, y, r = 16, share = 0.6, color = tone.record }) => <g fill="none" stroke={color} strokeWidth="2"><path d={`M${x} ${y - r}v-6M${x - 6} ${y - r - 6}h12`} /><circle cx={x} cy={y} r={r} fill={c.plot} /><path d={`M${x} ${y}L${x + Math.sin(share * 6.283) * r * 0.7} ${y - Math.cos(share * 6.283) * r * 0.7}`} strokeLinecap="round" /></g>;

/** Barrier across a road at (x, y), open or shut. */
export const Barrier = ({ x, y, open, color = tone.frame, w = 46 }) => <g stroke={color} strokeWidth="4" strokeLinecap="round"><path d={`M${x} ${y}v-34`} /><path d={open ? `M${x} ${y - 32}l${w * 0.35} ${-w * 0.8}` : `M${x} ${y - 28}h${w}`} strokeDasharray={open ? undefined : '9 6'} /></g>;
