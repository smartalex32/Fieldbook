import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { simulateTank, tankBenchmark, tankVolume } from './models.js';

const stepCounts = [1, 2, 4, 8, 16, 32, 64];
const exactCurve = Array.from({ length: 51 }, (_, index) => {
  const time = index * (tankBenchmark.horizon / 50);
  return { time, volume: tankVolume(time) };
});

export default function TankStepSize() {
  const [selection, setSelection] = useState(2);
  const count = stepCounts[selection];
  const { stepSize, points, estimate, exact, error } = simulateTank(count);
  const showNegative = estimate < 0;

  return (
    <>
      <Slider name="Number of equal steps" value={selection} min={0} max={stepCounts.length - 1}
        format={index => stepCounts[index] + ' steps'} onChange={setSelection} />
      <Axes label="Exact volume curve and forward Euler step endpoints"
        xLabel="Time (s)" yLabel="Volume (m³)" xDomain={[0, 200]}
        yDomain={[showNegative ? -110 : -5, 110]} xTicks={[0, 50, 100, 150, 200]}
        yTicks={showNegative ? [-100, -50, 0, 50, 100] : [0, 25, 50, 75, 100]} square>
        {(x, y) => (
          <>
            <polyline points={exactCurve.map(({ time, volume }) => x(time) + ',' + y(volume)).join(' ')}
              fill="none" stroke={color.teal} strokeWidth="2" />
            <polyline points={points.map(({ time, volume }) => x(time) + ',' + y(volume)).join(' ')}
              fill="none" stroke={color.lime} strokeDasharray="5 3" strokeWidth="2" />
            {points.map(({ time, volume }) => <circle key={time} cx={x(time)} cy={y(volume)}
              r={count <= 16 ? 2.5 : 1.4} fill={color.lime} />)}
          </>
        )}
      </Axes>
      <Legend items={[['Euler (dashed)', color.lime], ['Exact decay', color.teal]]} />
      <Metrics items={[
        ['Step size', stepSize + ' s'],
        ['Euler at 200 s', estimate.toFixed(3) + ' m³'],
        ['Exact at 200 s', exact.toFixed(3) + ' m³'],
        ['Endpoint error', error.toFixed(3) + ' m³'],
      ]} />
      <p className="lab-caption">The ideal tank starts at 100 m³, with no inflow and outflow equal to
        0.01 s⁻¹ times stored volume. Points mark computed Euler volumes. Negative volumes expose time-step error.</p>
    </>
  );
}
