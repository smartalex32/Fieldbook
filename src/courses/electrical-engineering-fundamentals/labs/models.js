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
