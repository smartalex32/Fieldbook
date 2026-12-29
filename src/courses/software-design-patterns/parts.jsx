import React from 'react';
import { c, Label } from '../../components/lab/SystemFigure.jsx';

export { Arrow, Box, c, Cross, Device, Fields, Label, Region, Tick, Wire } from '../../components/lab/SystemFigure.jsx';
export {
  Cell, Envelope, Head, Lanes, lanesHeight, Lines, Note, Padlock, Page, Pointer, Rule, Screen, Slots,
} from '../../components/lab/LaneFigure.jsx';

/*
 * One meaning per colour in every figure and lab of this course. A shape, dash or label repeats it.
 * call: a call or request on its way. good: a returned value or a result that keeps the promise.
 * stored: saved state, records and history. part: an object or module and what it does.
 * swap: the piece that can be exchanged, or that has to change. fault: a wrong, lost or refused result. rest: everything idle.
 */
export const tone = {
  call: c.accent, good: c.secondary, stored: c.violet, part: c.primary, swap: c.warning, fault: c.danger, rest: c.axis,
};

/** Horizontal ruler in editor units. `px` maps a position to the drawing. */
export function Ruler({ y, px, from = 0, to, step = 10 }) {
  const marks = Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, index) => from + index * step);
  return <g>
    <path d={`M${px(from)} ${y}H${px(to)}`} stroke={tone.rest} strokeWidth="1.8" />
    {marks.map(mark => <g key={mark}><path d={`M${px(mark)} ${y - 5}v10`} stroke={tone.rest} strokeWidth="1.6" /><Label x={px(mark)} y={y + 20} size={13} weight={500} tone={c.muted} mono>{mark}</Label></g>)}
  </g>;
}

/** The two shapes of the drawing editor. (x, y) is the top left corner. */
export function EditorNote({ x, y, w = 40, h = 30, colour = tone.part, dash }) {
  return <g><path d={`M${x} ${y}H${x + w - 8}L${x + w} ${y + 8}V${y + h}H${x}Z`} fill={colour} fillOpacity=".25" stroke={colour} strokeWidth="1.8" strokeDasharray={dash} />{!dash && <path d={`M${x + 7} ${y + h * 0.45}h${w - 16}M${x + 7} ${y + h * 0.7}h${w - 22}`} stroke={colour} strokeWidth="1.8" />}</g>;
}
export function EditorRect({ x, y, w = 40, h = 30, colour = tone.part, dash }) {
  return <rect x={x} y={y} width={w} height={h} fill={colour} fillOpacity={dash ? 0.05 : 0.25} stroke={colour} strokeWidth="1.8" strokeDasharray={dash} />;
}

/** Lines of code on a plain ground. A line is text or [text, colour]. */
export function Code({ x, y, lines, gap = 18 }) {
  return lines.map((line, index) => { const [text, colour] = Array.isArray(line) ? line : [line]; return <Label key={index} x={x} y={y + index * gap} anchor="start" size={13} weight={550} mono tone={colour ?? c.ink}>{text}</Label>; });
}
