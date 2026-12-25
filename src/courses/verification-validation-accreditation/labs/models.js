// The benchmark holds ambient and cooling rate constant. Apply 2–16
// coarse steps, then double and quadruple that count at the same 600 s endpoint.
export function convergenceStudy(coarseSteps) {
  const start = 10; // Temperature excess, K.
  const duration = 600; // s.
  const rate = 1 / duration; // s⁻¹.
  const exact = start * Math.exp(-rate * duration);
  const runs = [coarseSteps, 2 * coarseSteps, 4 * coarseSteps].map(steps => {
    const step = duration / steps;
    let excess = start;
    for (let index = 0; index < steps; index += 1) {
      excess -= rate * step * excess;
    }
    return { steps, step, excess, error: Math.abs(exact - excess) };
  });
  const orders = [
    Math.log2(runs[0].error / runs[1].error),
    Math.log2(runs[1].error / runs[2].error),
  ];
  return { exact, runs, orders };
}

// Fan setting is 0 (low) or 1 (high), opening is a fraction of full travel,
// and the interaction coefficient is in K. This synthetic surface has no noise.
export function factorialComparison(opening, interaction) {
  const excess = (fan, vent) => 6 - 2 * fan - vent - interaction * fan * vent;
  const shut = [excess(0, 0), excess(1, 0)];
  const open = [excess(0, opening), excess(1, opening)];
  const shutEffect = shut[0] - shut[1];
  const openEffect = open[0] - open[1];
  return { shut, open, shutEffect, openEffect, contrast: openEffect - shutEffect };
}

export const agreementMargin = 0.5; // K, inclusive.
export const agreement = {
  supported: 'Within margin',
  inconclusive: 'Inconclusive',
  outside: 'Outside margin',
};

export function classifyAgreement(lower, upper) {
  if (lower >= -agreementMargin && upper <= agreementMargin) return agreement.supported;
  if (upper < -agreementMargin || lower > agreementMargin) return agreement.outside;
  return agreement.inconclusive;
}

const residualOffsets = [-0.4, 0.2, 0.1, -0.2, 0.4, -0.1, 0, 0, -0.3, 0.3];
const studentCritical = 2.262; // Two-sided 95%, nine degrees of freedom (NIST table).

// Shift and offsets are in K. Scale is dimensionless. These ten values
// illustrate interval mechanics and do not represent collected observations.
export function pairedComparison(shift, scale) {
  const differences = residualOffsets.map(offset => shift + scale * offset);
  const count = differences.length;
  const mean = differences.reduce((total, difference) => total + difference, 0) / count;
  const sumSquares = differences.reduce((total, difference) => total + (difference - mean) ** 2, 0);
  const deviation = Math.sqrt(sumSquares / (count - 1));
  const halfWidth = studentCritical * deviation / Math.sqrt(count);
  const lower = mean - halfWidth;
  const upper = mean + halfWidth;
  return { differences, mean, deviation, lower, upper, status: classifyAgreement(lower, upper) };
}

export const numericalBudget = 0.10; // K, inclusive.
export const numericalEvidence = {
  supported: 'Within 0.10 K budget',
  exceeded: 'Exceeds 0.10 K budget',
  missing: 'Missing',
};

// The three variable gates assume the other eligibility evidence is already met.
export function evidenceRecommendation({ inScope, numerical, comparison }) {
  const reasons = [];
  if (!inScope) reasons.push('Production control is outside the bench screening envelope.');
  if (numerical === numericalEvidence.exceeded) reasons.push('Numerical error exceeds the benchmark budget.');
  if (numerical === numericalEvidence.missing) reasons.push('The numerical error study is missing.');
  if (comparison === agreement.inconclusive) reasons.push('The observed interval crosses an agreement boundary.');
  if (comparison === agreement.outside) reasons.push('The observed interval lies entirely outside the agreement margin.');

  if (!inScope || numerical === numericalEvidence.exceeded || comparison === agreement.outside) {
    return { status: 'Decline as proposed', reasons };
  }
  if (reasons.length) return { status: 'Collect more evidence', reasons };
  return {
    status: 'Eligible for scoped review',
    reasons: ['Screen two fixed bench settings with supervised physical confirmation. The bench supervisor owns acceptance.'],
  };
}

/** Exact temperature excess of the one-temperature model, K. */
export const cooling = (time, { start = 10, rate = 1 / 600 } = {}) => start * Math.exp(-rate * time);

/** Every state of a forward Euler run over 600 s, as [time, excess]. */
export function eulerPath(steps, { start = 10, rate = 1 / 600 } = {}) {
  const step = 600 / steps;
  return Array.from({ length: steps + 1 }, (_, index) => [index * step, start * (1 - rate * step) ** index]);
}

// Synthetic enclosure with two air zones that start 10 K above ambient. The fan cools the centre directly.
// The corner cools through the walls and by mixing with the centre. Mixing and the loss to outside air grow with vent opening (0 to 1).
export function twoZoneCooling(opening, duration = 600) {
  const vented = 0.0005 * (opening - 0.1); // extra loss to outside air through a wider vent, s⁻¹
  const [centreRate, cornerRate, mixing] = [0.00214 + vented, 0.0006 + vented, 0.0017 + 0.0108 * opening]; // s⁻¹
  const slope = (centre, corner) => [-centreRate * centre - mixing * (centre - corner), -cornerRate * corner + mixing * (centre - corner)];
  const step = 5;
  const points = [{ time: 0, centre: 10, corner: 10 }];
  for (let time = step; time <= duration; time += step) {
    const { centre, corner } = points.at(-1);
    const [a, b] = slope(centre, corner);
    const [a2, b2] = slope(centre + step * a, corner + step * b);
    points.push({ time, centre: centre + step * (a + a2) / 2, corner: corner + step * (b + b2) / 2 });
  }
  return points;
}
export const probeAllowance = 0.5; // K between probes, inclusive.

