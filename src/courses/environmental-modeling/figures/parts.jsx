import React from 'react';
import { FlowBand } from '../../../components/lab/GridFigure.jsx';
import { Arrow as LineArrow, c } from '../../../components/lab/SystemFigure.jsx';

export * from '../../../components/lab/GridFigure.jsx';
export * from '../../../components/lab/SceneFigure.jsx';
export { Area, Person, Target } from '../../../components/lab/MotionFigure.jsx';
export { Box, c, Cross, Label, Region, Tag, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
export { Curve, FigurePlot, linePath, samples } from '../../../components/lab/FigurePlot.jsx';
export { Dimension } from '../../../components/lab/FigureKit.jsx';

/* One meaning per colour in every figure and lab of this course. A label or dash repeats it. */
export const tone = {
  water: c.primary, land: c.warning, life: c.secondary, heat: c.accent, store: c.violet, load: c.danger, world: c.axis,
};

/** Line arrow. A thick one becomes a band, so that its head stays visible. */
export function Arrow({ x1, y1, x2, y2, color, width = 2.4, dashed }) {
  return width > 3.6
    ? <FlowBand x1={x1} y1={y1} x2={x2} y2={y2} size={width * 1.2} tone={color} />
    : <LineArrow x1={x1} y1={y1} x2={x2} y2={y2} color={color} width={width} dashed={dashed} />;
}

/** Slanted rain streaks inside a rectangle. */
export function Rain({ x, y, w, h, count = 14 }) {
  return <g stroke={tone.water} strokeWidth="1.8" strokeLinecap="round">{Array.from({ length: count }, (_, k) => {
    const px = x + ((k * 0.755) % 1) * w;
    const py = y + ((k * 0.57) % 1) * (h - 9);
    return <path key={k} d={`M${px + 3} ${py}l-3 9`} />;
  })}</g>;
}

export function Cloud({ x, y, scale = 1, color = tone.world }) {
  return <path transform={`translate(${x} ${y}) scale(${scale})`} d="M-26 12a12 12 0 0 1 1-24 17 17 0 0 1 32-5 14 14 0 0 1 17 14 8 8 0 0 1 0 15Z" fill={c.plot} stroke={color} strokeWidth={2 / scale} />;
}

/** Tuft of reeds standing on `y`. */
export function Reeds({ x, y, h = 26 }) {
  return <g fill="none" stroke={tone.life} strokeWidth="2" strokeLinecap="round">
    {[-8, -3, 2, 7].map((dx, k) => <path key={dx} d={`M${x + dx} ${y}q${k % 2 ? 2 : -2} ${-h / 2} ${dx / 3} ${-h * (k % 2 ? 0.8 : 1)}`} />)}
    <path d={`M${x - 10.5} ${y - h}v6M${x + 2.6} ${y - h}v6`} strokeWidth="4" />
  </g>;
}

export function Tree({ x, y, h = 40, color = tone.life }) {
  return <g><path d={`M${x} ${y}V${y - h * 0.5}`} stroke={tone.land} strokeWidth="4" strokeLinecap="round" /><circle cx={x} cy={y - h * 0.68} r={h * 0.32} fill={c.plot} /><circle cx={x} cy={y - h * 0.68} r={h * 0.32} fill={color} fillOpacity=".32" stroke={color} strokeWidth="1.8" /></g>;
}

/** Frog seen from the front, centred on (x, y) and about 20 units wide. */
export function Frog({ x, y, scale = 1, color = tone.life }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}><ellipse cy="2" rx="9" ry="6.5" fill={color} /><circle cx="-5" cy="-4.5" r="3.4" fill={color} /><circle cx="5" cy="-4.5" r="3.4" fill={color} /><circle cx="-5" cy="-5" r="1.3" fill={c.plot} /><circle cx="5" cy="-5" r="1.3" fill={c.plot} /><path d="M-9 7l-4 2M9 7l4 2" stroke={color} strokeWidth="2.4" strokeLinecap="round" /></g>;
}

export function Fish({ x, y, scale = 1, color = tone.water }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} fill={color}><ellipse rx="13" ry="6" /><path d="M10 0l10 -6v12Z" /><circle cx="-7" cy="-1.5" r="1.4" fill={c.plot} /></g>;
}

/** Winding stream between two points, drawn as a wide stroke with an arrow at the end. */
export function Stream({ d, width = 7, opacity = 0.55 }) {
  return <path d={d} fill="none" stroke={tone.water} strokeOpacity={opacity} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />;
}

/** Up and down pair of arrows for an exchange. */
export function Flow({ x1, y1, x2, y2, color = tone.water, width = 2.8, dash }) {
  return <Arrow x1={x1} y1={y1} x2={x2} y2={y2} color={color} width={width} dashed={dash} />;
}
