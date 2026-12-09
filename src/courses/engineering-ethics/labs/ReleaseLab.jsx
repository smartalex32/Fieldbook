import React, { useState } from 'react';
import { evaluateRelease, initialReleaseConditions } from './release-model.js';
import './release-lab.css';

export default function ReleaseLab() {
  const [conditions, setConditions] = useState(initialReleaseConditions);
  const { evidence, boundaryEnforceable, signOffRecorded } = conditions;
  const { decision, canSignOff, finding, nextAction, reviewTrigger } = evaluateRelease(conditions);

  function changeBoundary(event) {
    const nextBoundary = event.target.checked;
    setConditions(current => ({
      ...current,
      boundaryEnforceable: nextBoundary,
      signOffRecorded: current.signOffRecorded && (current.evidence !== 'staffed' || nextBoundary),
    }));
  }

  return (
    <div className="ethics-release-lab">
      <p>Linden Crossing has a verified manual service with longer queues. You advise the duty lead about switching to the new display. The evidence choices describe what the independent safety reviewer has already checked.</p>
      <div className="ethics-release-controls">
        <label className="ethics-evidence-choice">
          Release evidence
          <select value={evidence} onChange={event => setConditions({
            ...conditions,
            evidence: event.target.value,
            signOffRecorded: false,
          })}>
            <option value="open">Open evidence gap</option>
            <option value="staffed">Verified staffed scope</option>
            <option value="full">Verified full scope</option>
          </select>
        </label>
        <label>
          <input type="checkbox" checked={boundaryEnforceable} onChange={changeBoundary} />
          Staffed boundary enforceable
        </label>
        <label>
          <input type="checkbox" checked={signOffRecorded} disabled={!canSignOff}
            onChange={event => setConditions({ ...conditions, signOffRecorded: event.target.checked })} />
          Duty lead sign-off recorded
        </label>
      </div>
      <dl className="ethics-release-record" aria-live="polite" aria-atomic="true">
        <dt>Evidence finding</dt><dd>{finding}</dd>
        <dt>Decision</dt><dd><strong>{decision}</strong></dd>
        <dt>Owner and next action</dt><dd>{nextAction}</dd>
        <dt>Review trigger</dt><dd>{reviewTrigger}</dd>
      </dl>
      <p className="lab-caption">This classroom rehearsal assumes the manual fallback stays available. A verified, enforceable scope is required to record sign-off. Changing scope or losing the staffed boundary clears the affected approval. After recovery, the duty lead reviews the restored conditions and signs again.</p>
    </div>
  );
}
