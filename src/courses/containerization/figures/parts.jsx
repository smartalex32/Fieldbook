import React from 'react';
import { HaloLabel, svgColors as c } from '../../../components/lab/FigureKit.jsx';

// Figure tones: image content, running work, kernel and isolation, stored data, faults and blocks.
export const image = c.primary;
export const run = c.secondary;
export const kernel = c.violet;
export const data = c.warning;
export const fault = c.danger;
export const neutral = c.axis;
export { c };

// Figures use a 400-unit-wide viewBox. Primary labels are 15 units and secondary detail 13.5 units.
export const W = 400;

export function Label({ x, y, children, anchor = 'middle', tone = c.ink, size = 15, weight = 600, mono = false, halo }) {
  return <HaloLabel x={x} y={y} anchor={anchor} fill={tone} size={size} weight={weight} mono={mono} halo={halo}>{children}</HaloLabel>;
}

/** Small mono heading such as "IMAGE · read-only". */
export function Tag({ x = 12, y, tone = c.muted, anchor = 'start', children }) {
  return <Label x={x} y={y} anchor={anchor} tone={tone} size={12.5} weight={700} mono>{children}</Label>;
}

/** Labelled block. The first line is the name. Later lines are detail. */
export function Box({ x, y, w, h = 44, lines, tone = image, dash, strong = false, fill, mono = false, align = 'middle' }) {
  const tx = align === 'start' ? x + 10 : x + w / 2;
  const step = 17;
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="6" fill={fill ?? tone} fillOpacity={fill ? 1 : strong ? 0.2 : 0.1}
      stroke={tone} strokeWidth={strong ? 2.2 : 1.6} strokeDasharray={dash} />
    {lines.map((line, index) => <HaloLabel key={index} x={tx} anchor={align}
      y={y + h / 2 + 5 + (index - (lines.length - 1) / 2) * step} fill={index ? c.muted : c.ink}
      size={index ? 13.5 : 15} weight={index ? 550 : 650} mono={mono && index > 0} strokeWidth={0}>{line}</HaloLabel>)}
  </g>;
}

/** Dashed frame for a boundary such as a host, a node or a network. */
export function Frame({ x, y, w, h, tone = neutral, label, dash = '6 4', labelTone, labelAnchor = 'start' }) {
  const labelX = labelAnchor === 'middle' ? x + w / 2 : x + 10;
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="10" fill={tone} fillOpacity="0.04" stroke={tone} strokeWidth="1.5" strokeDasharray={dash} />
    {label && <Tag x={labelX} y={y + 17} anchor={labelAnchor} tone={labelTone ?? tone}>{label}</Tag>}
  </g>;
}

function head(x, y, angle, size, tone) {
  const back = size;
  const spread = 0.45;
  const points = [[x, y], [x - back * Math.cos(angle - spread), y - back * Math.sin(angle - spread)],
    [x - back * Math.cos(angle + spread), y - back * Math.sin(angle + spread)]];
  return <polygon points={points.map(point => point.map(value => value.toFixed(1)).join(',')).join(' ')} fill={tone} />;
}

/** Polyline with an arrowhead at its last point, and optionally its first. */
export function Route({ points, tone = image, dash, width = 2, start = false, end = true, size = 8 }) {
  const [x2, y2] = points.at(-1);
  const [x1, y1] = points.at(-2);
  const [a2, b2] = points[0];
  const [a1, b1] = points[1];
  const endAngle = Math.atan2(y2 - y1, x2 - x1);
  const startAngle = Math.atan2(b2 - b1, a2 - a1);
  const trim = ([x, y], angle) => [x - Math.cos(angle) * size * 0.7, y - Math.sin(angle) * size * 0.7];
  const drawn = points.map((point, index) => {
    if (end && index === points.length - 1) return trim(point, endAngle);
    if (start && index === 0) return trim(point, startAngle);
    return point;
  });
  return <g>
    <polyline points={drawn.map(point => point.join(',')).join(' ')} fill="none" stroke={tone} strokeWidth={width}
      strokeDasharray={dash} strokeLinejoin="round" strokeLinecap="round" />
    {end && head(x2, y2, endAngle, size, tone)}
    {start && head(a2, b2, startAngle, size, tone)}
  </g>;
}

/** Numbered step marker. */
export function Step({ x, y, n, tone = c.ink }) {
  return <g>
    <circle cx={x} cy={y} r="10" fill={c.plot} stroke={tone} strokeWidth="1.6" />
    <HaloLabel x={x} y={y + 4.5} size={12.5} weight={750} fill={tone} strokeWidth={0} mono>{n}</HaloLabel>
  </g>;
}

/** Storage cylinder for volumes, disks, registries and etcd. */
export function Drum({ x, y, w, h, tone = data, lines = [], strong = false }) {
  const ry = Math.min(8, h * 0.16);
  return <g>
    <path d={`M${x} ${y + ry}V${y + h - ry}A${w / 2} ${ry} 0 0 0 ${x + w} ${y + h - ry}V${y + ry}`}
      fill={tone} fillOpacity={strong ? 0.2 : 0.1} stroke={tone} strokeWidth={strong ? 2.2 : 1.6} />
    <ellipse cx={x + w / 2} cy={y + ry} rx={w / 2} ry={ry} fill={c.plot} stroke={tone} strokeWidth={strong ? 2.2 : 1.6} />
    {lines.map((line, index) => <HaloLabel key={index} x={x + w / 2}
      y={y + ry + (h - ry) / 2 + 5 + (index - (lines.length - 1) / 2) * 17} fill={index ? c.muted : c.ink}
      size={index ? 13.5 : 15} weight={index ? 550 : 650} strokeWidth={0}>{line}</HaloLabel>)}
  </g>;
}

/** Status mark drawn as a shape so it reads without colour: tick, cross or clock. */
export function Mark({ x, y, kind, size = 7 }) {
  const tone = kind === 'ok' ? run : kind === 'no' ? fault : data;
  return <g>
    <circle cx={x} cy={y} r={size + 2} fill={c.plot} stroke={tone} strokeWidth="1.6" />
    {kind === 'ok' && <path d={`M${x - size * 0.5} ${y}l${size * 0.35} ${size * 0.4}l${size * 0.65} -${size * 0.8}`}
      fill="none" stroke={tone} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />}
    {kind === 'no' && <path d={`M${x - size * 0.45} ${y - size * 0.45}l${size * 0.9} ${size * 0.9}M${x + size * 0.45} ${y - size * 0.45}l-${size * 0.9} ${size * 0.9}`}
      stroke={tone} strokeWidth="2" strokeLinecap="round" />}
    {kind === 'wait' && <path d={`M${x} ${y - size * 0.55}V${y}l${size * 0.45} ${size * 0.3}`}
      fill="none" stroke={tone} strokeWidth="1.8" strokeLinecap="round" />}
  </g>;
}

/** Diagonal hatch for writable or changed content. */
export function Hatch({ id, tone = data }) {
  return <pattern id={id} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <rect width="7" height="7" fill={tone} fillOpacity="0.08" />
    <path d="M0 0V7" stroke={tone} strokeWidth="2" strokeOpacity="0.55" />
  </pattern>;
}

/** Padlock glyph for encrypted or signed content. */
export function Lock({ x, y, tone = run, size = 1 }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="M-5 -2V-6A5 5 0 0 1 5 -6V-2" fill="none" stroke={tone} strokeWidth="2" />
    <rect x="-8" y="-2" width="16" height="12" rx="2" fill={tone} />
  </g>;
}
