import React from 'react';
import { Label, Tracks, c } from '../../../components/lab/SystemFigure.jsx';
export {
  Label,
  Tracks,
  c,
  Arrow,
  Tick,
  Cross,
  Device,
  Fields,
  exchangeTone,
} from '../../../components/lab/SystemFigure.jsx';

export function Bar({ x = 12, y, w, h = 22, tone = c.primary, dash, fill = 0.25 }) {
  if (w <= 0 || h <= 0) return null;
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      fill={tone}
      fillOpacity={fill}
      stroke={tone}
      strokeWidth="1.7"
      strokeDasharray={dash}
    />
  );
}
export function Dot({ x, y, r = 5, tone = c.primary, open = false }) {
  return <circle cx={x} cy={y} r={r} fill={open ? c.plot : tone} stroke={tone} strokeWidth="2" />;
}
export function Line({ d, tone = c.axis, dash, width = 2 }) {
  return <path d={d} fill="none" stroke={tone} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" />;
}
export function Axis({ xMax, yMax, xTicks, yTicks, xTitle, yTitle, children }) {
  const x = (v) => 60 + (310 * v) / xMax;
  const y = (v) => 180 - (140 * v) / yMax;
  return (
    <>
      <Label x={10} y={20} anchor="start">
        {yTitle}
      </Label>
      {yTicks.map((v) => (
        <g key={v}>
          <Label x={52} y={y(v) + 5} size={v >= 1000 ? 13 : 15} anchor="end">
            {v.toLocaleString('en')}
          </Label>
          <Line d={`M60 ${y(v)}H370`} tone={v === 0 ? c.axis : c.grid} width={1.4} />
        </g>
      ))}
      {xTicks.map((v) => (
        <g key={v}>
          <Line d={`M${x(v)} 180v5`} />
          <Label x={x(v)} y={202}>
            {v.toLocaleString('en')}
          </Label>
        </g>
      ))}
      <Label x={215} y={227}>
        {xTitle}
      </Label>
      {children(x, y)}
    </>
  );
}
export function Hundred({ mark, y = 10 }) {
  return Array.from({ length: 100 }, (_, i) => (
    <g key={i} transform={`translate(${19 + 19 * (i % 20)} ${y + 19 * Math.floor(i / 20)})`}>
      {mark(i)}
    </g>
  ));
}
export function Clock({ rows, end, ticks, limit, unit = 'Milliseconds since request start', left = 106 }) {
  return (
    <Tracks
      x={left}
      w={375 - left}
      y={limit ? 36 : 12}
      domain={[0, end]}
      ticks={ticks}
      unit={unit}
      limit={limit}
      tracks={rows.map(([label, from, to, tone, text]) => ({
        label,
        spans: from === to ? [] : [{ from, to, tone, label: text }],
      }))}
    />
  );
}
