import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Lines, yRange } from './Charts.jsx';
import { makeInterpolants, rungeValue } from './models.js';

export default function Interpolation() {
  const [intervals, setIntervals] = useState(6);
  const { nodes, sample } = makeInterpolants(intervals);
  const profile = Array.from({ length: 401 }, (_, i) => {
    const x = i / 200 - 1;
    return { x, exact: rungeValue(x), ...sample(x) };
  });
  const methods = [['Global polynomial', 'polynomial'], ['Natural spline', 'spline'], ['Piecewise linear', 'linear']];
  const series = [['Exact curve', 'exact'], ...methods].map(([label, key]) => ({
    label, points: profile.map(row => [row.x, row[key]]),
  }));

  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Sample intervals" value={intervals} min={2} max={14} step={2} onChange={setIntervals} />
    </div>
    <Lines label="Three interpolants and the exact Runge curve" xLabel="Normalized position" yLabel="Amplitude"
      xDomain={[-1, 1]} xTicks={[-1, -0.5, 0, 0.5, 1]} {...yRange(series.flatMap(({ points }) => points.map(point => point[1])))}
      series={series} dots={nodes.map(({ x, value }) => [x, value])} />
    <Metrics items={methods.map(([label, key]) => [
      `${label} maximum error`, Math.max(...profile.map(row => Math.abs(row[key] - row.exact))).toExponential(2),
    ])} />
    <p className="lab-caption">The values come from 1/(1 + 25x²) at equally spaced nodes. The natural spline has zero endpoint curvatures. Maxima are estimates from 401 evenly spaced positions. Actual observations may contain noise or gaps.</p>
  </div>;
}
