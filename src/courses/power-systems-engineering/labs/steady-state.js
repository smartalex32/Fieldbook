// Pure sinusoids at one frequency. Current lag is positive, time is in ms.
export function waveformCase(frequencyHz, lagDegrees) {
  const rmsVolts = 120;
  const rmsAmps = 10;
  const lagRadians = lagDegrees * Math.PI / 180;
  const periodMs = 1000 / frequencyHz;
  return {
    rmsVolts,
    rmsAmps,
    peakVolts: Math.SQRT2 * rmsVolts,
    peakAmps: Math.SQRT2 * rmsAmps,
    periodMs,
    lagMs: periodMs * lagDegrees / 360,
    lagRadians,
    sample(timeMs) {
      const angle = 2 * Math.PI * timeMs / periodMs;
      return {
        volts: Math.SQRT2 * rmsVolts * Math.cos(angle),
        amps: Math.SQRT2 * rmsAmps * Math.cos(angle - lagRadians),
      };
    },
  };
}

// A rigid balanced voltage source and a four-wire wye load at unity power factor.
export function threePhaseCase(phaseCAmps) {
  const phaseVolts = 120;
  const periodMs = 1000 / 60;
  const phases = [
    { name: 'A', angle: 0, rmsAmps: 10 },
    { name: 'B', angle: -2 * Math.PI / 3, rmsAmps: 10 },
    { name: 'C', angle: 2 * Math.PI / 3, rmsAmps: phaseCAmps },
  ].map(phase => ({
    ...phase,
    realAmps: phase.rmsAmps * Math.cos(phase.angle),
    imaginaryAmps: phase.rmsAmps * Math.sin(phase.angle),
  }));
  const realSum = phases.reduce((sum, phase) => sum + phase.realAmps, 0);
  const imaginarySum = phases.reduce((sum, phase) => sum + phase.imaginaryAmps, 0);
  return {
    phases,
    periodMs,
    lineVolts: phaseVolts * Math.sqrt(3),
    neutralAmps: Math.hypot(realSum, imaginarySum),
    totalKw: phaseVolts * phases.reduce((sum, phase) => sum + phase.rmsAmps, 0) / 1000,
    sampleAmps(phase, timeMs) {
      return Math.SQRT2 * phase.rmsAmps * Math.cos(2 * Math.PI * timeMs / periodMs + phase.angle);
    },
  };
}

// Aggregate load convention at fixed nominal voltage. Compensation is a positive magnitude.
export function compensatedPower(activeKw, inductiveKvar, compensationKvar) {
  const netKvar = inductiveKvar - compensationKvar;
  const apparentKva = Math.hypot(activeKw, netKvar);
  return {
    netKvar,
    apparentKva,
    powerFactor: apparentKva === 0 ? null : activeKw / apparentKva,
    character: netKvar > 0 ? 'lagging' : netKvar < 0 ? 'leading' : 'unity',
  };
}

export const feeder = {
  powerFactor: 0.9,
  resistanceOhms: 0.3,
  reactanceOhms: 0.4,
  ratingMva: 1.25,
};

// Balanced series-only line with negligible charging. Voltage is receiving-end line-to-line RMS.
export function feederLoading(lineVoltageKv, activeMw) {
  const apparentMva = activeMw / feeder.powerFactor;
  const reactiveMvar = apparentMva * Math.sqrt(1 - feeder.powerFactor ** 2);
  const lineCurrentA = 1000 * apparentMva / (Math.sqrt(3) * lineVoltageKv);
  const lossKw = 3 * lineCurrentA ** 2 * feeder.resistanceOhms / 1000;
  const dropVolts = 1000 * (feeder.resistanceOhms * activeMw + feeder.reactanceOhms * reactiveMvar) / lineVoltageKv;
  return { apparentMva, reactiveMvar, lineCurrentA, lossKw, dropVolts, ratingPercent: 100 * apparentMva / feeder.ratingMva };
}

// Coherent one-area step model with instantaneous droop and linear load damping.
export function frequencyStep(demandStepMw, inertiaSeconds, primaryGainMwPerHz) {
  const nominalHz = 60;
  const baseMva = 100;
  const dampingMwPerHz = 5;
  const inertiaMwSecondsPerHz = 2 * inertiaSeconds * baseMva / nominalHz;
  const totalGain = dampingMwPerHz + primaryGainMwPerHz;
  const equilibriumDeviationHz = -demandStepMw / totalGain;
  const timeConstantSeconds = inertiaMwSecondsPerHz / totalGain;
  return {
    nominalHz,
    initialRateHzPerSecond: demandStepMw === 0 ? 0 : -demandStepMw / inertiaMwSecondsPerHz,
    equilibriumHz: nominalHz + equilibriumDeviationHz,
    timeConstantSeconds,
    hzAt(timeSeconds) {
      return nominalHz - equilibriumDeviationHz * Math.expm1(-timeSeconds / timeConstantSeconds);
    },
  };
}

export const station = {
  loadKvar: 35,
  inverterKva: 60,
  localPickupLimitKw: 100,
  localDroopKwPerHz: 100,
  nominalHz: 60,
  islandMinHz: 59.5,
  islandMaxHz: 60.5,
};

// Single lossless bus. Output is constrained to the chosen inverter capability circle.
// The utility can absorb either sign of active interchange. The local reference can pick up active load only.
export function microgridCase({ connected, localReference, loadKw, inverterKw }) {
  const pickupKw = loadKw - inverterKw;
  const availableKvar = Math.sqrt(Math.max(0, station.inverterKva ** 2 - inverterKw ** 2));
  const inverterKvar = Math.min(station.loadKvar, availableKvar);
  const reactiveShortfallKvar = station.loadKvar - inverterKvar;
  const problems = [];
  if (!connected) {
    if (!localReference) problems.push('No local voltage/frequency reference');
    if (pickupKw < 0) problems.push('Surplus active output requires curtailment');
    if (pickupKw > station.localPickupLimitKw) problems.push('Active pickup exceeds local limit');
    if (reactiveShortfallKvar > 0) problems.push('Local reactive capability is insufficient');
  }
  const islandPowerFeasible = !connected && problems.length === 0;
  const steadyHz = connected ? station.nominalHz
    : islandPowerFeasible ? station.nominalHz - pickupKw / station.localDroopKwPerHz
      : null;
  return {
    importKw: connected ? pickupKw : 0,
    importKvar: connected ? reactiveShortfallKvar : 0,
    pickupKw,
    availableKvar,
    inverterKvar,
    inverterMarginKvar: availableKvar - inverterKvar,
    reactiveShortfallKvar,
    unservedKvar: connected ? 0 : reactiveShortfallKvar,
    islandDeliveredKw: islandPowerFeasible ? pickupKw : null,
    headroomKw: station.localPickupLimitKw - pickupKw,
    problems,
    steadyHz,
    frequencyPass: islandPowerFeasible ? steadyHz >= station.islandMinHz && steadyHz <= station.islandMaxHz : null,
  };
}
