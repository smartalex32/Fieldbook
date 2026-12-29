import React from 'react';
import { c } from '../../../components/lab/SystemFigure.jsx';
import { Mark } from '../../../components/lab/SceneFigure.jsx';

export { Arrow, c, Cross, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
export { Mark } from '../../../components/lab/SceneFigure.jsx';
export { Curve, FigurePlot } from '../../../components/lab/FigurePlot.jsx';
export { Bar, Bubble, Colleague, Days, Guide, Reach, Scribble, Sheet, Strip, Text, Unknown } from '../../../components/lab/WorkFigure.jsx';

/*
 * One meaning per colour in every figure and lab of this course. A label, dash or symbol repeats it.
 * lead: Mara, and technical decisions. archive: Ivo, Collections Data and the archive.
 * ops: Nadia, Gallery Operations, the dashboard and going live. good: Sol, engineering work, and checks that pass.
 * gap: a limit, or something nobody has checked. bad: a lost or altered record, a failed check, time that does not fit.
 * record: readings, builds and pages.
 */
export const tone = {
  lead: c.primary, archive: c.violet, ops: c.accent, good: c.secondary, gap: c.warning, bad: c.danger, record: c.ink, frame: c.axis,
};

/** Humidity recorder: a box with a drop on it, centred on (x, y). */
export const Recorder = ({ x, y, color = tone.record }) => <g fill={color} fillOpacity=".14" stroke={color} strokeWidth="1.9"><rect x={x - 22} y={y - 26} width="44" height="52" rx="5" /><path d={`M${x} ${y - 16}C${x + 14} ${y + 2} ${x + 9} ${y + 13} ${x} ${y + 13}C${x - 9} ${y + 13} ${x - 14} ${y + 2} ${x} ${y - 16}Z`} fillOpacity=".3" /></g>;

/** Archive: a drum, centred on (x, y). */
export const Archive = ({ x, y, color = tone.archive }) => <g fill={color} fillOpacity=".16" stroke={color} strokeWidth="1.9"><path d={`M${x - 24} ${y - 16}v32a24 8 0 0 0 48 0v-32` } /><ellipse cx={x} cy={y - 16} rx="24" ry="8" /></g>;

/** Dashboard: a screen with a line on it, centred on (x, y). */
export const Dashboard = ({ x, y, color = tone.ops }) => <g fill={color} fillOpacity=".12" stroke={color} strokeWidth="1.9"><rect x={x - 28} y={y - 20} width="56" height="36" rx="4" /><path d={`M${x - 20} ${y + 4}l10 -10 9 6 9 -12 12 7`} fill="none" /><path d={`M${x} ${y + 16}v8M${x - 12} ${y + 24}h24`} /></g>;

/** Row of readings. `lost` lists the positions that never arrived. */
export const Readings = ({ x, y, n = 5, gap = 15, lost = [], color = tone.record }) => <g>{Array.from({ length: n }, (_, k) => lost.includes(k)
  ? <circle key={k} cx={x + k * gap} cy={y} r="5.5" fill="none" stroke={tone.bad} strokeWidth="1.8" strokeDasharray="3 2.5" />
  : <circle key={k} cx={x + k * gap} cy={y} r="5.5" fill={color} fillOpacity=".55" stroke={color} strokeWidth="1.5" />)}</g>;

/** Stopwatch with a hand at `share` of a turn. */
export const Watch = ({ x, y, r = 18, share = 0.6, color = tone.record }) => <g fill="none" stroke={color} strokeWidth="2"><path d={`M${x} ${y - r}v-6M${x - 6} ${y - r - 6}h12`} /><circle cx={x} cy={y} r={r} fill={c.plot} /><path d={`M${x} ${y}L${x + Math.sin(share * 6.283) * r * 0.7} ${y - Math.cos(share * 6.283) * r * 0.7}`} strokeLinecap="round" /></g>;

/** Padlock standing on y, open or closed. */
export const Lock = ({ x, y, color = tone.record, open }) => <g fill="none" stroke={color} strokeWidth="2.2"><rect x={x - 10} y={y - 16} width="20" height="16" rx="2" fill={color} fillOpacity=".22" /><path d={open ? `M${x - 6} ${y - 16}v-6a6 6 0 0 1 11 -3` : `M${x - 6} ${y - 16}v-5a6 6 0 0 1 12 0v5`} /></g>;

/** Build name in a small tag, centred on x. */
export const Build = ({ x, y, name, color = tone.record, w = 88, dash }) => <g><rect x={x - w / 2} y={y - 13} width={w} height="26" rx="4" fill={c.plot} /><rect x={x - w / 2} y={y - 13} width={w} height="26" rx="4" fill={color} fillOpacity=".13" stroke={color} strokeWidth="1.8" strokeDasharray={dash} /><Mark x={x} y={y + 5}>{name}</Mark></g>;
