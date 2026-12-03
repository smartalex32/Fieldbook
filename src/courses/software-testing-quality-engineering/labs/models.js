// Depth is measured in integer millimetres. Expected results come from the specified inclusive interval.
export const depthCases = [
  { depth: -20, partition: 'Below range', expected: false },
  { depth: -1, partition: 'Below range', expected: false, boundary: true },
  { depth: 0, partition: 'In range', expected: true, boundary: true },
  { depth: 1, partition: 'In range', expected: true },
  { depth: 1500, partition: 'In range', expected: true },
  { depth: 2999, partition: 'In range', expected: true },
  { depth: 3000, partition: 'In range', expected: true, boundary: true },
  { depth: 3001, partition: 'Above range', expected: false, boundary: true },
  { depth: 4000, partition: 'Above range', expected: false },
];

export function boundaryResults(selected) {
  const results = depthCases.filter(({ depth }) => selected.includes(depth)).map(test => ({
    ...test,
    actual: test.depth >= 0 && test.depth < 3000,
  }));
  return {
    results,
    partitions: new Set(results.map(({ partition }) => partition)).size,
    boundaries: results.filter(({ boundary }) => boundary).length,
    mismatches: results.filter(({ expected, actual }) => expected !== actual).length,
  };
}

export const correctionCases = [
  { depth: 999, expected: 999 },
  { depth: 1000, expected: 1000 },
  { depth: 1001, expected: 1011 },
];

const mutants = [
  { label: 'Include 1000 mm in the correction', run: depth => depth >= 1000 ? depth + 10 : depth },
  { label: 'Add 9 mm instead of 10 mm', run: depth => depth > 1000 ? depth + 9 : depth },
  { label: 'Subtract 10 mm instead of adding', run: depth => depth > 1000 ? depth - 10 : depth },
];

export function correctionResults(selected, exact) {
  const tests = correctionCases.filter(({ depth }) => selected.includes(depth));
  // The only tracked branch obligations are the true and false outcomes of depth > 1000.
  const coverage = new Set(tests.map(({ depth }) => depth > 1000)).size;
  const results = mutants.map(({ label, run }) => ({
    label,
    detectedBy: tests.filter(({ depth, expected }) => {
      const actual = run(depth);
      return exact ? actual !== expected : !Number.isInteger(actual);
    }).map(({ depth }) => depth),
  }));
  return { coverage, results, killed: results.filter(({ detectedBy }) => detectedBy.length > 0).length };
}

export const splitSchedules = [
  ['A read', 'B read', 'A write', 'B write'],
  ['A read', 'B read', 'B write', 'A write'],
  ['B read', 'A read', 'A write', 'B write'],
  ['B read', 'A read', 'B write', 'A write'],
  ['A read', 'A write', 'B read', 'B write'],
  ['B read', 'B write', 'A read', 'A write'],
];

export const atomicSchedules = [
  ['A increment', 'B increment'],
  ['B increment', 'A increment'],
];

// Schedules preserve each worker's read-before-write order. One counter starts at zero.
export function counterTrace(schedule) {
  let counter = 0;
  const saved = {};
  return schedule.map(step => {
    const [worker, action] = step.split(' ');
    switch (action) {
      case 'read':
        saved[worker] = counter;
        return { step, counter, detail: worker + ' saved ' + saved[worker] };
      case 'write':
        counter = saved[worker] + 1;
        return { step, counter, detail: worker + ' wrote ' + counter };
      case 'increment':
        counter += 1;
        return { step, counter, detail: worker + ' incremented to ' + counter };
    }
    throw new RangeError('Unknown counter action: ' + action);
  });
}

export const evidenceClaims = [
  { id: 'calibration', label: 'Calibration range', initial: 'pass' },
  { id: 'replay', label: 'Replay integrity', initial: 'fail' },
  { id: 'workload', label: 'Performance workload', initial: 'stale' },
];

export const evidenceStatuses = {
  pass: 'Passed on candidate',
  fail: 'Failed on candidate',
  missing: 'No recorded run',
  stale: 'Passed on prior build',
};

const evidenceActions = {
  pass: 'Claim supported for this gate',
  fail: 'Investigate the failing case',
  missing: 'Collect the required result',
  stale: 'Obtain evidence for this candidate',
};

export function releaseDecision(statusByClaim) {
  const results = evidenceClaims.map(({ id, label }) => {
    const status = statusByClaim[id] ?? 'missing';
    return { id, label, status, action: evidenceActions[status] };
  });
  const satisfied = results.filter(({ status }) => status === 'pass').length;
  return { results, satisfied, canPromote: satisfied === evidenceClaims.length };
}
