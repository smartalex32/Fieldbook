// In these traces a repeated event means a blocked or completed step.
export function appendStep(trace, transition) {
  const latest = trace.at(-1);
  const next = transition(latest);
  if (next.event === latest.event) return trace;
  return [...trace.slice(-15), { ...next, index: latest.index + 1 }];
}

export function replicaCounts({ desired, available, stage }) {
  const existing = stage === 'missing' ? available : desired;
  return { existing, missing: desired - existing, shortfall: desired - available };
}

// The stepper uses integer event indexes. They have no wall-clock duration.
export function startReconciliation(desired = 3) {
  return { desired, available: 2, stage: 'missing', event: 'Two Cedar Pods are available.' };
}

export function reconcile(state, apiReachable) {
  if (!apiReachable) return { ...state, event: 'API unavailable. Existing copies keep serving in this case.' };
  if (state.available === state.desired) return { ...state, event: 'Observed availability matches desired. No action.' };

  switch (state.stage) {
    case 'missing':
      return { ...state, stage: 'created', event: 'Controller creates one Pod from the template.' };
    case 'created':
      return { ...state, stage: 'assigned', event: 'Scheduler records a worker assignment.' };
    case 'assigned':
      return { ...state, stage: 'running', event: 'Kubelet starts the container. Readiness is still unverified.' };
    case 'running':
      return { ...state, stage: 'available', available: state.available + 1, event: 'Cedar passes readiness and is counted available.' };
    default:
      return state;
  }
}

export const rolloutDesired = 3;
export const rolloutSurge = 1;

export function startRollout() {
  return { desired: rolloutDesired, available: rolloutDesired, old: rolloutDesired, updated: 0, candidate: null,
    event: 'Revision v1 serves. Revision v2 is the new target.' };
}

export function occupiedSlots({ old, updated, candidate }) {
  return old + updated + Number(candidate === 'Assigned' || candidate === 'Unready');
}

export function advanceRollout(state, { spare, unavailable, passesReadiness }) {
  const { old, updated, candidate, desired, available } = state;
  const floor = desired - unavailable;
  // One unavailable new Pod contributes to the target count but cannot protect the floor.
  if (candidate && old > 0 && available > floor) {
    return { ...state, old: old - 1, available: available - 1,
      event: occupiedSlots(state) === desired + spare
        ? 'Controller retires one old Pod within the availability budget, freeing a slot.'
        : 'Controller retires one old Pod within the availability budget.' };
  }
  // A pending Pod object contributes to the surge budget, but consumes no physical slot.
  if (candidate === 'Pending') {
    if (occupiedSlots(state) < desired + spare) {
      return { ...state, candidate: 'Assigned', event: 'Scheduler assigns the v2 candidate to a free slot.' };
    }
    return { ...state, event: 'Blocked by placement capacity. Retiring an old Pod would breach the availability floor.' };
  }
  if (candidate === 'Assigned' || candidate === 'Unready') {
    if (!passesReadiness) return { ...state, candidate: 'Unready', event: 'Blocked by readiness. The assigned v2 candidate is unready.' };
    return { ...state, candidate: null, updated: updated + 1, available: available + 1,
      event: 'The v2 candidate passes readiness and counts as available.' };
  }
  if (old && (old + updated > desired || updated === desired)) {
    return { ...state, old: old - 1, available: available - 1, event: 'Controller retires one old Pod after replacement becomes available.' };
  }
  if (updated < desired && old + updated < desired + rolloutSurge) {
    return { ...state, candidate: 'Pending', event: 'Controller creates a v2 Pod within the surge budget.' };
  }
  return { ...state, event: 'Rollout complete. All three available copies run v2.' };
}
