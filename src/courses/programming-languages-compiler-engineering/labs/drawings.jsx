import React from 'react';
import { formatInstruction } from '../calx/ir.js';
import { Arrow, c, chipWidth, Label, Mark, Note, Path, Slot, tone } from '../figures/parts.jsx';
import { routes } from './models.js';

/*
 * Parts of the lab pictures. A part is a function of the width that returns { h, el }: its height
 * and its drawing with the top left corner at 0, 0. `column` puts parts under each other, so a
 * picture can wrap on a narrow screen and still know how high it is.
 */
export const column = (parts, gap = 12) => w => {
  let y = 6;
  const els = parts.filter(Boolean).map((part, index) => { const { h, el } = part(w); const at = y; y += h + gap; return <g key={index} transform={`translate(0 ${at})`}>{el}</g>; });
  return { h: y - gap + 8, el: <>{els}</> };
};
/** Two pictures next to each other when there is room, otherwise the second one under the first. */
export const beside = (left, right, share = 0.5, from = 460) => w => {
  if (w < from) return column([left, right])(w);
  const [a, b] = [left(w * share - 8), right(w * (1 - share) - 8)];
  return { h: Math.max(a.h, b.h), el: <>{a.el}<g transform={`translate(${w * share + 8} 0)`}>{b.el}</g></> };
};
export const titled = (text, part) => w => { const { h, el } = part(w); return { h: h + 22, el: <><Mark x={6} y={13} anchor="start">{text}</Mark><g transform="translate(0 22)">{el}</g></> }; };
export const note = (text, color) => () => ({ h: 18, el: color ? <Mark x={6} y={13} anchor="start" color={color}>{text}</Mark> : <Note x={6} y={13} anchor="start">{text}</Note> });

const clip = (text, room) => text.length > room ? `${text.slice(0, Math.max(1, room - 1))}…` : text;
/** Part of a long list that keeps `current` in view. */
export function windowOf(count, current, size) {
  const from = Math.max(0, Math.min(current - Math.floor(size / 2), count - size));
  return [from, Math.min(count, from + size)];
}

/** Source text. `span` is the stretch looked at now, as [start, end]. Lines with an error are tinted. */
export const sourceText = (source, { span = null, errors = [], size = 10 } = {}) => w => {
  const lines = [];
  let start = 0;
  for (const text of source.replace(/\n+$/, '').split('\n')) { lines.push({ text, start }); start += text.length + 1; }
  const now = span ? Math.max(0, lines.findLastIndex(line => line.start <= span[0])) : errors[0] ? errors[0].line - 1 : 0;
  const [from, to] = windowOf(lines.length, now, size);
  const room = Math.floor((w - 50) / 8.4);
  return { h: (to - from) * 20 + 12, el: <>
    <rect x="4" y="1" width={w - 8} height={(to - from) * 20 + 10} rx="5" fill={c.plot} stroke={c.axis} strokeWidth="1.4" />
    {lines.slice(from, to).map(({ text, start: first }, k) => {
      const number = from + k + 1;
      const indent = text.length - text.trimStart().length;
      const wrong = errors.some(({ line }) => line === number);
      const inSpan = span && number === now + 1;
      const [a, b] = inSpan ? [span[0] - first, Math.max(span[1] - first, span[0] - first + 1)] : [0, 0];
      const shift = inSpan && b > room ? Math.min(a, b - room + 1) : 0;
      const shown = clip(text.slice(shift || indent), room - (shift ? 0 : indent));
      const [p, q] = [a - (shift || indent), b - (shift || indent)];
      return <g key={number}>
        {(wrong || inSpan) && <rect x="7" y={6 + k * 20} width={w - 14} height="20" rx="3" fill={wrong ? tone.bad : tone.hold} fillOpacity={wrong ? 0.2 : 0.12} />}
        <Label x={27} y={20.5 + k * 20} anchor="end" size={13} weight={500} mono halo="none" tone={c.muted}>{number}</Label>
        {shown && <Label x={36 + (shift ? 0 : indent * 8)} y={20.5 + k * 20} anchor="start" size={13} weight={550} mono halo="none">
          {inSpan ? <>{shown.slice(0, p)}<tspan data-now="" fill={tone.hold} fontWeight="800" textDecoration="underline">{shown.slice(p, q) || ' '}</tspan>{shown.slice(q)}</> : shown}</Label>}
      </g>;
    })}
  </> };
};

