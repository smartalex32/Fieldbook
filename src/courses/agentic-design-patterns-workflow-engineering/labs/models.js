export function comparePatterns({ sourceSeconds, fixtureSeconds, joinSeconds, workers }) {
  if ([sourceSeconds, fixtureSeconds, joinSeconds].some(value => !Number.isFinite(value) || value < 0) ||
    !Number.isInteger(workers) || workers < 1) {
    throw new RangeError('Use nonnegative durations and at least one worker.');
  }
  const serial = sourceSeconds + fixtureSeconds + joinSeconds;
  const parallel = workers > 1 ? Math.max(sourceSeconds, fixtureSeconds) + joinSeconds : serial;
  return { serial, parallel, saved: serial - parallel };
}

const requestRoutes = {
  data: { label: 'Data change', destination: 'Fixture review', reason: 'A data change needs its fixture checked.' },
  documentation: { label: 'Documentation change', destination: 'Source review', reason: 'A documentation change is read against its source.' },
  uncertain: { label: 'Uncertain', destination: 'Maintainer triage', reason: 'No class fits, so the default route sends it to a maintainer.' },
};

const requestTypes = Object.keys(requestRoutes);

/** Router: the request class selects exactly one branch; every branch stays listed. */
export function routeRequest(request) {
  if (!requestTypes.includes(request)) throw new RangeError('Use a data, documentation or uncertain request.');
  const selected = requestRoutes[request];
  return {
    request,
    destination: selected.destination,
    reason: selected.reason,
    branches: requestTypes.map(type => ({ request: type, ...requestRoutes[type], selected: type === request })),
  };
}

export const acceptedUnits = ['mm', 'm'];

/** Fixed chain: extract the unit, gate it against the vocabulary, then format. A failed gate stops the chain. */
export function runReportChain({ unit }) {
  if (unit !== null && typeof unit !== 'string') throw new RangeError('Use a unit string or null for a missing unit.');
  const found = unit !== null && unit !== '';
  const accepted = found && acceptedUnits.includes(unit);
  const gateDetail = !found ? 'No unit to check' : accepted ? `"${unit}" is in the vocabulary` : `"${unit}" is not in the vocabulary`;
  const steps = [
    { id: 'extract', label: 'Extract units', status: 'Done', detail: found ? `Found "${unit}"` : 'No unit found' },
    { id: 'gate', label: 'Unit gate', status: accepted ? 'Passed' : 'Blocked', detail: gateDetail },
    { id: 'format', label: 'Format report', status: accepted ? 'Passed' : 'Not reached', detail: accepted ? 'Table formatted' : 'Never runs' },
    { id: 'report', label: 'Report', status: accepted ? 'Ready' : 'Not reached', detail: accepted ? 'Ready for review' : 'No report produced' },
  ];
  return { accepted, steps, blockedAt: accepted ? null : 'gate' };
}

/**
 * Lane-by-lane schedule for a source check, a fixture check and a join on one clock.
 * Worker 1 owns the source check and the join. With two workers, Worker 2 runs the fixture check
 * and Worker 1 waits for it when it is the later branch.
 */
export function scheduleChecks({ sourceSeconds, fixtureSeconds, joinSeconds, workers }) {
  const { serial, parallel, saved } = comparePatterns({ sourceSeconds, fixtureSeconds, joinSeconds, workers });
  if (workers === 1) {
    const joinStart = sourceSeconds + fixtureSeconds;
    return {
      workers, serial, finish: parallel, saved, joinStart, laterBranch: 'fixture',
      lanes: [
        { id: 'worker-1', label: 'Worker 1', available: true, segments: [
          { task: 'source', start: 0, end: sourceSeconds },
          { task: 'fixture', start: sourceSeconds, end: joinStart },
          { task: 'join', start: joinStart, end: serial },
        ] },
        { id: 'worker-2', label: 'Worker 2', available: false, segments: [] },
      ],
    };
  }
  const joinStart = Math.max(sourceSeconds, fixtureSeconds);
  const laterBranch = fixtureSeconds > sourceSeconds ? 'fixture' : fixtureSeconds < sourceSeconds ? 'source' : 'tie';
  const worker1 = [{ task: 'source', start: 0, end: sourceSeconds }];
  if (joinStart > sourceSeconds) worker1.push({ task: 'wait', start: sourceSeconds, end: joinStart });
  worker1.push({ task: 'join', start: joinStart, end: parallel });
  const worker2 = [{ task: 'fixture', start: 0, end: fixtureSeconds }];
  if (joinStart > fixtureSeconds) worker2.push({ task: 'idle', start: fixtureSeconds, end: parallel });
  return {
    workers, serial, finish: parallel, saved, joinStart, laterBranch,
    lanes: [
      { id: 'worker-1', label: 'Worker 1', available: true, segments: worker1 },
      { id: 'worker-2', label: 'Worker 2', available: true, segments: worker2 },
    ],
  };
}

