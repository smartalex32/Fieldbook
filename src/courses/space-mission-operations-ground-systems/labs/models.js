// Pure teaching models for the Larkspur operations labs.
// These are operational teaching simulations, not flight dynamics or flight software.
// Units: km, s, degrees (unless a name ends in Rad), bit, W, Wh.

export const EARTH_RADIUS_KM = 6378.137;
export const MU_KM3_S2 = 398600.4418;
export const EARTH_RATE_RAD_S = 7.2921150e-5;
export const LIGHT_KM_S = 299792.458;
export const BOLTZMANN_DBW = -228.6; // 10 log10(k) in dBW/(K·Hz)

const rad = degrees => degrees * Math.PI / 180;
const deg = radians => radians * 180 / Math.PI;
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

export const larkspurOrbit = Object.freeze({ altitudeKm: 600, inclinationDeg: 97.8, raanDeg: 0, nodeDriftDegPerDay: 0.98565 });

export const stations = Object.freeze({
  highmoor: { id: 'highmoor', name: 'Highmoor', latDeg: 68.0, lonDeg: 20.0 },
  calder: { id: 'calder', name: 'Calder', latDeg: 45.0, lonDeg: -75.0 },
  southreach: { id: 'southreach', name: 'Southreach', latDeg: -35.0, lonDeg: 140.0 },
});

/** Orbital period in seconds for a circular orbit at altitude h (km). */
export function orbitalPeriod(altitudeKm) {
  if (!Number.isFinite(altitudeKm) || altitudeKm <= 0) throw new RangeError('Use a positive finite orbital altitude.');
  const r = EARTH_RADIUS_KM + altitudeKm;
  return 2 * Math.PI * Math.sqrt(r ** 3 / MU_KM3_S2);
}

/** Westward shift of successive equator crossings (degrees and km), including node drift. */
export function trackShift(altitudeKm, nodeDriftDegPerDay = larkspurOrbit.nodeDriftDegPerDay) {
  const period = orbitalPeriod(altitudeKm);
  const shiftRad = (EARTH_RATE_RAD_S - rad(nodeDriftDegPerDay) / 86400) * period;
  return { degrees: deg(shiftRad), equatorKm: shiftRad * EARTH_RADIUS_KM };
}

/** Earth central angle from a station to the edge of its visibility footprint, and slant range at the mask. */
export function footprint(altitudeKm, maskDeg) {
  if (!Number.isFinite(altitudeKm) || altitudeKm <= 0) throw new RangeError('Altitude must be positive.');
  const r = EARTH_RADIUS_KM + altitudeKm;
  const elevationDeg = clamp(maskDeg, 0, 90);
  const e = rad(elevationDeg);
  const lambdaRad = Math.acos(EARTH_RADIUS_KM * Math.cos(e) / r) - e;
  return { centralAngleDeg: deg(lambdaRad), groundRadiusKm: lambdaRad * EARTH_RADIUS_KM, slantRangeKm: slantRange(altitudeKm, elevationDeg) };
}

/** Slant range (km) from a station to a satellite at altitude h seen at elevation ε. */
export function slantRange(altitudeKm, elevationDeg) {
  const r = EARTH_RADIUS_KM + altitudeKm;
  const e = rad(elevationDeg);
  return Math.sqrt(r * r - (EARTH_RADIUS_KM * Math.cos(e)) ** 2) - EARTH_RADIUS_KM * Math.sin(e);
}

/** Earth-fixed position (km) of a circular-orbit satellite t seconds after an ascending node at Greenwich. */
export function satelliteEcef(t, orbit = larkspurOrbit) {
  const r = EARTH_RADIUS_KM + orbit.altitudeKm;
  const n = Math.sqrt(MU_KM3_S2 / r ** 3);
  const u = n * t;
  const i = rad(orbit.inclinationDeg);
  const node = rad(orbit.raanDeg) + rad(orbit.nodeDriftDegPerDay) / 86400 * t;
  const x = r * (Math.cos(node) * Math.cos(u) - Math.sin(node) * Math.sin(u) * Math.cos(i));
  const y = r * (Math.sin(node) * Math.cos(u) + Math.cos(node) * Math.sin(u) * Math.cos(i));
  const z = r * Math.sin(u) * Math.sin(i);
  const theta = EARTH_RATE_RAD_S * t;
  return [x * Math.cos(theta) + y * Math.sin(theta), -x * Math.sin(theta) + y * Math.cos(theta), z];
}

