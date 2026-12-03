import React, { useState } from 'react';
import { Axes, color, Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { factorialComparison } from './models.js';

const kelvins = value => value.toFixed(2) + ' K';

export default function FactorialLab({ initialOpening = 1 }) {
  const [opening, setOpening] = useState(initialOpening);
  const [interaction, setInteraction] = useState(2);
  const { shut, open, shutEffect, openEffect, contrast } = factorialComparison(opening, interaction);
  const series = [
    { values: shut, tone: color.lime, dashed: false },
    { values: open, tone: color.teal, dashed: true },
  ];

  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <Slider name="Vent opening" value={opening} min={0} max={1} step={0.05} onChange={setOpening}
          format={value => value.toFixed(2) + ' of full travel'} />
        <Slider name="Interaction strength" value={interaction} min={0} max={3} step={0.25}
          onChange={setInteraction} format={kelvins} />
      </div>
      <Axes square label="Temperature excess by fan setting for shut and selected vent openings"
        xLabel="Fan (0 low, 1 high)" yLabel="End excess (K)" xDomain={[-0.1, 1.1]} yDomain={[-0.25, 6.25]}
        xTicks={[0, 1]} yTicks={[0, 1, 2, 3, 4, 5, 6]}>
        {(x, y) => series.map(({ values, tone, dashed }) => (
          <g key={tone}>
            <line x1={x(0)} x2={x(1)} y1={y(values[0])} y2={y(values[1])}
              stroke={tone} strokeWidth="2.5" strokeDasharray={dashed ? '5 4' : undefined} />
            {values.map((value, index) => dashed
              ? <rect key={index} x={x(index) - 3} y={y(value) - 3} width="6" height="6" fill={tone} />
              : <circle key={index} cx={x(index)} cy={y(value)} r="4.5" fill={tone} />)}
          </g>
        ))}
      </Axes>
      <Legend items={[[ 'Shut vent (solid)', color.lime ], [ 'Selected opening (dashed)', color.teal ]]} />
      <div aria-live="polite">
        <Metrics items={[
          ['Shut vent · low to high fan', shut.map(kelvins).join(' → ')],
          ['Selected opening · low to high fan', open.map(kelvins).join(' → ')],
          ['Fan reduction · shut', kelvins(shutEffect)],
          ['Fan reduction · selected', kelvins(openEffect)],
          ['Difference between reductions', kelvins(contrast)],
        ]} />
      </div>
      <p className="lab-caption">This deterministic teaching surface uses two fan settings and linear interpolation
        in vent opening within each setting. Actual endpoints and interactions require independent bench evidence.</p>
    </div>
  );
}
