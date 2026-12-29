// Teaching Earth constants. All model inputs use m, s, kg and radians.
export const MU = 3.98600436e14;
export const EARTH_RADIUS = 6378137;
export const EARTH_SPIN = 7.292115e-5;
export const J2 = 0.00108263;
export const SOLAR_PRESSURE = 4.56e-6;
export const RAD = Math.PI / 180;
export const TAU = 2 * Math.PI;

export const norm = vector => Math.hypot(...vector);
export const dot = (a, b) => a.reduce((sum, value, index) => sum + value * b[index], 0);
export const subtract = (a, b) => a.map((value, index) => value - b[index]);
export const wrapSigned = angle => ((angle + Math.PI) % TAU + TAU) % TAU - Math.PI;
export const period = a => TAU * Math.sqrt(a ** 3 / MU);
export const specificEnergy = ({ position, velocity }) => norm(velocity) ** 2 / 2 - MU / norm(position);

export function cross([x, y, z], [u, v, w]) {
  return [y * w - z * v, z * u - x * w, x * v - y * u];
}

function rotateZ([x, y, z], angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [c * x - s * y, s * x + c * y, z];
}

function rotateX([x, y, z], angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [x, c * y - s * z, s * y + c * z];
}

export function perifocalToInertial(vector, { inclination = 0, raan = 0, argument = 0 }) {
  return rotateZ(rotateX(rotateZ(vector, argument), inclination), raan);
}

// A non-radial state at true anomaly. Open orbits require 1 + e cos(nu) > 0.
export function conicState(elements, anomaly = 0) {
  const { periapsis, eccentricity: e } = elements;
  const p = periapsis * (1 + e);
  const c = Math.cos(anomaly);
  const s = Math.sin(anomaly);
  const r = p / (1 + e * c);
  const speed = Math.sqrt(MU / p);
  return {
    position: perifocalToInertial([r * c, r * s, 0], elements),
    velocity: perifocalToInertial([-speed * s, speed * (e + c), 0], elements),
  };
}

// Parameter range for plotting. Open branches stop at four periapsis radii.
export function maximumDrawnAnomaly(e) {
  return e < 1 ? Math.PI : Math.acos(((1 + e) / 4 - 1) / e);
}

export function orbitPath(elements, samples = 192) {
  const e = elements.eccentricity;
  const limit = maximumDrawnAnomaly(e);
  return Array.from({ length: samples + 1 }, (_, index) => {
    const angle = (2 * index / samples - 1) * limit;
    const anomaly = e < 1 ? Math.atan2(Math.sqrt(1 - e ** 2) * Math.sin(angle), Math.cos(angle) - e) : angle;
    return conicState(elements, anomaly).position;
  });
}

// Monotone elliptic Kepler equation. Bisection also works near e = 1.
export function eccentricAnomaly(mean, e) {
  const m = wrapSigned(mean);
  let lower = m - e;
  let upper = m + e;
  for (let index = 0; index < 52; index++) {
    const mid = (lower + upper) / 2;
    if (mid - e * Math.sin(mid) < m) lower = mid;
    else upper = mid;
  }
  return (lower + upper) / 2;
}

export function keplerState(elements, elapsed, meanAtEpoch = 0) {
  const e = elements.eccentricity;
  const a = elements.periapsis / (1 - e);
  const E = eccentricAnomaly(meanAtEpoch + TAU * elapsed / period(a), e);
  return conicState(elements, Math.atan2(Math.sqrt(1 - e ** 2) * Math.sin(E), Math.cos(E) - e));
}

export function earthFixedPosition(position, elapsed) {
  return rotateZ(position, -EARTH_SPIN * elapsed);
}

export function sphericalAngles([x, y, z]) {
  const horizontal = Math.hypot(x, y);
  return {
    longitude: horizontal <= Math.abs(z) * 1e-12 ? null : Math.atan2(y, x),
    latitude: Math.atan2(z, horizontal),
  };
}

export function stationElevation(position, { longitude, latitude }) {
  const up = [Math.cos(latitude) * Math.cos(longitude), Math.cos(latitude) * Math.sin(longitude), Math.sin(latitude)];
  const lineOfSight = subtract(position, up.map(value => EARTH_RADIUS * value));
  return Math.atan2(dot(lineOfSight, up), norm(cross(lineOfSight, up)));
}

export function trackSample(elements, station, elapsed) {
  const fixed = earthFixedPosition(keplerState(elements, elapsed).position, elapsed);
  return { elapsed, ...sphericalAngles(fixed), elevation: stationElevation(fixed, station) };
}

export function splitGroundTrack(samples) {
  const chunks = [];
  for (const [index, sample] of samples.entries()) {
    const last = chunks.at(-1)?.at(-1);
    if (sample.longitude === null) {
      const next = samples[index + 1];
      // A polar sample has no longitude. Approach and depart on the
      // respective neighbouring meridians instead of drawing across the top.
      if (last) chunks.at(-1).push({ ...sample, longitude: last.longitude });
      chunks.push(next && next.longitude !== null ? [{ ...sample, longitude: next.longitude }] : []);
      continue;
    }
    if (!last || Math.abs(last.longitude - sample.longitude) > Math.PI) chunks.push([]);
    chunks.at(-1).push(sample);
  }
  return chunks.filter(chunk => chunk.length > 0);
}