/** Sub-satellite latitude and longitude (degrees) on a sphere. */
export function subSatellitePoint(t, orbit = larkspurOrbit) {
  const [x, y, z] = satelliteEcef(t, orbit);
  return { latDeg: deg(Math.atan2(z, Math.hypot(x, y))), lonDeg: deg(Math.atan2(y, x)) };
}

/** Elevation (degrees) and slant range (km) from a spherical-Earth station. */
export function look(t, station, orbit = larkspurOrbit) {
  const lat = rad(station.latDeg);
  const lon = rad(station.lonDeg);
  const up = [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)];
  const sat = satelliteEcef(t, orbit);
  const d = sat.map((value, k) => value - EARTH_RADIUS_KM * up[k]);
  const range = Math.hypot(...d);
  return { elevationDeg: deg(Math.asin(clamp((d[0] * up[0] + d[1] * up[1] + d[2] * up[2]) / range, -1, 1))), rangeKm: range };
}

/** Ground track samples split into segments wherever the longitude wraps. */
export function groundTrack({ orbit = larkspurOrbit, hours = 3, stepS = 60 } = {}) {
  const segments = [[]];
  let previous = null;
  for (let t = 0; t <= hours * 3600 + 1e-9; t += stepS) {
    const point = subSatellitePoint(t, orbit);
    if (previous && Math.abs(point.lonDeg - previous.lonDeg) > 180) segments.push([]);
    segments.at(-1).push({ t, ...point });
    previous = point;
  }
  return segments;
}

/** Contact windows above a mask, found by 10 s sampling and bisection of elevation − mask. */
export function findPasses(station, { maskDeg = 5, orbit = larkspurOrbit, durationS = 86400, stepS = 10 } = {}) {
  if (!Number.isFinite(stepS) || stepS <= 0 || !Number.isFinite(durationS) || durationS < 0) {
    throw new RangeError('Choose a positive sampling interval and a nonnegative study duration.');
  }
  if (maskDeg >= 90) return []; // Even a zenith crossing has zero window duration.
  const g = t => look(t, station, orbit).elevationDeg - maskDeg;
  const root = (a, b) => {
    let low = a;
    let high = b;
    const startsAboveMask = g(low) >= 0;
    for (let k = 0; k < 50; k++) {
      const mid = (low + high) / 2;
      if ((g(mid) >= 0) === startsAboveMask) low = mid; else high = mid;
    }
    return (low + high) / 2;
  };
  const passes = [];
  const addWindow = (start, end, truncatedEnd) => {
    if (end <= start) return;
    let maxElevationDeg = -90;
    for (let k = 0; k <= 200; k++) {
      maxElevationDeg = Math.max(maxElevationDeg, g(start + k * (end - start) / 200) + maskDeg);
    }
    passes.push({ station: station.id, start, end, durationS: end - start, maxElevationDeg, truncatedEnd });
  };
  let previous = g(0);
  let start = previous >= 0 ? 0 : null;
  for (let t = 0; t < durationS; t += stepS) {
    const next = Math.min(durationS, t + stepS);
    const current = g(next);
    if (previous < 0 && current >= 0) start = root(t, next);
    if (previous >= 0 && current < 0 && start !== null) {
      addWindow(start, root(t, next), false);
      start = null;
    }
    previous = current;
  }
  if (start !== null) addWindow(start, durationS, true);
  return passes;
}

/** Passes for several stations, sorted by start time, with per-station totals. */
export function contactPlan({ stationIds = Object.keys(stations), maskDeg = 5, hours = 24, orbit = larkspurOrbit } = {}) {
  const byStation = Object.fromEntries(stationIds.map(id => {
    const passes = findPasses(stations[id], { maskDeg, orbit, durationS: hours * 3600 });
    return [id, { passes, count: passes.length, totalMin: passes.reduce((sum, p) => sum + p.durationS, 0) / 60 }];
  }));
  const passes = stationIds.flatMap(id => byStation[id].passes).sort((a, b) => a.start - b.start);
  return { byStation, passes, totalMin: passes.reduce((sum, p) => sum + p.durationS, 0) / 60 };
}

export const larkspurLink = Object.freeze({
  frequencyHz: 8.2e9, eirpDbw: 10, gOverTDbK: 25, otherLossDb: 3, requiredEbN0Db: 4.4, marginPolicyDb: 3,
  fixedRateBps: 50e6, minRateBps: 1e6, maxRateBps: 150e6,
});

