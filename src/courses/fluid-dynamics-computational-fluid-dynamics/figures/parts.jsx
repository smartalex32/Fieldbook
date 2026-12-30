import React from 'react';
import { Arrow, HaloLabel, svgColors } from '../../../components/lab/FigureKit.jsx';

export const { axis, primary: blue, secondary: green, warning: amber, violet, ink } = svgColors;

export function label(x, y, text, fill = ink, anchor = 'middle') {
  return <HaloLabel x={x} y={y} size={16} weight={650} fill={fill} anchor={anchor}>{text}</HaloLabel>;
}

export function line(d, stroke = axis, width = 2, dash, fill = 'none') {
  return <path d={d} stroke={stroke} fill={fill} fillOpacity=".13" strokeWidth={width}
    strokeDasharray={dash} strokeLinejoin="round" strokeLinecap="round" />;
}

export function box(x, y, width, height, stroke = axis, fill = stroke) {
  return <rect x={x} y={y} width={width} height={height} stroke={stroke} strokeWidth={2}
    fill={fill} fillOpacity=".14" />;
}

export function arrow(x, y, dx, dy = 0, color = blue, both = false) {
  const length = Math.hypot(dx, dy);
  if (length < 0.01) return dot(x, y, color, 3);
  return <Arrow x1={x} y1={y} x2={x + dx} y2={y + dy} width={3} color={color}
    head={Math.min(10, length / 2)} doubleEnded={both} />;
}

export function dot(cx, cy, fill = blue, r = 5) {
  return <circle cx={cx} cy={cy} r={r} fill={fill} />;
}

export function repeat(n, draw) {
  return Array.from({ length: n }, (_, i) => <g key={i}>{draw(i)}</g>);
}

export function curve(n, point) {
  return 'M' + Array.from({ length: n + 1 }, (_, i) => point(i / n).join(' ')).join('L');
}

export function Pipe({ a, b, span = '3 m', flow = 'Water' }) {
  return <>
    {box(18, 84, 364, 52, blue)}
    {line('M60 84V49M340 84V49M18 84H382M18 136H382', axis, 3)}
    {repeat(2, i => dot(i ? 340 : 60, 49, green))}
    {label(60, 28, a)}{label(340, 28, b)}
    {arrow(194, 110, 82)}{label(138, 116, flow)}
    {arrow(60, 159, 280, 0, axis, true)}{label(200, 183, span)}
  </>;
}