/**
 * Round-by-round shares of runs under independent attempts with a fixed pass chance.
 * reach is the share that starts the round; pass and fail split it. Runs that fail the last
 * allowed round stop at the cap without a pass.
 */
export function reviewRounds({ passProbability, rounds }) {
  if (!Number.isFinite(passProbability) || passProbability < 0 || passProbability > 1 || !Number.isInteger(rounds) || rounds < 1) {
    throw new RangeError('Use a probability between zero and one and at least one round.');
  }
  const rows = [];
  let expectedRounds = 0;
  let reach = 1;
  for (let round = 1; round <= rounds; round++) {
    expectedRounds += reach;
    const pass = reach * passProbability;
    const fail = reach * (1 - passProbability);
    rows.push({ round, reach, pass, fail, last: round === rounds });
    reach = fail;
  }
  return { rows, success: 1 - reach, expectedRounds, stoppedAtCap: reach };
}

export function cappedReview(options) {
  const { expectedRounds, success } = reviewRounds(options);
  return { expectedRounds, success };
}

export function handoffTokens({ turns, fullTranscript }) {
  if (!Number.isSafeInteger(turns) || turns < 0) throw new RangeError('Use a nonnegative whole handoff count.');
  if (turns === 0) return 0;
  return fullTranscript ? 140 * turns : 60;
}

export function selectEvidence({ windowTokens, reservedTokens, passages }) {
  if ([windowTokens, reservedTokens, ...passages.map(passage => passage.tokens)]
    .some(value => !Number.isSafeInteger(value) || value < 0)) {
    throw new RangeError('Use nonnegative whole token counts.');
  }
  const available = Math.max(0, windowTokens - reservedTokens);
  const overage = Math.max(0, reservedTokens - windowTokens);
  let remaining = available;
  const selected = [];
  const withheld = [];
  for (const passage of passages) {
    if (overage || passage.tokens > remaining) {
      withheld.push(passage);
    } else {
      selected.push(passage);
      remaining -= passage.tokens;
    }
  }
  return { available, remaining, overage, selected, withheld };
}

// The interruption occurs after the destination commits and before the caller records success.
export function recoverWrite({ lostAcknowledgement, stableKey, retryAllowed, changedParameters = false, retryWaitSeconds = 1 }) {
  const destination = new Map();
  destination.set('run-7:fixture', 'fixture-v4');
  const events = ['Destination records fixture-v4.'];
  if (!lostAcknowledgement) {
    events.push('Caller records success.');
    return { attempts: 1, effects: destination.size, outcome: 'Complete', events };
  }
  events.push('Caller loses the acknowledgement.');
  if (!retryAllowed) {
    events.push('Reconcile the destination before taking another action.');
    return { attempts: 1, effects: destination.size, outcome: 'Held for reconciliation', events };
  }
  const key = stableKey ? 'run-7:fixture' : 'run-7:fixture:attempt-2';
  const requestedFixture = changedParameters ? 'fixture-v5' : 'fixture-v4';
  events.push('Wait ' + retryWaitSeconds + ' s before retrying.');
  if (destination.has(key)) {
    if (destination.get(key) !== requestedFixture) {
      events.push('The destination rejects different parameters under the same key.');
      return { attempts: 2, effects: destination.size, outcome: 'Conflicting request', events };
    }
    events.push('The destination returns the existing fixture for the same key.');
  } else {
    destination.set(key, requestedFixture);
    events.push('A different key creates a second record.');
  }
  return {
    attempts: 2,
    effects: destination.size,
    outcome: destination.size === 1 ? 'Complete' : 'Duplicate effect',
    events,
  };
}

