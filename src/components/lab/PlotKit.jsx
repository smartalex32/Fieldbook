import React, { useEffect, useRef, useState } from 'react';
import './plot-kit.css';

const fixed = (value, digits = 1) => value.toFixed(digits);
const color = {
  lime: 'var(--chart-primary, var(--accent))',
  teal: 'var(--chart-secondary, var(--green))',
  amber: 'var(--chart-warning, var(--warm))',
  muted: 'var(--muted)',
  blue: 'var(--chart-blue, #6488d1)',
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
  return <dl className="lab-metrics extra-metrics">
    {items.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
  </dl>;
}

function Legend({ items }) {
  return <div className="extra-legend">
    {items.map(([name, tone]) => <span key={name}><i style={{ background: tone }} />{name}</span>)}
  </div>;
}

const compactPlotWidth = 500;

function Axes({ label, xLabel, yLabel, xTicks, compactXTicks, yTicks, xDomain, yDomain, square = false, responsive = false, children }) {
  const figure = useRef(null);
  const adaptive = responsive && !square;
  const [compact, setCompact] = useState(adaptive);
  useEffect(() => {
    if (!adaptive) return;
    const observer = new ResizeObserver(([entry]) => setCompact(entry.contentRect.width < compactPlotWidth));
    observer.observe(figure.current);
    return () => observer.disconnect();
  }, [adaptive]);
  const narrow = adaptive && compact;
  const left = adaptive ? 66 : 52;
  const right = square ? 260 : narrow ? 330 : 604;
  const top = 22;
  const bottom = 230;
  const yTitleX = adaptive ? 24 : 14;
  const horizontalTicks = narrow
    ? compactXTicks ?? xTicks.filter((_, index) =>
      xTicks.length <= 5 || (index % 2 === 0 && index < xTicks.length - 2) || index === xTicks.length - 1,
    )
    : xTicks;
  const x = value => left + (value - xDomain[0]) * (right - left) / (xDomain[1] - xDomain[0]);
  const y = value => bottom - (value - yDomain[0]) * (bottom - top) / (yDomain[1] - yDomain[0]);
  const layout = square ? ' square-plot' : narrow ? ' compact-axes' : adaptive ? ' wide-axes' : '';
  return <figure ref={figure} className={'lab-figure extra-plot' + layout}>
    <svg viewBox={`0 0 ${right + (square ? 22 : 19)} 282`} role="img" aria-label={label}>
      {yTicks.map(tick => <g key={tick}><line className="gridline" x1={left} x2={right} y1={y(tick)} y2={y(tick)} />
        <text x={left - 7} y={y(tick) + 4} textAnchor="end">{tick}</text></g>)}
      {horizontalTicks.map(tick => <g key={tick}><line className="gridline" x1={x(tick)} x2={x(tick)} y1={top} y2={bottom} />
        <text x={x(tick)} y={bottom + 18} textAnchor="middle">{tick}</text></g>)}
      <path className="axisline" d={`M${left} ${top}V${bottom}H${right}`} />
      <text className="axis-title" x={(left + right) / 2} y={270} textAnchor="middle">{xLabel}</text>
      <text className="axis-title" x={yTitleX} y={(top + bottom) / 2} textAnchor="middle"
            transform={`rotate(-90 ${yTitleX} ${(top + bottom) / 2})`}>{yLabel}</text>
      {children(x, y, top, bottom)}
    </svg>
  </figure>;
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
  return <figure className="extra-raster">
    <canvas ref={ref} width={width} height={height} role="img" aria-label={label} />
    {children}
  </figure>;
}

function Colorbar({ palette, labels }) {
  return <div className="extra-scale">
    <span style={{ background: 'linear-gradient(90deg,' + palette.map(rgb => `rgb(${rgb.join(',')})`).join(',') + ')' }} />
    <div>{labels.map(label => <span key={label}>{label}</span>)}</div>
  </div>;
}

export { Axes, Legend, Metrics, Slider, Raster, Colorbar, color, fixed, interpolatePalette };
