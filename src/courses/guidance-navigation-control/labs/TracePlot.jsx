import React from 'react';
import { Axes, Legend, color } from '../../../components/lab/PlotKit.jsx';

const tones = [color.lime, color.teal, color.amber];
const dashes = ['', '7 4', '2 4'];
const styles = ['', ' (dashed)', ' (dotted)'];

export default function TracePlot({ series, marker, baseline, ...axes }) {
  return <>
    <Axes square {...axes}>
      {(x, y, top, bottom) => <>
        {marker !== undefined && <line x1={x(marker)} x2={x(marker)} y1={top} y2={bottom}
          stroke={color.muted} strokeDasharray="4 4" />}
        {baseline !== undefined && <line x1={x(axes.xDomain[0])} x2={x(axes.xDomain[1])}
          y1={y(baseline)} y2={y(baseline)} stroke={color.muted} />}
        {series.map(({ label, points }, index) => (
          <polyline key={label} points={points.map(([a, b]) => x(a) + ',' + y(b)).join(' ')}
            fill="none" stroke={tones[index]} strokeWidth="2" strokeDasharray={dashes[index]} />
        ))}
      </>}
    </Axes>
    {series.length > 1 && <Legend items={series.map(({ label }, index) => [label + styles[index], tones[index]])} />}
  </>;
}