/** Chips that wrap. An item is { v, tone, strong, dash }. Rows far from `current` are left out and counted. */
export const chips = (items, { current = 0, rows = 6, mono = true, empty = 'empty' } = {}) => w => {
  if (!items.length) return { h: 30, el: <Slot x={6} y={1} w={empty.length * 7.4 + 18} h={28} tone={tone.rest} dash mono={false}>{empty}</Slot> };
  const placed = [];
  let [x, row] = [6, 0];
  for (const item of items) {
    const v = clip(String(item.v), Math.floor((w - 28) / 8.1));
    const width = mono ? chipWidth(v) : Math.max(26, v.length * 7.4 + 14);
    if (x + width > w - 6 && x > 6) { x = 6; row += 1; }
    placed.push({ ...item, v, x, row, width });
    x += width + 5;
  }
  const total = placed.at(-1).row + 1;
  const [from, to] = windowOf(total, placed[Math.min(current, placed.length - 1)].row, rows);
  const cut = total > rows;
  return { h: (to - from) * 34 + (cut ? 18 : 0) - 4, el: <>
    {placed.filter(item => item.row >= from && item.row < to).map((item, k) => <Slot key={k} x={item.x} y={1 + (item.row - from) * 34} w={item.width} h={28} tone={item.tone} strong={item.strong} dash={item.dash} mono={mono}>{item.v}</Slot>)}
    {cut && <Note x={6} y={(to - from) * 34 + 10} anchor="start">{`rows ${from + 1} to ${to} of ${total}`}</Note>}
  </> };
};

/** Tree as boxes with lines when it fits the width, otherwise as an indented outline around the current node. */
export const tree = (root, { rows = 16, level = 46 } = {}) => w => {
  const nodes = [];
  const visit = (data, depth, parent) => {
    const item = { ...data, depth, parent, width: chipWidth(data.v), order: nodes.length };
    nodes.push(item);
    item.parts = (data.kids ?? []).map(kid => visit(kid, depth + 1, item));
    item.span = Math.max(item.width + 8, item.parts.reduce((sum, { span }) => sum + span, 0));
    return item;
  };
  const top = visit(root, 0, null);
  const color = item => item.tone ?? (item.parts.length ? tone.b : tone.a);
  if (top.span <= w - 8) {
    const place = (item, left, room) => {
      const spare = Math.min(room - item.span, 30 * item.parts.length) / Math.max(1, item.parts.length);
      let x = left + (room - item.parts.reduce((sum, { span }) => sum + span + spare, 0)) / 2;
      for (const kid of item.parts) { place(kid, x, kid.span + spare); x += kid.span + spare; }
      item.x = item.parts.length ? (item.parts[0].x + item.parts.at(-1).x) / 2 : left + room / 2;
      item.x = Math.max(left + item.width / 2 + 2, Math.min(left + room - item.width / 2 - 2, item.x));
      item.y = 14 + item.depth * level;
    };
    place(top, 4, w - 8);
    return { h: Math.max(...nodes.map(({ y }) => y)) + 16, el: <>
      {nodes.map(item => item.parent && <line key={`l${item.order}`} x1={item.parent.x} y1={item.parent.y + 13} x2={item.x} y2={item.y - 13} stroke={c.axis} strokeWidth="1.8" strokeDasharray={item.dash ? '4 3' : undefined} />)}
      {nodes.map(item => <Slot key={item.order} x={item.x - item.width / 2} y={item.y - 13} w={item.width} h={26} tone={color(item)} strong={item.strong} dash={item.dash}>{item.v}</Slot>)}
    </> };
  }
  const now = Math.max(0, nodes.findIndex(({ now: active }) => active));
  const [from, to] = windowOf(nodes.length, now, rows);
  const step = Math.min(18, (w * 0.42) / Math.max(1, ...nodes.map(({ depth }) => depth)));
  const y = order => (order - from) * 30;
  const cut = nodes.length > rows;
  return { h: (to - from) * 30 + (cut ? 18 : 0), el: <>
    {nodes.slice(from, to).map(item => {
      const x = 6 + item.depth * step;
      const text = clip(String(item.v), Math.floor((w - x - 18) / 8.1));
      return <g key={item.order}>
        {item.parent && <path d={`M${x - step + 6} ${Math.max(0, y(item.parent.order) + 27)}V${y(item.order) + 14}H${x}`} fill="none" stroke={c.axis} strokeWidth="1.6" />}
        <Slot x={x} y={y(item.order) + 1} w={chipWidth(text)} h={26} tone={color(item)} strong={item.strong} dash={item.dash}>{text}</Slot>
      </g>;
    })}
    {cut && <Note x={6} y={(to - from) * 30 + 13} anchor="start">{`parts ${from + 1} to ${to} of ${nodes.length}`}</Note>}
  </> };
};

