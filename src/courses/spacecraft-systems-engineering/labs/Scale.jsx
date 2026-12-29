import React, { useState } from 'react';
import { Scaling } from '../figures/small.jsx';
import { scaledBody } from './experiments.js';
import { Slider } from './LabParts.jsx';
import Experiment from './Experiment.jsx';

export default function Scale() {
  const [scale, set] = useState(0.5);
  const { area, volume, inertia } = scaledBody(scale);
  return (
    <Experiment
      title="Length scale"
      height={424}
      status={scale + ' × original'}
      controls={<Slider name="Length scale" min={0.25} max={1} step={0.05} value={scale} onChange={set} format={String} />}
      scope="Each bar compares a quantity with its original value. The cubes show relative lengths."
      assumptions="Both shapes have the same density. All lengths change together, including distances from the rotation axis."
      metrics={[
        ['Area left', +(area * 50).toFixed(2) + '%'],
        ['Volume left', +(volume * 500).toFixed(2) + '%'],
        ['Inertia left', +((inertia * 100) / 16).toFixed(2) + '%'],
      ]}
      headers={['Property', 'Original', 'Scaled']}
      rows={[
        ['Area (m²)', 2, +area.toFixed(4)],
        ['Volume (m³)', 0.2, +volume.toFixed(6)],
        ['Inertia (kg·m²)', 16, +inertia.toFixed(7)],
      ]}
    >
      <Scaling lab scale={scale} />
    </Experiment>
  );
}
