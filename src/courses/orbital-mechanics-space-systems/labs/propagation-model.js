import {
  conicState, dragAcceleration, EARTH_RADIUS, integrate, j2Acceleration, keplerState, MU,
  nodalRate, norm, period, RAD, SOLAR_PRESSURE, specificEnergy, subtract,
} from './orbit-model.js';

// Equal-duration steps land on the same endpoint as the analytic reference.
export function compareSteps(eccentricity, maxStep) {
  const elements = { periapsis: 7e6, eccentricity };
  const initial = conicState(elements);
  const duration = period(elements.periapsis / (1 - eccentricity));
  const { step, samples } = integrate(initial, duration, maxStep);
  const energy = specificEnergy(initial);
  const end = samples.at(-1);
  const series = samples.map(sample => ({
    elapsed: sample.elapsed,
    separation: norm(subtract(sample.position, keplerState(elements, sample.elapsed).position)),
    drift: (specificEnergy(sample) - energy) / Math.abs(energy),
  }));
  // Motion is equatorial, so the angular momentum is entirely along z.
  const hz = ({ position, velocity }) => position[0] * velocity[1] - position[1] * velocity[0];
  return { step, series, orbitPeriodMin: duration / 60, momentumDrift: hz(end) / hz(initial) - 1 };
}

// Compare the two paths with identical step sizes and a shared initial state.
// The largest acceleration at the starting instant need not dominate the final gap.
export function compareForces(hours, inclination, options) {
  const radius = EARTH_RADIUS + 500000;
  const initial = conicState({ periapsis: radius, eccentricity: 0, inclination: inclination * RAD });
  const { samples: baseline } = integrate(initial, hours * 3600, 20);
  const { samples } = integrate(initial, hours * 3600, 20, options);
  const { j2, drag, radiation, areaPerMass, densityScale } = options;
  const j2Mag = j2 ? norm(j2Acceleration(initial.position)) : 0;
  const dragMag = drag ? norm(dragAcceleration(initial.position, initial.velocity, areaPerMass, densityScale)) : 0;
  const srpMag = radiation ? SOLAR_PRESSURE * 1.3 * areaPerMass : 0;
  const peak = Math.max(j2Mag, dragMag, srpMag);
  const dominant = !peak ? 'None (central only)' : peak === j2Mag ? 'Earth oblateness (J2)'
    : peak === dragMag ? 'Atmospheric drag' : 'Solar radiation pressure';
  const finalAxis = path => -MU / (2 * specificEnergy(path.at(-1)));
  return {
    difference: samples.map((sample, index) => ({
      elapsed: sample.elapsed,
      separation: norm(subtract(sample.position, baseline[index].position)),
    })),
    rate: j2 ? nodalRate(radius, 0, inclination * RAD) * 86400 / RAD : 0,
    axisDelta: finalAxis(samples) - finalAxis(baseline),
    dominant, dragMag, srpMag,
  };
}