/** Free-space loss (dB) for a range in km and a frequency in Hz. */
export function freeSpaceLoss(rangeKm, frequencyHz) {
  if (!Number.isFinite(rangeKm) || !Number.isFinite(frequencyHz) || !(rangeKm > 0 && frequencyHz > 0)) {
    throw new RangeError('Use positive finite range and frequency.');
  }
  return 20 * Math.log10(4 * Math.PI * rangeKm * 1e3 * frequencyHz / (LIGHT_KM_S * 1e3));
}

/** Carrier-to-noise density ratio (dBHz) at a slant range. */
export function carrierToNoiseDensity(rangeKm, link = larkspurLink) {
  return link.eirpDbw - freeSpaceLoss(rangeKm, link.frequencyHz) - link.otherLossDb + link.gOverTDbK - BOLTZMANN_DBW;
}

/** Rate (bit/s) the link supports at this C/N0 under the policy. */
export function supportedRate(cn0Db, { policy = 'adaptive', link = larkspurLink } = {}) {
  if (policy === 'fixed') {
    const marginDb = cn0Db - 10 * Math.log10(link.fixedRateBps) - link.requiredEbN0Db;
    return marginDb >= link.marginPolicyDb ? link.fixedRateBps : 0;
  }
  if (policy !== 'adaptive') throw new RangeError('Choose fixed or adaptive link rate.');
  const rate = Math.min(link.maxRateBps, 10 ** ((cn0Db - link.requiredEbN0Db - link.marginPolicyDb) / 10));
  return rate >= (link.minRateBps ?? 0) ? rate : 0;
}

/** Profile of one pass at 1 s steps: elevation, range, C/N0, rate and cumulative volume. */
export function passLinkProfile(pass, station, { policy = 'adaptive', link = larkspurLink, orbit = larkspurOrbit, stepS = 1 } = {}) {
  if (!Number.isFinite(stepS) || stepS <= 0) throw new RangeError('Choose a positive sampling interval.');
  const samples = [];
  let volumeBits = 0;
  let usableS = 0;
  for (let t = pass.start; t < pass.end; t += stepS) {
    const dt = Math.min(stepS, pass.end - t);
    const { elevationDeg, rangeKm } = look(t + dt / 2, station, orbit);
    const cn0 = carrierToNoiseDensity(rangeKm, link);
    const rate = supportedRate(cn0, { policy, link });
    volumeBits += rate * dt;
    if (rate > 0) usableS += dt;
    samples.push({ t: t - pass.start, elevationDeg, rangeKm, cn0, rateBps: rate, volumeBits });
  }
  return { samples, volumeBits, usableS, geometricS: pass.durationS };
}

/** Total downlink volume (bit) over all passes of one station in a day. */
export function dailyVolume(stationId, { maskDeg = 5, policy = 'adaptive', link = larkspurLink } = {}) {
  const station = stations[stationId];
  return findPasses(station, { maskDeg }).reduce((sum, pass) => sum + passLinkProfile(pass, station, { policy, link }).volumeBits, 0);
}

// ---------- Station scheduling ----------

export const scheduleRequests = Object.freeze([
  ['R1', 'Larkspur', 'Highmoor', 0, 10, 2, 9], ['R2', 'Wren', 'Highmoor', 8, 18, 1, 6],
  ['R3', 'Larkspur', 'Calder', 12, 22, 2, 10], ['R4', 'Wren', 'Calder', 20, 29, 3, 15],
  ['R5', 'Larkspur', 'Highmoor', 22, 31, 1, 14], ['R6', 'Wren', 'Southreach', 25, 33, 2, 9],
  ['R7', 'Larkspur', 'Southreach', 36, 45, 3, 7], ['R8', 'Wren', 'Highmoor', 40, 48, 2, 10],
  ['R9', 'Larkspur', 'Calder', 46, 55, 2, 11], ['R10', 'Wren', 'Calder', 52, 60, 1, 8],
].map(([id, mission, station, start, end, priority, volumeGbit]) => Object.freeze({ id, mission, station, start, end, priority, volumeGbit })));

export const priorityWeight = Object.freeze({ 1: 3, 2: 2, 3: 1 });

function validateTurnaround(turnaroundMin) {
  if (!Number.isFinite(turnaroundMin) || turnaroundMin < 0) throw new RangeError('Turnaround time must be nonnegative.');
}

/** Two requests conflict if they share a spacecraft and overlap, or share a station within the turnaround time. */
export function requestsConflict(a, b, turnaroundMin = 0) {
  validateTurnaround(turnaroundMin);
  if (a.mission === b.mission && a.start < b.end && b.start < a.end) return true;
  if (a.station !== b.station) return false;
  const [first, second] = a.start <= b.start ? [a, b] : [b, a];
  return second.start < first.end + turnaroundMin;
}

