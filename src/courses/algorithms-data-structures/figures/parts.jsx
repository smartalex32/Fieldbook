import React from 'react';
import { c } from '../../../components/lab/SystemFigure.jsx';

export { Arrow, c, Cross, Label, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
export { Mark, Note } from '../../../components/lab/SceneFigure.jsx';
export { Curve, FigurePlot, samples } from '../../../components/lab/FigurePlot.jsx';
export { Caret, Code, Knot, Link, Slot, Slots } from '../../../components/lab/StepKit.jsx';

/*
 * One meaning per colour in every figure and lab of this course. A shape, dash or label repeats it.
 * data: records, keys and vertices waiting their turn. now: what this step reads or changes.
 * done: settled, sorted, chosen or part of the answer. aid: helper information, such as indexes, pointers and summaries.
 * extra: extra work or memory, and limits such as a budget. wrong: a fault, a miss or a rejected choice. rest: empty, skipped or not needed.
 */
export const tone = {
  data: c.primary, now: c.accent, done: c.secondary, aid: c.violet, extra: c.warning, wrong: c.danger, rest: c.axis,
};

/** Bracket over or under a stretch of cells. */
export function Brace({ x1, x2, y, up = false, color = tone.aid }) {
  const s = up ? -6 : 6;
  return <path d={`M${x1 + 1} ${y}v${s}H${x2 - 1}v${-s}`} fill="none" stroke={color} strokeWidth="2" />;
}

/** Places every key of a binary tree { key, left, right } in order across a width. */
export function placeTree(root, { x = 20, w = 360, y = 24, row = 44 } = {}) {
  const nodes = [];
  const visit = (node, parent, depth) => {
    if (!node) return;
    visit(node.left, node.key, depth + 1);
    nodes.push({ key: node.key, parent, depth });
    visit(node.right, node.key, depth + 1);
  };
  visit(root, null, 0);
  return nodes.map((node, i) => ({ ...node, x: x + (nodes.length === 1 ? w / 2 : i * w / (nodes.length - 1)), y: y + node.depth * row }));
}

/** Slot positions of a heap stored in an array, for drawing it as a tree. */
export function heapSpots(count, { x = 0, w = 400, y = 24, row = 48 }) {
  return Array.from({ length: count }, (_, i) => {
    const depth = Math.floor(Math.log2(i + 1));
    const across = i + 1 - 2 ** depth;
    return [x + w * (across + 0.5) / 2 ** depth, y + depth * row];
  });
}

/** Bar of `h` standing on `base`. */
export function Bar({ x, base, w = 24, h, color = tone.data, opacity = 0.35 }) {
  return <rect x={x} y={base - h} width={w} height={h} fill={color} fillOpacity={opacity} stroke={color} strokeWidth="1.6" />;
}
