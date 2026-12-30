import React from 'react';
import { Arrow, Block, Label, Pod, Store, Zone, c } from '../Diagram.jsx';
import { Device, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';

export { c };
export const label = (x, y, value, color = c.ink, anchor = 'middle', size = 15) => (
  <Label {...{ x, y, color, anchor, size }}>{value}</Label>
);
export const line = (d, tone = c.axis, dash, width = 2) => <Wire {...{ d, tone, dash, width }} />;
export const arrow = (x1, y1, x2, y2, color = c.accent, dashed) => (
  <Arrow {...{ x1, y1, x2, y2, color, dashed }} head={10} />
);
export const command = (x1, y1, x2, y2) => arrow(x1, y1, x2, y2, c.primary, '5 4');
export const zone = (x, y, w, h, color = c.axis, dashed = false) => <Zone {...{ x, y, w, h, color, dashed }} />;
export const disc = (x, y, color) => <Store {...{ x, y, color }} />;
export const device = (x, y, kind, tone = c.primary) => <Device {...{ x, y, kind, tone }} />;
export const check = (x, y, pass = true) => (pass ? <Tick x={x} y={y} size={8} /> : <Block x={x} y={y} />);
export const dot = (x, y, color = c.primary, r = 5) => (
  <circle cx={x} cy={y} r={r} fill={color} stroke={c.plot} strokeWidth="1.5" />
);
export const bar = (x, y, width, height, color = c.primary, opacity = 0.35) => (
  <rect {...{ x, y, width, height }} fill={color} fillOpacity={opacity} stroke={color} strokeWidth="1.5" />
);
export function pod(x, y, mark, stage = 'placed') {
  const dashed = ['missing', 'waiting'].includes(stage);
  const color = { missing: c.axis, waiting: c.warning, ready: c.secondary, failed: c.danger }[stage] || c.primary;
  return (
    <>
      <Pod {...{ x, y, color, mark, dashed }} />
      {['ready', 'failed'].includes(stage) && check(x + 24, y - 17, stage === 'ready')}
    </>
  );
}
export function page(x, y, tone = c.primary) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      {line('M-16 -21H6L16 -11V21H-16ZM6 -21V-11H16M-9 -4H8M-9 4H8M-9 12H2', tone)}
    </g>
  );
}
export function gates(x, y, pass) {
  return (
    <>
      {line('M' + x + ' ' + (y - 22) + 'v44', pass === null ? c.axis : c.ink, '3 4')}
      <circle cx={x} cy={y} r="12" stroke={c.axis} fill={c.plot} />
      {pass !== null && check(x, y, pass)}
    </>
  );
}
export function stamps(names, y = 50) {
  const gap = 380 / names.length;
  return (
    <>
      {line('M' + (10 + gap / 2) + ' ' + y + 'h' + gap * (names.length - 1))}
      {names.map(([top, bottom, color], i) => {
        const x = 10 + gap * (i + 0.5);
        return (
          <g key={i}>
            {dot(x, y, color, 7)}
            {label(x, y - 20, top)}
            {label(x, y + 31, bottom, color)}
          </g>
        );
      })}
    </>
  );
}
