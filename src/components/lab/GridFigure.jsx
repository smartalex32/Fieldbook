import React from 'react';
import { Arrow, c, Label, Wire } from './SystemFigure.jsx';

/*
 * Electrical equipment for energy courses: what it looks like outdoors and its one-line symbol.
 * Outdoor parts stand on `y`. Symbols are centred on (x, y). Coordinates are SVG units.
 */

const filled = (tone, opacity = 0.16) => ({ fill: tone, fillOpacity: opacity, stroke: tone, strokeWidth: 1.8, strokeLinejoin: 'round' });

/** Lattice tower standing on `y`. */
export function Pylon({ x, y, h = 84, tone = c.axis }) {
  const top = y - h;
  const w = h * 0.17;
  const arm = h * 0.27;
  return <g fill="none" stroke={tone} strokeWidth="1.8" strokeLinejoin="round">
    <path d={`M${x - w} ${y}L${x - 4} ${top + h * 0.3}L${x} ${top}L${x + 4} ${top + h * 0.3}L${x + w} ${y}`} />
    <path d={`M${x - w * 0.8} ${y - h * 0.16}L${x + w * 0.55} ${y - h * 0.38}L${x - w * 0.36} ${y - h * 0.56}M${x + w * 0.8} ${y - h * 0.16}L${x - w * 0.55} ${y - h * 0.38}L${x + w * 0.36} ${y - h * 0.56}`} strokeWidth="1.3" />
    {[0.2, 0.4].map(at => <path key={at} d={`M${x - arm} ${top + h * at}H${x + arm}M${x - arm} ${top + h * at}v5M${x + arm} ${top + h * at}v5`} />)}
  </g>;
}

/** Conductor hanging between two points, with `sag` in units. */
export function Span({ x1, y1, x2, y2, sag = 10, tone = c.primary, width = 1.8, dash }) {
  return <path d={`M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + 2 * sag} ${x2} ${y2}`} fill="none" stroke={tone} strokeWidth={width} strokeDasharray={dash} />;
}

export function Pole({ x, y, h = 52, tone = c.axis }) {
  return <path d={`M${x} ${y}V${y - h}M${x - 11} ${y - h + 6}H${x + 11}`} stroke={tone} strokeWidth="3" fill="none" strokeLinecap="round" />;
}

export function House({ x, y, w = 34, tone = c.primary }) {
  const h = w * 0.55;
  return <g {...filled(tone)}>
    <rect x={x - w / 2} y={y - h} width={w} height={h} />
    <path d={`M${x - w / 2 - 4} ${y - h}L${x} ${y - h - w * 0.42}L${x + w / 2 + 4} ${y - h}Z`} fillOpacity=".32" />
    <rect x={x - w * 0.1} y={y - h * 0.6} width={w * 0.2} height={h * 0.6} fillOpacity=".5" strokeWidth="1" />
  </g>;
}

/** Workshop with a saw-tooth roof. */
export function Workshop({ x, y, w = 60, tone = c.primary }) {
  const h = w * 0.42;
  const step = w / 3;
  return <g {...filled(tone)}>
    <path d={`M${x - w / 2} ${y}V${y - h}` + [0, 1, 2].map(k => `l${step} ${-w * 0.2}v${w * 0.2}`).join('') + `V${y}Z`} />
    {[0, 1, 2].map(k => <rect key={k} x={x - w / 2 + step * (k + 0.28)} y={y - h * 0.62} width={step * 0.44} height={h * 0.3} fillOpacity=".5" strokeWidth="1" />)}
  </g>;
}

/** Thermal power station with one stack. */
export function PowerStation({ x, y, w = 60, tone = c.primary }) {
  return <g {...filled(tone)}>
    <path d={`M${x - w * 0.5} ${y}C${x - w * 0.38} ${y - w * 0.4} ${x - w * 0.4} ${y - w * 0.6} ${x - w * 0.46} ${y - w * 0.82}H${x - w * 0.04}C${x - w * 0.1} ${y - w * 0.6} ${x - w * 0.12} ${y - w * 0.4} ${x} ${y}Z`} />
    <rect x={x} y={y - w * 0.42} width={w * 0.5} height={w * 0.42} />
    <path d={`M${x + w * 0.3} ${y - w * 0.42}V${y - w * 0.95}H${x + w * 0.4}V${y - w * 0.42}`} />
  </g>;
}

