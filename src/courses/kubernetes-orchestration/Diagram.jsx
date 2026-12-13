import React from 'react';
import { Arrow, HaloLabel, LegendStrip, svgColors as c } from '../../components/lab/FigureKit.jsx';

export { Arrow, LegendStrip, c };

export function Label({ x, y, children, anchor = 'middle', color = c.ink, size = 15, weight = 600 }) {
  return <HaloLabel x={x} y={y} anchor={anchor} size={size} weight={weight} fill={color}>{children}</HaloLabel>;
}

export function Zone({ x, y, w, h, color = c.muted, dashed = false }) {
  return <rect x={x} y={y} width={w} height={h} rx="9" fill={color} fillOpacity=".075"
    stroke={color} strokeWidth="1.6" strokeDasharray={dashed ? '6 4' : undefined} />;
}

export function Station({ x, y, w, name, detail, color = c.primary, dashed = false }) {
  return <g>
    <Zone x={x} y={y} w={w} h={54} color={color} dashed={dashed} />
    <Label x={x + w / 2} y={y + 22} size={16} color={color}>{name}</Label>
    <Label x={x + w / 2} y={y + 42} size={14} weight={500}>{detail}</Label>
  </g>;
}

export function Pod({ x, y, color = c.secondary, dashed = false, mark }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M0 -22L19 -11V11L0 22L-19 11V-11Z" fill={c.plot} />
    <path d="M0 -22L19 -11V11L0 22L-19 11V-11Z" fill={color} fillOpacity=".13"
      stroke={color} strokeWidth="2" strokeDasharray={dashed ? '4 3' : undefined} />
    {mark ? <Label x={0} y={5} size={15} color={color}>{mark}</Label>
      : <path d="M-10 -5L0 -11L10 -5V6L0 12L-10 6ZM-10 -5L0 1L10 -5M0 1V12" fill="none" stroke={color} strokeWidth="2" />}
  </g>;
}

export function Store({ x, y, color = c.violet }) {
  return <g transform={`translate(${x} ${y})`} stroke={color} strokeWidth="2" fill={color} fillOpacity=".12">
    <path d="M-23 -14V14a23 8 0 0 0 46 0V-14" />
    <ellipse cy="-14" rx="23" ry="8" />
    <path d="M-23 0a23 8 0 0 0 46 0" fill="none" />
  </g>;
}

export function Block({ x, y }) {
  return <g transform={`translate(${x} ${y})`}>
    <circle r="10" fill={c.plot} stroke={c.danger} strokeWidth="2" />
    <path d="M-4 -4L4 4M-4 4L4 -4" stroke={c.danger} strokeLinecap="round" strokeWidth="2.5" />
  </g>;
}
