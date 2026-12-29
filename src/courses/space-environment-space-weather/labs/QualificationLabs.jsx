import React, { useState } from 'react';
import { LossLine } from '../figures/Qualification.jsx';
import { transmissionTest } from './models.js';
import { Drawing, Experiment, Slider } from './Experiment.jsx';

export function Optics() {
  const [final, set] = useState(87);
  const { loss, pass } = transmissionTest(final);
  return (
    <Experiment
      title="Transmission loss"
      reading={(loss === 1 ? '1 point' : loss + ' points') + (pass ? ' · pass' : ' · fail')}
      controls={
        <Slider name="Final transmission" value={final} min={70} max={90} format={v => v + '%'} onChange={set} />
      }
      caption="Subtract the final percentage from the starting 90%. A loss of exactly five percentage points meets this example limit. The result covers one sample and one wavelength band."
    >
      <Drawing height={166} maxWidth={500} label={loss + ' percentage points lost'}>
        {width => <LossLine width={width} final={final} />}
      </Drawing>
    </Experiment>
  );
}
