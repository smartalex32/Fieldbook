// Pure teaching models for Spacecraft Systems Engineering.
//
// Every function takes SI-style inputs named for the quantity they carry and returns plain
// numbers or objects, so Node tests can check them against hand calculations. The models are
// simplified instructional approximations for the synthetic Larkspur Concept satellite, not validated
// engineering predictions. Each function states its assumptions and the meaning of its limits.

export const EARTH_RADIUS_KM = 6378.137; // WGS 84 equatorial radius
export const EARTH_MU_KM3_S2 = 398600.4418; // Earth gravitational parameter
export const SOLAR_IRRADIANCE_W_M2 = 1361; // mean total solar irradiance at 1 au
export const STEFAN_BOLTZMANN = 5.670374419e-8; // W/(m²·K⁴), CODATA exact value
export const STANDARD_GRAVITY = 9.80665; // m/s², conventional standard acceleration
export const SPEED_OF_LIGHT = 299792458; // m/s
export const EARTH_ALBEDO = 0.30; // orbit-average planetary albedo used for teaching
export const EARTH_IR_W_M2 = 237; // orbit-average outgoing long-wave flux at the top of the atmosphere
export const BOLTZMANN_DB = -228.6; // 10 log10(Boltzmann constant) in dBW/(K·Hz)

const finite = (...values) => values.every(Number.isFinite);
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const degrees = radians => radians * 180 / Math.PI;
const radians = deg => deg * Math.PI / 180;

/* ------------------------------------------------------------------ orbit timing and eclipse */

/** Circular two-body period in minutes for an altitude above the equatorial radius. */
export function orbitalPeriodMinutes(altitudeKm) {
  const radius = EARTH_RADIUS_KM + altitudeKm;
  return 2 * Math.PI * Math.sqrt(radius ** 3 / EARTH_MU_KM3_S2) / 60;
}

/**
 * Eclipse in a circular orbit with a cylindrical Earth shadow.
 * betaDeg is the solar beta angle supplied by orbit analysis: the angle between the orbit
 * plane and the Sun direction. The cylinder ignores the penumbra, atmospheric refraction and
 * Earth's oblateness, which change eclipse length by well under a minute in low Earth orbit.
 */
export function eclipseGeometry({ altitudeKm, betaDeg }) {
  if (!finite(altitudeKm, betaDeg) || altitudeKm <= 0) return null;
  const radius = EARTH_RADIUS_KM + altitudeKm;
  const periodMin = orbitalPeriodMinutes(altitudeKm);
  const criticalBetaDeg = degrees(Math.asin(EARTH_RADIUS_KM / radius));
  const beta = Math.abs(betaDeg);
  let eclipseFraction = 0;
  if (beta < criticalBetaDeg) {
    const ratio = Math.sqrt(altitudeKm ** 2 + 2 * EARTH_RADIUS_KM * altitudeKm) / (radius * Math.cos(radians(beta)));
    eclipseFraction = Math.acos(clamp(ratio, -1, 1)) / Math.PI;
  }
  const eclipseMin = eclipseFraction * periodMin;
  return {
    periodMin, criticalBetaDeg, eclipseFraction, eclipseMin,
    sunMin: periodMin - eclipseMin,
    orbitsPerDay: 1440 / periodMin,
  };
}

/** Eclipse duration across a range of beta angles, for plotting. */
export function eclipseCurve({ altitudeKm, betaMaxDeg = 90, stepDeg = 1 }) {
  const rows = [];
  for (let beta = 0; beta <= betaMaxDeg + 1e-9; beta += stepDeg) {
    rows.push([beta, eclipseGeometry({ altitudeKm, betaDeg: beta }).eclipseMin]);
  }
  return rows;
}

/* ------------------------------------------------------------------ mass and power budgets */

/** Illustrative mass growth allowances by design maturity. A project sets its own policy. */
export const MASS_GROWTH_ALLOWANCE = { existing: 0.05, modified: 0.10, new: 0.20 };

/**
 * Mass budget. Basic mass is the current estimate without allowance. Predicted mass adds each
 * item's growth allowance. Margin is the launch allocation minus predicted mass.
 */
export function massBudget({ items, allocationKg, requiredMarginFraction = 0.1, allowances = MASS_GROWTH_ALLOWANCE }) {
  const rows = items.map(item => {
    const allowance = allowances[item.maturity] ?? 0;
    return { ...item, allowanceKg: item.massKg * allowance, predictedKg: item.massKg * (1 + allowance) };
  });
  const basicKg = rows.reduce((sum, row) => sum + row.massKg, 0);
  const allowanceKg = rows.reduce((sum, row) => sum + row.allowanceKg, 0);
  const predictedKg = basicKg + allowanceKg;
  const marginKg = allocationKg - predictedKg;
  const marginFraction = marginKg / allocationKg;
  return {
    rows, basicKg, allowanceKg, predictedKg, allocationKg, marginKg, marginFraction,
    requiredMarginKg: allocationKg * requiredMarginFraction,
    meetsPolicy: marginFraction >= requiredMarginFraction,
  };
}

/** Energy and orbit-average power from a list of mode durations within one orbit. */
export function powerModes({ modes }) {
  const minutes = modes.reduce((sum, mode) => sum + mode.minutes, 0);
  const energyWh = modes.reduce((sum, mode) => sum + mode.powerW * mode.minutes / 60, 0);
  return {
    minutes, energyWh,
    orbitAverageW: minutes > 0 ? energyWh * 60 / minutes : 0,
    peakW: Math.max(0, ...modes.map(mode => mode.powerW)),
  };
}

