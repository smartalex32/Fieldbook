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
  while (residual.norm > residualTolerancePu && iterations < maxIterations) {
    voltage = update(voltage, activePu, reactivePu, reactancePu, residual);
    residual = mismatch(voltage, activePu, reactivePu, reactancePu);
    iterations += 1;
  }
  return {
    converged: residual.norm <= residualTolerancePu,
    residualPu: Number.isFinite(residual.norm) ? residual.norm : null,
    voltagePu: Number.isFinite(residual.norm) ? Math.hypot(voltage.real, voltage.imaginary) : null,
    iterations,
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
