import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { ResultList } from './LabParts.jsx';
import { evidenceClaims, evidenceStatuses, releaseDecision } from './models.js';

export default function ReleaseEvidence() {
  const [statuses, setStatuses] = useState(() => Object.fromEntries(
    evidenceClaims.map(({ id, initial }) => [id, initial]),
  ));
  const { results, satisfied, canPromote } = releaseDecision(statuses);
  return <div className="quality-lab">
    <div className="lab-controls">
      {evidenceClaims.map(({ id, label }) => (
        <label key={id} className="lab-control quality-select">
          {label}
          <select value={statuses[id]} onChange={event => setStatuses({ ...statuses, [id]: event.target.value })}>
            {Object.entries(evidenceStatuses).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
          </select>
        </label>
      ))}
    </div>
    <div aria-live="polite" aria-atomic="true">
      <Metrics items={[
        ['Mandatory claims satisfied', satisfied + ' / ' + results.length],
        ['Promotion decision', canPromote ? 'Eligible to promote' : 'Hold candidate'],
      ]} />
    </div>
    <ResultList label="Evidence and next actions">
      {results.map(({ id, label, action }) => <li key={id}><strong>{label}</strong><span>{action}</span></li>)}
    </ResultList>
  </div>;
}
