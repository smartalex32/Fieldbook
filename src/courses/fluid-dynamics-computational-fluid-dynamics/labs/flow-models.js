// SI throughout. The trace field has constant horizontal speed of 1 m/s.
export function traceHeights(time, acceleration, distance) {
  return [
    acceleration * time * distance,
    acceleration * distance ** 2 / 2,
    acceleration * distance * (time - distance / 2),
  ];
}

export const water = { density: 1000, viscosity: 0.001 };
export const pipe = { tapSpan: 3, diameter: 0.01 };

export function haalandFactor(reynolds, relativeRoughness) {
  return (-1.8 * Math.log10((relativeRoughness / 3.7) ** 1.11 + 6.9 / reynolds)) ** -2;
}

export function pipeFlow(meanSpeed, relativeRoughness = 0, diameter = pipe.diameter, length = pipe.tapSpan) {
  const { density, viscosity } = water;
  const reynolds = density * meanSpeed * diameter / viscosity;
  const regime = reynolds < 2300 ? 'Laminar' : reynolds > 4000 ? 'Turbulent' : 'Transition';
  const friction = reynolds === 0 || regime === 'Transition' ? null
    : regime === 'Laminar' ? 64 / reynolds : haalandFactor(reynolds, relativeRoughness);
  const pressureLoss = regime === 'Laminar' ? 32 * viscosity * length * meanSpeed / diameter ** 2
    : friction === null ? null : friction * length / diameter * density * meanSpeed ** 2 / 2;
  return { reynolds, regime, friction, pressureLoss };
}

export function pipeBudget(pressureLoss, meanSpeed, coefficient) {
  const dynamicPressure = water.density * meanSpeed ** 2 / 2;
  const fittings = coefficient * dynamicPressure;
  return { fittings, total: pressureLoss === null ? null : pressureLoss + fittings,
    // Leave room for K up to 2 on the same scale at a given speed.
    scale: (pressureLoss ?? 0) + 2 * dynamicPressure };
}

export const laminarSpeed = (meanSpeed, radiusFraction) => 2 * meanSpeed * (1 - radiusFraction ** 2);

// Blasius similarity problem: F''' + (F F'')/2 = 0,
// F(0) = F'(0) = 0, F'(∞) = 1. F''(0) is the shooting constant.
// Precompute over eta = 0–8 once with fourth-order Runge–Kutta.
const blasiusWallSlope = 0.3320573362;
const etaStep = 0.025;
const rhs = ([f, speed, shear]) => [speed, shear, -f * shear / 2];
const offset = (state, rate, step) => state.map((value, i) => value + rate[i] * step);
const similaritySpeeds = [0];
let state = [0, 0, blasiusWallSlope];
for (let i = 1; i <= 8 / etaStep; i++) {
  const a = rhs(state);
  const b = rhs(offset(state, a, etaStep / 2));
  const c = rhs(offset(state, b, etaStep / 2));
  const d = rhs(offset(state, c, etaStep));
  state = state.map((value, j) => value + etaStep * (a[j] + 2 * b[j] + 2 * c[j] + d[j]) / 6);
  similaritySpeeds.push(Math.min(1, state[1]));
}

export function blasiusSpeed(eta) {
  const position = Math.max(0, Math.min(8, eta)) / etaStep;
  const left = Math.floor(position);
  const fraction = position - left;
  return similaritySpeeds[left] + fraction * ((similaritySpeeds[left + 1] ?? similaritySpeeds[left]) - similaritySpeeds[left]);
}

export function boundaryLayer(speed, distance, kinematicViscosity) {
  const reynolds = speed * distance / kinematicViscosity;
  const scale = Math.sqrt(kinematicViscosity * distance / speed);
  return { reynolds, scale, thickness: 5 * scale, skinFriction: 2 * blasiusWallSlope / Math.sqrt(reynolds) };
}

export function stagnationRatios(mach) {
  const gamma = 1.4;
  const soundSpeed = Math.sqrt(gamma * 287.05 * 288.15);
  const temperature = 1 + (gamma - 1) * mach ** 2 / 2;
  return { soundSpeed, temperature, pressure: temperature ** (gamma / (gamma - 1)), density: temperature ** (1 / (gamma - 1)) };
}

export const cylinderRadius = 0.05;

// Coordinates are expressed in cylinder radii. Return null inside the solid.
export function cylinderField(x, y, speed) {
  const distanceSquared = x * x + y * y;
  if (distanceSquared < 1 - 1e-12) return null;
  const u = speed * (1 - (x * x - y * y) / distanceSquared ** 2);
  const v = -2 * speed * x * y / distanceSquared ** 2;
  return { u, v };
}

export function cylinderSurface(angle, freestreamSpeed) {
  const ratio = 2 * Math.abs(Math.sin(angle * Math.PI / 180));
  // At these exact angles the surface speed equals the freestream speed.
  // Avoid a round-off sign that would label the point as suction or overpressure.
  const halfTurn = Math.abs(angle % 180);
  const coefficient = halfTurn === 30 || halfTurn === 150 ? 0 : 1 - ratio ** 2;
  return {
    speed: ratio * freestreamSpeed,
    coefficient,
    relativePressure: coefficient * water.density * freestreamSpeed ** 2 / 2,
  };
}
