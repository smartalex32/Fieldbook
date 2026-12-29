import React from 'react';
import { c, Mark } from '../../../components/lab/ModelParts.jsx';

/*
 * One meaning per colour in every figure and lab of this course. A dash, shape or label repeats it.
 * exact: the exact or true answer, solid. solver: a numerical solver, long dashes. learned: a fitted model, short dashes.
 * start: the starting profile or an input. reading: a measurement or training sample, dot. fault: an error, a miss or a limit.
 */
export const tone = {
  exact: c.secondary, solver: c.primary, learned: c.violet, start: c.accent, reading: c.warning, fault: c.danger, frame: c.axis,
};
export const dash = { solver: '9 5', learned: '4 3', start: '10 3 3 3' };

/** Smooth path through [x, y] pairs that are already in drawing units. */
export const path = points => 'M' + points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');

/** Box with one or two short lines, for something that really is a part of a program. */
export function Part({ x, y, w = 90, h = 38, color = tone.learned, children }) {
  return <g><rect x={x} y={y} width={w} height={h} rx="6" fill={c.plot} /><rect x={x} y={y} width={w} height={h} rx="6" fill={color} fillOpacity=".14" stroke={color} strokeWidth="2" /><Mark x={x + w / 2} y={y + h / 2 + 5}>{children}</Mark></g>;
}

/** Bar between two mounts, coloured by its excess temperature, 0 to 1 K. */
export function Strip({ x, y, w, h = 22, at, cells = 24 }) {
  return <g>{Array.from({ length: cells }, (_, k) => <rect key={k} x={x + k * w / cells} y={y} width={w / cells + 0.4} height={h} fill={tone.start} fillOpacity={0.06 + 0.75 * Math.max(0, Math.min(1, at((k + 0.5) / cells)))} />)}<rect x={x} y={y} width={w} height={h} fill="none" stroke={tone.frame} strokeWidth="1.8" />{[x - 9, x + w].map(place => <rect key={place} x={place} y={y - 9} width="9" height={h + 18} fill={c.muted} fillOpacity=".65" />)}</g>;
}
