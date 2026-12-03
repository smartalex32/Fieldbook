import React, { useId, useRef } from 'react';
import { COLOR } from './palette.js';
import { clamp } from './numeric.js';
import { fmtTick, niceTicks, logTicks, makeScale } from './plot-math.js';
import { useElementWidth } from './useElementWidth.js';

export function Tag({ x, y, children, color = COLOR.ink, anchor = 'start', size = 11, weight }) {
  return (
    <text
      x={x}
      y={y}
      fill={color}
      fontSize={size}
      fontWeight={weight}
      textAnchor={anchor}
      paintOrder="stroke"
      stroke={COLOR.halo}
      strokeWidth="3"
      strokeLinejoin="round"
      style={{ fontFamily: 'var(--mono, ui-monospace, monospace)' }}
    >
      {children}
    </text>
  );
}

/**
 * Responsive axes. `children(ctx)` renders data (clipped to the plot area);
 * `overlay(ctx)` renders annotations that may extend past the frame.
 * ctx = { fx, fy, w, h, W, H, small }.
 */
export function Plot({
  xDomain,
  yDomain,
  xScale = 'linear',
  yScale = 'linear',
  xTicks,
  yTicks,
  xFormat = fmtTick,
  yFormat = fmtTick,
  xLabel,
  yLabel,
  aspect = 0.5,
  minHeight = 210,
  maxHeight = 400,
  title,
  desc,
  children,
  overlay,
}) {
  const ref = useRef(null);
  const W = useElementWidth(ref);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const small = W < 480;
  const m = { l: small ? 48 : 60, r: small ? 10 : 18, t: 10, b: small ? 46 : 52 };
  const H = Math.round(clamp(W * aspect, minHeight, maxHeight));
  const w = Math.max(60, W - m.l - m.r);
  const h = Math.max(60, H - m.t - m.b);
  const fx = makeScale(xDomain, [0, w], xScale);
  const fy = makeScale(yDomain, [h, 0], yScale);
  const xt = xTicks || (xScale === 'log' ? logTicks(xDomain[0], xDomain[1], small) : niceTicks(xDomain[0], xDomain[1], small ? 4 : 7));
  const yt = yTicks || (yScale === 'log' ? logTicks(yDomain[0], yDomain[1], small) : niceTicks(yDomain[0], yDomain[1], small ? 4 : 6));
  const ctx = { fx, fy, w, h, W, H, small };
  const font = { fontFamily: 'var(--mono, ui-monospace, monospace)' };
  return (
    <div className="lab-plot" ref={ref}>
      <svg className="lab-svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={`${uid}t ${uid}d`}>
        <title id={`${uid}t`}>{title}</title>
        <desc id={`${uid}d`}>{desc}</desc>
        <defs>
          <clipPath id={`${uid}c`}>
            <rect x="-1" y="-1" width={w + 2} height={h + 2} />
          </clipPath>
        </defs>
        <g transform={`translate(${m.l},${m.t})`}>
          <rect width={w} height={h} fill={COLOR.plot} rx="3" />
          {xt.map((t) => (
            <line key={`gx${t}`} x1={fx(t)} x2={fx(t)} y1="0" y2={h} stroke={COLOR.grid} />
          ))}
          {yt.map((t) => (
            <line key={`gy${t}`} x1="0" x2={w} y1={fy(t)} y2={fy(t)} stroke={COLOR.grid} />
          ))}
          <g clipPath={`url(#${uid}c)`}>{children ? children(ctx) : null}</g>
          <rect width={w} height={h} fill="none" stroke={COLOR.axis} rx="3" />
          {xt.map((t) => (
            <text key={`tx${t}`} x={fx(t)} y={h + 16} fill={COLOR.muted} fontSize="11" textAnchor="middle" style={font}>
              {xFormat(t)}
            </text>
          ))}
          {yt.map((t) => (
            <text key={`ty${t}`} x="-8" y={fy(t) + 4} fill={COLOR.muted} fontSize="11" textAnchor="end" style={font}>
              {yFormat(t)}
            </text>
          ))}
          {xLabel ? (
            <text x={w / 2} y={h + (small ? 38 : 42)} fill={COLOR.ink} fontSize="12" textAnchor="middle" style={font}>
              {xLabel}
            </text>
          ) : null}
          {yLabel ? (
            <text transform={`translate(${-m.l + 13},${h / 2}) rotate(-90)`} fill={COLOR.ink} fontSize="12" textAnchor="middle" style={font}>
              {yLabel}
            </text>
          ) : null}
          {overlay ? overlay(ctx) : null}
        </g>
      </svg>
    </div>
  );
}