const orderings = {
  priority: (a, b) => a.priority - b.priority || a.start - b.start,
  earliest: (a, b) => a.start - b.start || a.priority - b.priority,
  volume: (a, b) => b.volumeGbit - a.volumeGbit || a.start - b.start,
};
export const schedulePolicies = Object.freeze({ priority: 'Highest priority first', earliest: 'Earliest start first', volume: 'Largest volume first', optimal: 'Best weighted value (exhaustive)' });

function summarise(chosen, requests) {
  const ids = new Set(chosen.map(request => request.id));
  const served = requests.filter(request => ids.has(request.id));
  return {
    served: served.map(request => request.id),
    rejected: requests.filter(request => !ids.has(request.id)).map(request => request.id),
    volumeGbit: served.reduce((sum, request) => sum + request.volumeGbit, 0),
    weightedValue: served.reduce((sum, request) => sum + priorityWeight[request.priority] * request.volumeGbit, 0),
    priorityOneServed: served.filter(request => request.priority === 1).length,
    priorityOneTotal: requests.filter(request => request.priority === 1).length,
  };
}

/** Allocate requests with a greedy ordering or an exhaustive search (≤ 16 requests). */
export function scheduleStations({ policy = 'priority', turnaroundMin = 5, requests = scheduleRequests } = {}) {
  if (!Object.hasOwn(schedulePolicies, policy)) throw new RangeError('Choose a defined scheduling policy.');
  validateTurnaround(turnaroundMin);
  if (policy === 'optimal') {
    if (requests.length > 16) throw new RangeError('Exhaustive search is limited to 16 requests.');
    let best = null;
    for (let mask = 0; mask < 1 << requests.length; mask++) {
      const chosen = requests.filter((_, k) => mask & (1 << k));
      if (chosen.some((a, i) => chosen.some((b, j) => j > i && requestsConflict(a, b, turnaroundMin)))) continue;
      const result = summarise(chosen, requests);
      if (!best || result.weightedValue > best.weightedValue || (result.weightedValue === best.weightedValue && result.volumeGbit > best.volumeGbit)) best = result;
    }
    return best;
  }
  const chosen = [];
  for (const request of [...requests].sort(orderings[policy])) {
    if (chosen.every(other => !requestsConflict(request, other, turnaroundMin))) chosen.push(request);
  }
  return summarise(chosen, requests);
}

// ---------- Recorder ----------

/** Recorder fill over 24 h at 10 s steps. Imaging once per orbit from phase 0.20; downlink whenever any selected station is in contact. */
export function recorderTimeline({
  imagingMinPerOrbit = 6, imagingRateBps = 100e6, downlinkRateBps = 100e6, capacityGbit = 256, initialGbit = 40,
  stationIds = Object.keys(stations), maskDeg = 5, orbit = larkspurOrbit, passes = null, stepS = 10,
} = {}) {
  if (!Number.isFinite(stepS) || stepS <= 0) throw new RangeError('Choose a positive sampling interval.');
  const period = orbitalPeriod(orbit.altitudeKm);
  const windows = passes ?? contactPlan({ stationIds, maskDeg, orbit }).passes;
  const capacity = capacityGbit * 1e9;
  let fill = Math.min(initialGbit * 1e9, capacity);
  // Keep exact turns for the plot, independently of the five-minute inspection table.
  const profile = [{ t: 0, fillGbit: fill / 1e9, lostGbit: 0 }];
  let previousChange, previousLossChange;
  let generated = 0; let downlinked = 0; let lost = 0; let peak = fill;
  const rows = [];
  for (let t = 0; t < 86400 - 1e-9; t += stepS) {
    const dt = Math.min(stepS, 86400 - t);
    const mid = t + dt / 2;
    const timeSinceImagingStart = (mid + 0.8 * period) % period;
    const imaging = timeSinceImagingStart < imagingMinPerOrbit * 60;
    const contact = windows.some(pass => pass.start <= mid && mid < pass.end);
    const gain = imaging ? imagingRateBps * dt : 0;
    const before = fill;
    const previousLoss = lost;
    generated += gain;
    fill += gain;
    const drain = Math.min(contact ? downlinkRateBps * dt : 0, fill);
    fill -= drain;
    downlinked += drain;
    if (fill > capacity) { lost += fill - capacity; fill = capacity; }
    const change = fill - before;
    const point = { t: t + dt, fillGbit: fill / 1e9, lostGbit: lost / 1e9 };
    // Preserve the first lost sample even when the overflow rate stays constant.
    const lossChange = lost - previousLoss;
    const firstLost = previousLoss > 0 && profile.at(-2)?.lostGbit === 0;
    if (!firstLost && change === previousChange && lossChange === previousLossChange) profile[profile.length - 1] = point;
    else profile.push(point);
    previousChange = change;
    previousLossChange = lossChange;
    peak = Math.max(peak, fill);
    if (Math.round(t) % 300 === 0) rows.push({ t: t + dt, fillGbit: fill / 1e9, lostGbit: lost / 1e9, contact, imaging });
  }
  return { profile, rows, generatedGbit: generated / 1e9, downlinkedGbit: downlinked / 1e9, lostGbit: lost / 1e9, endGbit: fill / 1e9, peakGbit: peak / 1e9 };
}

