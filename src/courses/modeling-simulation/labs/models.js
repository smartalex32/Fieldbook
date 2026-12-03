export const intakeTrace = {
  arrivals: [0, 30, 80, 125],
  durations: [80, 45, 40, 30],
};

export function simulateIntake(arrivals, durations, bays) {
  if (!Number.isInteger(bays) || bays < 1 || arrivals.length !== durations.length) {
    throw new RangeError('Use at least one bay and one duration per arrival.');
  }
  const availableAt = Array(bays).fill(0);
  let maxWait = 0;
  const trucks = arrivals.map((arrival, index) => {
    const duration = durations[index];
    if (!Number.isFinite(arrival) || arrival < 0 || (index > 0 && arrival < arrivals[index - 1])
      || !Number.isFinite(duration) || duration < 0) {
      throw new RangeError('Use ordered, nonnegative arrival times and nonnegative service durations.');
    }
    // Strict comparison keeps the lower bay number when availability times tie.
    let bay = 0;
    for (let candidate = 1; candidate < bays; candidate++) {
      if (availableAt[candidate] < availableAt[bay]) bay = candidate;
    }
    const start = Math.max(arrival, availableAt[bay]);
    const finish = start + duration;
    availableAt[bay] = finish;
    const wait = start - arrival;
    maxWait = Math.max(maxWait, wait);
    return { arrival, start, finish, wait, bay: bay + 1 };
  });
  return { trucks, maxWait };
}

export const tankBenchmark = {
  initialVolume: 100,
  rate: 0.01,
  horizon: 200,
};

export function tankVolume(time, { initialVolume, rate } = tankBenchmark) {
  return initialVolume * Math.exp(-rate * time);
}

export function simulateTank(steps, settings = tankBenchmark) {
  const { initialVolume, rate, horizon } = settings;
  if (!Number.isInteger(steps) || steps < 1
    || !Number.isFinite(initialVolume) || initialVolume < 0
    || !Number.isFinite(rate) || rate < 0
    || !Number.isFinite(horizon) || horizon <= 0) {
    throw new RangeError('Use a positive step count and horizon, with finite nonnegative volume and rate.');
  }
  const stepSize = horizon / steps;
  let volume = initialVolume;
  const points = [{ time: 0, volume }];
  for (let index = 1; index <= steps; index++) {
    volume -= (stepSize * rate) * volume;
    points.push({ time: index === steps ? horizon : index * stepSize, volume });
  }
  const exact = tankVolume(horizon, settings);
  return { points, stepSize, exact, estimate: volume, error: Math.abs(volume - exact) };
}

const modulus = 2147483647;

export function createStream(seed) {
  if (!Number.isInteger(seed) || seed < 1 || seed >= modulus) {
    throw new RangeError('Park–Miller needs an integer seed between 1 and 2147483646.');
  }
  let state = seed;
  return () => {
    // The integer product stays below JavaScript's safe integer limit.
    state = (16807 * state) % modulus;
    return state / modulus;
  };
}

export const intakeExperiment = {
  seed: 2026,
  replications: 32,
  arrivalSpacing: 60,
  longProbability: 0.25,
  vehicles: 8,
  shortService: 40,
  longService: 100,
  waitLimit: 60,
};

export function compareIntake({ seed, replications, arrivalSpacing, longProbability }) {
  if (!Number.isInteger(replications) || replications < 2
    || !Number.isFinite(arrivalSpacing) || arrivalSpacing < 0
    || !Number.isFinite(longProbability) || longProbability < 0 || longProbability > 1) {
    throw new RangeError('Use at least two pairs, a nonnegative arrival spacing and a probability from zero to one.');
  }
  const { vehicles, shortService, longService, waitLimit } = intakeExperiment;
  const draw = createStream(seed);
  const arrivals = Array.from({ length: vehicles }, (_, index) => index * arrivalSpacing);
  const differences = [];
  const runningReduction = [];
  let oneCount = 0;
  let twoCount = 0;

  for (let index = 0; index < replications; index++) {
    // Generate by vehicle identity before running either option.
    const durations = arrivals.map(() => draw() < longProbability ? longService : shortService);
    const one = Number(simulateIntake(arrivals, durations, 1).maxWait > waitLimit);
    const two = Number(simulateIntake(arrivals, durations, 2).maxWait > waitLimit);
    oneCount += one;
    twoCount += two;
    differences.push(one - two);
    runningReduction.push((oneCount - twoCount) / (index + 1));
  }

  const reduction = runningReduction.at(-1);
  const sumSquaredDeviations = differences.reduce((sum, difference) => sum + (difference - reduction) ** 2, 0);
  const standardError = Math.sqrt(sumSquaredDeviations / (replications - 1) / replications);
  return { oneCount, twoCount, reduction, standardError, runningReduction };
}
