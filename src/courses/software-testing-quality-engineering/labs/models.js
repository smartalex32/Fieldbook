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
    returns: correctionCases.map(({ depth }) => run(depth)),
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

// Two testers with 8 hours each. Every test fully covers one risk in this model.
export const testerHours = 16;
export const plannedTests = [
  { id: 'layout', name: 'Layout checks', hours: 2, risk: 'clipped heading', harm: 'small' },
  { id: 'export', name: 'Export format', hours: 2, risk: 'odd date format', harm: 'small' },
  { id: 'stale', name: 'Clock and Stale label', hours: 6, risk: 'old reading looks new', harm: 'severe' },
  { id: 'reply', name: 'Lost reply', hours: 5, risk: 'record is lost', harm: 'severe' },
  { id: 'keyboard', name: 'Keyboard run', hours: 3, risk: 'no use by keyboard', harm: 'medium' },
  { id: 'load', name: 'Load test', hours: 6, risk: 'slow in a storm', harm: 'medium' },
];

export function planResult(chosen) {
  const hours = plannedTests.filter(({ id }) => chosen.includes(id)).reduce((sum, test) => sum + test.hours, 0);
  const open = plannedTests.filter(({ id }) => !chosen.includes(id));
  const planned = plannedTests.filter(({ id }) => chosen.includes(id));
  return {
    hours, left: testerHours - hours, open,
    severe: open.filter(({ harm }) => harm === 'severe').length,
    quickOnly: planned.length > 0 && planned.every(({ harm }) => harm === 'small'),
  };
}

export const stationArrows = ['commit', 'early', 'fails', 'confirm', 'repeat'];

/** One event on one reading. `arrow` names the transition that the event used. */
export function stationStep({ state, records, used }, event, faulty) {
  const move = {
    'Pending commit': ['Stored', 'commit'],
    'Pending confirm': ['Pending', 'early'],
    'Stored fail': ['Stored', 'fails'],
    'Stored confirm': ['Published', 'confirm'],
    'Published confirm': ['Published', 'repeat'],
  }[state + ' ' + event];
  if (!move) return { state, records, used, arrow: null };
  const [next, arrow] = move;
  const added = arrow === 'confirm' || (faulty && arrow === 'repeat') ? 1 : 0;
  return { state: next, records: records + added, used: used.includes(arrow) ? used : [...used, arrow], arrow };
}

export const labelParsers = {
  plus: { name: 'Accepts a plus sign', pattern: /^LEVEL:\+?(0|[1-9][0-9]{0,3})$/ },
  zero: { name: 'Accepts a leading zero', pattern: /^LEVEL:([0-9]{1,4})$/ },
  small: { name: 'Accepts small letters', pattern: /^LEVEL:(0|[1-9][0-9]{0,3})$/i },
  right: { name: 'Correct parser', pattern: /^LEVEL:(0|[1-9][0-9]{0,3})$/ },
};

const changed = {
  small: depth => 'level:' + depth,
  zero: depth => 'LEVEL:0' + depth % 1000,
  plus: depth => 'LEVEL:+' + depth,
};
/** Each generator returns a label and the number that a correct parser gives back, or null for a label that it must refuse. */
export const inputKinds = {
  round: { name: 'Round trip', make: draw => ['LEVEL:' + draw % 3001, draw % 3001] },
  small: { name: 'Small letters', make: draw => [changed.small(draw % 3001), null] },
  zero: { name: 'Leading zero', make: draw => [changed.zero(draw % 3001), null] },
  plus: { name: 'Plus sign', make: draw => [changed.plus(draw % 3001), null] },
  random: { name: 'Random changes', make: draw => {
    const change = Object.values(changed)[Math.floor(draw / 3001) % 9];
    return change ? [change(draw % 3001), null] : inputKinds.round.make(draw);
  } },
};

export function parseLabel(text, parser) {
  const level = Number(labelParsers[parser].pattern.exec(text)?.[1] ?? NaN);
  return level <= 3000 ? level : null;
}

