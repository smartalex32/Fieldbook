// Pure models for the labs about identity, health, firmware slots and cost. All numbers are synthetic.
export const visitors = {
  current: { name: 'G3', signer: 'Basin', key: true, blocked: false },
  copy: { name: 'Copy of G3', signer: 'Basin', key: false, blocked: false },
  retired: { name: 'Old G3', signer: 'Basin', key: true, blocked: true },
  stranger: { name: 'Unknown', signer: 'a stranger', key: true, blocked: false },
};

/** Four checks in order. The first one that fails ends the attempt. G3 may report for cluster 3 only. */
export function admission({ visitor, cluster }) {
  if (!Object.hasOwn(visitors, visitor) || ![3, 4].includes(cluster)) throw new RangeError('Choose a defined device and cluster.');
  const device = visitors[visitor];
  const passes = [device.signer === 'Basin', device.key, !device.blocked, cluster === 3];
  const stop = passes.indexOf(false);
  return { device, stop: stop < 0 ? null : stop, admitted: stop < 0 };
}

export const healthFaults = { none: 'Nothing', node: 'Node N12', gateway: 'Gateway', backhaul: 'Backhaul' };
const normalAges = { reading: 5, heartbeat: 1, upload: 2 };
const affected = { none: [], node: ['reading'], gateway: ['reading', 'heartbeat', 'upload'], backhaul: ['reading', 'heartbeat', 'upload'] };

/** Ages in minutes that the region sees, `minutes` after the fault began. */
export function healthView({ fault, minutes, limit }) {
  if (!Object.hasOwn(healthFaults, fault) || !(minutes >= 0) || !(limit > 0)) throw new RangeError('Choose a defined fault, a time and a positive limit.');
  const ages = Object.fromEntries(Object.entries(normalAges).map(([signal, normal]) => [signal, affected[fault].includes(signal) ? normal + minutes : normal]));
  const stale = Object.keys(ages).filter(signal => ages[signal] > limit);
  const looksLike = Object.keys(healthFaults).filter(id => affected[id].every(signal => stale.includes(signal)) && stale.every(signal => affected[id].includes(signal)));
  return { ages, stale, looksLike };
}

export const slotSteps = ['Before', 'Write', 'Check', 'Trial', 'Result'];

/** One device with two firmware slots. A holds the approved version 2.4 and B receives 2.5. */
export function slotState({ release, recovery, powerCut, step }) {
  if (!['healthy', 'rejected', 'cold-boot'].includes(release) || !Number.isInteger(step) || step < 0 || step >= slotSteps.length) throw new RangeError('Choose a defined release and step.');
  const refused = release === 'rejected' && step >= 2;
  const last = release === 'rejected' ? 2 : 4;
  const a = { version: '2.4', state: 'approved' };
  let b = { version: '2.3', state: 'old', filled: 1 };
  if (step === 1) b = { version: '2.5', state: 'writing', filled: powerCut ? 0.6 : 1 };
  if (step === 2) b = { version: '2.5', state: 'checked', filled: 1 };
  if (step === 3) b = { version: '2.5', state: 'trial', filled: 1 };
  if (step === 4) b = { version: '2.5', state: release === 'healthy' ? 'approved' : 'failed', filled: 1 };
  if (refused) b = { version: '2.5', state: 'refused', filled: 1 };
  const failed = release === 'cold-boot' && step === 4;
  const starts = refused || step < 3 || (failed && recovery) ? 'A' : 'B';
  return { a, b, starts, last, stuck: failed && !recovery };
}

// Two cameras for 30 days: every image, or results and one review image an hour for each camera.
export const cloudGb = 10.368;
export const localGb = 0.19008;

/** Monthly cost of smoke recognition in the cloud and on the gateway, in synthetic units. */
export function monthlyCosts({ price, upfront, months, support }) {
  if (![price, upfront, support].every(value => Number.isFinite(value) && value >= 0) || !(months > 0)) throw new RangeError('Use nonnegative costs and a positive service life.');
  const purchase = upfront / months;
  const fixed = purchase + support;
  return { purchase, fixed, cloud: cloudGb * price, local: localGb * price + fixed, breakEven: fixed / (cloudGb - localGb) };
}
