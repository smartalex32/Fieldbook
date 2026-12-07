import React, { useState } from 'react';
import { Choice } from './Controls.jsx';
import { advisoryLimitSeconds, evidenceCases, releaseCandidate, reviewRelease } from './models.js';

export default function ReleaseLab() {
  const [caseId, setCaseId] = useState(evidenceCases[0].id);
  const packet = evidenceCases.find(item => item.id === caseId);
  const review = reviewRelease(releaseCandidate, packet.records);
  const advisoryAge = packet.records.find(item => item.scope === 'dependencies')?.advisoryAgeSeconds;
  const heldScopes = review.scopes.filter(scope => scope.issue);

  return (
    <div className="cedar-lab">
      <div className="cedar-controls">
        <Choice label="Release evidence packet" value={caseId} onChange={setCaseId} options={evidenceCases} />
      </div>
      <p>Candidate <strong>{releaseCandidate.digest}</strong> for {releaseCandidate.environment}.
        Advisory age {advisoryAge === undefined ? 'unavailable' : advisoryAge.toLocaleString('en') + ' s'}. Limit {advisoryLimitSeconds.toLocaleString('en')} s.
      </p>
      <dl className="cedar-results">
        {review.scopes.map(scope => (
          <div key={scope.id}>
            <dt>{scope.label}</dt>
            <dd><strong>{scope.issue ?? 'Sufficient for this scope'}</strong><br />{scope.owner}</dd>
          </div>
        ))}
      </dl>
      <p role="status">
        <strong>{review.eligible ? 'Eligible under the fixture policy' : 'Hold for evidence'}.</strong>{' '}
        {heldScopes.map(scope => scope.label + ' · ' + scope.issue + '.').join(' ')}
      </p>
      <p className="cedar-note">This checks record identity, scope and advisory age using synthetic data. Deployed checks and attestations must be verified separately.</p>
    </div>
  );
}
