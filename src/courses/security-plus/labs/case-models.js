/*
 * Small teaching models for the Security+ exercises. All values are invented.
 * Every function returns plain data. The drawings are in the Models files beside this one.
 */

/** Study hours for each domain. A weak domain receives a fifth of the time on top of its share of the rest. */
export function studyPlan(hours, weights, weak = null) {
  const extra = weak === null ? 0 : hours / 5;
  return weights.map((weight, index) => (hours - extra) * weight / 100 + (index === weak ? extra : 0));
}

export const requestSteps = ['name', 'connection', 'certificate', 'request', 'login'];

/** Each step is done, failed, or never reached. */
export function requestTrace(fault) {
  const failed = requestSteps.indexOf(fault);
  return requestSteps.map((step, index) => ({ step, state: failed < 0 || index < failed ? 'done' : index === failed ? 'failed' : 'unreached' }));
}

const answeringControl = { stolen: ['factor', 'alert'], copied: ['alert'], damaged: ['backup'] };

/** The first control that answers the event, or null when nothing does. Only the second factor stops the attempt itself. */
export function layerOutcome(event, controls) {
  return answeringControl[event].find(control => controls[control]) ?? null;
}

/** Latest minute at which going back still fits into the window. Negative when it never fits. */
export const latestDecision = (windowMinutes, backMinutes) => windowMinutes - backMinutes;

export function chainChecks({ trustedRoot, nameMatches, inDate, revoked }) {
  return [['chain', trustedRoot], ['name', nameMatches], ['dates', inDate], ['revocation', !revoked]].map(([id, ok]) => ({ id, ok }));
}

export const weakSystems = [
  { id: 'training', score: 9.8, reachable: false, exploited: false },
  { id: 'payroll', score: 8.1, reachable: false, exploited: true },
  { id: 'portal', score: 7.5, reachable: true, exploited: true },
];

/** Order of repair. Reachability counts first, then known exploitation, then the score. */
export function patchOrder({ useReach, useExploited }) {
  const rank = system => [useReach && system.reachable ? 1 : 0, useExploited && system.exploited ? 1 : 0, system.score];
  return [...weakSystems].sort((a, b) => {
    const [left, right] = [rank(a), rank(b)];
    const at = left.findIndex((value, index) => value !== right[index]);
    return at < 0 ? 0 : right[at] - left[at];
  }).map(system => system.id);
}

/** 1 supports an explanation, -1 speaks against it, 0 fits either way. */
export const actorEvidence = {
  device: { mistake: 0, misuse: 0, outsider: 1 },
  task: { mistake: 1, misuse: 0, outsider: -1 },
  weeks: { mistake: -1, misuse: 1, outsider: 1 },
  own: { mistake: 1, misuse: -1, outsider: -1 },
};

export function weighActors(found) {
  return ['mistake', 'misuse', 'outsider'].map(actor => {
    const signs = found.map(id => actorEvidence[id][actor]);
    return { actor, supports: signs.filter(sign => sign > 0).length, against: signs.filter(sign => sign < 0).length };
  });
}

/** Two payments of 80 from 100. Each checks first and pays three seconds later, unless both happen in one step. */
export function twoPayments(delay, oneStep) {
  const balance = 100;
  const amount = 80;
  const seen = oneStep || delay >= 3 ? balance - amount : balance;
  const paid = seen >= amount;
  return { seen, paid, end: balance - amount - (paid ? amount : 0) };
}

export const failedSignIns = {
  spraying: [2, 2, 2, 2, 2, 2, 2, 2],
  force: [0, 0, 12, 0, 0, 0, 0, 0],
  forgotten: [0, 0, 0, 0, 4, 0, 0, 0],
};

/** An account is locked at its limit. The second rule counts how many accounts one source tries. */
export function signInRules(pattern, limit, countAccounts) {
  const tries = failedSignIns[pattern];
  return {
    locked: tries.map(count => count >= limit),
    manyAccounts: countAccounts && tries.filter(Boolean).length >= 5,
  };
}

/** What a hidden order in a document can cause: sending the customer list. */
export function assistantOutcome({ readsCustomers, sends, approval }) {
  if (!sends) return 'draft';
  if (approval) return 'waits';
  return readsCustomers ? 'leak' : 'empty';
}

