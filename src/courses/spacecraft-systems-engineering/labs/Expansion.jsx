import React, { useState } from 'react';
import { Joint } from '../figures/structures.jsx';
import { MATERIALS } from './models.js';
import { extensionMicrons } from './experiments.js';
import { Slider, format } from './LabParts.jsx';
import Experiment from './Experiment.jsx';

export default function Expansion() {
  const [delta, set] = useState(25);
  const a = extensionMicrons(MATERIALS.aluminium, delta);
  const b = extensionMicrons(MATERIALS.titanium, delta);
  return (
    <Experiment
      title="Aluminium minus titanium"
      height={265}
      status={+(a - b).toFixed(1) + ' µm'}
      controls={<Slider name="Temperature change" min={-40} max={40} step={1} value={delta} onChange={set} format={format('K')} />}
      scope="Both rods start at 0.40 m. Only their left ends are fixed."
      assumptions="Both rods change temperature by the same amount. A negative result means the aluminium tip ends further left."
      metrics={[
        ['Aluminium travel', +a.toFixed(1) + ' µm'],
        ['Titanium travel', +b.toFixed(1) + ' µm'],
      ]}
      headers={['Rod', 'Parts per million per K', 'Travel (µm)']}
      rows={[
        ['Aluminium', 23.4, +a.toFixed(2)],
        ['Titanium', 8.6, +b.toFixed(2)],
      ]}
    >
      <Joint delta={delta} />
    </Experiment>
  );
}
