import React from 'react';
import { Arrow, HaloLabel, svgColors as c } from '../../../components/lab/FigureKit.jsx';
import { twoClusterMesh } from '../labs/fixtures.js';
import { chain, row } from '../labs/cases.js';

export const blue = c.primary,
  teal = c.secondary,
  orange = c.accent,
  grey = c.muted,
  ink = c.ink;
export const label = (x, y, text, fill = ink, anchor = 'middle') => (
  <HaloLabel x={x} y={y} baseline="middle" anchor={anchor} fill={fill} size={15}>
    {text}
  </HaloLabel>
);
export const line = ([x1, y1], [x2, y2], stroke = grey, dash = false, width = 2) => (
  <line {...{ x1, y1, x2, y2, stroke }} strokeWidth={width} strokeDasharray={dash ? '5 4' : undefined} />
);
export const arrow = ([x1, y1], [x2, y2], color = blue, dash = false) => (
  <Arrow {...{ x1, y1, x2, y2, color }} head={11} width={2.4} dashed={dash ? '5 4' : undefined} />
);
export const dot = (cx, cy, fill = orange, r = 5) => (
  <circle {...{ cx, cy, fill, r }} stroke={c.plot} strokeWidth="1.2" />
);
export function pair(fn) {
  return [0, 1].map((i) => (
    <g key={i} transform={'translate(' + i * 200 + ' 0)'}>
      {fn(i)}
    </g>
  ));
}

function Link({ a, b, r, directed, tone, dashed, bold, bend = 0, text, dx = 0, dy = -14 }) {
  const [x, y] = a,
    [u, v] = b;
  const d = Math.hypot(x - u, y - v);
  const mx = (x + u) / 2 - (bend * (v - y)) / d,
    my = (y + v) / 2 + (bend * (u - x)) / d;
  const shift = (px, py, amount) => {
    const ratio = amount / Math.hypot(mx - px, my - py);
    return [px + ratio * (mx - px), py + ratio * (my - py)];
  };
  const start = shift(x, y, r),
    end = shift(u, v, r);
  return (
    <>
      {bend ? (
        <>
          <path
            d={'M' + start + ' Q' + [mx, my] + ' ' + end}
            stroke={tone}
            fill="none"
            strokeWidth={bold ? 4 : 2.2}
            strokeDasharray={dashed ? '5 4' : undefined}
          />
          {directed && arrow(shift(u, v, r + 11), end, tone)}
        </>
      ) : directed ? (
        arrow(start, end, tone, dashed)
      ) : (
        line(start, end, tone, dashed, bold ? 5 : 2.2)
      )}
      {text != null && label((x + 2 * mx + u) / 4 + dx, (y + 2 * my + v) / 4 + dy, text)}
    </>
  );
}

export function Net({
  pos,
  edges,
  directed = false,
  r = 16,
  marks = {},
  rings = [],
  squares = [],
  diamonds = [],
  colours = {},
  style = () => ({}),
  ghost = [],
}) {
  return (
    <>
      {edges.map(([u, v], i) => (
        <Link key={i} a={pos[u]} b={pos[v]} tone={grey} {...{ r, directed }} {...style(u, v, i)} />
      ))}
      {Object.entries(pos).map(([v, [x, y]]) => {
        const tint = colours[v] ?? (ghost.includes(v) ? grey : blue);
        const attrs = {
          fill: c.plot,
          stroke: tint,
          strokeWidth: 2.3,
          strokeDasharray: ghost.includes(v) ? '4 3' : undefined,
        };
        const shape = diamonds.includes(v) ? (
          <rect
            x={x - r * 0.82}
            y={y - r * 0.82}
            width={r * 1.64}
            height={r * 1.64}
            rx="2"
            transform={`rotate(45 ${x} ${y})`}
            {...attrs}
          />
        ) : squares.includes(v) ? (
          <rect x={x - r} y={y - r} width={r * 2} height={r * 2} rx="3" {...attrs} />
        ) : (
          <circle cx={x} cy={y} r={r} {...attrs} />
        );
        return (
          <g key={v}>
            {rings.includes(v) && <circle cx={x} cy={y} r={r + 6} fill="none" stroke={orange} strokeWidth="2.5" />}
            {shape}
            {React.cloneElement(shape, { stroke: 'none', fill: tint, fillOpacity: 0.12 })}
            <HaloLabel x={x} y={y} size={15} weight={700} baseline="middle" strokeWidth={0}>
              {marks[v] ?? v}
            </HaloLabel>
            {ghost.includes(v) && (
              <g stroke={orange} strokeWidth={2.5} transform={`translate(${x + r} ${y - r})`}>
                <path d="M-5 -5L5 5M-5 5L5 -5" />
              </g>
            )}
          </g>
        );
      })}
    </>
  );
}

