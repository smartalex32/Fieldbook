import { workload } from '../content/alder.js';

export function workloadCase(recovery, deferDashboard) {
  if (!Number.isInteger(recovery) || recovery < 0 || recovery > workload.maxRecovery) {
    throw new RangeError('Incident recovery is a whole number of hours in the case range.');
  }

  const dashboard = deferDashboard ? 0 : workload.dashboard;
  const demand = workload.release + workload.support + workload.onboarding + dashboard + recovery;
  const gap = workload.available - demand;

  return {
    dashboard,
    demand,
    headroom: Math.max(0, gap),
    shortage: Math.max(0, -gap),
  };
}
