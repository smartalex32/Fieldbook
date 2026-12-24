import React from 'react';
import { c, Label } from './SystemFigure.jsx';

/* Sampled sequences, complex-number planes and grey pixel grids. Coordinates are SVG units. */

/** Samples as dots on sticks from zero. `points` are [index, value] pairs and `px`, `py` are the scales of a plot. */
export function Stems({ points, px, py, tone = c.primary, r = 4.2, width = 2.2, hollow = false }) {
  return <g>{points.map(([at, value], k) => <g key={k}>
    {Math.abs(py(value) - py(0)) > 0.5 && <line x1={px(at)} x2={px(at)} y1={py(0)} y2={py(value)} stroke={tone} strokeWidth={width} />}
    <circle cx={px(at)} cy={py(value)} r={r} fill={hollow ? c.plot : tone} stroke={tone} strokeWidth={hollow ? 2 : 0} />
  </g>)}</g>;
}

const short = value => String(Number(value.toFixed(3))).replace('-', '−');

/** Short sequence on its own zero line at `y`. Value k stands at x + k * step, and a value of 1 is `scale` units tall. */
export function StemRow({ x, y, values, step = 40, scale = 30, tone = c.primary, numbers = true, hollow = false, r = 4.6, faint = false, format = short }) {
  return <g>
    <line x1={x - step * 0.4} x2={x + (values.length - 0.6) * step} y1={y} y2={y} stroke={c.axis} strokeWidth="1.4" />
    <g opacity={faint ? 0.45 : 1}><Stems points={values.map((value, k) => [k, value])} px={k => x + k * step} py={value => y - value * scale} tone={tone} r={r} width={2.6} hollow={hollow} /></g>
    {numbers && values.map((value, k) => <Label key={k} x={x + k * step} y={y - value * scale + (value < 0 ? 20 : -10)} size={13} mono>{format(value)}</Label>)}
  </g>;
}

/** Row of index numbers under a StemRow. */
export function Indices({ x, y, count, step = 40, from = 0 }) {
  return <g>{Array.from({ length: count }, (_, k) => <Label key={k} x={x + k * step} y={y} size={13} weight={500} tone={c.muted} mono>{String(from + k).replace('-', '−')}</Label>)}</g>;
}

/** Real and imaginary axes through (x, y), with an optional circle of radius `r`. */
export function Plane({ x, y, reach, r, dash }) {
  return <g>
    <path d={`M${x - reach} ${y}h${2 * reach}M${x} ${y - reach}v${2 * reach}`} stroke={c.axis} strokeWidth="1.4" />
    {r > 0 && <circle cx={x} cy={y} r={r} fill="none" stroke={c.axis} strokeWidth="1.6" strokeDasharray={dash} />}
  </g>;
}

const level = (value, max) => Math.round(255 * Math.min(1, Math.max(0, value / max)));
/** Grey for a pixel value, the same in both themes because it is image data. */
export const greyOf = (value, max = 255) => { const g = level(value, max); return `rgb(${g} ${g} ${g})`; };

/** Grid of grey pixels. `rows` is a list of rows. `numbers` prints each value on its pixel. */
export function Pixels({ x, y, cell, rows, max = 255, numbers = false, size = 13, gap = 0, fill, format = short }) {
  return <g>
    {rows.flatMap((row, r) => row.map((value, k) => <rect key={r + '-' + k} x={x + k * cell} y={y + r * cell} width={cell - gap} height={cell - gap}
      fill={fill ? fill(value, r, k) : greyOf(value, max)} shapeRendering="crispEdges" />))}
    <rect x={x} y={y} width={rows[0].length * cell - gap} height={rows.length * cell - gap} fill="none" stroke={c.axis} strokeWidth="1.4" />
    {numbers && rows.flatMap((row, r) => row.map((value, k) => {
      const dark = !fill && level(value, max) < 128;
      return <text key={r + '-' + k} x={x + (k + 0.5) * cell - gap / 2} y={y + (r + 0.5) * cell + size * 0.36 - gap / 2} textAnchor="middle" fontSize={size} fontWeight="650"
        fontFamily="var(--mono)" fill={fill ? c.ink : dark ? '#ffffff' : '#101418'}>{format(value)}</text>;
    }))}
  </g>;
}

/** Outline around one or more cells of a Pixels grid. */
export function CellMark({ x, y, cell, row, col, rows = 1, cols = 1, tone = c.accent, dash, width = 3 }) {
  return <rect x={x + col * cell} y={y + row * cell} width={cols * cell} height={rows * cell} fill="none" stroke={tone} strokeWidth={width} strokeDasharray={dash} />;
}

/**
 * Grey picture without grid lines, drawn as one path per grey level so that a large picture stays light.
 * `rows` holds values from 0 to `max`. `fill(level)` can replace the grey.
 */
export function Picture({ x, y, cell, rows, max = 255, frame = c.axis }) {
  const shapes = new Map();
  for (const [r, row] of rows.entries()) {
    for (let from = 0; from < row.length;) {
      const shade = Math.round(level(row[from], max) / 5) * 5;
      let to = from + 1;
      while (to < row.length && Math.round(level(row[to], max) / 5) * 5 === shade) to++;
      shapes.set(shade, (shapes.get(shade) ?? '') + `M${+(x + from * cell).toFixed(2)} ${+(y + r * cell).toFixed(2)}h${+((to - from) * cell).toFixed(2)}v${+cell.toFixed(2)}h${-(to - from) * cell}z`);
      from = to;
    }
  }
  return <g>
    {[...shapes].map(([shade, d]) => <path key={shade} d={d} fill={`rgb(${shade} ${shade} ${shade})`} shapeRendering="crispEdges" />)}
    {frame && <rect x={x} y={y} width={rows[0].length * cell} height={rows.length * cell} fill="none" stroke={frame} strokeWidth="1.4" />}
  </g>;
}
