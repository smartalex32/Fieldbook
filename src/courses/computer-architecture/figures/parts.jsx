import React from 'react';
import { Arrow, c, Cross, Label, Wire } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../tones.js';

/** Label at the smallest size used in this course. */
export const Note = props => <Label size={13} {...props} />;

/** One stored value: a register, a memory word, a table entry or a pipeline slot. */
export function Cell({ x, y, w, h = 26, fill = tone.store, label, strong = false, dash, size = 13, mono = true, empty = false }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="3" fill={c.plot} />
    <rect x={x} y={y} width={w} height={h} rx="3" fill={fill} fillOpacity={empty ? 0.03 : strong ? 0.34 : 0.13} stroke={fill}
      strokeWidth={strong ? 2.4 : 1.4} strokeDasharray={dash ?? (empty ? '4 3' : undefined)} />
    {label !== undefined && <Label x={x + w / 2} y={y + h / 2 + size * 0.36} size={size} mono={mono} halo="none" tone={empty ? c.muted : c.ink}>{label}</Label>}
  </g>;
}

/** Row of bits, highest first. `lit` marks the columns the drawing is about. */
export function Bits({ x, y, bits, cell = 24, h = 28, fill = tone.store, lit = [], litFill = tone.value, size = 14 }) {
  return <g>{[...bits].map((bit, index) => {
    const own = lit.includes(index) ? litFill : fill;
    return <g key={index}>
      <rect x={x + index * cell} y={y} width={cell} height={h} fill={c.plot} />
      <rect x={x + index * cell} y={y} width={cell} height={h} fill={own} fillOpacity={bit === '1' ? 0.32 : 0.05} stroke={own} strokeWidth={lit.includes(index) ? 2.2 : 1.2} />
      <Label x={x + (index + 0.5) * cell} y={y + h / 2 + size * 0.36} mono halo="none" size={size} weight={bit === '1' ? 750 : 500}>{bit}</Label>
    </g>;
  })}</g>;
}

const gates = {
  and: (w, h) => `M0 0H${w * 0.5}A${w * 0.5} ${h / 2} 0 0 1 ${w * 0.5} ${h}H0Z`,
  or: (w, h) => `M0 0Q${w * 0.6} 0 ${w} ${h / 2}Q${w * 0.6} ${h} 0 ${h}Q${w * 0.28} ${h / 2} 0 0Z`,
  not: (w, h) => `M0 0L${w} ${h / 2}L0 ${h}Z`,
};
gates.nand = gates.and;
gates.xor = gates.or;

/** Standard gate symbol with its inputs on the left. */
export function Gate({ kind, x, y, w = 40, h = 32, fill = tone.logic }) {
  const bubble = kind === 'not' || kind === 'nand';
  return <g transform={`translate(${x} ${y})`} fill="none" stroke={fill} strokeWidth="2" strokeLinejoin="round">
    <path d={gates[kind](w, h)} fill={c.plot} stroke="none" />
    <path d={gates[kind](w, h)} fill={fill} fillOpacity=".14" />
    {kind === 'xor' && <path d={`M-6 0Q${w * 0.28 - 6} ${h / 2} -6 ${h}`} />}
    {bubble && <circle cx={w + 4} cy={h / 2} r="4" fill={c.plot} />}
  </g>;
}

/** Selector: its narrow end is the output. `to` is the direction of flow. */
export function Selector({ x, y, w, h, to = 'down', active = true }) {
  const d = to === 'down' ? `M${x} ${y}H${x + w}L${x + w - 8} ${y + h}H${x + 8}Z` : `M${x} ${y}L${x + w} ${y + 8}V${y + h - 8}L${x} ${y + h}Z`;
  return <g>
    <path d={d} fill={c.plot} />
    <path d={d} fill={active ? tone.logic : tone.idle} fillOpacity=".16" stroke={active ? tone.logic : tone.idle} strokeWidth="1.8" strokeLinejoin="round" />
  </g>;
}

/** Arithmetic logic unit, with operands entering at the top and the result leaving below. */
export function Alu({ x, y, w, h, active = true, lines = ['ALU'] }) {
  const d = `M${x} ${y}H${x + w * 0.4}L${x + w * 0.5} ${y + h * 0.22}L${x + w * 0.6} ${y}H${x + w}L${x + w * 0.86} ${y + h}H${x + w * 0.14}Z`;
  const fill = active ? tone.logic : tone.idle;
  return <g>
    <path d={d} fill={c.plot} />
    <path d={d} fill={fill} fillOpacity={active ? 0.2 : 0.05} stroke={fill} strokeWidth="2" strokeLinejoin="round" />
    {lines.map((line, index) => <Label key={index} x={x + w / 2} y={y + h * 0.62 + 5 + (index - (lines.length - 1) / 2) * 15} size={13} halo="none" weight={index ? 500 : 700}>{line}</Label>)}
  </g>;
}

