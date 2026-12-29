import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  EARTH_MU_KM3_S2, EARTH_RADIUS_KM, LARKSPUR, LARKSPUR_MASS_ITEMS, LARKSPUR_MODES, MATERIALS, STANDARD_GRAVITY,
  STEFAN_BOLTZMANN, absorbedHeat, batteryCapacity, burnTime, coupledTrade, dataBudget, deltaVBudget,
  disturbanceTorques, dumpingDipole, eclipseCurve, eclipseCycles, eclipseGeometry, energyTimeline,
  equilibriumTemperature, exponentialReliability, freeSpaceLossDb, heaterPower, kOfNReliability, linkEbN0,
  marginOfSafety, massBudget, meetsLateralFrequency, minimumSlewTime, nadirViewFactor, orbitalPeriodMinutes, parallelReliability,
  powerModes, propellantMass, radiationDesignMargin, radiativeTimeConstant, radiatorArea, redundancyModel,
  restrainedThermalStress, rocketDeltaV, secondOrderOvershoot, seriesReliability, slewSimulation,
  solarArraySizing, specificStiffness, springFrequency, thermalTransient, tubeStructure, upsetRate,
} from '../src/courses/spacecraft-systems-engineering/labs/models.js';

const near = (actual, expected, tolerance = 1e-9) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} differs from ${expected} by more than ${tolerance}`);
const relative = (actual, expected, fraction) => near(actual, expected, Math.abs(expected) * fraction);

test('orbit period and cylindrical eclipse match independent geometry', () => {
  const radius = EARTH_RADIUS_KM + 550;
  near(orbitalPeriodMinutes(550), 2 * Math.PI * Math.sqrt(radius ** 3 / EARTH_MU_KM3_S2) / 60, 1e-12);
  near(orbitalPeriodMinutes(550), 95.65, 0.005);
  const noon = eclipseGeometry({ altitudeKm: 550, betaDeg: 0 });
  // At β = 0 the shadow half-angle seen from Earth's centre is asin(R/r).
  near(noon.eclipseFraction, Math.asin(EARTH_RADIUS_KM / radius) / Math.PI, 1e-12);
  near(noon.eclipseMin, 35.61, 0.005);
  near(noon.sunMin + noon.eclipseMin, noon.periodMin, 1e-12);
  near(noon.criticalBetaDeg, 67.016, 0.001);
  near(eclipseGeometry({ altitudeKm: 550, betaDeg: 60 }).eclipseMin, 20.54, 0.005);
  assert.equal(eclipseGeometry({ altitudeKm: 550, betaDeg: 67.1 }).eclipseMin, 0);
  assert.equal(eclipseGeometry({ altitudeKm: 550, betaDeg: -80 }).eclipseMin, 0);
  near(eclipseGeometry({ altitudeKm: 550, betaDeg: -30 }).eclipseMin, eclipseGeometry({ altitudeKm: 550, betaDeg: 30 }).eclipseMin);
  const curve = eclipseCurve({ altitudeKm: 550, betaMaxDeg: 90, stepDeg: 5 });
  assert.equal(curve.length, 19);
  for (let i = 1; i < curve.length; i += 1) assert.ok(curve[i][1] <= curve[i - 1][1] + 1e-12);
  // A higher orbit has a longer period but a smaller eclipse fraction at β = 0.
  const high = eclipseGeometry({ altitudeKm: 1200, betaDeg: 0 });
  assert.ok(high.periodMin > noon.periodMin && high.eclipseFraction < noon.eclipseFraction);
  assert.equal(eclipseGeometry({ altitudeKm: -5, betaDeg: 0 }), null);
});

test('mass and power budgets reproduce the Larkspur Concept hand sums', () => {
  const budget = massBudget({ items: LARKSPUR_MASS_ITEMS, allocationKg: 95 });
  near(budget.basicKg, 73.3, 1e-9);
  // new: 16 + 18 + 4.5 = 38.5 × 0.20; modified: 2.5 + 2 + 1.8 + 3.5 + 2.5 = 12.3 × 0.10; existing: 22.5 × 0.05
  near(budget.allowanceKg, 38.5 * 0.2 + 12.3 * 0.1 + 22.5 * 0.05, 1e-9);
  near(budget.predictedKg, 83.355, 1e-9);
  near(budget.marginKg, 11.645, 1e-9);
  assert.equal(budget.meetsPolicy, true);
  assert.equal(massBudget({ items: LARKSPUR_MASS_ITEMS, allocationKg: 90 }).meetsPolicy, false);
  const power = powerModes({ modes: LARKSPUR_MODES });
  near(power.minutes, 95.6, 1e-9);
  near(power.energyWh, (48 * 50 + 90 * 6 + 78 * 4 + 48 * 35.6) / 60, 1e-9);
  near(power.orbitAverageW, 51.891, 0.001);
  assert.equal(power.peakW, 90);
});

test('solar array and battery sizing follow the stated equations', () => {
  const orbit = eclipseGeometry({ altitudeKm: 550, betaDeg: 0 });
  const array = solarArraySizing({ sunLoadW: 53.26, eclipseLoadW: 48, sunMin: orbit.sunMin, eclipseMin: orbit.eclipseMin });
  near(array.requiredW, (48 * orbit.eclipseMin / 0.65 + 53.26 * orbit.sunMin / 0.85) / orbit.sunMin, 1e-9);
  near(array.idealPerArea, 408.3, 1e-9);
  near(array.eolPerArea, 1361 * 0.3 * 0.77 * 0.9725 ** 5, 1e-9);
  near(array.eolPerArea, 273.48, 0.01);
  near(solarArraySizing({ sunLoadW: 50, eclipseLoadW: 0, sunMin: 60, eclipseMin: 0, incidenceDeg: 60 }).bolPerArea, 408.3 * 0.77 * 0.5, 1e-9);
  const sunlight = { sunLoadW: 50, eclipseLoadW: 0, sunMin: 60, eclipseMin: 0 };
  assert.equal(solarArraySizing({ ...sunlight, incidenceDeg: 90 }).areaM2, Infinity);
  assert.equal(solarArraySizing({ ...sunlight, incidenceDeg: 120 }).bolPerArea, 0);
  assert.equal(batteryCapacity({ eclipseLoadW: 0, eclipseMin: 0, depthOfDischarge: 0 }).capacityWh, 0);
  // Orbital Mechanics example: 45 W for 32 min at 80% DoD and 90% efficiency needs 33.3 Wh.
  near(batteryCapacity({ eclipseLoadW: 45, eclipseMin: 32, depthOfDischarge: 0.8, dischargeEfficiency: 0.9 }).capacityWh, 24 / 0.72, 1e-9);
  near(batteryCapacity({ eclipseLoadW: 48, eclipseMin: orbit.eclipseMin, depthOfDischarge: 0.3 }).capacityWh, 105.5, 0.05);
  near(eclipseCycles({ periodMin: orbit.periodMin, years: 5 }), 27494, 1);
});

test('energy timeline is exact for piecewise-constant power and exposes deficits', () => {
  const orbit = eclipseGeometry({ altitudeKm: 550, betaDeg: 0 });
  const run = energyTimeline({ periodMin: orbit.periodMin, eclipseMin: orbit.eclipseMin, arrayPowerW: 123, sunLoadW: 53, eclipseLoadW: 48, capacityWh: 120 });
  near(run.minSoc, 1 - 48 * orbit.eclipseMin / 60 / 0.9 / 120, 1e-9);
  near(run.finalSoc, run.minSoc, 1e-9);
  assert.equal(run.recharges, true);
  assert.ok(run.shuntedWh > 0);
  const deficit = energyTimeline({ periodMin: orbit.periodMin, eclipseMin: orbit.eclipseMin, arrayPowerW: 80, sunLoadW: 53, eclipseLoadW: 48, capacityWh: 120, orbits: 20 });
  assert.equal(deficit.recharges, false);
  for (let i = 1; i < deficit.sunEndSoc.length; i += 1) assert.ok(deficit.sunEndSoc[i] <= deficit.sunEndSoc[i - 1] + 1e-12);
  assert.equal(deficit.depleted, true);
  // No eclipse and a surplus: the battery stays full and all surplus is shunted.
  const summer = energyTimeline({ periodMin: 95, eclipseMin: 0, arrayPowerW: 100, sunLoadW: 50, eclipseLoadW: 50, capacityWh: 100, orbits: 1 });
  near(summer.minSoc, 1, 1e-12);
  near(summer.shuntedWh, 50 * 95 / 60, 1e-9);
  assert.equal(energyTimeline({ periodMin: 95, eclipseMin: 30, arrayPowerW: 100, sunLoadW: 50, eclipseLoadW: 50, capacityWh: 0 }), null);
});

test('a small recurring deficit does not count as a full recharge, even when the percentage rounds to 100', () => {
  const run = energyTimeline({ periodMin: 95.6, eclipseMin: 35.5, arrayPowerW: 88, sunLoadW: 53, eclipseLoadW: 48, capacityWh: 120 });
  const last = run.sunEndSoc.at(-1);
  assert.ok(last < 1 && last > 0.9995);
  assert.equal(run.recharges, false);
});

test('radiative balance reproduces the blackbody sphere and α/ε scaling', () => {
  const sphere = equilibriumTemperature({ absorbedW: 1361 * Math.PI, emissivity: 1, radiatingAreaM2: 4 * Math.PI });
  near(sphere, (1361 / (4 * 5.670374419e-8)) ** 0.25, 1e-9);
  near(sphere, 278.32, 0.01);
  const base = absorbedHeat({ absorptivity: 0.2, emissivity: 0.8, sunAreaM2: 1 });
  const doubled = absorbedHeat({ absorptivity: 0.4, emissivity: 0.8, sunAreaM2: 1 });
  const t1 = equilibriumTemperature({ absorbedW: base.totalW, emissivity: 0.8, radiatingAreaM2: 1 });
  const t2 = equilibriumTemperature({ absorbedW: doubled.totalW, emissivity: 0.8, radiatingAreaM2: 1 });
  near(t2 / t1, 2 ** 0.25, 1e-12);
  near(nadirViewFactor(550), (6378.137 / 6928.137) ** 2, 1e-12);
  const earth = absorbedHeat({ absorptivity: 0.3, emissivity: 0.8, sunAreaM2: 0, earthAreaM2: 1, inSun: true });
  near(earth.albedoW, 0.3 * 1361 * 0.3 * nadirViewFactor(550), 1e-9);
  near(earth.earthIrW, 0.8 * 237 * nadirViewFactor(550), 1e-9);
  const eclipse = absorbedHeat({ absorptivity: 0.3, emissivity: 0.8, sunAreaM2: 1, earthAreaM2: 1, inSun: false, internalW: 10 });
  near(eclipse.solarW + eclipse.albedoW, 0, 0);
  near(eclipse.totalW, eclipse.earthIrW + 10, 1e-12);
  assert.ok(Number.isNaN(equilibriumTemperature({ absorbedW: 10, emissivity: 0, radiatingAreaM2: 1 })));
});

test('radiators, heaters and the radiative time constant behave as stated', () => {
  const area = radiatorArea({ rejectW: 20, temperatureK: 290, emissivity: 0.85 });
  near(area, 20 / (0.85 * STEFAN_BOLTZMANN * 290 ** 4), 1e-12);
  near(equilibriumTemperature({ absorbedW: 20, emissivity: 0.85, radiatingAreaM2: area }), 290, 1e-9);
  assert.equal(radiatorArea({ rejectW: 20, temperatureK: 100, emissivity: 0.85, environmentFluxW_M2: 100 }), Infinity);
  assert.equal(heaterPower({ minimumK: 273.15, emissivity: 0.85, radiatingAreaM2: 0.05, absorbedW: 20 }), 0);
  near(heaterPower({ minimumK: 273.15, emissivity: 0.85, radiatingAreaM2: 0.07, absorbedW: 14.88 }),
    0.85 * STEFAN_BOLTZMANN * 0.07 * 273.15 ** 4 - 14.88, 1e-9);
  const node = { emissivity: 0.8, radiatingAreaM2: 0.5, heatCapacityJ_K: 18000 };
  const equilibrium = equilibriumTemperature({ absorbedW: 100, emissivity: 0.8, radiatingAreaM2: 0.5 });
  const tau = radiativeTimeConstant({ ...node, temperatureK: equilibrium });
  const run = thermalTransient({ ...node, absorbedSunW: 100, absorbedEclipseW: 100, initialK: equilibrium + 0.1,
    periodMin: tau / 60, eclipseMin: 0, orbits: 1, stepS: 5 });
  relative(run.finalK - equilibrium, 0.1 * Math.exp(-1), 0.01);
  const settle = thermalTransient({ ...node, absorbedSunW: 100, absorbedEclipseW: 100, initialK: 200, periodMin: 3000, eclipseMin: 0, orbits: 1 });
  near(settle.finalK, equilibrium, 0.01);
  const stiff = { ...node, heatCapacityJ_K: 10, absorbedSunW: 100, absorbedEclipseW: 25, initialK: 320,
    periodMin: 8, eclipseMin: 4, orbits: 1, stepS: 60 };
  const adapted = thermalTransient(stiff);
  const resolved = thermalTransient({ ...stiff, stepS: 0.05 });
  near(adapted.finalK, resolved.finalK, 0.01);
  assert.ok(adapted.samples.every(([, temperature]) => temperature >= 0));
  assert.equal(thermalTransient({ ...stiff, orbits: 0 }), null);
});

test('the starting heater exercise warms the node and uses 20.3 minutes of power over three orbits', () => {
  const node = { periodMin: 95.6, eclipseMin: 35.6, orbits: 3, initialK: 293.15, heatCapacityJ_K: 4000,
    radiatingAreaM2: 0.15, emissivity: 0.85, absorbedSunW: 72, absorbedEclipseW: 12 };
  const cold = thermalTransient(node);
  const heated = thermalTransient({ ...node, heater: { powerW: 35, onBelowK: 283.15, offAboveK: 287.15 } });
  near(cold.minK - 273.15, 5.0, 0.05);
  assert.equal(cold.heaterAverageW, 0);
  near(heated.minK - 273.15, 10.0, 0.05);
  near(heated.heaterAverageW, 35 * 20.3 / 286.8, 1e-6);
});

test('thermostat heater holds a node through eclipse and reports its average power', () => {
  const orbit = eclipseGeometry({ altitudeKm: 550, betaDeg: 0 });
  const common = { absorbedSunW: 60, absorbedEclipseW: 5, emissivity: 0.8, radiatingAreaM2: 0.15, heatCapacityJ_K: 2000,
    initialK: 285, periodMin: orbit.periodMin, eclipseMin: orbit.eclipseMin, orbits: 4 };
  const cold = thermalTransient(common);
  const heated = thermalTransient({ ...common, heater: { powerW: 40, onBelowK: 275, offAboveK: 278 } });
  assert.ok(cold.lastOrbit.minK < 273.15);
  assert.ok(heated.lastOrbit.minK > 273.15 && heated.heaterAverageW > 0 && heated.heaterAverageW < 40);
  assert.ok(heated.lastOrbit.maxK <= heated.sunEquilibriumK + 1e-6);
});

test('single-axis slew matches second-order theory and conserves momentum', () => {
  const linear = slewSimulation({ inertia: 8, angleDeg: 2, naturalFrequency: 0.1, dampingRatio: 0.7, maxTorque: 0.05, maxMomentum: 1, durationS: 200, stepS: 0.005 });
  near(linear.overshootFraction, secondOrderOvershoot(0.7), 0.001);
  near(secondOrderOvershoot(0.7), 0.0460, 0.0001);
  assert.equal(linear.torqueLimited || linear.momentumLimited, false);
  near(linear.kp, 8 * 0.01, 1e-12);
  near(linear.kd, 2 * 0.7 * 0.1 * 8, 1e-12);
  for (const [, , rateDeg, wheel] of linear.samples) near(8 * rateDeg * Math.PI / 180 + wheel, 0, 1e-9);
  assert.ok(linear.settlingS > 40 && linear.settlingS < 80);
  const saturated = slewSimulation({ inertia: 8, angleDeg: 30, naturalFrequency: 0.1, dampingRatio: 0.7, maxTorque: 0.01, maxMomentum: 0.12, durationS: 400 });
  assert.equal(saturated.torqueLimited, true);
  assert.equal(saturated.momentumLimited, true);
  assert.ok(saturated.peakTorque <= 0.01 + 1e-12);
  for (const [, , , wheel] of saturated.samples) assert.ok(Math.abs(wheel) <= 0.12 + 1e-9);
  assert.equal(secondOrderOvershoot(1.2), 0);
  // A constant disturbance accumulates momentum at d × t.
  const drift = slewSimulation({ inertia: 8, angleDeg: 0, naturalFrequency: 0.1, dampingRatio: 0.7, maxTorque: 0.05, maxMomentum: 10, disturbanceTorque: 1e-4, durationS: 1000, stepS: 0.05 });
  near(drift.totalMomentum, 1e-4 * 1000, 1e-6);
});

test('torque- and momentum-limited slew times are continuous', () => {
  const angle = Math.PI / 6;
  const free = minimumSlewTime({ inertia: 10, angleRad: angle, maxTorque: 0.01 });
  near(free.timeS, 2 * Math.sqrt(angle * 10 / 0.01), 1e-9);
  near(free.timeS, 45.77, 0.01);
  const boundary = Math.sqrt(angle * 0.01 / 10) * 10;
  const justBelow = minimumSlewTime({ inertia: 10, angleRad: angle, maxTorque: 0.01, maxMomentum: boundary * 1.000001 });
  const justAbove = minimumSlewTime({ inertia: 10, angleRad: angle, maxTorque: 0.01, maxMomentum: boundary * 0.999999 });
  near(justBelow.timeS, justAbove.timeS, 1e-3);
  assert.equal(justAbove.coasting, true);
  assert.ok(minimumSlewTime({ inertia: 10, angleRad: angle, maxTorque: 0.01, maxMomentum: 0.05 }).timeS > free.timeS);
});

test('negative slew has the same excursion, settling and limits as its positive mirror', () => {
  const params = { inertia: 8, naturalFrequency: 0.1, dampingRatio: 0.7, maxTorque: 1, maxMomentum: 10, durationS: 200, stepS: 0.01 };
  const positive = slewSimulation({ ...params, angleDeg: 10 });
  const negative = slewSimulation({ ...params, angleDeg: -10 });
  for (const change of [{ maxTorque: -0.05 }, { maxMomentum: -1 }, { stepS: 0 }, { durationS: 0 }]) {
    assert.equal(slewSimulation({ ...params, angleDeg: 10, ...change }), null);
  }
  near(negative.overshootFraction, 0.04599, 0.001);
  near(negative.overshootFraction, positive.overshootFraction);
  assert.equal(negative.settlingS, positive.settlingS);
  for (const [index, [, angle, rate, wheel]] of negative.samples.entries()) {
    const [, positiveAngle, positiveRate, positiveWheel] = positive.samples[index];
    near(angle, -positiveAngle);
    near(rate, -positiveRate);
    near(wheel, -positiveWheel);
  }
  const minimum = { inertia: 10, maxTorque: 0.01 };
  near(minimumSlewTime({ ...minimum, angleRad: -0.5 }).timeS, 2 * Math.sqrt(0.5 * 10 / 0.01));
  assert.deepEqual(minimumSlewTime({ ...minimum, angleRad: -0.5, maxMomentum: 0.05 }),
    minimumSlewTime({ ...minimum, angleRad: 0.5, maxMomentum: 0.05 }));
  assert.deepEqual(minimumSlewTime({ ...minimum, angleRad: 0, maxMomentum: 0 }),
    { timeS: 0, peakRate: 0, coasting: false });
  assert.equal(minimumSlewTime({ ...minimum, angleRad: 0.5, maxTorque: 0 }), null);
});

test('disturbance torques and dumping match hand calculations', () => {
  const r = (EARTH_RADIUS_KM + 550) * 1000;
  const mu = 3.986004418e14;
  const torques = disturbanceTorques({ altitudeKm: 550, inertiaDifference: 4, offVerticalDeg: 1, residualDipoleAm2: 0.2, magneticFieldT: 40e-6,
    sunlitAreaM2: 1.2, reflectance: 0.6, solarOffsetM: 0.1, density: 1e-12, dragAreaM2: 0.8, dragOffsetM: 0.1 });
  near(torques.gravityGradient, 1.5 * mu / r ** 3 * 4 * Math.sin(2 * Math.PI / 180), 1e-18);
  near(torques.magnetic, 8e-6, 1e-18);
  near(torques.solar, 1361 / 299792458 * 1.2 * 1.6 * 0.1, 1e-18);
  near(torques.velocity, 7585.09, 0.01);
  near(torques.aerodynamic, 0.5 * 1e-12 * 2.2 * 0.8 * torques.velocity ** 2 * 0.1, 1e-18);
  assert.equal(disturbanceTorques({ altitudeKm: 550, inertiaDifference: 4, offVerticalDeg: 0, residualDipoleAm2: 0, magneticFieldT: 0,
    sunlitAreaM2: 0, reflectance: 0, solarOffsetM: 0, density: 0, dragAreaM2: 0, dragOffsetM: 0 }).total, 0);
  near(dumpingDipole({ momentumNms: 0.05, fieldT: 25e-6, timeS: 2000 }), 1, 1e-12);
});

test('the launcher accepts exactly 25 Hz and rejects frequencies just below it', () => {
  const atLimit = springFrequency({ stiffnessN_M: 100 * (2 * Math.PI * 25) ** 2, massKg: 100 });
  assert.equal(atLimit, 25);
  assert.equal(meetsLateralFrequency(24.999), false);
  assert.equal(meetsLateralFrequency(atLimit), true);
  assert.equal(meetsLateralFrequency(25.001), true);
});

test('tube structure frequencies, stresses and margins follow beam theory', () => {
  const al = MATERIALS.aluminium;
  const tube = tubeStructure({ massKg: 100, heightM: 0.8, radiusM: 0.1, wallM: 0.0015, material: al, axialG: 6, lateralG: 2, factorOfSafety: 1.25 });
  const area = 2 * Math.PI * 0.1 * 0.0015;
  const inertia = Math.PI * 0.1 ** 3 * 0.0015;
  near(tube.lateralFrequencyHz, Math.sqrt(3 * al.modulusPa * inertia / 0.8 ** 3 / 100) / (2 * Math.PI), 1e-9);
  near(tube.lateralFrequencyHz, 22.39, 0.01);
  near(tube.axialFrequencyHz, 146.28, 0.01);
  near(tube.combinedStressPa, 100 * STANDARD_GRAVITY * (6 / area + 2 * 0.8 * 0.1 / inertia), 1e-6);
  near(tube.marginOfSafety, 9.177, 0.001);
  near(marginOfSafety({ allowablePa: 100, appliedPa: 80, factorOfSafety: 1.25 }), 0, 1e-12);
  // Doubling the wall doubles stiffness, so frequency rises by √2.
  const thick = tubeStructure({ massKg: 100, heightM: 0.8, radiusM: 0.1, wallM: 0.003, material: al, axialG: 6, lateralG: 2, factorOfSafety: 1.25 });
  near(thick.lateralFrequencyHz / tube.lateralFrequencyHz, Math.SQRT2, 1e-12);
  // Aluminium, titanium and steel have nearly the same specific stiffness.
  assert.ok(Math.abs(specificStiffness(MATERIALS.titanium) / specificStiffness(al) - 1) < 0.02);
  near(restrainedThermalStress({ material: al, deltaK: 50 }), 71.7e9 * 23.4e-6 * 50, 1e-3);
});

test('rocket equation, budgets and burn time are consistent', () => {
  near(propellantMass({ specificImpulseS: 220, initialMassKg: 95, deltaV: 50 }), 95 * (1 - Math.exp(-50 / (220 * 9.80665))), 1e-12);
  near(propellantMass({ specificImpulseS: 220, initialMassKg: 95, deltaV: 50 }), 2.176, 0.001);
  near(rocketDeltaV({ specificImpulseS: 220, initialMassKg: 95, finalMassKg: 95 - 2.17634381217023 }), 50, 1e-9);
  const plan = deltaVBudget({ specificImpulseS: 220, initialMassKg: 95, manoeuvres: [{ name: 'a', deltaV: 20 }, { name: 'b', deltaV: 10 }, { name: 'c', deltaV: 20 }] });
  near(plan.propellantKg, propellantMass({ specificImpulseS: 220, initialMassKg: 95, deltaV: 50 }), 1e-12);
  near(plan.totalDeltaV, 50, 0);
  const burn = burnTime({ thrustN: 1, specificImpulseS: 220, propellantKg: 2.176 });
  near(burn.massFlow, 1 / (220 * 9.80665), 1e-15);
  near(burn.timeS, 2.176 * 220 * 9.80665, 1e-9);
  assert.ok(propellantMass({ specificImpulseS: 1500, initialMassKg: 95, deltaV: 50 }) < propellantMass({ specificImpulseS: 60, initialMassKg: 95, deltaV: 50 }) / 20);
});

test('reliability models match binomial hand values', () => {
  const unit = exponentialReliability({ failureRatePerHour: 1e-6, hours: 5 * 8766 });
  near(unit, Math.exp(-0.04383), 1e-12);
  near(seriesReliability([0.9, 0.8]), 0.72, 1e-12);
  near(parallelReliability([0.9, 0.8]), 0.98, 1e-12);
  near(kOfNReliability({ k: 2, n: 3, unitReliability: 0.9 }), 3 * 0.81 * 0.1 + 0.729, 1e-12);
  near(kOfNReliability({ k: 1, n: 2, unitReliability: 0.9 }), parallelReliability([0.9, 0.9]), 1e-12);
  near(kOfNReliability({ k: 3, n: 3, unitReliability: 0.9 }), 0.729, 1e-12);
  assert.throws(() => kOfNReliability({ k: -1, n: 3, unitReliability: 0.9 }), RangeError);
  const model = redundancyModel({ years: 5, functions: [{ name: 'Wheels', failureRatePerHour: 2e-6, units: 4, needed: 3 }], commonCauseRatePerHour: 1e-7 });
  const wheel = Math.exp(-2e-6 * 5 * 8766);
  near(model.reliability, kOfNReliability({ k: 3, n: 4, unitReliability: wheel }) * Math.exp(-1e-7 * 5 * 8766), 1e-12);
  near(radiationDesignMargin({ capabilityKrad: 30, expectedKrad: 10 }), 3, 1e-12);
  near(upsetRate({ crossSectionCm2PerBit: 1e-14, bits: 8e9, fluxPerCm2PerDay: 100 }), 8e-3, 1e-15);
});

test('link and data budgets match independent calculations', () => {
  const wavelength = 299792458 / 8.2e9;
  near(freeSpaceLossDb({ distanceKm: 2000, frequencyGHz: 8.2 }), 20 * Math.log10(4 * Math.PI * 2e6 / wavelength), 1e-9);
  near(freeSpaceLossDb({ distanceKm: 2000, frequencyGHz: 8.2 }), 176.74, 0.01);
  near(freeSpaceLossDb({ distanceKm: 4000, frequencyGHz: 8.2 }) - freeSpaceLossDb({ distanceKm: 2000, frequencyGHz: 8.2 }), 20 * Math.log10(2), 1e-9);
  near(linkEbN0({ eirpDbw: 10, pathLossDb: 176.74, otherLossDb: 3, gOverTDbK: 30, rateBps: 1e8 }), 10 - 176.74 - 3 + 30 + 228.6 - 80, 1e-9);
  const orbit = eclipseGeometry({ altitudeKm: 550, betaDeg: 0 });
  const data = dataBudget({ generatedMbitPerOrbit: 6 * 60 * 20, orbitsPerDay: orbit.orbitsPerDay, contactMinPerDay: 32, downlinkMbps: 100, storageGbit: 256 });
  near(data.generatedGbit, 7.2 * orbit.orbitsPerDay, 1e-9);
  near(data.generatedGbit, 108.4, 0.05);
  near(data.downlinkGbit, 172.8, 1e-9);
  assert.equal(data.daysToFill, Infinity);
  near(data.requiredContactMin, data.generatedGbit * 1000 / (60 * 90), 1e-9);
});

test('coupled trade default is feasible and the contrasts break the expected constraint', () => {
  const base = { imagingMinPerOrbit: 6, arrayAreaM2: 0.45, batteryWh: 120, radiatorAreaM2: 0.05, contactMinPerDay: 32 };
  const trade = coupledTrade(base);
  assert.equal(trade.feasible, true);
  assert.equal(trade.binding.key, 'battery');
  near(trade.binding.margin, 0.121, 0.001);
  near(trade.massKg, 83.355, 1e-12);
  // Independent check of the instrument node: (8 + 42 × 6/95.65 + 6) W through 0.05 m² at ε = 0.85.
  const absorbed = 8 + 42 * 6 / trade.orbit.periodMin + 6;
  near(trade.payloadK, (absorbed / (0.85 * STEFAN_BOLTZMANN * 0.05)) ** 0.25, 1e-9);
  near(trade.payloadK - 273.15, 15.1, 0.05);
  assert.equal(trade.heaterW, 0);
  const moreImaging = coupledTrade({ ...base, imagingMinPerOrbit: 10 });
  assert.equal(moreImaging.binding.key, 'data');
  assert.equal(moreImaging.feasible, false);
  const smallRadiator = coupledTrade({ ...base, radiatorAreaM2: 0.04 });
  assert.equal(smallRadiator.binding.key, 'thermal');
  const cold = coupledTrade({ ...base, imagingMinPerOrbit: 2, radiatorAreaM2: 0.07 });
  assert.ok(cold.heaterW > 3.8 && cold.heaterW < 4.0);
  near(cold.payloadK, LARKSPUR.payloadMinK, 1e-9);
  assert.ok(cold.eclipseLoadW > trade.eclipseLoadW);
  const smallArray = coupledTrade({ ...base, arrayAreaM2: 0.3 });
  assert.equal(smallArray.checks.find(check => check.key === 'array').pass, false);
  assert.equal(coupledTrade({ ...base, imagingMinPerOrbit: 10, contactMinPerDay: 40, arrayAreaM2: 0.5, batteryWh: 130, radiatorAreaM2: 0.06 }).feasible, true);
});

test('coupled array sizing and battery recharge agree on direct and stored energy losses', () => {
  const base = { imagingMinPerOrbit: 6, arrayAreaM2: 0.35, batteryWh: 120, radiatorAreaM2: 0.05, contactMinPerDay: 32 };
  const below = coupledTrade(base);
  const dayHours = below.orbit.sunMin / 60;
  const nightHours = below.orbit.eclipseMin / 60;
  const dischargeWh = below.eclipseLoadW * nightHours / 0.90;
  const rechargeWh = (0.85 * below.arrayPowerW - below.sunLoadW) * dayHours * 0.85;
  assert.ok(rechargeWh < dischargeWh);
  assert.equal(below.checks.find(check => check.key === 'array').pass, false);
  assert.equal(below.energy.recharges, false);
  near(below.energy.sunEndSoc[1], 1 - (dischargeWh - rechargeWh) / base.batteryWh);
  near(below.energy.sunEndSoc[2], 1 - 2 * (dischargeWh - rechargeWh) / base.batteryWh);
  near(below.energy.shuntedWh, (0.85 * below.arrayPowerW - below.sunLoadW) * dayHours);
  const balanced = coupledTrade({ ...base, arrayAreaM2: below.array.areaM2 });
  for (const soc of balanced.energy.sunEndSoc) near(soc, 1);
  near(balanced.arrayPowerW, below.sunLoadW / 0.85 + dischargeWh / (0.85 * 0.85 * dayHours));
});

test('coupled trade rejects impossible input while admitting zero imaging, array and contact separately', () => {
  const base = { imagingMinPerOrbit: 6, arrayAreaM2: 0.45, batteryWh: 120, radiatorAreaM2: 0.05, contactMinPerDay: 32 };
  for (const change of [
    { batteryWh: 0 }, { radiatorAreaM2: 0 }, { imagingMinPerOrbit: 80 }, { imagingMinPerOrbit: -1 },
    { contactMinPerDay: -1 }, { contactMinPerDay: 1440 }, { arrayAreaM2: -0.01 }, { arrayAreaM2: Infinity },
  ]) assert.equal(coupledTrade({ ...base, ...change }), null);
  assert.equal(coupledTrade({ ...base, imagingMinPerOrbit: 0 }).data.generatedGbit, 0);
  assert.equal(coupledTrade({ ...base, contactMinPerDay: 0 }).data.downlinkGbit, 0);
  assert.equal(coupledTrade({ ...base, arrayAreaM2: 0 }).arrayPowerW, 0);
});

test('exactly perpendicular and vertical orientations both remove the gravity gradient term', () => {
  for (const offVerticalDeg of [0, 90]) {
    const torques = disturbanceTorques({
      altitudeKm: 550, inertiaDifference: 8, offVerticalDeg, residualDipoleAm2: 0, magneticFieldT: 30e-6,
      sunlitAreaM2: 0.5, reflectance: 0.3, solarOffsetM: 0, density: 0, dragAreaM2: 0.5, dragOffsetM: 0,
    });
    assert.equal(torques.total, 0);
  }
});

test('the first full orbit can reject power while the next two fail to recharge', () => {
  const run = energyTimeline({ periodMin: 95.6, eclipseMin: 35.6, arrayPowerW: 85, sunLoadW: 53, eclipseLoadW: 48, capacityWh: 120 });
  const charge = samples => samples.map(value => +(100 * value).toFixed(1));
  assert.deepEqual(charge(run.sunEndSoc), [100, 97.6, 95.3]);
  assert.deepEqual(charge(run.sunriseSoc), [73.6, 71.3, 68.9]);
  assert.deepEqual(run.shuntedWhByOrbit.map(value => +value.toFixed(2)), [32, 0, 0]);
  assert.equal(run.recharges, false);
  near(run.shuntedWh, 32, 1e-9);
  const continuous = energyTimeline({ periodMin: 95.6, eclipseMin: 0, arrayPowerW: 53, sunLoadW: 53, eclipseLoadW: 48, capacityWh: 120 });
  assert.deepEqual(continuous.sunriseSoc, continuous.sunEndSoc);
  assert.deepEqual(continuous.shuntedWhByOrbit, [0, 0, 0]);
  assert.equal(continuous.recharges, true);
});
