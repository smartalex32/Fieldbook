import React, { useEffect, useState } from 'react';
import { usePlayhead } from './LabBench.jsx';
import { Arrow, c, Label } from './SystemFigure.jsx';

/* Waves, antennas, lines and charts for radio courses. Coordinates are SVG units, so the parts work in a 400-unit figure and in a measured lab Drawing. */

/*
 * One meaning per colour across the radio courses. A label, dash or shape always repeats it.
 * sent: a wave or signal on its way out, and its electric field. back: a reflected or received signal, and what was measured.
 * total: a sum or a value that was worked out. current: currents and the magnetic field. limit: a threshold, reference plane or target.
 * fault: noise, loss, errors and cancelled parts. frame: conductors, ground, walls and equipment.
 */
export const tone = {
  sent: c.accent, back: c.secondary, total: c.violet, current: c.primary, limit: c.warning, fault: c.danger, frame: c.axis,
};

const radians = degrees => degrees * Math.PI / 180;
const turn = 2 * Math.PI;

/** Number with fixed digits, a true minus sign and a unit. */
export const show = (value, digits = 1, unit = '') => ((Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value).toFixed(digits) + (unit && !/^[°%×]/.test(unit) ? ' ' : '') + unit).replace('-', '−');
export const showIn = (unit, digits = 0) => value => show(value, digits, unit);

/** Path of value(t), with t from 0 at x1 to 1 at x2, about the level y. A value of 1 is `a` units tall. */
export const tracePath = (value, { x1, x2, y, a, count = 120 }) => 'M' + Array.from({ length: count + 1 }, (_, k) => {
  const t = k / count;
  return `${(x1 + (x2 - x1) * t).toFixed(1)} ${(y - a * value(t)).toFixed(1)}`;
}).join('L');

export function Trace({ value, x1, x2, y, a = 20, count, color = tone.sent, width = 2.4, dash }) {
  return <path d={tracePath(value, { x1, x2, y, a, count })} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" strokeLinecap="round" />;
}

/** Sine wave with a whole or part number of cycles. `size(t)` shapes it along the way. */
export function Wave({ cycles = 3, phase = 0, size = () => 1, count = Math.max(24, Math.round(cycles * 24)), ...rest }) {
  return <Trace value={t => size(t) * Math.sin(turn * cycles * t + phase)} count={count} {...rest} />;
}

/** Thin guide line. */
export function Guide({ d, color = c.muted, dash = '4 4', width = 1.6 }) {
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} />;
}

/** Two-way arrow. */
export function Span({ x1, y1, x2, y2, color = c.ink, width = 2, head }) {
  const [mx, my] = [(x1 + x2) / 2, (y1 + y2) / 2];
  return <g><Arrow x1={mx} y1={my} x2={x2} y2={y2} color={color} width={width} head={head} /><Arrow x1={mx} y1={my} x2={x1} y2={y1} color={color} width={width} head={head} /></g>;
}

/** Wavefronts about a point. Angles are in degrees clockwise from right, so 90 points down. */
export function Fronts({ x, y, radii, from = -40, to = 40, color = tone.sent, width = 2.2, dash }) {
  const at = (r, a) => `${(x + r * Math.cos(radians(a))).toFixed(1)} ${(y + r * Math.sin(radians(a))).toFixed(1)}`;
  return <path d={radii.map(r => `M${at(r, from)}A${r} ${r} 0 ${Math.abs(to - from) > 180 ? 1 : 0} ${to > from ? 1 : 0} ${at(r, to)}`).join('')} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} />;
}

/** Bar with a value above it, standing on `base`. */
export function Bar({ x, base, w = 40, h, color, text, dash, opacity = 0.35 }) {
  return <g><rect x={x - w / 2} y={base - h} width={w} height={Math.max(0, h)} fill={color} fillOpacity={opacity} stroke={color} strokeWidth="1.8" strokeDasharray={dash} />
    {text && <Label x={x} y={base - h - 7} size={13} mono>{text}</Label>}</g>;
}

export function Dot({ x, y, r = 5, color = tone.total, open = false }) {
  return <circle cx={x} cy={y} r={r} fill={open ? c.plot : color} stroke={color} strokeWidth="2.2" />;
}

