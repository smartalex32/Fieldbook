import React, { useState } from 'react';
import { Drawing, Experiment, Segmented } from './Experiment.jsx';
import { FlareScale } from '../figures/Flares.jsx';
import { flareLevels } from './solar.js';

export function FlarePeak() {
  const [peak, setPeak] = useState('M5');
  const { multiple, level } = flareLevels[peak];
  return (
    <Experiment
      title="Radio blackout scale"
      reading={level}
      controls={
        <Segmented
          label="Peak class"
          value={peak}
          onChange={setPeak}
          options={Object.keys(flareLevels).map(key => [key, key])}
        />
      }
      caption={`${peak} reaches the ${level} threshold at ${multiple} × 10⁻⁵ W/m². The scale describes possible dayside absorption. It cannot predict an outage on a particular radio path.`}
    >
      <Drawing label={peak + ' reaches ' + level} height={184} maxWidth={520}>
        {width => <FlareScale width={width} peak={peak} />}
      </Drawing>
    </Experiment>
  );
}
