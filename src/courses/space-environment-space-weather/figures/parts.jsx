import React from 'react';
import { HaloLabel, svgColors as c } from '../../../components/lab/FigureKit.jsx';

export { Arrow, EarthGlyph, svgColors as c } from '../../../components/lab/FigureKit.jsx';

export function Mark(props) {
  return <HaloLabel size={15} strokeWidth={2.5} {...props} />;
}

export function Line({ d, color = c.axis, width = 1.7, dash }) {
  return <path d={d} stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
}

export function Sun({ x, y, r, children }) {
  return <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={c.plot} />
    <circle r={r} fill={c.warning} fillOpacity=".38" stroke={c.accent} strokeWidth="2.2" />
    {children}
  </g>;
}

export function Spot({ x, y, r = 5 }) {
  return <g transform={`translate(${x} ${y})`}>
    <ellipse rx={1.5 * r} ry={1.2 * r} fill={c.accent} opacity=".68" />
    <ellipse rx={r} ry={r * .8} fill="light-dark(var(--text), var(--plot))" />
  </g>;
}

export function Kittiwake({ x, y, tilt = 0, scale = 1 }) {
  return <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${scale})`}>
    <Line d="M-18 0H18" color={c.ink} width={3} />
    {[-42, 15].map(left => <g key={left} transform={`translate(${left} -7)`}>
      <rect width="27" height="14" fill={c.plot} />
      <rect width="27" height="14" stroke={c.primary} strokeWidth="1.8" fill={c.primary} fillOpacity=".25" />
      <Line d="M9 0V14M18 0V14M0 7H27" color={c.primary} width={1} />
    </g>)}
    <path d="M-6 7L-8 16H8L6 7Z" stroke={c.ink} strokeWidth="1.8" fill={c.surfaceMuted} />
    <rect x="-10" y="-10" width="20" height="20" rx="2" fill={c.surface} stroke={c.ink} strokeWidth="2" />
    <circle r="5" fill={c.secondary} />
  </g>;
}

// A single reading and a dashed reference on one linear scale, starting at zero.
export function Reading({ units, reading, reference, maximum, name }) {
  const x = value => 30 + 340 * value / maximum;
  const middle = x((reading + reference) / 2);
  return <>
    <Mark x={30} y={24} anchor="start">{units}</Mark>
    <Line d="M30 110H370" />
    {[0, maximum / 2, maximum].map(value => <g key={value}>
      <Line d={`M${x(value)} 104v12`} />
      <Mark x={x(value)} y={136} fill={c.muted}>{value}</Mark>
    </g>)}
    <Line d={`M${x(reference)} 84V152`} color={c.secondary} width={2.5} dash="5 4" />
    <Mark x={x(reference)} y={174} fill={c.secondary}>{name} {reference}</Mark>
    <circle cx={x(reading)} cy={110} r="6" fill={c.primary} />
    <Line d={`M${x(reading)} 84V102`} color={c.primary} />
    <Line d={`M${x(reference)} 80v-7H${x(reading)}v7`} color={c.ink} />
    <Mark x={middle} y={63}>+{reading - reference}</Mark>
    <Mark x={x(reading) + 12} y={101} anchor="start" fill={c.primary}>{reading}</Mark>
  </>;
}

export function Dot({ x, y, color = c.primary, r = 4.5, hollow = false }) {
  return <circle cx={x} cy={y} r={r} stroke={color} strokeWidth="2" fill={hollow ? c.plot : color} />;
}

export function Slab({ x, y, w, h, color = c.primary, dash, opacity = .2 }) {
  return <rect x={x} y={y} width={w} height={h} stroke={color} strokeWidth="1.8" strokeDasharray={dash} fill={color} fillOpacity={opacity} />;
}

export function Hatch({ x, y, w, h, color = c.warning }) {
  const id = React.useId();
  return <>
    <pattern id={id} width="8" height="8" patternUnits="userSpaceOnUse">
      <path d="M0 8L8 0" stroke={color} strokeWidth="1.6" />
    </pattern>
    <rect x={x} y={y} width={w} height={h} fill={'url(#' + id + ')'} />
  </>;
}

export function Span({ x, end, y, children, color = c.ink }) {
  return <>
    <Line d={`M${x} ${y - 5}v10m0 -5H${end}m0 -5v10`} color={color} />
    <Mark x={(x + end) / 2} y={y - 11} fill={color}>{children}</Mark>
  </>;
}
