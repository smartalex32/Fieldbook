import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Slider } from './PlotKit.jsx';
import { Arrow, c, Label } from './SystemFigure.jsx';
import './step-kit.css';

/*
 * Parts for following an algorithm or a program one step at a time: stepping controls, rows of
 * storage cells, linked nodes and highlighted code. Coordinates are SVG units.
 */

/** Button that keeps the keyboard focus when the step it stands for is not possible. */
export function StepButton({ off, onClick, children }) {
  return <button type="button" className="button" aria-disabled={off || undefined} onClick={off ? undefined : onClick}>{children}</button>;
}

/** Previous, next and a slider through `count` states, with a sentence for the state on show. */
export function Stepper({ index, count, onChange, children }) {
  return <div className="step-kit">
    <p className="step-kit-said" role="status">{children}</p>
    <div className="step-kit-buttons">
      <StepButton off={index === 0} onClick={() => onChange(index - 1)}><ChevronLeft size={16} aria-hidden="true" /> Previous step</StepButton>
      <StepButton off={index >= count - 1} onClick={() => onChange(index + 1)}>Next step <ChevronRight size={16} aria-hidden="true" /></StepButton>
    </div>
    <Slider name="Step" min={0} max={count - 1} value={index} onChange={onChange} format={value => `${value} of ${count - 1}`} />
  </div>;
}

/** One storage cell. A dashed cell is empty or not in use. */
export function Slot({ x, y, w = 34, h = 30, tone = c.primary, strong = false, dash = false, size = 13, mono = true, children }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="3" fill={c.plot} />
    <rect x={x} y={y} width={w} height={h} rx="3" fill={tone} fillOpacity={dash ? 0.02 : strong ? 0.32 : 0.12} stroke={tone}
      strokeWidth={strong ? 2.2 : 1.4} strokeDasharray={dash ? '4 3' : undefined} />
    {children !== undefined && children !== null && children !== '' && <Label x={x + w / 2} y={y + h / 2 + 5} size={size} mono={mono} halo="none">{children}</Label>}
  </g>;
}

/** Row of cells. An item is a value or { v, tone, strong, dash, note }. `indices` numbers the cells underneath. */
export function Slots({ x, y, w = 34, h = 30, gap = 0, items, indices = false, first = 0, ...rest }) {
  return items.map((item, index) => {
    const { v, note, ...own } = item !== null && typeof item === 'object' ? item : { v: item };
    const left = x + index * (w + gap);
    return <g key={index}>
      <Slot x={left} y={y} w={w} h={h} {...rest} {...own}>{v}</Slot>
      {indices && <Label x={left + w / 2} y={y + h + 15} size={13} weight={500} mono tone={c.muted}>{first + index}</Label>}
      {note && <Label x={left + w / 2} y={y - 6} size={13} tone={own.tone ?? c.muted}>{note}</Label>}
    </g>;
  });
}

/** Marker that points at a cell from below, or from above with `down`. */
export function Caret({ x, y, tone = c.violet, down = false, children }) {
  const s = down ? -1 : 1;
  return <g><path d={`M${x} ${y}l-6 ${10 * s}h12Z`} fill={tone} />{children && <Label x={x} y={y + (down ? -15 : 25)} size={13} tone={tone}>{children}</Label>}</g>;
}

/** Circle of a tree or graph. */
export function Knot({ x, y, r = 15, tone = c.primary, strong = false, dash = false, size = 13, mono = true, children }) {
  return <g>
    <circle cx={x} cy={y} r={r} fill={c.plot} />
    <circle cx={x} cy={y} r={r} fill={tone} fillOpacity={dash ? 0.02 : strong ? 0.34 : 0.12} stroke={tone} strokeWidth={strong ? 2.6 : 1.6} strokeDasharray={dash ? '4 3' : undefined} />
    {children !== undefined && <Label x={x} y={y + 5} size={size} mono={mono} halo="none">{children}</Label>}
  </g>;
}

/** Line between two circles of radius `r`, with an arrowhead unless `plain`. `bend` curves it to one side. */
export function Link({ from, to, r = 15, r2 = r, tone = c.axis, width = 1.8, dash, plain = false, bend = 0, label, labelTone, at = 0.5, off = 0 }) {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const length = Math.hypot(dx, dy) || 1;
  const [nx, ny] = [-dy / length, dx / length];
  const middle = [(from[0] + to[0]) / 2 + nx * bend, (from[1] + to[1]) / 2 + ny * bend];
  const towards = (a, b, by) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + (b[0] - a[0]) * by / l, a[1] + (b[1] - a[1]) * by / l]; };
  const start = towards(from, bend ? middle : to, r);
  const end = towards(to, bend ? middle : from, r2 + (plain ? 0 : 2));
  const spot = [from[0] + dx * at + nx * (bend / 2 + off), from[1] + dy * at + ny * (bend / 2 + off)];
  const before = towards(end, bend ? middle : from, 9);
  return <g>
    {bend ? <><path d={`M${start.map(v => v.toFixed(1)).join(' ')}Q${middle.map(v => v.toFixed(1)).join(' ')} ${before.map(v => v.toFixed(1)).join(' ')}`} fill="none" stroke={tone} strokeWidth={width} strokeDasharray={dash} />
      <Arrow x1={before[0]} y1={before[1]} x2={end[0]} y2={end[1]} color={tone} width={width} /></>
      : plain ? <line x1={start[0]} y1={start[1]} x2={end[0]} y2={end[1]} stroke={tone} strokeWidth={width} strokeDasharray={dash} />
        : <Arrow x1={start[0]} y1={start[1]} x2={end[0]} y2={end[1]} color={tone} width={width} dashed={dash} />}
    {label !== undefined && <Label x={spot[0]} y={spot[1] + 5} size={13} mono tone={labelTone ?? c.ink}>{label}</Label>}
  </g>;
}

/** Lines of code. A line is text or { text, tone, strong }. A toned line has a coloured band behind it. */
export function Code({ x, y, w, lines, row = 20, size = 13, numbers = false, frame = true }) {
  const left = x + (numbers ? 28 : 9);
  return <g>
    {frame && <rect x={x} y={y} width={w} height={lines.length * row + 10} rx="5" fill={c.plot} stroke={c.axis} strokeWidth="1.4" />}
    {lines.map((line, index) => {
      const { text, tone, strong } = typeof line === 'object' ? line : { text: line };
      const top = y + 5 + index * row;
      const indent = text.length - text.trimStart().length;
      return <g key={index}>
        {tone && <rect x={x + 3} y={top} width={w - 6} height={row} rx="3" fill={tone} fillOpacity={strong ? 0.3 : 0.14} />}
        {numbers && <Label x={x + 20} y={top + row / 2 + 4.5} anchor="end" size={13} weight={500} mono halo="none" tone={c.muted}>{index + 1}</Label>}
        {text.trim() && <Label x={left + indent * size * 0.615} y={top + row / 2 + 4.5} anchor="start" size={size} weight={strong ? 700 : 550} mono halo="none">{text.trim()}</Label>}
      </g>;
    })}
  </g>;
}