// ---------- Energy ----------

/** Eclipse duration (min) for a circular orbit in a cylindrical shadow; 0 when |β| exceeds the critical angle. */
export function eclipseMinutes(altitudeKm, betaDeg) {
  const r = EARTH_RADIUS_KM + altitudeKm;
  const beta = rad(Math.abs(betaDeg));
  if (beta >= Math.asin(EARTH_RADIUS_KM / r)) return 0;
  const fraction = deg(Math.acos(Math.sqrt(altitudeKm ** 2 + 2 * EARTH_RADIUS_KM * altitudeKm) / (r * Math.cos(beta)))) / 180;
  return fraction * orbitalPeriod(altitudeKm) / 60;
}

export const larkspurPower = Object.freeze({
  arrayW: 420, baseW: 180, imagingW: 120, downlinkW: 90, downlinkMin: 10,
  capacityWh: 600, chargeEfficiency: 0.9, dischargeEfficiency: 0.9, floorFraction: 0.7,
});

const wrapSeconds = (time, period) => ((time % period) + period) % period;

/**
 * Integrate constant loads between event boundaries, with recurring activity across orbit wrap.
 * spilledWh is battery-side surplus after charge efficiency. unservedWh is unmet bus-side demand.
 */
export function energyTimeline({
  betaDeg = 30, imagingMin = 6, imagingPhase = 0.2, arrayW = larkspurPower.arrayW, orbits = 3,
  power: powerOverrides, altitudeKm = larkspurOrbit.altitudeKm,
} = {}) {
  const power = { ...larkspurPower, ...powerOverrides };
  if (!(power.capacityWh > 0 && Number.isFinite(power.capacityWh))
    || !(power.chargeEfficiency > 0 && power.chargeEfficiency <= 1)
    || !(power.dischargeEfficiency > 0 && power.dischargeEfficiency <= 1)) {
    throw new RangeError('Battery capacity must be positive and efficiencies must be in (0, 1].');
  }
  if (!Number.isFinite(orbits) || orbits < 0) throw new RangeError('Orbit count must be finite and nonnegative.');
  if (!Number.isFinite(altitudeKm) || altitudeKm <= 0 || !Number.isFinite(betaDeg) || !Number.isFinite(imagingPhase)) {
    throw new RangeError('Use a positive orbit altitude and finite activity angles and phase.');
  }
  if ([arrayW, imagingMin, power.baseW, power.imagingW, power.downlinkW, power.downlinkMin]
    .some(value => !Number.isFinite(value) || value < 0) || !(power.floorFraction >= 0 && power.floorFraction <= 1)) {
    throw new RangeError('Loads, output and durations must be finite and nonnegative, with a charge floor from 0 to 1.');
  }
  const period = orbitalPeriod(altitudeKm);
  const eclipseS = eclipseMinutes(altitudeKm, betaDeg) * 60;
  const activities = [
    { start: (period - eclipseS) / 2, length: eclipseS },
    { start: wrapSeconds(imagingPhase * period, period), length: clamp(imagingMin * 60, 0, period) },
    { start: period * 0.7, length: clamp(power.downlinkMin * 60, 0, period) },
  ];
  const edges = [...new Set([0, period, ...activities.flatMap(({ start, length }) =>
    length > 0 && length < period ? [start, wrapSeconds(start + length, period)] : [],
  )])].sort((a, b) => a - b);
  let energy = power.capacityWh;
  let minimum = energy;
  let spilledWh = 0;
  let unservedWh = 0;
  const rows = [];
  const duration = orbits * period;
  for (let orbitStart = 0; orbitStart < duration - 1e-9; orbitStart += period) {
    for (let index = 1; index < edges.length; index++) {
      const start = orbitStart + edges[index - 1];
      if (start >= duration) break;
      const end = Math.min(orbitStart + edges[index], duration);
      const phase = (start + end) / 2 - orbitStart;
      const [eclipse, imaging, downlink] = activities.map(({ start, length }) => wrapSeconds(phase - start, period) < length);
      const loadW = power.baseW + (imaging ? power.imagingW : 0) + (downlink ? power.downlinkW : 0);
      const busWh = ((eclipse ? 0 : arrayW) - loadW) * (end - start) / 3600;
      const deltaWh = busWh * (busWh >= 0 ? power.chargeEfficiency : 1 / power.dischargeEfficiency);
      const nextWh = energy + deltaWh;
      spilledWh += Math.max(0, nextWh - power.capacityWh);
      unservedWh += Math.max(0, -nextWh) * power.dischargeEfficiency;
      const boundedWh = clamp(nextWh, 0, power.capacityWh);
      const interval = { sunlit: !eclipse, imaging, downlink, loadW };
      if (boundedWh !== nextWh && boundedWh !== energy) {
        const boundaryTime = start + (end - start) * (boundedWh - energy) / deltaWh;
        rows.push({ t: boundaryTime / 60, soc: boundedWh / power.capacityWh, ...interval });
      }
      energy = boundedWh;
      minimum = Math.min(minimum, energy);
      rows.push({ t: end / 60, soc: energy / power.capacityWh, ...interval });
    }
  }
  const minSoc = minimum / power.capacityWh;
  return {
    rows, eclipseMin: eclipseS / 60, periodMin: period / 60,
    minSoc, endSoc: energy / power.capacityWh, spilledWh, unservedWh,
    depleted: minimum === 0, belowFloor: minSoc < power.floorFraction,
  };
}

