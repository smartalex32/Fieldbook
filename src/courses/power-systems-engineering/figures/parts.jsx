import React from 'react';
import { c, Label, Wire } from '../../../components/lab/SystemFigure.jsx';

export * from '../../../components/lab/GridFigure.jsx';
export { Arrow, Box, c, Cross, Label, Region, Tag, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
export { Curve, FigurePlot, linePath, samples } from '../../../components/lab/FigurePlot.jsx';

/*
 * One meaning per colour in every figure and lab of this course. Shape, dash or a label repeats it.
 * The three phases use a, b and c, always with a solid, long-dash and dotted line.
 */
export const tone = {
  voltage: c.primary, current: c.accent, active: c.secondary, reactive: c.violet,
  limit: c.warning, fault: c.danger, world: c.axis,
};
export const phases = [
  { name: 'a', color: c.primary, dash: undefined },
  { name: 'b', color: c.accent, dash: '8 4' },
  { name: 'c', color: c.secondary, dash: '2 4' },
];

/** The three sequence patterns. No lesson that uses them shows a limit, so positive can borrow its colour and stay apart from phase c. */
export const sequenceTone = { zero: c.ink, positive: tone.limit, negative: tone.reactive };

/** Small text in the muted colour. */
export function Note({ x, y, anchor = 'middle', children, color = c.muted }) {
  return <Label x={x} y={y} anchor={anchor} size={13} weight={550} tone={color}>{children}</Label>;
}

/** Size-13 label. */
export function Mark({ x, y, anchor = 'middle', color = c.ink, mono = false, children }) {
  return <Label x={x} y={y} anchor={anchor} size={13} tone={color} mono={mono}>{children}</Label>;
}

export function Earthline({ y, x1 = 8, x2 = 392 }) {
  return <Wire d={`M${x1} ${y}H${x2}`} tone={c.axis} width={1.6} />;
}
