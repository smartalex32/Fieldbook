// Voltages are in V, resistances in Ω, capacitances in F and inductances in H.
// Component values are positive. All elements and sources are ideal.

export function ohmicLoad(voltage, resistance) {
  const current = voltage / resistance;
  return { current, power: voltage * current };
}

// A null load resistance represents an open port.
export function divider(voltage, upperResistance, lowerResistance, loadResistance = null) {
  const lowerConductance = 1 / lowerResistance;
  const loadConductance = loadResistance === null ? 0 : 1 / loadResistance;
  const outputResistance = 1 / (1 / upperResistance + lowerConductance);
  const openVoltage = voltage * lowerResistance / (upperResistance + lowerResistance);
  const outputVoltage = openVoltage / (1 + outputResistance * loadConductance);
  return {
    outputResistance,
    openVoltage,
    outputVoltage,
    sourceCurrent: (voltage - outputVoltage) / upperResistance,
    lowerCurrent: outputVoltage * lowerConductance,
    loadCurrent: outputVoltage * loadConductance,
  };
}

export function firstOrderStep(time, timeConstant, initial, final) {
  return initial + (final - initial) * -Math.expm1(-time / timeConstant);
}

// R in ohms, L in henries and C in farads. Angular frequency is in rad/s.
export function seriesRlcParameters(resistance, inductance, capacitance) {
  const naturalAngularFrequency = 1 / Math.sqrt(inductance * capacitance);
  const decayRate = resistance / (2 * inductance);
  const criticalResistance = 2 * Math.sqrt(inductance / capacitance);
  const damping = Math.abs(resistance - criticalResistance) <= Number.EPSILON * criticalResistance * 8
    ? 'Critical'
    : resistance < criticalResistance ? 'Underdamped' : 'Overdamped';
  return { naturalAngularFrequency, decayRate, criticalResistance, damping };
}

// Zero initial energy, nonnegative time in seconds, step of one volt.
// Output is capacitor voltage, as a fraction of its eventual value for R > 0.
export function seriesRlcStep(time, { naturalAngularFrequency, decayRate, damping }) {
  if (damping === 'Critical') {
    return 1 - Math.exp(-decayRate * time) * (1 + decayRate * time);
  }
  if (damping === 'Underdamped') {
    const frequency = Math.sqrt((naturalAngularFrequency - decayRate) * (naturalAngularFrequency + decayRate));
    return 1 - Math.exp(-decayRate * time) * (
      Math.cos(frequency * time) + decayRate * Math.sin(frequency * time) / frequency
    );
  }
  const root = Math.sqrt((decayRate - naturalAngularFrequency) * (decayRate + naturalAngularFrequency));
  // Use the product of roots to avoid subtracting nearly equal numbers at high R.
  const fast = -(decayRate + root);
  const slow = naturalAngularFrequency ** 2 / fast;
  return 1 - (fast * Math.exp(slow * time) - slow * Math.exp(fast * time)) / (fast - slow);
}

// Fraction by which the first positive-step peak exceeds steady state.
export function seriesRlcOvershoot({ naturalAngularFrequency, decayRate, damping }) {
  if (damping !== 'Underdamped') return 0;
  const frequency = Math.sqrt((naturalAngularFrequency - decayRate) * (naturalAngularFrequency + decayRate));
  return Math.exp(-decayRate * Math.PI / frequency);
}

// RMS phasors with the voltage phase as reference and positive lag for inductive loads.
export function sinusoidalPower(voltageRms, currentRms, lagDegrees) {
  const lag = lagDegrees * Math.PI / 180;
  const apparent = voltageRms * currentRms;
  const factor = Math.cos(lag);
  return { apparent, active: apparent * factor, reactive: apparent * Math.sin(lag), factor };
}

// Ten approximately equal logarithmic steps per decade, including the worked ratios.
export const cornerRatios = [0.1, 0.125, 0.16, 0.2, 0.25, 0.315, 0.4, 0.5, 0.63, 0.8,
  1, 1.25, 1.6, 2, 2.5, 3.15, 4, 5, 6.3, 8, 10, 12.5, 16, 20, 25, 31.5, 40, 50, 63, 80, 100];

// The two frequency-response functions accept hertz, with SI component values.
export function rcLowPass(frequencyHz, resistance, capacitance) {
  const ratio = 2 * Math.PI * frequencyHz * resistance * capacitance;
  return {
    magnitude: 1 / Math.hypot(1, ratio),
    phaseDegrees: -Math.atan(ratio) * 180 / Math.PI,
    impedanceMagnitude: frequencyHz === 0 ? Infinity : resistance * Math.hypot(1, 1 / ratio),
  };
}

export function seriesRlcFilter(frequencyHz, resistance, inductance, capacitance) {
  if (frequencyHz === 0) return { magnitude: 0, phaseDegrees: null, impedanceMagnitude: Infinity };
  const omega = 2 * Math.PI * frequencyHz;
  const reactance = omega * inductance - 1 / (omega * capacitance);
  const impedanceMagnitude = Math.hypot(resistance, reactance);
  return {
    magnitude: resistance / impedanceMagnitude,
    phaseDegrees: -Math.atan2(reactance, resistance) * 180 / Math.PI,
    impedanceMagnitude,
  };
}

// A 6 V source holds both branches at the same voltage. Currents in mA.
export function fork(kilohms) {
  const first = 6;
  const second = 6 / kilohms;
  return { first, second, total: first + second, kilohms };
}

export function transformer(ratio) {
  const secondary = 12 / ratio;
  const outputCurrent = secondary / 4;
  return { turns: 2 * ratio, secondary, outputCurrent, inputCurrent: outputCurrent / ratio, power: secondary * outputCurrent };
}

export function limiter(input) {
  const output = Math.min(input, 0.7);
  return { input, output, milliamps: input - output };
}

export function sampledTone(rate) {
  const apparent = Math.abs(50 - rate * Math.round(50 / rate));
  const wave = (ms, frequency = 50) => Math.cos(2 * Math.PI * frequency * ms / 1000);
  const samples = Array.from({ length: Math.floor(rate * .05) + 1 }, (_, i) => {
    const ms = i * 1000 / rate;
    return [ms, wave(ms)];
  });
  return { apparent, rate, samples, wave };
}

export function switchDrive(duty) {
  return { duty, average: 5 * duty, off: 1 - duty };
}

export function halfPowerEdges(resistance, inductance, capacitance) {
  const width = resistance / (2 * Math.PI * inductance);
  const centre = 1 / (2 * Math.PI * Math.sqrt(inductance * capacitance));
  const midpoint = Math.hypot(centre, width / 2);
  return { low: midpoint - width / 2, high: midpoint + width / 2, width, centre };
}