/** Transformer tank with cooling fins and bushings, standing on `y`. */
export function TransformerTank({ x, y, w = 40, tone = c.primary }) {
  const h = w * 0.8;
  return <g {...filled(tone)}>
    <rect x={x - w / 2} y={y - h} width={w} height={h} rx="2" />
    {[0.2, 0.4, 0.6, 0.8].map(at => <path key={at} d={`M${x - w / 2 + w * at} ${y - h * 0.75}V${y - h * 0.15}`} />)}
    {[-0.3, 0, 0.3].map(at => <path key={at} d={`M${x + w * at} ${y - h}v${-w * 0.25}`} strokeWidth="3" />)}
  </g>;
}

/** Wind turbine on a tower standing on `y`. `turn` rotates the blades in degrees. */
export function WindTurbine({ x, y, h = 90, r = 38, turn = 0, tone = c.primary }) {
  const hub = y - h;
  return <g>
    <path d={`M${x - r * 0.09} ${y}L${x - r * 0.045} ${hub}H${x + r * 0.045}L${x + r * 0.09} ${y}Z`} {...filled(tone, 0.25)} />
    {[0, 120, 240].map(blade => <path key={blade} transform={`rotate(${blade + turn} ${x} ${hub})`}
      d={`M${x - r * 0.05} ${hub}Q${x - r * 0.13} ${hub - r * 0.3} ${x} ${hub - r}Q${x + r * 0.04} ${hub - r * 0.4} ${x + r * 0.05} ${hub}Z`} {...filled(tone, 0.4)} strokeWidth="1.4" />)}
    <circle cx={x} cy={hub} r={Math.max(3, r * 0.08)} fill={tone} />
  </g>;
}

/** Tilted solar panel seen from the side, centred on (x, y). `tilt` is degrees from flat. */
export function SolarPanel({ x, y, length = 60, tilt = 30, ground, tone = c.primary }) {
  return <g>
    {ground !== undefined && <path d={`M${x} ${y}V${ground}M${x - 10} ${ground}H${x + 10}`} stroke={c.axis} strokeWidth="3" />}
    <g transform={`rotate(${-tilt} ${x} ${y})`}>
      <rect x={x - length / 2} y={y - 4} width={length} height="8" rx="1.5" fill={c.plot} />
      <rect x={x - length / 2} y={y - 4} width={length} height="8" rx="1.5" {...filled(tone, 0.4)} />
      {[1, 2, 3, 4, 5].map(k => <path key={k} d={`M${x - length / 2 + k * length / 6} ${y - 4}v8`} stroke={tone} strokeWidth="1.2" />)}
    </g>
  </g>;
}

/** Solar panel seen from the front, with `cols` by `rows` cells. Shaded cells are listed by index. */
export function PanelFace({ x, y, w, h, cols = 4, rows = 3, shaded = [], tone = c.primary }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="2" fill={c.plot} />
    {Array.from({ length: cols * rows }, (_, k) => <rect key={k} x={x + (k % cols) * w / cols + 1} y={y + Math.floor(k / cols) * h / rows + 1}
      width={w / cols - 2} height={h / rows - 2} rx="1" fill={shaded.includes(k) ? c.axis : tone} fillOpacity={shaded.includes(k) ? 0.75 : 0.3} stroke={tone} strokeWidth="1" />)}
    <rect x={x} y={y} width={w} height={h} rx="2" fill="none" stroke={tone} strokeWidth="2" />
  </g>;
}

export function Sun({ x, y, r = 13, tone = c.warning }) {
  return <g stroke={tone} strokeWidth="2" strokeLinecap="round">
    <circle cx={x} cy={y} r={r} fill={tone} fillOpacity=".3" />
    {Array.from({ length: 8 }, (_, k) => k * Math.PI / 4).map(a => <line key={a} x1={x + (r + 4) * Math.cos(a)} y1={y + (r + 4) * Math.sin(a)} x2={x + (r + 9) * Math.cos(a)} y2={y + (r + 9) * Math.sin(a)} />)}
  </g>;
}

/** Battery cabinet filled to `level` between 0 and 1. */
export function Battery({ x, y, w = 40, h = 58, level = 0.6, tone = c.secondary }) {
  const inner = h - 8;
  return <g>
    <rect x={x - w * 0.18} y={y - h / 2 - 6} width={w * 0.36} height="6" fill={tone} />
    <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="4" fill={c.plot} stroke={tone} strokeWidth="2" />
    <rect x={x - w / 2 + 4} y={y + h / 2 - 4 - inner * level} width={w - 8} height={inner * level} rx="2" fill={tone} fillOpacity=".4" />
  </g>;
}

/** Circle with one sine cycle: generator, motor or AC source. */
export function Machine({ x, y, r = 17, tone = c.primary, letter }) {
  return <g>
    <circle cx={x} cy={y} r={r} fill={c.plot} /><circle cx={x} cy={y} r={r} {...filled(tone)} strokeWidth="2.2" />
    {letter ? <Label x={x} y={y + 5} tone={c.ink}>{letter}</Label>
      : <path d={`M${x - r * 0.6} ${y}q${r * 0.3} ${-r * 0.75} ${r * 0.6} 0t${r * 0.6} 0`} fill="none" stroke={tone} strokeWidth="2.2" />}
  </g>;
}

