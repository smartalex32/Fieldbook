const width = 4;
const start = 0;
const goal = 15;
const hazard = 6;
const wall = 9;
const moves = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const arrows = ['↑', '↓', '←', '→'];

export function trainGridworld({ discount, exploration, episodes, random }) {
  const q = Array.from({ length: width * width }, () => [0, 0, 0, 0]);
  const recent = [];
  let shortest = Infinity;

  for (let episode = 0; episode < episodes; episode++) {
    let state = start;
    let total = 0;

    for (let step = 1; step <= 100; step++) {
      const values = q[state];
      const best = Math.max(...values);
      const ties = values.flatMap((value, action) => value === best ? [action] : []);
      const choices = random() < exploration ? [0, 1, 2, 3] : ties;
      const action = choices[Math.floor(random() * choices.length)];
      const [dy, dx] = moves[action];
      const row = Math.floor(state / width) + dy;
      const col = state % width + dx;
      const candidate = row * width + col;
      const legal = row >= 0 && row < width && col >= 0 && col < width && candidate !== wall;
      const next = legal ? candidate : state;
      const terminal = next === goal || next === hazard;
      const reward = next === goal ? 1 : next === hazard ? -1 : -0.04;
      const target = reward + (terminal ? 0 : discount * Math.max(...q[next]));
      values[action] += 0.2 * (target - values[action]);
      total += reward;
      state = next;

      if (next === goal) shortest = Math.min(shortest, step);
      if (terminal) break;
    }

    if (episode >= episodes - 50) recent.push(total);
  }

  const values = q.map((actions, square) => {
    const value = Math.max(...actions);
    const special = square === wall ? 'Wall' : square === goal ? 'Goal +1' : square === hazard ? 'Pit −1' : null;
    return { value, special, arrow: arrows[actions.indexOf(value)] };
  });
  const optimal = Array.from({ length: 5 }, (_, step) => -0.04 * discount ** step)
    .reduce((sum, penalty) => sum + penalty, discount ** 5);

  return {
    board: Array.from({ length: width }, (_, i) => values.slice(i * width, (i + 1) * width)),
    startValue: values[start].value,
    meanReturn: recent.reduce((sum, reward) => sum + reward, 0) / recent.length,
    shortest: Number.isFinite(shortest) ? shortest : null,
    optimal,
  };
}

export const h100 = { compute: 989, bandwidth: 3.35 };

export function roofline({ parameterBillions, bits, batch }) {
  const parameters = parameterBillions * 1e9;
  const weightBytes = parameters * bits / 8;
  const flops = 2 * parameters * batch;
  const intensity = flops / (weightBytes + 4 * batch);
  const memoryPerformance = h100.bandwidth * intensity;
  const tflops = Math.min(h100.compute, memoryPerformance);
  const seconds = flops / (tflops * 1e12);

  return {
    weightGB: weightBytes / 1e9,
    intensity,
    tflops,
    memoryBound: memoryPerformance < h100.compute,
    latencyMs: seconds * 1000,
    throughput: batch / seconds,
  };
}

const deciles = [-Infinity, -1.2815515655, -0.8416212336, -0.5244005127, -0.2533471031,
  0, 0.2533471031, 0.5244005127, 0.8416212336, 1.2815515655, Infinity];

function normalCdf(z) {
  // Standard rational tail approximation. The error is below 8 × 10⁻⁸.
  const x = Math.abs(z);
  const t = 1 / (1 + 0.2316419 * x);
  const polynomial = t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  const tail = Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI) * polynomial;
  return z < 0 ? tail : 1 - tail;
}

export function driftMetrics({ mean, scale }) {
  const cdf = x => normalCdf((x - mean) / scale);
  const masses = deciles.slice(1).map((edge, i) => cdf(edge) - cdf(deciles[i]));
  const psi = masses.reduce((sum, raw) => {
    const mass = Math.max(1e-6, raw);
    return sum + (mass - 0.1) * Math.log(mass / 0.1);
  }, 0);

  // On each half-cycle, both the sine label and the linear prediction are constant.
  const halfPeriod = Math.PI / 1.5;
  const intervals = Math.ceil((Math.abs(mean) + 10 * scale) / halfPeriod);
  let accuracy = 0;
  for (let i = -intervals; i < intervals; i++) {
    const midpoint = (i + 0.5) * halfPeriod;
    if ((midpoint > 0) === (Math.sin(1.5 * midpoint) > 0)) {
      accuracy += cdf((i + 1) * halfPeriod) - cdf(i * halfPeriod);
    }
  }
  return { masses, psi, accuracy };
}
