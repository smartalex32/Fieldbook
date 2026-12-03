import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { configurations, evidenceRuns, reviewEvidence } from './models.js';

export default function EvidenceLab() {
  const [configuration, setConfiguration] = useState('A');
  const [scope, setScope] = useState('bench');
  const [runId, setRunId] = useState('RUN-17A');
  const run = evidenceRuns[runId];
  const selected = configurations[configuration];
  const fixture = configurations[run.configuration];
  const result = reviewEvidence(configuration, scope, run);

  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <label className="lab-control extra-control">
          <span>Configuration under review</span>
          <select value={configuration} onChange={event => setConfiguration(event.target.value)}>
            {Object.entries(configurations).map(([id, config]) => <option key={id} value={id}>{config.label}</option>)}
          </select>
        </label>
        <label className="lab-control extra-control">
          <span>Evidence purpose</span>
          <select value={scope} onChange={event => setScope(event.target.value)}>
            <option value="bench">Nominal bench verification</option>
            <option value="simulation">Simulation screening</option>
          </select>
        </label>
        <label className="lab-control extra-control">
          <span>Available result</span>
          <select value={runId} onChange={event => setRunId(event.target.value)}>
            {Object.entries(evidenceRuns).map(([id, entry]) => <option key={id} value={id}>{id} · {entry.elapsedSeconds} s {entry.scope}</option>)}
          </select>
        </label>
      </div>
      <div aria-live="polite">
        <Metrics items={[
          ['Review baseline', selected.build + ' / ' + selected.revision],
          ['Review sample period and cycle energy', selected.periodSeconds + ' s / ' + selected.cycleJoules + ' J'],
          ['Configuration tested in fixture', fixture.label + ' · ' + fixture.build + ' / ' + fixture.revision],
          ['Deadline under review', result.deadlineSeconds + ' s'],
          ['Elapsed time in fixture', run.elapsedSeconds + ' s'],
          ['Applicability and verdict', result.status],
          ['Scope check', result.mismatch.join(', ') || 'Configuration and method match'],
        ]} />
      </div>
      <p className="lab-caption">Synthetic fixtures use one elapsed time, an inclusive deadline and an exact configuration
        and method match. The lab does not assess test coverage, measurement uncertainty, equivalence or release approval.</p>
    </div>
  );
}
