import React, { useId } from 'react';

export const svgColors = {
  primary: 'var(--chart-blue)',
  accent: 'var(--chart-primary)',
  secondary: 'var(--chart-secondary)',
  warning: 'var(--chart-warning)',
  danger: 'var(--chart-rose)',
  violet: 'var(--chart-violet)',
  cyan: 'var(--chart-cyan)',
  ink: 'var(--text)',
  muted: 'var(--muted)',
  axis: 'var(--chart-axis)',
  grid: 'var(--chart-grid)',
  plot: 'var(--plot)',
  surface: 'var(--surface)',
  surfaceMuted: 'var(--surface-muted)',
  line: 'var(--line)',
};

export function HaloLabel({
  x,
  y,
  anchor = 'middle',
  baseline = 'alphabetic',
  size = 13.5,
  weight = 600,
  mono = false,
  fill = svgColors.ink,
  halo = svgColors.plot,
  strokeWidth = 3.5,
  style,
  children,
  ...rest
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      dominantBaseline={baseline}
      fill={fill}
      fontSize={size}
      fontWeight={weight}
      fontFamily={mono ? 'var(--mono)' : 'var(--font-sans)'}
      style={{
        paintOrder: 'stroke',
        stroke: halo,
        strokeWidth,
        strokeLinejoin: 'round',
        ...style,
      }}
      {...rest}
    >
      {children}
    </text>
  );
}

function arrowHeadPoints(x, y, angleRad, size) {
  const back = size * 0.85;
  const spread = 0.45;
  const x1 = x - back * Math.cos(angleRad - spread);
  const y1 = y - back * Math.sin(angleRad - spread);
  const x2 = x - back * Math.cos(angleRad + spread);
  const y2 = y - back * Math.sin(angleRad + spread);
  return `${x.toFixed(2)},${y.toFixed(2)} ${x1.toFixed(2)},${y1.toFixed(2)} ${x2.toFixed(2)},${y2.toFixed(2)}`;
}

export function Arrow({
  x1,
  y1,
  x2,
  y2,
  color = svgColors.primary,
  width = 2,
  head = 7.5,
  dashed,
  doubleEnded = false,
}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1) return null;
  const angle = Math.atan2(dy, dx);
  const ux = dx / len;
  const uy = dy / len;
  const trim = head * 0.6;
  const startX = doubleEnded ? x1 + ux * trim : x1;
  const startY = doubleEnded ? y1 + uy * trim : y1;
  const endX = x2 - ux * trim;
  const endY = y2 - uy * trim;
  return (
    <g>
      <line
        x1={startX}
        y1={startY}
        x2={endX}
        y2={endY}
        stroke={color}
        strokeWidth={width}
        strokeDasharray={dashed}
        strokeLinecap="round"
      />
      <polygon points={arrowHeadPoints(x2, y2, angle, head)} fill={color} />
      {doubleEnded && <polygon points={arrowHeadPoints(x1, y1, angle + Math.PI, head)} fill={color} />}
    </g>
  );
}

/**
 * Circular arc between startDeg and endDeg (degrees clockwise from +x in SVG space).
 */
export function AngleArc({
  cx,
  cy,
  r,
  startDeg,
  endDeg,
  color = svgColors.warning,
  width = 1.6,
  label,
  labelRadius,
  size = 12,
  mono = true,
}) {
  const s = startDeg * Math.PI / 180;
  const e = endDeg * Math.PI / 180;
  const x1 = cx + r * Math.cos(s);
  const y1 = cy + r * Math.sin(s);
  const x2 = cx + r * Math.cos(e);
  const y2 = cy + r * Math.sin(e);
  const delta = ((endDeg - startDeg) % 360 + 360) % 360;
  const largeArc = delta > 180 ? 1 : 0;
  const sweep = endDeg >= startDeg ? 1 : 0;
  const mid = (startDeg + endDeg) / 2 * Math.PI / 180;
  const lr = labelRadius ?? (r + 12);
  return (
    <g>
      <path
        d={`M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} ${sweep} ${x2.toFixed(2)} ${y2.toFixed(2)}`}
        fill="none"
        stroke={color}
        strokeWidth={width}
      />
      {label && (
        <HaloLabel x={cx + lr * Math.cos(mid)} y={cy + lr * Math.sin(mid) + 4} fill={color} size={size} mono={mono}>
          {label}
        </HaloLabel>
      )}
    </g>
  );
}

export function Dimension({
  x1,
  y1,
  x2,
  y2,
  label,
  offset = 12,
  color = svgColors.muted,
  size = 11.5,
  mono = true,
}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 2) return null;
  const nx = -dy / len;
  const ny = dx / len;
  const ax = x1 + nx * offset;
  const ay = y1 + ny * offset;
  const bx = x2 + nx * offset;
  const by = y2 + ny * offset;
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2;
  return (
    <g>
      <line x1={x1} y1={y1} x2={ax} y2={ay} stroke={color} strokeWidth="1" strokeDasharray="2 2" opacity="0.7" />
      <line x1={x2} y1={y2} x2={bx} y2={by} stroke={color} strokeWidth="1" strokeDasharray="2 2" opacity="0.7" />
      <Arrow x1={ax} y1={ay} x2={bx} y2={by} color={color} width={1.25} head={5.5} doubleEnded />
      {label && (
        <HaloLabel x={mx} y={my - 4} fill={color} size={size} mono={mono}>
          {label}
        </HaloLabel>
      )}
    </g>
  );
}

export function EarthGlyph({ cx, cy, r, sunDir = -1, label = 'Earth', labelSize = r < 24 ? 12.5 : 13.5 }) {
  const clipId = useId();
  const nightX = sunDir < 0 ? cx : cx - r;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={svgColors.surfaceMuted} stroke={svgColors.secondary} strokeWidth="1.8" />
      <clipPath id={clipId}>
        <circle cx={cx} cy={cy} r={r} />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <rect x={nightX} y={cy - r} width={r} height={r * 2} fill={svgColors.ink} opacity="0.09" />
        <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.34} fill="none" stroke={svgColors.secondary} strokeWidth="1" opacity="0.4" />
      </g>
      {label && r >= 16 && (
        <HaloLabel x={cx} y={cy + 4} size={labelSize} weight={650} fill={svgColors.ink} halo={svgColors.surfaceMuted}>
          {label}
        </HaloLabel>
      )}
    </g>
  );
}

export function LegendStrip({ items, x = 16, y = 16, gap = 130, size = 11.5 }) {
  return (
    <g>
      {items.map((item, index) => {
        const ix = x + index * gap;
        const pattern = item.pattern ?? 'solid';
        const col = item.color ?? svgColors.primary;
        return (
          <g key={item.label}>
            {pattern === 'dot' ? (
              <circle cx={ix + 8} cy={y - 3.5} r="4" fill={col} />
            ) : pattern === 'band' ? (
              <rect x={ix} y={y - 8} width="16" height="8" rx="2" fill={col} fillOpacity="0.24" stroke={col} strokeWidth="1" />
            ) : (
              <line
                x1={ix}
                y1={y - 4}
                x2={ix + 18}
                y2={y - 4}
                stroke={col}
                strokeWidth="2.2"
                strokeDasharray={pattern === 'dashed' ? '5 3' : pattern === 'dotted' ? '2 3' : pattern === 'dashdot' ? '6 2 2 2' : undefined}
              />
            )}
            <HaloLabel x={ix + 24} y={y} anchor="start" size={size} weight={550} fill={svgColors.muted}>
              {item.label}
            </HaloLabel>
          </g>
        );
      })}
    </g>
  );
}