/** Forty inputs of one kind from a fixed seed. */
export function generatedRun(kind, parser, count = 40) {
  let seed = 17;
  return Array.from({ length: count }, () => {
    seed = seed * 48271 % 2147483647;
    const [text, wanted] = inputKinds[kind].make(seed);
    return { text, fails: parseLabel(text, parser) !== wanted };
  });
}

/** Shorter versions of a wrongly accepted label. Each one still fails for the same reason. */
export function shrinkLabel(text, parser) {
  const [, head, digits] = /^(level:\+?0?)(.+)$/i.exec(text);
  const tries = [digits.slice(0, 2), digits.slice(0, 1), '0'].map(rest => head + rest);
  return [text, ...tries].filter((label, index, all) => all.indexOf(label) === index && parseLabel(label, parser) !== null);
}

/** The reading was measured at 1000 s. A correction moves the computer clock and not the elapsed timer. */
export function freshness({ now, setBack, source, inclusive }) {
  const shown = source === 'clock' && setBack ? now - 30 : now;
  const age = shown - 1000;
  const stale = inclusive ? age >= 60 : age > 60;
  return { shown, age, stale, wanted: now - 1000 > 60 };
}

export const labelRules = {
  fresh: { code: 'return "Fresh"', run: () => 'Fresh' },
  stale: { code: 'return "Stale"', run: () => 'Stale' },
  from: { code: 'age >= 60 ? "Stale" : "Fresh"', run: age => age !== null && age >= 60 ? 'Stale' : 'Fresh' },
  above: { code: 'age > 60 ? "Stale" : "Fresh"', run: age => age !== null && age > 60 ? 'Stale' : 'Fresh' },
  missing: { code: 'no time ? "Unknown" : age > 60 …', run: age => age === null ? 'Unknown' : age > 60 ? 'Stale' : 'Fresh' },
};
export const labelTests = [
  { id: 'late', name: '61 s old', age: 61, wanted: 'Stale' },
  { id: 'edge', name: '60 s old', age: 60, wanted: 'Fresh' },
  { id: 'none', name: 'no time given', age: null, wanted: 'Unknown' },
];
export const labelResults = (rule, chosen) => labelTests.filter(({ id }) => chosen.includes(id))
  .map(test => ({ ...test, got: labelRules[rule].run(test.age) })).map(test => ({ ...test, ok: test.got === test.wanted }));

// The river is 1200 mm deep in every reply. Only the message changes.
export const providerReplies = {
  same: { name: 'No change', reply: { depth: 1200, unit: 'mm' } },
  metres: { name: 'Depth in metres', reply: { depth: 1.2, unit: 'm' } },
  renamed: { name: 'Field renamed to level', reply: { level: 1200, unit: 'mm' } },
  added: { name: 'Extra field added', reply: { depth: 1200, unit: 'mm', battery: 87 } },
};

export function contractResult(change, checks) {
  const { reply } = providerReplies[change];
  const outcomes = {
    shape: typeof reply.depth === 'number',
    known: reply.depth === 1200 && reply.unit === 'mm',
    exact: Object.keys(reply).join() === 'depth,unit',
  };
  const stopped = checks.some(check => !outcomes[check]);
  return { outcomes, stopped, shown: reply.depth === undefined ? 'no value' : reply.depth + ' mm', usable: reply.depth === 1200 };
}

/** One browser check. The reading appears at `arrival` seconds or never (null). */
export function waitResult(strategy, arrival, { pause = 3, sign = 0.8, deadline = 8 } = {}) {
  if (strategy === 'row') {
    const passed = arrival !== null && arrival <= deadline;
    return { looked: passed ? arrival : deadline, passed, wasted: 0 };
  }
  const looked = strategy === 'pause' ? pause : sign;
  const passed = arrival !== null && arrival <= looked;
  return { looked, passed, wasted: passed ? looked - arrival : 0 };
}