/** Lines broken at spaces so that none is wider than `room` characters. */
const broken = (text, room) => {
  const out = [];
  let line = '';
  for (const word of text.split(' ')) {
    if (line && (line + ' ' + word).length > room) { out.push(line); line = '  ' + word; } else line = line ? `${line} ${word}` : word;
  }
  return [...out, line].map(part => clip(part, room));
};

/** Block of instructions. A line is { v, tone } and wraps when it is too long. */
function box({ name, lines, w, color, strong }) {
  const room = Math.floor((w - 18) / 8.2);
  const rows = lines.flatMap(({ v, tone: own }) => broken(v, room).map(part => ({ part, own })));
  const h = 28 + rows.length * 18;
  return { h, el: (x, y) => <g>
    <rect x={x} y={y} width={w} height={h} rx="5" fill={c.plot} />
    <rect x={x} y={y} width={w} height={h} rx="5" fill={color} fillOpacity={strong ? 0.2 : 0.07} stroke={color} strokeWidth={strong ? 2.4 : 1.5} />
    <Label x={x + 8} y={y + 16} anchor="start" size={13} halo="none">{name}</Label>
    {rows.map(({ part, own }, k) => <g key={k}>
      {own && <rect x={x + 3} y={y + 23 + k * 18} width={w - 6} height="18" rx="3" fill={own} fillOpacity=".2" />}
      <Label x={x + 9 + (part.startsWith('  ') ? 14 : 0)} y={y + 36.5 + k * 18} anchor="start" size={13} weight={550} mono halo="none">{part.trim()}</Label>
    </g>)}
  </g> };
}