// A two-step cooling program with one possible fault. Fixtures state the hand-worked records at 0, 300 and 600 s.
export const testCases = {
  cooling: { rate: 1 / 600, expected: [10, 5, 2.5] },
  constant: { rate: 0, expected: [10, 10, 10] },
};
export const faults = {
  none: 'No fault',
  early: 'Reports one record early',
  minutes: 'Reads a 5 min step as 5 s',
  rate: 'Cooling rate 1.5 times too large',
  sign: 'Sign of the cooling reversed',
};
export function runWithFault(fault, testCase) {
  const { rate, expected } = testCases[testCase];
  const step = fault === 'minutes' ? 5 : 300;
  const factor = 1 - (fault === 'rate' ? 1.5 : fault === 'sign' ? -1 : 1) * rate * step;
  const records = [10, 10 * factor, 10 * factor ** 2];
  const reported = records[fault === 'early' ? 1 : 2];
  return {
    records, reported, expected,
    knownAnswer: Math.abs(reported - expected[2]) < 1e-9,
    property: records.every((value, index) => value >= 0 && (index === 0 || value <= records[index - 1])),
  };
}

// One synthetic bench log. The heater goes off at 45 s on the logger clock and the excess is 3.8 K at 600 s after that.
export const loggerShutoff = 45;
export const loggedExcess = clock => clock <= loggerShutoff ? 10 : 10 * 0.38 ** ((clock - loggerShutoff) / 600);

// Park–Miller generator, one stream per seed.
export function generator(seed) {
  let state = seed;
  return () => { state = state * 48271 % 2147483647; return state / 2147483647; };
}

const centralRate = 0.00175; // s⁻¹, middle of the 0.0015–0.0020 range in the lesson.
/** Draws start and rate evenly from their ranges and propagates each pair to 600 s. */
export function propagateRanges({ startHalf, rateHalf, draws }, seed = 2026) {
  const next = generator(seed);
  const runs = Array.from({ length: draws }, () => {
    const start = 10 + startHalf * (2 * next() - 1);
    const rate = centralRate + rateHalf * (2 * next() - 1);
    return { start, rate, end: cooling(600, { start, rate }) };
  });
  const ends = runs.map(run => run.end).sort((a, b) => a - b);
  const mean = ends.reduce((total, end) => total + end, 0) / draws;
  const deviation = Math.sqrt(ends.reduce((total, end) => total + (end - mean) ** 2, 0) / (draws - 1));
  return {
    runs, ends, mean, standardError: deviation / Math.sqrt(draws),
    lowest: cooling(600, { start: 10 - startHalf, rate: centralRate + rateHalf }),
    highest: cooling(600, { start: 10 + startHalf, rate: centralRate - rateHalf }),
  };
}

export const calibrationRun = { start: 10, end: 4 };
export const holdoutRun = { start: 12, end: 5.3 };
export const fittedRate = -Math.log(calibrationRun.end / calibrationRun.start) / 600;
/** Prediction minus observation at 600 s for one run. */
export const endpointGap = ({ start, end }, rate) => cooling(600, { start, rate }) - end;

// Evidence in the teaching package and the parts each item was produced with.
export const evidenceItems = [
  { id: 'E-07', name: 'step-size study', uses: ['solver'] },
  { id: 'E-11', name: 'bench agreement', uses: ['solver', 'parser', 'air'] },
  { id: 'E-13', name: 'fan ranking', uses: ['solver', 'parser', 'air'] },
];
export const changes = {
  wording: { label: 'New wording on the help page', part: null },
  solver: { label: 'New default time step', part: 'solver' },
  parser: { label: 'New rule for reading log times', part: 'parser' },
  air: { label: 'New screen on the vent', part: 'air' },
};
export const affectedEvidence = change => evidenceItems.filter(item => item.uses.includes(changes[change].part)).map(item => item.id);

/** Thirty weekly checks. The new screen shifts the residual from week 13 on. A review opens after `needed` misses in a row. */
export function weeklyChecks(shift, needed, seed = 15) {
  const next = generator(seed);
  const normal = () => Math.sqrt(-2 * Math.log(next())) * Math.cos(2 * Math.PI * next());
  let run = 0;
  let review = null;
  let detected = null; // first week from the change on in which the rule is met
  const weeks = Array.from({ length: 30 }, (_, index) => {
    const week = index + 1;
    const residual = 0.26 * normal() + (week >= screenWeek ? shift : 0);
    const miss = Math.abs(residual) > agreementMargin;
    run = miss ? run + 1 : 0;
    if (review === null && run >= needed) review = week;
    if (detected === null && week >= screenWeek && run >= needed) detected = week;
    return { week, residual, miss };
  });
  return { weeks, review, detected };
}
export const screenWeek = 13;