/** Six requests on one worker. An open loop offers on a schedule, a closed loop after each reply. */
export function loadRun(loop, interval, service, count = 6) {
  let free = 0;
  return Array.from({ length: count }, (_, index) => {
    const offer = loop === 'open' ? index * interval : free;
    const start = Math.max(offer, free);
    free = start + service;
    return { offer, start, finish: free };
  });
}

export function loadAt(requests, time) {
  const offered = requests.filter(({ offer }) => offer <= time);
  const done = offered.filter(({ finish }) => finish <= time);
  return {
    offered: offered.length,
    done: done.length,
    waiting: offered.filter(({ start }) => start > time).length,
    slowest: Math.max(0, ...done.map(({ offer, finish }) => finish - offer)),
  };
}

/** Depth in metres, everything else in millimetres. */
export function closeness({ expected, difference, floor, relative }) {
  const larger = expected + difference / 1000;
  const share = relative * larger * 1000;
  const allowance = Math.max(floor, share);
  return { larger, share, allowance, decides: floor >= share ? 'floor' : 'share', passes: difference <= allowance + 1e-9 };
}

export const sharedTests = {
  retry: { name: 'retry test', wants: 'the reply says saved' },
  empty: { name: 'empty-list test', wants: 'no readings' },
  twice: { name: 'duplicate test', wants: 'one O17' },
};
export const testOrders = [
  ['retry', 'empty', 'twice'], ['empty', 'retry', 'twice'], ['twice', 'empty', 'retry'],
  ['retry', 'twice', 'empty'], ['empty', 'twice', 'retry'], ['twice', 'retry', 'empty'],
];

/** The retry and duplicate tests send O17 twice. A faulty product stores it each time. */
export function runTests(order, isolated, faulty) {
  let stored = 0;
  return order.map(id => {
    if (isolated) stored = 0;
    const before = stored;
    if (id !== 'empty') stored = faulty ? stored + 2 : 1;
    const passed = id === 'retry' || (id === 'empty' ? stored === 0 : stored === 1);
    return { id, before, after: stored, passed };
  });
}

export const buildChanges = {
  calibration: 'Calibration file',
  clock: 'Clock rule',
  warning: 'Warning text',
  storage: 'Storage code',
};
export const tracedTests = [
  { id: 'T-11', claim: 'correction', parts: ['calibration'] },
  { id: 'T-17', claim: 'one record', parts: ['storage'] },
  { id: 'T-21', claim: 'Stale label', parts: ['clock', 'warning'] },
  { id: 'T-30', claim: 'whole path', parts: ['calibration', 'clock', 'warning', 'storage'] },
];
export function traceResult(change, rerun) {
  const rows = tracedTests.map(test => {
    const affected = test.parts.includes(change);
    return { ...test, affected, rerun: rerun.includes(test.id), valid: !affected || rerun.includes(test.id) };
  });
  return { rows, outdated: rows.filter(({ valid }) => !valid).length, extra: rows.filter(({ affected, rerun: again }) => again && !affected).length };
}

// Weeks after release at which each remaining fault shows up when the product is fully used.
export const foundBefore = 24;
export const laterFaults = [1, 2, 2, 3, 4, 4, 7, 10, 13, 18];
export function detection(weeks, half) {
  const seen = laterFaults.filter(week => week * (half ? 2 : 1) <= weeks).length;
  return { seen, fraction: foundBefore / (foundBefore + seen) };
}

// Holdout comparisons: rise in millimetres per minute, error in millimetres.
export const holdout = [[0.4, -5], [0.7, 8], [1.1, -11], [1.5, 6], [1.8, 13], [2.2, -9], [2.6, 16], [2.9, -14]];
export const measuredUpTo = 3;
export const modelUses = { exercise: { name: 'Staff exercise', upTo: 3 }, warning: { name: 'Public warning', upTo: 8 } };
export function envelopeResult(use, rise, limit) {
  const within = holdout.filter(([, error]) => Math.abs(error) <= limit).length;
  return {
    within,
    measured: rise <= measuredUpTo,
    errorOk: within === holdout.length,
    supported: within === holdout.length && modelUses[use].upTo <= measuredUpTo,
  };
}
