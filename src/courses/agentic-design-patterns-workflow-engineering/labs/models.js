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
