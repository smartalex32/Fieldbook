import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { integrationDecision } from './models.js';

export default function ReviewLab() {
  const [latest, setLatest] = useState(false);
  const [newTest, setNewTest] = useState(false);
  const [newApproval, setNewApproval] = useState(false);
  const revision = latest ? 'B' : 'A';
  const approvedRevision = newApproval ? 'B' : 'A';
  const verifiedRevision = newTest ? 'B' : 'A';
  const result = integrationDecision({ revision, approvedRevision, verifiedRevision, testsPassed: true });

  return <>
    <div className="lab-controls">
      <label><input type="checkbox" checked={latest} onChange={event => setLatest(event.target.checked)} /> Select proposed revision B</label>
      <label><input type="checkbox" checked={newTest} onChange={event => setNewTest(event.target.checked)} /> Use passing test for revision B</label>
      <label><input type="checkbox" checked={newApproval} onChange={event => setNewApproval(event.target.checked)} /> Use approval for revision B</label>
    </div>
    <Metrics items={[[ 'Proposed revision', revision], ['Tested revision', verifiedRevision], ['Approved revision', approvedRevision], ['Required action', result]]} />
    <p>The rule checks revision identity. All displayed tests passed on their own revision. Real approval also names the exact action, responsible person, target and expiry if applicable.</p>
  </>;
}
