// Pure models behind the course drawings and labs. SI units throughout.

/** Speed at `time` of a cart with drag b·v under constant force and disturbance, in m/s. */
export function cartSpeed({ mass, drag, force, disturbance = 0, start = 0 }, time) {
  const steady = (force + disturbance) / drag;
  return steady + (start - steady) * Math.exp(-drag * time / mass);
}

/** Settled conveyor speed. `known` is the share of the load change cancelled by feedforward. */
export function conveyorSteady({ gain, reference, disturbance, known = 0 }) {
  const sensitivity = 1 / (1 + gain);
  const fromReference = gain * sensitivity * reference;
  const fromDisturbance = sensitivity * (1 - known) * disturbance;
  return { sensitivity, fromReference, fromDisturbance, output: fromReference + fromDisturbance };
}

/** Quadratic drag force and its tangent-line prediction for a change in speed. */
export function dragTangent(coefficient, speed, change) {
  const force = value => coefficient * value * Math.abs(value);
  const slope = 2 * coefficient * Math.abs(speed);
  return { slope, force: force(speed), predicted: slope * change, actual: force(speed + change) - force(speed) };
}

/** Natural motion of one mode with pole σ ± jω, starting at 1. */
export const modeMotion = (sigma, omega, time) => Math.exp(sigma * time) * Math.cos(omega * time);

/** Unit step of the zero-free second-order model. */
export function secondOrderStep(zeta, natural, time) {
  if (zeta < 1) {
    const damped = natural * Math.sqrt(1 - zeta ** 2);
    return 1 - Math.exp(-zeta * natural * time) * (Math.cos(damped * time) + zeta * natural / damped * Math.sin(damped * time));
  }
  if (zeta === 1) return 1 - Math.exp(-natural * time) * (1 + natural * time);
  const root = natural * Math.sqrt(zeta ** 2 - 1);
  const [fast, slow] = [zeta * natural + root, zeta * natural - root];
  return 1 - (fast * Math.exp(-slow * time) - slow * Math.exp(-fast * time)) / (fast - slow);
}

// Example error history e(t) = exp(−decay·t)·cos(swing·t) in m/s, with its exact integral and slope.
// The error first crosses zero at 1.5 s, which is a playback step in the lab.
const [decay, swing] = [0.35, Math.PI / 3];
export function errorHistory(time) {
  const fade = Math.exp(-decay * time);
  const [cos, sin] = [Math.cos(swing * time), Math.sin(swing * time)];
  return {
    error: fade * cos,
    area: (decay + fade * (swing * sin - decay * cos)) / (decay ** 2 + swing ** 2),
    slope: -fade * (decay * cos + swing * sin),
  };
}

export function pidTerms({ error, area, slope }, { proportional, integral, derivative }) {
  const terms = [proportional * error, integral * area, derivative * slope];
  return { terms, command: terms.reduce((sum, term) => sum + term, 0) };
}

/** Double integrator with u = −kp·p − kv·v and real poles at −first and −second in s⁻¹. */
export function placedPoles(first, second, start, time) {
  const [kp, kv] = [first * second, first + second];
  let position;
  let speed;
  if (Math.abs(first - second) < 1e-9) {
    position = start * (1 + first * time) * Math.exp(-first * time);
    speed = -start * first ** 2 * time * Math.exp(-first * time);
  } else {
    const [a, b] = [Math.exp(-first * time), Math.exp(-second * time)];
    position = start * (second * a - first * b) / (second - first);
    speed = start * first * second * (b - a) / (second - first);
  }
  return { kp, kv, position, speed, command: -kp * position - kv * speed };
}

/** Total cost of u = −gain·x on ẋ = u from `start`, split into error and effort. */
export function regulatorCost(gain, stateWeight, effortWeight, start = 1) {
  const error = stateWeight * start ** 2 / (2 * gain);
  const effort = effortWeight * gain * start ** 2 / 2;
  return { error, effort, total: error + effort };
}
export const bestGain = (stateWeight, effortWeight) => Math.sqrt(stateWeight / effortWeight);

/** Every sequence of candidate speeds over the horizon, cheapest first. Ties prefer the faster first move. */
export function feederPlans({ position, goal, speeds, cap, steps, step = 1 }) {
  let plans = [[]];
  for (let index = 0; index < steps; index += 1) plans = plans.flatMap(plan => speeds.map(speed => [...plan, speed]));
  return plans.map(plan => {
    const end = plan.reduce((sum, speed) => sum + speed * step, position);
    return { plan, end, allowed: plan.every(speed => speed <= cap + 1e-9), cost: Number(((goal - end) ** 2).toFixed(9)) };
  }).sort((a, b) => a.cost - b.cost || b.plan[0] - a.plan[0]);
}

/** Errors from a constant acceleration bias with exact attitude and start. */
export const biasDrift = (bias, time) => ({ speed: bias * time, position: bias * time ** 2 / 2 });

/** Rim speeds for a body command. Over the limit, `scale` slows both wheels and `clip` cuts each one. */
export function rimSpeeds({ speed, yaw, track, limit, method = 'scale' }) {
  const wanted = [speed - track / 2 * yaw, speed + track / 2 * yaw];
  const share = Math.min(1, limit / Math.max(...wanted.map(Math.abs), 1e-12));
  const given = method === 'scale' ? wanted.map(value => value * share) : wanted.map(value => Math.max(-limit, Math.min(limit, value)));
  return { wanted, given, share, speed: (given[0] + given[1]) / 2, yaw: (given[1] - given[0]) / track };
}