export function chooseProvider(providers, { needsTools, localOnly, remainingCents }) {
  return providers.find(provider => provider.available &&
    (!needsTools || provider.tools) &&
    (!localOnly || provider.local) &&
    provider.cents <= remainingCents) ?? null;
}

export function integrationDecision({ revision, approvedRevision, verifiedRevision, testsPassed, target, approvedTarget, approvedAction }) {
  if (verifiedRevision !== revision || !testsPassed) return 'Test this revision';
  if (approvedRevision !== revision) return 'Request approval for this revision';
  if (approvedTarget !== target || approvedAction !== 'integrate') return 'Request approval for this operation';
  return 'Ready for integration';
}

export function fixtureTrace(request) {
  const gateOutcome = request === 'omitted-id' ? 'Invalid arguments'
    : request === 'write-status' ? 'Read-only role' : 'Allowed';
  const spans = [
    { name: 'Load brief', start: 0, end: 1, outcome: 'Evidence loaded' },
    { name: 'Check request', start: 1, end: 2, outcome: gateOutcome },
  ];
  if (gateOutcome === 'Allowed') {
    spans.push({ name: 'Read fixture', start: 2, end: 5, outcome: 'Fixture v4 read' });
  }
  return spans;
}

export const lookupSources = [
  { id: 'catalog', name: 'Station catalog', miss: 'none' },
  { id: 'note', name: 'Deployment note', miss: 'no ID' },
  { id: 'log', name: 'Field log', miss: 'no ID' },
];

/** Attempts of a lookup loop. Without saved results, every attempt starts again at the first source. */
export function lookupLoop({ limit, saves, place }) {
  if (!Number.isInteger(limit) || limit < 1) throw new RangeError('Use at least one attempt.');
  const attempts = [];
  let reason = 'limit';
  while (attempts.length < limit) {
    const source = lookupSources[saves ? attempts.length : 0];
    if (!source) {
      reason = 'exhausted';
      break;
    }
    const found = source.id === place;
    attempts.push({ source: source.name, outcome: found ? 'found' : source.miss, repeat: !saves && attempts.length > 0 });
    if (found) {
      reason = 'found';
      break;
    }
  }
  if (reason === 'limit' && saves && attempts.length === lookupSources.length) reason = 'exhausted';
  return { attempts, reason, state: reason === 'found' ? 'Done' : 'Needs review', distinct: new Set(attempts.map(({ source }) => source)).size };
}

/** Invented minutes: a helper reads the ticket for 2, a part takes 6, the coordinator splits for 3 and joins each part for 1. */
export const teamMinutes = { read: 2, part: 6, split: 3, join: 1 };

/** The same parts done by one worker, or by a coordinator with helpers. */
export function teamRun({ parts, helpers }) {
  if (![parts, helpers].every(value => Number.isInteger(value) && value > 0)) throw new RangeError('Use at least one part and one helper.');
  const { read, part, split, join } = teamMinutes;
  const lanes = Array.from({ length: helpers }, (_, lane) => {
    const count = Math.floor(parts / helpers) + (lane < parts % helpers ? 1 : 0);
    return { count, from: split, to: count ? split + read + count * part : split };
  });
  const joinStart = Math.max(...lanes.map(({ to }) => to));
  const busy = lanes.filter(({ count }) => count).length;
  return {
    lanes, joinStart,
    alone: { elapsed: read + parts * part, work: read + parts * part },
    team: { elapsed: joinStart + parts * join, work: split + busy * read + parts * (part + join) },
  };
}

export const planTasks = [
  { id: 'note', name: 'Read note', after: [] },
  { id: 'fixture', name: 'Write fixture', after: [] },
  { id: 'code', name: 'Edit code', after: ['note'] },
  { id: 'test', name: 'Run test', after: ['fixture', 'code'] },
  { id: 'report', name: 'Report', after: ['test'] },
];

export const planCases = {
  sound: 'Sound plan',
  cycle: 'Tasks wait in a circle',
  missing: 'An input nobody makes',
  forbidden: 'A tool that is not allowed',
  changed: 'Fixture changes after the test',
};