export const layers = ['data', 'application', 'system', 'hardware'];
const ownLayers = { site: 4, rented: 3, serverless: 2, ready: 1 };

export const isYours = (service, layer) => layers.indexOf(layer) < ownLayers[service];

/** The network place is not an input, because it must not change the answer. */
export function accessDecision(person, device) {
  if (device === 'private') return 'register';
  if (person !== 'payroll') return 'refused';
  return device === 'outdated' ? 'update' : 'open';
}

export const cardOrders = [['4929 1180 0342', 'tok-58c1', '6b1d'], ['4916 2207 0342', 'tok-07ae', 'e209'], ['4929 1180 0342', 'tok-58c1', '6b1d'], ['5104 8831 7716', 'tok-c33f', '19f4']];

export function cardView(form) {
  return cardOrders.map(([number, token, hash]) => ({ original: number, masked: '•••• •••• ' + number.slice(-4), token, hash }[form]));
}

/** Pairs of orders that look like one card in this form, and whether they really are. */
export function samePairs(form) {
  const shown = cardView(form);
  return shown.flatMap((value, left) => shown.flatMap((other, right) => right > left && value === other ? [{ left, right, true: cardOrders[left][0] === cardOrders[right][0] }] : []));
}

export const failureHour = 9 + 40 / 60;

/** Hours lost and hours down. The service fails at 09:40, between two backups. The first backup is at midnight. */
export function recoveryResult(everyHours, restoreHours) {
  const failure = failureHour;
  const last = Math.floor(failure / everyHours) * everyHours;
  return { last, lost: failure - last, down: restoreHours, back: failure + restoreHours };
}

export const firewallRules = {
  office: { from: 'office', port: 443, allow: true },
  admin: { from: 'admin', port: 22, allow: true },
  block: { from: 'any', port: 22, allow: false },
  rest: { from: 'any', port: null, allow: false },
};

/** Index of the first rule that fits, and its decision. */
export function firstMatch(order, packet) {
  const index = order.findIndex(id => {
    const rule = firewallRules[id];
    return (rule.from === 'any' || rule.from === packet.from) && (rule.port === null || rule.port === packet.port);
  });
  return { index, allow: firewallRules[order[index]].allow };
}

/** One step of a retirement. Records that were wiped without a copy stay lost, whatever is done afterwards. */
export function retire(done, step, value) {
  const next = { ...done, [step]: value };
  return { ...next, lost: Boolean(done.lost || (next.wiped && !next.copied)) };
}

export function retirementGaps({ closed, wiped, listed, lost }) {
  return [
    lost && 'records',
    !wiped && !lost && 'disk',
    !closed && 'accounts',
    !listed && 'list',
  ].filter(Boolean);
}

const reachedInRound = [0, 7, 10, 12];

/** Twelve servers. Server 5 has the update but was not restarted, so the old version still runs until the third round. */
export function updateRound(round) {
  return Array.from({ length: 12 }, (_, index) => {
    const installed = index < reachedInRound[round];
    return { installed, fixed: installed && (index !== 4 || round === 3) };
  });
}

export const scoredEvents = [
  ...[0.6, 1.3, 1.9, 2.6, 3.1, 3.9, 5.6, 6.6, 7.6].map(score => ({ score, incident: false })),
  ...[5.2, 7.2, 8.1, 9.3].map(score => ({ score, incident: true })),
];

export function alertCounts(threshold) {
  const flagged = scoredEvents.filter(event => event.score >= threshold);
  const tp = flagged.filter(event => event.incident).length;
  const fn = scoredEvents.filter(event => event.incident).length - tp;
  return { tp, fp: flagged.length - tp, fn, precision: flagged.length ? tp / flagged.length : null, recall: tp / (tp + fn) };
}

export const jobRights = [['help desk', 'tickets'], ['accounts', 'invoices'], ['purchasing', 'orders'], ['archive', 'old files']];

export function rightsAfter(changes, takeBack) {
  const held = jobRights.slice(takeBack ? changes : 0, changes + 1).map(([, right]) => right);
  return { held, needed: jobRights[changes][1], conflict: held.includes('invoices') && held.includes('orders') };
}

/** Accounts made when some answers are lost and the program sends its request again each time. */
export const accountsMade = (lostAnswers, numbered) => numbered ? 1 : lostAnswers + 1;

export const machines = 16;
export const affectedAt = minute => Math.min(machines, 2 ** Math.floor(minute / 10));

