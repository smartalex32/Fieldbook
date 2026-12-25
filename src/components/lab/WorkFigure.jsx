import React from 'react';
import { c, Label } from './SystemFigure.jsx';
import { Mark } from './SceneFigure.jsx';

/*
 * People, speech, pages and bars for courses about work and decisions. Coordinates are SVG units,
 * so the parts work in a 400-unit StaticFigure and in a measured lab Drawing.
 */

/** Head and shoulders, about 30 units wide, centred on (x, y). `name` sits underneath. */
export function Colleague({ x, y, tone = c.primary, name, sub, s = 1, dash }) {
  return <g>
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={tone} fillOpacity={dash ? 0.04 : 0.2} stroke={tone} strokeWidth="1.8" strokeDasharray={dash}>
      <path d="M-15 17C-15 -4 15 -4 15 17Z" />
      <circle cy="-9" r="8" fill={c.plot} fillOpacity="1" /><circle cy="-9" r="8" />
    </g>
    {name && <Mark x={x} y={y + 17 * s + 16}>{name}</Mark>}
    {sub && <Mark x={x} y={y + 17 * s + 32} color={c.muted}>{sub}</Mark>}
  </g>;
}

/** Lines of text, one below the other. The first baseline is at `y`. */
export function Text({ x, y, lines, gap = 17, anchor = 'middle', tone = c.ink, size = 13, weight = 600, mono = false }) {
  return lines.map((line, k) => <Label key={k} x={x} y={y + k * gap} anchor={anchor} tone={tone} size={size} weight={weight} mono={mono}>{line}</Label>);
}

/** Speech bubble. `from` is the side its tail leaves, and `at` is where along that side. */
export function Bubble({ x, y, w, lines, tone = c.primary, from = 'left', at = 0.5, dash }) {
  const h = lines.length * 17 + 14;
  const tail = {
    left: `M${x} ${y + h * at - 6}L${x - 11} ${y + h * at}L${x} ${y + h * at + 6}`,
    right: `M${x + w} ${y + h * at - 6}L${x + w + 11} ${y + h * at}L${x + w} ${y + h * at + 6}`,
    bottom: `M${x + w * at - 6} ${y + h}L${x + w * at} ${y + h + 11}L${x + w * at + 6} ${y + h}`,
    top: `M${x + w * at - 6} ${y}L${x + w * at} ${y - 11}L${x + w * at + 6} ${y}`,
  }[from];
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="8" fill={c.plot} />
    <rect x={x} y={y} width={w} height={h} rx="8" fill={tone} fillOpacity=".1" stroke={tone} strokeWidth="1.6" strokeDasharray={dash} />
    {tail && <path d={tail} fill={c.plot} stroke={tone} strokeWidth="1.6" strokeLinejoin="round" />}
    <Text x={x + w / 2} y={y + 20} lines={lines} />
  </g>;
}

export const bubbleHeight = lines => lines * 17 + 14;

/** Sheet of paper with a folded corner. `children` draws its content. */
export function Sheet({ x, y, w, h, tone = c.axis, title, dash, children }) {
  return <g>
    <path d={`M${x} ${y}H${x + w - 12}L${x + w} ${y + 12}V${y + h}H${x}Z`} fill={c.surface} stroke={tone} strokeWidth="1.8" strokeDasharray={dash} strokeLinejoin="round" />
    <path d={`M${x + w - 12} ${y}V${y + 12}H${x + w}`} fill="none" stroke={tone} strokeWidth="1.4" />
    {title && <Mark x={x + 8} y={y + 19} anchor="start">{title}</Mark>}
    {children}
  </g>;
}

/** Grey strokes that stand for text nobody needs to read here. `widths` are shares of `w`. */
export function Scribble({ x, y, w, widths = [1, 0.9, 0.6], gap = 11, tone = c.axis }) {
  return <path d={widths.map((share, k) => `M${x} ${y + k * gap}h${w * share}`).join('')} fill="none" stroke={tone} strokeOpacity=".7" strokeWidth="3" strokeLinecap="butt" />;
}

/** Thin dashed or dotted reference line. */
export function Guide({ d, tone = c.muted, dash = '4 4', width = 1.6 }) {
  return <path d={d} fill="none" stroke={tone} strokeWidth={width} strokeDasharray={dash} />;
}

/** Upright bar from `base`, with its value above it. A negative `h` hangs below the base. */
export function Bar({ x, base, w = 40, h, tone = c.primary, text, dash, opacity = 0.36, below }) {
  const top = h >= 0 ? base - h : base;
  return <g>
    <rect x={x - w / 2} y={top} width={w} height={Math.abs(h)} fill={tone} fillOpacity={dash ? 0.06 : opacity} stroke={tone} strokeWidth="1.7" strokeDasharray={dash} />
    {text !== undefined && <Label x={x} y={h >= 0 ? top - 6 : base - h + 16} size={13} mono>{text}</Label>}
    {below && <Mark x={x} y={base + 18}>{below}</Mark>}
  </g>;
}

/** Bar that runs to the right, with its text inside or after it. */
export function Strip({ x, y, w, h = 24, tone = c.primary, text, after, dash, opacity = 0.3, mono = false }) {
  return <g>
    <rect x={x} y={y} width={Math.max(0, w)} height={h} rx="2" fill={c.plot} />
    <rect x={x} y={y} width={Math.max(0, w)} height={h} rx="2" fill={tone} fillOpacity={dash ? 0.06 : opacity} stroke={tone} strokeWidth="1.6" strokeDasharray={dash} />
    {text !== undefined && <Label x={x + w / 2} y={y + h / 2 + 4.5} size={13} mono={mono} halo="none">{text}</Label>}
    {after !== undefined && <Label x={x + w + 7} y={y + h / 2 + 4.5} anchor="start" size={13} mono={mono}>{after}</Label>}
  </g>;
}

/** Two-way arrow that measures a gap. */
export function Reach({ x1, y1, x2, y2, tone = c.ink }) {
  const mark = (x, y, dx, dy) => `M${x} ${y}l${dx * 6 - dy * 4} ${dy * 6 + dx * 4}M${x} ${y}l${dx * 6 + dy * 4} ${dy * 6 - dx * 4}`;
  const length = Math.hypot(x2 - x1, y2 - y1) || 1;
  const [dx, dy] = [(x2 - x1) / length, (y2 - y1) / length];
  return <path d={`M${x1} ${y1}L${x2} ${y2}${length > 14 ? mark(x1, y1, dx, dy) + mark(x2, y2, -dx, -dy) : ''}`} fill="none" stroke={tone} strokeWidth="1.7" strokeLinecap="round" />;
}

/** Line of dates or steps. Each stop is [x, label]. */
export function Days({ y, stops, x1 = 14, x2 = 386, labelY = y + 19 }) {
  return <g><path d={`M${x1} ${y}H${x2}`} stroke={c.axis} strokeWidth="2" />{stops.map(([x, name]) => <g key={x}><path d={`M${x} ${y - 5}v10`} stroke={c.axis} strokeWidth="2" /><Mark x={x} y={labelY} color={c.muted}>{name}</Mark></g>)}</g>;
}

/** Question mark in a dashed ring: nobody has looked. */
export const Unknown = ({ x, y, r = 11 }) => <g><circle cx={x} cy={y} r={r} fill={c.plot} stroke={c.warning} strokeWidth="1.8" strokeDasharray="3 3" /><Mark x={x} y={y + 5} color={c.warning}>?</Mark></g>;