// Refine the highest sampled elevation within a contact. Without a contact,
// search the whole run. Keep boundary maxima such as an overhead start.
export function peakElevation(samples, sampleAt, [start, end] = [samples[0].elapsed, samples.at(-1).elapsed]) {
  const higher = (a, b) => a.elevation >= b.elevation ? a : b;
  const inside = samples.filter(p => p.elapsed > start && p.elapsed < end);
  const best = inside.reduce(higher, higher(sampleAt(start), sampleAt(end)));
  const step = samples[1].elapsed - samples[0].elapsed;
  let lo = Math.max(start, best.elapsed - step), hi = Math.min(end, best.elapsed + step);
  for (let i = 0; i < 32; i++) {
    const left = lo + (hi - lo) / 3, right = hi - (hi - lo) / 3;
    if (sampleAt(left).elevation > sampleAt(right).elevation) hi = right;
    else lo = left;
  }
  return higher(best, sampleAt((lo + hi) / 2));
}

// Only crossings bracketed by the sampling grid are detected.
export function visibilityWindows(samples, elevationAt, mask) {
  const windows = [];
  let start = samples[0].elevation >= mask ? samples[0].elapsed : null;
  for (let index = 1; index < samples.length; index++) {
    const previous = samples[index - 1];
    const sample = samples[index];
    const visible = sample.elevation >= mask;
    const wasVisible = previous.elevation >= mask;
    if (visible === wasVisible) continue;

    let lower = previous.elapsed;
    let upper = sample.elapsed;
    for (let iteration = 0; iteration < 24; iteration++) {
      const middle = (lower + upper) / 2;
      if ((elevationAt(middle) >= mask) === wasVisible) lower = middle;
      else upper = middle;
    }
    const crossing = (lower + upper) / 2;
    if (visible) start = crossing;
    else {
      windows.push([start, crossing]);
      start = null;
    }
  }
  if (start !== null) windows.push([start, samples.at(-1).elapsed]);
  return windows;
}

export function j2Acceleration([x, y, z]) {
  const r = Math.hypot(x, y, z);
  const factor = 1.5 * J2 * MU * EARTH_RADIUS ** 2 / r ** 5;
  const latitudeTerm = 5 * (z / r) ** 2;
  return [factor * x * (latitudeTerm - 1), factor * y * (latitudeTerm - 1), factor * z * (latitudeTerm - 3)];
}

export function nodalRate(a, e, inclination) {
  const p = a * (1 - e ** 2);
  return -1.5 * J2 * (TAU / period(a)) * (EARTH_RADIUS / p) ** 2 * Math.cos(inclination);
}

// Smooth, synthetic thermosphere and SRP for a short sensitivity exercise.
export function dragAcceleration(position, velocity, areaPerMass, densityScale = 1) {
  const altitude = norm(position) - EARTH_RADIUS;
  const density = densityScale * 2e-12 * Math.exp((500000 - altitude) / 65000);
  const relative = subtract(velocity, cross([0, 0, EARTH_SPIN], position));
  const factor = -0.5 * density * 2.2 * areaPerMass * norm(relative);
  return relative.map(value => factor * value);
}

export function acceleration(position, velocity, { j2, drag, radiation, areaPerMass = 0, densityScale = 1 } = {}) {
  const gravityScale = -MU / norm(position) ** 3;
  const gravity = position.map(value => value * gravityScale);
  const oblateness = j2 ? j2Acceleration(position) : [0, 0, 0];
  const resistance = drag ? dragAcceleration(position, velocity, areaPerMass, densityScale) : [0, 0, 0];
  // +x points away from the synthetic Sun. This model has no eclipse.
  const pressure = [radiation ? SOLAR_PRESSURE * 1.3 * areaPerMass : 0, 0, 0];
  return gravity.map((value, index) => value + oblateness[index] + resistance[index] + pressure[index]);
}

function rk4Step(state, step, forceOptions) {
  const derivative = x => [...x.slice(3), ...acceleration(x.slice(0, 3), x.slice(3), forceOptions)];
  const shifted = (slope, duration) => state.map((value, index) => value + duration * slope[index]);
  const k1 = derivative(state);
  const k2 = derivative(shifted(k1, step / 2));
  const k3 = derivative(shifted(k2, step / 2));
  const k4 = derivative(shifted(k3, step));
  return state.map((value, index) => value + step * (k1[index] + 2 * k2[index] + 2 * k3[index] + k4[index]) / 6);
}

export function integrate(initial, duration, maxStep, forceOptions) {
  const count = Math.ceil(duration / maxStep);
  const step = count === 0 ? 0 : duration / count;
  let state = [...initial.position, ...initial.velocity];
  const samples = [{ elapsed: 0, ...initial }];
  for (let index = 1; index <= count; index++) {
    state = rk4Step(state, step, forceOptions);
    samples.push({
      elapsed: index === count ? duration : index * step,
      position: state.slice(0, 3),
      velocity: state.slice(3),
    });
  }
  return { step, samples };
}

// Orthographic camera about inertial z, positive elevation looks down from the north.
export function projectOrbit(vector, azimuth, elevation) {
  const [x, y, z] = rotateZ(vector, -azimuth);
  return [x, z * Math.cos(elevation) + y * Math.sin(elevation)];
}
