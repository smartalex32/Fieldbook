import React from 'react';
import { Arrow, c, Cross, Label, Tick } from './SystemFigure.jsx';

export { Arrow, Box, c, Cross, Device, Label, Tick, Wire } from './SystemFigure.jsx';
export { Curve, FigurePlot, linePath, samples } from './FigurePlot.jsx';

/*
 * People, documents, decisions and records for the systems lifecycle courses. Coordinates are SVG units,
 * so the parts work in a 400-unit StaticFigure and in a measured lab Drawing.
 * One meaning per colour in every figure and lab. A shape, dash or label repeats it.
 * need: people and what they ask for. work: the product, a design or a normal step. proof: evidence and passed checks.
 * change: something new, revised or decided. limit: a limit, a deadline or waiting. fault: failed, missing or harmful.
 * frame: surroundings and idle parts.
 */
export const tone = {
  need: c.accent, work: c.primary, proof: c.secondary, change: c.violet, limit: c.warning, fault: c.danger, frame: c.axis,
};

/** Size-13 label. */
export function Mark({ x, y, anchor = 'middle', color = c.ink, weight = 600, mono = false, halo, children }) {
  return <Label x={x} y={y} anchor={anchor} size={13} tone={color} weight={weight} mono={mono} halo={halo}>{children}</Label>;
}

/** Size-13 label in the muted colour. */
export function Note({ color = c.muted, ...rest }) {
  return <Mark weight={550} color={color} {...rest} />;
}

/** Consecutive lines of one label. */
export function Lines({ y, lines, gap = 17, note = false, ...rest }) {
  const Text = note ? Note : Mark;
  return lines.map((line, index) => <Text key={index} y={y + index * gap} {...rest}>{line}</Text>);
}

/** Sentence with marked words. A part is text, or [text, colour] for an underlined word. */
export function Sentence({ x = 12, y, parts, anchor = 'start', size = 14 }) {
  return <Label x={x} y={y} anchor={anchor} size={size} weight={600}>{parts.map((part, index) => Array.isArray(part)
    ? <tspan key={index} fill={part[1]} textDecoration="underline" fontWeight="750">{part[0]}</tspan>
    : <tspan key={index}>{part}</tspan>)}</Label>;
}

export function Rule({ y, x1 = 8, x2 = 392 }) {
  return <path d={`M${x1} ${y}H${x2}`} stroke={c.line} />;
}

/** Thin dashed guide or limit line. */
export function Guide({ d, color = c.muted, dash = '4 4', width = 1.6 }) {
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} />;
}

