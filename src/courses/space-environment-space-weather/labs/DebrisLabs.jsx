import React, { useState } from 'react';
import { Chance } from '../figures/Debris.jsx';
import { impactProbability } from './models.js';
import { Drawing, Experiment, Slider } from './Experiment.jsx';

export function HitChance() {
  const [count, set] = useState(1);
  const percent = (100 * impactProbability(count, 1, 1)).toFixed(2);
  return (
    <Experiment
      title="At least one hit"
      reading={percent + '%'}
      controls={<Slider name="Expected count" value={count} min={0} max={3} step={0.05} onChange={set} />}
      caption="Read the height of the dot. Encounters are independent and the average rate stays constant. A hit need not penetrate the wall."
    >
      <Drawing height={224} maxWidth={510} label={percent + '% chance of at least one impact'}>
        {width => <Chance width={width} counts={[count]} />}
      </Drawing>
    </Experiment>
  );
}
