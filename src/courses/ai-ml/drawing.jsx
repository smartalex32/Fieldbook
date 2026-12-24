import React, { useId } from 'react';
import { c, Label } from '../../components/lab/SystemFigure.jsx';

/*
 * Shared drawing parts for the course, used by the static figures (400 units wide)
 * and by the labs (CSS pixels).
 *
 * Colour map. Keep one meaning per colour in every figure and lab:
 *   data (blue)      inputs and training readings, and the healthy class
 *   positive (orange) the class we want to find, such as a faulty machine
 *   model (violet)   what was learned: a fitted line, boundary, weight or prediction
 *   check (teal)     what the model is judged against: the true signal, target or held-out rows
 *   error (rose)     a miss: residual, loss, wrong decision, and the gradient it sends back
 *   limit (amber)    a threshold, budget or penalty that someone chooses
 * When a picture compares several groups or methods, `groupTones` gives the order.
 * Each one also gets its own marker, line pattern or label.
 */
export const tone = {
  data: c.primary, positive: c.accent, model: c.violet, check: c.secondary, error: c.danger, limit: c.warning,
};
export const groupTones = [c.primary, c.accent, c.secondary, c.violet, c.warning, c.danger];

const linePath = (points, x, y) => points
  .map(([a, b], index) => (index ? 'L' : 'M') + x(a).toFixed(2) + ' ' + y(b).toFixed(2)).join('');

/** Samples a function over an interval as [x, y] pairs. */
export const sample = (fn, from, to, count = 80) => Array.from({ length: count + 1 }, (_, index) => {
  const at = from + (to - from) * index / count;
  return [at, fn(at)];
});

export function Curve({ points, x, y, stroke = tone.model, width = 2.4, dash, opacity }) {
  return <path d={linePath(points, x, y)} fill="none" stroke={stroke} strokeWidth={width} strokeDasharray={dash}
    strokeOpacity={opacity} strokeLinejoin="round" strokeLinecap="round" />;
}

/** One observation. A positive case is an orange diamond, any other case a blue disc. */
export function Case({ x, y, positive = false, r = 5, fill = positive ? tone.positive : tone.data, opacity }) {
  return positive
    ? <path d={`M${x} ${y - r * 1.25}L${x + r * 1.25} ${y}L${x} ${y + r * 1.25}L${x - r * 1.25} ${y}Z`} fill={fill} fillOpacity={opacity} stroke={c.plot} strokeWidth="1.2" />
    : <circle cx={x} cy={y} r={r} fill={fill} fillOpacity={opacity} stroke={c.plot} strokeWidth="1.2" />;
}

/**
 * Axes inside a drawing. `box` is [left, top, right, bottom] of the plotting area.
 * Ticks are numbers or [value, text]. The y name sits above the axis so it stays horizontal.
 * Children receive the two scales, and anything outside the box is clipped unless `clip` is false.
 */
export function Chart({ box: [left, top, right, bottom], xDomain, yDomain, xTicks = [], yTicks = [], xLabel, yLabel, clip = true, over, children }) {
  const id = useId();
  const x = value => left + (value - xDomain[0]) * (right - left) / (xDomain[1] - xDomain[0]);
  const y = value => bottom - (value - yDomain[0]) * (bottom - top) / (yDomain[1] - yDomain[0]);
  const read = tick => Array.isArray(tick) ? tick : [tick, String(tick).replace('-', '−')];
  return <g>
    {yTicks.map(read).map(([value, text]) => <g key={value}>
      <line x1={left} x2={right} y1={y(value)} y2={y(value)} stroke={c.grid} />
      <Label x={left - 6} y={y(value) + (value === yDomain[0] ? 1 : 5)} anchor="end" size={13} mono weight={500} tone={c.muted}>{text}</Label>
    </g>)}
    {xTicks.map(read).map(([value, text]) => <g key={value}>
      <line x1={x(value)} x2={x(value)} y1={top} y2={bottom} stroke={c.grid} />
      <Label x={x(value)} y={bottom + 19} size={13} mono weight={500} tone={c.muted}>{text}</Label>
    </g>)}
    <path d={`M${left} ${top}V${bottom}H${right}`} fill="none" stroke={c.axis} strokeWidth="1.5" />
    {yLabel && <Label x={yTicks.length ? 4 : left} y={top - 10} anchor="start" size={13} tone={c.muted}>{yLabel}</Label>}
    {xLabel && <Label x={(left + right) / 2} y={bottom + (xTicks.length ? 37 : 19)} size={13} tone={c.muted}>{xLabel}</Label>}
    <clipPath id={id}><rect x={left} y={top} width={right - left} height={bottom - top} /></clipPath>
    <g clipPath={clip ? `url(#${id})` : undefined}>{children(x, y)}</g>
    {over?.(x, y)}
  </g>;
}

/** Row of small squares, one per item. `toneAt(index)` returns [colour, filled]. */
export function Cells({ x, y, count, size = 14, gap = 2, columns = count, toneAt }) {
  return <g>{Array.from({ length: count }, (_, index) => {
    const [stroke, filled = true, dash] = toneAt(index);
    return <rect key={index} x={x + (index % columns) * (size + gap)} y={y + Math.floor(index / columns) * (size + gap)}
      width={size} height={size} rx={Math.min(2, size / 5)} fill={stroke} fillOpacity={filled ? 0.45 : 0} stroke={stroke} strokeWidth="1.2" strokeDasharray={dash} />;
  })}</g>;
}

/**
 * Small table of numbers, such as an image patch, a filter or a matrix. `look(row, column, value)`
 * returns { tone, fill, strong, dash, text } for a cell. `fill` is the opacity of its colour.
 */
export function NumberGrid({ x, y, rows, w = 30, h = w, size = 13, look = () => ({}) }) {
  return <g>{rows.map((row, i) => row.map((value, j) => {
    const { tone: colour = c.primary, fill = 0.1, strong = false, dash, text = String(value).replace('-', '−') } = look(i, j, value);
    return <g key={`${i}:${j}`}>
      <rect x={x + j * w + 1} y={y + i * h + 1} width={w - 2} height={h - 2} rx="2" fill={colour} fillOpacity={fill} stroke={colour} strokeWidth={strong ? 2.2 : 1} strokeDasharray={dash} />
      {text !== '' && <Label x={x + (j + 0.5) * w} y={y + (i + 0.5) * h + 5} size={size} mono halo="none" weight={strong ? 700 : 600}>{text}</Label>}
    </g>;
  }))}</g>;
}

/** Square picture from a flat list of values, where -1 is dark and 1 is bright. */
export function Pixels({ x, y, size, values, stroke = tone.data }) {
  const side = Math.sqrt(values.length);
  const cell = size / side;
  return <g>
    {values.map((value, index) => <rect key={index} x={x + index % side * cell} y={y + Math.floor(index / side) * cell} width={cell + 0.4} height={cell + 0.4}
      fill={tone.data} fillOpacity={(0.06 + 0.8 * Math.min(1, Math.max(0, (value + 1.4) / 2.8))).toFixed(2)} />)}
    <rect x={x} y={y} width={size} height={size} fill="none" stroke={stroke} strokeWidth="1.5" />
  </g>;
}
