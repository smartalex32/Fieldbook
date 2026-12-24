import React from 'react';
import { c, Label } from '../../../components/lab/SystemFigure.jsx';

export { Area, Axes2, Ground, RoverSide, RoverTop, Route, Target, Turn } from '../../../components/lab/MotionFigure.jsx';
export { Arrow, Box, c, Cross, Label, Tag, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
export { Curve, FigurePlot, linePath, samples } from '../../../components/lab/FigurePlot.jsx';

/*
 * One meaning per colour in every figure and lab of this course. Shape, dash or a label repeats it.
 * body: the machine and its real motion. sensed: readings and estimates. wanted: references and commands.
 * limit: actuator limits and tolerances. fault: disturbances, errors and faults. second: a second case or the world frame.
 */
export const tone = {
  body: c.primary, sensed: c.secondary, wanted: c.accent,
  limit: c.warning, fault: c.danger, second: c.violet, world: c.axis,
};

/** Conveyor seen from the side with one parcel on the belt. */
export function Conveyor({ x, y, w, parcel = 0.5, load = 1, name }) {
  const at = x + w * parcel;
  return <g>
    <rect x={x} y={y} width={w} height="18" rx="9" fill={tone.body} fillOpacity=".16" stroke={tone.body} strokeWidth="2.2" />
    {[x + 9, x + w - 9].map(cx => <circle key={cx} cx={cx} cy={y + 9} r="4.5" fill={c.plot} stroke={c.ink} strokeWidth="2" />)}
    {Array.from({ length: load }, (_, index) => <rect key={index} x={at - 12} y={y - 20 - index * 20} width="24" height="19" rx="2" fill={c.plot} stroke={c.ink} strokeWidth="1.8" />)}
    {name && <Label x={x + w / 2} y={y + 36} size={13}>{name}</Label>}
  </g>;
}

/** Circle where signals add, with an optional minus sign for the returning one. */
export function Sum({ x, y, r = 12 }) {
  return <g fill={c.plot} stroke={c.ink} strokeWidth="1.8"><circle cx={x} cy={y} r={r} /><path d={`M${x - 5} ${y}h10M${x} ${y - 5}v10`} /></g>;
}