export function Path({ nodes = 'ABC', y = 72, x0 = 44, x1 = 356, values, edges = chain(nodes), ...rest }) {
  const pos = row(nodes, y, x0, x1);
  return (
    <>
      <Net {...{ pos, edges }} {...rest} />
      {values && Object.values(pos).map(([x], i) => <g key={i}>{label(x, y + 39, values[i])}</g>)}
    </>
  );
}
export const meshPos = {
  A: [28, 110],
  B: [80, 55],
  C: [80, 165],
  D: [139, 110],
  E: [261, 110],
  F: [320, 55],
  G: [320, 165],
  H: [372, 110],
};
export function Mesh({ remove, cut = false, values, ...rest }) {
  const edges = twoClusterMesh.edges.filter(
    ([a, b]) => a !== remove && b !== remove && (!cut || a !== 'D' || b !== 'E'),
  );
  return (
    <>
      <Net pos={meshPos} edges={edges} ghost={remove ? [remove] : []} {...rest} />
      {values &&
        Object.entries(meshPos).map(([v, [x, y]]) => <g key={v}>{label(x, y + (y > 120 ? 35 : -35), values[v])}</g>)}
    </>
  );
}

export function Matrix({ rows, x, y, columns, names, activeRow, activeColumn, step = 28 }) {
  return (
    <>
      {columns.map((v, j) => (
        <g key={j}>{label(x + j * step, y - step, v)}</g>
      ))}
      {rows.map((row, i) => (
        <g key={i}>
          {label(x - step, y + i * step, names[i])}
          {row.map((v, j) => {
            const active = activeRow === i || activeColumn === j;
            return (
              <g key={j}>
                <rect
                  x={x + j * step - step / 2}
                  y={y + i * step - step / 2}
                  width={step}
                  height={step}
                  stroke={c.grid}
                  fill={active ? orange : blue}
                  fillOpacity={active ? (v ? 0.32 : 0.12) : 0.035}
                />
                {label(x + j * step, y + i * step, v, ink)}
              </g>
            );
          })}
        </g>
      ))}
    </>
  );
}

export function Plot({ curves, xmax, ymax, ymin = 0, ticks, levels, unit, xUnit, children }) {
  const x = (v) => 62 + (304 * v) / xmax,
    y = (v) => 190 - (140 * (v - ymin)) / (ymax - ymin);
  return (
    <>
      {label(62, 20, unit, ink, 'start')}
      {label(366, 240, xUnit, ink, 'end')}
      {levels.map((v) => (
        <g key={v}>
          {line([62, y(v)], [366, y(v)], c.grid, false, 1.4)}
          {label(51, y(v), v, ink, 'end')}
        </g>
      ))}
      {ticks.map((v) => (
        <g key={v}>
          {line([x(v), 190], [x(v), 195])}
          {label(x(v), 209, v)}
        </g>
      ))}
      {line([62, 50], [62, 190])}
      {line([62, y(0)], [366, y(0)])}
      {curves.map((points, i) => (
        <polyline
          key={i}
          points={points.map(([a, b]) => [x(a), y(b)].join(',')).join(' ')}
          fill="none"
          stroke={[blue, teal][i]}
          strokeDasharray={i ? '6 4' : undefined}
          strokeWidth={3}
        />
      ))}
      {children?.(x, y)}
    </>
  );
}
