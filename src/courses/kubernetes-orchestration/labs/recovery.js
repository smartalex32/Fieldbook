import { cedarEndpoint as endpoint, cedarPromotionEndpoints, cedarReleases, cedarRequest, cedarResponses } from '../cedar.js';
import { placePod, workers } from './topology.js';

const [east, west] = workers;
const catalogue = east.residents[0];
const podRequest = { cpu: catalogue.cpu, memory: catalogue.memory, location: 'any' };
const eastAfterReplacement = { ...east, residents: [...east.residents, { ...catalogue, name: 'Catalogue B replacement' }] };
const [remaining] = placePod(podRequest, [eastAfterReplacement]).nodes;
const westReplacement = { ...west, name: 'West-R', residents: [] };
const recoveredPlacement = placePod(podRequest, [eastAfterReplacement, westReplacement]);
const [v2a, v2b, v2c] = cedarPromotionEndpoints;

const recoveryCases = {
  release: {
    initial: {
      release: cedarReleases.release,
      endpoints: [v2a, v2b, { ...v2c, ready: false }],
    },
    start: 'The healthy v2 rollout finished with three available. A later restart leaves v2-c assigned but unready.',
    signal: 'Readiness check fails on v2-c after restart. Its worker is healthy. The v2-c log shows that a setting added in v2 fails when a reader restarts. The other two v2 readers have not restarted yet.',
    action: 'revert',
    repair: 'Reviewed revert restores the v1 template. The rollback has converged on three ready v1 Pods.',
    repaired: {
      release: cedarReleases.revert,
      endpoints: [endpoint('rollback-a', 31), endpoint('rollback-b', 32), endpoint('rollback-c', 33)],
    },
  },
  worker: {
    initial: {
      release: cedarReleases.baseline,
      endpoints: [endpoint('catalogue-a', 11), endpoint('replacement-b', 14)],
    },
    start: 'Replay from the v1 baseline. West is lost with Catalogue B and C, leaving A on East. B is replaced on East before this trace opens.',
    signal: `The C replacement is unassigned. East has ${remaining.spareCpu} mCPU and ${remaining.spareMemory} MiB free after B. West is ineligible. There is no eligible capacity for another ${podRequest.cpu} mCPU / ${podRequest.memory} MiB Pod.`,
    action: 'capacity',
    repair: `Clean worker ${recoveredPlacement.selected} joins with ${westReplacement.cpu} mCPU and ${westReplacement.memory} MiB allocatable. The C replacement starts there and becomes ready. The v1 template stays in service.`,
    repaired: {
      release: cedarReleases.baseline,
      endpoints: [endpoint('catalogue-a', 11), endpoint('replacement-b', 14), endpoint('replacement-c', 15)],
    },
  },
};

function readout(snapshot) {
  return { ...snapshot, available: snapshot.endpoints.filter(endpoint => endpoint.ready).length };
}

export function startRecovery(fault) {
  const scenario = recoveryCases[fault];
  return { fault, desired: 3, ...readout(scenario.initial), diagnosed: false, repaired: false, response: null,
    room: fault === 'worker' ? { cpu: remaining.spareCpu, memory: remaining.spareMemory, needCpu: podRequest.cpu, needMemory: podRequest.memory } : null,
    attempt: null, event: scenario.start };
}

export function advanceRecovery(state, intervention, responseCase = 'approved') {
  const scenario = recoveryCases[state.fault];
  if (!state.diagnosed) return { ...state, diagnosed: true, event: scenario.signal };
  if (state.response) return state;
  if (state.repaired) {
    const backend = state.endpoints.at(-1);
    const response = { ...cedarResponses[responseCase], backend: backend.address };
    const passed = backend.ready && response.status === cedarRequest.status &&
      response.record === cedarRequest.record && response.index === cedarRequest.index;
    return { ...state, response: { ...response, passed }, event: passed
      ? 'Verified. The normal request returns the approved record and index.'
      : 'Withhold recovery acceptance. The request returns a stale index despite three ready backends.' };
  }
  if (intervention === scenario.action) {
    return { ...state, ...readout(scenario.repaired), attempt: intervention, repaired: true, event: scenario.repair };
  }
  const wrongBoundary = intervention === 'capacity'
    ? 'Extra capacity cannot make the running v2 process ready.'
    : 'The reviewed template still has no eligible worker.';
  return { ...state, attempt: intervention, event: `Still blocked. ${wrongBoundary}` };
}
