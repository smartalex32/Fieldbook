import React from 'react';
import { Arrow, c, Label } from '../../../components/lab/SystemFigure.jsx';
import { linePath, samples } from '../../../components/lab/FigurePlot.jsx';

export { Arrow, c, Cross, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
export { AngleArc } from '../../../components/lab/FigureKit.jsx';
export { Curve, FigurePlot, linePath, samples } from '../../../components/lab/FigurePlot.jsx';
export { Area, Turn } from '../../../components/lab/MotionFigure.jsx';
export { Mark, Note } from '../../../components/lab/SceneFigure.jsx';
export { greyOf, Picture } from '../../../components/lab/SignalFigure.jsx';
export { Amplifier, Bar, Dot, Fronts, Guide, show, showIn, Span, Trace, Wave } from '../../../components/lab/RadioFigure.jsx';

/*
 * One meaning per colour in every figure and lab of this course. A label, dash or shape repeats it.
 * light: light on its way, and its field. second: a second beam, path or colour of light to compare with the first.
 * total: a sum or a value that was worked out. reading: an electrical signal, a detector and a measurement.
 * glass: lenses, fibre cores, crystals and gain material. limit: a threshold, an axis or a value that must be met.
 * fault: loss, noise, leakage and errors. frame: mirrors, stops, mounts and housings.
 * The drawing of many channels is the one exception: there four colours and four dashes name four wavelengths.
 * Pictures of brightness use fixed greys: black is dark and white is bright in both themes.
 */
export const tone = {
  light: c.accent, second: c.primary, total: c.violet, reading: c.secondary, glass: c.cyan, limit: c.warning, fault: c.danger, frame: c.axis,
};

const radians = degrees => degrees * Math.PI / 180;

/** Plain line. */
export function Line({ d, color = tone.frame, width = 2.2, dash }) {
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" strokeLinecap="round" />;
}

/** Straight ray from point to point with an arrow head halfway along each long leg. */
export function Ray({ points, color = tone.light, width = 2.4, dash, heads = true }) {
  return <g><Line d={'M' + points.map(p => p.join(' ')).join('L')} color={color} width={width} dash={dash} />
    {heads && points.slice(1).map(([x2, y2], k) => { const [x1, y1] = points[k]; const length = Math.hypot(x2 - x1, y2 - y1); if (length < 34) return null; const at = 0.55 + 4 / length; const from = at - 9 / length; return <Arrow key={k} x1={x1 + (x2 - x1) * from} y1={y1 + (y2 - y1) * from} x2={x1 + (x2 - x1) * at} y2={y1 + (y2 - y1) * at} color={color} width={0.1} head={9} />; })}</g>;
}

/** Lens seen from the side, `h` tall. A negative bulge makes it thinner in the middle. */
export function Lens({ x, y, h = 80, bulge = 11 }) {
  return <path d={`M${x} ${y - h / 2}Q${x + bulge * 2} ${y} ${x} ${y + h / 2}Q${x - bulge * 2} ${y} ${x} ${y - h / 2}Z`} fill={tone.glass} fillOpacity=".25" stroke={tone.glass} strokeWidth="2" />;
}

/** Mirror centred on (x, y). It is upright at 0 degrees. Short strokes mark its back, on the right unless `flip` is set. */
export function Mirror({ x, y, h = 54, turn = 0, flip = false }) {
  const back = flip ? -7 : 7;
  return <g transform={turn ? `rotate(${turn} ${x} ${y})` : undefined} stroke={tone.frame}><path d={`M${x} ${y - h / 2}V${y + h / 2}`} strokeWidth="5" />
    <path d={Array.from({ length: Math.floor(h / 9) }, (_, k) => `M${x + back * 0.4} ${y - h / 2 + 4 + k * 9}l${back} 5`).join('')} strokeWidth="1.5" /></g>;
}

/** Block of glass or crystal. */
export function Glass({ x, y, w, h, color = tone.glass, opacity = 0.2 }) {
  return <rect x={x} y={y} width={w} height={h} rx="2" fill={color} fillOpacity={opacity} stroke={color} strokeWidth="1.8" />;
}

/** Housing with a name inside. */
export function Unit({ x, y, w = 62, h = 36, children, color = tone.frame }) {
  return <g><rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="5" fill={c.plot} stroke={color} strokeWidth="2" />{children && <Label x={x} y={y + 5} size={13}>{children}</Label>}</g>;
}

/** Detector: a flat face that light meets from the left, or from the right when `flip` is set. */
export function Detector({ x, y, h = 40, flip = false }) {
  const s = flip ? -1 : 1;
  return <g><rect x={flip ? x - 15 : x} y={y - h / 2} width="15" height={h} rx="3" fill={tone.reading} fillOpacity=".3" stroke={tone.reading} strokeWidth="2" /><path d={`M${x} ${y - h / 2}v${h}`} stroke={tone.reading} strokeWidth="4" /><path d={`M${x + s * 15} ${y}h${s * 10}`} stroke={tone.reading} strokeWidth="2" /></g>;
}

/** Wavy packet with an arrow head, for one photon. `turn` is in degrees clockwise from right. */
export function Photon({ x, y, length = 40, turn = 0, color = tone.light, cycles = 3, a = 4.5 }) {
  const body = length - 9;
  const d = 'M' + samples(t => a * Math.sin(2 * Math.PI * cycles * t), 0, 1, cycles * 12).map(([t, v]) => `${(x + body * t).toFixed(1)} ${(y - v).toFixed(1)}`).join('L');
  return <g transform={turn ? `rotate(${turn} ${x} ${y})` : undefined}><path d={d} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" /><Arrow x1={x + body - 1} y1={y} x2={x + length} y2={y} color={color} width={2} head={7.5} /></g>;
}

/** Beam outline: `radius(t)` in units about the level y, with t from 0 at x1 to 1 at x2. */
export function Beam({ x1, x2, y, radius, color = tone.light, fill = 0.18, dash, width = 2.2 }) {
  const edge = side => samples(t => side * radius(t), 0, 1, 60).map(([t, r]) => [x1 + (x2 - x1) * t, y - r]);
  const [upper, lower] = [edge(1), edge(-1)];
  const plain = value => value;
  return <g><path d={linePath([...upper, ...lower.reverse()], plain, plain) + 'Z'} fill={color} fillOpacity={fill} /><path d={linePath(upper, plain, plain) + linePath(edge(-1), plain, plain)} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} /></g>;
}

