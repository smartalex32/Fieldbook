import React from 'react';
import { c, Cross, Label, Tick } from './SystemFigure.jsx';

/*
 * Drawing vocabulary for security courses: keys, locks, envelopes, records and people.
 * Coordinates are SVG units. Glyphs are centred on (x, y).
 */

/*
 * One meaning per colour in every figure and lab of the security courses. A shape, dash or label repeats it.
 * open: readable data, and requests that have not been checked. sealed: protected data, and the system's own parts.
 * key: keys, secrets, credentials and the authority they carry. good: checked, allowed or recovered.
 * bad: refused, altered, leaked or lost. limit: public inputs, rules, budgets and time. idle: frames and unused parts.
 */
export const tone = {
  open: c.accent, sealed: c.primary, key: c.violet, good: c.secondary, bad: c.danger, limit: c.warning, idle: c.axis,
};

const textTone = colour => (colour === tone.idle ? c.muted : colour);

export function Note({ tone: colour = c.muted, ...rest }) {
  return <Label size={13} weight={550} tone={textTone(colour)} {...rest} />;
}

export function Head({ x = 8, anchor = 'start', tone: colour = c.ink, ...rest }) {
  return <Label x={x} anchor={anchor} size={13} weight={700} tone={textTone(colour)} {...rest} />;
}

/** Consecutive lines of one label. */
export function Lines({ y, lines, gap = 16, ...rest }) {
  return lines.map((line, index) => <Note key={index} y={y + index * gap} {...rest}>{line}</Note>);
}

export function Rule({ y, x1 = 8, x2 = 392 }) {
  return <path d={`M${x1} ${y}H${x2}`} stroke={c.line} />;
}

export function Divider({ x, y1 = 8, y2 }) {
  return <path d={`M${x} ${y1}V${y2}`} stroke={c.line} />;
}

/** One stored value, step or unit. */
export function Cell({ x, y, w, h = 26, tone: colour = tone.sealed, strong = false, dash, mono = false, size = 13, children }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="3" fill={c.plot} />
    <rect x={x} y={y} width={w} height={h} rx="3" fill={colour} fillOpacity={dash ? 0.03 : strong ? 0.3 : 0.12} stroke={colour}
      strokeWidth={strong ? 2.2 : 1.4} strokeDasharray={dash} />
    {children !== undefined && <Label x={x + w / 2} y={y + h / 2 + 5} size={size} mono={mono} halo="none">{children}</Label>}
  </g>;
}

/** Row of equal cells. `mark(value, index)` may return a tone, `strong` or `dash` for one cell. */
export function Strip({ x, y, w, h = 26, values, tone: colour = tone.sealed, mono = true, size = 13, gap = 0, mark = () => ({}) }) {
  const step = (w + gap) / values.length;
  return <g>{values.map((value, index) => <Cell key={index} x={x + index * step} y={y} w={step - gap} h={h} tone={colour} mono={mono} size={size} {...mark(value, index)}>{value}</Cell>)}</g>;
}

/** Page with a folded corner: a record, a certificate, a manifest or a log. */
export function Page({ x, y, w, h, tone: colour = tone.sealed, title, lines = [], dash, strong = false, mono = false, gap = 17, children }) {
  const outline = `M${x} ${y}H${x + w - 12}L${x + w} ${y + 12}V${y + h}H${x}Z`;
  return <g>
    <path d={outline} fill={c.plot} />
    <path d={outline} fill={colour} fillOpacity={dash ? 0.03 : strong ? 0.24 : 0.08} stroke={colour} strokeWidth={strong ? 2.2 : 1.6} strokeDasharray={dash} />
    <path d={`M${x + w - 12} ${y}V${y + 12}H${x + w}`} fill="none" stroke={colour} strokeWidth="1.4" />
    {title && <Head x={x + 8} y={y + 18} tone={colour === tone.idle ? c.ink : colour} halo="none">{title}</Head>}
    <Lines x={x + 8} y={y + (title ? 36 : 20)} anchor="start" lines={lines} gap={gap} tone={c.ink} mono={mono} halo="none" />
    {children}
  </g>;
}

export function Person({ x, y, tone: colour = tone.sealed, label }) {
  return <g>
    <g fill={colour} fillOpacity=".18" stroke={colour} strokeWidth="1.8">
      <circle cx={x} cy={y - 9} r="7" />
      <path d={`M${x - 13} ${y + 14}c0 -20 26 -20 26 0Z`} />
    </g>
    {label && <Label x={x} y={y + 31} size={13}>{label}</Label>}
  </g>;
}

/** Someone who watches or interferes: a figure with a hat. */
export function Intruder({ x, y, label }) {
  return <g>
    <Person x={x} y={y} tone={tone.bad} />
    <path d={`M${x - 12} ${y - 14}H${x + 12}M${x - 7} ${y - 15}V${y - 23}H${x + 7}V${y - 15}`} fill={tone.bad} stroke={tone.bad} strokeWidth="2" />
    {label && <Label x={x} y={y + 31} size={13} tone={tone.bad}>{label}</Label>}
  </g>;
}

export function Padlock({ x, y, s = 1, open = false, tone: colour = tone.sealed }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={colour} strokeWidth="1.9">
    <path d={open ? 'M-5 -2v-6a5 5 0 0 1 9.6 -2' : 'M-5 -2v-4a5 5 0 0 1 10 0v4'} />
    <rect x="-8" y="-2" width="16" height="12" rx="2" fill={c.plot} />
    <rect x="-8" y="-2" width="16" height="12" rx="2" fill={colour} fillOpacity=".35" />
    <path d="M0 2.5V6" strokeLinecap="round" />
  </g>;
}

