import React from 'react';
import { Axes, Legend } from '../../../components/lab/PlotKit.jsx';

export const volume = value => new Intl.NumberFormat('en', { maximumFractionDigits: 0 }).format(value) + ' m³';
export const number = (value, digits = 2) => (Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value).toFixed(digits);

export function positiveTicks(max, minimum = 1) {
  const quarter = Math.max(max, minimum) / 4;
  const unit = 10 ** Math.floor(Math.log10(quarter));
  const step = Math.ceil(quarter / unit) * unit;
  return Array.from({ length: 5 }, (_, i) => Number((i * step).toPrecision(8)));
}

export default function LinePlot({ series, points = [], marker, xTicks, yTicks, xDomain = [xTicks[0], xTicks.at(-1)], yDomain = [yTicks[0], yTicks.at(-1)], ...labels }) {
  const legend = series.filter(line => line.name).map(line => [line.name, line.tone]);
  return <>
    {legend.length > 0 && <Legend items={legend} />}
    <Axes {...labels} responsive xTicks={xTicks} yTicks={yTicks}
      xDomain={xDomain} yDomain={yDomain}>
      {(x, y, top, bottom) => <>
        {marker && <line x1={x(marker.value)} x2={x(marker.value)} y1={top} y2={bottom}
          stroke={marker.tone} strokeWidth="2" strokeDasharray="4 4" />}
        {series.map(line => (
          <polyline key={line.name ?? line.tone}
            points={line.data.map(([a, b]) => `${x(a)},${y(b)}`).join(' ')}
            fill="none" stroke={line.tone} strokeWidth="3" strokeDasharray={line.dash}
            strokeLinecap="round" strokeLinejoin="round" />
        ))}
        {points.map(([a, b, tone], index) => <circle key={index} cx={x(a)} cy={y(b)} r="5" fill={tone} />)}
      </>}
    </Axes>
  </>;
}
