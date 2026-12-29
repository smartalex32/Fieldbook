import React from 'react';
import { c, Mark, tone } from '../../../components/lab/ProjectFigure.jsx';

export * from '../../../components/lab/ProjectFigure.jsx';

/** Library book, centred on (x, y). */
export function Book({ x, y, s = 1, color = tone.need, label }) {
  return <g><g transform={`translate(${x} ${y}) scale(${s})`} stroke={color} strokeWidth="1.8" strokeLinejoin="round">
    <rect x="-9" y="-12" width="18" height="24" rx="2" fill={c.plot} /><rect x="-9" y="-12" width="18" height="24" rx="2" fill={color} fillOpacity=".25" />
    <path d="M-5 -12V12" /></g>{label && <Mark x={x} y={y + 12 * s + 15}>{label}</Mark>}</g>;
}

/** Returns station in the branch wall: a screen above a book slot. The top left corner is (x, y). */
export function Station({ x, y, w = 96, h = 96, screen = [], color = tone.work, strong = false, open = true }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="6" fill={c.plot} /><rect x={x} y={y} width={w} height={h} rx="6" fill={color} fillOpacity=".1" stroke={color} strokeWidth={strong ? 2.6 : 1.8} />
    <rect x={x + 7} y={y + 8} width={w - 14} height={h * 0.48} rx="3" fill={c.plot} stroke={color} strokeWidth="1.4" />
    {screen.map((line, index) => <Mark key={index} x={x + w / 2} y={y + 8 + h * 0.24 + 5 + (index - (screen.length - 1) / 2) * 16} halo="none">{line}</Mark>)}
    <rect x={x + w * 0.2} y={y + h * 0.7} width={w * 0.6} height="9" rx="2" fill={open ? c.ink : tone.fault} fillOpacity={open ? 0.75 : 0.35} />
  </g>;
}

/** Bin filled to `level` between 0 and 1, standing on `base`. */
export function Bin({ x, base, w = 70, h = 90, level = 0.5, color = tone.work }) {
  return <g><path d={`M${x} ${base - h}V${base}H${x + w}V${base - h}`} fill={c.plot} stroke={c.ink} strokeWidth="2.2" />
    {level > 0 && <rect x={x + 3} y={base - 2 - (h - 4) * Math.min(1, level)} width={w - 6} height={(h - 4) * Math.min(1, level)} fill={color} fillOpacity=".3" />}</g>;
}