/** Key about 30 units long. `hollow` marks a public key. */
export function KeyShape({ x, y, s = 1, tone: colour = tone.key, hollow = false, turn = 0 }) {
  return <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`} stroke={colour} strokeWidth="2" strokeLinejoin="round" fill={hollow ? c.plot : colour}>
    <path d="M-3 -1.8H15V6H11.5V2.2H8.5V5H5V2.2H-3Z" fillOpacity={hollow ? 1 : 0.55} />
    <circle cx="-9" cy="0" r="6.5" fillOpacity={hollow ? 1 : 0.55} />
    <circle cx="-10" cy="0" r="1.8" fill={c.plot} strokeWidth="1.4" />
  </g>;
}

/** Closed envelope. Text can sit on the front below the flap. */
export function Envelope({ x, y, w = 64, h = 42, tone: colour = tone.sealed, broken = false, children }) {
  const left = x - w / 2;
  const top = y - h / 2;
  return <g>
    <rect x={left} y={top} width={w} height={h} rx="3" fill={c.plot} />
    <rect x={left} y={top} width={w} height={h} rx="3" fill={colour} fillOpacity=".14" stroke={colour} strokeWidth="1.8" strokeDasharray={broken ? '4 3' : undefined} />
    <path d={`M${left} ${top + 2}L${x} ${top + h * 0.48}L${left + w} ${top + 2}`} fill="none" stroke={colour} strokeWidth="1.6" />
    {children && <Label x={x} y={top + h - 6} size={13} halo="none">{children}</Label>}
  </g>;
}

/** Round verdict: a tick or a cross. */
export function Verdict({ x, y, ok, r = 11 }) {
  const colour = ok ? tone.good : tone.bad;
  return <g>
    <circle cx={x} cy={y} r={r} fill={c.plot} stroke={colour} strokeWidth="2" />
    {ok ? <Tick x={x} y={y} size={r * 0.48} tone={colour} /> : <Cross x={x} y={y} size={r * 0.36} tone={colour} />}
  </g>;
}

/** Numbered or lettered disc. */
export function Disc({ x, y, r = 12, tone: colour = tone.sealed, dash, strong = false, children }) {
  return <g>
    <circle cx={x} cy={y} r={r} fill={c.plot} />
    <circle cx={x} cy={y} r={r} fill={colour} fillOpacity={strong ? 0.35 : 0.1} stroke={colour} strokeWidth="2" strokeDasharray={dash} />
    {children !== undefined && <Label x={x} y={y + 5} size={13} halo="none">{children}</Label>}
  </g>;
}

/** Checkpoint across a path: a post with a bar that is up when open. */
export function Barrier({ x, y, open = true, h = 44, tone: colour = open ? tone.good : tone.bad }) {
  return <g stroke={colour} strokeWidth="3" strokeLinecap="round" fill="none">
    <path d={`M${x} ${y + h / 2}V${y - h / 2}`} strokeDasharray={open ? '2 7' : undefined} />
    <circle cx={x} cy={y + h / 2} r="3" fill={colour} strokeWidth="1" />
    <circle cx={x} cy={y - h / 2} r="3" fill={colour} strokeWidth="1" />
  </g>;
}

export function Eye({ x, y, tone: colour = tone.idle, shut = false }) {
  return <g fill="none" stroke={colour} strokeWidth="1.9" strokeLinecap="round">
    <path d={`M${x - 13} ${y}q13 -13 26 0q-13 13 -26 0Z`} fill={c.plot} />
    <circle cx={x} cy={y} r="4" fill={colour} fillOpacity=".5" />
    {shut && <path d={`M${x - 11} ${y + 9}L${x + 11} ${y - 9}`} strokeWidth="2.4" />}
  </g>;
}

/** Curly bracket under or over a span, drawn as a flat brace. */
export function Brace({ x1, x2, y, up = false, tone: colour = tone.idle }) {
  const d = up ? -7 : 7;
  return <path d={`M${x1} ${y}v${d}H${x2}v${-d}`} fill="none" stroke={colour} strokeWidth="1.6" />;
}

/** Dial with `count` positions. `hand` points at a position, `dots` marks others. Zero is at the top. */
export function Dial({ x, y, r, count, hand, dots = {}, labels = [], fill = c.plot, tone: colour = tone.sealed }) {
  const at = (value, radius) => {
    const angle = (value / count) * 2 * Math.PI - Math.PI / 2;
    return [x + radius * Math.cos(angle), y + radius * Math.sin(angle)];
  };
  return <g>
    <circle cx={x} cy={y} r={r} fill={fill} stroke={c.axis} strokeWidth="1.6" />
    {Array.from({ length: count }, (_, value) => {
      const [px, py] = at(value, r);
      const own = dots[value];
      return <circle key={value} cx={px} cy={py} r={own ? 5 : 2.4} fill={own ?? c.axis} />;
    })}
    {labels.map(value => { const [px, py] = at(value, r + 15); return <Note key={value} x={px} y={py + 5} mono tone={dots[value] ?? c.muted}>{value}</Note>; })}
    {hand !== undefined && (() => { const [px, py] = at(hand, r - 8); return <path d={`M${x} ${y}L${px} ${py}`} stroke={colour} strokeWidth="3" strokeLinecap="round" />; })()}
    <circle cx={x} cy={y} r="3.5" fill={colour} />
  </g>;
}
