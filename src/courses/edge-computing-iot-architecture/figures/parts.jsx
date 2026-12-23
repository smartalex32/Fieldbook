import React from 'react';
import { c, Label } from '../../../components/lab/SystemFigure.jsx';

/*
 * One colour, one meaning, in every drawing and lab of this course:
 * observation  measured readings and images, and the sensors that make them (accent)
 * compute      models, processors and the estimates they produce (violet)
 * decision     actions, alerts and confirmations, and anything that meets its goal (teal)
 * link         radio, backhaul and bytes on the move (blue)
 * wait         waiting, limits, deadlines and reserves (amber)
 * fault        lost, late, broken or not allowed (rose)
 * idle         asleep, empty, switched off or in the background (grey)
 * The three kinds of data also differ in shape. See Kind below.
 */
export const tone = {
  observation: c.accent, compute: c.violet, decision: c.secondary, link: c.primary,
  wait: c.warning, fault: c.danger, idle: c.axis,
};

/** Label at the small size most parts of a drawing use. */
export const Note = props => <Label size={13} {...props} />;

/** Filled block with an optional label in the middle. */
export function Bar({ x, y, w, h = 26, color = tone.link, label, dash, strong = false, size = 13 }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="3" fill={c.plot} />
    <rect x={x} y={y} width={w} height={h} rx="3" fill={color} fillOpacity={dash ? 0.05 : strong ? 0.36 : 0.2} stroke={color} strokeWidth="1.6" strokeDasharray={dash} />
    {label !== undefined && <Label x={x + w / 2} y={y + h / 2 + 5} size={size} halo="none">{label}</Label>}
  </g>;
}

/** Observation: round ends. Estimate: dashed outline. Decision: square with a heavy outline. */
export function Kind({ kind, x, y, w, h = 32, lines, size = 13 }) {
  const color = { observation: tone.observation, estimate: tone.compute, decision: tone.decision }[kind];
  const rx = { observation: h / 2, estimate: 6, decision: 1 }[kind];
  return <g>
    <rect x={x} y={y} width={w} height={h} rx={rx} fill={c.plot} />
    <rect x={x} y={y} width={w} height={h} rx={rx} fill={color} fillOpacity=".14" stroke={color}
      strokeWidth={kind === 'decision' ? 2.8 : 1.8} strokeDasharray={kind === 'estimate' ? '6 3' : undefined} />
    {lines.map((line, index) => <Label key={line} x={x + w / 2} y={y + h / 2 + 5 + (index - (lines.length - 1) / 2) * 17}
      size={size} weight={index ? 500 : 650} halo="none">{line}</Label>)}
  </g>;
}

export function Axis({ x, y, ticks, from = ticks[0], to = ticks.at(-1), unit, format = String }) {
  return <g>
    <line x1={x(from)} x2={x(to)} y1={y} y2={y} stroke={c.axis} strokeWidth="1.5" />
    {ticks.map(tick => <g key={tick}>
      <line x1={x(tick)} x2={x(tick)} y1={y} y2={y + 5} stroke={c.axis} strokeWidth="1.5" />
      <Label x={x(tick)} y={y + 19} size={13} mono weight={500} tone={c.muted}>{format(tick)}</Label>
    </g>)}
    {unit && <Label x={(x(from) + x(to)) / 2} y={y + 37} size={13} weight={550} tone={c.muted}>{unit}</Label>}
  </g>;
}

export function Limit({ x, top, bottom, label, anchor = 'middle', color = tone.wait }) {
  return <g>
    <line x1={x} x2={x} y1={top} y2={bottom} stroke={color} strokeWidth="2.2" strokeDasharray="6 4" />
    <Label x={x} y={top - 6} anchor={anchor} size={13} tone={color}>{label}</Label>
  </g>;
}

export const plot = points => 'M' + points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');

export function Camera({ x, y, color = tone.observation }) {
  return <g transform={`translate(${x} ${y})`} stroke={color} strokeWidth="1.8">
    <rect x="-15" y="-9" width="24" height="18" rx="3" fill={c.plot} /><rect x="-15" y="-9" width="24" height="18" rx="3" fill={color} fillOpacity=".18" />
    <path d="M9 -4L17 -8V8L9 4Z" fill={color} fillOpacity=".3" /><circle cx="-4" cy="0" r="4.5" fill="none" />
  </g>;
}

/** The automatic water sampler: a bottle with a pump on top. */
export function Sampler({ x, y, color = tone.decision, full = true }) {
  return <g transform={`translate(${x} ${y})`} stroke={color} strokeWidth="1.8">
    <path d="M-5 -14H5V-7L11 -1V16H-11V-1L-5 -7Z" fill={c.plot} />
    {full && <path d="M-11 4H11V16H-11Z" fill={color} fillOpacity=".4" stroke="none" />}
    <path d="M-5 -14H5V-7L11 -1V16H-11V-1L-5 -7Z" fill="none" /><path d="M-7 -17H7" strokeWidth="3" />
  </g>;
}

/** Battery lying on its side, filled from the left. */
export function Battery({ x, y, w = 60, h = 24, level, color = tone.decision }) {
  return <g>
    <rect x={x + w} y={y + h * 0.28} width="4" height={h * 0.44} fill={c.axis} />
    <rect x={x} y={y} width={w} height={h} rx="3" fill={c.plot} stroke={c.axis} strokeWidth="1.8" />
    <rect x={x + 3} y={y + 3} width={Math.max(0, (w - 6) * level)} height={h - 6} fill={color} fillOpacity=".5" />
  </g>;
}
