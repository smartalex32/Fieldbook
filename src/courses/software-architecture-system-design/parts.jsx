import React from 'react';
import { c } from '../../components/lab/SystemFigure.jsx';

export { Arrow, Box, c, Cross, Device, Fields, Label, Ladder, ladderHeight, Region, Tick, Tracks, Wire } from '../../components/lab/SystemFigure.jsx';
export {
  Cell, Envelope, Head, Lanes, lanesHeight, Lines, Note, Padlock, Page, Pointer, Rule, Screen, Slots,
} from '../../components/lab/LaneFigure.jsx';
export { Curve, FigurePlot } from '../../components/lab/FigurePlot.jsx';

/*
 * One meaning per colour in every figure and lab of this course. A shape, dash or label repeats it.
 * request: requests, calls and messages on their way. good: replies, confirmations and results that meet the promise.
 * stored: records that survive a restart. part: a module or process and what it does.
 * limit: deadlines, ceilings, waiting and boundaries. fault: failed, refused, lost or wrong. rest: links and everything idle.
 */
export const tone = {
  request: c.accent, good: c.secondary, stored: c.violet, part: c.primary, limit: c.warning, fault: c.danger, rest: c.axis,
};

/** Counted operations as dots, filled row by row. `toneOf(index)` returns the colour of one dot. */
export function Dots({ x, y, count, cols, gap = 10, r = 3.4, toneOf, hollow }) {
  return Array.from({ length: count }, (_, index) => {
    const colour = toneOf(index);
    return <circle key={index} cx={x + (index % cols) * gap} cy={y + Math.floor(index / cols) * gap} r={r}
      fill={hollow?.(index) ? c.plot : colour} stroke={colour} strokeWidth="1.4" />;
  });
}
