export const baseDemand = { activePu: 0.6, reactivePu: 0.2 };
export const residualTolerancePu = 1e-8;
const maxIterations = 200;

// Two-bus balanced, lossless PQ case. Sending voltage is 1+j0 p.u.
// Demand is positive for consumption. The residual uses the injection convention.
function mismatch({ real, imaginary }, activePu, reactivePu, reactancePu) {
  const active = -activePu - imaginary / reactancePu;
  const reactive = -reactivePu - (real ** 2 + imaginary ** 2 - real) / reactancePu;
  return { active, reactive, norm: Math.max(Math.abs(active), Math.abs(reactive)) };
}

function gaussSeidel({ real, imaginary }, activePu, reactivePu, reactancePu) {
  const squaredVoltage = real ** 2 + imaginary ** 2;
  return {
    real: 1 + reactancePu * (activePu * imaginary - reactivePu * real) / squaredVoltage,
    imaginary: -reactancePu * (activePu * real + reactivePu * imaginary) / squaredVoltage,
  };
}

function newton({ real, imaginary }, _activePu, _reactivePu, reactancePu, residual) {
  const imaginaryCorrection = reactancePu * residual.active;
  return {
    real: real + (reactancePu * residual.reactive - 2 * imaginary * imaginaryCorrection) / (2 * real - 1),
    imaginary: imaginary + imaginaryCorrection,
  };
}

function iterate(update, activePu, reactivePu, reactancePu) {
  let voltage = { real: 1, imaginary: 0 };
  let residual = mismatch(voltage, activePu, reactivePu, reactancePu);
  let iterations = 0;
  // Largest mismatch before the first step and after each step, for drawing.
  const history = [residual.norm];
  while (residual.norm > residualTolerancePu && iterations < maxIterations) {
    voltage = update(voltage, activePu, reactivePu, reactancePu, residual);
    residual = mismatch(voltage, activePu, reactivePu, reactancePu);
    iterations += 1;
    history.push(residual.norm);
  }
  return {
    converged: residual.norm <= residualTolerancePu,
    residualPu: Number.isFinite(residual.norm) ? residual.norm : null,
    voltagePu: Number.isFinite(residual.norm) ? Math.hypot(voltage.real, voltage.imaginary) : null,
    iterations,
    history,
  };
}

// The analytic roots are independent of the flat-start iterative calculations.
export function voltageRoots(loadMultiplier, reactancePu) {
  const activePu = baseDemand.activePu * loadMultiplier;
  const reactivePu = baseDemand.reactivePu * loadMultiplier;
  const discriminant = 1 - 4 * reactancePu * reactivePu - 4 * (reactancePu * activePu) ** 2;
  if (discriminant < -1e-12) return null;
  const separation = Math.sqrt(Math.max(0, discriminant));
  const centre = 0.5 - reactancePu * reactivePu;
  const highSquared = centre + separation / 2;
  const lowSquared = centre - separation / 2;
  return {
    highPu: Math.sqrt(highSquared),
    lowPu: Math.sqrt(Math.max(0, lowSquared)),
    highAngleDegrees: Math.atan2(-reactancePu * activePu, highSquared + reactancePu * reactivePu) * 180 / Math.PI,
  };
}

export function twoBusFlow(loadMultiplier, reactancePu) {
  const activePu = baseDemand.activePu * loadMultiplier;
  const reactivePu = baseDemand.reactivePu * loadMultiplier;
  const foldMultiplier = 1 / (2 * reactancePu * (baseDemand.reactivePu + Math.hypot(baseDemand.activePu, baseDemand.reactivePu)));
  const roots = voltageRoots(loadMultiplier, reactancePu);
  return {
    activePu,
    reactivePu,
    dcAngleDegrees: -activePu * reactancePu * 180 / Math.PI,
    foldMultiplier,
    roots,
    gaussSeidel: roots ? iterate(gaussSeidel, activePu, reactivePu, reactancePu) : null,
    newton: roots ? iterate(newton, activePu, reactivePu, reactancePu) : null,
  };
}

/**
 * The load bus with a local generator that holds 1.00 p.u. until its reactive output reaches `limitPu`.
 * After that the output stays at the limit and the voltage moves. The voltage is null when no solution is left.
 */
export function heldVoltage(loadMultiplier, { reactancePu = 0.5, limitPu = 0.3 } = {}) {
  const active = baseDemand.activePu * loadMultiplier;
  const reactive = baseDemand.reactivePu * loadMultiplier;
  const sine = active * reactancePu;
  const needed = sine <= 1 ? reactive + (1 - Math.sqrt(1 - sine ** 2)) / reactancePu : Infinity;
  if (needed <= limitPu) return { reactivePu: needed, voltagePu: 1, atLimit: false };
  const net = reactive - limitPu;
  const root = 1 - 4 * reactancePu * net - 4 * sine ** 2;
  return { reactivePu: limitPu, voltagePu: root < 0 ? null : Math.sqrt(0.5 - reactancePu * net + Math.sqrt(root) / 2), atLimit: true };
}

/** Newton steps for the angle that sends `wanted` p.u. over a line with both ends at 1.00 p.u. Each entry holds the guess, its power and the slope there. */
export function angleSteps({ wanted = 1.9, reactancePu = 0.5, steps = 2 } = {}) {
  const at = angle => ({ angle, power: Math.sin(angle) / reactancePu, slope: Math.cos(angle) / reactancePu });
  const path = [at(0)];
  for (let k = 0; k < steps; k += 1) path.push(at(path[k].angle + (wanted - path[k].power) / path[k].slope));
  return path;
}
