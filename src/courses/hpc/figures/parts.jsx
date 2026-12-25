import React from 'react';
import { Arrow, c, Line, Mark } from '../../../components/lab/ModelParts.jsx';

/*
 * One meaning per colour in every figure and lab of this course. A shape, dash or label repeats it.
 * read: values read, or thread or rank 0. made: values written, useful work, or thread or rank 1.
 * store: caches, memory and other places that hold data. wait: waiting, messages and copies.
 * fault: a miss, an error or a limit. truth: the exact answer or the ideal case.
 */
export const tone = {
  read: c.primary, made: c.secondary, store: c.violet, wait: c.warning, fault: c.danger, truth: c.accent, frame: c.axis,
};
/** Colours for up to eight threads or ranks. Every use also shows the number. */
export const teamTone = [c.primary, c.secondary, c.accent, c.violet, c.warning, c.cyan, c.danger, c.ink];

/** One labelled square value. */
export function Slot({ x, y, w = 34, h = 28, color = tone.frame, dash, fill = 0.16, children }) {
  return <g><rect x={x} y={y} width={w} height={h} rx="3" fill={c.plot} /><rect x={x} y={y} width={w} height={h} rx="3" fill={color} fillOpacity={fill} stroke={color} strokeWidth="1.8" strokeDasharray={dash} />{children !== undefined && <Mark x={x + w / 2} y={y + h / 2 + 5} mono>{children}</Mark>}</g>;
}

/** Row of labelled values. */
export function Strip({ x, y, values, w = 34, h = 28, color = tone.read, colors, dash }) {
  return <g>{values.map((value, k) => <Slot key={k} x={x + k * w} y={y} w={w - 3} h={h} color={colors?.[k] ?? color} dash={dash}>{value}</Slot>)}</g>;
}

/** Memory block with three cells, used for a cache, main memory or a disk. */
export function Store({ x, y, w = 90, h = 34, children, color = tone.store }) {
  return <g><rect x={x} y={y} width={w} height={h} rx="5" fill={c.plot} /><rect x={x} y={y} width={w} height={h} rx="5" fill={color} fillOpacity=".12" stroke={color} strokeWidth="2" /><Mark x={x + w / 2} y={y + h / 2 + 5}>{children}</Mark></g>;
}

/** Level or value profile as bars standing on `base`. */
export function Bars({ x, base, w, values, scale, from = 0, color = tone.read, colors }) {
  return <g>{values.map((value, k) => <rect key={k} x={x + k * w + 1} y={value >= from ? base - (value - from) * scale : base} width={w - 2} height={Math.abs(value - from) * scale} fill={colors?.[k] ?? color} fillOpacity=".35" stroke={colors?.[k] ?? color} strokeWidth="1.5" />)}</g>;
}

/** Straight arrow with a short label above its middle. */
export function Flow({ x1, y1, x2, y2, color = tone.read, dash, text, dy = -7 }) {
  return <g><Arrow x1={x1} y1={y1} x2={x2} y2={y2} color={color} dashed={dash} />{text && <Mark x={(x1 + x2) / 2} y={(y1 + y2) / 2 + dy} color={color}>{text}</Mark>}</g>;
}

/** Time axis for schedule drawings. */
export function Clock({ x, y, w, to, ticks, unit = '' }) {
  return <g><Line d={`M${x} ${y}H${x + w}`} width={1.6} />{ticks.map(tick => <g key={tick}><Line d={`M${x + tick * w / to} ${y}v5`} width={1.4} /><Mark x={x + tick * w / to} y={y + 20} color={c.muted} mono>{`${tick}${unit}`}</Mark></g>)}</g>;
}