/**
 * Solar array sizing for a load that must be supplied through sunlight and eclipse.
 * sunPathEfficiency and eclipsePathEfficiency are the efficiencies from array to load directly
 * and through the battery. The array must cover the sunlit load and recharge the battery within
 * the sunlit time. cellEfficiency, inherentDegradation and annualDegradation are illustrative
 * inputs; a real design takes them from qualified cell data and the expected radiation dose.
 */
export function solarArraySizing({
  sunLoadW, eclipseLoadW, sunMin, eclipseMin,
  sunPathEfficiency = 0.85, eclipsePathEfficiency = 0.65,
  irradiance = SOLAR_IRRADIANCE_W_M2, cellEfficiency = 0.30, inherentDegradation = 0.77,
  incidenceDeg = 0, annualDegradation = 0.0275, years = 5,
}) {
  if (!(sunMin > 0) || !(sunPathEfficiency > 0) || !(eclipsePathEfficiency > 0)) {
    throw new RangeError('Solar sizing requires time in sunlight and positive power-path efficiencies.');
  }
  const requiredW = (eclipseLoadW * eclipseMin / eclipsePathEfficiency + sunLoadW * sunMin / sunPathEfficiency) / sunMin;
  const idealPerArea = irradiance * cellEfficiency;
  const cosIncidence = Math.abs(incidenceDeg) >= 90 ? 0 : Math.cos(radians(incidenceDeg));
  const bolPerArea = idealPerArea * inherentDegradation * cosIncidence;
  const lifeFactor = (1 - annualDegradation) ** years;
  const eolPerArea = bolPerArea * lifeFactor;
  return {
    requiredW, idealPerArea, bolPerArea, lifeFactor, eolPerArea,
    areaM2: eolPerArea > 0 ? requiredW / eolPerArea : Infinity,
  };
}

/** Battery capacity that supplies the eclipse load without exceeding a depth of discharge. */
export function batteryCapacity({ eclipseLoadW, eclipseMin, depthOfDischarge, dischargeEfficiency = 0.9 }) {
  if (!(depthOfDischarge >= 0 && depthOfDischarge <= 1) || !(dischargeEfficiency > 0 && dischargeEfficiency <= 1)) {
    throw new RangeError('Use a discharge fraction from zero to one and an efficiency above zero.');
  }
  const eclipseEnergyWh = eclipseLoadW * eclipseMin / 60;
  return {
    eclipseEnergyWh,
    drawnWh: eclipseEnergyWh / dischargeEfficiency,
    capacityWh: eclipseEnergyWh === 0 ? 0 : eclipseEnergyWh / (depthOfDischarge * dischargeEfficiency),
  };
}

/** Number of charge and discharge cycles, assuming one eclipse in every orbit. */
export function eclipseCycles({ periodMin, years }) {
  return years * 365.25 * 1440 / periodMin;
}

/**
 * Battery state of charge over several orbits. Each orbit starts at eclipse exit, so sunlight
 * comes first and the eclipse ends the orbit. Loads and array output are constant within each
 * phase. Surplus array power charges the battery with chargeEfficiency until it is full, then
 * a shunt rejects the rest. Discharge draws load / dischargeEfficiency. There is no charge-rate
 * limit, temperature effect or capacity fade. Integration splits steps at phase boundaries, so
 * the piecewise-linear charge history is exact.
 */
export function energyTimeline({
  periodMin, eclipseMin, arrayPowerW, sunLoadW, eclipseLoadW, capacityWh,
  initialSoc = 1, chargeEfficiency = 0.9, dischargeEfficiency = 0.9, orbits = 3, stepMin = 0.5,
}) {
  if (!finite(periodMin, eclipseMin, arrayPowerW, sunLoadW, eclipseLoadW, capacityWh) || capacityWh <= 0) return null;
  const sunMin = Math.max(0, periodMin - eclipseMin);
  let energy = clamp(initialSoc, 0, 1) * capacityWh;
  let time = 0;
  let shuntedWh = 0;
  let minSoc = energy / capacityWh;
  let depleted = false;
  const samples = [[0, energy / capacityWh]];
  const sunEndSoc = [];
  const sunriseSoc = [];
  const shuntedWhByOrbit = [];
  for (let orbit = 0; orbit < orbits; orbit += 1) {
    const previousShuntWh = shuntedWh;
    for (const [inSun, duration] of [[true, sunMin], [false, Math.max(0, eclipseMin)]]) {
      let remaining = duration;
      while (remaining > 1e-12) {
        const dt = Math.min(stepMin, remaining);
        const hours = dt / 60;
        if (inSun) {
          const net = arrayPowerW - sunLoadW;
          if (net >= 0) {
            const charge = net * chargeEfficiency * hours;
            const room = capacityWh - energy;
            if (charge > room) {
              shuntedWh += (charge - room) / chargeEfficiency;
              energy = capacityWh;
            } else energy += charge;
          } else energy -= -net / dischargeEfficiency * hours;
        } else energy -= eclipseLoadW / dischargeEfficiency * hours;
        if (energy < 0) { depleted = true; energy = 0; }
        remaining -= dt;
        time += dt;
        minSoc = Math.min(minSoc, energy / capacityWh);
        samples.push([time, energy / capacityWh]);
      }
      if (inSun) sunEndSoc.push(energy / capacityWh);
      else sunriseSoc.push(energy / capacityWh);
    }
    shuntedWhByOrbit.push(shuntedWh - previousShuntWh);
  }
  const finalSoc = energy / capacityWh;
  return {
    samples, minSoc, maxDepthOfDischarge: 1 - minSoc, finalSoc, shuntedWh, shuntedWhByOrbit, depleted, sunEndSoc, sunriseSoc,
    recharges: sunEndSoc.length > 0 && sunEndSoc.at(-1) >= 1 - 1e-12,
  };
}

