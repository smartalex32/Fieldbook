import { sensors, validateBatch } from './models.js';

/** The value left when a program keeps only the lowest `bits` bits of a whole number below 2^53. */
export function keepLowBits(value, bits) {
  return Number(BigInt.asUintN(bits, BigInt(value)));
}

/** Toy checksum in place of a real digest. It changes with every input and with their order. */
export function digestOf(parts) {
  let hash = 0x811c9dc5;
  for (const character of parts.join('\n')) hash = Math.imul(hash ^ character.codePointAt(0), 0x01000193) >>> 0;
  return hash.toString(16).padStart(8, '0').slice(0, 6);
}

const readings = { north: '5.1 m', south: '2.3 m' };

/** One read by the North viewer. Without the tenant rule the service returns whatever was asked for. */
export function readAsNorth(station, tenantRule) {
  return station === 'north' || !tenantRule ? readings[station] : null;
}

/** The two cases of requirement CW-01, compared with what the requirement promises. */
export function requirementReport(tenantRule) {
  return [['north', readings.north], ['south', null]].map(([station, expected]) => {
    const got = readAsNorth(station, tenantRule);
    return { station, expected, got, passed: got === expected };
  });
}

/** Attack tree: the answer OR (the value is written to the log AND many people can read the log). */
export function exposurePaths({ answerProtected, keptOutOfLog, logRestricted }) {
  const answer = !answerProtected;
  const written = !keptOutOfLog;
  const readable = !logRestricted;
  const log = written && readable;
  return { answer, written, readable, log, exposed: answer || log };
}

/** The browser adds the cookie to both requests. Only the dashboard can add the token. */
export function judgeRequest({ from, tokenCheck }) {
  const token = from === 'dashboard';
  return { token, intended: token, accepted: token || !tokenCheck };
}

/** First control that stops an outgoing request, or null if it arrives. */
export function outgoingStop({ approved, listCheck, egressRule }) {
  if (approved) return null;
  if (listCheck) return 'list';
  return egressRule ? 'egress' : null;
}

export const maxSamples = 32;

/** The same limit applied before or after the count is cut down to 32 bits. */
export function countDecision(count, checkFirst) {
  const kept = keepLowBits(count, 32);
  const seen = checkFirst ? count : kept;
  const accepted = seen >= 1 && seen <= maxSamples;
  return { kept, seen, accepted, fooled: accepted && count > maxSamples };
}

export const logQuestions = [
  { id: 'what', text: 'Who tried what?', needs: ['action', 'actor'] },
  { id: 'when', text: 'When, in which version?', needs: ['time', 'version'] },
  { id: 'why', text: 'Why was it refused?', needs: ['reason'] },
];

export const logFields = [
  { id: 'time', label: 'Time', value: 'time 14:02' },
  { id: 'version', label: 'Program version', value: 'version R42' },
  { id: 'action', label: 'Action', value: 'action export.create' },
  { id: 'actor', label: 'Actor reference', value: 'actor n-204' },
  { id: 'reason', label: 'Reason', value: 'reason approval_required' },
  { id: 'language', label: 'Browser language', value: 'language en-GB' },
  { id: 'report', label: 'Report contents', value: 'report “North, 5.1 m …”', risk: 'private' },
  { id: 'token', label: 'Session token', value: 'session EXAMPLE-ONLY', risk: 'secret' },
];

export function reviewLog(included) {
  const questions = logQuestions.map(question => ({ ...question, answered: question.needs.every(id => included.includes(id)) }));
  const needed = new Set(logQuestions.flatMap(question => question.needs));
  return {
    questions,
    answered: questions.filter(question => question.answered).length,
    unneeded: included.filter(id => !needed.has(id)).length,
    risks: logFields.filter(field => field.risk && included.includes(field.id)).map(field => field.id),
  };
}

// Minutes after midnight. The longest pause is 90 minutes, from 10:45 to 12:15.
export const sessionDay = {
  login: 540, requests: [540, 550, 565, 620, 630, 645, 735, 750, 800, 830], signOut: 840, copyUsed: 860, totalMinutes: 480, end: 1020,
};