export function containment(minute, scope) {
  const affected = affectedAt(minute);
  return { affected, off: scope === 'all' ? machines : affected, working: scope === 'all' ? 0 : machines - affected };
}

/** Seconds after 10:42:00. The firewall wrote 10:41:40, and its clock is behind by `offset` seconds. */
export function firewallTime(offset) {
  const seconds = offset - 20;
  const place = seconds < 0 ? 'before' : seconds === 0 ? 'withSignIn' : seconds < 7 ? 'between' : seconds === 7 ? 'withRequest' : 'after';
  return { seconds, place };
}

export const deviceStandard = { lock: 5, update: 14 };

export function deviceChecks({ encrypted, lock, update }) {
  return [['disk', encrypted], ['lock', lock <= deviceStandard.lock], ['update', update <= deviceStandard.update]].map(([id, ok]) => ({ id, ok }));
}

/** Annual loss before and after a safeguard that prevents three events in five. */
export function safeguardValue({ value = 200000, factor, rate, cost }) {
  const single = value * factor;
  const before = single * rate;
  const after = before * 2 / 5;
  return { single, before, after, benefit: Math.round(before - after - cost) };
}

const lossScales = [30000, 100000, 600000];

/** End of the dollar scale. There are only three, so that small changes of the estimate can be compared. */
export const lossScale = amount => lossScales.find(end => amount <= end);

/** One outage in a month of 30 days, counted over all hours and over the hours in the contract. */
export function availability(start, length, contract = [8, 20]) {
  const [from, to] = contract;
  const counted = Math.max(0, Math.min(start + length, to) - Math.max(start, from));
  return { counted, supplier: 1 - counted / (30 * (to - from)), user: 1 - length / 720 };
}

export const keptInvoices = [{ id: 1, from: 2020, held: false }, { id: 2, from: 2021, held: true }, { id: 3, from: 2022, held: false }];

/** Kept for three years. A hold from 2023 to 2027 covers the second invoice. */
export function invoiceState({ from, held }, year, hold) {
  if (year < from) return 'future';
  if (year < from + 3) return 'kept';
  return held && hold && year < 2027 ? 'held' : 'destroyed';
}

export const reviewUnits = ['north', 'south', 'west', 'harbour'];
const missingReviews = new Set([13, 22, 31, 38]);

/** Forty cases, ten for each unit. Four of them were never reviewed. */
export function drawSample(count, spread) {
  const order = spread ? Array.from({ length: 40 }, (_, index) => (index % 4) * 10 + (Math.floor(index / 4) * 7 + 1) % 10) : Array.from({ length: 40 }, (_, index) => index);
  const cases = new Set(order.slice(0, count));
  return { cases, found: [...cases].filter(index => missingReviews.has(index)), units: reviewUnits.filter((_, unit) => [...cases].some(index => Math.floor(index / 10) === unit)) };
}

/** Minutes until each of 45 people reported, the last one after 299, and 12 later messages from people who had already reported. */
export const reportMinutes = Array.from({ length: 45 }, (_, index) => Math.round(index <= 12 ? 3 + index * 2 + index ** 2 / 5 : 56 + (index - 12) * 7.6));
export const repeatMinutes = Array.from({ length: 12 }, (_, index) => reportMinutes[index * 3] + 25);

export function reportRate(minutes, countRepeats) {
  const first = reportMinutes.filter(time => time <= minutes);
  const repeats = repeatMinutes.filter(time => time <= minutes).length;
  const reports = first.length + (countRepeats ? repeats : 0);
  const middle = first.length / 2;
  const median = first.length ? first.length % 2 ? first[Math.floor(middle)] : (first[middle - 1] + first[middle]) / 2 : null;
  return { reports, people: first.length, repeats, rate: reports / 180, median };
}

export const signInRecords = [{ user: 'kim', time: 1, address: '.17', session: '9d' }, { user: 'lee', time: 3, address: '.17', session: '4b' }, { user: 'sam', time: 4, address: '.22', session: 'c0' }];
export const exportRecord = { time: 6, address: '.17', session: '9d' };

/** Accounts that could belong to the export when it is joined by one field. */
export function joinExport(field) {
  return signInRecords.filter(record => field === 'time' ? record.time <= exportRecord.time : record[field] === exportRecord[field]).map(record => record.user);
}
