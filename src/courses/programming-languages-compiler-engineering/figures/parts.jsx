import React from 'react';
import { presets } from '../calx/presets.js';
import { frontEnd } from '../calx/pipeline.js';
import { children, showExpression } from '../calx/parser.js';
import { Arrow, c, Label, Mark, Note, Slot } from './base.jsx';

export * from './base.jsx';

/*
 * One meaning per colour in every figure and lab of this course. A name, dash or shape repeats it.
 * a: names, numbers and other program text. b: operators, and the parts that control what runs next.
 * good: a finished value, or something kept. hold: the place being looked at now, a limit, or a trip to memory.
 * bad: an error, a trap, or something removed. rest: skipped, empty or not in use.
 */
export const tone = {
  a: c.primary, b: c.violet, good: c.secondary, hold: c.warning, bad: c.danger, rest: c.axis,
};

/** The two programs that lessons follow from text to machine code. */
export const small = presets['const-fold'];
export const loop = presets['sum-loop'];

export const chipWidth = text => Math.max(24, String(text).length * 8.1 + 12);

/** Row of tokens. An item is text or { v, tone, strong, dash, note }. Returns nothing outside `limit`. */
export function Chips({ x, y, h = 28, gap = 4, items }) {
  let left = x;
  return <g>{items.map((item, index) => {
    const { v, note, tone: color = tone.a, ...rest } = typeof item === 'object' ? item : { v: item };
    const w = chipWidth(v);
    const at = left;
    left += w + gap;
    return <g key={index}><Slot x={at} y={y} w={w} h={h} tone={color} {...rest}>{v}</Slot>
      {note && <Mark x={at + w / 2} y={y - 7} color={color === tone.rest ? c.muted : color}>{note}</Mark>}</g>;
  })}</g>;
}

/** Middle of each chip in a row, for pointing at one. */
export function chipCentres(x, items, gap = 4) {
  let left = x;
  return items.map(item => { const w = chipWidth(item.v ?? item); const at = left + w / 2; left += w + gap; return at; });
}

/** Tree node as nested data: { v, kids, tone, strong, dash, note }, or an array [text, ...kids]. */
const asNode = node => Array.isArray(node) ? { v: node[0], kids: node.slice(1) } : typeof node === 'object' ? node : { v: node };

/** Position of every node, with leaves spread evenly over width `w`. */
export function treeLayout(root, { x = 0, y = 0, w, level = 50 }) {
  const nodes = [];
  let leaves = 0;
  const visit = (raw, depth, parent) => {
    const node = { ...asNode(raw), depth, parent, order: nodes.length };
    nodes.push(node);
    const kids = (node.kids ?? []).map(kid => visit(kid, depth + 1, node));
    node.leaf = kids.length ? (kids[0].leaf + kids.at(-1).leaf) / 2 : leaves++;
    return node;
  };
  visit(root, 0, null);
  for (const node of nodes) { node.x = x + (node.leaf + 0.5) * w / leaves; node.y = y + node.depth * level; }
  return nodes;
}

/** Tree of rounded boxes. A note sits to the right of its node, or below it for a leaf with `noteBelow`. */
export function Tree({ root, x = 0, y = 20, w = 400, level = 50, h = 26 }) {
  const nodes = treeLayout(root, { x, y, w, level });
  return <g>
    {nodes.map(node => node.parent && <line key={`l${node.order}`} x1={node.parent.x} y1={node.parent.y + h / 2} x2={node.x} y2={node.y - h / 2}
      stroke={node.dash ? tone.rest : c.axis} strokeWidth="1.8" strokeDasharray={node.dash ? '4 3' : undefined} />)}
    {nodes.map(node => { const width = chipWidth(node.v); return <g key={node.order}>
      <Slot x={node.x - width / 2} y={node.y - h / 2} w={width} h={h} tone={node.tone ?? (node.kids?.length ? tone.b : tone.a)} strong={node.strong} dash={node.dash}>{node.v}</Slot>
      {node.note && (node.noteBelow ? <Mark x={node.x} y={node.y + h / 2 + 15} color={node.noteTone ?? c.ink}>{node.note}</Mark>
        : <Mark x={node.x + width / 2 + 5} y={node.y + 5} anchor="start" color={node.noteTone ?? c.ink}>{node.note}</Mark>)}
    </g>; })}
  </g>;
}

/** Straight run of instructions with its name on top. */
export function Block({ x, y, w, name, lines, color = tone.a, strong = false, row = 18, dash }) {
  return <g>
    <rect x={x} y={y} width={w} height={blockHeight(lines, row)} rx="5" fill={c.plot} />
    <rect x={x} y={y} width={w} height={blockHeight(lines, row)} rx="5" fill={color} fillOpacity={strong ? 0.2 : 0.07} stroke={color} strokeWidth={strong ? 2.4 : 1.5} strokeDasharray={dash ? '4 3' : undefined} />
    <Label x={x + 8} y={y + 16} anchor="start" size={13} halo="none">{name}</Label>
    {lines.map((line, k) => { const { v, tone: own } = typeof line === 'object' ? line : { v: line }; return <g key={k}>
      {own && <rect x={x + 3} y={y + 22 + k * row} width={w - 6} height={row} rx="3" fill={own} fillOpacity=".2" />}
      <Label x={x + 9} y={y + 22 + k * row + row / 2 + 4.5} anchor="start" size={13} weight={550} mono halo="none">{v}</Label></g>; })}
  </g>;
}
export const blockHeight = (lines, row = 18) => 26 + lines.length * row;

