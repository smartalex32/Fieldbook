import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Lines, yRange } from './Charts.jsx';
import { decayComparison } from './models.js';

export default function Decay({ initialSteps = 8, initialRate = 1 }) {
  const [steps, setSteps] = useState(initialSteps);
  const [rate, setRate] = useState(initialRate);
  const result = decayComparison(rate, steps);
  const { trace } = result;
  const last = trace.at(-1);
  const methods = [['Forward Euler', 'forward'], ['RK4', 'rk4'], ['Backward Euler', 'backward']];
  const series = [['Exact decay', 'exact'], ...methods].map(([label, key]) => ({
    label, points: trace.map(row => [row.time, row[key]]),
  }));
  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Steps over 4 s" value={steps} min={8} max={64} onChange={setSteps} />
      <Slider name="Decay rate (s⁻¹)" value={rate} min={0.25} max={6} step={0.25}
        format={value => `${value.toFixed(2)} s⁻¹`} onChange={setRate} />
    </div>
    <Lines label="Exact and numerical decay over four seconds" xLabel="Time (s)" yLabel="Normalized storage"
      xDomain={[0, 4]} xTicks={[0, 1, 2, 3, 4]} {...yRange(series.flatMap(({ points }) => points.map(point => point[1])))}
      series={series} />
    <Metrics items={[
      ['Time step', `${result.step.toPrecision(3)} s`],
      ...methods.map(([label, key]) => [`${label} endpoint error`, Math.abs(last[key] - last.exact).toExponential(2)]),
      ...methods.map(([label, key]) => [`${label} amplification`, result[key].toFixed(4)]),
      ['Explicit rate evaluations (Euler / RK4)', `${steps} / ${4 * steps}`],
    ]} />
    <p className="lab-caption">The linear decay starts at 1 and has constant decay rate. Part of a general implicit step is a solve. Backward Euler has a closed-form scalar update here, so the work counts compare the two explicit methods only.</p>
  </div>;
}
