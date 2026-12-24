import React from 'react';
import { Arrow, c, Label } from './SystemFigure.jsx';

/*
 * Vehicles, ground, axes and turn arrows for courses about motion. Coordinates are SVG units,
 * so the parts work in a 400-unit StaticFigure and in a measured lab Drawing.
 */

const radians = degrees => degrees * Math.PI / 180;

/** Seen from above. (x, y) is the axle midpoint and heading is in degrees anticlockwise from right. */
export function RoverTop({ x, y, heading = 0, scale = 1, color = c.primary, ghost = false }) {
  return <g transform={`translate(${x} ${y}) rotate(${-heading}) scale(${scale})`} opacity={ghost ? 0.4 : 1}>
    <rect x="-9" y="-19" width="18" height="7" rx="2" fill={c.ink} fillOpacity=".75" />
    <rect x="-9" y="12" width="18" height="7" rx="2" fill={c.ink} fillOpacity=".75" />
    <path d="M-16 -12H18L27 0L18 12H-16Z" fill={c.plot} />
    <path d="M-16 -12H18L27 0L18 12H-16Z" fill={color} fillOpacity=".22" stroke={color} strokeWidth="2" strokeLinejoin="round"
      strokeDasharray={ghost ? '4 3' : undefined} />
    <circle r="2.6" fill={color} />
  </g>;
}

/** Seen from the side, standing on `ground`. The mast carries the range sensor. */
export function RoverSide({ x, ground, scale = 1, color = c.primary, mast = true, flip = false }) {
  return <g transform={`translate(${x} ${ground}) scale(${flip ? -scale : scale} ${scale})`}>
    <rect x="-34" y="-34" width="68" height="20" rx="4" fill={c.plot} />
    <rect x="-34" y="-34" width="68" height="20" rx="4" fill={color} fillOpacity=".22" stroke={color} strokeWidth="2" />
    {mast && <>
      <line x1="22" y1="-34" x2="22" y2="-54" stroke={color} strokeWidth="3" />
      <rect x="15" y="-63" width="17" height="10" rx="2" fill={c.secondary} fillOpacity=".35" stroke={c.secondary} strokeWidth="2" />
    </>}
    {[-21, 21].map(at => <g key={at}>
      <circle cx={at} cy="-10" r="10" fill={c.plot} stroke={c.ink} strokeWidth="3" />
      <circle cx={at} cy="-10" r="2.6" fill={c.ink} />
    </g>)}
  </g>;
}

export function Ground({ x1 = 6, x2 = 394, y }) {
  return <g stroke={c.axis}>
    <line x1={x1} x2={x2} y1={y} y2={y} strokeWidth="2" />
    {Array.from({ length: Math.floor((x2 - x1) / 16) }, (_, index) => <line key={index} strokeWidth="1"
      x1={x1 + 12 + index * 16} y1={y} x2={x1 + 5 + index * 16} y2={y + 7} />)}
  </g>;
}

/** x axis solid, y axis dashed, as in the frame lab. Heading in degrees anticlockwise. */
export function Axes2({ x, y, heading = 0, length = 34, color = c.primary, name, nameAt = [-10, 16], axes = ['x', 'y'] }) {
  const end = (angle, size) => [x + size * Math.cos(radians(angle)), y - size * Math.sin(radians(angle))];
  const [ax, ay] = end(heading, length);
  const [bx, by] = end(heading + 90, length);
  const [lx, ly] = end(heading, length + 9);
  const [mx, my] = end(heading + 90, length + 9);
  return <g>
    <Arrow x1={x} y1={y} x2={ax} y2={ay} color={color} width={2.4} />
    <Arrow x1={x} y1={y} x2={bx} y2={by} color={color} width={1.8} dashed="4 3" />
    <circle cx={x} cy={y} r="3.6" fill={color} />
    {axes[0] && <Label x={lx} y={ly + 4.5} size={13} tone={color}>{axes[0]}</Label>}
    {axes[1] && <Label x={mx} y={my + 4.5} size={13} tone={color}>{axes[1]}</Label>}
    {name && <Label x={x + nameAt[0]} y={y + nameAt[1]} size={13} tone={color}>{name}</Label>}
  </g>;
}

/** Person seen from the side, standing on `ground`. */
export function Person({ x, ground, color = c.ink, scale = 1 }) {
  return <g transform={`translate(${x} ${ground}) scale(${scale})`} stroke={color} strokeWidth="3" strokeLinecap="round" fill="none">
    <circle cx="0" cy="-49" r="6.5" fill={c.plot} strokeWidth="2.4" />
    <path d="M0 -42V-20M0 -20L-7 0M0 -20L7 0M-10 -26L0 -36L10 -26" />
  </g>;
}

/** Point marker used for a goal or target. */
export function Target({ x, y, r = 7, color = c.accent }) {
  return <g fill="none" stroke={color} strokeWidth="2.2">
    <circle cx={x} cy={y} r={r} /><path d={`M${x - r - 4} ${y}h${2 * r + 8}M${x} ${y - r - 4}v${2 * r + 8}`} />
  </g>;
}

/** Arc arrow about (cx, cy), degrees anticlockwise from right. */
export function Turn({ cx, cy, r, from, to, color = c.accent, width = 2.2, dash }) {
  const point = angle => [cx + r * Math.cos(radians(angle)), cy - r * Math.sin(radians(angle))];
  const steps = Math.max(2, Math.ceil(Math.abs(to - from) / 6));
  const lead = Math.sign(to - from) * Math.min(Math.abs(to - from) * 0.5, 500 / r);
  const arc = Array.from({ length: steps + 1 }, (_, index) => point(from + (to - lead * 0.6 - from) * index / steps));
  const [hx, hy] = point(to - lead);
  const [ex, ey] = point(to);
  return <g>
    <path d={'M' + arc.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} />
    <Arrow x1={hx} y1={hy} x2={ex} y2={ey} color={color} width={0.1} head={8.5} />
  </g>;
}

/** Shaded area between a sampled curve and a constant level. */
export function Area({ points, px, py, base = 0, tone: color, opacity = 0.2 }) {
  const top = points.map(([x, y]) => `${px(x).toFixed(1)} ${py(y).toFixed(1)}`).join('L');
  return <path d={`M${px(points[0][0])} ${py(base)}L${top}L${px(points.at(-1)[0])} ${py(base)}Z`} fill={color} fillOpacity={opacity} />;
}

/** Joins points with straight wires and ends in an arrow head. */
export function Route({ points, color = c.axis, width = 2.2, dash }) {
  const [a, b] = points.slice(-2);
  return <g>
    {points.length > 2 && <path d={'M' + points.slice(0, -1).map(p => p.join(' ')).join('L')} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" />}
    <Arrow x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} color={color} width={width} dashed={dash} />
  </g>;
}
