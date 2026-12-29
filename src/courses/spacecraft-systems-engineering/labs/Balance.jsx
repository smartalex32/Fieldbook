import React, { useState } from 'react';
import { Balance } from '../figures/resources.jsx';
import { shiftMm } from './experiments.js';
import { Slider, format } from './LabParts.jsx';
import Experiment from './Experiment.jsx';

export default function BalanceLab() {
  const [offset, set] = useState(0.2);
  const shift = shiftMm(offset);
  return (
    <Experiment
      title="Balance point"
      height={260}
      status={shift.toFixed(2) + ' mm'}
      controls={
        <Slider name="Battery displacement" min={-0.2} max={0.2} step={0.01} value={offset} onChange={set} format={format('m', 2)} />
      }
      scope="The lower scale magnifies the movement of the balance point."
      assumptions="The battery accounts for 1.5 kg of the 83.4 kg total. All other parts stay fixed."
      metrics={[
        ['Battery travel', offset.toFixed(2) + ' m'],
        ['Centre shift', shift.toFixed(2) + ' mm'],
      ]}
      headers={['Part', 'Mass (kg)', 'Travel (mm)']}
      rows={[
        ['Battery', 1.5, Math.round(offset * 1000)],
        ['Other parts', 81.9, 0],
      ]}
    >
      <Balance offset={offset} />
    </Experiment>
  );
}
