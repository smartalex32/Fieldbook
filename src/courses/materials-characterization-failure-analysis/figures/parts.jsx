import React from 'react';
import { Arrow, HaloLabel, svgColors as c } from '../../../components/lab/FigureKit.jsx';

export { c };
export const blue = c.primary,
  warm = c.accent,
  teal = c.secondary,
  ink = c.ink,
  grey = c.muted;
export function drawing(title, caption, height, body) {
  return { title, caption, viewBox: '0 0 400 ' + height, body };
}
export function label(x, y, text, fill = ink, anchor = 'middle', size = 16) {
  return (
    <HaloLabel x={x} y={y} size={size} anchor={anchor} fill={fill}>
      {text}
    </HaloLabel>
  );
}
export function line(d, color = grey, width = 2, dash, fill = 'none') {
  return (
    <path
      d={d}
      stroke={color}
      strokeWidth={width}
      strokeDasharray={dash}
      fill={fill}
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  );
}
export function plate(x, y, w, h, color = blue, opacity = 0.15) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      stroke={color}
      strokeWidth={2}
      fill={color}
      fillOpacity={opacity}
    />
  );
}
export function dot(x, y, r = 5, color = blue, fill = color) {
  return <circle cx={x} cy={y} r={r} stroke={color} fill={fill} strokeWidth={2} />;
}
export function arrow(x, y, u, v, color = warm, width = 3) {
  if (x === u && y === v) return null;
  return (
    <Arrow
      x1={x}
      y1={y}
      x2={u}
      y2={v}
      color={color}
      width={width}
      head={Math.min(11, Math.hypot(x - u, y - v))}
    />
  );
}
export function span(x, u, y, text) {
  return (
    <>
      {line('M' + x + ' ' + y + 'H' + u + 'm0 -5v10M' + x + ' ' + (y - 5) + 'v10', grey, 1.5)}
      {label((x + u) / 2, y - 7, text)}
    </>
  );
}
export function repeat(n, render) {
  return Array.from({ length: n }, (_, i) => <g key={i}>{render(i)}</g>);
}
export function trace(count, point) {
  return 'M' + Array.from({ length: count + 1 }, (_, i) => point(i / count).join(' ')).join('L');
}
// Plot coordinates are data values. Tick lists include both ends of each axis.
export function plot(xTitle, yTitle, xTicks, yTicks, render, xDomain = xTicks) {
  const map = (a, b, ticks) => (v) => a + ((b - a) * (v - ticks[0])) / (ticks.at(-1) - ticks[0]);
  const x = map(70, 360, xDomain),
    y = map(178, 41, yTicks);
  return (
    <>
      {label(28, 22, yTitle, ink, 'start')}
      {label(215, 229, xTitle)}
      {repeat(yTicks.length, (i) => (
        <>
          {line('M70 ' + y(yTicks[i]) + 'H360', c.grid, 1.3)}
          {label(61, y(yTicks[i]) + 5, yTicks[i], grey, 'end', 15)}
        </>
      ))}
      {repeat(xTicks.length, (i) => (
        <>
          {line('M' + x(xTicks[i]) + ' 178v5')}
          {label(x(xTicks[i]), 202, xTicks[i], grey, 'middle', 15)}
        </>
      ))}
      {line('M70 41V178H360')}
      {render(x, y)}
    </>
  );
}

export function pair(render, spacing = 196) {
  return repeat(2, (i) => <g transform={'translate(' + (102 + spacing * i) + ' 0)'}>{render(i)}</g>);
}

export function bars(rows, limit, max, unit, limitName = 'Limit') {
  const length = (value) => ((limit === null ? 354 : 276) * value) / max;
  return (
    <>
      {repeat(rows.length, (i) => {
        const [name, value] = rows[i],
          y = 30 + 68 * i;
        return (
          <>
            {label(22, y, name, ink, 'start')}
            {plate(22, y + 10, length(value), 18, i ? teal : blue, 0.32)}
            {limit === null
              ? label(376, y, value + ' ' + unit, ink, 'end')
              : label(30 + length(value), y + 25, value + ' ' + unit, ink, 'start', 14)}
          </>
        );
      })}
      {limit !== null && (
        <>
          {line('M' + (22 + length(limit)) + ' 21V' + (68 * rows.length + 4), warm, 3, '6 4')}
          {label(22 + length(limit), 68 * rows.length + 30, limitName + ' ' + limit + ' ' + unit, warm)}
        </>
      )}
    </>
  );
}
