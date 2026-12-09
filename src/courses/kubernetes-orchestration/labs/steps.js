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

export function advanceRollout(state, { spare, unavailable, passesReadiness }) {
  const { old, updated, candidate, desired, available } = state;
  const floor = desired - unavailable;
  // A pending Pod object contributes to the surge budget, but consumes no physical slot.
  if (candidate === 'Pending') {
    if (old + updated < desired + spare) {
      return { ...state, candidate: 'Assigned', event: 'Scheduler assigns the v2 candidate to a free slot.' };
    }
    if (old && available > floor) {
      return { ...state, old: old - 1, available: available - 1,
        event: 'Controller retires one old Pod within the availability budget, freeing a slot.' };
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

export const recoveryEvidence = {
  release: {
    signal: 'New Pod assigned. Readiness check fails on v2. Node is healthy.',
    correctAction: 'revert',
    repair: 'Reviewed revert restores a compatible template. The replacement is now available.',
  },
  worker: {
    signal: 'Replacement Pod unassigned. Scheduling event reports no eligible capacity after worker loss.',
    correctAction: 'capacity',
    repair: 'Eligible capacity returns. The replacement is assigned, starts and becomes available.',
  },
};

export function startRecovery(fault) {
  return { fault, desired: 3, available: 2, diagnosed: false, repaired: false, request: 'Untested',
    event: 'One copy is unavailable. The catalogue alert is open.' };
}

export function advanceRecovery(state, intervention) {
  if (!state.diagnosed) return { ...state, diagnosed: true, event: recoveryEvidence[state.fault].signal };
  if (state.request === 'Passed') return state;
  if (state.repaired) {
    return { ...state, request: 'Passed', event: 'Verified. A normal catalogue request returns the approved index version.' };
  }
  const diagnosis = recoveryEvidence[state.fault];
  if (intervention === diagnosis.correctAction) {
    return { ...state, repaired: true, available: 3, request: 'Untested', event: diagnosis.repair };
  }
  const wrongBoundary = intervention === 'capacity'
    ? 'Extra capacity cannot make the running v2 process ready.'
    : 'The reviewed template still has no eligible worker.';
  return { ...state, request: 'Untested', event: `Still blocked. ${wrongBoundary}` };
}
