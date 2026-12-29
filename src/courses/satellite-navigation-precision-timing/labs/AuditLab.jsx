import React, { useState } from 'react';
import { Segmented } from '../../../components/lab/LabBench.jsx';
import { Reports } from '../figures/assurance.jsx';
import { audit } from './assurance.js';
import Experiment from './Experiment.jsx';

export default function AuditLab({ alert }) {
  const [warning, setWarning] = useState(alert);
  const { reports, misses, falseAlerts, usable } = audit(warning);
  const result = reports.map(({ status }, i) => 'Report ' + (i + 1) + ' · ' + status).join('. ') + '.';
  return (
    <Experiment
      title="Confirmed usable"
      status={usable + ' of 4'}
      height={342}
      description={'The dashed lines mark the inclusive 100 ns limit. ' + result}
      controls={
        <Segmented
          label="Timely alert"
          options={[
            [0, 'None'],
            [1, 'First'],
            [2, 'Second'],
            [3, 'Third'],
          ]}
          value={warning}
          onChange={setWarning}
        />
      }
      result={result}
      items={[
        ['Misses', misses + ' of 1 outside'],
        ['False alerts', falseAlerts + ' of 2 inside'],
        ['Confirmed usable', usable + ' of 4 requests'],
      ]}
    >
      <Reports alert={warning} />
    </Experiment>
  );
}
