import React, { useState } from 'react';
import { Samples } from '../figures/dependability.jsx';
import { lowRuns } from './experiments.js';
import { Select } from './LabParts.jsx';
import Experiment from './Experiment.jsx';

export default function Persistence() {
  const [samples, set] = useState(['low', 'low', 'low']);
  const runs = lowRuns(samples);
  return (
    <Experiment
      title="Three readings in a row"
      height={287}
      status={runs[2] === 3 ? 'Flag raised' : 'No flag'}
      controls={samples.map((value, i) => (
        <Select
          key={i}
          name={'Sample ' + (i + 1)}
          value={value}
          onChange={v => set(samples.with(i, v))}
          choices={[
            ['low', 'Low'],
            ['normal', 'Normal'],
          ]}
        />
      ))}
      scope="A normal reading clears the count. The dashed line marks the count that raises the flag."
      assumptions="All three readings are valid and arrive one second apart. This example covers faults that can wait for confirmation."
      metrics={[
        ['Final count', String(runs[2])],
        ['Longest run', String(Math.max(...runs))],
      ]}
      headers={['Time (s)', 'Reading', 'Count']}
      rows={samples.map((v, i) => [i, v, runs[i]])}
    >
      <Samples samples={samples} />
    </Experiment>
  );
}
