// Original synthetic release and replay records. The reserved hosts and digests are illustrative.
const image = 'registry.example.test/cedar/catalogue@sha256:';

export const cedarReleases = {
  baseline: { version: 'v1', revision: 'cedar-r17', image: image + '17'.repeat(32) },
  release: { version: 'v2', revision: 'cedar-r18', image: image + '18'.repeat(32) },
  revert: { version: 'v1', revision: 'cedar-r19', image: image + '17'.repeat(32) },
};

export const cedarRequest = {
  target: 'GET https://catalogue.example.test/catalogue?id=CED-42',
  route: 'Local HTTPS listener (443) → /catalogue route → cedar/cedar Service port 80 → ready Pod port 8080.',
  status: 200,
  record: 'CED-42',
  index: 'index-042',
};

export const cedarResponses = {
  approved: { status: 200, record: 'CED-42', index: 'index-042' },
  stale: { status: 200, record: 'CED-42', index: 'index-041' },
};

export const cedarEndpoint = (pod, ip) => ({ pod, address: `192.0.2.${ip}:8080`, ready: true });
export const cedarPromotionEndpoints = [cedarEndpoint('v2-a', 21), cedarEndpoint('v2-b', 22), cedarEndpoint('v2-c', 23)];

export const cedarRestore = {
  snapshot: 'cedar-index-042-snapshot',
  point: '2026-11-18T10:05:00Z',
  failure: '2026-11-18T10:12:00Z',
  verified: '2026-11-18T10:23:00Z',
  maxAgeMinutes: 10,
};

export const cedarLessons = {
  scheduling: '[worker ledger](#course/kubernetes-orchestration/schedule-a-pod)',
  rollout: '[rollout lab](#course/kubernetes-orchestration/roll-a-deployment)',
  recovery: '[recovery lab](#course/kubernetes-orchestration/recover-a-release)',
  packet: '[worked Cedar evidence packet](#course/kubernetes-orchestration/rehearse-cedar)',
};
