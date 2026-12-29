import React, { useState } from 'react';
import { Radiation } from '../figures/thermal.jsx';
import { emission } from './experiments.js';
import { Slider, format } from './LabParts.jsx';
import Experiment from './Experiment.jsx';

export default function Emission() {
  const [temperature, set] = useState(300);
  const watts = emission(temperature);
  return (
    <Experiment
      title="Heat emitted"
      height={334}
      status={watts.toFixed(2) + ' W'}
      controls={
        <Slider name="Surface temperature" min={150} max={350} step={1} value={temperature} onChange={set} format={format('K')} />
      }
      scope="The 0.20 m² plate has an infrared emissivity of 0.80. The arrows show how much heat it emits."
      assumptions="The coating stays the same. We ignore heat coming back from cold space."
      metrics={[
        ['Heat emitted', watts.toFixed(2) + ' W'],
        ['Share of output at 300 K', +((100 * watts) / emission(300)).toFixed(2) + '%'],
      ]}
      headers={['Temperature (K)', 'Emitted power (W)']}
      rows={Array.from(new Set([150, temperature, 300, 350]))
        .sort((a, b) => a - b)
        .map(t => [t, emission(t).toFixed(2)])}
    >
      <Radiation temperature={temperature} />
    </Experiment>
  );
}
