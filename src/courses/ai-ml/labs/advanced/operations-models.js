import { normal, randomSource, softmax } from './numerics.js';

/* Grid world with four rows and columns, one wall, a pit and a goal. */
export const grid = { size: 4, start: 0, goal: 15, pit: 6, wall: 9, moveCost: 0.04 };
const moves = [[-1, 0], [1, 0], [0, -1], [0, 1]];

/**
 * Q-learning from an empty table, always with the same random draws, so a longer run
 * starts with exactly the same episodes as a shorter one. `history` has one entry per
 * episode: the value of the start square and the discounted return the agent collected.
 */
export function trainGridworld({ discount, exploration, episodes, rate = 0.2, random = randomSource(1729) }) {
  const { size, start, goal, pit, wall, moveCost } = grid;
  const table = Array.from({ length: size * size }, () => [0, 0, 0, 0]);
  const history = [];
  let path = [start];

  for (let episode = 0; episode < episodes; episode++) {
    let state = start;
    let collected = 0;
    path = [start];
    for (let step = 0; step < 100; step++) {
      const values = table[state];
      const best = Math.max(...values);
      const ties = values.flatMap((value, action) => value === best ? [action] : []);
      const choices = random() < exploration ? [0, 1, 2, 3] : ties;
      const action = choices[Math.floor(random() * choices.length)];
      const row = Math.floor(state / size) + moves[action][0];
      const column = state % size + moves[action][1];
      const candidate = row * size + column;
      const legal = row >= 0 && row < size && column >= 0 && column < size && candidate !== wall;
      const next = legal ? candidate : state;
      const terminal = next === goal || next === pit;
      const reward = next === goal ? 1 : next === pit ? -1 : -moveCost;
      values[action] += rate * (reward + (terminal ? 0 : discount * Math.max(...table[next])) - values[action]);
      collected += discount ** step * reward;
      state = next;
      path.push(state);
      if (terminal) break;
    }
    history.push({ startValue: Math.max(...table[start]), collected });
  }

  return {
    history,
    path,
    squares: table.map(actions => {
      const value = Math.max(...actions);
      const tried = actions.some(action => action !== 0);
      return { value, direction: tried ? moves[actions.indexOf(value)] : null };
    }),
    // Shortest route: five ordinary moves, then the move into the goal.
    best: discount ** 5 - moveCost * (1 - discount ** 5) / (1 - discount),
  };
}

/* One state, three actions. The second action pays most on average. */
export const banditMeans = [1, 2.5, 1.5];

/** Total variance of the gradient from one draw, for a given policy and baseline. */
export function gradientVariance(policy, noise, baseline) {
  const length = action => policy.reduce((sum, share, index) => sum + (Number(index === action) - share) ** 2, 0);
  const square = policy.reduce((sum, share, action) => sum + share * ((banditMeans[action] - baseline) ** 2 + noise ** 2) * length(action), 0);
  const average = policy.reduce((sum, share, action) => sum + share * banditMeans[action], 0);
  return square - policy.reduce((sum, share, action) => sum + (share * (banditMeans[action] - average)) ** 2, 0);
}

/** REINFORCE on the bandit. Entry `t` holds the state before update `t + 1` and the draw that causes it. */
export function trainBandit({ noise, withBaseline, updates = 200, rate = 0.15 }) {
  const random = randomSource(1729);
  const logits = [0, 0, 0];
  let baseline = 0;
  return Array.from({ length: updates + 1 }, () => {
    const policy = softmax(logits);
    const draw = random();
    const action = draw < policy[0] ? 0 : draw < policy[0] + policy[1] ? 1 : 2;
    const reward = banditMeans[action] + noise * normal(random);
    const advantage = reward - (withBaseline ? baseline : 0);
    const entry = { policy, action, reward, baseline: withBaseline ? baseline : 0, advantage };
    policy.forEach((share, index) => { logits[index] += rate * advantage * (Number(index === action) - share); });
    if (withBaseline) baseline += 0.1 * advantage;
    return { ...entry, next: softmax(logits) };
  });
}

/**
 * New chance ÷ old chance for 60 recorded actions after `updates` steps of PPO on the same records.
 * Each action is one of two, chosen from 16 random inputs. A record beyond the clip window in the
 * direction its advantage favours adds nothing, but the shared weights still move it.
 */
export const clipWindow = [0.8, 1.2];
export function reusedRatios(updates, { records = 60, inputs = 16, rate = 0.3 } = {}) {
  const random = randomSource(7);
  const runs = Array.from({ length: records }, () => ({
    input: Array.from({ length: inputs }, () => normal(random)),
    side: random() < 0.5 ? 1 : -1,
    advantage: normal(random),
  }));
  const theta = Array(inputs).fill(0);
  const ratios = () => runs.map(({ input, side }) => 2 / (1 + Math.exp(-side * input.reduce((sum, value, index) => sum + value * theta[index], 0))));
  for (let update = 0; update < updates; update++) {
    const now = ratios();
    const gradient = Array(inputs).fill(0);
    runs.forEach(({ input, side, advantage }, index) => {
      const ratio = now[index];
      if (advantage > 0 ? ratio > clipWindow[1] : ratio < clipWindow[0]) return;
      input.forEach((value, axis) => { gradient[axis] += advantage * ratio * (1 - ratio / 2) * side * value / records; });
    });
    gradient.forEach((value, axis) => { theta[axis] += rate * value; });
  }
  return ratios();
}