/* ------------------------------------------------------------------ radiative thermal balance */

/** View factor from a small plate facing straight down (nadir) to a spherical Earth. */
export function nadirViewFactor(altitudeKm) {
  return (EARTH_RADIUS_KM / (EARTH_RADIUS_KM + altitudeKm)) ** 2;
}

/**
 * Absorbed heat for a single isothermal node. sunAreaM2 is the area projected toward the Sun,
 * earthAreaM2 the area facing Earth, radiatingAreaM2 the area that emits to space. Albedo uses
 * the subsolar value, so it is an upper bound away from the subsolar point. In eclipse the solar
 * and albedo terms are zero.
 */
export function absorbedHeat({
  absorptivity, emissivity, sunAreaM2, earthAreaM2 = 0, internalW = 0, altitudeKm = 550,
  inSun = true, irradiance = SOLAR_IRRADIANCE_W_M2, albedo = EARTH_ALBEDO, earthIr = EARTH_IR_W_M2,
}) {
  const view = nadirViewFactor(altitudeKm);
  const solarW = inSun ? absorptivity * irradiance * sunAreaM2 : 0;
  const albedoW = inSun ? absorptivity * irradiance * albedo * view * earthAreaM2 : 0;
  const earthIrW = emissivity * earthIr * view * earthAreaM2;
  return { solarW, albedoW, earthIrW, internalW, totalW: solarW + albedoW + earthIrW + internalW, view };
}

/** Steady radiative equilibrium temperature in kelvin: absorbed heat = εσAT⁴. */
export function equilibriumTemperature({ absorbedW, emissivity, radiatingAreaM2 }) {
  if (!(absorbedW >= 0) || !(emissivity > 0) || !(radiatingAreaM2 > 0)) return NaN;
  return (absorbedW / (emissivity * STEFAN_BOLTZMANN * radiatingAreaM2)) ** 0.25;
}

/** Radiator area that rejects a heat load at a chosen temperature with a known absorbed environment. */
export function radiatorArea({ rejectW, temperatureK, emissivity, environmentFluxW_M2 = 0 }) {
  const net = emissivity * STEFAN_BOLTZMANN * temperatureK ** 4 - environmentFluxW_M2;
  return net > 0 ? rejectW / net : Infinity;
}

/** Heater power that keeps a node at a minimum temperature. Zero when no heat is needed. */
export function heaterPower({ minimumK, emissivity, radiatingAreaM2, absorbedW }) {
  return Math.max(0, emissivity * STEFAN_BOLTZMANN * radiatingAreaM2 * minimumK ** 4 - absorbedW);
}

/** Time constant of small temperature changes around T for a radiating node: mc / (4εσAT³). */
export function radiativeTimeConstant({ heatCapacityJ_K, emissivity, radiatingAreaM2, temperatureK }) {
  return heatCapacityJ_K / (4 * emissivity * STEFAN_BOLTZMANN * radiatingAreaM2 * temperatureK ** 3);
}

/**
 * Transient single-node temperature through repeated sunlight and eclipse, with an optional
 * thermostat heater. Uses fourth-order Runge–Kutta with the heater state held over each
 * output step. Internal substeps resolve the fastest local radiative response.
 */
export function thermalTransient({
  absorbedSunW, absorbedEclipseW, emissivity, radiatingAreaM2, heatCapacityJ_K, initialK,
  periodMin, eclipseMin, orbits = 3, stepS = 10,
  heater = null, // { powerW, onBelowK, offAboveK }
}) {
  if (!finite(absorbedSunW, absorbedEclipseW, emissivity, radiatingAreaM2, heatCapacityJ_K, initialK, periodMin, eclipseMin, stepS) ||
    Math.min(absorbedSunW, absorbedEclipseW, initialK, eclipseMin) < 0 || eclipseMin > periodMin ||
    Math.min(emissivity, radiatingAreaM2, heatCapacityJ_K, periodMin, stepS) <= 0 || !Number.isInteger(orbits) || orbits < 1) return null;
  const k = emissivity * STEFAN_BOLTZMANN * radiatingAreaM2;
  const sunS = Math.max(0, periodMin - eclipseMin) * 60;
  const eclipseS = Math.max(0, eclipseMin) * 60;
  const totalS = periodMin * 60 * orbits;
  let temperature = initialK;
  let heaterOn = Boolean(heater && initialK < heater.onBelowK);
  let heaterEnergyJ = 0;
  let time = 0;
  const samples = [[0, temperature, heaterOn ? 1 : 0]];
  let minK = temperature;
  let maxK = temperature;
  const lastOrbit = { minK: Infinity, maxK: -Infinity };
  for (let orbit = 0; orbit < orbits; orbit += 1) {
    for (const [inSun, duration] of [[true, sunS], [false, eclipseS]]) {
      let remaining = duration;
      while (remaining > 1e-9) {
        const dt = Math.min(stepS, remaining);
        if (heater) {
          if (temperature < heater.onBelowK) heaterOn = true;
          else if (temperature > heater.offAboveK) heaterOn = false;
        }
        const input = (inSun ? absorbedSunW : absorbedEclipseW) + (heaterOn ? heater.powerW : 0);
        const rate = value => (input - k * Math.max(value, 0) ** 4) / heatCapacityJ_K;
        const upperK = Math.max(temperature, (input / k) ** 0.25);
        const timeConstantS = heatCapacityJ_K / (4 * k * upperK ** 3);
        const substeps = Math.max(1, Math.ceil(2 * dt / timeConstantS));
        const h = dt / substeps;
        for (let j = 0; j < substeps; j += 1) {
          const k1 = rate(temperature);
          const k2 = rate(temperature + h * k1 / 2);
          const k3 = rate(temperature + h * k2 / 2);
          const k4 = rate(temperature + h * k3);
          temperature += h * (k1 + 2 * k2 + 2 * k3 + k4) / 6;
        }
        if (heaterOn) heaterEnergyJ += heater.powerW * dt;
        remaining -= dt;
        time += dt;
        minK = Math.min(minK, temperature);
        maxK = Math.max(maxK, temperature);
        if (orbit === orbits - 1) {
          lastOrbit.minK = Math.min(lastOrbit.minK, temperature);
          lastOrbit.maxK = Math.max(lastOrbit.maxK, temperature);
        }
        samples.push([time, temperature, heaterOn ? 1 : 0]);
      }
    }
  }
  return {
    samples, minK, maxK, finalK: temperature, lastOrbit,
    heaterAverageW: heaterEnergyJ / totalS,
    sunEquilibriumK: (absorbedSunW / k) ** 0.25,
    eclipseEquilibriumK: (absorbedEclipseW / k) ** 0.25,
  };
}

