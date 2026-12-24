import React from 'react';
import { c, Label } from '../../../components/lab/SystemFigure.jsx';
import { Mark, Water } from '../../../components/lab/SceneFigure.jsx';

export { Ground, Mark, Note, Tank, Water } from '../../../components/lab/SceneFigure.jsx';
export { Resistor, Sun } from '../../../components/lab/GridFigure.jsx';
export { Area, Person, Route, Turn } from '../../../components/lab/MotionFigure.jsx';
export { Arrow, Box, c, Cross, Label, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
export { Curve, FigurePlot, linePath, samples } from '../../../components/lab/FigurePlot.jsx';
export { Dimension } from '../../../components/lab/FigureKit.jsx';

/* One meaning per colour in every figure and lab of this course. A shape, dash or label repeats it. */
export const tone = {
  truth: c.secondary, reading: c.primary, model: c.accent, limit: c.warning, spread: c.violet, fault: c.danger, world: c.axis,
};

/** Fixed, normally spread values with a mean of 0 and a standard deviation of 1. */
export const scatter = [-0.31, 0.88, -1.24, 0.42, 1.36, -0.67, 0.05, -1.61, 0.71, -0.12, 1.79, -0.94, 0.27, -0.45, 1.05, -1.1];

export const bell = (x, centre, spread) => Math.exp(-0.5 * ((x - centre) / spread) ** 2);

/** Temperature probe hanging from its cable. (x, y) is the tip. */
export function Probe({ x, y, cable, color = tone.reading, h = 34 }) {
  return <g>
    {cable !== undefined && <path d={`M${x} ${y - h}V${cable}`} stroke={c.ink} strokeWidth="2" fill="none" />}
    <rect x={x - 5} y={y - h} width="10" height={h - 8} rx="3" fill={c.plot} stroke={color} strokeWidth="2" />
    <rect x={x - 3.5} y={y - 12} width="7" height="12" rx="3.5" fill={color} />
  </g>;
}

/** Instrument with a number on its display, centred on x. */
export function Meter({ x, y, w = 92, value, name, color = tone.reading }) {
  return <g>
    <rect x={x - w / 2} y={y} width={w} height="38" rx="6" fill={c.surfaceMuted} stroke={color} strokeWidth="2" />
    <rect x={x - w / 2 + 6} y={y + 7} width={w - 12} height="24" rx="3" fill={c.plot} stroke={c.axis} strokeWidth="1" />
    <Label x={x} y={y + 24} size={14} mono>{value}</Label>
    {name && <Mark x={x} y={y - 8}>{name}</Mark>}
  </g>;
}

/** Laboratory bath filled with water. */
export function Bath({ x, y, w, h = 70, warm = false }) {
  return <g>
    <Water x={x + 3} y={y + 12} w={w - 6} h={h - 15} tone={warm ? c.accent : c.primary} opacity={0.22} />
    <path d={`M${x} ${y}V${y + h}H${x + w}V${y}`} fill="none" stroke={c.axis} strokeWidth="2.6" strokeLinejoin="round" />
  </g>;
}

/** Stream seen from the side, with its bed below the water. */
export function Stream({ y = 70, h = 80, x1 = 0, x2 = 400 }) {
  return <g>
    <Water x={x1} y={y} w={x2 - x1} h={h} />
    <path d={`M${x1} ${y + h}q${(x2 - x1) / 4} -10 ${(x2 - x1) / 2} 0t${(x2 - x1) / 2} 0v14H${x1}Z`} fill={c.axis} fillOpacity=".35" stroke={c.axis} strokeWidth="1.4" />
  </g>;
}

/** Tree whose crown shades the water beside it. */
export function ShadeTree({ x, y, h = 60 }) {
  return <g><path d={`M${x} ${y}V${y - h * 0.5}`} stroke={c.axis} strokeWidth="6" strokeLinecap="round" />
    <ellipse cx={x} cy={y - h * 0.68} rx={h * 0.62} ry={h * 0.32} fill={c.plot} /><ellipse cx={x} cy={y - h * 0.68} rx={h * 0.62} ry={h * 0.32} fill={c.secondary} fillOpacity=".3" stroke={c.secondary} strokeWidth="1.8" /></g>;
}

/** Row of readings. `open` marks the second instrument or operator. */
export function Dots({ points, open = false, r = 4.6, color = tone.reading }) {
  return points.map(([x, y], k) => <circle key={k} cx={x} cy={y} r={r} fill={open ? c.plot : color} stroke={color} strokeWidth="2" />);
}

/** Diamond for a mean or an inferred value. */
export function Diamond({ x, y, r = 7, color = tone.reading }) {
  return <path d={`M${x} ${y - r}L${x + r} ${y}L${x} ${y + r}L${x - r} ${y}Z`} fill={color} />;
}

/** Interval with end caps and a centre dot. */
export function Interval({ x1, x2, y, color = tone.spread, h = 14 }) {
  return <g>
    <rect x={x1} y={y - h / 2} width={Math.max(0, x2 - x1)} height={h} fill={color} fillOpacity=".22" />
    <path d={`M${x1} ${y - h / 2 - 3}v${h + 6}M${x1} ${y}H${x2}M${x2} ${y - h / 2 - 3}v${h + 6}`} stroke={color} strokeWidth="2.2" fill="none" />
    <circle cx={(x1 + x2) / 2} cy={y} r="4.5" fill={color} />
  </g>;
}

/** Horizontal number line. Ticks are [value, label] pairs. */
export function NumberLine({ y, x1, x2, domain, ticks }) {
  const px = value => x1 + (value - domain[0]) * (x2 - x1) / (domain[1] - domain[0]);
  return <g>
    <path d={`M${x1} ${y}H${x2}` + ticks.map(([value]) => `M${px(value)} ${y - 5}v10`).join('')} stroke={c.axis} strokeWidth="1.8" fill="none" />
    {ticks.map(([value, text]) => <Label key={value} x={px(value)} y={y + 21} size={13} weight={500} tone={c.muted} mono>{text}</Label>)}
  </g>;
}
