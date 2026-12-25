import React from 'react';
import { c } from '../../../components/lab/SystemFigure.jsx';

export { Arrow, c, Cross, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
export { Mark } from '../../../components/lab/SceneFigure.jsx';
export { Bar, Bubble, Colleague, Days, Guide, Reach, Scribble, Sheet, Strip, Text, Unknown } from '../../../components/lab/WorkFigure.jsx';

/*
 * One meaning per colour in every figure and lab of this course. A label, dash or symbol repeats it.
 * manager: Mira, and what a manager decides or promises. team: the people doing the work, and work that fits.
 * lead: Inez, and technical decisions. owner: Ari, and commitments shared with other teams.
 * record: work, pages and evidence. open: a gap, a question or something nobody has checked.
 * short: work that does not fit, harm, or a claim the evidence does not support.
 */
export const tone = {
  manager: c.primary, team: c.secondary, lead: c.violet, owner: c.accent, record: c.ink, open: c.warning, short: c.danger, frame: c.axis,
};

/** Chain link, whole or missing: the verification link in a handoff. */
export const Link = ({ x, y, color = tone.team, missing }) => <g fill="none" stroke={missing ? tone.open : color} strokeWidth="2.6" strokeDasharray={missing ? '3 3' : undefined}><rect x={x - 13} y={y - 5} width="16" height="10" rx="5" /><rect x={x - 3} y={y - 5} width="16" height="10" rx="5" /></g>;

/** Padlock, about 18 units wide, standing on y. */
export const Lock = ({ x, y, color = tone.short }) => <g fill="none" stroke={color} strokeWidth="2.2"><rect x={x - 9} y={y - 14} width="18" height="14" rx="2" fill={color} fillOpacity=".2" /><path d={`M${x - 5.5} ${y - 14}v-5a5.5 5.5 0 0 1 11 0v5`} /></g>;

/** Clock face with one hand. `turn` is in degrees from twelve. */
export const Clock = ({ x, y, r = 11, turn = 90, color = tone.record }) => <g fill="none" stroke={color} strokeWidth="2"><circle cx={x} cy={y} r={r} fill={c.plot} /><path d={`M${x} ${y - r * 0.65}V${y}L${x + Math.sin(turn * Math.PI / 180) * r * 0.6} ${y - Math.cos(turn * Math.PI / 180) * r * 0.6}`} strokeLinejoin="round" strokeLinecap="round" /></g>;

/** Door in a frame, standing on y. */
export const Door = ({ x, y, w = 40, h = 62, color = tone.record, open }) => <g><rect x={x - w / 2} y={y - h} width={w} height={h} fill={color} fillOpacity={open ? 0.06 : 0.22} stroke={color} strokeWidth="2" />{open ? <path d={`M${x - w / 2} ${y - h}l${w * 0.55} 9v${h - 4}L${x - w / 2} ${y}Z`} fill={color} fillOpacity=".28" stroke={color} strokeWidth="1.6" /> : <circle cx={x + w / 2 - 8} cy={y - h / 2} r="2.4" fill={color} />}</g>;
