import React, { useId } from 'react';
import { Axes, Colorbar, Legend, Metrics, Slider, color, interpolatePalette } from '../../../../components/lab/PlotKit.jsx';
import './styles.css';

const shades = [color.lime, color.teal, color.blue, color.amber, 'var(--chart-rose)', 'var(--chart-violet)'];
const palette = [[47, 71, 152], [103, 151, 216], [224, 229, 232], [239, 156, 97], [154, 44, 47]];

export { Legend, Metrics, Slider, color, shades };

export const fixed = (value, digits = 2) => value.toFixed(digits);
export const percent = (value, digits = 1) => fixed(value * 100, digits) + '%';

function readableTicks([min, max]) {
  return Array.from({ length: 5 }, (_, i) => Number((min + (max - min) * i / 4).toPrecision(4)));
}

export function valueDomain(values, includeZero = false) {
  let low = Math.min(...values);
  let high = Math.max(...values);
  if (includeZero) low = Math.min(0, low);
  const span = high - low || Math.abs(high) || 1;
  low = includeZero && low === 0 ? 0 : low - span * 0.08;
  high += span * 0.08;
  return [low, high];
}

export function Plot({ label, xLabel, yLabel, xDomain, yDomain, xTicks, yTicks, square, children }) {
  const clipId = useId();
  return (
    <Axes label={label} xLabel={xLabel} yLabel={yLabel} xDomain={xDomain} yDomain={yDomain}
          xTicks={xTicks ?? readableTicks(xDomain)} yTicks={yTicks ?? readableTicks(yDomain)} square={square}>
      {(x, y) => (
        <>
          <defs>
            <clipPath id={clipId}>
              <rect x={x(xDomain[0])} y={y(yDomain[1])}
                    width={x(xDomain[1]) - x(xDomain[0])} height={y(yDomain[0]) - y(yDomain[1])} />
            </clipPath>
          </defs>
          <g clipPath={'url(#' + clipId + ')'}>{children(x, y)}</g>
        </>
      )}
    </Axes>
  );
}

export function linePath(points, x, y) {
  return points.map(([a, b], i) => (i === 0 ? 'M' : 'L') + x(a).toFixed(2) + ',' + y(b).toFixed(2)).join(' ');
}

export function Curve({ points, x, y, tone = color.lime, dash, width = 2.3 }) {
  return <path d={linePath(points, x, y)} fill="none" stroke={tone} strokeDasharray={dash}
               strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" />;
}

export function Point({ x, y, tone = color.lime, size = 4, halo = 'var(--chart-halo)' }) {
  return <circle cx={x} cy={y} r={size} fill={tone} stroke={halo} strokeWidth="1.2" />;
}

export function DiscreteSlider({ name, values, value, onChange }) {
  return <Slider name={name} value={values.indexOf(value)} min={0} max={values.length - 1}
                 format={index => String(values[index])} onChange={index => onChange(values[index])} />;
}

export function Choice({ name, options, value, onChange }) {
  return (
    <label className="lab-control extra-control foundation-lab-select">
      <span>{name}</span>
      <select value={value} onChange={event => onChange(event.target.value)}>
        {options.map(([id, text]) => <option key={id} value={id}>{text}</option>)}
      </select>
    </label>
  );
}

function matrixColor(value, magnitude) {
  const rgb = interpolatePalette(palette, 0.5 * (1 + value / magnitude)).map(Math.round);
  return 'rgb(' + rgb.join(',') + ')';
}

export function MatrixComparison({ original, approximation, rank }) {
  const extent = Math.max(...original.flat().map(Math.abs), ...approximation.flat().map(Math.abs));
  const magnitude = Math.max(1.5, extent);
  const entries = [['Original sensor field', original], ['Rank ' + rank + ' approximation', approximation]];
  return (
    <>
      <div className="foundation-lab-matrices">
        {entries.map(([label, matrix]) => (
          <figure className="extra-plot" key={label}>
            <svg viewBox="0 0 188 184" role="img" aria-label={label + ', 16 by 16 matrix'}>
              <g transform="translate(24 8)" shapeRendering="crispEdges">
                {matrix.map((row, y) => row.map((value, x) => (
                  <rect key={y * row.length + x} x={9 * x} y={9 * y} width="9" height="9"
                        fill={matrixColor(value, magnitude)} />
                )))}
              </g>
              <text x="19" y="16" textAnchor="end">0</text>
              <text x="19" y="152" textAnchor="end">15</text>
              <text x="24" y="171">0</text>
              <text x="168" y="171" textAnchor="end">15</text>
              <text x="95" y="171" textAnchor="middle">Column</text>
            </svg>
            <figcaption>{label}</figcaption>
          </figure>
        ))}
      </div>
      <Colorbar palette={palette} labels={['−' + fixed(magnitude, 1), '0', '+' + fixed(magnitude, 1)]} />
    </>
  );
}