/** Path with an arrowhead at its end. */
export function Route({ points, color = tone.value, width = 2.4, dash, head = 8 }) {
  const [before, end] = points.slice(-2);
  return <g>
    <path d={'M' + points.map(point => point.join(' ')).join('L')} fill="none" stroke={c.plot} strokeWidth={width + 5} />
    {points.length > 2 && <Wire d={'M' + points.slice(0, -1).map(point => point.join(' ')).join('L')} tone={color} width={width} dash={dash} />}
    <Arrow x1={before[0]} y1={before[1]} x2={end[0]} y2={end[1]} color={color} width={width} dashed={dash} head={head} />
  </g>;
}

export const slotLooks = {
  wait: { fill: tone.wait, dash: '4 3', label: 'wait' },
  held: { fill: tone.wait, dash: '4 3', label: 'ID' },
  hold: { fill: tone.wait, dash: '2 3', label: 'hold' },
  flush: { fill: tone.bad, dash: '3 2' },
  bubble: { fill: tone.wait, dash: '4 3', label: '·' },
};

/** Instructions as rows and clock cycles as columns. A cell is a stage name, one of `slotLooks`, or empty.
 * With `reveal`, cells after `now` are outlines only. */
export function SpaceTime({ x, y, cell = 34, rowHeight = 28, first = 1, columns, rows, labelX = 6, now, reveal = false, title = 'cycle', size = 13 }) {
  const at = column => x + (column - first) * cell;
  return <g>
    {now && <rect x={at(now)} y={y - 20} width={cell} height={rows.length * rowHeight + 22} rx="4" fill={tone.value} fillOpacity=".1" stroke={tone.value} strokeWidth="1.8" />}
    <Label x={x - 8} y={y - 6} anchor="end" size={size} tone={c.muted}>{title}</Label>
    {Array.from({ length: columns }, (_, i) => <Label key={i} x={at(first + i) + cell / 2} y={y - 6} size={size} mono weight={first + i === now ? 750 : 500}
      tone={first + i === now ? tone.value : c.muted}>{first + i}</Label>)}
    {rows.map(({ label, cells }, row) => {
      const top = y + row * rowHeight;
      return <g key={row}>
        <Label x={labelX} y={top + rowHeight / 2 + 4} anchor="start" size={size} mono>{label}</Label>
        <line x1={x} x2={at(first + columns)} y1={top + rowHeight - 1} y2={top + rowHeight - 1} stroke={c.grid} />
        {cells.map(([column, name]) => {
          const look = slotLooks[name];
          if (column < first || column >= first + columns) return null;
          if (reveal && column > now) return <Cell key={column} x={at(column) + 1.5} y={top + 2} w={cell - 3} h={rowHeight - 6} fill={tone.idle} empty />;
          return <g key={column}>
            <Cell x={at(column) + 1.5} y={top + 2} w={cell - 3} h={rowHeight - 6} fill={look?.fill ?? tone.logic} dash={look?.dash} label={look ? (cell < 34 ? undefined : look.label) : name} size={cell < 34 ? 12 : size} mono={!look} />
            {name === 'flush' && <Cross x={at(column) + cell / 2} y={top + rowHeight / 2 - 1} size={5} />}
          </g>;
        })}
      </g>;
    })}
  </g>;
}

/** Cells for one instruction that enters ID after `fetch` and then waits `stalls` cycles. */
export const stagesFrom = (fetch, stalls = 0) => ['IF', 'ID', ...Array(stalls).fill('wait'), 'EX', 'MEM', 'WB'].map((name, i) => [fetch + i, name]);

/** Name and value pairs in a column, such as registers or memory words. */
export function Store({ x, y, w, rows, rowHeight = 28, labelWidth = 40, title }) {
  return <g>
    {title && <Label x={x + labelWidth + (w - labelWidth) / 2} y={y - 8} size={13} tone={tone.store}>{title}</Label>}
    {rows.map(({ name, value, strong, fill, empty }, row) => <g key={name}>
      <Label x={x + labelWidth - 6} y={y + row * rowHeight + rowHeight / 2 + 4} anchor="end" size={13} mono tone={strong ? c.ink : c.muted}>{name}</Label>
      <Cell x={x + labelWidth} y={y + row * rowHeight} w={w - labelWidth} h={rowHeight - 3} label={value} strong={strong} fill={fill} empty={empty} />
    </g>)}
  </g>;
}

export const axisLine = ({ x, y, from, to, ticks, unit, format = String }) => <g>
  <line x1={x(from)} x2={x(to)} y1={y} y2={y} stroke={c.axis} strokeWidth="1.5" />
  {ticks.map(tick => <g key={tick}>
    <line x1={x(tick)} x2={x(tick)} y1={y} y2={y + 5} stroke={c.axis} strokeWidth="1.5" />
    <Label x={x(tick)} y={y + 19} size={13} mono weight={500} tone={c.muted}>{format(tick)}</Label>
  </g>)}
  {unit && <Label x={(x(from) + x(to)) / 2} y={y + 36} size={13} weight={550} tone={c.muted}>{unit}</Label>}
</g>;
