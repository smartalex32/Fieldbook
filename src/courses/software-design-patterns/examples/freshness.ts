type Status = 'fresh' | 'stale' | 'future' | 'unsupported';
type Fixture = Readonly<{ channel: string; observedSecond: number; expected: Status }>;
type Clock = () => number;
type Classifier = (channel: string, observedSecond: number) => Status;
type Strategy = (ageSeconds: number) => Status;

const referenceSecond = 1000;
const referenceClock: Clock = () => referenceSecond;

// Stage 0
function inline(channel: string, observedSecond: number): Status {
  if (channel === 'surface') {
    const age = referenceClock() - observedSecond;
    if (age < 0) return 'future';
    return age <= 60 ? 'fresh' : 'stale';
  }
  if (channel === 'mast') {
    const age = referenceClock() - observedSecond;
    if (age < 0) return 'future';
    return age <= 30 ? 'fresh' : 'stale';
  }
  if (channel === 'archive') {
    const age = referenceClock() - observedSecond;
    if (age < 0) return 'future';
    return age <= 300 ? 'fresh' : 'stale';
  }
  return 'unsupported';
}

// Stage 1
function classifyAge(ageSeconds: number, maxAgeSeconds: number): Status {
  if (ageSeconds < 0) return 'future';
  return ageSeconds <= maxAgeSeconds ? 'fresh' : 'stale';
}

function extracted(channel: string, observedSecond: number): Status {
  if (channel === 'surface') return classifyAge(referenceClock() - observedSecond, 60);
  if (channel === 'mast') return classifyAge(referenceClock() - observedSecond, 30);
  if (channel === 'archive') return classifyAge(referenceClock() - observedSecond, 300);
  return 'unsupported';
}

// Stage 2
function withLimit(maxAgeSeconds: number): Strategy {
  return (ageSeconds) => classifyAge(ageSeconds, maxAgeSeconds);
}

const policies = new Map([
  ['surface', withLimit(60)],
  ['mast', withLimit(30)],
  ['archive', withLimit(300)],
]);

function registered(channel: string, observedSecond: number): Status {
  const strategy = policies.get(channel);
  if (!strategy) return 'unsupported';
  return strategy(referenceClock() - observedSecond);
}

// Stage 3
function createClassifier(clock: Clock, policyRegistry: ReadonlyMap<string, Strategy>): Classifier {
  return (channel, observedSecond) => {
    const strategy = policyRegistry.get(channel);
    if (!strategy) return 'unsupported';
    return strategy(clock() - observedSecond);
  };
}

const injected = createClassifier(referenceClock, policies);

// Fixtures
const fixtures: readonly Fixture[] = [
  { channel: 'surface', observedSecond: 940, expected: 'fresh' },
  { channel: 'surface', observedSecond: 939, expected: 'stale' },
  { channel: 'mast', observedSecond: 970, expected: 'fresh' },
  { channel: 'mast', observedSecond: 969, expected: 'stale' },
  { channel: 'archive', observedSecond: 700, expected: 'fresh' },
  { channel: 'archive', observedSecond: 699, expected: 'stale' },
  { channel: 'archive', observedSecond: 1001, expected: 'future' },
  { channel: 'other', observedSecond: 1001, expected: 'unsupported' },
];

const stages: readonly Classifier[] = [inline, extracted, registered, injected];

// Times are integer seconds on a common synthetic clock. Fixture expectations
// hold at referenceSecond. A later clock deliberately changes observable age.
export function runFreshnessStage(stage: number, advanceSeconds = 0) {
  const classify = stage === 3 && advanceSeconds !== 0
    ? createClassifier(() => referenceSecond + advanceSeconds, policies)
    : stages[stage];
  return fixtures.map(fixture => ({
    ...fixture,
    ageSeconds: referenceSecond + (stage === 3 ? advanceSeconds : 0) - fixture.observedSecond,
    actual: classify(fixture.channel, fixture.observedSecond),
  }));
}