/* ------------------------------------------------------------------ attitude dynamics */

/** PD gains for a single axis from a chosen natural frequency (rad/s) and damping ratio. */
export function pdGains({ inertia, naturalFrequency, dampingRatio }) {
  return { kp: inertia * naturalFrequency ** 2, kd: 2 * dampingRatio * naturalFrequency * inertia };
}

/** Peak overshoot fraction of an ideal underdamped second-order step response. */
export function secondOrderOvershoot(dampingRatio) {
  if (!Number.isFinite(dampingRatio) || dampingRatio < 0) throw new RangeError('Damping ratio must be nonnegative.');
  if (dampingRatio >= 1) return 0;
  return Math.exp(-Math.PI * dampingRatio / Math.sqrt(1 - dampingRatio ** 2));
}

/**
 * Rest-to-rest slew time when the actuator torque is the only limit (accelerate for half the
 * angle, decelerate for the other half). When the wheel's stored-momentum limit caps the body
 * rate first, the slew coasts at that rate between the two torque phases.
 */
export function minimumSlewTime({ inertia, angleRad, maxTorque, maxMomentum = Infinity }) {
  if (!finite(inertia, angleRad, maxTorque) || inertia <= 0 || maxTorque <= 0 || !(maxMomentum >= 0)) return null;
  const angle = Math.abs(angleRad);
  if (angle === 0) return { timeS: 0, peakRate: 0, coasting: false };
  const peakRate = Math.sqrt(angle * maxTorque / inertia);
  const rateLimit = maxMomentum / inertia;
  if (peakRate <= rateLimit) return { timeS: 2 * Math.sqrt(angle * inertia / maxTorque), peakRate, coasting: false };
  return { timeS: angle / rateLimit + rateLimit * inertia / maxTorque, peakRate: rateLimit, coasting: true };
}

/**
 * Single-axis slew of a rigid body with one reaction wheel and a PD controller.
 * The body obeys J dω/dt = u + d. The controller commands body torque u, which the wheel
 * produces by changing its stored momentum h by −u. Torque is clipped at maxTorque. When the
 * wheel reaches maxMomentum it cannot absorb more momentum in the same direction. Total
 * angular momentum Jω + h changes only through the external disturbance torque d.
 * Integration uses semi-implicit Euler with a small step, adequate for these slow modes.
 * Unsupported inputs and requests exceeding one million steps return null.
 */
export function slewSimulation({
  inertia, angleDeg, naturalFrequency, dampingRatio, maxTorque, maxMomentum,
  disturbanceTorque = 0, durationS = 300, stepS = 0.02, sampleEveryS = 1,
}) {
  if (!finite(inertia, angleDeg, naturalFrequency, dampingRatio, maxTorque, maxMomentum, disturbanceTorque, durationS, stepS, sampleEveryS)
    || inertia <= 0 || naturalFrequency <= 0 || dampingRatio < 0 || maxTorque <= 0 || maxMomentum < 0
    || stepS <= 0 || durationS < stepS || sampleEveryS <= 0 || durationS / stepS > 1_000_000) return null;
  const { kp, kd } = pdGains({ inertia, naturalFrequency, dampingRatio });
  const target = radians(angleDeg);
  const targetMagnitude = Math.abs(target);
  const direction = Math.sign(target);
  let angle = 0;
  let rate = 0;
  let wheel = 0;
  let peakTorque = 0;
  let peakExcursion = 0;
  let torqueLimited = false;
  let momentumLimited = false;
  const samples = [[0, 0, 0, 0, 0]];
  const steps = Math.round(durationS / stepS);
  const every = Math.max(1, Math.round(sampleEveryS / stepS));
  const history = [];
  for (let i = 1; i <= steps; i += 1) {
    let command = -kp * (angle - target) - kd * rate;
    if (Math.abs(command) > maxTorque) { command = Math.sign(command) * maxTorque; torqueLimited = true; }
    const nextWheel = wheel - command * stepS;
    if (Math.abs(nextWheel) > maxMomentum) {
      const available = Math.max(0, maxMomentum - Math.sign(nextWheel) * wheel);
      command = -Math.sign(nextWheel) * available / stepS;
      momentumLimited = true;
    }
    wheel -= command * stepS;
    rate += (command + disturbanceTorque) / inertia * stepS;
    angle += rate * stepS;
    peakTorque = Math.max(peakTorque, Math.abs(command));
    peakExcursion = Math.max(peakExcursion, direction * angle);
    history.push([i * stepS, angle]);
    if (i % every === 0) samples.push([i * stepS, degrees(angle), degrees(rate), wheel, command]);
  }
  const band = 0.02 * targetMagnitude;
  let settlingS = null;
  for (let i = history.length - 1; i >= 0; i -= 1) {
    if (Math.abs(history[i][1] - target) > band) { settlingS = i + 1 < history.length ? history[i + 1][0] : null; break; }
    if (i === 0) settlingS = 0;
  }
  return {
    samples, kp, kd, settlingS,
    overshootFraction: targetMagnitude > 0 ? Math.max(0, peakExcursion / targetMagnitude - 1) : 0,
    peakTorque, torqueLimited, momentumLimited,
    finalAngleDeg: degrees(angle), finalRateDegS: degrees(rate), finalWheelMomentum: wheel,
    totalMomentum: inertia * rate + wheel,
  };
}