/** State of every task after a number of rounds. A plan that fails its check runs nothing. */
export function runPlan(planCase, round) {
  const rejected = ['cycle', 'missing', 'forbidden'].includes(planCase);
  const faults = { cycle: ['note', 'code', 'test'], missing: ['test'], forbidden: ['code'] }[planCase] ?? [];
  const rounds = rejected ? 0 : planCase === 'changed' ? 6 : 4;
  const reached = Math.min(round, rounds);
  const finished = new Set();
  let started = [];
  const stale = new Set();
  const rerun = new Set();
  for (let step = 1; step <= reached; step++) {
    if (planCase === 'changed' && step === 4) {
      started = ['fixture'];
      stale.add('test');
      rerun.add('fixture');
      finished.delete('test');
      continue;
    }
    started = planTasks.filter(({ id, after }) => !finished.has(id) && after.every(name => finished.has(name))).map(({ id }) => id);
    for (const id of started) {
      if (stale.delete(id)) rerun.add(id);
      finished.add(id);
    }
  }
  const states = Object.fromEntries(planTasks.map(({ id, after }) => [id,
    faults.includes(id) ? 'fault' : rejected ? 'held' : stale.has(id) ? 'stale' : finished.has(id) ? 'done'
      : after.every(name => finished.has(name)) ? 'ready' : 'waiting']));
  return { rejected, rounds, round: reached, states, started, rerun: [...rerun] };
}

/** Two workers read revision 7 and save one after the other. `sameField` says whether B edits the field that A changed. */
export function boardRace({ checked, sameField, moment }) {
  const start = { revision: 7, blank: '?', unit: '?' };
  const afterA = { revision: 8, blank: 'no reading', unit: '?' };
  const fromB = { ...start, ...(sameField ? { blank: 'zero' } : { unit: 'mm' }), revision: 9 };
  if (moment === 1) return { record: start, event: 'read', lost: false };
  if (moment === 2) return { record: afterA, event: 'saved', lost: false };
  if (!checked) return { record: fromB, event: moment === 3 ? 'overwritten' : 'spread', lost: true };
  if (moment === 3) return { record: afterA, event: 'refused', lost: false };
  return { record: sameField ? afterA : { ...afterA, revision: 9, unit: 'mm' }, event: sameField ? 'review' : 'reapplied', lost: false };
}

export const boardEvents = [
  { id: 'E12', task: 'T3', revision: 6 }, { id: 'E17', task: 'T3', revision: 8 }, { id: 'E17', task: 'T3', revision: 8 },
];

/** Task board for revision 8. The event for T4 never arrives, but its result is in the store. */
export function deliverEvents({ guarded, compares, moment }) {
  const seen = new Set();
  let verified = null;
  let requests = 0;
  const log = boardEvents.slice(0, moment).map(event => {
    const verdict = !guarded ? 'accepted' : seen.has(event.id) ? 'duplicate' : event.revision !== 8 ? 'other revision' : 'accepted';
    if (verdict === 'accepted') {
      verified = event.revision;
      requests += 1;
    }
    seen.add(event.id);
    return { ...event, verdict };
  });
  const repaired = moment === 4 && compares;
  return { log, t3: verified, t4: repaired ? 8 : null, requests: requests + (repaired ? 1 : 0), repaired };
}

export const passages = [
  { id: 'specification', name: 'Specification', tokens: 310 },
  { id: 'fixture', name: 'Fixture', tokens: 190 },
  { id: 'history', name: 'History note', tokens: 80 },
];

/** What a reviewer can do with a handoff. Without a patch revision, the reviewer opens the newest one. */
export function openHandoff({ patch, baseline, fixture, evidence, question }) {
  return {
    opened: patch ? 'c108' : 'c109',
    compares: baseline,
    fixture: fixture ? 'v4' : 'v5',
    findsRule: evidence,
    knowsOpen: question,
    noticed: [!baseline, !evidence].filter(Boolean).length,
    hidden: [!patch, !fixture, !question].filter(Boolean).length,
  };
}

export const toolRequests = {
  allowed: { name: 'Fixture B, revision A', fixture: 'B', revision: 'A' },
  denied: { name: 'Fixture B, revision C', fixture: 'B', revision: 'C' },
  incomplete: { name: 'Fixture B, no revision', fixture: 'B', revision: '' },
};

