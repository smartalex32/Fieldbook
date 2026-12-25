import React from 'react';
import { c, Label } from './SystemFigure.jsx';

// Everyday things for figures and labs: windows, buttons, form fields, people and what they say.

/** Consecutive lines of one label. */
export function Lines({ y, lines, gap = 17, size = 13, ...rest }) {
  return lines.map((line, index) => <Label key={index} y={y + index * gap} size={size} {...rest}>{line}</Label>);
}

/** Filled block with a centred label, such as a card, a table cell or a note. */
export function Cell({ x, y, w, h = 28, tone: colour = c.primary, strong = false, dash, mono = false, size = 13, children }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="4" fill={c.plot} />
    <rect x={x} y={y} width={w} height={h} rx="4" fill={colour} fillOpacity={dash ? 0.03 : strong ? 0.28 : 0.11} stroke={colour}
      strokeWidth={strong ? 2 : 1.4} strokeDasharray={dash} />
    {children !== undefined && <Label x={x + w / 2} y={y + h / 2 + 5} size={size} mono={mono} halo="none">{children}</Label>}
  </g>;
}

/** Application window with a title bar. */
export function Screen({ x, y, w, h, title, tone: colour = c.primary, children }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="7" fill={c.surface} stroke={colour} strokeWidth="1.8" />
    <path d={`M${x} ${y + 24}H${x + w}`} stroke={colour} strokeWidth="1.2" />
    <Label x={x + 10} y={y + 17} anchor="start" size={13} weight={650} halo="none">{title}</Label>
    {children}
  </g>;
}

/** Button in a drawn interface. `focus` draws the ring that shows where the keyboard is. */
export function Button({ x, y, w, h = 30, tone: colour = c.primary, strong = false, focus = false, dash, children }) {
  return <g>
    {focus && <rect x={x - 5} y={y - 5} width={w + 10} height={h + 10} rx="9" fill="none" stroke={c.accent} strokeWidth="3" />}
    <rect x={x} y={y} width={w} height={h} rx="6" fill={c.plot} />
    <rect x={x} y={y} width={w} height={h} rx="6" fill={colour} fillOpacity={strong ? 0.3 : 0.12} stroke={colour} strokeWidth="1.6" strokeDasharray={dash} />
    {children !== undefined && <Label x={x + w / 2} y={y + h / 2 + 5} size={13} halo="none">{children}</Label>}
  </g>;
}

/** Text field with its label above it. */
export function Field({ x, y, w, h = 30, name, value, tone: colour = c.axis, focus = false }) {
  return <g>
    <Label x={x} y={y - 7} anchor="start" size={13} weight={600} halo="none">{name}</Label>
    {focus && <rect x={x - 4} y={y - 4} width={w + 8} height={h + 8} rx="7" fill="none" stroke={c.accent} strokeWidth="3" />}
    <rect x={x} y={y} width={w} height={h} rx="4" fill={c.plot} stroke={colour} strokeWidth={colour === c.axis ? 1.4 : 2.2} />
    {value && <Label x={x + 9} y={y + h / 2 + 5} anchor="start" size={13} weight={500} halo="none">{value}</Label>}
  </g>;
}

export function Cursor({ x, y, tone: colour = c.accent }) {
  return <path d={`M${x} ${y}V${y + 17}L${x + 4.5} ${y + 13}L${x + 8} ${y + 20}L${x + 11} ${y + 18.5}L${x + 7.6} ${y + 12}H${x + 13}Z`} fill={colour} stroke={c.plot} strokeWidth="1" />;
}

export function Person({ x, y, tone: colour = c.accent }) {
  return <g fill={colour} fillOpacity=".18" stroke={colour} strokeWidth="1.8">
    <circle cx={x} cy={y - 9} r="7" />
    <path d={`M${x - 13} ${y + 14}c0 -20 26 -20 26 0Z`} />
  </g>;
}

export function Eye({ x, y, tone: colour = c.accent }) {
  return <g stroke={colour} strokeWidth="1.8" fill="none">
    <path d={`M${x - 12} ${y}Q${x} ${y - 11} ${x + 12} ${y}Q${x} ${y + 11} ${x - 12} ${y}Z`} />
    <circle cx={x} cy={y} r="3.4" fill={colour} />
  </g>;
}

/** What someone says or hears. The tail points down from `tail`. */
export function Bubble({ x, y, w, h = 30, tail = x + 18, up = false, tone: colour = c.accent, children }) {
  const edge = up ? y : y + h;
  const tip = up ? y - 9 : y + h + 9;
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="9" fill={c.surface} stroke={colour} strokeWidth="1.5" />
    <path d={`M${tail - 6} ${edge}L${tail} ${tip}L${tail + 6} ${edge}`} fill={c.surface} stroke={colour} strokeWidth="1.5" strokeLinejoin="round" />
    <Label x={x + w / 2} y={y + h / 2 + 5} size={13} weight={550} halo="none">{children}</Label>
  </g>;
}

/** Numbered marker for the order in which something is read or done. */
export function Step({ x, y, n, tone: colour = c.accent }) {
  return <g>
    <circle cx={x} cy={y} r="11" fill={c.plot} stroke={colour} strokeWidth="2" />
    <Label x={x} y={y + 4.5} size={13} weight={700} halo="none">{n}</Label>
  </g>;
}

/** Panel name above one half of a comparison, with the verdict on the right. */
export function Heading({ x = 8, y, children, tone: colour = c.ink }) {
  return <Label x={x} y={y} anchor="start" size={13} weight={700} tone={colour}>{children}</Label>;
}

/** Records in one store. A row is [key, value, tone]. */
export function Store({ x, y, w, title, rows, tone: colour = c.violet, gap = 26 }) {
  return <g>
    <rect x={x} y={y} width={w} height={34 + rows.length * gap} rx="7" fill={c.surface} stroke={colour} strokeWidth="1.8" />
    <path d={`M${x} ${y + 26}H${x + w}`} stroke={colour} strokeWidth="1.2" />
    <Label x={x + 10} y={y + 18} anchor="start" size={13} weight={700} halo="none">{title}</Label>
    {rows.map(([key, value, tint], index) => <g key={index}>
      {tint && <rect x={x + 5} y={y + 31 + index * gap} width={w - 10} height={gap - 4} rx="3" fill={tint} fillOpacity=".18" stroke={tint} strokeWidth="1.4" />}
      <Label x={x + 12} y={y + 47 + index * gap} anchor="start" size={13} weight={500} halo="none">{key}</Label>
      <Label x={x + w - 12} y={y + 47 + index * gap} anchor="end" size={13} mono halo="none">{value}</Label>
    </g>)}
  </g>;
}

/** Sheet of paper or file with a folded corner. */
export function Paper({ x, y, w, h, tone: colour = c.axis, children }) {
  return <g>
    <path d={`M${x} ${y}H${x + w - 12}L${x + w} ${y + 12}V${y + h}H${x}Z`} fill={c.surface} stroke={colour} strokeWidth="1.8" strokeLinejoin="round" />
    <path d={`M${x + w - 12} ${y}V${y + 12}H${x + w}`} fill="none" stroke={colour} strokeWidth="1.4" />
    {children}
  </g>;
}
