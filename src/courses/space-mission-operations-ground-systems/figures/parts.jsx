import React from 'react';
import { Arrow, HaloLabel, svgColors as c } from '../../../components/lab/FigureKit.jsx';

export { Arrow, EarthGlyph, svgColors as c } from '../../../components/lab/FigureKit.jsx';

export function Label({ x, y, children, color = c.ink, ...rest }) {
  return (
    <HaloLabel x={x} y={y} fill={color} size={15} {...rest}>
      {children}
    </HaloLabel>
  );
}

export function Line({ d, color = c.axis, width = 2, dash }) {
  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeDasharray={dash}
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  );
}

export function Bar({ x, y, w, h = 17, color = c.primary, opacity = 0.23, dash, hatch = false }) {
  const id = React.useId();
  if (w <= 0 || h <= 0) return null;
  return (
    <>
      {hatch && (
        <pattern id={id} width={8} height={8} patternUnits="userSpaceOnUse">
          <path d="M0 8L8 0" stroke={color} strokeWidth={2} />
        </pattern>
      )}
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        stroke={color}
        strokeWidth={1.8}
        strokeDasharray={dash}
        fill={hatch ? 'url(#' + id + ')' : color}
        fillOpacity={hatch ? 1 : opacity}
      />
    </>
  );
}

export function Dot({ x, y, open = false, r = 5, color = c.primary }) {
  return <circle cx={x} cy={y} r={r} stroke={color} strokeWidth={2.5} fill={open ? c.plot : color} />;
}

export function Span({ x, end, y, children, color = c.ink }) {
  return (
    <>
      <Line d={`M${x} ${y - 5}v10m0 -5H${end}m0 -5v10`} color={color} />
      <Label x={(x + end) / 2} y={y - 12} color={color}>
        {children}
      </Label>
    </>
  );
}

// A single sequence. Times and descriptions sit on opposite sides of the marks.
export function Events({ items, y = 70, width = 400 }) {
  const end = width - 57;
  return (
    <>
      <Arrow x1={26} y1={y} x2={width - 20} y2={y} color={c.axis} head={11} />
      {items.map(([name, time, state], i) => {
        const x = 57 + ((end - 57) * i) / (items.length - 1);
        const color = state === 'open' ? c.accent : state === 'decision' ? c.secondary : c.primary;
        return (
          <g key={i}>
            <Label x={x} y={y - 23}>
              {name}
            </Label>
            {state === 'decision' ? (
              <path d={`M${x} ${y - 10}l10 10-10 10-10 -10Z`} fill={color} />
            ) : (
              <Dot x={x} y={y} open={state === 'open'} r={7} color={color} />
            )}
            <Label x={x} y={y + 34} color={color}>
              {time}
            </Label>
          </g>
        );
      })}
    </>
  );
}

export function Ruler({ width = 400, y, values, x, label, max = values.at(-1) }) {
  return (
    <>
      <Line d={`M${x(values[0])} ${y}H${x(max)}`} />
      {values.map(v => (
        <g key={v}>
          <Line d={`M${x(v)} ${y}v6`} />
          <Label x={x(v)} y={y + 26} size={14} color={c.muted}>
            {v}
          </Label>
        </g>
      ))}
      <Label x={width / 2} y={y + 51}>
        {label}
      </Label>
    </>
  );
}

export function Bars({ rows, max, width = 400, limit, top = 0 }) {
  const size = v => ((width - 48) * v) / max;
  return rows.map(([label, v, color, dash], i) => {
    const y = top + 42 + 65 * i;
    return (
      <g key={i}>
        <Label x={24} y={y - 14} anchor="start">
          {label}
        </Label>
        <Line d={`M24 ${y + 8}H${width - 24}`} color={c.grid} />
        <Bar x={24} y={y} w={size(v)} color={color} dash={dash} />
        {limit != null && <Line d={`M${24 + size(limit)} ${y - 6}v29`} color={c.accent} dash="4 3" width={3} />}
      </g>
    );
  });
}