/** Two rods with a feed gap between them, `h` tall and centred on (x, y). `tilt` turns it, in degrees clockwise. */
export function Dipole({ x, y, h = 44, color = c.ink, width = 4, tilt = 0 }) {
  return <g transform={tilt ? `rotate(${tilt} ${x} ${y})` : undefined}><path d={`M${x} ${y - h / 2}V${y - 3}M${x} ${y + 3}V${y + h / 2}`} stroke={color} strokeWidth={width} strokeLinecap="round" /></g>;
}

/** Antenna on a pole that stands on `base`. (x, y) is the centre of the antenna. */
export function Mast({ x, y, base, h = 26, color = c.ink }) {
  return <g><path d={`M${x} ${y + h / 2}V${base}M${x - 9} ${base}H${x + 9}`} stroke={tone.frame} strokeWidth="2.6" /><Dipole x={x} y={y} h={h} color={color} /></g>;
}

/** Dish seen from the side with its feed. It faces right, or left when `flip` is set. */
export function Dish({ x, y, r = 30, flip = false, color = c.ink }) {
  return <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} fill="none" stroke={color} strokeWidth="2.6">
    <path d={`M${r * 0.42} ${-r}Q${-r * 0.42} 0 ${r * 0.42} ${r}`} /><path d={`M${r * 0.42} ${-r}L${r} 0L${r * 0.42} ${r}`} strokeWidth="1.2" /><circle cx={r} cy="0" r="3" fill={color} />
  </g>;
}

/** Amplifier triangle pointing right, centred on (x, y). */
export function Amplifier({ x, y, s = 1, color = c.ink }) {
  return <path d={`M${x - 15 * s} ${y - 17 * s}L${x + 17 * s} ${y}L${x - 15 * s} ${y + 17 * s}Z`} fill={c.plot} stroke={color} strokeWidth="2" strokeLinejoin="round" />;
}

export function Mixer({ x, y, r = 15, color = c.ink }) {
  const k = r * 0.7;
  return <g><circle cx={x} cy={y} r={r} fill={c.plot} stroke={color} strokeWidth="2" /><path d={`M${x - k} ${y - k}L${x + k} ${y + k}M${x + k} ${y - k}L${x - k} ${y + k}`} stroke={color} strokeWidth="2" /></g>;
}

/** Box with a pass band drawn on it. `kind` is 'band' or 'low'. */
export function Filter({ x, y, s = 1, kind = 'band', color = c.ink }) {
  const [w, h] = [18 * s, 15 * s];
  return <g><rect x={x - w} y={y - h} width={2 * w} height={2 * h} rx="3" fill={c.plot} stroke={color} strokeWidth="2" />
    <path d={kind === 'low' ? `M${x - w * 0.65} ${y - h * 0.4}H${x}L${x + w * 0.6} ${y + h * 0.5}` : `M${x - w * 0.7} ${y + h * 0.5}L${x - w * 0.3} ${y - h * 0.4}H${x + w * 0.3}L${x + w * 0.7} ${y + h * 0.5}`} fill="none" stroke={color} strokeWidth="2" /></g>;
}

/** Zigzag resistor between two points on one vertical line. */
export function Resistor({ x, y1, y2, color = c.ink, width = 2.2 }) {
  const step = (y2 - y1) / 8;
  return <path d={`M${x} ${y1}v${step}` + [6, -12, 12, -12, 12, -6].map(dx => `l${dx} ${step}`).join('') + `V${y2}`} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" />;
}

/** Pair of conductors seen from the side, with the space between them shaded. */
export function Line({ x1, x2, y, gap = 26, color = tone.frame, fill = 0.12 }) {
  return <g><rect x={x1} y={y - gap / 2} width={x2 - x1} height={gap} fill={color} fillOpacity={fill} /><path d={`M${x1} ${y - gap / 2}H${x2}M${x1} ${y + gap / 2}H${x2}`} stroke={color} strokeWidth="3" /></g>;
}

const arcsOf = [0.2, 0.5, 1, 2, 5];