/** Aisle centreline: 4 m straight, a right-angle corner to the left, then 3 m. */
export const aisle = [[0, 0], [4, 0], [4, 3]];

/** Point `along` metres down the aisle, holding the last point. */
export function aislePoint(along) {
  if (along <= 4) return [Math.max(0, along), 0];
  return [4, Math.min(3, along - 4)];
}
export function aisleOffset([x, y]) {
  const toFirst = Math.hypot(x - Math.max(0, Math.min(4, x)), y);
  const toSecond = Math.hypot(x - 4, y - Math.max(0, Math.min(3, y)));
  return Math.min(toFirst, toSecond);
}

/** Turn rate that drives the arc through body-frame point [forward, left]. */
export const pursuitCurvature = ([forward, left]) => 2 * left / (forward ** 2 + left ** 2);

/** Pure pursuit round the aisle corner. Route progress only increases, so the corner stays unambiguous. */
export function pursueAisle({ lookahead, speed, yawLimit, offset = 0.3, step = 0.05 }) {
  let [x, y, heading, progress] = [0, offset, 0, 0];
  const trace = [];
  for (let index = 0; index <= 12 / speed / step && progress < 6.9; index += 1) {
    // Advance along the route while a slightly later point is nearer.
    while (progress < 7 && Math.hypot(aislePoint(progress + 0.02)[0] - x, aislePoint(progress + 0.02)[1] - y) <= Math.hypot(aislePoint(progress)[0] - x, aislePoint(progress)[1] - y)) progress += 0.02;
    let along = progress;
    while (along < 7 && Math.hypot(aislePoint(along)[0] - x, aislePoint(along)[1] - y) < lookahead) along += 0.02;
    const goal = aislePoint(along);
    const [dx, dy] = [goal[0] - x, goal[1] - y];
    const body = [dx * Math.cos(heading) + dy * Math.sin(heading), -dx * Math.sin(heading) + dy * Math.cos(heading)];
    const wanted = speed * pursuitCurvature(body);
    const yaw = Math.max(-yawLimit, Math.min(yawLimit, wanted));
    trace.push({ time: index * step, x, y, heading, goal, wanted, yaw, offset: aisleOffset([x, y]) });
    x += speed * step * Math.cos(heading + yaw * step / 2);
    y += speed * step * Math.sin(heading + yaw * step / 2);
    heading += yaw * step;
  }
  return trace;
}

/** Error and command for u = −gain·x on ẋ = u when the command size is cut off at `limit`. */
export function limitedRegulator(gain, limit, start, time) {
  // The error falls at the limited rate until gain·x is small enough, then fades exponentially.
  const switchTime = Math.max(0, (start - limit / gain) / limit);
  const error = time < switchTime ? start - limit * time : Math.min(start, limit / gain) * Math.exp(-gain * (time - switchTime));
  return { error, command: -Math.min(limit, gain * error) };
}

/** Cost of the limited run above, split into error and effort. Matches regulatorCost while the limit is never reached. */
export function limitedCost(gain, stateWeight, effortWeight, limit, start = 1) {
  const free = Math.min(start, limit / gain);
  const after = regulatorCost(gain, stateWeight, effortWeight, free);
  const error = after.error + stateWeight * (start ** 3 - free ** 3) / (3 * limit);
  const effort = after.effort + effortWeight * limit * (start - free);
  return { error, effort, total: error + effort };
}

/** Observer error for a cart whose position is read, with both observer poles at −rate and a first speed guess that is 1 m/s low. */
export const observerError = (rate, time) => ({
  position: time * Math.exp(-rate * time),
  speed: (1 + rate * time) * Math.exp(-rate * time),
});

/** Peak and settling of the unit step above. Settling is the last time the output is more than 2% from its final value. */
export function stepMeasures(zeta, natural) {
  const damped = zeta < 1 ? natural * Math.sqrt(1 - zeta ** 2) : 0;
  const peak = damped ? { time: Math.PI / damped, value: 1 + Math.exp(-Math.PI * zeta / Math.sqrt(1 - zeta ** 2)) } : null;
  const step = 0.002 / natural;
  let index = Math.ceil(40 / natural / step);
  while (index > 0 && Math.abs(secondOrderStep(zeta, natural, index * step) - 1) <= 0.02) index -= 1;
  return { damped, peak, settled: index * step };
}

/** Poles of the unsaturated sampled loop used by tuningResponse, as [real, imaginary] pairs. */
export function sampledPoles({ proportional, integral, period }) {
  const hold = -Math.expm1(-period);
  const output = Math.exp(-period) - hold * proportional;
  if (integral === 0) return [[output, 0]];
  const [sum, product] = [1 + output, output + hold * integral * period];
  const inside = sum ** 2 - 4 * product;
  if (inside < 0) return [1, -1].map(sign => [sum / 2, sign * Math.sqrt(-inside) / 2]);
  return [1, -1].map(sign => [(sum + sign * Math.sqrt(inside)) / 2, 0]);
}

/** Dead-reckoning error from an acceleration bias. Each fix resets position and speed. `every` = 0 means no fix. */
export function driftWithFixes(bias, every, time) {
  // At a fix, show the error just before it is removed only for earlier times.
  const since = every > 0 ? time % every : time;
  return biasDrift(bias, since);
}