export function Graph({ width = 400, x, xMax = x.at(-1), y, top, bottom, children }) {
  const scale = (ticks, start, length) => v => start + (length * (v - ticks[0])) / (ticks.at(-1) - ticks[0]);
  const px = scale([x[0], xMax], 51, width - 85),
    py = scale(y, 171, -125);
  return (
    <>
      <Label x={18} y={20} anchor="start">
        {top}
      </Label>
      {y.map(v => (
        <g key={v}>
          <Line d={`M51 ${py(v)}H${width - 34}`} width={1.3} color={c.grid} />
          <Label x={40} y={py(v) + 4} anchor="end" size={14} color={c.muted}>
            {v}
          </Label>
        </g>
      ))}
      <Line d="M51 46V171" />
      <Ruler width={width} y={171} values={x} x={px} max={xMax} label={bottom} />
      {children(px, py)}
    </>
  );
}

export function Craft({ x, y, rotate = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <Line d="M-34 0H34" color={c.ink} />
      {[-34, 14].map(a => (
        <g key={a}>
          <Bar x={a} y={-8} w={20} h={16} />
          <Line d={`M${a + 10} -8v16`} color={c.primary} width={1} />
        </g>
      ))}
      <rect x={-9} y={-11} width={18} height={22} fill={c.plot} stroke={c.ink} strokeWidth={2} />
      <Line d="M-5 12L-8 18H8L5 12" color={c.accent} />
    </g>
  );
}

export function Dish({ x, y, scale = 1, tilt = -32 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <Line d="M-15 23H15M-9 22L0 0L9 22" color={c.ink} width={3} />
      <g transform={`rotate(${tilt})`}>
        <Line d="M-31 -15L0 -30L31 -15" width={1.6} />
        <Line d="M-31 -15Q0 16 31 -15" width={4} color={c.primary} />
        <Dot x={0} y={-30} r={3} color={c.accent} />
      </g>
    </g>
  );
}

export function Desk({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <Bar x={-30} y={-19} w={60} h={36} color={c.ink} opacity={0.05} />
      <Line d="M0 18V26M-13 26H13" color={c.ink} width={3} />
      <Line d="M-24 4h10l6 -12 9 17 7 -11h16" color={c.secondary} />
    </g>
  );
}

export function River({ x = 20, y = 20, w = 360, h = 66 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${w / 360} ${h / 66})`}>
      <rect width={360} height={66} fill={c.secondary} fillOpacity={0.09} />
      <path
        d="M0 30C65 98 75 -28 170 18S250 0 306 14L360 38V54C281 1 237 79 167 42S91 94 0 45Z"
        fill={c.primary}
        opacity={0.24}
      />
      <Line d="M0 37C85 99 81 -26 169 30S248 -4 360 45" color={c.primary} width={5} />
      <Line d="M82 0Q92 25 139 17M288 66Q273 49 280 23" color={c.primary} width={3} />
    </g>
  );
}

export function EventLanes({ lanes }) {
  const rowY = step => 56 + step * 37;
  const lastStep = Math.max(...lanes.map(lane => lane.length - 2));
  const end = rowY(lastStep) + 30;
  return lanes.map(([title, ...events], i) => (
    <g key={title} transform={`translate(${i * 197} 0)`}>
      <Label x={100} y={25}>
        {title}
      </Label>
      <Line d={`M18 53V${end}l-6 -9m6 9l6 -9`} color={i ? c.secondary : c.primary} />
      {events.map(
        (s, k) =>
          s && (
            <g key={s}>
              <Dot x={18} y={rowY(k)} color={i ? c.secondary : c.primary} r={5} />
              <Label x={31} y={rowY(k) + 5} anchor="start">
                {s}
              </Label>
            </g>
          ),
      )}
    </g>
  ));
}
