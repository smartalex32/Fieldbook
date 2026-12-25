import React from 'react';
import { Arrow } from '../../components/lab/FigureKit.jsx';
import { c, Label } from '../../components/lab/SystemFigure.jsx';
import { toCss } from './labs/scene.js';

/*
 * One meaning per colour in every figure and lab of this course.
 * shape: corners, triangles, curves and measured values. light: lamps, light paths and brightness.
 * view: the camera, its view volume and what it asks for. normal: directions that stand on a surface, and axes of rotation.
 * good: covered, kept, visible or correct. bad: missing, hidden by mistake or wrong. rest: empty, unused or for comparison.
 * Pictures of the scene and data palettes use their own computed colours in both themes.
 */
export const tone = {
  shape: c.primary, light: c.warning, view: c.accent, normal: c.violet, good: c.secondary, bad: c.danger, rest: c.muted,
};

export function Text({ size = 13, ...rest }) {
  return <Label size={size} weight={550} {...rest} />;
}

/** Short heading at the left edge of a drawing. */
export function Head({ x = 8, y, anchor = 'start', tone: colour, children }) {
  return <Label x={x} y={y} anchor={anchor} size={13} weight={700} tone={colour}>{children}</Label>;
}

/** Picture made of coloured pixels. `rows` holds linear colours. Equal neighbours share one path. */
export function Render({ x, y, cell, rows, frame = c.axis, css = toCss }) {
  const shapes = new Map();
  for (const [r, row] of rows.entries()) {
    for (let from = 0; from < row.length;) {
      const colour = css(row[from]);
      let to = from + 1;
      while (to < row.length && css(row[to]) === colour) to += 1;
      shapes.set(colour, (shapes.get(colour) ?? '') + `M${+(x + from * cell).toFixed(2)} ${+(y + r * cell).toFixed(2)}h${+((to - from) * cell).toFixed(2)}v${+cell.toFixed(2)}h${-+((to - from) * cell).toFixed(2)}z`);
      from = to;
    }
  }
  return <g>
    {[...shapes].map(([colour, d]) => <path key={colour} d={d} fill={colour} shapeRendering="crispEdges" />)}
    {frame && <rect x={x} y={y} width={rows[0].length * cell} height={rows.length * cell} fill="none" stroke={frame} strokeWidth="1.4" />}
  </g>;
}

/** Square pixel grid. */
export function PixelGrid({ x, y, cell, columns, rows, tone: colour = c.grid, width = 1 }) {
  const lines = Array.from({ length: columns + 1 }, (_, index) => `M${x + index * cell} ${y}v${rows * cell}`)
    .concat(Array.from({ length: rows + 1 }, (_, index) => `M${x} ${y + index * cell}h${columns * cell}`));
  return <path d={lines.join('')} fill="none" stroke={colour} strokeWidth={width} />;
}

export function Shape({ points, tone: colour = tone.shape, opacity = 0.14, width = 2, dash }) {
  return <polygon points={points.map(p => p.slice(0, 2).map(value => value.toFixed(1)).join(',')).join(' ')} fill={colour} fillOpacity={opacity} stroke={colour} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" />;
}

export function Dot({ x, y, r = 4.5, tone: colour = tone.shape, open = false }) {
  return <circle cx={x} cy={y} r={r} fill={open ? c.plot : colour} stroke={colour} strokeWidth="2" />;
}

export function Line({ from, to, tone: colour = c.axis, width = 2, dash }) {
  return <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={colour} strokeWidth={width} strokeDasharray={dash} strokeLinecap="round" />;
}

export function Ray({ from, to, tone: colour = tone.light, width = 2.2, dash }) {
  return <Arrow x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} color={colour} width={width} dashed={dash} />;
}

/** Camera seen from the side or from above. `deg` is the viewing direction, anticlockwise from right. */
export function Eye({ x, y, deg = 0 }) {
  return <g transform={`translate(${x} ${y}) rotate(${-deg})`}>
    <rect x="-17" y="-7" width="16" height="14" rx="3" fill={tone.view} fillOpacity=".3" stroke={tone.view} strokeWidth="2" />
    <path d="M-1 -3L6 -7V7L-1 3Z" fill={tone.view} stroke={tone.view} strokeWidth="1" />
  </g>;
}

export function Lamp({ x, y, r = 7 }) {
  return <g stroke={tone.light} strokeWidth="2" strokeLinecap="round">
    <circle cx={x} cy={y} r={r} fill={tone.light} fillOpacity=".5" />
    {Array.from({ length: 8 }, (_, index) => { const a = index * Math.PI / 4; return <path key={index} d={`M${(x + (r + 3) * Math.cos(a)).toFixed(1)} ${(y + (r + 3) * Math.sin(a)).toFixed(1)}L${(x + (r + 7) * Math.cos(a)).toFixed(1)} ${(y + (r + 7) * Math.sin(a)).toFixed(1)}`} />; })}
  </g>;
}

/** Horizontal scale with ticks. `at` maps a value to x. */
export function Scale({ at, from, to, y, ticks, format = value => String(value).replace('-', '−'), label }) {
  return <g>
    <path d={`M${at(from)} ${y}H${at(to)}`} stroke={c.axis} strokeWidth="1.6" />
    {ticks.map(tick => <g key={tick}><path d={`M${at(tick)} ${y - 4}v8`} stroke={c.axis} strokeWidth="1.6" /><Text x={at(tick)} y={y + 20} tone={c.muted}>{format(tick)}</Text></g>)}
    {label && <Text x={(at(from) + at(to)) / 2} y={y + 38} tone={c.muted}>{label}</Text>}
  </g>;
}