// ---------- Space packets ----------

/** Decode a CCSDS space packet primary header from at least 6 bytes of hexadecimal text. */
export function decodePrimaryHeader(hex) {
  const clean = String(hex).replace(/\s/g, '');
  if (/[^0-9a-f]/i.test(clean)) return { ok: false, error: 'Use only hexadecimal digits and whitespace.' };
  if (clean.length < 12) return { ok: false, error: 'Enter at least 6 bytes (12 hexadecimal digits).' };
  if (clean.length % 2) return { ok: false, error: 'Each byte needs two hexadecimal digits.' };
  const bytes = Array.from({ length: 6 }, (_, k) => parseInt(clean.slice(2 * k, 2 * k + 2), 16));
  const word1 = (bytes[0] << 8) | bytes[1];
  const word2 = (bytes[2] << 8) | bytes[3];
  const lengthField = (bytes[4] << 8) | bytes[5];
  const apid = word1 & 0x7ff;
  const sequenceFlags = word2 >> 14;
  return {
    ok: true, bytes,
    version: word1 >> 13,
    type: (word1 >> 12) & 1 ? 'telecommand' : 'telemetry',
    secondaryHeader: Boolean((word1 >> 11) & 1),
    apid, idle: apid === 0x7ff,
    sequenceFlags, segmentation: ['continuation segment', 'first segment', 'last segment', 'unsegmented'][sequenceFlags],
    sequenceCount: word2 & 0x3fff,
    dataFieldOctets: lengthField + 1,
    packetOctets: lengthField + 7,
  };
}

/** Missing counts in a sequence of 14-bit packet sequence counts, allowing the modulo-16384 wrap. */
export function sequenceGaps(counts, modulus = 16384) {
  if (!Number.isSafeInteger(modulus) || modulus < 2 || counts.some(count => !Number.isInteger(count) || count < 0 || count >= modulus)) {
    throw new RangeError('Sequence counts must be integers within the counter range.');
  }
  const gaps = [];
  let latest = counts[0];
  for (const count of counts.slice(1)) {
    const step = (count - latest + modulus) % modulus;
    if (step === 0) {
      gaps.push({ after: latest, missing: 0, repeated: true });
    } else if (step >= modulus / 2 && step !== 1) {
      gaps.push({ after: latest, missing: 0, repeated: false, reordered: true });
    } else {
      if (step > 1) gaps.push({ after: latest, missing: step - 1, repeated: false });
      latest = count;
    }
  }
  return { gaps, missing: gaps.reduce((sum, gap) => sum + gap.missing, 0) };
}

// ---------- Seeded noise ----------

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- Time correlation ----------