/** Two linked rings: the one-line symbol of a transformer. */
export function TransformerSymbol({ x, y, r = 13, tone = c.primary, vertical = false }) {
  const d = r * 0.62;
  return <g>{[-d, d].map(shift => <circle key={shift} cx={vertical ? x : x + shift} cy={vertical ? y + shift : y} r={r} fill={shift < 0 ? c.plot : 'none'} stroke={tone} strokeWidth="2.2" />)}</g>;
}

/** Bus bar from y1 to y2. */
export function Busbar({ x, y1, y2, tone = c.ink }) {
  return <path d={`M${x} ${y1}V${y2}`} stroke={tone} strokeWidth="6" strokeLinecap="round" />;
}

/** Circuit breaker on a one-line. A filled square is closed and an empty one is open. */
export function Breaker({ x, y, open = false, size = 15, tone = c.secondary }) {
  return <rect x={x - size / 2} y={y - size / 2} width={size} height={size} rx="2" fill={open ? c.plot : tone} stroke={tone} strokeWidth="2.4" />;
}

/** Switch blade in a horizontal wire between x1 and x2. */
export function Blade({ x1, x2, y, open = false, tone = c.ink }) {
  return <g stroke={tone} strokeWidth="2.6" strokeLinecap="round">
    <line x1={x1} y1={y} x2={open ? x2 - 4 : x2} y2={open ? y - 17 : y} />
    <circle cx={x1} cy={y} r="3" fill={tone} /><circle cx={x2} cy={y} r="3" fill={tone} />
  </g>;
}

export function Earth({ x, y, tone = c.axis }) {
  return <path d={`M${x - 11} ${y}h22M${x - 7} ${y + 5}h14M${x - 3} ${y + 10}h6`} stroke={tone} strokeWidth="2.2" fill="none" strokeLinecap="round" />;
}

export function Resistor({ x1, x2, y, tone = c.ink }) {
  const w = (x2 - x1) / 6;
  return <Wire d={`M${x1} ${y}l${w / 2} -7` + [1, -1, 1, -1, 1].map(s => `l${w} ${14 * s}`).join('') + `L${x2} ${y}`} tone={tone} width={2.2} />;
}

export function Coil({ x1, x2, y, turns = 4, tone = c.ink }) {
  const w = (x2 - x1) / turns;
  return <Wire d={`M${x1} ${y}` + Array.from({ length: turns }, () => `a${w / 2} ${w / 2} 0 0 1 ${w} 0`).join('')} tone={tone} width={2.2} />;
}

/** Capacitor hanging from (x, y1) down to y2. */
export function Capacitor({ x, y1, y2, w = 24, tone = c.ink }) {
  const mid = (y1 + y2) / 2;
  return <Wire d={`M${x} ${y1}V${mid - 4}M${x - w / 2} ${mid - 4}h${w}M${x - w / 2} ${mid + 4}h${w}M${x} ${mid + 4}V${y2}`} tone={tone} width={2.4} />;
}

/** Arrow from (cx, cy) with length r at `deg` counterclockwise from the right. */
export function Phasor({ cx, cy, r, deg, color = c.primary, width = 3, dash, label, gap = 14, size = 13 }) {
  const a = deg * Math.PI / 180;
  const at = d => [cx + d * Math.cos(a), cy - d * Math.sin(a)];
  const [x2, y2] = at(r);
  const [lx, ly] = at(r + gap);
  return <g>
    {r > 1 && <Arrow x1={cx} y1={cy} x2={x2} y2={y2} color={color} width={width} dashed={dash} />}
    {label && <Label x={lx} y={ly + 5} size={size} tone={color}>{label}</Label>}
  </g>;
}

/** Flow drawn as a band whose thickness is its size, with an arrow head at the end. */
export function FlowBand({ x1, y1, x2, y2, size, tone = c.primary, opacity = 0.35 }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const length = Math.hypot(x2 - x1, y2 - y1);
  const head = Math.min(length * 0.5, 8 + size * 0.35);
  const half = Math.max(1, size / 2);
  return <path transform={`translate(${x1} ${y1}) rotate(${angle * 180 / Math.PI})`}
    d={`M0 ${-half}H${length - head}V${-half - 5}L${length} 0L${length - head} ${half + 5}V${half}H0Z`} fill={tone} fillOpacity={opacity} stroke={tone} strokeWidth="1.4" strokeLinejoin="round" />;
}
