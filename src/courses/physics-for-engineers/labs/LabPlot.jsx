import React from 'react';
import { Axes, Legend } from '../../../components/lab/PlotKit.jsx';

export function sampleCurve(start, end, ordinate, intervals = 100) {
  return Array.from({ length: intervals + 1 }, (_, index) => {
    const x = start + (end - start) * index / intervals;
    return [x, ordinate(x)];
  });
}

export default function LabPlot({ series, points = [], xTicks, yTicks, ...labels }) {
  return <>
    {series.some(line => line.name) && <Legend items={series.filter(line => line.name).map(line => [line.name, line.tone])} />}
    <Axes responsive {...labels} xTicks={xTicks} yTicks={yTicks}
      xDomain={[xTicks[0], xTicks.at(-1)]} yDomain={[yTicks[0], yTicks.at(-1)]}>
      {(x, y) => <>
        {series.map((line, index) => <polyline key={index}
          points={line.data.map(([u, v]) => `${x(u)},${y(v)}`).join(' ')}
          fill="none" stroke={line.tone} strokeWidth="3" strokeDasharray={line.dash} />)}
        {points.map(([u, v, tone], index) => <circle key={index} cx={x(u)} cy={y(v)} r="5" fill={tone} />)}
      </>}
    </Axes>
  </>;
}