/**
 * Worst-case magnitudes of four environmental disturbance torques (N·m) for a rigid spacecraft.
 * Magnetic field and atmospheric density are external environment inputs. Each term uses the
 * usual first-order model: gravity gradient (3μ/2r³)|Iz − Iy| sin 2θ, residual magnetic dipole
 * D·B, a first-order solar pressure estimate (S/c)A(1 + q)cos i · offset, and drag
 * ½ρC_dAv² · offset. The solar estimate applies on the illuminated face and drag uses
 * orbital speed as an approximation for the speed relative to the atmosphere.
 */
export function disturbanceTorques({
  altitudeKm, inertiaDifference, offVerticalDeg, residualDipoleAm2, magneticFieldT,
  sunlitAreaM2, reflectance, incidenceDeg = 0, solarOffsetM, density, dragCoefficient = 2.2, dragAreaM2, dragOffsetM,
}) {
  const radiusM = (EARTH_RADIUS_KM + altitudeKm) * 1000;
  const muM = EARTH_MU_KM3_S2 * 1e9;
  const velocity = Math.sqrt(muM / radiusM);
  const gravityGradient = 3 * muM / (2 * radiusM ** 3) * Math.abs(inertiaDifference) * (offVerticalDeg % 90 === 0 ? 0 : Math.abs(Math.sin(2 * radians(offVerticalDeg))));
  const magnetic = residualDipoleAm2 * magneticFieldT;
  const cosIncidence = Math.abs(incidenceDeg) >= 90 ? 0 : Math.cos(radians(incidenceDeg));
  const solar = SOLAR_IRRADIANCE_W_M2 / SPEED_OF_LIGHT * sunlitAreaM2 * (1 + reflectance) * cosIncidence * solarOffsetM;
  const aerodynamic = 0.5 * density * dragCoefficient * dragAreaM2 * velocity ** 2 * dragOffsetM;
  return { gravityGradient, magnetic, solar, aerodynamic, velocity, total: gravityGradient + magnetic + solar + aerodynamic };
}

/** Magnetorquer dipole that removes stored momentum h over time t in a perpendicular field B. */
export function dumpingDipole({ momentumNms, fieldT, timeS }) {
  return momentumNms / (fieldT * timeS);
}

/* ------------------------------------------------------------------ structures and materials */

/** Typical room-temperature handbook values for teaching. Not design allowables. */
export const MATERIALS = {
  aluminium: { label: 'Aluminium alloy 7075-T6', modulusPa: 71.7e9, density: 2810, yieldPa: 503e6, expansionPerK: 23.4e-6 },
  titanium: { label: 'Titanium alloy Ti-6Al-4V', modulusPa: 113.8e9, density: 4430, yieldPa: 880e6, expansionPerK: 8.6e-6 },
  cfrp: { label: 'Quasi-isotropic carbon-fibre laminate', modulusPa: 60e9, density: 1600, ultimatePa: 500e6, expansionPerK: 2e-6 },
  steel: { label: 'Stainless steel 304', modulusPa: 193e9, density: 8000, yieldPa: 215e6, expansionPerK: 17.3e-6 },
};

/** Specific stiffness E/ρ in m²/s². */
export const specificStiffness = material => material.modulusPa / material.density;

/** Illustrative launcher requirement for Larkspur Concept. */
export const MIN_LATERAL_FREQUENCY_HZ = 25;
export const meetsLateralFrequency = frequencyHz => frequencyHz >= MIN_LATERAL_FREQUENCY_HZ;

/** Natural frequency of a single mass on a spring: f = √(k/m) / 2π. */
export function springFrequency({ stiffnessN_M, massKg }) {
  return Math.sqrt(stiffnessN_M / massKg) / (2 * Math.PI);
}

/**
 * Spacecraft idealised as a rigid mass at height L on a thin-walled cylindrical tube clamped at
 * the launch interface. Axial stiffness EA/L, lateral cantilever stiffness 3EI/L³, tube mass
 * ignored in the frequency. Quasi-static stresses at the clamped base combine the axial load
 * with the bending moment from the lateral load on the same fibre, a conservative sum.
 * Margin of safety MS = allowable / (FS × applied) − 1. No buckling, joints or local modes.
 */
export function tubeStructure({ massKg, heightM, radiusM, wallM, material, axialG, lateralG, factorOfSafety }) {
  const areaM2 = 2 * Math.PI * radiusM * wallM;
  const secondMomentM4 = Math.PI * radiusM ** 3 * wallM;
  const axialStiffness = material.modulusPa * areaM2 / heightM;
  const lateralStiffness = 3 * material.modulusPa * secondMomentM4 / heightM ** 3;
  const weightN = massKg * STANDARD_GRAVITY;
  const axialStressPa = weightN * axialG / areaM2;
  const bendingMomentNm = weightN * lateralG * heightM;
  const bendingStressPa = bendingMomentNm * radiusM / secondMomentM4;
  const combinedStressPa = axialStressPa + bendingStressPa;
  return {
    areaM2, secondMomentM4, axialStiffness, lateralStiffness,
    axialFrequencyHz: springFrequency({ stiffnessN_M: axialStiffness, massKg }),
    lateralFrequencyHz: springFrequency({ stiffnessN_M: lateralStiffness, massKg }),
    axialStressPa, bendingMomentNm, bendingStressPa, combinedStressPa,
    marginOfSafety: (material.yieldPa ?? material.ultimatePa) / (factorOfSafety * combinedStressPa) - 1,
    tubeMassKg: material.density * areaM2 * heightM,
  };
}

