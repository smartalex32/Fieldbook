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
    <rect x={x} y={y} width={w} height={h} stroke={color} strokeWidth={2} fill={color} fillOpacity={opacity} />
  );
}
export function dot(x, y, r = 5, color = blue, fill = color) {
  return <circle cx={x} cy={y} r={r} stroke={color} fill={fill} strokeWidth={2} />;
}
export function arrow(x, y, u, v, color = warm, width = 3) {
  return (
    <Arrow x1={x} y1={y} x2={u} y2={v} color={color} width={width} head={Math.min(11, Math.hypot(x - u, y - v))} />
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
export function supports(y, left = 50, right = 350) {
  return (
    <>
      {repeat(2, (i) => (
        <g transform={`translate(${i ? right : left} ${y})`}>
          {line('M0 0L-14 20H14Z', grey, 2, undefined, c.plot)}
          {i === 1 && (
            <>
              {dot(-8, 24, 3, grey, c.plot)}
              {dot(8, 24, 3, grey, c.plot)}
            </>
          )}
          {line(i ? 'M-19 28H19' : 'M-19 20H19')}
        </g>
      ))}
    </>
  );
}
