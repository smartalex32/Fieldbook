import React from 'react';
import { Axes, Legend, color } from '../../../components/lab/PlotKit.jsx';

const tones = [color.lime, color.teal, color.amber, color.blue];
const dashes = ['', '7 4', '2 4', '11 4 2 4'];
const lineStyles = ['', ' (dashed)', ' (dotted)', ' (dash-dot)'];

export function Lines({ series, dots, marker, ...axes }) {
  return <>
    <Axes square {...axes}>
      {(x, y, top, bottom) => <>
        {marker !== undefined && <line x1={x(marker)} x2={x(marker)} y1={top} y2={bottom}
          stroke="var(--chart-axis, var(--quiet))" strokeDasharray="4 3" />}
        {series.map(({ label, points }, index) =>
          <polyline key={label} points={points.map(([a, b]) => `${x(a)},${y(b)}`).join(' ')}
            fill="none" stroke={tones[index]} strokeWidth="2" strokeDasharray={dashes[index]} />)}
        {dots?.map(([a, b]) => <circle key={a} cx={x(a)} cy={y(b)} r="3.5" fill="var(--text)" />)}
      </>}
    </Axes>
    <Legend items={[
      ...series.map(({ label }, index) => [label + lineStyles[index], tones[index]]),
      ...(dots ? [['Samples', 'var(--text)']] : []),
    ]} />
  </>;
}

export const logError = value => Math.max(-16, Math.log10(value));

export function yRange(values, minimum = 1) {
  const magnitude = Math.max(minimum, ...values.map(Math.abs));
  const bound = Math.ceil(magnitude * 2) / 2;
  return { yDomain: [-bound, bound], yTicks: [-bound, -bound / 2, 0, bound / 2, bound] };
}
