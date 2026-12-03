import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { sensorFit } from './models.js';

const observed = 'var(--accent)';
const fitted = 'var(--green)';

export default function SensorFitLab() {
  const [highOffset, setHighOffset] = useState(30);
  const { gain, offset, points, predict } = sensorFit(highOffset);

  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="High-depth reading offset (mm)" value={highOffset} min={-60} max={60} step={5}
        format={value => value + ' mm'} onChange={setHighOffset} />
    </div>
    <Axes label="Sensor calibration, showing deviations from the ideal reading and residuals from the fitted line"
      xLabel="Reference depth (m)" yLabel="Deviation (mm)" xDomain={[-0.12, 2.12]} yDomain={[-60, 60]}
      xTicks={[0, 0.5, 1, 1.5, 2]} yTicks={[-60, -30, 0, 30, 60]}>
      {(x, y) => <>
        <line x1={x(0)} y1={y(offset)} x2={x(2)} y2={y(predict(2) - 2000)} stroke={fitted} strokeWidth={3} />
        {points.map(({ depth, reading, residual }) => {
          const deviation = reading - 1000 * depth;
          return <g key={depth}>
            <line x1={x(depth)} y1={y(deviation)} x2={x(depth)} y2={y(deviation - residual)}
              stroke="var(--muted)" strokeWidth={2} strokeDasharray="4 3" />
            <circle cx={x(depth)} cy={y(deviation)} r={5} fill={observed} />
          </g>;
        })}
      </>}
    </Axes>
    <Legend items={ [['Readings', observed], ['Fitted line', fitted], ['Residuals', 'var(--muted)']] } />
    <Metrics items={[
      ['Gain', gain.toFixed(1) + ' mm/m'],
      ['Offset', offset.toFixed(1) + ' mm'],
      ...points.map(({ depth, residual }) => ['Residual at ' + depth + ' m', residual.toFixed(1) + ' mm']),
    ]} />
    <p>The plot shows each reading minus the ideal 1000 mm/m response. The model fits the three readings with equal weight and treats reference depths as exact. Use the fitted parameters within the tested range.</p>
  </div>;
}
