import React from 'react';
import { Curve, FigurePlot, samples } from '../../../components/lab/FigurePlot.jsx';
import { c, Dot, Line, Mark, Slab } from './parts.jsx';

// Shared fixed axes. The selected point stays on the same scale at both limits.
export function Graph({ width = 400, x, y, bottom, top, line, at = [], children, color = c.primary }) {
  const values = ticks => ticks.map(tick => (Array.isArray(tick) ? tick[0] : tick));
  const domain = ticks => [values(ticks)[0], values(ticks).at(-1)];
  // Let long labels extend inwards from the origin, clear of the bottom y tick.
  const first = Array.isArray(x[0]) ? x[0][1] : String(x[0]).replace('-', '−');
  const inset = first.length > 1;
  const points = typeof line === 'function' ? samples(line, ...domain(x), 160) : line;
  return (
    <FigurePlot
      x={53}
      y={37}
      w={width - 81}
      h={130}
      xDomain={domain(x)}
      yDomain={domain(y)}
      xTicks={inset ? x.slice(1) : x}
      yTicks={y}
      xLabel={bottom}
    >
      {(px, py) => (
        <>
          <Mark x={22} y={20} size={14} anchor="start">
            {top}
          </Mark>
          {inset && (
            <Mark
              x={px(domain(x)[0]) - 2}
              y={py(domain(y)[0]) + 20}
              anchor="start"
              size={13}
              weight={500}
              fill={c.muted}
              mono
            >
              {first}
            </Mark>
          )}
          {children?.(px, py)}
          {points && <Curve points={points} px={px} py={py} tone={color} width={2.8} />}
          {at.map(point => {
            const [a, b] = Array.isArray(point) ? point : [point, line(point)];
            return (
              <g key={a}>
                <Line d={`M${px(a)} ${py(b)}V${py(domain(y)[0])}`} dash="4 4" color={c.secondary} />
                <Dot x={px(a)} y={py(b)} color={color} />
              </g>
            );
          })}
        </>
      )}
    </FigurePlot>
  );
}

// Each row uses the same zero and maximum, even when the reading changes.
export function Bars({ rows, max, limit, units, width = 400 }) {
  const length = v => ((width - 48) * v) / max;
  return (
    <>
      <Mark x={24} y={21} anchor="start">
        {units}
      </Mark>
      {rows.map(([name, value, label, color = c.primary], i) => {
        const y = 58 + i * 64;
        return (
          <g key={name}>
            <Mark x={24} y={y - 8} anchor="start">
              {name}
            </Mark>
            <Mark x={width - 24} y={y - 8} anchor="end" fill={color}>
              {label ?? value}
            </Mark>
            <Line d={`M24 ${y + 9}H${width - 24}`} color={c.grid} width={3} />
            {value > 0 && <Slab x={24} y={y} w={length(value)} h={18} color={color} opacity={0.32} />}
            {limit != null && (
              <Line d={`M${24 + length(limit)} ${y - 3}v24`} dash="5 3" color={c.warning} width={3} />
            )}
          </g>
        );
      })}
    </>
  );
}