/** Strip of brightness across x, from 0 for black to 1 for white. The greys stay the same in both themes. */
export function Strip({ x, y, w, h = 30, value, cells = 80 }) {
  const cell = w / cells;
  return <g>{Array.from({ length: cells }, (_, k) => { const g = Math.round(255 * Math.min(1, Math.max(0, value((k + 0.5) / cells)))); return <rect key={k} x={(x + k * cell).toFixed(2)} y={y} width={(cell + 0.4).toFixed(2)} height={h} fill={`rgb(${g} ${g} ${g})`} />; })}<rect x={x} y={y} width={w + 0.4} height={h} fill="none" stroke={c.axis} strokeWidth="1.4" /></g>;
}

/** Arrow of a given length and angle, in degrees anticlockwise from right. */
export function FieldArrow({ x, y, length, degrees, color = tone.light, width = 2.8, dash, both = false }) {
  const [dx, dy] = [length * Math.cos(radians(degrees)), -length * Math.sin(radians(degrees))];
  if (length < 2) return <circle cx={x} cy={y} r="3" fill={color} />;
  return <g><Arrow x1={x} y1={y} x2={x + dx} y2={y + dy} color={color} width={width} dashed={dash} head={9} />{both && <Arrow x1={x} y1={y} x2={x - dx} y2={y - dy} color={color} width={width} dashed={dash} head={9} />}</g>;
}

/** Filled dots. */
export function Dots({ points, r = 4, color = tone.light, open = false }) {
  return points.map(([x, y], k) => <circle key={k} cx={x} cy={y} r={r} fill={open ? c.plot : color} stroke={color} strokeWidth="1.8" />);
}

/** Computer screen standing on `y`. */
export function Screen({ x, y, w = 50, children }) {
  return <g><rect x={x - w / 2} y={y - 44} width={w} height="34" rx="3" fill={c.plot} stroke={tone.frame} strokeWidth="2" /><path d={`M${x} ${y - 10}V${y - 2}M${x - 12} ${y - 2}H${x + 12}`} stroke={tone.frame} strokeWidth="2.6" />{children}</g>;
}

/** Fixed list of pseudo-random numbers in [0, 1), so that drawings never change. */
export const spread = (n, seed = 1) => Array.from({ length: n }, (_, k) => { const v = Math.sin((k + 1) * 12.9898 + seed * 78.233) * 43758.5453; return v - Math.floor(v); });

/** Bell curve with a peak of one and a full width at half height. */
export const bump = (x, at, width) => Math.exp(-4 * Math.LN2 * ((x - at) / width) ** 2);
