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

/** Eight trucks per wave. Every wave takes the next eight draws and gives the same service times to both options. */
export function drawWaves({ seed, replications, arrivalSpacing, longProbability }) {
  if (!Number.isInteger(replications) || replications < 1
    || !Number.isFinite(arrivalSpacing) || arrivalSpacing < 0
    || !Number.isFinite(longProbability) || longProbability < 0 || longProbability > 1) {
    throw new RangeError('Use at least one wave, a nonnegative arrival spacing and a probability from zero to one.');
  }
  const { vehicles, shortService, longService, waitLimit } = intakeExperiment;
  const draw = createStream(seed);
  const arrivals = Array.from({ length: vehicles }, (_, index) => index * arrivalSpacing);
  return Array.from({ length: replications }, () => {
    // Generate by vehicle identity before running either option.
    const draws = arrivals.map(draw);
    const durations = draws.map(value => value < longProbability ? longService : shortService);
    const one = simulateIntake(arrivals, durations, 1);
    const two = simulateIntake(arrivals, durations, 2);
    return { draws, durations, one, two, oneOver: one.maxWait > waitLimit, twoOver: two.maxWait > waitLimit };
  });
}

export function compareIntake(settings) {
  if (!(settings.replications >= 2)) throw new RangeError('Use at least two pairs.');
  const waves = drawWaves(settings);
  const differences = waves.map(({ oneOver, twoOver }) => oneOver - twoOver);
  let total = 0;
  const runningReduction = differences.map((difference, index) => (total += difference) / (index + 1));
  const reduction = runningReduction.at(-1);
  const sumSquaredDeviations = differences.reduce((sum, difference) => sum + (difference - reduction) ** 2, 0);
  const standardError = Math.sqrt(sumSquaredDeviations / (waves.length - 1) / waves.length);
  return {
    oneCount: waves.filter(wave => wave.oneOver).length,
    twoCount: waves.filter(wave => wave.twoOver).length,
    reduction, standardError, runningReduction, waves,
  };
}

/** What the queue looks like at one moment, after every change at that moment has been handled. */
export function queueAt(trucks, time, bays) {
  const waiting = trucks.flatMap(({ arrival, start }, index) => arrival <= time && start > time ? [index] : []);
  const serving = Array.from({ length: bays }, (_, bay) => trucks.findIndex(truck => truck.bay === bay + 1 && truck.start <= time && truck.finish > time));
  const left = trucks.flatMap(({ finish }, index) => finish <= time ? [index] : []);
  return { waiting, serving, left };
}

/** Times at which a truck arrives or a service ends, in order and without repeats. */
export const eventTimes = trucks => [...new Set(trucks.flatMap(({ arrival, finish }) => [arrival, finish]))].sort((a, b) => a - b);

/** Exact volume with a steady inflow and an outflow of rate times volume. */
export function tankWithInflow(time, { initialVolume, rate, inflow }) {
  const settled = inflow / rate;
  return settled + (initialVolume - settled) * Math.exp(-rate * time);
}

/*
 * Stand-in for a real tank: its outflow follows the square root of the volume, as for a hole near the bottom.
 * Both rules drain 1 m³/s at 100 m³. The readings carry a fixed small scatter in m³.
 */
export const outletCoefficient = 0.1;
const readingScatter = [0, 0.9, -0.7, 0.4, -1.1, 0.8, -0.3, 0.6, -0.5];
export function tankReadings(initialVolume, times) {
  return times.map((time, index) => {
    const root = Math.max(0, Math.sqrt(initialVolume) - outletCoefficient * time / 2);
    return [time, Math.max(0, root ** 2 + (root > 0 ? readingScatter[index % readingScatter.length] : 0))];
  });
}

/** Largest gap in m³ between readings and the assumed rule V0 e^(-kt). */
export const worstGap = (readings, settings) => Math.max(...readings.map(([time, volume]) => Math.abs(volume - tankVolume(time, settings))));