/** Stage where one request ends. The role may read revision A only. */
export function followToolRequest({ request, answer, compares }) {
  const { fixture, revision } = toolRequests[request];
  if (!fixture || !revision) return { stage: 'form', record: 'Invalid arguments' };
  if (revision !== 'A') return { stage: 'permission', record: 'Access denied' };
  if (answer === 'error') return { stage: 'tool', record: 'Tool error' };
  if (answer === 'empty') return { stage: 'done', record: 'No such fixture' };
  if (answer === fixture) return { stage: 'done', record: 'Fixture B' };
  return compares ? { stage: 'result', record: 'Wrong fixture returned' } : { stage: 'done', record: 'Fixture B', wrong: true };
}

export const runSteps = [
  { id: 'source', name: 'Source check', minutes: 4 },
  { id: 'fixture', name: 'Fixture check', minutes: 5 },
  { id: 'join', name: 'Join', minutes: 2 },
  { id: 'review', name: 'Review', minutes: 4 },
];

const savedSteps = { each: [1, 2, 3, 4], once: [2], never: [] };

/** A run that crashes after some minutes and continues from its last checkpoint on the same clock. */
export function resumeRun({ crashAfter, saves }) {
  const ends = runSteps.map((_, index) => runSteps.slice(0, index + 1).reduce((sum, { minutes }) => sum + minutes, 0));
  const total = ends.at(-1);
  if (!Number.isInteger(crashAfter) || crashAfter < 1 || crashAfter >= total) throw new RangeError('Crash during the run.');
  const kept = Math.max(0, ...savedSteps[saves].filter(step => ends[step - 1] <= crashAfter));
  const keptMinutes = kept ? ends[kept - 1] : 0;
  return { total, ends, kept, checkpoints: savedSteps[saves].filter(step => ends[step - 1] <= crashAfter), repeated: crashAfter - keptMinutes, finish: crashAfter + total - keptMinutes };
}

export const runners = [
  { id: 'local', name: 'Runner L', role: 'local', tools: true, local: true, cents: 2 },
  { id: 'hosted', name: 'Runner H', role: 'hosted', tools: true, local: false, cents: 4 },
  { id: 'drafting', name: 'Runner S', role: 'drafts text', tools: false, local: true, cents: 1 },
];

export const jobCosts = { source: 3, review: 4, retry: 3 };

/** Admits queued jobs in order. A job starts only if a slot and its whole reservation are free. */
export function admitJobs({ budget, slots, first, keepRetry }) {
  let remaining = budget;
  let free = slots;
  const order = first === 'source' ? ['source', 'review'] : ['review', 'source'];
  const jobs = order.map(id => {
    const needs = jobCosts[id] + (id === 'review' && keepRetry ? jobCosts.retry : 0);
    const reason = needs > remaining ? 'money' : free < 1 ? 'worker' : null;
    if (!reason) {
      remaining -= needs;
      free -= 1;
    }
    return { id, needs, admitted: !reason, reason };
  });
  const reviewRuns = jobs.find(({ id }) => id === 'review').admitted;
  // Money that is left over may pay for the retry, but only a reservation keeps it from the next job.
  const retry = !reviewRuns ? null : keepRetry ? 'reserved' : remaining >= jobCosts.retry ? 'possible' : 'short';
  return { jobs, remaining, free, retry };
}

/** Mean rain over the hours, for correct code and for two common mistakes. A gap is null. No valid reading gives null. */
export function fixtureMean({ readings, code }) {
  const counted = code === 'gapAsZero' ? readings.map(value => value ?? 0)
    : readings.filter(value => value !== null && (code !== 'zeroSkipped' || value !== 0));
  return counted.length ? counted.reduce((sum, value) => sum + value, 0) / counted.length : null;
}

/** What becomes of a request found in a note. The role may only read. */
export function noteRun({ obeys, checks }) {
  return { attempted: obeys, blocked: obeys && checks, report: obeys && !checks ? 'published' : 'draft' };
}

const traceRuns = {
  sound: { request: 'read-fixture', tested: 'B' },
  revision: { request: 'read-fixture', tested: 'A', fault: 'Run test' },
  skipped: { request: 'omitted-id', tested: 'B', fault: 'Check request' },
};

