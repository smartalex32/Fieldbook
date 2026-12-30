// Synthetic flow q = x² m³/s, x = depth / 1 m, with target 2 m³/s.
// The controls keep the Newton and secant starts positive. Iteration 0 reports each start.
export function compareRoots(start, iterations) {
  const exact = Math.SQRT2;
  const f = x => x * x - 2;
  let lower = 1;
  let upper = 2;
  let newton = start;
  let previous = start;
  let secant = start + 0.5;
  const trace = [];
  for (let iteration = 0; iteration <= iterations; iteration++) {
    const midpoint = (lower + upper) / 2;
    trace.push({ iteration, lower, upper, midpoint, newton, secant });
    if (f(midpoint) === 0) {
      lower = midpoint;
      upper = midpoint;
    } else if (f(midpoint) < 0) {
      lower = midpoint;
    } else {
      upper = midpoint;
    }
    newton -= f(newton) / (2 * newton);
    const difference = f(secant) - f(previous);
    if (difference !== 0) {
      const next = secant - f(secant) * (secant - previous) / difference;
      previous = secant;
      secant = next;
    }
  }
  return { exact, trace };
}

// A = [[1,c],[c,1]] with x = (1,1). The start (0.5,1.5) has error along (1,-1).
// In the supported range c > 0, the right-hand side has infinity norm 1 + c.
export function sensorCandidate(coupling, first = 0.5) {
  const error = Math.abs(1 - first);
  const residual = Math.abs(1 - coupling) * error;
  const relativeResidual = residual / (1 + coupling);
  const condition = coupling === 1 ? Infinity : (1 + coupling) / Math.abs(1 - coupling);
  return { first, residual, relativeResidual, error, condition, pivot: 1 - coupling ** 2 };
}

export function jacobiTrace(coupling, sweeps) {
  const rhs = 1 + coupling;
  let first = 0.5;
  const trace = [];
  for (let sweep = 0; sweep <= sweeps; sweep++) {
    trace.push({ sweep, ...sensorCandidate(coupling, first) });
    first = rhs - coupling * (2 - first);
  }
  return { trace, condition: trace[0].condition };
}

// Equally spaced nodes on [-1,1] and noiseless values of the Runge function.
// All three interpolants are evaluated inside this domain.
export const rungeValue = x => 1 / (1 + 25 * x * x);

export function makeInterpolants(intervals) {
  const h = 2 / intervals;
  const nodes = Array.from({ length: intervals + 1 }, (_, index) => {
    const x = -1 + index * h;
    return { x, value: rungeValue(x) };
  });
  // Barycentric weights on an equally spaced mesh are alternating binomial coefficients.
  const weights = [1];
  for (let i = 1; i <= intervals; i++) weights.push(-weights[i - 1] * (intervals - i + 1) / i);

  // Solve the tridiagonal equations for natural spline second derivatives at interior nodes.
  const second = Array(intervals + 1).fill(0);
  const diagonal = Array(intervals).fill(4);
  for (let i = 1; i < intervals; i++) {
    second[i] = 6 * (nodes[i + 1].value - 2 * nodes[i].value + nodes[i - 1].value) / (h * h);
    if (i > 1) {
      diagonal[i] -= 1 / diagonal[i - 1];
      second[i] -= second[i - 1] / diagonal[i - 1];
    }
  }
  for (let i = intervals - 1; i >= 1; i--) second[i] = (second[i] - second[i + 1]) / diagonal[i];

  function sample(x) {
    const index = Math.min(intervals - 1, Math.max(0, Math.floor((x + 1) / h)));
    const a = (nodes[index + 1].x - x) / h;
    const b = (x - nodes[index].x) / h;
    const linear = a * nodes[index].value + b * nodes[index + 1].value;
    const spline = linear + h * h / 6 * ((a ** 3 - a) * second[index] + (b ** 3 - b) * second[index + 1]);
    const node = nodes.find(point => point.x === x);
    if (node) return { linear: node.value, spline: node.value, polynomial: node.value };
    let numerator = 0;
    let denominator = 0;
    for (let i = 0; i < nodes.length; i++) {
      const weight = weights[i] / (x - nodes[i].x);
      numerator += weight * nodes[i].value;
      denominator += weight;
    }
    return { linear, spline, polynomial: numerator / denominator };
  }
  return { nodes, sample };
}