/** Line through several points that ends in an arrow. */
export function Path({ points, color = c.axis, width = 2, dash, plain = false }) {
  const [before, end] = points.slice(-2);
  const length = Math.hypot(end[0] - before[0], end[1] - before[1]) || 1;
  const stop = [end[0] - (end[0] - before[0]) * Math.min(1, 9 / length), end[1] - (end[1] - before[1]) * Math.min(1, 9 / length)];
  return <g>
    <polyline points={[...points.slice(0, -1), plain ? end : stop].map(p => p.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" />
    {!plain && <Arrow x1={stop[0]} y1={stop[1]} x2={end[0]} y2={end[1]} color={color} width={width} />}
  </g>;
}

/** Column of values that grows upwards from `base`. Items are listed from the bottom. */
export function Pile({ x, base, w = 60, h = 26, items, floor = true }) {
  return <g>
    {items.map((item, k) => { const { v, ...rest } = typeof item === 'object' ? item : { v: item }; return <Slot key={k} x={x} y={base - (k + 1) * (h + 2)} w={w} h={h} {...rest}>{v}</Slot>; })}
    {floor && <path d={`M${x - 5} ${base}H${x + w + 5}`} stroke={c.axis} strokeWidth="2.4" />}
  </g>;
}

const symbol = { Program: 'program', Block: '{ }', If: 'if', While: 'while', Return: 'return', Print: 'print', ExprStmt: ';' };
/** Short text for one node of a Calx syntax tree. */
export function nodeText(node) {
  if (node.kind === 'Let') return `let ${node.name}`;
  if (node.kind === 'Assign') return `${node.name} =`;
  if (node.kind === 'Function') return `fn ${node.name}`;
  if (node.kind === 'Binary' || node.kind === 'Unary') return node.op;
  if (node.kind === 'Call') return `${node.callee}( )`;
  if (node.kind === 'Name') return node.name;
  if (node.kind === 'Int' || node.kind === 'Bool') return String(node.value);
  return symbol[node.kind] ?? showExpression(node);
}
/** Calx syntax tree as drawing data. `style(node)` adds a tone, a note or emphasis. */
export const treeData = (node, style = () => ({})) => ({ v: nodeText(node), kids: children(node).map(([, child]) => treeData(child, style)), node, ...style(node) });
export const parsed = (source, inputs) => frontEnd(source, inputs).program;

/** One stretch of a lane. A waiting stretch is dashed and unfilled. */
export function Span({ x, y, w, h = 26, color, wait = false, strong = false, mono = false, children }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="3" fill={c.plot} />
    <rect x={x} y={y} width={w} height={h} rx="3" fill={color} fillOpacity={wait ? 0.03 : strong ? 0.4 : 0.2} stroke={color}
      strokeWidth={wait ? 1.4 : 1.7} strokeDasharray={wait ? '4 3' : undefined} />
    {children !== undefined && children !== '' && <Label x={x + w / 2} y={y + h / 2 + 5} size={13} mono={mono} halo="none">{children}</Label>}
  </g>;
}

/**
 * Threads as lanes, with time running to the right. A lane is [name, colour, spans].
 * A span is [from, to, text, kind]. The kind is 'wait', 'good', 'hold' or 'bad', or left out for running.
 */
export function Lanes({ x = 66, y = 10, w = 324, end, row = 36, h = 26, lanes, ticks, unit, tickText = String }) {
  const px = t => x + t * w / end;
  const bottom = y + lanes.length * row - (row - h) + 4;
  return <g>
    {lanes.map(([name, color, spans], k) => <g key={k}>
      <Label x={x - 8} y={y + k * row + h / 2 + 5} anchor="end" size={13} tone={c.ink}>{name}</Label>
      <line x1={x} x2={x + w} y1={y + k * row + h} y2={y + k * row + h} stroke={c.grid} strokeWidth="1.2" />
      {spans.map(([from, to, text, kind], i) => <Span key={i} x={px(from) + 1} y={y + k * row} w={Math.max(1, px(to) - px(from) - 2)} h={h}
        wait={kind === 'wait'} strong={kind === 'bad' || kind === 'good'} color={kind === 'wait' ? tone.rest : tone[kind] ?? color}>{text}</Span>)}
    </g>)}
    {ticks && <>
      <line x1={x} x2={x + w} y1={bottom} y2={bottom} stroke={c.axis} strokeWidth="1.4" />
      {ticks.map(t => <g key={t}><line x1={px(t)} x2={px(t)} y1={bottom} y2={bottom + 5} stroke={c.axis} strokeWidth="1.4" />
        <Label x={px(t)} y={bottom + 19} size={13} weight={500} mono tone={c.muted}>{tickText(t)}</Label></g>)}
      {unit && <Note x={x + w / 2} y={bottom + 36}>{unit}</Note>}
    </>}
  </g>;
}
