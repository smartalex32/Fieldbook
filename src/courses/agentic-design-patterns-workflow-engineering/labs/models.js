export function comparePatterns({ sourceSeconds, fixtureSeconds, joinSeconds, workers }) {
  if ([sourceSeconds, fixtureSeconds, joinSeconds].some(value => !Number.isFinite(value) || value < 0) ||
    !Number.isInteger(workers) || workers < 1) {
    throw new RangeError('Use nonnegative durations and at least one worker.');
  }
  const serial = sourceSeconds + fixtureSeconds + joinSeconds;
  const parallel = workers > 1 ? Math.max(sourceSeconds, fixtureSeconds) + joinSeconds : serial;
  return { serial, parallel, saved: serial - parallel };
}

export function cappedReview({ passProbability, rounds }) {
  if (!Number.isFinite(passProbability) || passProbability < 0 || passProbability > 1 || !Number.isInteger(rounds) || rounds < 1) {
    throw new RangeError('Use a probability between zero and one and at least one round.');
  }
  let expectedRounds = 0;
  let unfinished = 1;
  for (let round = 0; round < rounds; round++) {
    expectedRounds += unfinished;
    unfinished *= 1 - passProbability;
  }
  return { expectedRounds, success: 1 - unfinished };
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
