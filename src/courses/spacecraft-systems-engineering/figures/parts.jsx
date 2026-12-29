import React, { useId } from 'react';
import { Arrow, HaloLabel, svgColors as c } from '../../../components/lab/FigureKit.jsx';

export { Arrow, c };

export function Label({ children, ...props }) {
  return <HaloLabel size={16} weight={650} halo="none" {...props}>{children}</HaloLabel>;
}

export function Line({ d, color = c.axis, width = 1.8, dash }) {
  return <path d={d} stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" fill="none" />;
}

export function Hatch({ x, y, width, height, color = c.accent }) {
  const id = useId();
  return <>
    <defs><pattern id={id} width="7" height="7" patternUnits="userSpaceOnUse">
      <path d="M-1 1L1 -1M0 7L7 0M6 8L8 6" stroke={color} strokeWidth="1.6" />
    </pattern></defs>
    <rect x={x} y={y} width={width} height={height} fill={`url(#${id})`} stroke={color} strokeWidth="1.5" />
  </>;
}

export function Battery({ x, y, fraction }) {
  return <g transform={`translate(${x} ${y})`}>
    <rect width="44" height="24" rx="3" fill={c.plot} stroke={c.ink} strokeWidth="2" />
    <path d="M45 7h4v10h-4" fill={c.ink} />
    <rect x="3" y="3" width={38 * fraction} height="18" fill={c.secondary} />
  </g>;
}

export function Board({ x, y, color = c.secondary }) {
  return <g transform={`translate(${x} ${y})`} stroke={color} strokeWidth="1.6">
    <rect width="64" height="40" rx="3" fill={c.plot} />
    <rect width="64" height="40" rx="3" fill={color} fillOpacity=".14" />
    <path d="M6 8h10l6 6M6 30h11l5-5M30 0v8M35 32v8M41 15h8l6-6h8M41 24h20" fill="none" />
    <rect x="22" y="10" width="19" height="19" fill={color} />
    {[6, 12, 18].map(i => <path key={i} d={`M${i} 35v5`} strokeWidth="3" />)}
  </g>;
}

export function Camera({ x, y }) {
  return <g transform={`translate(${x} ${y})`} stroke={c.primary} strokeWidth="2">
    <path d="M-33 -19h61l8 8v36h-69z" fill={c.plot} />
    <path d="M-33 -19h61l8 8h-60v36h-9z" fill={c.primary} fillOpacity=".2" />
    <path d="M-28 -19l9-8h32l7 8M24 -4v20" fill="none" />
    <circle cy="6" r="17" fill={c.plot} />
    <circle cy="6" r="12" fill={c.primary} fillOpacity=".35" />
    <circle cx="-3" cy="3" r="4" fill={c.primary} stroke="none" />
  </g>;
}

export function Panels() {
  return <g stroke={c.primary} strokeWidth="2" fill="none">
    <path d="M-66 0H66" stroke={c.axis} strokeWidth="6" />
    {[-110, 50].map(x => <g key={x} transform={`translate(${x} -20)`}>
      <rect width="60" height="40" fill={c.primary} fillOpacity=".18" />
      <path d="M15 0v40M30 0v40M45 0v40M0 20h60" strokeWidth="1.3" />
    </g>)}
  </g>;
}

export function Satellite({ x, y, scale = 0.6 }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <Panels />
    <rect x="-31" y="-28" width="62" height="56" rx="4" fill={c.plot} stroke={c.ink} strokeWidth="3" />
    <path d="M-20 -18h40v16h-40zM-12 10h24l6 28h-36z" fill={c.primary} fillOpacity=".3" stroke={c.primary} strokeWidth="3" />
  </g>;
}

// Front panel removed. The payload bay sits above the bus electronics.
export function Cutaway({ x, y, children, spare = false }) {
  return <g transform={`translate(${x} ${y})`}>
    <g transform="scale(1.45 1.6)"><Panels /></g>
    <path d="M-67 -64l14-12H80V50L67 64H-67Z" fill={c.plot} stroke={c.axis} strokeWidth="2" />
    <path d="M-67 -64H67L80 -76M67 -64V64M-65 6H65" stroke={c.axis} strokeWidth="3" fill="none" />
    <rect x="-59" y="-56" width="118" height="54" fill={c.axis} fillOpacity=".07" stroke={c.axis} strokeDasharray="4 4" />
    <Battery x={-52} y={21} fraction={0.75} />
    <g transform="translate(5 14) scale(.84)"><Board x={0} y={0} /></g>
    {children}
    {spare && <>
      <path d="M-67 64V116H67L80 102V50L67 64V116" fill={c.plot} stroke={c.axis} strokeWidth="2" />
      <Board x={-32} y={70} color={c.accent} />
    </>}
  </g>;
}

export function TimeCursor({ x, top, bottom, y, color = c.primary }) {
  return <>
    <Line d={`M${x} ${top}V${bottom}`} color={color} dash="5 4" />
    <circle cx={x} cy={y} r="5" stroke={color} strokeWidth="3" fill={c.plot} />
  </>;
}

// A strip can use elapsed minutes, or equal spans when only the order is known.
export function OrbitStrip({ phases, left, right, bottom, scale, labelY }) {
  const span = phases.reduce((sum, phase) => sum + phase.span, 0);
  let edge = left;
  const bands = phases.map(phase => {
    const width = (right - left) * phase.span / span;
    const start = edge;
    edge += width;
    return { ...phase, start, width, y: bottom - phase.powerW * scale };
  });
  return <>
    {bands.map(({ name, start, width, y, powerW }) => <g key={name}>
      <Label x={start + width / 2} y={labelY}>{name}</Label>
      <rect x={start} y={y} width={width} height={bottom - y} fill={c.primary} fillOpacity=".17" />
      <Label x={start + width / 2} y={y - 10} size={18}>{powerW} W</Label>
    </g>)}
    <Line d={`M${left} ${bands[0].y}` + bands.map(b => `V${b.y}H${b.start + b.width}`).join('')} width={3} color={c.primary} />
    <Line d={`M${left} ${bottom}H${right}`} />
  </>;
}

// Positions are fractions of the fixed plot span so unlike budgets can share a scale.
export function ThresholdGap({ value, limit, left, width, top, bottom, y }) {
  const x = left + value * width;
  const threshold = left + limit * width;
  const color = value <= limit ? c.secondary : c.danger;
  return <>
    <Line d={`M${x} ${y - 21}V${y}H${threshold}`} width={3} color={color} />
    <Line d={`M${threshold} ${top}V${bottom}`} color={c.ink} dash="5 4" width={2} />
    <circle cx={x} cy={y} r="4.5" fill={color} />
  </>;
}

// Attach at the point where a load acts. A zero component has no arrow.
export function LoadArrow({ x, y, dx, dy, color = c.accent }) {
  return <Arrow x1={x} y1={y} x2={x + dx} y2={y + dy} color={color} width={3} head={11} />;
}
