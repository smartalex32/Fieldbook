import React from 'react';
import { c, Label } from '../../../components/lab/SystemFigure.jsx';
import { Mark } from '../../../components/lab/SceneFigure.jsx';
import { Strip } from '../../../components/lab/WorkFigure.jsx';

export { Arrow, c, Cross, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
export { Mark } from '../../../components/lab/SceneFigure.jsx';
export { Curve, FigurePlot } from '../../../components/lab/FigurePlot.jsx';
export { Bar, Bubble, Colleague, Days, Guide, Reach, Scribble, Sheet, Strip, Text, Unknown } from '../../../components/lab/WorkFigure.jsx';

/*
 * One meaning per colour in every figure and lab of this course. A letter, dash or symbol repeats it.
 * firmware: activities B and D. fixture: activities C and E. trial: activities F and G. start: activity A.
 * good: checked or accepted, and time to spare. late: a slip, a shortfall or an overload.
 * limit: a promised day, a ceiling or a capacity. plan: the approved baseline, always dashed or unfilled.
 */
export const tone = {
  start: c.ink, firmware: c.primary, fixture: c.accent, trial: c.violet, good: c.secondary, late: c.danger, limit: c.warning, plan: c.muted, frame: c.axis,
};
export const toneOf = { A: tone.start, B: tone.firmware, C: tone.fixture, D: tone.firmware, E: tone.fixture, F: tone.trial, G: tone.trial };

/** Working-day axis with ticks at `days` and one title. */
export const DayAxis = ({ x, y, days, title = 'Working days from the start', at }) => <g><path d={`M${x(days[0])} ${y}H${x(days.at(-1))}`} stroke={c.axis} strokeWidth="2" />{days.map(day => <g key={day}><path d={`M${x(day)} ${y - 4}v8`} stroke={c.axis} strokeWidth="2" /><Label x={x(day)} y={y + 20} size={13} mono weight={500} tone={c.muted}>{day}</Label></g>)}{title && <Mark x={at ?? (x(days[0]) + x(days.at(-1))) / 2} y={y + 38}>{title}</Mark>}</g>;

/** Activity bar from one working-day boundary to another, with its letter inside. */
export const Activity = ({ id, x, y, from, to, h = 26, color = toneOf[id], dash, text = id }) => <Strip x={x(from)} y={y} w={x(to) - x(from)} h={h} tone={color} dash={dash} text={text} />;

/** Data logger: a box with a small screen and a probe, centred on (x, y). */
export const Logger = ({ x, y, color = tone.firmware, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`} fill={color} fillOpacity=".14" stroke={color} strokeWidth="1.9"><rect x="-22" y="-26" width="44" height="44" rx="5" /><path d="M-15 -8l7 -7 7 5 7 -8 8 6" fill="none" /><path d="M-14 8h28" /><path d="M0 18v12" fill="none" /><circle cy="33" r="4" fillOpacity=".5" /></g>;

/** Test fixture: a clamp that holds the logger still, centred on (x, y). */
export const Fixture = ({ x, y, color = tone.fixture, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`} fill={color} fillOpacity=".2" stroke={color} strokeWidth="2"><path d="M-30 26h60v-9h-60ZM-30 17v-36h9v36M21 17v-36h9v36" /><path d="M-21 -6h10M21 -6h-10" strokeWidth="4" /></g>;

/** Bell for the alarms that stay in place, centred on (x, y). */
export const Bell = ({ x, y, color = tone.plan }) => <g fill={color} fillOpacity=".18" stroke={color} strokeWidth="2"><path d={`M${x - 16} ${y + 10}C${x - 10} ${y + 4} ${x - 13} ${y - 16} ${x} ${y - 16}C${x + 13} ${y - 16} ${x + 10} ${y + 4} ${x + 16} ${y + 10}Z`} /><path d={`M${x - 5} ${y + 14}a5 5 0 0 0 10 0`} fill="none" /></g>;

/** Coin pile: one block for each thousand euros, `cols` wide, standing on y. */
export const Thousands = ({ x, y, n, color, cols = 2, size = 11, dash, opacity = 0.4 }) => <g>{Array.from({ length: n }, (_, k) => <rect key={k} x={x + (k % cols) * size} y={y - (Math.floor(k / cols) + 1) * size} width={size - 1.5} height={size - 1.5} rx="1.5" fill={color} fillOpacity={opacity} stroke={color} strokeWidth="1.2" strokeDasharray={dash} />)}</g>;
