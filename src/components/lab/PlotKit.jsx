import React, { useEffect, useRef, useState } from 'react';
import './plot-kit.css';

const fixed = (value, digits = 1) => value.toFixed(digits);
const color = {
  lime: 'var(--chart-primary, var(--accent))',
  teal: 'var(--chart-secondary, var(--green))',
  amber: 'var(--chart-warning, var(--warm))',
  muted: 'var(--muted)',
  blue: 'var(--chart-blue, #6488d1)',
  rose: 'var(--chart-rose, var(--danger))',
};

function Slider({ name, value, min, max, step = 1, format = String, onChange }) {
  const formattedValue = format(value);
  return (
    <label className="lab-control extra-control">
      <span>{name}<output>{formattedValue}</output></span>
      <input
        type="range"
        aria-label={name}
        aria-valuetext={formattedValue}
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={event => onChange(Number(event.target.value))}
      />
    </label>
  );
}

function Metrics({ items }) {
  return (
    <dl className="lab-metrics extra-metrics">
      {items.map(([name, value, tone]) => (
        <div key={name} data-tone={tone}>
          <dt>{name}</dt>
          <dd data-tone={tone}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function LegendSwatch({ tone, pattern }) {
  if (!pattern) return <i style={{ background: tone }} />;
  if (pattern === 'marker' || pattern === 'dot') {
    return (
      <svg className="extra-legend-swatch" width="16" height="10" viewBox="0 0 16 10" aria-hidden="true">
        <circle cx="8" cy="5" r="3.5" fill={tone} />
      </svg>
    );
  }
  if (pattern === 'square' || pattern === 'triangle' || pattern === 'cross') {
    return (
      <svg className="extra-legend-swatch" width="16" height="12" viewBox="0 0 16 12" aria-hidden="true">
        {pattern === 'cross'
          ? <path d="M4 2L12 10M12 2L4 10" fill="none" stroke={tone} strokeWidth="2.2" />
          : <path d={pattern === 'square' ? 'M4 2H12V10H4Z' : 'M8 1L13 11H3Z'} fill={tone} />}
      </svg>
    );
  }
  if (pattern === 'open' || pattern === 'diamond') {
    return (
      <svg className="extra-legend-swatch" width="16" height="12" viewBox="0 0 16 12" aria-hidden="true">
        {pattern === 'open'
          ? <circle cx="8" cy="6" r="4" fill="none" stroke={tone} strokeWidth="2" />
          : <path d="M8 1L13 6L8 11L3 6Z" fill="none" stroke={tone} strokeWidth="2" />}
      </svg>
    );
  }
  if (pattern === 'band') {
    return (
      <svg className="extra-legend-swatch" width="18" height="10" viewBox="0 0 18 10" aria-hidden="true">
        <rect x="1" y="1.5" width="16" height="7" rx="2" fill={tone} fillOpacity="0.24" stroke={tone} strokeWidth="1" />
      </svg>
    );
  }
  const dash = pattern === 'dashed' ? '5 3' : pattern === 'dotted' ? '2 2.5' : pattern === 'dashdot' ? '6 2 2 2' : undefined;
  return (
    <svg className="extra-legend-swatch" width="20" height="10" viewBox="0 0 20 10" aria-hidden="true">
      <line x1="1" y1="5" x2="19" y2="5" stroke={tone} strokeWidth="2.2" strokeDasharray={dash} strokeLinecap="round" />
    </svg>
  );
}

function Legend({ items }) {
  return (
    <div className="extra-legend">
      {items.map(([name, tone, pattern]) => (
        <span key={name}>
          <LegendSwatch tone={tone} pattern={pattern} />
          {name}
        </span>
      ))}
    </div>
  );
}

const compactPlotWidth = 500;

function filterNonOverlappingTicks(ticks, pos, charWidth, minGap = 6) {
  if (ticks.length <= 2) return ticks;
  const kept = [];
  let prevRight = -Infinity;
  for (let i = 0; i < ticks.length; i++) {
    const tick = ticks[i];
    const center = pos(tick);
    const halfW = Math.max(8, String(tick).length * charWidth * 0.5);
    if (center - halfW >= prevRight + minGap) {
      kept.push(tick);
      prevRight = center + halfW;
    }
  }
  return kept;
}

function filterVerticalTicks(ticks, yPos, minGap = 13) {
  if (ticks.length <= 2) return ticks;
  const sorted = [...ticks].sort((a, b) => yPos(a) - yPos(b));
  const kept = [];
  let prevY = -Infinity;
  for (const tick of sorted) {
    const py = yPos(tick);
    if (py - prevY >= minGap) {
      kept.push(tick);
      prevY = py;
    }
  }
  return kept;
}

function Axes({
  label,
  xLabel,
  yLabel,
  xTicks,
  compactXTicks,
  yTicks,
  xDomain,
  yDomain,
  square = false,
  responsive = false,
  fitContainer = false,
  height = 282,
  topBand = 22,
  yUnit,
  children,
}) {
  const figure = useRef(null);
  const adaptive = responsive && !square;
  const observe = adaptive || fitContainer;
  const [measuredWidth, setMeasuredWidth] = useState(fitContainer ? 560 : 480);

  useEffect(() => {
    if (!observe || !figure.current) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) setMeasuredWidth(entry.contentRect.width);
    });
    observer.observe(figure.current);
    return () => observer.disconnect();
  }, [observe]);

  const narrow = fitContainer ? measuredWidth < compactPlotWidth : adaptive && measuredWidth < compactPlotWidth;
  const charW = fitContainer ? 6.8 : narrow ? 9.4 : adaptive ? 8.6 : 7.0;
  const maxYChars = Math.max(2, ...yTicks.map(t => String(t).length));
  const top = yUnit ? Math.max(topBand, 32) : topBand;
  const xSpan = xDomain[1] - xDomain[0] || 1;
  const ySpan = yDomain[1] - yDomain[0] || 1;

  let left;
  let right;
  let bottom;
  let viewW;
  let viewH = height;
  let yTitleX;

  if (fitContainer) {
    viewW = Math.max(270, Math.round(measuredWidth));
    const gutterLeft = yUnit ? Math.max(40, Math.ceil(14 + maxYChars * charW)) : Math.max(52, Math.ceil(28 + maxYChars * charW));
    const rawCandidate = narrow
      ? (compactXTicks ?? xTicks.filter((_, i) => xTicks.length <= 5 || (i % 2 === 0 && i < xTicks.length - 2) || i === xTicks.length - 1))
      : xTicks;
    const lastXChars = String(rawCandidate.at(-1) ?? '').length;
    const rightPad = Math.max(18, Math.ceil(lastXChars * charW * 0.55) + 8);
    if (square) {
      viewH = Math.min(380, Math.max(252, Math.round(viewW * 0.72)));
      const availW = Math.max(120, viewW - rightPad - gutterLeft);
      const availH = Math.max(120, viewH - 52 - top);
      const side = Math.min(availW, availH);
      left = Math.round(gutterLeft + (availW - side) / 2);
      right = Math.round(left + side);
      bottom = Math.round(top + side);
      yTitleX = Math.max(14, left - maxYChars * charW - 18);
    } else {
      left = gutterLeft;
      right = viewW - rightPad;
      bottom = viewH - 52;
      yTitleX = 14;
    }
  } else {
    left = Math.max(adaptive ? 68 : 54, Math.ceil((adaptive ? 34 : 26) + maxYChars * charW));
    yTitleX = adaptive ? 17 : 13;
    const rawCandidate = narrow
      ? (compactXTicks ?? xTicks.filter((_, i) => xTicks.length <= 5 || (i % 2 === 0 && i < xTicks.length - 2) || i === xTicks.length - 1))
      : xTicks;
    const lastXChars = String(rawCandidate.at(-1) ?? '').length;
    const rightPad = Math.max(square ? 22 : 20, Math.ceil(lastXChars * (narrow ? 6.2 : 5.4)) + 8);
    right = square ? Math.max(260, left + 196) : narrow ? 330 : 604;
    bottom = square ? Math.min(230, top + (right - left)) : 230;
    viewW = right + rightPad;
  }

  const x = value => left + (value - xDomain[0]) * (right - left) / xSpan;
  const y = value => bottom - (value - yDomain[0]) * (bottom - top) / ySpan;

  const baseXTicks = narrow
    ? (compactXTicks ?? xTicks.filter((_, i) =>
      xTicks.length <= 5 || (i % 2 === 0 && i < xTicks.length - 2) || i === xTicks.length - 1,
    ))
    : xTicks;
  const horizontalTicks = filterNonOverlappingTicks(baseXTicks, x, charW, 6);
  const verticalTicks = filterVerticalTicks(yTicks, y, fitContainer ? 14 : 15);
  const yAxisFontSize = !fitContainer && !yUnit && yLabel && yLabel.length > 25 ? (narrow ? 12 : 10) : undefined;
  const xAxisTitleY = fitContainer ? viewH - 12 : 270;

  const layout = fitContainer
    ? (square ? ' fit-axes square-plot' : ' fit-axes')
    : square ? ' square-plot' : narrow ? ' compact-axes' : adaptive ? ' wide-axes' : '';

  return (
    <figure ref={figure} className={'lab-figure extra-plot' + layout}>
      <svg viewBox={`0 0 ${viewW} ${viewH}`} role="img" aria-label={label}>
        {verticalTicks.map(tick => (
          <g key={tick}>
            <line className="gridline" x1={left} x2={right} y1={y(tick)} y2={y(tick)} />
            <text x={left - 7} y={y(tick) + 4} textAnchor="end">{tick}</text>
          </g>
        ))}
        {horizontalTicks.map((tick, idx) => {
          const px = x(tick);
          const estHalf = String(tick).length * charW * 0.5;
          const nearLeftEdge = px - estHalf < left;
          const nearRightEdge = px + estHalf > viewW - 4;
          const anchor = nearLeftEdge && idx === 0 ? 'start' : nearRightEdge && idx === horizontalTicks.length - 1 ? 'end' : 'middle';
          const textX = anchor === 'start' ? Math.max(left + 2, px) : anchor === 'end' ? Math.min(viewW - 4, px) : px;
          return (
            <g key={tick}>
              <line className="gridline" x1={px} x2={px} y1={top} y2={bottom} />
              <text x={textX} y={bottom + 18} textAnchor={anchor}>{tick}</text>
            </g>
          );
        })}
        <path className="axisline" d={`M${left} ${top}V${bottom}H${right}`} />
        <text className="axis-title" x={(left + right) / 2} y={xAxisTitleY} textAnchor="middle">{xLabel}</text>
        {yUnit ? (
          <text className="axis-title axis-unit" x={left} y={top - 10} textAnchor="start">{yUnit}</text>
        ) : (
          <text
            className="axis-title"
            x={yTitleX}
            y={(top + bottom) / 2}
            textAnchor="middle"
            style={yAxisFontSize ? { fontSize: yAxisFontSize } : undefined}
            transform={`rotate(-90 ${yTitleX} ${(top + bottom) / 2})`}
          >
            {yLabel}
          </text>
        )}
        {children(x, y, top, bottom, left, right)}
      </svg>
    </figure>
  );
}

function interpolatePalette(palette, value) {
  const index = Math.min(1, Math.max(0, value)) * (palette.length - 1);
  const first = Math.floor(index);
  const second = Math.min(first + 1, palette.length - 1);
  return palette[first].map((channel, i) => channel + (palette[second][i] - channel) * (index - first));
}

function Raster({ width, height, label, draw, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const context = ref.current.getContext('2d');
    if (!context) return;
    const frame = context.createImageData(width, height);
    for (let row = 0; row < height; row++) {
      for (let col = 0; col < width; col++) {
        const offset = (row * width + col) * 4;
        const [red, green, blue] = draw(col, row);
        frame.data[offset] = red;
        frame.data[offset + 1] = green;
        frame.data[offset + 2] = blue;
        frame.data[offset + 3] = 255;
      }
    }
    context.putImageData(frame, 0, 0);
  }, [draw, width, height]);
  return (
    <figure className="extra-raster">
      <canvas ref={ref} width={width} height={height} role="img" aria-label={label} />
      {children}
    </figure>
  );
}

function Colorbar({ palette, labels }) {
  return (
    <div className="extra-scale">
      <span style={{ background: 'linear-gradient(90deg,' + palette.map(rgb => `rgb(${rgb.join(',')})`).join(',') + ')' }} />
      <div>{labels.map(label => <span key={label}>{label}</span>)}</div>
    </div>
  );
}

export { Axes, Legend, Metrics, Slider, Raster, Colorbar, color, fixed, interpolatePalette };