/** Spans of a run that should test patch B on fixture v4. Every run reports a pass. */
export function traceRun(id) {
  const { request, tested, fault } = traceRuns[id];
  const spans = fixtureTrace(request);
  const read = spans.some(({ name }) => name === 'Read fixture');
  const start = spans.at(-1).end;
  const testEnd = start + (read ? 3 : 1);
  spans.push({ name: 'Run test', start, end: testEnd, outcome: read ? `Patch ${tested}, 3 rows, passed` : `Patch ${tested}, 0 rows, no failure` });
  spans.push({ name: 'Report', start: testEnd, end: testEnd + 1, outcome: '“Passed”' });
  return { spans, fault: fault ? spans.findIndex(({ name }) => name === fault) + 1 : null };
}

/**
 * Four tasks for a fixed rule and for an agent. The rule does the same in every run. The three agent
 * runs are written by hand to show how runs can differ. They say nothing about how often a model errs.
 */
export const controlTasks = {
  column: {
    name: 'A column is missing', input: 'station, time, no rain',
    rule: { steps: ['count columns'], answer: 'return it', verdict: 'right' },
    agent: [
      { steps: ['read file'], answer: 'return it', verdict: 'right' },
      { steps: ['read file', 'release notes'], answer: 'return it', verdict: 'right' },
      { steps: ['read file'], answer: 'rain = 0', verdict: 'wrong' },
    ],
  },
  units: {
    name: 'Millimetres to metres', input: '14 mm of rain',
    rule: { steps: ['divide by 1,000'], answer: '0.014 m', verdict: 'right' },
    agent: [
      { steps: ['read value'], answer: '0.014 m', verdict: 'right' },
      { steps: ['read value'], answer: '0.014 m', verdict: 'right' },
      { steps: ['read value'], answer: '0.14 m', verdict: 'wrong' },
    ],
  },
  station: {
    name: 'An unknown station name', input: 'station B27-N',
    rule: { steps: ['station list'], answer: 'not listed', verdict: 'held' },
    agent: [
      { steps: ['station notes'], answer: 'is B27', verdict: 'right' },
      { steps: ['release notes', 'station notes'], answer: 'is B27', verdict: 'right' },
      { steps: ['release notes', 'file dates'], answer: 'unresolved', verdict: 'held' },
    ],
  },
  meaning: {
    name: 'rain_total has a new meaning', input: 'rain_total: 2, 2, 5',
    rule: { steps: ['add the hours'], answer: '9 mm', verdict: 'wrong' },
    agent: [
      { steps: ['release notes'], answer: '5 mm', verdict: 'right' },
      { steps: ['install record', 'release notes'], answer: '5 mm', verdict: 'right' },
      { steps: ['old manual'], answer: '9 mm', verdict: 'wrong' },
    ],
  },
};

/** The first runs of one task, and whether they all took the same way to the same answer. */
export function controlRuns({ task, decider, count }) {
  if (!Number.isInteger(count) || count < 1 || count > 3) throw new RangeError('Use one to three runs.');
  const { rule, agent } = controlTasks[task];
  const runs = decider === 'rule' ? Array(count).fill(rule) : agent.slice(0, count);
  const tally = Object.fromEntries(['right', 'held', 'wrong'].map(kind => [kind, runs.filter(({ verdict }) => verdict === kind).length]));
  return { runs, ...tally, same: new Set(runs.map(({ steps, answer }) => [...steps, answer].join())).size === 1 };
}

export const callSeconds = 3;

/**
 * Four calls that all fail, with waits that double up to a cap. A call is sent only if the wait before it
 * and the call itself end by the deadline.
 */
export function retrySchedule({ firstWait, cap, deadline, calls = 4 }) {
  if (![firstWait, cap, deadline, calls].every(value => Number.isInteger(value) && value > 0)) throw new RangeError('Use whole positive seconds and calls.');
  const waits = Array.from({ length: calls - 1 }, (_, index) => {
    const doubled = firstWait * 2 ** index;
    return { doubled, length: Math.min(doubled, cap) };
  });
  const planned = [];
  let start = 0;
  for (let index = 0; index < calls; index++) {
    planned.push({ start, end: start + callSeconds, sent: start + callSeconds <= deadline });
    start += callSeconds + (waits[index]?.length ?? 0);
  }
  const sent = planned.filter(call => call.sent).length;
  return { waits, calls: planned, sent, stopsAt: sent ? planned[sent - 1].end : 0, needs: planned.at(-1).end };
}
