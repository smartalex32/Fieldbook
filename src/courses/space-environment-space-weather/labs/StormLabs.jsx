import React, { useState } from 'react';
import { Drawing, Experiment, Slider } from './Experiment.jsx';
import { Passes } from '../figures/Storm.jsx';
import { beltExposure } from './models.js';

export function BeltVisits() {
  const [minutes, set] = useState(4);
  return (
    <Experiment
      title="Daily fluence"
      reading={beltExposure(minutes).toLocaleString('en-GB') + ' /cm²'}
      controls={
        <Slider name="Time per visit" min={0} max={10} value={minutes} onChange={set} format={v => v + ' min'} />
      }
      caption="For simplicity all fifteen laps visit the region. Each strip spans ten minutes. Only the filled part contributes here. The example counts 200 particles per cm² each second in the belt and ignores shielding."
    >
      <Drawing height={186} maxWidth={500} label={minutes * 15 + ' minutes per day in the belt'}>
        {width => <Passes width={width} minutes={minutes} />}
      </Drawing>
    </Experiment>
  );
}