/** Smith chart grid. `labels` names the resistance circles along the axis. */
export function SmithGrid({ x, y, r, resistances = arcsOf, reactances = arcsOf, labels = resistances, size = 13 }) {
  // The reactance circle for `v` meets the outer circle at (v² − 1, 2v)/(v² + 1) and the open point (1, 0).
  const arc = v => { const n = v * v + 1; return `M${(x + r * (v * v - 1) / n).toFixed(1)} ${(y - r * 2 * v / n).toFixed(1)}A${(r / Math.abs(v)).toFixed(1)} ${(r / Math.abs(v)).toFixed(1)} 0 0 ${v > 0 ? 0 : 1} ${x + r} ${y}`; };
  return <g>
    <g fill="none" stroke={c.axis} strokeWidth="1">
      {resistances.map(v => <circle key={v} cx={x + r * v / (1 + v)} cy={y} r={r / (1 + v)} />)}
      <path d={reactances.flatMap(v => [arc(v), arc(-v)]).join('')} />
      <path d={`M${x - r} ${y}H${x + r}`} /><circle cx={x} cy={y} r={r} strokeWidth="2" />
    </g>
    {labels.map(v => <Label key={v} x={x + r * (v - 1) / (v + 1) + 2} y={y + 15} size={size} weight={500} tone={c.muted} mono anchor="start">{String(v)}</Label>)}
  </g>;
}

/** Closed curve of value(angle) about a centre, with angles in degrees clockwise from up. A value of 1 is `r` units from the centre. */
export function PolarCurve({ x, y, r, value, from = 0, to = 360, step = 2, color = tone.sent, width = 2.4, fill = 0.14, dash }) {
  const count = Math.round((to - from) / step);
  const d = 'M' + Array.from({ length: count + 1 }, (_, k) => { const a = from + (to - from) * k / count; const at = r * Math.max(0, value(a)); return `${(x + at * Math.sin(radians(a))).toFixed(1)} ${(y - at * Math.cos(radians(a))).toFixed(1)}`; }).join('L');
  return <path d={d} fill={fill ? color : 'none'} fillOpacity={fill || undefined} stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" />;
}

/** Arrows laid tip to tail, then their sum. Each part is { size, degrees, color } with angles anticlockwise from right. */
export function ArrowSum({ x, y, scale, parts, color = tone.total }) {
  let [px, py] = [x, y];
  const drawn = parts.map(({ size, degrees, color: own }, k) => {
    const from = [px, py];
    px += scale * size * Math.cos(radians(degrees));
    py -= scale * size * Math.sin(radians(degrees));
    return <Arrow key={k} x1={from[0]} y1={from[1]} x2={px} y2={py} color={own} width={2.4} />;
  });
  return <g>{drawn}<Arrow x1={x} y1={y} x2={px} y2={py} color={color} width={3.4} head={10} /></g>;
}

const reducedMotion = '(prefers-reduced-motion: reduce)';

/** Playback clock over one repeating cycle, in degrees. It cannot run by itself when the reader asks for less motion. */
export function useCycle({ step = 30, seconds = 3, initial = 0 } = {}) {
  const [still, setStill] = useState(() => globalThis.matchMedia?.(reducedMotion)?.matches ?? false);
  useEffect(() => {
    const media = window.matchMedia(reducedMotion);
    const update = event => setStill(event.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return { ...usePlayhead({ duration: 360, rate: 360 / seconds, step, loop: true, initial, disabled: still }), still };
}

/** Starts and stops a repeating cycle. Pair it with a slider that sets the same phase, so the wave can be moved by hand. */
export function PlayCycle({ clock, noun = 'wave' }) {
  return <div>
    <button className="button" type="button" disabled={clock.still} onClick={clock.toggle}>{clock.playing ? 'Pause' : 'Play'} {noun}</button>
    {clock.still && <p className="lab-caption">Your device asks for less motion. Move the slider instead.</p>}
  </div>;
}

/** Inset for a key that sits inside a drawing frame. */
export const Key = ({ children }) => <div style={{ padding: '0 10px 8px' }}>{children}</div>;