/** Twelve synthetic pairs (onboard count and elapsed time on a continuous reference scale, in s). */
export function clockCorrelation({ pairs = 8, correctDelay = true, extrapolateHours = 24, driftPpm = 3, stationDelayS = 1.5e-3, seed = 16 } = {}) {
  const random = mulberry32(seed);
  const drift = driftPpm * 1e-6;
  const rows = Array.from({ length: 12 }, (_, k) => {
    const count = 1000 + 7200 * k;
    const rangeKm = 700 + 1600 * random();
    const noise = (random() - 0.5) * 100e-6;
    const truth = count * (1 + drift);
    const received = truth + rangeKm / LIGHT_KM_S + stationDelayS + noise;
    return { count, rangeKm, truth, received, estimate: correctDelay ? received - rangeKm / LIGHT_KM_S - stationDelayS : received };
  });
  const used = rows.slice(0, clamp(Math.round(pairs), 2, 12));
  const meanX = used.reduce((sum, row) => sum + row.count, 0) / used.length;
  const meanY = used.reduce((sum, row) => sum + row.estimate, 0) / used.length;
  const slope = used.reduce((sum, row) => sum + (row.count - meanX) * (row.estimate - meanY), 0)
    / used.reduce((sum, row) => sum + (row.count - meanX) ** 2, 0);
  const offset = meanY - slope * meanX;
  const residuals = used.map(row => row.estimate - (offset + slope * row.count));
  const target = used.at(-1).count + extrapolateHours * 3600;
  return {
    rows: rows.map(row => ({ ...row, used: used.includes(row), residualS: used.includes(row) ? row.estimate - (offset + slope * row.count) : null })),
    driftPpm: (slope - 1) * 1e6, offsetMs: offset * 1e3,
    rmsResidualUs: Math.sqrt(residuals.reduce((sum, value) => sum + value * value, 0) / residuals.length) * 1e6,
    extrapolationErrorMs: ((offset + slope * target) - target * (1 + drift)) * 1e3,
  };
}

// ---------- Telemetry monitoring ----------

const larkspurPeriodS = orbitalPeriod(larkspurOrbit.altitudeKm);

/** One day of synthetic battery temperature (°C) at 1 min: orbital cycle, seeded noise, two glitches and one real excursion. */
export function batteryTemperatureDay(seed = 7) {
  const random = mulberry32(seed);
  return Array.from({ length: 1440 }, (_, minute) => {
    let value = 21 + 2.5 * Math.sin(2 * Math.PI * 60 * minute / larkspurPeriodS) + (random() - 0.5) * 0.6;
    if (minute === 300 || minute === 301 || minute === 900) value += 8;
    if (minute >= 1100 && minute < 1160) value += 6 * Math.min(1, (minute - 1100) / 10);
    return value;
  });
}

/** Alarm events: one event when a run of N consecutive samples above the limit completes. */
export function limitEvents(values, limit, persistence = 1) {
  const events = [];
  const required = Math.max(1, Math.round(persistence));
  let run = 0;
  values.forEach((value, index) => {
    run = value > limit ? run + 1 : 0;
    if (run === required) events.push(index);
  });
  return events;
}

/** Classify the limit check of a day of telemetry. Glitches are the known samples 300–301 and 900. */
export function limitReport(values, { yellow = 26, red = 30, persistence = 3 } = {}) {
  const yellowEvents = limitEvents(values, yellow, persistence);
  const redEvents = limitEvents(values, red, persistence);
  const isGlitch = minute => minute >= 300 && minute <= 301 || minute === 900;
  const firstReal = values.findIndex((value, minute) => minute >= 1100 && value > yellow);
  const realAlarm = yellowEvents.find(minute => minute >= 1100);
  return {
    yellowEvents, redEvents,
    falseAlarms: [...yellowEvents, ...redEvents].filter(isGlitch).length,
    realDetected: realAlarm !== undefined,
    alarmDelayMin: realAlarm === undefined || firstReal < 0 ? null : realAlarm - firstReal,
  };
}

/** Sixty daily orbit-averaged temperatures (°C) with a slow warming trend. */
export function dailyAverageTemperatures(seed = 11) {
  const random = mulberry32(seed);
  return Array.from({ length: 60 }, (_, day) => 20 + 0.06 * day + (random() - 0.5) * 0.5);
}

