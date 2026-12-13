import React from 'react';
import { HaloLabel, svgColors } from '../../../components/lab/FigureKit.jsx';

/**
 * Schematic symbols shared by the labs and the lesson figures. Each two-terminal symbol is
 * drawn between two points with lead wires, so a circuit is written as a list of joints.
 */

export const ink = 'var(--lab-ink, var(--text))';

function along(from, to) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const length = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx) * 180 / Math.PI;
  return { length, transform: `translate(${from[0]} ${from[1]}) rotate(${angle})` };
}

function leads(length, body) {
  const start = (length - body) / 2;
  return { start, end: start + body, path: `M0 0H${start}M${start + body} 0H${length}` };
}

export function Wire({ points, color = ink, width = 2.2, dashed }) {
  return <polyline points={points.map(point => point.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={width}
    strokeLinejoin="round" strokeLinecap="round" strokeDasharray={dashed} />;
}

export function Resistor({ from, to, color = ink, width = 2.2, body = 40 }) {
  const { length, transform } = along(from, to);
  const { start, path } = leads(length, body);
  const zig = Array.from({ length: 7 }, (_, index) => {
    const x = start + body * (index + 0.5) / 7;
    return `L${x.toFixed(1)} ${index % 2 ? 7 : -7}`;
  }).join('');
  return <g transform={transform} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round">
    <path d={`${path}M${start} 0${zig}L${start + body} 0`} />
  </g>;
}

export function Capacitor({ from, to, color = ink, width = 2.2, gap = 9, plate = 28 }) {
  const { length, transform } = along(from, to);
  const { start, end, path } = leads(length, gap);
  return <g transform={transform} fill="none" stroke={color} strokeWidth={width}>
    <path d={path} />
    <path d={`M${start} ${-plate / 2}V${plate / 2}M${end} ${-plate / 2}V${plate / 2}`} strokeWidth={width + 1} />
  </g>;
}

export function Inductor({ from, to, color = ink, width = 2.2, turns = 4, radius = 6.5 }) {
  const { length, transform } = along(from, to);
  const body = turns * radius * 2;
  const { start, path } = leads(length, body);
  const arcs = Array.from({ length: turns }, () => `a${radius} ${radius} 0 0 1 ${radius * 2} 0`).join('');
  return <g transform={transform} fill="none" stroke={color} strokeWidth={width}>
    <path d={`${path}M${start} 0${arcs}`} />
  </g>;
}

/** Ideal voltage source with + at the terminal nearer `to`; `ac` draws a sine instead. */
export function Source({ from, to, color = ink, width = 2.2, r = 16, ac = false }) {
  const { length, transform } = along(from, to);
  const { path } = leads(length, r * 2);
  const ux = (to[0] - from[0]) / length;
  const uy = (to[1] - from[1]) / length;
  const cx = from[0] + ux * length / 2;
  const cy = from[1] + uy * length / 2;
  const plus = [cx + ux * 7, cy + uy * 7];
  const minus = [cx - ux * 7, cy - uy * 7];
  return <g fill="none" stroke={color} strokeWidth={width}>
    <g transform={transform}><path d={path} /></g>
    <circle cx={cx} cy={cy} r={r} fill="var(--lab-plot, var(--plot))" />
    {ac
      ? <path d={`M${cx - 9} ${cy}c3-10 6-10 9 0s6 10 9 0`} strokeWidth={width * 0.9} />
      : <path d={`M${plus[0] - 4.5} ${plus[1]}h9M${plus[0]} ${plus[1] - 4.5}v9M${minus[0] - 4.5} ${minus[1]}h9`} strokeWidth={width * 0.85} />}
  </g>;
}

/** + and − signs placed beside a source or element, kept upright. */
export function Polarity({ plus, minus, color = ink, size = 15 }) {
  return <g>
    <HaloLabel x={plus[0]} y={plus[1]} size={size} weight={700} fill={color}>+</HaloLabel>
    <HaloLabel x={minus[0]} y={minus[1]} size={size} weight={700} fill={color}>−</HaloLabel>
  </g>;
}

export function Switch({ from, to, closed, color = ink, width = 2.2, body = 34 }) {
  const { length, transform } = along(from, to);
  const { start, end, path } = leads(length, body);
  return <g transform={transform} fill="none" stroke={color} strokeWidth={width}>
    <path d={path} />
    <circle cx={start} cy={0} r="3" fill={color} />
    <circle cx={end} cy={0} r="3" fill={color} />
    <path d={closed ? `M${start} 0L${end} 0` : `M${start} 0L${end - 4} ${-15}`} />
  </g>;
}

export function GroundMark({ x, y, color = ink, width = 2 }) {
  return <path d={`M${x} ${y}v8M${x - 12} ${y + 8}h24M${x - 7} ${y + 13}h14M${x - 2.5} ${y + 18}h5`}
    stroke={color} strokeWidth={width} fill="none" />;
}

export function Joint({ x, y, color = ink, r = 3.6 }) {
  return <circle cx={x} cy={y} r={r} fill={color} />;
}

function pathLength(points) {
  const segments = [];
  let total = 0;
  for (let index = 1; index < points.length; index += 1) {
    const [x1, y1] = points[index - 1];
    const [x2, y2] = points[index];
    const length = Math.hypot(x2 - x1, y2 - y1);
    segments.push({ x1, y1, x2, y2, start: total, length });
    total += length;
  }
  return { segments, total };
}

/**
 * Charge-carrier dots drifting along a closed path in the conventional current direction.
 * `offset` is the distance travelled in drawing units; spacing stays fixed so density is uniform.
 */
export function Flow({ points, offset, spacing = 22, color = svgColors.accent, r = 3.2 }) {
  const { segments, total } = pathLength(points);
  if (!total) return null;
  const dots = [];
  for (let s = ((offset % spacing) + spacing) % spacing; s < total; s += spacing) {
    const segment = segments.find(item => s >= item.start && s <= item.start + item.length) ?? segments.at(-1);
    const f = segment.length ? (s - segment.start) / segment.length : 0;
    dots.push([segment.x1 + (segment.x2 - segment.x1) * f, segment.y1 + (segment.y2 - segment.y1) * f]);
  }
  return <g>{dots.map(([x, y], index) => <circle key={index} cx={x} cy={y} r={r} fill={color} />)}</g>;
}
