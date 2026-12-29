import React, { useState } from 'react';
import { Drift } from '../figures/attitude.jsx';
import { gyroError } from './experiments.js';
import { Slider, format } from './LabParts.jsx';
import Experiment from './Experiment.jsx';

export default function Gyro() {
  const [gap, setGap] = useState(3);
  const [bias, setBias] = useState(0.002);
  const error = gyroError(gap, bias);
  return (
    <Experiment
      title="Error since last fix"
      height={450}
      status={error.toFixed(3) + '°'}
      controls={
        <>
          <Slider name="Gap between fixes" min={0} max={20} step={1} value={gap} onChange={setGap} format={format('s')} />
          <Slider name="Gyro bias" min={0} max={0.004} step={0.001} value={bias} onChange={setBias} format={format('°/s', 3)} />
        </>
      }
      scope="The dashed vertical shows the true direction. The blue line shows the direction estimated by adding the gyro readings."
      assumptions="The camera starts with a perfect fix and stays still. Only the constant rate error changes the estimate."
      metrics={[
        ['Accumulated error', error.toFixed(3) + '°'],
        ['Against 0.006°', error > 0.006 ? 'Above allowance' : error === 0.006 ? 'At allowance' : 'Below allowance'],
      ]}
      headers={['Elapsed time (s)', 'Error (degrees)']}
      rows={Array.from({ length: gap + 1 }, (_, i) => [i, gyroError(i, bias).toFixed(3)])}
    >
      <Drift camera gap={gap} bias={bias} />
    </Experiment>
  );
}
