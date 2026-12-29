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

export { Resistor, Source, Joint, Capacitor, Inductor, Wire, Switch, Polarity } from '../labs/circuit.jsx';

export function Scope({ xName = 'Time (ms)', yName, xMax, yMax, yMin = 0, xs, ys, children }) {
  const x = n => 67 + 302*n/xMax;
  const y = n => 182 - 140*(n-yMin)/(yMax-yMin);
  return <>
    {yName && label(14,23,yName,axis,'start')}
    {line('M67 39V182H370')}
    {yMin<0 && line('M67 '+y(0)+'H369',axis,1.3)}
    {(xs ?? [0,xMax]).map(n=><g key={n}>
      {line('M'+x(n)+' 183v5')}{label(x(n),207,n)}
    </g>)}
    {(ys ?? [yMin,yMax]).map(n=><g key={n}>
      {line('M61 '+y(n)+'h6')}{label(53,y(n)+6,n,axis,'end')}
    </g>)}
    {label(215,235,xName)}
    {children(x,y)}
  </>;
}

export function Diode({ x, top, bottom, reverse = false, color = ink }) {
  const mid=(top+bottom)/2;
  return <g transform={'translate('+x+' '+mid+') scale(1 '+(reverse?-1:1)+')'}>
    {line('M0 '+(top-mid)+'V-13M0 13V'+(bottom-mid),color)}
    {line('M-14 -13H14L0 13ZM-15 13H15',color,2.5,null,color)}
  </g>;
}
