// All fixtures are synthetic. Curve inputs use SI units or degrees Celsius.
export const calibrationEndpoints = [
  { temperature: 10, voltage: 1.10 },
  { temperature: 30, voltage: 2.10 },
];

export function calibrationLine([low, high] = calibrationEndpoints) {
  const span = high.temperature - low.temperature;
  if (!Number.isFinite(span) || span === 0) throw new RangeError('Calibration requires a finite, nonzero temperature span.');
  const slope = (high.voltage - low.voltage) / span;
  return { slope, intercept: low.voltage - slope * low.temperature };
}

// The parabolic perturbation is zero at the endpoints and equals midpointResidual at 20 °C.
export function calibrationPoint(temperature, midpointResidual, line = calibrationLine()) {
  const prediction = line.intercept + line.slope * temperature;
  const residual = midpointResidual * (1 - ((temperature - 20) / 10) ** 2);
  return { prediction, indication: prediction + residual, residual };
}

export function inverseTemperature(voltage, { slope, intercept } = calibrationLine()) {
  if (!Number.isFinite(slope) || slope === 0) throw new RangeError('Inversion requires a finite, nonzero slope.');
  return (voltage - intercept) / slope;
}

export function directionalErrors(day, gap, driftRate) {
  const midpoint = day * driftRate;
  return { midpoint, rising: midpoint + gap / 2, falling: midpoint - gap / 2 };
}

// The output starts at its baseline. At finite pulseLength it decays after the pulse.
export function thermalRise(time, timeConstant, pulseLength = Infinity, amplitude = 10) {
  if (!Number.isFinite(timeConstant) || timeConstant <= 0) throw new RangeError('Time constant must be finite and positive.');
  const heatingTime = Math.min(time, pulseLength);
  const rise = -amplitude * Math.expm1(-heatingTime / timeConstant);
  return rise * Math.exp(-(time - heatingTime) / timeConstant);
}

export function signedAlias(frequency, sampleRate) {
  return frequency - sampleRate * Math.round(frequency / sampleRate);
}

// Uniform midpoint codes across the stated span, with end-bin saturation.
export function quantizeVoltage(voltage, bits, span = 4) {
  const levels = 2 ** bits;
  const binWidth = span / levels;
  const code = Math.min(levels - 1, Math.max(0, Math.floor(voltage / binWidth)));
  return { code, binWidth, midpoint: (code + 0.5) * binWidth, clipped: voltage < 0 || voltage > span };
}

export const TONE_HZ = 7;
export function toneVoltage(time, frequency) {
  return 2 + 1.4 * Math.sin(2 * Math.PI * frequency * time);
}

export function toneSamples(sampleRate, bits, rejectAboveHalfRate, span = 4) {
  const tonePresent = TONE_HZ !== sampleRate / 2 && (!rejectAboveHalfRate || TONE_HZ < sampleRate / 2);
  // At exactly half the rate, the zero-phase sine is sampled at its zero crossings.
  // Resolve those zeros exactly so roundoff cannot make the converter switch bins.
  return Array.from({ length: sampleRate + 1 }, (_, index) => {
    const time = index / sampleRate;
    const voltage = tonePresent ? toneVoltage(time, TONE_HZ) : 2;
    return { time, voltage, ...quantizeVoltage(voltage, bits, span) };
  });
}

export function spreadOfMean(readingSpread, count) {
  return readingSpread / Math.sqrt(count);
}

export function normalDensity(value, centre, spread) {
  return Math.exp(-0.5 * ((value - centre) / spread) ** 2) / (spread * Math.sqrt(2 * Math.PI));
}

export const budgetEffects = { repeat: 0.2, reference: 0.3, enclosure: 0.1 };

function expandVariance(variance, coverageFactor) {
  const combined = Math.sqrt(variance);
  return { variance, combined, expanded: coverageFactor * combined };
}

export function stationBudget(coverageFactor, { repeat, reference, enclosure } = budgetEffects) {
  return expandVariance(repeat ** 2 + reference ** 2 + enclosure ** 2, coverageFactor);
}

export const pairedRepeat = 0.10;

export function pairedBudget(referenceA, referenceB, correlation, coverageFactor) {
  if (!Number.isFinite(correlation) || Math.abs(correlation) > 1) throw new RangeError('Correlation must be between −1 and +1.');
  const covariance = correlation * referenceA * referenceB;
  const referenceVariance = referenceA ** 2 + referenceB ** 2;
  const repeatVariance = 2 * pairedRepeat ** 2;
  // The average scales each probe by +1/2. The difference uses +1 and −1.
  const averageCrossTerm = covariance / 2;
  const differenceCrossTerm = -2 * covariance;
  return {
    covariance,
    average: {
      crossTerm: averageCrossTerm,
      ...expandVariance(Math.max(0, referenceVariance / 4 + averageCrossTerm) + repeatVariance / 4, coverageFactor),
    },
    difference: {
      crossTerm: differenceCrossTerm,
      ...expandVariance(Math.max(0, referenceVariance + differenceCrossTerm) + repeatVariance, coverageFactor),
    },
  };
}

// Unit-gain mechanical model with no extra zeros, initially at rest.
export function mechanicalStep(time, naturalRate, dampingRatio) {
  if (!Number.isFinite(time) || time < 0) throw new RangeError('Elapsed time must be finite and nonnegative.');
  if (!Number.isFinite(dampingRatio) || dampingRatio < 0) throw new RangeError('Damping ratio must be finite and nonnegative.');
  const scaledTime = naturalRate * time;
  if (dampingRatio === 1) return 1 - (1 + scaledTime) * Math.exp(-scaledTime);
  if (dampingRatio < 1) {
    const rate = Math.sqrt(1 - dampingRatio ** 2);
    const angle = scaledTime * rate;
    const remaining = Math.exp(-dampingRatio * scaledTime)
      * (Math.cos(angle) + dampingRatio / rate * Math.sin(angle));
    return 1 - remaining;
  }
  const rate = Math.sqrt(dampingRatio ** 2 - 1);
  const slow = dampingRatio - rate;
  const fast = dampingRatio + rate;
  return 1 - (fast * Math.exp(-slow * scaledTime) - slow * Math.exp(-fast * scaledTime)) / (2 * rate);
}

// Ordinary least squares treats reference temperatures as fixed. Residual SD needs a spare degree of freedom.
export function fitCalibrationLine(points) {
  if (points.length < 2) return null;
  const count = points.length;
  const meanTemperature = points.reduce((sum, point) => sum + point.temperature, 0) / count;
  const meanVoltage = points.reduce((sum, point) => sum + point.voltage, 0) / count;
  const temperatureSumSquares = points.reduce((sum, point) => sum + (point.temperature - meanTemperature) ** 2, 0);
  if (temperatureSumSquares === 0) return null;
  const crossSum = points.reduce((sum, point) => sum + (point.temperature - meanTemperature) * (point.voltage - meanVoltage), 0);
  const slope = crossSum / temperatureSumSquares;
  const intercept = meanVoltage - slope * meanTemperature;
  const residuals = points.map(point => point.voltage - intercept - slope * point.temperature);
  const residualSpread = count > 2
    ? Math.sqrt(residuals.reduce((sum, residual) => sum + residual ** 2, 0) / (count - 2))
    : null;
  return { slope, intercept, residuals, residualSpread };
}