/** `signOut` is 'none', 'cookie' (only the browser forgets) or 'server' (the server ends the session). */
export function sessionHistory(idleMinutes, signOut) {
  let last = sessionDay.login;
  const requests = sessionDay.requests.map(at => {
    const accepted = at - last <= idleMinutes;
    if (accepted) last = at;
    return { at, accepted };
  });
  const idleEnd = Math.min(last + idleMinutes, sessionDay.login + sessionDay.totalMinutes);
  const ownEnd = signOut === 'server' ? Math.min(idleEnd, sessionDay.signOut) : idleEnd;
  // Using the copy is activity too, so it starts the idle limit again.
  const copyWorks = sessionDay.copyUsed <= ownEnd;
  const endsAt = copyWorks ? Math.min(sessionDay.copyUsed + idleMinutes, sessionDay.login + sessionDay.totalMinutes) : ownEnd;
  return { requests, endsAt, endedByIdle: requests.some(request => !request.accepted), copyWorks };
}

const tokenKinds = {
  access: { label: 'Access token', audience: 'readings API' },
  id: { label: 'ID token', audience: 'dashboard' },
};

/** Checks at the readings API, in order. Checks after the first failure are not reached (`ok` is null). */
export function deskChecks(kind, station) {
  const token = tokenKinds[kind];
  const checks = [
    { id: 'signature', name: 'signature', value: 'trusted key', passes: true },
    { id: 'issuer', name: 'issuer', value: 'login.example', passes: true },
    { id: 'audience', name: 'for whom', value: token.audience, passes: token.audience === 'readings API' },
    { id: 'time', name: 'valid until', value: '14:30', passes: true },
    { id: 'object', name: 'may read', value: 'only North', passes: station === 'north' },
  ];
  const stop = checks.findIndex(check => !check.passes);
  return {
    label: token.label,
    stoppedBy: stop === -1 ? null : checks[stop].id,
    checks: checks.map((check, index) => ({ ...check, ok: stop !== -1 && index > stop ? null : check.passes })),
  };
}

export const reachTargets = [
  { id: 'queue', name: 'queue', owner: 'worker' },
  { id: 'archive', name: 'archive', owner: 'worker' },
  { id: 'readings', name: 'readings', owner: 'api' },
  { id: 'login', name: 'login service', owner: 'api' },
  { id: 'outside', name: 'other address', owner: null },
];

/** What a taken-over worker can reach. `blocked` names the layer that stops it. */
export function workerReach({ separate, network }) {
  return reachTargets.map(target => {
    const own = target.owner === 'worker';
    const blocked = own ? null : network ? 'network' : separate && target.owner ? 'credential' : null;
    return { ...target, blocked };
  });
}

export const mapCounts = 34;
export const mapBytes = 129;

/** The reference is the written rule. It does not call any of the validators below. */
export const referenceAccepts = (count, bytes) => count >= 1 && count <= 32 && bytes === count + count + count + count;

export const validators = {
  correct: { label: 'Correct', accepts: (count, bytes) => validateBatch(sensors[0], count, bytes).accepted },
  limit: { label: 'Limit off by one', accepts: (count, bytes) => count < 32 && validateBatch(sensors[0], count, bytes).accepted },
  size: { label: 'Size not compared', accepts: count => count >= 1 && count <= 32 },
};

/** Tries every count from 0 to 33 with every size from 0 to 128 bytes. */
export function surveyValidator(id) {
  const accepted = [];
  const wrong = [];
  for (let count = 0; count < mapCounts; count += 1) {
    for (let bytes = 0; bytes < mapBytes; bytes += 1) {
      const result = validators[id].accepts(count, bytes);
      if (result) accepted.push([count, bytes]);
      if (result !== referenceAccepts(count, bytes)) wrong.push([count, bytes]);
    }
  }
  return { accepted, wrong, tried: mapCounts * mapBytes };
}

/** Present first, then reachable, then known to be exploited, then the score. */
export function orderFindings(findings) {
  const rank = finding => [finding.present, finding.present && finding.reachable, finding.present && finding.exploited, finding.score].map(Number);
  return [...findings].sort((a, b) => {
    const [first, second] = [rank(a), rank(b)];
    const index = first.findIndex((value, position) => value !== second[position]);
    return index === -1 ? 0 : second[index] - first[index];
  });
}

/** Rate of refusals in percent. Lost events may have been refusals or not, so they widen the range. */
export function denialRange({ denied, attempts, lost }) {
  const unknown = Math.min(lost, attempts - denied);
  return { low: denied / attempts * 100, high: (denied + unknown) / attempts * 100 };
}
