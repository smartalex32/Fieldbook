import React, { useState } from 'react';
import { Calibration } from '../figures/timing.jsx';
import { commonView } from './observations.js';
import { signed, Slider } from './views.jsx';
import Experiment from './Experiment.jsx';

export default function CommonLab({ difference }) {
  const [delay, setDelay] = useState(difference);
  const { raw, corrected, spread } = commonView(delay);
  return (
    <Experiment
      title="Corrected A minus B"
      height={295}
      status={signed(corrected) + ' ns'}
      description={
        'Subtracting ' +
        signed(delay) +
        ' ns from ' +
        raw +
        ' ns leaves ' +
        corrected +
        ' ns with ' +
        spread +
        ' ns standard uncertainty.'
      }
      controls={
        <Slider
          name="Equipment delay at A minus B"
          value={delay}
          onChange={setDelay}
          min={-20}
          max={20}
          format={(v) => signed(v) + ' ns'}
        />
      }
      result={
        delay === 0
          ? 'The two delays cancel.'
          : delay > 0
            ? 'A adds more delay than B. Removing the extra delay reduces the indicated difference.'
            : 'B adds more delay. Subtracting a negative difference increases the result.'
      }
      items={[
        ['Indicated', signed(raw) + ' ns'],
        ['Corrected', signed(corrected) + ' ns'],
        ['Standard uncertainty', spread + ' ns'],
      ]}
    >
      <Calibration delay={delay} />
    </Experiment>
  );
}