/** Margin of safety from an allowable stress, an applied stress and a factor of safety. */
export function marginOfSafety({ allowablePa, appliedPa, factorOfSafety }) {
  return allowablePa / (factorOfSafety * appliedPa) - 1;
}

/** Thermal stress in a fully restrained bar: σ = E α ΔT. */
export function restrainedThermalStress({ material, deltaK }) {
  return material.modulusPa * material.expansionPerK * deltaK;
}

/* ------------------------------------------------------------------ propulsion physics */

export const exhaustVelocity = specificImpulseS => specificImpulseS * STANDARD_GRAVITY;

/** Ideal rocket equation: Δv = Isp g0 ln(m0 / mf). */
export function rocketDeltaV({ specificImpulseS, initialMassKg, finalMassKg }) {
  return exhaustVelocity(specificImpulseS) * Math.log(initialMassKg / finalMassKg);
}

/** Propellant mass needed for a velocity change from a known initial (wet) mass. */
export function propellantMass({ specificImpulseS, initialMassKg, deltaV }) {
  return initialMassKg * (1 - Math.exp(-deltaV / exhaustVelocity(specificImpulseS)));
}

/** Mass flow rate and burn time for a constant thrust and specific impulse. */
export function burnTime({ thrustN, specificImpulseS, propellantKg }) {
  const massFlow = thrustN / exhaustVelocity(specificImpulseS);
  return { massFlow, timeS: propellantKg / massFlow };
}

/**
 * Propellant for a sequence of velocity changes, applied in order so each manoeuvre starts with
 * the mass left by the previous one. Technology classes carry only an illustrative specific
 * impulse for comparing propellant mass; they are not hardware data.
 */
export function deltaVBudget({ specificImpulseS, initialMassKg, manoeuvres }) {
  let mass = initialMassKg;
  const rows = manoeuvres.map(({ name, deltaV }) => {
    const propellant = propellantMass({ specificImpulseS, initialMassKg: mass, deltaV });
    mass -= propellant;
    return { name, deltaV, propellantKg: propellant, massAfterKg: mass };
  });
  const totalDeltaV = manoeuvres.reduce((sum, item) => sum + item.deltaV, 0);
  return { rows, totalDeltaV, propellantKg: initialMassKg - mass, finalMassKg: mass };
}

/** Larkspur Concept's basic masses at the preliminary design review, with design maturity. */
export const LARKSPUR_MASS_ITEMS = [
  { name: 'Imaging radiometer', subsystem: 'Payload', massKg: 16.0, maturity: 'new' },
  { name: 'Payload electronics', subsystem: 'Payload', massKg: 2.5, maturity: 'modified' },
  { name: 'Primary structure', subsystem: 'Structure', massKg: 18.0, maturity: 'new' },
  { name: 'Mechanisms and release', subsystem: 'Structure', massKg: 2.0, maturity: 'modified' },
  { name: 'Solar array', subsystem: 'Power', massKg: 1.8, maturity: 'modified' },
  { name: 'Battery', subsystem: 'Power', massKg: 1.5, maturity: 'existing' },
  { name: 'Power control and distribution', subsystem: 'Power', massKg: 3.5, maturity: 'modified' },
  { name: 'Harness', subsystem: 'Power', massKg: 4.5, maturity: 'new' },
  { name: 'Attitude sensors and actuators', subsystem: 'Attitude control', massKg: 8.0, maturity: 'existing' },
  { name: 'Flight computer and storage', subsystem: 'Avionics', massKg: 2.0, maturity: 'existing' },
  { name: 'S-band and X-band radios', subsystem: 'Communications', massKg: 4.0, maturity: 'existing' },
  { name: 'Insulation, radiator and heaters', subsystem: 'Thermal', massKg: 2.5, maturity: 'modified' },
  { name: 'Propulsion module, dry', subsystem: 'Propulsion', massKg: 4.0, maturity: 'existing' },
  { name: 'Propellant', subsystem: 'Propulsion', massKg: 3.0, maturity: 'existing' },
];

/** Larkspur Concept's operating modes in one 95.6 min orbit at the worst-case 35.6 min eclipse. */
export const LARKSPUR_MODES = [
  { name: 'Standby, sunlit', powerW: 48, minutes: 50.0, sun: true },
  { name: 'Bus and imaging', powerW: 90, minutes: 6.0, sun: true },
  { name: 'Bus and X-band downlink', powerW: 78, minutes: 4.0, sun: true },
  { name: 'Standby, eclipse', powerW: 48, minutes: 35.6, sun: false },
];

export const PROPULSION_CLASSES = {
  coldGas: { label: 'Cold gas (illustrative 60 s)', specificImpulseS: 60 },
  monopropellant: { label: 'Monopropellant (illustrative 220 s)', specificImpulseS: 220 },
  electric: { label: 'Electric (illustrative 1,500 s)', specificImpulseS: 1500 },
};

/* ------------------------------------------------------------------ reliability and radiation */

export const HOURS_PER_YEAR = 8766; // 365.25 days

/** Constant-failure-rate reliability, R = exp(−λt). */
export function exponentialReliability({ failureRatePerHour, hours }) {
  return Math.exp(-failureRatePerHour * hours);
}

