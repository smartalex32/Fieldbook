import React from 'react';
import { c, Label } from '../../../components/lab/SystemFigure.jsx';
import { imageSize } from '../labs/image-model.js';

export { Arrow, Box, c, Cross, Label, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
export { Curve, FigurePlot, linePath, samples } from '../../../components/lab/FigurePlot.jsx';
export { Mark, Note } from '../../../components/lab/SceneFigure.jsx';
export { CellMark, greyOf, Picture, Pixels, Stems } from '../../../components/lab/SignalFigure.jsx';

/*
 * One meaning per colour in every figure and lab of this course. A label, dash or marker repeats it.
 * Greys are always image data. original: what was recorded. decoded: what the receiver rebuilds. model: patterns, coefficients,
 * predictions and codes, which is what gets stored. exact: something that matches or arrives unchanged.
 * error: differences, damage and lost detail. limit: thresholds, tolerances and budgets.
 * The symbols A to D have their own tints and always carry their letter.
 */
export const tone = {
  original: c.primary, decoded: c.accent, model: c.violet, exact: c.secondary, error: c.danger, limit: c.warning, world: c.axis,
};
export const letterTone = { A: c.primary, B: c.accent, C: c.secondary, D: c.violet };

/** Number with a true minus sign and at most `digits` decimals. */
export const num = (value, digits = 2) => String(Number(value.toFixed(digits))).replace('-', '−');
/** The same with a plus sign for positive values. */
export const signed = (value, digits = 2) => (value > 0 ? '+' : '') + num(value, digits);

/** Rows of a flat 32 by 32 picture, or of the part that starts at (left, top). */
export const rowsOf = (pixels, left = 0, top = 0, cols = imageSize - left, rows = imageSize - top) =>
  Array.from({ length: rows }, (_, r) => pixels.slice((top + r) * imageSize + left, (top + r) * imageSize + left + cols));
export const inEights = values => Array.from({ length: 8 }, (_, r) => values.slice(8 * r, 8 * r + 8));

/** Row of small cells with one text each. `color` is a tone or a function of the text and its index. */
export function Cells({ x, y, w, h = 26, values, color = c.primary, size = 13, dash, strong = false, gap = 2 }) {
  const paint = (value, k) => typeof color === 'function' ? color(value, k) : color;
  return <g>{values.map((value, k) => <g key={k}>
    <rect x={x + k * w} y={y} width={w - gap} height={h} rx="3" fill={c.plot} />
    <rect x={x + k * w} y={y} width={w - gap} height={h} rx="3" fill={paint(value, k)} fillOpacity={strong ? 0.36 : 0.16} stroke={paint(value, k)} strokeWidth="1.6" strokeDasharray={typeof dash === 'function' ? dash(value, k) : dash} />
    <Label x={x + k * w + (w - gap) / 2} y={y + h / 2 + 4.7} size={size} mono halo="none">{value}</Label>
  </g>)}</g>;
}

/** Row of symbols in their own tints. */
export const Letters = props => <Cells {...props} values={[...props.values]} color={letter => letterTone[letter] ?? c.muted} />;

/** Bracket under or over a stretch from x1 to x2. */
export function Bracket({ x1, x2, y, up = false, color = c.muted }) {
  const d = up ? -6 : 6;
  return <path d={`M${x1} ${y}v${d}H${x2}v${-d}`} fill="none" stroke={color} strokeWidth="1.8" />;
}

/** Person as a head and shoulders above (x, y). */
export function Person({ x, y, color = c.ink }) {
  return <g fill={color} fillOpacity=".2" stroke={color} strokeWidth="2"><circle cx={x} cy={y - 30} r="9" /><path d={`M${x - 16} ${y}a16 17 0 0 1 32 0z`} /></g>;
}

/** Tree of a Huffman code. Leaves stand on their depth, spread over `w`. */
export function CodeTree({ root, x, y, w, level = 42, weights = true, path = '' }) {
  const leaves = [];
  const half = weights && root.weight > 9 ? 22 : 17;
  const visit = node => { if (node.symbol) { leaves.push(node.symbol); } else { visit(node.left); visit(node.right); } };
  visit(root);
  const step = w / leaves.length;
  const place = (node, code) => {
    if (node.symbol) return { node, code, px: x + (leaves.indexOf(node.symbol) + 0.5) * step, py: y + code.length * level };
    const [left, right] = [place(node.left, code + '0'), place(node.right, code + '1')];
    return { node, code, left, right, px: (left.px + right.px) / 2, py: y + code.length * level };
  };
  const draw = spot => <g key={spot.code || 'root'}>
    {spot.left && [spot.left, spot.right].map((child, digit) => { const on = path.startsWith(child.code) && child.code; return <g key={digit}>
      <path d={`M${spot.px} ${spot.py}L${child.px} ${child.py}`} stroke={on ? tone.exact : tone.model} strokeWidth={on ? 4 : 2} />
      <Label x={(spot.px + child.px) / 2 + (digit ? 9 : -9)} y={(spot.py + child.py) / 2 + 2} size={13} mono>{digit}</Label>
      {draw(child)}</g>; })}
    {spot.node.symbol
      ? <><rect x={spot.px - half} y={spot.py - 3} width={2 * half} height="26" rx="4" fill={c.plot} /><rect x={spot.px - half} y={spot.py - 3} width={2 * half} height="26" rx="4" fill={letterTone[spot.node.symbol]} fillOpacity=".25" stroke={letterTone[spot.node.symbol]} strokeWidth="2" /><Label x={spot.px} y={spot.py + 15} size={14} mono halo="none">{spot.node.symbol + (weights ? ' ' + spot.node.weight : '')}</Label></>
      : weights ? <><circle cx={spot.px} cy={spot.py} r="11" fill={c.plot} stroke={tone.model} strokeWidth="2" /><Label x={spot.px} y={spot.py + 4.7} size={13} mono halo="none">{spot.node.weight}</Label></> : <circle cx={spot.px} cy={spot.py} r="5" fill={tone.model} />}
  </g>;
  return draw(place(root, ''));
}

/** Zigzag scan path over an 8 by 8 grid. */
export const scanPath = (positions, x, y, cell) => 'M' + positions.map(p => `${x + (p % 8 + 0.5) * cell} ${y + (Math.floor(p / 8) + 0.5) * cell}`).join('L');
