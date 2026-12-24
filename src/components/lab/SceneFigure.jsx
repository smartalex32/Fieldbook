import React from 'react';
import { c, Label, Wire } from './SystemFigure.jsx';

/* Ground, water, tanks and small labels for outdoor scenes. Coordinates are SVG units. */

/** Small text in the muted colour. */
export function Note({ x, y, anchor = 'middle', children, color = c.muted }) {
  return <Label x={x} y={y} anchor={anchor} size={13} weight={550} tone={color}>{children}</Label>;
}

/** Size-13 label. */
export function Mark({ x, y, anchor = 'middle', color = c.ink, mono = false, children }) {
  return <Label x={x} y={y} anchor={anchor} size={13} tone={color} mono={mono}>{children}</Label>;
}

export function Ground({ y, x1 = 8, x2 = 392, depth = 0 }) {
  return <g>{depth > 0 && <rect x={x1} y={y} width={x2 - x1} height={depth} fill={c.axis} fillOpacity=".16" />}<Wire d={`M${x1} ${y}H${x2}`} tone={c.axis} width={1.8} /></g>;
}

/** Body of water with a wavy surface at `y`. */
export function Water({ x, y, w, h, opacity = 0.28, tone = c.primary }) {
  const waves = Math.max(1, Math.round(w / 16));
  const step = w / waves / 2;
  const top = Array.from({ length: waves }, () => `q${step / 2} -3 ${step} 0t${step} 0`).join('');
  return <g><path d={`M${x} ${y}${top}V${y + h}H${x}Z`} fill={tone} fillOpacity={opacity} /><path d={`M${x} ${y}${top}`} fill="none" stroke={tone} strokeWidth="1.8" /></g>;
}

/** Upright tank filled to `level` between 0 and 1. */
export function Tank({ x, y, w = 60, h = 80, level = 0.7, color = c.violet }) {
  const inner = h - 6;
  return <g>
    <rect x={x - w / 2} y={y - h} width={w} height={h} rx="5" fill={c.plot} stroke={c.axis} strokeWidth="2.4" />
    {level > 0 && <rect x={x - w / 2 + 3} y={y - 3 - inner * level} width={w - 6} height={inner * level} rx="3" fill={color} fillOpacity=".38" />}
  </g>;
}

/** Pump or turbine: a circle with a wheel. */
export function Wheel({ x, y, r = 14, color = c.ink, turn = 0 }) {
  return <g><circle cx={x} cy={y} r={r} fill={c.plot} stroke={color} strokeWidth="2.2" />
    {[0, 60, 120].map(a => <path key={a} transform={`rotate(${a + turn} ${x} ${y})`} d={`M${x} ${y - r * 0.72}V${y + r * 0.72}`} stroke={color} strokeWidth="2" />)}</g>;
}

/** Column of a fixed-scale bar chart, standing on `base`. */
export function Column({ x, base, w = 44, h, color, dash, opacity = 0.35 }) {
  return <rect x={x - w / 2} y={base - h} width={w} height={Math.max(0, h)} rx="2" fill={color} fillOpacity={opacity} stroke={color} strokeWidth="1.8" strokeDasharray={dash} />;
}
