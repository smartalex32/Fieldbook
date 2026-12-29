import React from 'react';
import { Arrow, c, Label, Line } from '../../../components/lab/ModelParts.jsx';

/*
 * One meaning per colour in every figure and lab of this course. A shape, dash or label repeats it.
 * tram: the sending side, and tank A. signal: the receiving side, and tank B. hub: a router, broker or time coordinator.
 * late: waiting, late or not yet known. fault: an error, a limit or a lost message. truth: the true value or exact curve.
 */
export const tone = {
  tram: c.primary, signal: c.secondary, hub: c.violet, late: c.warning, fault: c.danger, truth: c.accent, frame: c.axis,
};

/** Tram standing on y, centred on x. */
export function Tram({ x, y, s = 1, color = tone.tram, dash }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-30 -8V-30q0 -6 6 -6H24q6 0 6 6V-8Z" fill={c.plot} /><path d="M-30 -8V-30q0 -6 6 -6H24q6 0 6 6V-8Z" fill={color} fillOpacity=".16" stroke={color} strokeWidth="2" strokeDasharray={dash} />
    {[-24, -10, 4].map(at => <rect key={at} x={at} y="-30" width="10" height="9" fill={color} fillOpacity=".35" />)}<path d="M18 -8V-30h9V-8M-6 -36l6 -7 6 7" fill="none" stroke={color} strokeWidth="1.6" />
    {[-18, 14].map(at => <circle key={at} cx={at} cy="-4" r="4" fill={c.plot} stroke={color} strokeWidth="2" />)}
  </g>;
}

/** Traffic signal standing on y. `state` is go or stop. The lit lamp is filled, high for stop and low for go. */
export function Signal({ x, y, state = 'stop' }) {
  return <g><Line d={`M${x} ${y}V${y - 22}`} color={c.ink} /><rect x={x - 8} y={y - 52} width="16" height="30" rx="4" fill={c.plot} stroke={c.ink} strokeWidth="1.8" />
    <circle cx={x} cy={y - 44} r="4.5" fill={state === 'stop' ? tone.fault : 'none'} stroke={tone.fault} strokeWidth="1.5" /><circle cx={x} cy={y - 30} r="4.5" fill={state === 'go' ? tone.signal : 'none'} stroke={tone.signal} strokeWidth="1.5" /></g>;
}

/** Computer screen with its stand. Children are drawn inside. */
export function Screen({ x, y, w = 130, h = 84, color = c.axis, dash, children }) {
  return <g><rect x={x} y={y} width={w} height={h} rx="6" fill={c.plot} stroke={color} strokeWidth="2.4" strokeDasharray={dash} /><Line d={`M${x + w / 2 - 16} ${y + h + 10}H${x + w / 2 + 16}M${x + w / 2} ${y + h}v10`} color={color} />{children}</g>;
}

/** Small message with its text. */
export function Envelope({ x, y, color = tone.tram, dash }) {
  return <g><rect x={x - 11} y={y - 8} width="22" height="16" rx="2" fill={c.plot} stroke={color} strokeWidth="1.8" strokeDasharray={dash} /><path d={`M${x - 11} ${y - 7}L${x} ${y + 2}L${x + 11} ${y - 7}`} fill="none" stroke={color} strokeWidth="1.6" /></g>;
}

/** Person at a desk or in the field, standing on y. */
export function Person({ x, y, color = c.ink }) {
  return <g><circle cx={x} cy={y - 32} r="7" fill={c.plot} stroke={color} strokeWidth="2" /><path d={`M${x - 11} ${y}v-11a11 11 0 0 1 22 0v11Z`} fill={color} fillOpacity=".16" stroke={color} strokeWidth="2" strokeLinejoin="round" /></g>;
}

/** Horizontal time axis with ticks. `at` turns a value into x. */
export function TimeAxis({ at, y, from, to, ticks, unit = '', color = c.axis }) {
  return <g><Line d={`M${at(from)} ${y}H${at(to)}`} color={color} width={2} />{ticks.map(tick => <g key={tick}><Line d={`M${at(tick)} ${y - 4}v8`} color={color} width={1.8} /><Label x={at(tick)} y={y + 20} size={13} weight={500} tone={c.muted} mono>{`${tick}${unit}`}</Label></g>)}</g>;
}

/** Event on a time axis: a stem and a round head. `open` marks one that has not run. */
export function Event({ x, y, h = 26, color = tone.signal, open = false }) {
  return <g><Line d={`M${x} ${y}v${-h}`} color={color} width={2} /><circle cx={x} cy={y - h} r="6" fill={open ? c.plot : color} stroke={color} strokeWidth="2.2" /></g>;
}

/** Upright tank whose scale runs from 0 to `full` metres. A level below zero is drawn under the floor. */
export function Tank({ x, y, w = 70, h = 90, level, full = 4, color }) {
  const top = y - Math.min(level, full) * h / full;
  return <g>{level >= 0 ? <rect x={x} y={top} width={w} height={y - top} fill={color} fillOpacity=".32" /> : <rect x={x} y={y} width={w} height={Math.min(26, -level * h / full)} fill={tone.fault} fillOpacity=".3" stroke={tone.fault} strokeWidth="1.8" strokeDasharray="4 3" />}
    {level >= 0 && <Line d={`M${x} ${top}h${w}`} color={color} />}<Line d={`M${x} ${y - h}V${y}H${x + w}V${y - h}`} color={c.ink} /></g>;
}

/** Message between two vertical or horizontal lifelines, with a cross where it is lost. */
export function Send({ x1, y1, x2, y2, color = tone.tram, dash, lost = false }) {
  const [x, y] = lost ? [x1 + (x2 - x1) * 0.55, y1 + (y2 - y1) * 0.55] : [x2, y2];
  return <g><Arrow x1={x1} y1={y1} x2={x} y2={y} color={lost ? tone.fault : color} dashed={lost ? '4 4' : dash} />{lost && <path d={`M${x - 6} ${y - 6}l12 12m0 -12l-12 12`} stroke={tone.fault} strokeWidth="2.6" />}</g>;
}
