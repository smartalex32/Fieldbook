import React from 'react';
import { Block, c, Label, Line } from '../../../components/lab/ModelParts.jsx';

/*
 * One meaning per colour in every figure and lab of this course. A shape, dash or label repeats it.
 * model: anything the program computed. bench: anything measured on the rig. exact: a reference worked out on its own.
 * low and high: the two fan settings (one ring and two rings on the fan). limit: a margin, a budget or a broken rule.
 * gap: missing or undecided evidence. frame: walls, ground and borders.
 */
export const tone = {
  model: c.primary, bench: c.secondary, exact: c.violet, low: c.cyan, high: c.accent, limit: c.danger, gap: c.warning, frame: c.axis,
};

/** Fan with one ring for the low setting and two for the high setting. */
export function Fan({ x, y, r = 12, high = false }) {
  const color = high ? tone.high : tone.low;
  return <g><circle cx={x} cy={y} r={r} fill={c.plot} stroke={color} strokeWidth="2.2" />{high && <circle cx={x} cy={y} r={r + 4} fill="none" stroke={color} strokeWidth="1.8" />}
    {[0, 120, 240].map(turn => <path key={turn} transform={`rotate(${turn} ${x} ${y})`} d={`M${x} ${y}q${r * 0.7} ${-r * 0.3} 0 ${-r * 0.8}`} fill={color} fillOpacity=".5" stroke={color} strokeWidth="1.4" />)}</g>;
}

/** Bench enclosure standing on y: fan in the left wall, heater on the floor, vent in the right wall. `opening` runs from 0 to 1. */
export function Rig({ x, y, w = 120, h = 84, opening = 0.5, high = false, fan = true, heat = 0.12, heater = true, children }) {
  const gap = 34 * opening;
  return <g>
    <rect x={x} y={y - h} width={w} height={h} fill={c.plot} /><rect x={x} y={y - h} width={w} height={h} fill={c.warning} fillOpacity={heat} />
    <Line d={`M${x + w} ${y - h / 2 - gap / 2}V${y - h}H${x}V${y}H${x + w}V${y - h / 2 + gap / 2}`} color={tone.frame} width={3} />
    {opening > 0 ? <Line d={`M${x + w} ${y - h / 2 - gap / 2}l${8 + 6 * opening} ${-4 - 6 * opening}M${x + w} ${y - h / 2 + gap / 2}l${8 + 6 * opening} ${4 + 6 * opening}`} color={c.ink} /> : <Line d={`M${x + w} ${y - h / 2 - 17}v34`} color={c.ink} width={4.5} />}
    {heater && <Line d={`M${x + w * 0.4} ${y - 7}l5 -6 6 6 6 -6 6 6 6 -6`} color={c.muted} width={2} />}
    {fan && <Fan x={x} y={y - h / 2} high={high} />}{children}
  </g>;
}

/** Probe: a stem with a round tip. */
export function Probe({ x, y, color = tone.bench, top = 18 }) {
  return <g><Line d={`M${x} ${y - top}V${y}`} color={color} width={2} /><circle cx={x} cy={y} r="4.5" fill={color} /></g>;
}

/** Interval with end caps and a dot at its centre, on a horizontal scale. */
export function Interval({ x1, x2, y, mid, color = tone.bench, width = 2.6 }) {
  return <g><Line d={`M${x1} ${y}H${x2}M${x1} ${y - 6}v12M${x2} ${y - 6}v12`} color={color} width={width} />{mid !== undefined && <circle cx={mid} cy={y} r="4.5" fill={color} />}</g>;
}

/** Person seen from the front, standing on y. */
export function Person({ x, y, color = c.ink, name }) {
  return <g><circle cx={x} cy={y - 40} r="8" fill={c.plot} stroke={color} strokeWidth="2" /><path d={`M${x - 14} ${y}v-14a14 14 0 0 1 28 0v14Z`} fill={color} fillOpacity=".16" stroke={color} strokeWidth="2" strokeLinejoin="round" />{name && <Label x={x} y={y + 18} size={13}>{name}</Label>}</g>;
}

/** Sheet of paper with a folded corner. */
export function Sheet({ x, y, w = 60, h = 74, color = c.ink, dash, children }) {
  return <g><path d={`M${x} ${y}H${x + w - 12}L${x + w} ${y + 12}V${y + h}H${x}Z`} fill={c.plot} stroke={color} strokeWidth="1.8" strokeDasharray={dash} strokeLinejoin="round" /><Line d={`M${x + w - 12} ${y}v12h12`} color={color} width={1.6} />{children}</g>;
}

/** Shaded range on a horizontal scale with a dashed line at each end. */
export function Band({ x1, x2, y, h, color = tone.bench }) {
  return <Block x={x1} y={y} w={x2 - x1} h={h} color={color} dash="6 4" open rx={0} />;
}
