import React from 'react';
import { Arrow, HaloLabel, svgColors as c } from '../../../components/lab/FigureKit.jsx';

export { Arrow, c };

export function Label(props) {
  return <HaloLabel size={16} weight={650} {...props} />;
}

export function Line({ from, to, color = c.axis, width = 1.6, dash }) {
  return <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={color} strokeWidth={width} strokeDasharray={dash} />;
}

export function Dot({ at: [x, y], color = c.primary, r = 5, surface = c.plot }) {
  return <circle cx={x} cy={y} r={r} fill={color} stroke={surface} strokeWidth="1.6" />;
}

export function Craft({ at: [x, y], turn = 0 }) {
  return (
    <g transform={`translate(` + x + ' ' + y + ') rotate(' + turn + ')'} stroke={c.primary} strokeWidth="1.8">
      <path d="M-16 0H16" />
      <path d="M-20 -5H-9V5H-20Z M9 -5H20V5H9Z" fill={c.primary} fillOpacity=".24" />
      <path d="M-14.5 -5V5M14.5 -5V5" strokeWidth="1.2" />
      <rect x="-6" y="-7" width="12" height="14" rx="2" fill={c.surface} />
      <circle r="2.5" fill={c.primary} stroke="none" />
    </g>
  );
}

export function Station({ x, y, color = c.secondary }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={color} strokeWidth="2.6" fill="none">
      <path d="M-10 17L0 0L10 17M0 0V17M-15 18H15" />
      <ellipse rx="12" ry="4" fill={c.plot} />
    </g>
  );
}

export function Ruler({ x, ticks, y, label, format = String }) {
  return (
    <>
      <Line from={[x(ticks[0]), y]} to={[x(ticks.at(-1)), y]} />
      {ticks.map((t) => (
        <g key={t}>
          <Line from={[x(t), y - 5]} to={[x(t), y + 5]} />
          <Label x={x(t)} y={y + 25}>
            {format(t)}
          </Label>
        </g>
      ))}
      {label && (
        <Label x={(x(ticks[0]) + x(ticks.at(-1))) / 2} y={y + 51}>
          {label}
        </Label>
      )}
    </>
  );
}

export function Span({ x1, x2, y, color = c.muted }) {
  return <path d={`M${x1} ${y}H${x2}m0 -6v12M${x1} ${y - 6}v12`} stroke={color} fill="none" strokeWidth="1.8" />;
}

export function Sticks({ rows, ticks, unit, digits = 0, left = 119, right = 306, gap = 36, top = 27, signed = true }) {
  const x = (v) => left + ((right - left) * (v - ticks[0])) / (ticks.at(-1) - ticks[0]);
  const end = top + gap * rows.length;
  return (
    <>
      <Line from={[x(0), top - 14]} to={[x(0), end]} />
      {rows.map(([name, v, color = c.primary], i) => {
        const y = top + gap * i;
        const value = Number(v.toFixed(digits));
        return (
          <g key={name}>
            <Label x={left - 12} y={y + 5} anchor="end">
              {name}
            </Label>
            <Line from={[x(0), y]} to={[x(v), y]} width={5} color={color} />
            <Dot at={[x(v), y]} color={color} r={6} />
            <Label x={390} y={y + 5} anchor="end">
              {signed && value > 0 ? '+' : ''}
              {value.toFixed(digits)}
            </Label>
          </g>
        );
      })}
      <Ruler x={x} y={end} ticks={ticks} label={unit} />
    </>
  );
}
