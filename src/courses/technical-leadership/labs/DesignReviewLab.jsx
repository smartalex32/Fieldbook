import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { buildCombination, pilotOptions, pilotRequirement, reviewPackets } from '../content/case.js';
import { reviewEvidence } from './review-model.js';
import './leadership-labs.css';

const recoveryLabels = { rehearsed: 'Recorded', failed: 'Failed', missing: 'Missing' };

export default function DesignReviewLab() {
  const [packet, setPacket] = useState('bench');
  const [option, setOption] = useState('adapter');
  const record = reviewPackets[packet].outcomes[option];
  const { eligible, findings } = reviewEvidence(record);
  const { maximumMinutes, observations } = pilotRequirement;
  const receipt = count => `${count} of ${observations} match`;

  return <div className="extra-lab leadership-lab">
    <p>Compare fixed, fictional one-gallery bench records. Each run tests a backlog of {observations} readings. Both receipts must match, sending must finish within {maximumMinutes} min, and the tested combination must have a record of a successful rollback rehearsal.</p>
    <div className="leadership-controls">
      <label className="lab-control extra-control">
        <span>Evidence packet</span>
        <select value={packet} onChange={event => setPacket(event.target.value)}>
          {Object.entries(reviewPackets).map(([id, item]) => <option key={id} value={id}>{item.label}</option>)}
        </select>
      </label>
      <label className="lab-control extra-control">
        <span>Proposed design</span>
        <select value={option} onChange={event => setOption(event.target.value)}>
          {Object.entries(pilotOptions).map(([id, item]) => <option key={id} value={id}>{item.label}</option>)}
        </select>
      </label>
    </div>
    <p className="lab-caption">{pilotOptions[option].description} Build combination: {buildCombination(reviewPackets[packet], record)}.</p>
    <Metrics items={[
      ['Observation record', record.id],
      ['Replay window', `${record.minutes} min`],
      ['Archive receipt', receipt(record.archive)],
      ['Dashboard receipt', receipt(record.dashboard)],
      ['Rollback rehearsal', recoveryLabels[record.recovery] ?? recoveryLabels.missing],
    ]} />
    <div className="leadership-disposition">
      <p role="status" aria-atomic="true">
        <strong>{record.id} · {eligible ? 'Eligible for technical entry' : 'Hold technical entry'}</strong>
        {eligible
          ? ' Replay time, receipts and recovery meet the gate.'
          : findings.map(({ evidence }) => <span key={evidence}>{' '}{evidence}</span>)}
      </p>
      {eligible
        ? <p>Mara can record technical entry for this tested combination after review. Ivo must approve any archive contract change. Nadia still authorises activation. Reopen on a different build or a failed in-scope check.</p>
        : <ul>{findings.map(({ evidence, next }) => <li key={evidence}>{next}</li>)}</ul>}
    </div>
    <p className="lab-caption">The result screens one design on one packet. It covers these versions and this workload. The classroom rule cannot confirm wider suitability or grant permission to activate.</p>
  </div>;
}
