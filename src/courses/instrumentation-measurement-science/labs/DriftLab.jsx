import React, { useState } from 'react';
import { directionalErrors } from './models.js';
import { Controls, Curve, ExactValues, Legend, Metrics, ModelNote, Plot, Slider, color, displayUnit } from './views.jsx';

const days = [0, 1, 2, 3, 4, 5, 6];
const delta = displayUnit('°C', 2);

export default function DriftLab() {
  const [gap, setGap] = useState(0.4);
  const [rate, setRate] = useState(0.05);
  const errors = days.map(day => ({ day, ...directionalErrors(day, gap, rate) }));
  const dayThree = errors[3];

  return <div className="extra-lab instrumentation-lab">
    <ModelNote>A fixed synthetic reference has no noise or changing surroundings. The midpoint follows the modelled drift, with half the directional gap on each side.</ModelNote>
    <Controls>
      <Slider name="Directional gap" value={gap} min={0} max={0.6} step={0.1} format={delta} onChange={setGap} />
      <Slider name="Drift rate" value={rate} min={-0.1} max={0.1} step={0.01} format={displayUnit('°C/day', 2)} onChange={setRate} />
    </Controls>
    <Metrics items={[
      ['Rising error at day 3', delta(dayThree.rising)],
      ['Falling error at day 3', delta(dayThree.falling)],
      ['Midpoint error at day 3', delta(dayThree.midpoint)],
    ]} />
    <Plot label="Error against day for rising circles, falling squares and their dotted midpoint."
      xLabel="Day" yLabel="Error (°C)" xDomain={[-0.2, 6.2]} yDomain={[-1, 1]}
      xTicks={[0, 1, 2, 3, 4, 5, 6]} compactXTicks={[0, 2, 4, 6]} yTicks={[-1, -0.5, 0, 0.5, 1]}>
      {(x, y) => <>
        <Curve points={errors.map(({ day, midpoint }) => [day, midpoint])} x={x} y={y} dash="2 3" />
        {errors.map(({ day, rising, falling }) => <g key={day}>
          <rect x={x(day) - 5} y={y(falling) - 5} width="10" height="10" fill="none" stroke={color.blue} strokeWidth="2" />
          <circle cx={x(day)} cy={y(rising)} r="3" fill={color.teal} />
        </g>)}
      </>}
    </Plot>
    <Legend items={[['Rising circles', color.teal], ['Falling open squares', color.blue], ['Dotted midpoint', color.lime]]} />
    <ExactValues title="Inspect daily reference errors" columns={['Day', 'Rising (°C)', 'Falling (°C)', 'Midpoint (°C)']}
      rows={errors.map(({ day, rising, falling, midpoint }) => [day, rising.toFixed(2), falling.toFixed(2), midpoint.toFixed(2)])} />
  </div>;
}