export const seriesReliability = values => values.reduce((product, value) => product * value, 1);
export const parallelReliability = values => 1 - values.reduce((product, value) => product * (1 - value), 1);

function choose(n, k) {
  let result = 1;
  for (let i = 1; i <= k; i += 1) result = result * (n - k + i) / i;
  return result;
}

/** Probability that at least k of n identical, independent units survive. */
export function kOfNReliability({ k, n, unitReliability }) {
  if (!Number.isInteger(k) || !Number.isInteger(n) || k < 0 || k > n || !(unitReliability >= 0 && unitReliability <= 1)) {
    throw new RangeError('Use a valid unit count, required count and survival probability.');
  }
  if (k === 0) return 1;
  let sum = 0;
  for (let i = k; i <= n; i += 1) sum += choose(n, i) * unitReliability ** i * (1 - unitReliability) ** (n - i);
  return sum;
}

/**
 * Reliability of a block diagram over a mission: a chain of functions in series, where each
 * function has `units` identical parallel units of which `needed` must work. Common-cause
 * failures are applied as a separate series term with their own rate.
 */
export function redundancyModel({ years, functions, commonCauseRatePerHour = 0 }) {
  const hours = years * HOURS_PER_YEAR;
  const rows = functions.map(fn => {
    const unit = exponentialReliability({ failureRatePerHour: fn.failureRatePerHour, hours });
    return { ...fn, unitReliability: unit, reliability: kOfNReliability({ k: fn.needed, n: fn.units, unitReliability: unit }) };
  });
  const common = exponentialReliability({ failureRatePerHour: commonCauseRatePerHour, hours });
  return { rows, hours, commonCause: common, reliability: seriesReliability(rows.map(row => row.reliability)) * common };
}

/** Radiation design margin: part capability divided by the dose expected behind shielding. */
export const radiationDesignMargin = ({ capabilityKrad, expectedKrad }) => capabilityKrad / expectedKrad;

/** Expected single-event upsets per day for a memory: cross-section × bits × particle fluence rate. */
export function upsetRate({ crossSectionCm2PerBit, bits, fluxPerCm2PerDay }) {
  return crossSectionCm2PerBit * bits * fluxPerCm2PerDay;
}

/* ------------------------------------------------------------------ data and link */

/** Free-space path loss in decibels for distance in kilometres and frequency in gigahertz. */
export function freeSpaceLossDb({ distanceKm, frequencyGHz }) {
  const wavelength = SPEED_OF_LIGHT / (frequencyGHz * 1e9);
  return 20 * Math.log10(4 * Math.PI * distanceKm * 1000 / wavelength);
}

/** Energy per bit to noise density, Eb/N0 = EIRP − L + G/T − 10 log k − 10 log R (decibels). */
export function linkEbN0({ eirpDbw, pathLossDb, otherLossDb = 0, gOverTDbK, rateBps }) {
  return eirpDbw - pathLossDb - otherLossDb + gOverTDbK - BOLTZMANN_DB - 10 * Math.log10(rateBps);
}

/**
 * Daily data balance. Contacts come from the ground segment's schedule, an external input.
 * protocolEfficiency removes framing and retransmission overhead from the channel rate.
 */
export function dataBudget({ generatedMbitPerOrbit, orbitsPerDay, contactMinPerDay, downlinkMbps, protocolEfficiency = 0.9, storageGbit = Infinity }) {
  const generatedGbit = generatedMbitPerOrbit * orbitsPerDay / 1000;
  const downlinkGbit = contactMinPerDay * 60 * downlinkMbps * protocolEfficiency / 1000;
  const growthGbit = generatedGbit - downlinkGbit;
  return {
    generatedGbit, downlinkGbit, growthGbit,
    daysToFill: growthGbit > 0 ? storageGbit / growthGbit : Infinity,
    requiredContactMin: generatedGbit * 1000 / (60 * downlinkMbps * protocolEfficiency),
  };
}

/* ------------------------------------------------------------------ coupled Larkspur Concept trade */

/**
 * The synthetic Larkspur Concept case. Orbit, contact time and environment are external inputs from
 * orbit analysis, the ground segment and the environment specification. Everything else is an
 * illustrative design value chosen for teaching.
 */
export const LARKSPUR = {
  altitudeKm: 550,
  betaDeg: 0,
  years: 5,
  allocationKg: 95,
  requiredMarginKg: 9.5,
  baseMassKg: 79.905, // 83.355 kg predicted mass less 3.45 kg for the baseline array, battery and adjustable radiator
  arrayKgPerM2: 4.0,
  batteryWhPerKg: 80,
  radiatorKgPerM2: 3.0,
  busLoadW: 48, // includes the 8 W standby payload electronics, even in eclipse
  payloadImagingW: 42,
  transmitterW: 30,
  maxDepthOfDischarge: 0.3,
  payloadRateMbps: 20,
  downlinkMbps: 100,
  protocolEfficiency: 0.9,
  storageGbit: 256,
  radiatorEmissivity: 0.85,
  payloadElectronicsW: 8, // already counted in busLoadW electrically; counted here as heat
  payloadEnvironmentW: 6, // orbit-average heat leaking into the instrument from the bus and through insulation
  payloadMinK: 273.15,
  payloadMaxK: 303.15,
};

/**
 * Coupled resource trade. Five decisions — imaging minutes per orbit, solar array area,
 * battery capacity, payload radiator area and contact minutes per day — feed mass, power,
 * energy, thermal and data checks. The instrument is one isothermal node with orbit-average
 * dissipation. If it would fall below its minimum, a heater brings it up and the heater power
 * becomes an extra continuous load. Imaging happens in sunlight. Transmission is counted as an
 * orbit-average sunlit load. Each constraint reports a normalised margin; the smallest binds.
 * Returns null for nonphysical control inputs or activity durations that cannot fit in sunlight.
 */
