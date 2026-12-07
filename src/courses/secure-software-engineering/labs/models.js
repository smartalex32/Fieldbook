// Cedar Watch has two tenants and one server-resolved alert per tenant.
// The requester identity here refers to the export associated with that alert.
export const principals = [
  { id: 'aria', name: 'Aria · North viewer', role: 'viewer', tenant: 'north' },
  { id: 'jules', name: 'Jules · North operator', role: 'operator', tenant: 'north' },
  { id: 'lee', name: 'Lee · North operator', role: 'operator', tenant: 'north' },
  { id: 'morgan', name: 'Morgan · North approver', role: 'approver', tenant: 'north' },
  { id: 'riley', name: 'Riley · North approver', role: 'approver', tenant: 'north' },
  { id: 'taylor', name: 'Taylor · South operator', role: 'operator', tenant: 'south' },
];
export const alerts = [
  { id: 'north-14', name: 'North alert 14', tenant: 'north', requester: 'morgan' },
  { id: 'south-07', name: 'South alert 07', tenant: 'south', requester: 'taylor' },
];

export const actions = [
  { id: 'view', label: 'View' },
  { id: 'acknowledge', label: 'Acknowledge' },
  { id: 'approve', label: 'Approve export' },
];

const grants = {
  viewer: ['view'],
  operator: ['view', 'acknowledge'],
  approver: ['view', 'approve'],
};

// Membership is trusted, current server data in this fixture. Its absence denies.
export function decideAccess(principalId, action, alertId, membership) {
  const principal = principals.find(item => item.id === principalId);
  const alert = alerts.find(item => item.id === alertId);
  if (!principal) return { allowed: false, reason: 'No verified principal' };
  if (!alert) return { allowed: false, reason: 'No resolved object' };
  if (membership !== 'active') return { allowed: false, reason: 'Membership unavailable or inactive' };
  if (principal.tenant !== alert.tenant) return { allowed: false, reason: 'Tenant mismatch' };
  if (!grants[principal.role].includes(action)) return { allowed: false, reason: 'Action is outside the role grant' };
  if (action === 'approve' && principal.id === alert.requester) {
    return { allowed: false, reason: 'Approval requires a different actor' };
  }
  return { allowed: true, reason: 'Current membership, object scope and role permit the action' };
}

export const sensors = ['North gauge', 'South gauge'];
export const sampleBounds = { maxSamples: 32, bytesPerSample: 4, maxBytes: 128 };

// observedBytes is a measured length in bytes. Check ranges before multiplication.
export function validateBatch(sensor, samples, observedBytes) {
  const { maxSamples, bytesPerSample, maxBytes } = sampleBounds;
  if (!sensors.includes(sensor)) return { accepted: false, reason: 'Unknown sensor', expectedBytes: null };
  if (!Number.isInteger(samples) || samples < 1 || samples > maxSamples) {
    return { accepted: false, reason: 'Sample count outside 1–32 whole samples', expectedBytes: null };
  }
  const expectedBytes = samples * bytesPerSample;
  if (!Number.isInteger(observedBytes) || observedBytes < 0 || observedBytes > maxBytes) {
    return { accepted: false, reason: 'Byte count outside 0–128 whole bytes', expectedBytes };
  }
  if (observedBytes !== expectedBytes) {
    return { accepted: false, reason: 'Measured size differs from the expected size', expectedBytes };
  }
  return { accepted: true, reason: 'Known sensor and exact bounded size', expectedBytes };
}

export const pendingAlert = { version: 4, acknowledgedBy: null };
export const ackOperators = ['Jules', 'Lee'];

// Represents one atomic, already-authorised update to one alert. The UI has only
// two pre-authorised actors. It does not model locks, database I/O or membership.
export function acknowledge(state, actor, expectedVersion) {
  if (!ackOperators.includes(actor)) return { state, result: 'Unexpected actor' };
  if (!Number.isSafeInteger(state?.version) || state.version < 0) return { state, result: 'Invalid version' };
  if (expectedVersion !== state.version) return { state, result: 'Stale version' };
  if (state.acknowledgedBy !== null) return { state, result: 'Already acknowledged' };
  if (state.version === Number.MAX_SAFE_INTEGER) return { state, result: 'Version limit reached' };
  return { state: { version: state.version + 1, acknowledgedBy: actor }, result: 'Committed' };
}

export const releaseScopes = [
  { id: 'policy', label: 'Local policy checks', owner: 'API reviewer' },
  { id: 'provenance', label: 'Build provenance', owner: 'Build verifier' },
  { id: 'dependencies', label: 'Dependency review', owner: 'Dependency owner' },
  { id: 'runtime', label: 'Deployed runtime', owner: 'Runtime operator' },
];
export const advisoryLimitSeconds = 86_400;
export const releaseCandidate = { digest: 'image-R42', environment: 'production' };

const sealedRecords = [
  { scope: 'policy', digest: 'image-R42', result: 'pass' },
  { scope: 'provenance', digest: 'image-R42', result: 'pass' },
  { scope: 'dependencies', digest: 'image-R42', result: 'pass', advisoryAgeSeconds: 3600 },
  { scope: 'runtime', digest: 'image-R42', environment: 'production', result: 'pass' },
];

export const evidenceCases = [
  { id: 'sealed', label: 'Sealed packet', records: sealedRecords },
  {
    id: 'stale', label: 'Stale advisories', records: sealedRecords.map(item => (
      item.scope === 'dependencies' ? { ...item, advisoryAgeSeconds: 90_000 } : item
    )),
  },
  { id: 'absent', label: 'Missing deployment check', records: sealedRecords.slice(0, 3) },
  {
    id: 'mixed', label: 'Mixed artifact digests', records: sealedRecords.map(item => (
      item.scope === 'runtime' ? { ...item, digest: 'image-R41' } : item
    )),
  },
];

function evidenceIssue(candidate, { id }, matching) {
  if (!candidate?.digest || !candidate.environment) return 'Missing candidate identity or environment';
  if (matching.length === 0) return 'Missing evidence';
  if (matching.length > 1) return 'Ambiguous evidence';
  const [record] = matching;
  if (record.digest !== candidate.digest) return 'Artifact mismatch';
  if (id === 'runtime' && record.environment !== candidate.environment) return 'Environment mismatch';
  if (record.result !== 'pass') return 'Check did not pass';
  if (id === 'dependencies') {
    const age = record.advisoryAgeSeconds;
    if (!Number.isSafeInteger(age) || age < 0) return 'Invalid advisory age';
    if (age > advisoryLimitSeconds) return 'Stale advisory snapshot';
  }
  return null;
}

// Evidence records represent pre-assessed synthetic observations. The gate checks
// their identity, status and scope for the stated fixture policy.
export function reviewRelease(candidate, records) {
  const evidence = Array.isArray(records) ? records : [];
  const scopes = releaseScopes.map(scope => {
    const matching = evidence.filter(record => record?.scope === scope.id);
    return { ...scope, issue: evidenceIssue(candidate, scope, matching) };
  });
  return { eligible: scopes.every(scope => scope.issue === null), scopes };
}