/** Least-squares fit and a slope sensitivity pivoting about the mean of the included data. */
export function fitTrend(values, { days = 30, limit = 26 } = {}) {
  if (!Number.isFinite(days) || !Number.isFinite(limit)) throw new RangeError('Use a finite fit window and temperature limit.');
  if (values.length < 3) {
    return { status: 'insufficient-data', crossingDay: null, earliestDay: null, latestDay: null };
  }
  const n = clamp(Math.round(days), 3, values.length);
  const xs = Array.from({ length: n }, (_, k) => values.length - n + k);
  const ys = values.slice(values.length - n);
  if (ys.some(value => !Number.isFinite(value))) throw new RangeError('Fit only finite temperature readings.');
  const meanX = xs.reduce((a, b) => a + b, 0) / n;
  const meanY = ys.reduce((a, b) => a + b, 0) / n;
  const sxx = xs.reduce((sum, x) => sum + (x - meanX) ** 2, 0);
  const slope = xs.reduce((sum, x, k) => sum + (x - meanX) * (ys[k] - meanY), 0) / sxx;
  const intercept = meanY - slope * meanX;
  const residual = Math.sqrt(xs.reduce((sum, x, k) => sum + (ys[k] - intercept - slope * x) ** 2, 0) / (n - 2));
  const slopeSe = residual / Math.sqrt(sxx);
  const lastDay = xs.at(-1);
  const thresholdReached = meanY + slope * (lastDay - meanX) >= limit;
  const crossing = rate => {
    if (meanY + rate * (lastDay - meanX) >= limit) return lastDay;
    return rate > 0 ? meanX + (limit - meanY) / rate : null;
  };
  const crossingDay = thresholdReached ? null : crossing(slope);
  return {
    status: thresholdReached ? 'already-at-or-above' : crossingDay === null ? 'no-upward-crossing' : 'projected',
    slope, intercept, slopeSe, residual, meanDay: meanX, meanTemperature: meanY, crossingDay,
    earliestDay: thresholdReached ? null : crossing(slope + 2 * slopeSe),
    latestDay: thresholdReached ? null : crossing(slope - 2 * slopeSe),
  };
}

// ---------- Anomaly diagnosis ----------

export const evidenceItems = Object.freeze([
  ['sband', 'S-band signal strength at Highmoor was normal'],
  ['wren', 'Wren’s pass at Highmoor was also degraded'],
  ['array', 'Solar array current was below prediction in sunlight'],
  ['command', 'The downlink start command was verified as executed'],
  ['attitude', 'Attitude error telemetry stayed within limits'],
  ['transmitter', 'X-band transmitter output power telemetry was nominal'],
  ['battery', 'Battery discharge current in eclipse matched prediction'],
].map(([id, label]) => Object.freeze({ id, label })));

// Expected observation for each hypothesis: true, false, or null when the hypothesis predicts nothing.
export const hypotheses = Object.freeze([
  { id: 'transmitter', label: 'X-band transmitter degraded', expects: { sband: true, wren: false, array: false, command: true, attitude: true, transmitter: false, battery: true } },
  { id: 'station', label: 'Highmoor X-band receiver fault', expects: { sband: true, wren: true, array: false, command: true, attitude: true, transmitter: true, battery: true } },
  { id: 'pointing', label: 'Attitude pointing error', expects: { sband: true, wren: false, array: true, command: true, attitude: false, transmitter: true, battery: true } },
  { id: 'plan', label: 'Command load shortened the downlink', expects: { sband: true, wren: false, array: false, command: false, attitude: true, transmitter: true, battery: true } },
  { id: 'battery', label: 'Battery cell fault triggered load shedding', expects: { sband: true, wren: false, array: false, command: true, attitude: true, transmitter: false, battery: false } },
].map(Object.freeze));

export const anomalyScenarios = Object.freeze({
  pointing: { sband: true, wren: false, array: true, command: true, attitude: false, transmitter: true, battery: true },
  battery: { sband: true, wren: false, array: false, command: true, attitude: true, transmitter: false, battery: false },
});

/** Keep hypotheses whose expectations agree with every observation; suggest the unobserved item that splits them most evenly. */
export function diagnose(observations) {
  const observed = Object.entries(observations).filter(([, value]) => value === true || value === false);
  const consistent = hypotheses.filter(hypothesis => observed.every(([id, value]) => hypothesis.expects[id] == null || hypothesis.expects[id] === value));
  let nextTest = null;
  let bestSplit = 0;
  for (const item of evidenceItems) {
    if (observations[item.id] === true || observations[item.id] === false) continue;
    const yes = consistent.filter(h => h.expects[item.id] === true).length;
    const no = consistent.filter(h => h.expects[item.id] === false).length;
    if (Math.min(yes, no) > bestSplit) { bestSplit = Math.min(yes, no); nextTest = item.id; }
  }
  return { consistent: consistent.map(h => h.id), nextTest, split: bestSplit };
}