export function coupledTrade({ imagingMinPerOrbit, arrayAreaM2, batteryWh, radiatorAreaM2, contactMinPerDay, cellEfficiency = 0.30, inherentDegradation = 0.77, annualDegradation = 0.0275, caseData = LARKSPUR }) {
  if (!finite(imagingMinPerOrbit, arrayAreaM2, batteryWh, radiatorAreaM2, contactMinPerDay, cellEfficiency, inherentDegradation, annualDegradation)
    || imagingMinPerOrbit < 0 || arrayAreaM2 < 0 || batteryWh <= 0 || radiatorAreaM2 <= 0
    || contactMinPerDay < 0 || contactMinPerDay > 1440 || cellEfficiency <= 0 || cellEfficiency > 1
    || inherentDegradation <= 0 || inherentDegradation > 1 || annualDegradation < 0 || annualDegradation >= 1) return null;
  const c = caseData;
  const orbit = eclipseGeometry({ altitudeKm: c.altitudeKm, betaDeg: c.betaDeg });
  if (!orbit || imagingMinPerOrbit > orbit.sunMin || contactMinPerDay > orbit.sunMin * orbit.orbitsPerDay) return null;
  const massKg = c.baseMassKg + arrayAreaM2 * c.arrayKgPerM2 + batteryWh / c.batteryWhPerKg + radiatorAreaM2 * c.radiatorKgPerM2;
  const marginKg = c.allocationKg - massKg;

  const imagingFraction = imagingMinPerOrbit / orbit.periodMin;
  const payloadDissipationW = c.payloadElectronicsW + c.payloadImagingW * imagingFraction;
  const absorbedW = payloadDissipationW + c.payloadEnvironmentW;
  const unheatedK = equilibriumTemperature({ absorbedW, emissivity: c.radiatorEmissivity, radiatingAreaM2: radiatorAreaM2 });
  const heaterW = heaterPower({ minimumK: c.payloadMinK, emissivity: c.radiatorEmissivity, radiatingAreaM2: radiatorAreaM2, absorbedW });
  const payloadK = Math.max(unheatedK, c.payloadMinK);

  const transmitterAverageW = c.transmitterW * contactMinPerDay / 1440 * orbit.periodMin / orbit.sunMin;
  const imagingSunAverageW = c.payloadImagingW * imagingMinPerOrbit / orbit.sunMin;
  const sunLoadW = c.busLoadW + imagingSunAverageW + transmitterAverageW + heaterW;
  const eclipseLoadW = c.busLoadW + heaterW;
  const sunPathEfficiency = 0.85;
  const chargeEfficiency = 0.85;
  const dischargeEfficiency = 0.90;
  const eclipsePathEfficiency = sunPathEfficiency * chargeEfficiency * dischargeEfficiency;
  const array = solarArraySizing({
    sunLoadW, eclipseLoadW, sunMin: orbit.sunMin, eclipseMin: orbit.eclipseMin,
    sunPathEfficiency, eclipsePathEfficiency, cellEfficiency, inherentDegradation, annualDegradation, years: c.years,
  });
  const arrayPowerW = array.eolPerArea * arrayAreaM2;
  const energy = energyTimeline({
    periodMin: orbit.periodMin, eclipseMin: orbit.eclipseMin, arrayPowerW: arrayPowerW * sunPathEfficiency,
    sunLoadW, eclipseLoadW, chargeEfficiency, dischargeEfficiency, capacityWh: batteryWh, orbits: 3, stepMin: 0.5,
  });

  const data = dataBudget({
    generatedMbitPerOrbit: imagingMinPerOrbit * 60 * c.payloadRateMbps, orbitsPerDay: orbit.orbitsPerDay,
    contactMinPerDay, downlinkMbps: c.downlinkMbps, protocolEfficiency: c.protocolEfficiency, storageGbit: c.storageGbit,
  });

  const checks = [
    { key: 'mass', label: 'Mass margin', value: marginKg, limit: c.requiredMarginKg, unit: 'kg', margin: (marginKg - c.requiredMarginKg) / c.requiredMarginKg },
    { key: 'array', label: 'Array power', value: arrayPowerW, limit: array.requiredW, unit: 'W', margin: arrayPowerW / array.requiredW - 1 },
    { key: 'battery', label: 'Depth of discharge', value: energy.maxDepthOfDischarge, limit: c.maxDepthOfDischarge, unit: '', margin: 1 - energy.maxDepthOfDischarge / c.maxDepthOfDischarge },
    { key: 'thermal', label: 'Instrument temperature', value: payloadK, limit: c.payloadMaxK, unit: 'K', margin: (c.payloadMaxK - payloadK) / (c.payloadMaxK - c.payloadMinK) },
    { key: 'data', label: 'Daily downlink capacity', value: data.downlinkGbit, limit: data.generatedGbit, unit: 'Gbit', margin: data.generatedGbit > 0 ? data.downlinkGbit / data.generatedGbit - 1 : Infinity },
  ].map(check => ({ ...check, pass: check.margin >= 0 }));
  const binding = checks.reduce((low, check) => (check.margin < low.margin ? check : low));
  return {
    orbit, massKg, marginKg, imagingFraction, payloadDissipationW, unheatedK, heaterW, payloadK,
    sunLoadW, eclipseLoadW, transmitterAverageW, array, arrayPowerW, energy, data, checks, binding,
    feasible: checks.every(check => check.pass),
    scienceMinPerDay: imagingMinPerOrbit * orbit.orbitsPerDay,
  };
}
