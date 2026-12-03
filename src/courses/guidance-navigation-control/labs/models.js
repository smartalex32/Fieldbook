// Unit steady-state gain, unity feedback, zero initial speed and a 1 m/s step.
// tau is in seconds, proportional gain is positive and dimensionless.
export function feedbackResponse(tau, proportional) {
  const finalSpeed = proportional / (1 + proportional);
  const closedTimeConstant = tau / (1 + proportional);
  const crossover = proportional >= 1 ? Math.sqrt(proportional ** 2 - 1) / tau : null;
  const phaseAt = omega => -Math.atan(omega * tau) * 180 / Math.PI;
  return {
    finalSpeed,
    closedTimeConstant,
    crossover,
    phaseMargin: crossover > 0 ? 180 + phaseAt(crossover) : null,
    step: Array.from({ length: 81 }, (_, index) => {
      const time = index / 10;
      return [time, -finalSpeed * Math.expm1(-time / closedTimeConstant)];
    }),
    frequency: Array.from({ length: 101 }, (_, index) => {
      const decade = -2 + index / 25;
      const omega = 10 ** decade;
      const magnitude = proportional / Math.hypot(1, omega * tau);
      return { decade, magnitudeDb: 20 * Math.log10(magnitude), phaseDegrees: phaseAt(omega) };
    }),
  };
}

export function limitSymmetric(value, limit) {
  return Math.max(-limit, Math.min(limit, value));
}

// Scalar measurement with an independent, positive observation variance.
export function correctPosition(prediction, priorVariance, fix, fixVariance) {
  const gain = priorVariance / (priorVariance + fixVariance);
  return {
    estimate: prediction + gain * (fix - prediction),
    variance: gain * fixVariance,
    gain,
  };
}

// One-second position increments add independent process variance, including during the outage.
// Scheduled fixes at even seconds are suspended from 4 s inclusive to 4 s + outage exclusive.
export function navigationUncertainty(processSigma, fixSigma, outage) {
  let variance = 0.25;
  let lastReacquisition;
  const trace = [{ time: 0, priorSigma: 0.5, fusedSigma: 0.5, odometrySigma: 0.5, fixed: false }];
  for (let time = 1; time <= 20; time++) {
    const priorVariance = variance + processSigma ** 2;
    const fixed = time % 2 === 0 && (time < 4 || time >= 4 + outage);
    variance = fixed ? correctPosition(0, priorVariance, 0, fixSigma ** 2).variance : priorVariance;
    const row = {
      time,
      priorSigma: Math.sqrt(priorVariance),
      fusedSigma: Math.sqrt(variance),
      odometrySigma: Math.sqrt(0.25 + time * processSigma ** 2),
      fixed,
    };
    trace.push(row);
    if (fixed && time >= 4 + outage && !lastReacquisition) lastReacquisition = row;
  }
  return { trace, reacquisition: lastReacquisition };
}

// Unit-gain 1 s lag, exact hold; Euler integration is used only for the controller state.
// Gain Kp is dimensionless, Ki is in s⁻¹, and command and output are in m/s.
export function tuningResponse({ proportional, integral, period, limit, antiWindup }) {
  const a = Math.exp(-period);
  const holdGain = -Math.expm1(-period);
  const outputPole = a - holdGain * proportional;
  // Linear homogeneous state [speed, integral contribution], computed before clipping.
  // With Ki = 0 the integrator is inactive and contributes no pole.
  const traceOfMatrix = 1 + outputPole;
  const determinant = outputPole + holdGain * integral * period;
  const discriminant = traceOfMatrix ** 2 - 4 * determinant;
  let poleRadius = Math.abs(outputPole);
  if (integral !== 0) {
    poleRadius = discriminant < 0
      ? Math.sqrt(determinant)
      : (Math.abs(traceOfMatrix) + Math.sqrt(discriminant)) / 2;
  }

  const trace = [];
  let speed = 0;
  let integrator = 0;
  let clippedTicks = 0;
  const fallTick = Math.round(6 / period);
  const ticks = Math.round(12 / period);
  for (let tick = 0; tick < ticks; tick++) {
    const reference = tick < fallTick ? 1 : 0.2;
    const error = reference - speed;
    const requested = proportional * error + integrator;
    const command = limitSymmetric(requested, limit);
    const increment = integral * period * error;
    if (requested !== command) clippedTicks++;
    trace.push({ time: tick * period, reference, speed, requested, command, integrator });
    if (!antiWindup || (requested - command) * increment <= 0) integrator += increment;
    speed += holdGain * (command - speed);
  }
  trace.push({ ...trace.at(-1), time: ticks * period, speed, integrator });
  return { trace, outputPole, poleRadius, clippedTicks };
}
