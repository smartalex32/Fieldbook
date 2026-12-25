import React from 'react';
import { c, tone } from '../../../components/lab/ProjectFigure.jsx';

export * from '../../../components/lab/ProjectFigure.jsx';
export { Ladder, ladderHeight } from '../../../components/lab/SystemFigure.jsx';

/** Water-level station ST-01 beside its stream. About 96 units wide and 100 high, measured from the top left. */
export function StreamStation({ x, y, s = 1, color = tone.work, quiet = false, level = 0 }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={`M44 ${78 - level}q7 -5 14 0t14 0t14 0t10 -2V100H44Z`} fill={tone.need} fillOpacity=".16" stroke={tone.need} strokeWidth="1.8" />
    <path d="M0 100V88H26L44 100Z" fill={c.axis} fillOpacity=".25" stroke={c.axis} strokeWidth="1.6" />
    <path d="M14 88V18" stroke={color} strokeWidth="3" /><path d="M14 40H64V94" stroke={color} strokeWidth="2.2" />
    <rect x="2" y="44" width="24" height="28" rx="3" fill={c.plot} /><rect x="2" y="44" width="24" height="28" rx="3" fill={color} fillOpacity=".2" stroke={color} strokeWidth="2" />
    <circle cx="14" cy="14" r="4" fill={color} />{!quiet && <path d="M24 6a12 12 0 0 1 0 16M31 1a20 20 0 0 1 0 26" stroke={tone.proof} strokeWidth="2" />}
    <path d="M60 52H68M60 62H68M60 72H68" stroke={color} strokeWidth="1.8" />
  </g>;
}
