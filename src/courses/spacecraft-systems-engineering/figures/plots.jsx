import React from 'react';
import { c, Label, Line } from './parts.jsx';

// A fixed zero and maximum keep the length comparison valid as a control moves.
export function Bars({ rows, max, limit, y = 0, step = 58 }) {
  return (
    <g transform={`translate(0 ${y})`}>
      {rows.map(([name, amount, label, color = c.primary], i) => (
        <g key={name} transform={`translate(16 ${i * step})`}>
          <Label x={0} y={22} anchor="start">
            {name}
          </Label>
          <Label x={368} y={22} anchor="end">
            {label}
          </Label>
          <rect y="31" width="368" height="16" rx="2" fill={c.axis} opacity=".12" />
          <rect y="31" width={(368 * amount) / max} height="16" rx="2" fill={color} opacity=".84" />
          {limit != null && <Line d={`M${(368 * limit) / max} 27v25`} color={c.ink} width={2.5} dash="4 2" />}
        </g>
      ))}
    </g>
  );
}

// Children get the same coordinate scales as the traces, for measured overlays.
export function Plot({ xt, yt, xTitle, yTitle, lines, children, bottom = 184 }) {
  const x = v => 62 + ((v - xt[0]) * 304) / (xt.at(-1) - xt[0]);
  const y = v => bottom - ((v - yt[0]) * (bottom - 49)) / (yt.at(-1) - yt[0]);
  return (
    <>
      <Label x={62} y={23} anchor="start">
        {yTitle}
      </Label>
      {yt.map(t => (
        <g key={t}>
          <Line d={`M62 ${y(t)}H366`} color={c.grid} />
          <Label x={53} y={y(t) + 5} anchor="end">
            {t}
          </Label>
        </g>
      ))}
      {xt.map(t => (
        <g key={t}>
          <Line d={`M${x(t)} ${bottom}v6`} />
          <Label x={x(t)} y={bottom + 29}>
            {t}
          </Label>
        </g>
      ))}
      <Line d={`M62 49V${bottom}H366`} />
      {lines.map(([points, color = c.primary, dash], i) => (
        <Line key={i} d={'M' + points.map(([a, b]) => [x(a), y(b)].join(' ')).join('L')} width={3} color={color} dash={dash} />
      ))}
      {children?.(x, y)}
      <Label x={214} y={bottom + 54}>
        {xTitle}
      </Label>
    </>
  );
}

export function Key({ x = 18, y, color = c.primary, dash, children }) {
  return (
    <>
      <Line d={`M${x} ${y - 5}h28`} color={color} width={3} dash={dash} />
      <Label x={x + 36} y={y} anchor="start">
        {children}
      </Label>
    </>
  );
}

export function Box({ x, y, w, h, color = c.axis, children, dash }) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="3"
        fill={color}
        fillOpacity=".1"
        stroke={color}
        strokeWidth="2"
        strokeDasharray={dash}
      />
      {children && (
        <Label x={x + w / 2} y={y + h / 2 + 5}>
          {children}
        </Label>
      )}
    </g>
  );
}

export function Dot({ x, y, color = c.primary }) {
  return <circle cx={x} cy={y} r="5" fill={c.plot} stroke={color} strokeWidth="3" />;
}

export const curve = (start, end, fn, steps = 80) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const t = start + (i * (end - start)) / steps;
    return [t, fn(t)];
  });
