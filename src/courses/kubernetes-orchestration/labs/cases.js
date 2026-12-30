import { placePod, workers } from './topology.js';
import { advanceRollout, startRollout, startReconciliation, reconcile, replicaCounts } from './steps.js';
import { cedarRestore, cedarResponses, cedarRequest } from '../cedar.js';

export function matchSet(app, tier) {
  return [
    ['cedar', 'web'],
    ['cedar', 'worker'],
    ['oak', 'web'],
  ].map(([name, role]) => ({
    name,
    role,
    matches: name === app && (tier === 'any' || tier === role),
  }));
}

export function stages(state) {
  const { existing } = replicaCounts(state);
  return [
    existing,
    ['assigned', 'running', 'available'].includes(state.stage) ? 3 : 2,
    ['running', 'available'].includes(state.stage) ? 3 : 2,
    state.available,
  ];
}

export function readerHistory() {
  const history = [startReconciliation()];
  while (history.at(-1).available < 3) history.push(reconcile(history.at(-1), true));
  return history.map(stages);
}

// One additional ordinary Pod, no init containers or overhead. CPU in millicores.
export function bookedRoom(booked, measured) {
  return { booked, measured, spare: 2000 - booked, remaining: 2000 - booked - 750, memory: 2048 - 1024 - 512 };
}

// Three equal 500 mCPU requests. Use whole percentage points before rounding replicas.
export function recommend(use, target, maximum) {
  const percent = Math.floor((100 * 3 * use) / 1500);
  const exact = (3 * percent) / target;
  const raw = Math.ceil(exact);
  return { percent, exact, raw, capped: Math.min(raw, maximum), maximum, target };
}

export function storage(reader, delayed, oldSize) {
  const size = delayed ? 10 : oldSize;
  const zone = delayed ? reader : 'East';
  return { zone, oldSize, size, reader, fits: zone === reader && size >= 10, empty: delayed };
}

export function rotate(switched, valid) {
  const old = 3 - switched;
  return { old, switched, valid, passing: switched + (valid ? old : 0) };
}

export function connections(exit, entry) {
  return ['Frontend', 'Backup'].map((name, i) => {
    const leaves = i === 1 || exit;
    const enters = entry === 'Both' || (i === 1 && entry === 'Backup only');
    return { name, leaves, enters, stop: !leaves ? 'Exit' : !enters ? 'Entry' : 'Passed' };
  });
}

export function writes(delivery, desired, scaled) {
  return [desired, scaled, delivery ? desired : scaled, scaled];
}

// A single writer checks the same dataset key on every pass.
export function backup(stop, verified) {
  const retained = Number(stop !== 'Before copy');
  return { retained, created: 1 - retained, recorded: stop === 'After status', verified };
}

export function sync(target, apply, ready) {
  return { target, live: apply ? target : target === 'c' ? 'b' : 'a', candidate: apply ? ready : null, ready };
}

export function voters(paired, lost) {
  const racks = paired ? [1, 1, 2] : [1, 2, 3];
  const live = racks.filter((rack) => rack !== lost).length;
  return { racks, lost, live, majority: live >= 2 };
}

export function rehearsal(passesReadiness) {
  const history = [startRollout()];
  while (history.at(-1).updated < 3 || history.at(-1).old) {
    const next = advanceRollout(history.at(-1), { spare: 1, unavailable: 0, passesReadiness });
    history.push(next);
    if (next.candidate === 'Unready') break;
  }
  return history;
}

export function decision(maintenance, sample, snapshot) {
  const [east, west] = workers;
  const job = { name: 'Maintenance', cpu: 250, memory: 256 };
  const ledger = maintenance ? [east, { ...west, residents: [...west.residents, job] }] : workers;
  const { nodes } = placePod({ cpu: 500, memory: 512, location: 'any' }, ledger);
  const fits = nodes.filter((node) => !node.exclusions.length).length;
  const age =
    (Date.parse(cedarRestore.failure) - Date.parse(cedarRestore.point.slice(0, 11) + snapshot + ':00Z')) / 60000;
  const response = cedarResponses[sample];
  const issues = [];
  if (!fits) issues.push('No first slot');
  if (!response) issues.push('No sample');
  else if (
    response.index !== cedarRequest.index ||
    response.status !== cedarRequest.status ||
    response.record !== cedarRequest.record
  )
    issues.push('Wrong reply');
  if (age > cedarRestore.maxAgeMinutes) issues.push('Backup too old');
  return { nodes, fits, age, response, issues };
}
