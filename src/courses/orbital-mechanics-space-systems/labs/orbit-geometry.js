import { eccentricAnomaly, TAU, conicState, keplerState, maximumDrawnAnomaly, MU, norm, period, perifocalToInertial, RAD, wrapSigned } from './orbit-model.js';

// Keep kilometres and degrees at the controls. All vectors below use metres and seconds.
export function orbitElements(radiusKm, eccentricity, tilt = 0, node = 0, argument = 0) {
  return { periapsis: radiusKm * 1000, eccentricity, inclination: tilt * RAD, raan: node * RAD, argument: argument * RAD };
}

export function orbitSize({ periapsis, eccentricity: e }) {
  const closed = e < 1;
  const far = closed ? periapsis * (1 + e) / (1 - e) : null;
  return {
    category: e === 0 ? 'Circular' : closed ? 'Elliptic' : e === 1 ? 'Parabolic' : 'Hyperbolic',
    far,
    limit: far ?? 4 * periapsis,
    duration: closed ? period(periapsis / (1 - e)) : null,
    energy: MU * (e - 1) / (2 * periapsis),
    maxPhase: maximumDrawnAnomaly(e) / RAD,
  };
}

// The node direction can exist even if the displayed branch never reaches it.
export function ascendingCrossing(elements) {
  const { inclination, argument, eccentricity } = elements;
  if (inclination === 0 || inclination === Math.PI) return null;
  const phase = wrapSigned(-argument);
  if (Math.abs(phase) > maximumDrawnAnomaly(eccentricity) + 1e-12) return null;
  return conicState(elements, phase).position;
}

// Sample equal times, even across the -π to π seam. Fractions are in revolutions
// relative to the supplied true anomaly. Open paths have no period.
export function sweptArc(elements, anomaly, start, end, count = 48) {
  const { eccentricity: e, periapsis } = elements;
  if (e >= 1) return [];
  const E = Math.atan2(Math.sqrt(1 - e * e) * Math.sin(anomaly), e + Math.cos(anomaly));
  const mean = E - e * Math.sin(E);
  const duration = period(periapsis / (1 - e));
  return Array.from({ length: count + 1 }, (_, i) =>
    keplerState(elements, duration * (start + (end - start) * i / count), mean).position);
}

export function energyTerms(radiusKm, speedKmS) {
  // One km²/s² equals one megajoule per kilogram.
  const kinetic = speedKmS ** 2 / 2;
  const potential = -MU / 1e9 / radiusKm;
  return [kinetic, potential, kinetic + potential];
}

export function circularDrop(radiusKm, seconds) {
  const orbit = orbitElements(radiusKm, 0);
  const [radial, along] = keplerState(orbit, seconds).position;
  return { drop: orbit.periapsis - radial, along };
}

export function orbitReading(elements, phase) {
  const state = conicState(elements, phase * RAD);
  const radius = norm(state.position);
  return { ...state, radius, speed: norm(state.velocity), escape: Math.sqrt(2 * MU / radius) };
}

// A hyperbola approaches two lines through its centre, displaced from the focus.
export function hyperbolaGuides(elements, extent) {
  const { periapsis, eccentricity: e } = elements;
  const centre = periapsis * e / (e - 1);
  const slope = Math.sqrt(e * e - 1);
  return [-1, 1].map(sign => [-1, 1].map(end => {
    const x = end * (centre + 4 * extent);
    return perifocalToInertial([x, sign * slope * (x - centre), 0], elements);
  }));
}

export function ellipseReading(fraction, e, a = 10000) {
  const mean = fraction * TAU;
  const E = mean + wrapSigned(eccentricAnomaly(mean, e) - mean);
  const b = a * Math.sqrt(1 - e * e);
  const x = a * (Math.cos(E) - e), y = b * Math.sin(E);
  return { a, b, mean, E, x, y, angle: mean + wrapSigned(Math.atan2(y, x) - mean) };
}