/** Arrow along horizontal and vertical segments. The last segment carries the head. */
export function Route({ points, color = c.ink, width = 2, dash }) {
  const [last, previous] = [points.at(-1), points.at(-2)];
  return <g>{points.length > 2 && <path d={'M' + points.slice(0, -1).map(([x, y]) => `${x} ${y}`).join('L')} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" />}
    <Arrow x1={previous[0]} y1={previous[1]} x2={last[0]} y2={last[1]} color={color} width={width} dashed={dash} /></g>;
}

export function Person({ x, y, s = 1, color = tone.need }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`} stroke={color} strokeWidth="1.8">
    <circle cy="-9" r="7" fill={c.plot} /><circle cy="-9" r="7" fill={color} fillOpacity=".18" />
    <path d="M-13 14c0 -20 26 -20 26 0Z" fill={c.plot} /><path d="M-13 14c0 -20 26 -20 26 0Z" fill={color} fillOpacity=".18" />
  </g>;
}

/** Plain rectangle for a value, a part or a step. */
export function Cell({ x, y, w, h = 28, color = tone.work, strong = false, dash, mono = false, size = 13, children }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="4" fill={c.plot} />
    <rect x={x} y={y} width={w} height={h} rx="4" fill={color} fillOpacity={dash ? 0.03 : strong ? 0.26 : 0.1} stroke={color} strokeWidth={strong ? 2.2 : 1.5} strokeDasharray={dash} />
    {children !== undefined && <Label x={x + w / 2} y={y + h / 2 + 5} size={size} mono={mono} halo="none">{children}</Label>}
  </g>;
}

/** Page with a folded corner: a requirement, a report, a procedure or a ticket. */
export function Page({ x, y, w, h, color = tone.work, title, lines = [], dash, strong = false, mono = false, gap = 17 }) {
  const outline = `M${x} ${y}H${x + w - 12}L${x + w} ${y + 12}V${y + h}H${x}Z`;
  return <g>
    <path d={outline} fill={c.plot} />
    <path d={outline} fill={color} fillOpacity={dash ? 0.03 : strong ? 0.22 : 0.08} stroke={color} strokeWidth={strong ? 2.2 : 1.6} strokeDasharray={dash} strokeLinejoin="round" />
    <path d={`M${x + w - 12} ${y}V${y + 12}H${x + w}`} fill="none" stroke={color} strokeWidth="1.4" />
    {title && <Mark x={x + 9} y={y + 19} anchor="start" weight={700} color={color === tone.frame ? c.ink : color} halo="none">{title}</Mark>}
    <Lines x={x + 9} y={y + (title ? 38 : 20)} anchor="start" lines={lines} gap={gap} weight={550} mono={mono} halo="none" />
  </g>;
}

/** Round status mark: 'yes', 'no', 'open' (a question) or a short text. */
export function Status({ x, y, is = 'yes', r = 10, color }) {
  const shade = color ?? { yes: tone.proof, no: tone.fault, open: tone.limit }[is] ?? tone.work;
  return <g><circle cx={x} cy={y} r={r} fill={c.plot} /><circle cx={x} cy={y} r={r} fill={shade} fillOpacity=".12" stroke={shade} strokeWidth="2" strokeDasharray={is === 'open' ? '3 3' : undefined} />
    {is === 'yes' ? <Tick x={x} y={y} size={r * 0.48} tone={shade} /> : is === 'no' ? <Cross x={x} y={y} size={r * 0.42} tone={shade} />
      : <Mark x={x} y={y + 4.6} color={is === 'open' ? shade : c.ink} weight={700} halo="none">{is === 'open' ? '?' : is}</Mark>}</g>;
}

/** Decision point. */
export function Diamond({ x, y, w = 34, h = 34, color = tone.change, strong = false, children }) {
  const d = `M${x} ${y - h / 2}L${x + w / 2} ${y}L${x} ${y + h / 2}L${x - w / 2} ${y}Z`;
  return <g><path d={d} fill={c.plot} /><path d={d} fill={color} fillOpacity={strong ? 0.3 : 0.12} stroke={color} strokeWidth="2" strokeLinejoin="round" />
    {children && <Mark x={x} y={y + 4.6} halo="none">{children}</Mark>}</g>;
}

/** Dots at data points. */
export function Dots({ points, color = tone.work, r = 4, open = false }) {
  return points.map(([x, y], index) => <circle key={index} cx={x} cy={y} r={r} fill={open ? c.plot : color} stroke={color} strokeWidth="2" />);
}

/** Upright bar standing on `base` with its value above it. */
export function Bar({ x, base, w = 40, h, color = tone.work, text, name, dash, opacity = 0.32 }) {
  return <g><rect x={x - w / 2} y={base - h} width={w} height={Math.max(0, h)} fill={color} fillOpacity={opacity} stroke={color} strokeWidth="1.8" strokeDasharray={dash} />
    {text !== undefined && <Label x={x} y={base - h - 7} size={13} mono>{text}</Label>}{name && <Note x={x} y={base + 17}>{name}</Note>}</g>;
}

/** Two-way arrow that marks a length. */
export function Span({ x1, y1, x2, y2, color = c.ink, width = 1.8 }) {
  return <Arrow x1={x1} y1={y1} x2={x2} y2={y2} color={color} width={width} doubleEnded />;
}

/** Chain link between two artefacts. `broken` parts it in the middle. */
export function Link({ x1, y1, x2, y2, color = tone.proof, broken = false, dash }) {
  const [mx, my] = [(x1 + x2) / 2, (y1 + y2) / 2];
  const length = Math.hypot(x2 - x1, y2 - y1) || 1;
  const [ux, uy] = [(x2 - x1) / length * 9, (y2 - y1) / length * 9];
  const shade = broken ? tone.fault : color;
  return <g stroke={shade} strokeWidth="2.4" strokeDasharray={dash} fill="none">
    {broken ? <><path d={`M${x1} ${y1}L${mx - ux} ${my - uy}M${mx + ux} ${my + uy}L${x2} ${y2}`} /><Cross x={mx} y={my} size={5} /></> : <path d={`M${x1} ${y1}L${x2} ${y2}`} />}
    {[[x1, y1], [x2, y2]].map(([x, y], index) => <circle key={index} cx={x} cy={y} r="3.4" fill={shade} stroke="none" />)}
  </g>;
}

export function Clock({ x, y, r = 14, turn = 0.25, color = tone.limit }) {
  const angle = turn * 2 * Math.PI;
  return <g><circle cx={x} cy={y} r={r} fill={c.plot} stroke={color} strokeWidth="2" />
    <path d={`M${x} ${y - r * 0.65}V${y}L${(x + r * 0.55 * Math.sin(angle)).toFixed(1)} ${(y - r * 0.55 * Math.cos(angle)).toFixed(1)}`} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" /></g>;
}

/** Fault-tree or logic gate, centred on (x, y), output at the top. */
export function Gate({ x, y, kind = 'and', color = tone.work, s = 1 }) {
  const d = kind === 'and' ? 'M-15 14V-1a15 15 0 0 1 30 0V14Z' : 'M-15 15C-15 0 -9 -11 0 -17C9 -11 15 0 15 15Q0 5 -15 15Z';
  return <g transform={`translate(${x} ${y}) scale(${s})`}><path d={d} fill={c.plot} /><path d={d} fill={color} fillOpacity=".14" stroke={color} strokeWidth="2" strokeLinejoin="round" />
    <Label x={0} y={kind === 'and' ? 8 : 5} size={13} weight={700} halo="none">{kind === 'and' ? '&' : '≥1'}</Label></g>;
}