/* Published peak rates of the accelerator named in the lesson: TFLOP/s and TB/s. */
export const h100 = { compute: 989, bandwidth: 3.35 };

/** One decoding step: read all weights once, then do two operations per weight and request. */
export function roofline({ parameterBillions, bits, batch }) {
  const parameters = parameterBillions * 1e9;
  const weightBytes = parameters * bits / 8;
  const flops = 2 * parameters * batch;
  const intensity = flops / weightBytes;
  const readingMs = weightBytes / (h100.bandwidth * 1e12) * 1000;
  const calculatingMs = flops / (h100.compute * 1e12) * 1000;
  const latencyMs = Math.max(readingMs, calculatingMs);
  return {
    weightGB: weightBytes / 1e9,
    intensity,
    readingMs,
    calculatingMs,
    tflops: Math.min(h100.compute, h100.bandwidth * intensity),
    memoryBound: readingMs > calculatingMs,
    latencyMs,
    throughput: batch / latencyMs * 1000,
  };
}

export const decileEdges = [-Infinity, -1.2815515655, -0.8416212336, -0.5244005127, -0.2533471031,
  0, 0.2533471031, 0.5244005127, 0.8416212336, 1.2815515655, Infinity];

function normalCdf(z) {
  // Standard rational tail approximation. The error is below 8 × 10⁻⁸.
  const x = Math.abs(z);
  const t = 1 / (1 + 0.2316419 * x);
  const polynomial = t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  const tail = Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI) * polynomial;
  return z < 0 ? tail : 1 - tail;
}

export const bellCurve = (x, mean = 0, scale = 1) => Math.exp(-0.5 * ((x - mean) / scale) ** 2) / (scale * Math.sqrt(2 * Math.PI));

/* The model alarms above this reading. In training, a fault is as likely as not exactly there. */
export const alarmReading = 1;
const faultChance = (reading, turning = alarmReading) => 1 / (1 + Math.exp(-4 * (reading - turning)));

/**
 * Compares live readings (normal with this mean and scale) with training readings (standard normal)
 * in ten bins that each held 10% of the training readings. `turning` moves the reading at which
 * faults become likely, which the readings alone cannot show.
 */
export function driftMetrics({ mean, scale, turning = alarmReading }) {
  const cdf = x => normalCdf((x - mean) / scale);
  const masses = decileEdges.slice(1).map((edge, i) => cdf(edge) - cdf(decileEdges[i]));
  const parts = masses.map(raw => {
    const mass = Math.max(1e-6, raw);
    return (mass - 0.1) * Math.log(mass / 0.1);
  });
  const steps = 1200;
  let accuracy = 0;
  for (let i = 0; i < steps; i++) {
    const z = -6 + 12 * (i + 0.5) / steps;
    const reading = mean + scale * z;
    const fault = faultChance(reading, turning);
    accuracy += bellCurve(z) * 12 / steps * (reading > alarmReading ? fault : 1 - fault);
  }
  return { masses, parts, psi: parts.reduce((sum, part) => sum + part, 0), accuracy };
}

/* Release of a new alarm model in stages. */
export const stages = [0, 0.01, 0.05, 0.25, 1];
export const release = { failuresPerDay: 400, oldMissRate: 0.12, driftLimit: 0.25, falseAlarm: 0.01 };

/** Fewest misses among `failures` that would happen less than 1% of the time at the old miss rate. */
export function missLimit(failures, rate = release.oldMissRate, risk = release.falseAlarm) {
  let term = (1 - rate) ** failures;
  let below = 0;
  for (let misses = 0; misses <= failures; misses++) {
    if (1 - below < risk) return misses;
    below += term;
    term *= (failures - misses) / (misses + 1) * rate / (1 - rate);
  }
  return failures + 1;
}

/**
 * Day-by-day rollout. Each stage lasts `daysPerStage` days. The gate compares the misses of the
 * new model so far with `missLimit`, and the live inputs with the training inputs.
 */
export function runRelease({ newMissRate, daysPerStage, inputDrift = 0.02, seed = 36 }) {
  const random = randomSource(seed);
  const days = [];
  let failures = 0;
  let misses = 0;
  for (let stage = 0; stage < stages.length; stage++) {
    for (let day = 0; day < daysPerStage; day++) {
      const handled = Math.round(release.failuresPerDay * stages[stage]);
      failures += handled;
      for (let i = 0; i < handled; i++) misses += Number(random() < newMissRate);
      const limit = missLimit(failures);
      const reason = inputDrift >= release.driftLimit ? 'inputs' : failures > 0 && misses >= limit ? 'misses' : null;
      days.push({ stage, share: stages[stage], failures, misses, limit, reason });
      if (reason) return days;
    }
  }
  return days;
}