/** Blocks from top to bottom with every jump. `mark(line, block)` returns a tone for a line, or nothing. */
export const flowGraph = (fn, { mark = () => undefined, current = null, above, below } = {}) => w => {
  const { edges, left, right } = routes(fn);
  const step = Math.min(16, (w * 0.3) / Math.max(1, left + right));
  const x = left ? 22 + left * step : 8;
  const width = w - x - (right ? 40 + right * step : 8);
  const blocks = [];
  let y = 0;
  for (const block of fn.blocks) {
    const lines = [...block.instrs, block.term].map(formatInstruction).map(v => ({ v, tone: mark(v, block) }));
    const { h, el } = box({ name: block.label, lines, w: width, color: block.term.op === 'branch' ? tone.b : tone.a, strong: current === block.label });
    const over = above?.(block)(width);
    const under = below?.(block)(width);
    if (over) y += over.h + 4;
    blocks.push({ label: block.label, y, h, el, over, under });
    y += h + (under ? under.h + 6 : 0) + 30;
  }
  const colour = ({ back, kind }) => back ? tone.hold : kind === 'true' ? tone.good : kind === 'false' ? tone.b : c.axis;
  return { h: y - 22, el: <>
    {edges.map((edge, k) => {
      const [a, b] = [blocks[edge.from], blocks[edge.to]];
      const color = colour(edge);
      const dash = edge.kind === 'false' ? '6 4' : undefined;
      const text = edge.kind === 'jump' ? '' : edge.kind;
      const top = b.y - (b.over ? b.over.h + 4 : 0);
      if (!edge.side) {
        const at = x + width - 34;
        return <g key={k}><Path points={[[at, a.y + a.h], [at, top - 1]]} color={color} dash={dash} />{text && <Mark x={at - 8} y={top - 9} anchor="end" color={color}>{text}</Mark>}</g>;
      }
      const [edgeX, lane] = edge.side === 'left' ? [x, x - 10 - (edge.lane + 1) * step] : [x + width, x + width + 8 + (edge.lane + 1) * step];
      const y1 = a.y + a.h - (edge.side === 'left' ? 20 : 11);
      const y2 = b.y + 13;
      return <g key={k}><Path points={[[edgeX, y1], [lane, y1], [lane, y2], [edgeX, y2]]} color={color} dash={dash} width={edge.back ? 2.8 : 2} />
        {text && edge.side === 'right' && <Mark x={edgeX + 6} y={y1 + 17} anchor="start" color={color}>{text === 'true' ? 'T' : 'F'}</Mark>}</g>;
    })}
    {blocks.map(({ label, y: top, h, el, over, under }) => <g key={label}>
      {over && <g transform={`translate(${x} ${top - over.h - 4})`}>{over.el}</g>}{el(x, top)}{under && <g transform={`translate(${x} ${top + h + 6})`}>{under.el}</g>}
    </g>)}
  </> };
};
export const describeFlow = (fn, title) => `${title}: ${fn.blocks.length} basic block${fn.blocks.length === 1 ? '' : 's'}. ${routes(fn).edges.map(({ start, end, kind, back }) => `${start} to ${end}${kind === 'jump' ? '' : ` when ${kind}`}${back ? ' (back edge)' : ''}`).join('; ')}.`;

/** Numbered lines of code with an arrow at the current one. */
export const program = (lines, current, { size = 12, mark = () => undefined } = {}) => w => {
  const [from, to] = windowOf(lines.length, Math.max(0, current), size);
  const cut = lines.length > size;
  return { h: (to - from) * 20 + 12 + (cut ? 18 : 0), el: <>
    <rect x="22" y="1" width={w - 28} height={(to - from) * 20 + 10} rx="5" fill={c.plot} stroke={c.axis} strokeWidth="1.4" />
    {lines.slice(from, to).map((line, k) => {
      const own = from + k === current ? tone.hold : mark(line);
      return <g key={k}>{own && <rect x="25" y={6 + k * 20} width={w - 34} height="20" rx="3" fill={own} fillOpacity={from + k === current ? 0.28 : 0.14} />}
        {from + k === current && <Arrow x1={2} y1={16 + k * 20} x2={20} y2={16 + k * 20} color={tone.hold} width={2.6} />}
        <Label x={31} y={20.5 + k * 20} anchor="start" size={13} weight={550} mono halo="none">{clip(line, Math.floor((w - 44) / 8.2))}</Label></g>;
    })}
    {cut && <Note x={24} y={(to - from) * 20 + 25} anchor="start">{`lines ${from} to ${to - 1} of 0 to ${lines.length - 1}`}</Note>}
  </> };
};

/** Values on top of each other, the newest on top. Items are { v, tone, strong } from the bottom up. */
export const pile = (items, { h = 28, empty = 'empty', most = 8, mono = true } = {}) => w => {
  const shown = items.slice(-most);
  const rows = Math.max(1, shown.length);
  const base = rows * (h + 3) + 2;
  return { h: base + 4 + (items.length > most ? 16 : 0), el: <>
    {shown.length ? shown.map((item, k) => <Slot key={k} x={14} y={base - (k + 1) * (h + 3)} w={w - 28} h={h} tone={item.tone ?? tone.a} strong={item.strong} dash={item.dash} mono={mono}>{clip(String(item.v), Math.floor((w - 40) / (mono ? 8.1 : 7.2)))}</Slot>)
      : <Slot x={14} y={2} w={w - 28} h={h} tone={tone.rest} dash mono={false}>{empty}</Slot>}
    <path d={`M8 ${base}H${w - 8}`} stroke={c.axis} strokeWidth="2.4" />
    {items.length > most && <Note x={14} y={base + 16} anchor="start">{`${items.length - most} more below`}</Note>}
  </> };
};
