import React, { useId } from 'react';
import { Arrow, HaloLabel, svgColors as c } from '../../../components/lab/FigureKit.jsx';

export { c };

export function Label({ x, y, children, ...props }) {
  return <HaloLabel x={x} y={y} size={16} weight={650} {...props}>{children}</HaloLabel>;
}

export function Line({ d, color = c.axis, width = 2, dash, fill = 'none', opacity = 0.15 }) {
  return <path d={d} fill={fill} fillOpacity={opacity} stroke={color} strokeWidth={width}
    strokeLinejoin="round" strokeLinecap="round" strokeDasharray={dash} />;
}

export function Box({ x, y, w, h, color = c.axis, fill = color, opacity = 0.1, dash }) {
  return <rect x={x} y={y} width={w} height={h} fill={fill} fillOpacity={opacity}
    stroke={color} strokeWidth="2" strokeDasharray={dash} />;
}

export function Hatch({ x, y, w, h, color = c.secondary }) {
  const id = useId();
  return <>
    <pattern id={id} width="8" height="8" patternUnits="userSpaceOnUse">
      <path d="M-1 1L1 -1M0 8L8 0M7 9L9 7" stroke={color} strokeWidth="1.5" />
    </pattern>
    <Box x={x} y={y} w={w} h={h} color={color} fill={'url(#' + id + ')'} opacity={1} />
  </>;
}

export function Dot({ x, y, color = c.secondary, r = 5 }) {
  return <circle cx={x} cy={y} r={r} fill={color} stroke={c.plot} strokeWidth="1.5" />;
}

export function Push({ x, y, dx = 0, dy = 0, color = c.accent, both = false }) {
  return <Arrow x1={x} y1={y} x2={x + dx} y2={y + dy} color={color} width={2.6}
    doubleEnded={both} head={Math.min(11, Math.hypot(dx, dy) / 2)} />;
}

export function Water({ y, h, x = 14, w = 372 }) {
  return <>
    <rect x={x} y={y} width={w} height={h} fill={c.primary} fillOpacity=".10" />
    <Line d={`M${x} ${y}h${w}`} color={c.primary} />
  </>;
}

export function Pair({ children }) {
  return [0, 1].map(i => <g key={i} transform={'translate(' + (100 + 200 * i) + ' 0)'}>{children(i)}</g>);
}