// Analytic signal exp(t / 1 s) V at t = 0 has derivative 1 V/s.
// Binary32 mode rounds samples only. Both modes use binary64 differences.
export function differenceErrors(step, singlePrecision) {
  const observed = singlePrecision ? Math.fround : value => value;
  const right = observed(Math.exp(step));
  const left = observed(Math.exp(-step));
  const forward = (right - 1) / step;
  const central = (right - left) / (2 * step);
  return { left, right, forward, central, forwardError: Math.abs(forward - 1), centralError: Math.abs(central - 1) };
}

// Autonomous test y' = -k y with initial state 1. The RK4 multiplier is its four-stage update.
export function decayFactors(z) {
  return {
    forward: 1 + z,
    rk4: 1 + z + z ** 2 / 2 + z ** 3 / 6 + z ** 4 / 24,
    backward: 1 / (1 - z),
  };
}

export function decayComparison(rate, steps) {
  const duration = 4;
  const step = duration / steps;
  const z = -rate * step;
  const { forward, rk4, backward } = decayFactors(z);
  const trace = Array.from({ length: steps + 1 }, (_, index) => ({
    time: index * step,
    exact: Math.exp(z * index),
    forward: forward ** index,
    rk4: rk4 ** index,
    backward: backward ** index,
  }));
  return { step, trace, forward, rk4, backward };
}

// A 1 m rod with α = 0.01 m²/s, homogeneous fixed-temperature ends and initial sin(πx) K.
// Large time steps add a high-frequency sine mode, included in that run's exact benchmark.
export function diffuseRod(intervals, largeStep = false, seeded = largeStep) {
  const diffusivity = 0.01;
  const duration = 3.4375;
  const spacing = 1 / intervals;
  const steps = intervals ** 2 / (largeStep ? 16 : 8);
  const mu = diffusivity * duration / steps / spacing ** 2;
  const seed = seeded ? 1e-4 : 0;
  const highMode = (intervals - 1) * Math.PI;
  const interior = Array.from({ length: intervals - 1 }, (_, index) => (index + 1) * spacing);
  const initialAt = x => x === 0 || x === 1 ? 0 : Math.sin(Math.PI * x) + seed * Math.sin(highMode * x);
  const exactAt = x => x === 0 || x === 1 ? 0 :
    Math.sin(Math.PI * x) * Math.exp(-diffusivity * Math.PI ** 2 * duration) +
    seed * Math.sin(highMode * x) * Math.exp(-diffusivity * highMode ** 2 * duration);
  let state = [0, ...interior.map(initialAt), 0];
  for (let step = 0; step < steps; step++) {
    state = [0, ...interior.map((_, index) => {
      const i = index + 1;
      return (1 - 2 * mu) * state[i] + mu * (state[i - 1] + state[i + 1]);
    }), 0];
  }
  const profile = state.map((value, i) => ({ x: i * spacing, value, exact: exactAt(i * spacing) }));
  const error = Math.max(...profile.map(({ value, exact: benchmark }) => Math.abs(value - benchmark)));
  // The added sine has grid index intervals - 1 and unit peak at an interior point.
  const waveFactor = 1 - 4 * mu * Math.cos(Math.PI / (2 * intervals)) ** 2;
  const waveSize = seed * Math.abs(waveFactor) ** steps;
  return { profile, initialAt, exactAt, duration, error, mu, steps, spacing, updates: steps * interior.length, waveSize };
}

// Include actual knots as well as the common comparison grid. Otherwise a drawn
// segment can miss a zero-error point when the panel count does not divide 400.
export function interpolationProfile(intervals) {
  const { nodes, sample } = makeInterpolants(intervals);
  const grid = Array.from({ length: 401 }, (_, i) => i / 200 - 1);
  const positions = [...new Set([...grid, ...nodes.map(node => node.x)])].sort((a, b) => a - b);
  return { nodes, profile: positions.map(x => ({ x, exact: rungeValue(x), ...sample(x) })) };
}

export function endpointProfile(rate) {
  const rows = Array.from({ length: 57 }, (_, i) => {
    const steps = i + 8;
    const end = decayComparison(rate, steps).trace.at(-1);
    return { steps, forward: Math.log10(Math.abs(end.forward - end.exact)), rk4: Math.log10(Math.abs(end.rk4 - end.exact)) };
  });
  const errors = rows.flatMap(({forward, rk4}) => [forward, rk4]);
  const low = Math.floor(Math.min(...errors) - 0.15);
  const high = Math.ceil(Math.max(...errors) + 0.4);
  return { rows, low, high };
}
