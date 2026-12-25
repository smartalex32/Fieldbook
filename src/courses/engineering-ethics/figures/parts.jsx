import React from 'react';
import { c } from '../../../components/lab/SystemFigure.jsx';
import { Mark } from '../../../components/lab/SceneFigure.jsx';

export { Arrow, c, Cross, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
export { Mark } from '../../../components/lab/SceneFigure.jsx';
export { Curve, FigurePlot, samples } from '../../../components/lab/FigurePlot.jsx';
export { Person } from '../../../components/lab/MotionFigure.jsx';
export { Bar, Bubble, Colleague, Days, Guide, Reach, Scribble, Sheet, Strip, Text, Unknown } from '../../../components/lab/WorkFigure.jsx';

/*
 * One meaning per colour in every figure and lab of this course. A label, dash or symbol repeats it.
 * people: the people affected, and anything that helps them. decide: authority, decisions and signatures.
 * work: the engineer, the evidence and ordinary objects. unknown: a limit, or something nobody has checked.
 * harm: harm, failure or a route that must not be used. private: something brought in from outside, such as
 * a private interest and whatever it has influenced, a contractor’s drawing or a supplier’s new equipment.
 * burden: energy, money or time that someone has to spend.
 */
export const tone = {
  people: c.secondary, decide: c.primary, work: c.ink, unknown: c.warning, harm: c.danger, private: c.violet, burden: c.accent, frame: c.axis,
};

/** Display board on a post, standing on `ground`. An empty board has no lines. */
export function Board({ x, ground, w = 54, lines = [], color = tone.work, dash }) {
  return <g><path d={`M${x} ${ground}V${ground - 34}`} stroke={tone.frame} strokeWidth="4" /><rect x={x - w / 2} y={ground - 74} width={w} height="40" rx="4" fill={c.surface} stroke={color} strokeWidth="2" strokeDasharray={dash} />
    {lines.map((line, k) => <Mark key={k} x={x} y={ground - 49 + (k - (lines.length - 1) / 2) * 16} color={color}>{line}</Mark>)}</g>;
}

/** Ink signature, about 44 units wide. */
export const Signature = ({ x, y, color = tone.decide }) => <path d={`M${x} ${y}q6 -14 10 -2t9 -3t8 2t8 -5l10 4`} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />;

/** Lines of a record that have been blacked out. */
export const Redacted = ({ x, y, w, color = tone.work }) => <rect x={x} y={y - 9} width={w} height="11" fill={color} fillOpacity=".85" />;

/** Block of parcel lockers, `cols` by `rows`, with its top-left corner at (x, y). */
export function Lockers({ x, y, cols = 4, rows = 3, size = 17, color = tone.work, dash }) {
  return <g fill={color} fillOpacity={dash ? 0.03 : 0.16} stroke={color} strokeWidth="1.6" strokeDasharray={dash}>{Array.from({ length: cols * rows }, (_, k) => <rect key={k} x={x + (k % cols) * size} y={y + Math.floor(k / cols) * size} width={size} height={size} />)}</g>;
}
