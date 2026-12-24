// Pure models for the Sonar & Underwater Acoustics labs and worked examples.
// Units: metres, seconds, hertz, kilograms, pascals and decibels unless a name says otherwise.
// Lab results use finite readings or an explicit missing value where a reading is unavailable.

export const SEAWATER_DENSITY = 1025; // kg/m³, representative near-surface coastal seawater
export const NOMINAL_SOUND_SPEED = 1500; // m/s, round value used only where a lesson says so
export const REFERENCE_PRESSURE_WATER = 1e-6; // Pa, ISO 18405 underwater reference
export const REFERENCE_PRESSURE_AIR = 20e-6; // Pa, airborne reference

const log10 = value => Math.log10(Math.max(value, Number.MIN_VALUE));
const radians = degrees => degrees * Math.PI / 180;
const degrees = angle => angle * 180 / Math.PI;
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

// Deterministic Mulberry32 generator so lab noise and tests are reproducible.
export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Approximately normal deviate from the sum of four uniforms (variance scaled to 1).
function normalSource(seed) {
  const next = seededRandom(seed);
  return () => (next() + next() + next() + next() - 2) * Math.sqrt(3);
}

// ---------- Unit 1: waves, impedance and levels ----------

/** Characteristic impedance Z = ρc in Pa·s/m (rayl). */
export function impedance(density = SEAWATER_DENSITY, soundSpeed = NOMINAL_SOUND_SPEED) {
  return density * soundSpeed;
}

/** Plane-wave intensity I = p_rms² / (ρc) in W/m². */
export function planeWaveIntensity(pressureRms, density = SEAWATER_DENSITY, soundSpeed = NOMINAL_SOUND_SPEED) {
  return density > 0 && soundSpeed > 0 ? pressureRms ** 2 / impedance(density, soundSpeed) : null;
}

/** Particle velocity amplitude u = p / (ρc) for a plane wave, m/s. */
export function particleVelocity(pressure, density = SEAWATER_DENSITY, soundSpeed = NOMINAL_SOUND_SPEED) {
  return pressure / impedance(density, soundSpeed);
}

export function wavelength(frequencyHz, soundSpeed = NOMINAL_SOUND_SPEED) {
  return frequencyHz > 0 ? soundSpeed / frequencyHz : Infinity;
}

/** Phase difference in degrees between two points separated by `separation` metres along the wave. */
export function phaseDifference(separation, frequencyHz, soundSpeed = NOMINAL_SOUND_SPEED) {
  return 360 * separation * frequencyHz / soundSpeed;
}

/** Sound pressure level in dB re the given reference pressure (default 1 µPa). */
export function soundPressureLevel(pressureRms, reference = REFERENCE_PRESSURE_WATER) {
  return pressureRms > 0 && reference > 0 ? 20 * Math.log10(pressureRms / reference) : null;
}

export function pressureFromLevel(level, reference = REFERENCE_PRESSURE_WATER) {
  return reference * 10 ** (level / 20);
}

/** Decibels added when restating an air level (re 20 µPa) against 1 µPa. */
export const AIR_TO_WATER_REFERENCE_SHIFT = 20 * Math.log10(REFERENCE_PRESSURE_AIR / REFERENCE_PRESSURE_WATER);

/** Source level of an omnidirectional projector radiating `watts`, in dB re 1 µPa·m. */
export function sourceLevelFromPower(watts, density = SEAWATER_DENSITY, soundSpeed = NOMINAL_SOUND_SPEED) {
  const intensityAtOneMetre = watts / (4 * Math.PI);
  return 10 * log10(intensityAtOneMetre * impedance(density, soundSpeed) / REFERENCE_PRESSURE_WATER ** 2);
}

/** Incoherent sum of levels in dB. */
export function addLevels(levels) {
  return levels.length ? 10 * log10(levels.reduce((sum, level) => sum + 10 ** (level / 10), 0)) : null;
}

// ---------- Unit 2: sound speed, profiles and rays ----------

/**
 * Mackenzie (1981) nine-term sound speed in m/s.
 * T in °C (valid 2–30), S practical salinity (25–40), z depth in metres (0–8000).
 */
export function mackenzieSoundSpeed(T, S, z) {
  return 1448.96 + 4.591 * T - 5.304e-2 * T ** 2 + 2.374e-4 * T ** 3
    + 1.340 * (S - 35) + 1.630e-2 * z + 1.675e-7 * z ** 2
    - 1.025e-2 * T * (S - 35) - 7.139e-13 * T * z ** 3;
}

export const MACKENZIE_LIMITS = { temperature: [2, 30], salinity: [25, 40], depth: [0, 8000] };

export function withinMackenzieRange(T, S, z) {
  const { temperature, salinity, depth } = MACKENZIE_LIMITS;
  return T >= temperature[0] && T <= temperature[1] && S >= salinity[0] && S <= salinity[1] && z >= depth[0] && z <= depth[1];
}

// Smooth step from 0 at depths well above `centre` to 1 well below it.
const transition = (depth, centre, thickness) => 0.5 * (1 + Math.tanh((depth - centre) / Math.max(thickness, 0.1)));

/**
 * Coastal temperature–salinity profile sampled every metre.
 * Temperature falls through a thermocline; a fresher surface plume sits over 35-salinity water.
 */
export function coastalProfile({
  surfaceTemperature = 16, bottomTemperature = 9, thermoclineDepth = 15, thermoclineThickness = 4,
  surfaceSalinity = 31, bottomSalinity = 35, haloclineDepth = 4, waterDepth = 40,
} = {}) {
  const rows = [];
  for (let z = 0; z <= waterDepth; z++) {
    const T = surfaceTemperature + (bottomTemperature - surfaceTemperature) * transition(z, thermoclineDepth, thermoclineThickness);
    const S = surfaceSalinity + (bottomSalinity - surfaceSalinity) * transition(z, haloclineDepth, 1.5);
    rows.push({ z, T, S, c: mackenzieSoundSpeed(T, S, z) });
  }
  return rows;
}

/** Harmonic mean speed: total path divided by total travel time for a vertical path through the rows. */
export function harmonicMeanSpeed(rows) {
  if (rows.length < 2) return rows[0]?.c ?? NOMINAL_SOUND_SPEED;
  let time = 0;
  for (let i = 1; i < rows.length; i++) {
    const thickness = rows[i].z - rows[i - 1].z;
    time += thickness * 2 / (rows[i].c + rows[i - 1].c);
  }
  return time > 0 ? (rows.at(-1).z - rows[0].z) / time : null;
}

/** Vertical depth below the transducer from two-way travel time t and a mean speed. */
export function depthFromTravelTime(twoWayTime, meanSpeed) {
  return meanSpeed * twoWayTime / 2;
}

/** Profile summary used by the T–S lab. */
export function profileSummary(options) {
  const rows = coastalProfile(options);
  const mean = harmonicMeanSpeed(rows);
  const depth = rows.at(-1).z;
  const twoWayTime = 2 * depth / mean;
  const minimum = rows.reduce((best, row) => (row.c < best.c ? row : best), rows[0]);
  const nominalDepth = depthFromTravelTime(twoWayTime, NOMINAL_SOUND_SPEED);
  const valid = rows.every(row => withinMackenzieRange(row.T, row.S, row.z));
  return { rows, mean, twoWayTime, minimum, nominalDepth, nominalError: nominalDepth - depth, valid };
}

// Munk (1974) canonical deep-water profile, used only for the deep sound channel preset.
export function munkSoundSpeed(z, axisDepth = 1300, scale = 1300, epsilon = 0.00737) {
  const eta = 2 * (z - axisDepth) / scale;
  return 1500 * (1 + epsilon * (eta - 1 + Math.exp(-eta)));
}

export const rayPresets = {
  constant: { label: 'Constant sound speed (1500 m/s)', depth: 40, range: 1200, sourceDepth: 5 },
  mixed: { label: 'Well-mixed winter water (coastal)', depth: 40, range: 1200, sourceDepth: 5 },
  summer: { label: 'Summer thermocline (coastal)', depth: 40, range: 1200, sourceDepth: 5 },
  duct: { label: 'Surface duct over a thermocline', depth: 300, range: 8000, sourceDepth: 20 },
  channel: { label: 'Deep sound channel (open ocean)', depth: 4000, range: 100000, sourceDepth: 1300 },
};

/** Sound speed (m/s) at depth z for a named preset. Coastal presets use Mackenzie with salinity 35. */
export function presetSoundSpeed(preset, z, { surfaceTemperature = 16 } = {}) {
  if (preset === 'constant') return NOMINAL_SOUND_SPEED;
  if (preset === 'channel') return munkSoundSpeed(z);
  if (preset === 'mixed') return mackenzieSoundSpeed(surfaceTemperature, 35, z);
  if (preset === 'summer') {
    const T = surfaceTemperature + (surfaceTemperature - 7 - surfaceTemperature) * transition(z, 12, 3);
    return mackenzieSoundSpeed(T, 35, z);
  }
  // Surface duct: mixed upper layer grading to 8 °C at depth.
  const T = surfaceTemperature + (8 - surfaceTemperature) * transition(z, 85, 12);
  return mackenzieSoundSpeed(T, 35, z);
}

/** Split a water column into constant-speed layers sampled at layer midpoints. */
export function buildLayers(speedAt, waterDepth, layerCount = 200) {
  const thickness = waterDepth / layerCount;
  return Array.from({ length: layerCount }, (_, index) => {
    const top = index * thickness;
    return { top, bottom: top + thickness, c: speedAt(top + thickness / 2) };
  });
}

/**
 * Trace one ray through constant-speed layers using Snell's law in grazing-angle form,
 * cos θ / c = constant. A positive launch angle points downward. The surface and seabed reflect
 * specularly. A ray turns where cos θ would exceed 1. Tracing stops at maxRange, at maxTime
 * (one-way travel time), at the first seabed hit or turn when requested, or after maxSteps.
 */
export function traceRay({ layers, sourceDepth, launchAngleDeg, maxRange = Infinity, maxTime = Infinity, stopAtBottom = false, stopAtTurn = false, maxSteps = 20000 }) {
  const waterDepth = layers.at(-1).bottom;
  const launch = radians(launchAngleDeg);
  let direction = launch >= 0 ? 1 : -1;
  let index = layers.findIndex(layer => direction > 0 ? sourceDepth < layer.bottom : sourceDepth <= layer.bottom);
  if (index < 0) index = layers.length - 1;
  const sourceSpeed = layers[index].c;
  const launchCosine = Math.abs(launchAngleDeg) === 90 ? 0 : Math.cos(launch);
  const rayParameter = launchCosine / sourceSpeed;
  let x = 0;
  let z = sourceDepth;
  let time = 0;
  const points = [[0, z]];
  const events = { surface: 0, bottom: 0, turns: 0, minDepth: z, maxDepth: z, hitBottom: false };
  if (launchCosine === 1) {
    const distance = Math.min(maxRange, maxTime * sourceSpeed);
    if (Number.isFinite(distance)) points.push([distance, z]);
    return { points, time: Number.isFinite(distance) ? distance / sourceSpeed : 0,
      x: Number.isFinite(distance) ? distance : 0, z, events, rayParameter };
  }
  for (let step = 0; step < maxSteps; step++) {
    const c = layers[index].c;
    const cosine = rayParameter * c;
    const sine = Math.sqrt(1 - cosine ** 2);
    const boundary = direction > 0 ? layers[index].bottom : layers[index].top;
    const dz = Math.abs(boundary - z);
    const dx = dz * cosine / sine;
    const ds = dz / sine;
    const dt = ds / c;
    let fraction = 1;
    if (x + dx > maxRange) fraction = Math.min(fraction, (maxRange - x) / dx);
    if (time + dt > maxTime) fraction = Math.min(fraction, (maxTime - time) / dt);
    x += dx * fraction;
    z = fraction === 1 ? boundary : z + direction * dz * fraction;
    time += dt * fraction;
    points.push([x, z]);
    events.minDepth = Math.min(events.minDepth, z);
    events.maxDepth = Math.max(events.maxDepth, z);
    if (fraction < 1) break;
    if (direction > 0 && index === layers.length - 1) {
      events.hitBottom = true;
      events.bottom++;
      events.firstTurnOrBottom ??= x;
      if (stopAtBottom) break;
      direction = -1;
      continue;
    }
    if (direction < 0 && index === 0) {
      events.surface++;
      direction = 1;
      continue;
    }
    // Check the next layer before entering: a ray that cannot enter faster water turns here.
    const next = layers[index + direction];
    if (rayParameter * next.c >= 1) {
      direction = -direction;
      events.turns++;
      events.firstTurnOrBottom ??= x;
      if (stopAtTurn) break;
      continue;
    }
    index += direction;
  }
  return { points, time, x, z: clamp(z, 0, waterDepth), events, rayParameter };
}

/** Split a traced path at its first seabed contact: the refracted part and the bottom-reflected remainder. */
export function splitAtFirstBottom(points, waterDepth) {
  const index = points.findIndex(([, z]) => z >= waterDepth - 1e-6);
  if (index < 0) return { refracted: points, reflected: [] };
  return { refracted: points.slice(0, index + 1), reflected: points.slice(index) };
}

/** Integrate the smooth-profile ray equations dz/dx = tan θ and dθ/dx = −(dc/dz)/c. */
export function traceProfileRay({ speedAt, sourceDepth, waterDepth, launchAngleDeg, maxRange }) {
  const step = maxRange / 800;
  const probe = waterDepth / 8000;
  const gradientRate = depth => {
    const z = clamp(depth, 0, waterDepth);
    const shallow = Math.max(0, z - probe);
    const deep = Math.min(waterDepth, z + probe);
    return -(speedAt(deep) - speedAt(shallow)) / ((deep - shallow) * speedAt(z));
  };
  const points = [[0, sourceDepth]];
  const events = { surface: 0, bottom: 0, turns: 0, minDepth: sourceDepth, maxDepth: sourceDepth, hitBottom: false };
  let x = 0;
  let z = sourceDepth;
  let theta = radians(launchAngleDeg);
  for (let i = 0; x < maxRange && i < 1600; i++) {
    const dx = Math.min(step, maxRange - x);
    const k1z = Math.tan(theta);
    const k1a = gradientRate(z);
    const k2z = Math.tan(theta + dx * k1a / 2);
    const k2a = gradientRate(z + dx * k1z / 2);
    const k3z = Math.tan(theta + dx * k2a / 2);
    const k3a = gradientRate(z + dx * k2z / 2);
    const k4z = Math.tan(theta + dx * k3a);
    const k4a = gradientRate(z + dx * k3z);
    const nextZ = z + dx * (k1z + 2 * k2z + 2 * k3z + k4z) / 6;
    const nextTheta = theta + dx * (k1a + 2 * k2a + 2 * k3a + k4a) / 6;
    if (theta * nextTheta < 0 && Math.abs(theta - nextTheta) > 1e-7) {
      events.turns++;
      events.firstTurnOrBottom ??= x + dx * theta / (theta - nextTheta);
    }
    if (nextZ < 0 || nextZ > waterDepth) {
      const boundary = nextZ < 0 ? 0 : waterDepth;
      const fraction = (boundary - z) / (nextZ - z);
      x += dx * fraction;
      z = boundary;
      theta = -(theta + fraction * (nextTheta - theta));
      if (boundary === 0) {
        events.surface++;
      } else {
        events.bottom++;
        events.hitBottom = true;
        events.firstTurnOrBottom ??= x;
      }
    } else {
      x += dx;
      z = nextZ;
      theta = nextTheta;
    }
    points.push([x, z]);
    events.minDepth = Math.min(events.minDepth, z);
    events.maxDepth = Math.max(events.maxDepth, z);
  }
  return { points, events };
}

/**
 * Fan of rays for the ray lab. Seven rays are drawn. Coverage uses 61 rays across the same spread
 * on a 20 × 10 range–depth grid. A far cell (beyond half the range) that no ray reaches before its
 * first seabed contact counts as missed by this fan. A wider or denser fan could still reach it.
 */
export function rayFan({ preset = 'summer', sourceDepth, spreadDeg = 15, rays = 7, surfaceTemperature = 16 }) {
  const settings = rayPresets[preset] ?? rayPresets.summer;
  const depth = settings.depth;
  const source = clamp(sourceDepth ?? settings.sourceDepth, 1, depth - 1);
  const speedAt = z => presetSoundSpeed(preset, z, { surfaceTemperature });
  const layers = buildLayers(speedAt, depth, preset === 'channel' ? 400 : 200);
  const fan = count => Array.from({ length: count }, (_, i) => -spreadDeg + 2 * spreadDeg * i / Math.max(1, count - 1));
  const trace = angle => ({ angle, ...traceProfileRay({ speedAt, sourceDepth: source, waterDepth: depth,
    launchAngleDeg: angle, maxRange: settings.range }) });
  const traced = fan(rays).map(trace).map(ray => ({ ...ray, ...splitAtFirstBottom(ray.points, depth) }));
  const columns = 20;
  const rowsCount = 10;
  const reached = new Uint8Array(columns * rowsCount);
  for (const ray of fan(61).map(trace)) {
    const { refracted } = splitAtFirstBottom(ray.points, depth);
    for (let i = 1; i < refracted.length; i++) {
      const [x1, z1] = refracted[i - 1];
      const [x2, z2] = refracted[i];
      for (const fraction of [0, 0.5, 1]) {
        const x = x1 + (x2 - x1) * fraction;
        const z = z1 + (z2 - z1) * fraction;
        const column = Math.min(columns - 1, Math.floor(x / settings.range * columns));
        const row = Math.min(rowsCount - 1, Math.floor(z / depth * rowsCount));
        reached[column * rowsCount + row] = 1;
      }
    }
  }
  let farCells = 0;
  let shadowCells = 0;
  const shadow = [];
  for (let column = columns / 2; column < columns; column++) {
    for (let row = 0; row < rowsCount; row++) {
      farCells++;
      if (!reached[column * rowsCount + row]) {
        shadowCells++;
        shadow.push([column * settings.range / columns, row * depth / rowsCount, settings.range / columns, depth / rowsCount]);
      }
    }
  }
  const speeds = layers.map(layer => [(layer.top + layer.bottom) / 2, layer.c]);
  const minimum = speeds.reduce((best, row) => (row[1] < best[1] ? row : best), speeds[0]);
  const sourceSpeed = speedAt(source);
  return { settings, source, layers, speeds, minimum, sourceSpeed, traced, shadow, shadowFraction: shadowCells / farCells };
}

// ---------- Unit 3: boundaries, spreading and absorption ----------

export const seabeds = {
  mud: { label: 'Soft mud', density: 1400, soundSpeed: 1480 },
  sand: { label: 'Fine sand', density: 1900, soundSpeed: 1700 },
  gravel: { label: 'Coarse gravel', density: 2000, soundSpeed: 1800 },
  rock: { label: 'Rock (fluid approximation)', density: 2500, soundSpeed: 3500 },
  air: { label: 'Air above the sea surface', density: 1.2, soundSpeed: 343 },
};

/**
 * Plane-wave pressure reflection between two fluids (Rayleigh). θ is the grazing angle in degrees.
 * Returns magnitude, phase in degrees, bottom loss in dB and the critical grazing angle (or null).
 */
export function rayleighReflection({ density1 = SEAWATER_DENSITY, speed1 = NOMINAL_SOUND_SPEED, density2, speed2, grazingDeg }) {
  const m = density2 / density1;
  const n = speed1 / speed2;
  const theta = radians(clamp(grazingDeg, 0, 90));
  const sine = Math.sin(theta);
  const cosineSquared = Math.cos(theta) ** 2;
  const radicand = n ** 2 - cosineSquared;
  let real;
  let imaginary;
  if (n === 1) {
    // As grazing goes to zero, the common sine factor cancels.
    real = (m - 1) / (m + 1);
    imaginary = 0;
  } else if (radicand >= 0) {
    const root = Math.sqrt(radicand);
    const numerator = m * sine - root;
    const denominator = m * sine + root;
    real = denominator === 0 ? 0 : numerator / denominator;
    imaginary = 0;
  } else {
    // Beyond the critical angle the transmitted wave is evanescent and |R| = 1.
    const root = Math.sqrt(-radicand);
    const a = m * sine;
    const denominator = a ** 2 + root ** 2;
    real = (a ** 2 - root ** 2) / denominator;
    imaginary = -2 * a * root / denominator;
  }
  const amplitude = Math.hypot(real, imaginary);
  const magnitude = amplitude < 1e-12 ? 0 : amplitude;
  const criticalDeg = speed2 > speed1 ? degrees(Math.acos(n)) : null;
  return {
    magnitude,
    phaseDeg: magnitude === 0 ? null : degrees(Math.atan2(imaginary || 0, real)),
    signed: imaginary === 0 ? real : null,
    bottomLossDb: magnitude > 0 ? -20 * log10(magnitude) : null,
    criticalDeg,
  };
}

/**
 * Ainslie and McColm (1998) absorption coefficient in dB/km.
 * f in kHz, T in °C, S practical salinity, depth in km, pH.
 */
export function absorptionCoefficient({ frequencyKHz, temperature = 10, salinity = 35, depthKm = 0, pH = 8 }) {
  if (![frequencyKHz, temperature, salinity, depthKm, pH].every(Number.isFinite) || frequencyKHz < 0 || salinity < 0 || depthKm < 0) {
    throw new RangeError('Absorption needs finite water properties with non-negative frequency, salinity and depth.');
  }
  if (frequencyKHz === 0) return { total: 0, boric: 0, magnesium: 0, water: 0 };
  const f2 = frequencyKHz ** 2;
  const boricRelaxation = 0.78 * Math.sqrt(salinity / 35) * Math.exp(temperature / 26);
  const magnesiumRelaxation = 42 * Math.exp(temperature / 17);
  const boric = 0.106 * (boricRelaxation * f2) / (boricRelaxation ** 2 + f2) * Math.exp((pH - 8) / 0.56);
  const magnesium = 0.52 * (1 + temperature / 43) * (salinity / 35) * (magnesiumRelaxation * f2) / (magnesiumRelaxation ** 2 + f2) * Math.exp(-depthKm / 6);
  const water = 0.00049 * f2 * Math.exp(-(temperature / 27 + depthKm / 17));
  return { total: boric + magnesium + water, boric, magnesium, water };
}

/**
 * One-way transmission loss in dB. Spherical spreading 20 log r. Cylindrical spreading applies
 * beyond `transitionRange` (often the water depth): 20 log H + 10 log(r/H). Absorption α r / 1000.
 */
export function transmissionLoss({ range, frequencyKHz, spreading = 'spherical', transitionRange = 100, temperature = 10, salinity = 35, depthKm = 0, pH = 8 }) {
  if (!Number.isFinite(range) || range < 0 || !Number.isFinite(transitionRange) || transitionRange < 1) {
    throw new RangeError('Spreading needs a non-negative finite range and a transition of at least 1 m.');
  }
  const r = Math.max(range, 1);
  const alpha = absorptionCoefficient({ frequencyKHz, temperature, salinity, depthKm, pH }).total;
  const spreadingDb = spreading === 'cylindrical' && r > transitionRange
    ? 20 * log10(transitionRange) + 10 * log10(r / transitionRange)
    : 20 * log10(r);
  const absorptionDb = alpha * r / 1000;
  return { alpha, spreadingDb, absorptionDb, total: spreadingDb + absorptionDb };
}

/**
 * Noise-limited sonar budget. Passive: SE = SL − TL − (NL − DI) − DT.
 * Active (monostatic): SE = SL − 2TL + TS − (NL − DI) − DT.
 */
export function sonarBudget({ mode = 'passive', sourceLevel, transmissionLoss: tl, targetStrength = 0, noiseLevel, directivityIndex = 0, detectionThreshold = 0 }) {
  const receivedLevel = mode === 'active' ? sourceLevel - 2 * tl + targetStrength : sourceLevel - tl;
  const noiseTerm = noiseLevel - directivityIndex;
  const snr = receivedLevel - noiseTerm;
  return { receivedLevel, noiseTerm, snr, signalExcess: snr - detectionThreshold };
}

/** Largest range (m) at which signal excess stays ≥ 0, searched between 1 m and maxRange. */
export function detectionRange({ maxRange = 100000, ...inputs }) {
  const excessAt = range => sonarBudget({ ...inputs, transmissionLoss: transmissionLoss({ ...inputs, range }).total }).signalExcess;
  if (excessAt(1) < 0) return 0;
  if (excessAt(maxRange) >= 0) return maxRange;
  let low = 1;
  let high = maxRange;
  for (let i = 0; i < 60; i++) {
    const mid = (low + high) / 2;
    if (excessAt(mid) >= 0) low = mid; else high = mid;
  }
  return low;
}

/** Target strength of a large rigid sphere (radius ≫ wavelength): 10 log(a²/4). */
export function sphereTargetStrength(radius) {
  return 10 * log10(radius ** 2 / 4);
}

// ---------- Unit 4: arrays and beams ----------

/** Normalised power pattern of a uniform line array of length L (sinc²). */
export function lineArrayPattern({ length, wavelength: lambda, angleDeg }) {
  const argument = Math.PI * length * Math.sin(radians(angleDeg)) / lambda;
  if (Math.abs(argument) < 1e-12) return 1;
  return (Math.sin(argument) / argument) ** 2;
}

/** Full half-power (−3 dB) beamwidth in degrees, found numerically. Returns 180 when no −3 dB point exists. */
export function halfPowerBeamwidth({ length, wavelength: lambda }) {
  if (length / lambda < 0.45) return 180;
  let low = 0;
  let high = Math.min(90, degrees(Math.asin(Math.min(1, lambda / length))));
  for (let i = 0; i < 80; i++) {
    const mid = (low + high) / 2;
    if (lineArrayPattern({ length, wavelength: lambda, angleDeg: mid }) > 0.5) low = mid; else high = mid;
  }
  return 2 * low;
}

/** Diameter of the seabed footprint of a vertical beam of full width β at depth z (flat seabed). */
export function beamFootprint(depth, beamwidthDeg) {
  return 2 * depth * Math.tan(radians(beamwidthDeg) / 2);
}

// ---------- Unit 5: echoes, spectra and Doppler ----------

export function rangeFromEchoTime(twoWayTime, soundSpeed = NOMINAL_SOUND_SPEED) {
  return soundSpeed * twoWayTime / 2;
}

export function pulseRangeResolution(pulseLength, soundSpeed = NOMINAL_SOUND_SPEED) {
  return soundSpeed * pulseLength / 2;
}

export function bandwidthRangeResolution(bandwidth, soundSpeed = NOMINAL_SOUND_SPEED) {
  return bandwidth > 0 ? soundSpeed / (2 * bandwidth) : Infinity;
}

/** Monostatic (two-way) Doppler shift in Hz for radial speed v (positive closing). */
export function monostaticDoppler(radialSpeed, frequencyHz, soundSpeed = NOMINAL_SOUND_SPEED) {
  return 2 * radialSpeed * frequencyHz / soundSpeed;
}

/** One-way received frequency from a moving source (positive closing speed). */
export function oneWayReceivedFrequency(radialSpeed, frequencyHz, soundSpeed = NOMINAL_SOUND_SPEED) {
  return soundSpeed > 0 && Math.abs(radialSpeed) < soundSpeed ? frequencyHz * soundSpeed / (soundSpeed - radialSpeed) : null;
}

/** Delay of a single-bounce path relative to the direct path, by the image method. */
export function multipathDelay({ horizontalRange, sourceDepth, receiverDepth, waterDepth, path, soundSpeed = NOMINAL_SOUND_SPEED }) {
  const direct = Math.hypot(horizontalRange, receiverDepth - sourceDepth);
  const imageDepth = path === 'surface' ? -sourceDepth : 2 * waterDepth - sourceDepth;
  const reflected = Math.hypot(horizontalRange, receiverDepth - imageDepth);
  return { direct, reflected, delay: (reflected - direct) / soundSpeed };
}

/**
 * Synthetic echo-sounder envelope. Samples every 0.05 ms. Bottom echo amplitude 1, optional fish
 * school at 0.4 of the bottom depth with amplitude 0.45. Both echoes have a rectangular envelope of the
 * pulse length. Noise is seeded and has the requested RMS. Detection uses either the first threshold
 * crossing (0.5) after a 2 ms blanking interval, or the peak of a matched (moving-average) filter.
 */
export function echoTrace({ depth = 20, trueSpeed = 1500, assumedSpeed = 1500, pulseMs = 0.5, noiseRms = 0.08, school = true, method = 'matched', seed = 11 } = {}) {
  if (![depth, trueSpeed, assumedSpeed, pulseMs].every(value => Number.isFinite(value) && value > 0) ||
      !Number.isFinite(noiseRms) || noiseRms < 0) {
    throw new RangeError('Echo inputs need finite positive depth, speeds and pulse duration, with non-negative noise.');
  }
  const step = 0.05e-3;
  const pulse = pulseMs * 1e-3;
  const bottomTime = 2 * depth / trueSpeed;
  const schoolDepth = depth * 0.4;
  const schoolTime = 2 * schoolDepth / trueSpeed;
  // Room for the longest pulse, so the time axis stays put when the pulse changes.
  const duration = bottomTime * 1.35 + Math.max(pulse, 3e-3);
  const count = Math.min(6000, Math.ceil(duration / step));
  const captureEnd = (count - 1) * step;
  const bottomCaptured = bottomTime + pulse <= captureEnd;
  const noise = normalSource(seed);
  const envelope = Array.from({ length: count }, (_, i) => {
    const t = i * step;
    let value = 0;
    if (t >= bottomTime && t < bottomTime + pulse) value += 1;
    if (school && t >= schoolTime && t < schoolTime + pulse) value += 0.45;
    return Math.abs(value + noiseRms * noise());
  });
  const window = Math.max(1, Math.round(pulse / step));
  let sum = 0;
  const totals = envelope.map(value => { sum += value; return sum; });
  const filtered = envelope.map((_, i) => (totals[Math.min(i + window, count) - 1] - (totals[i - 1] ?? 0)) / window);
  const blank = Math.round(2e-3 / step);
  let detectedIndex = -1;
  if (bottomCaptured && method === 'threshold') {
    detectedIndex = envelope.findIndex((value, i) => i >= blank && value >= 0.5);
  } else if (bottomCaptured) {
    let best = -Infinity;
    filtered.forEach((value, i) => {
      if (i >= blank && value > best) { best = value; detectedIndex = i; }
    });
  }
  const detectedTime = detectedIndex >= 0 ? detectedIndex * step : null;
  const reportedDepth = detectedTime === null ? null : rangeFromEchoTime(detectedTime, assumedSpeed);
  const resolution = pulseRangeResolution(pulse, trueSpeed);
  return {
    step, envelope, filtered, bottomTime, schoolTime, captureEnd, bottomCaptured, detectedTime, reportedDepth,
    depthError: reportedDepth === null ? null : reportedDepth - depth,
    resolution, separated: depth - schoolDepth > resolution,
    snrDb: 20 * log10(1 / Math.max(noiseRms, 1e-6)),
  };
}

/** In-place iterative radix-2 FFT. `real` and `imaginary` have a power-of-two length. */
export function fft(real, imaginary) {
  const n = real.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [real[i], real[j]] = [real[j], real[i]];
      [imaginary[i], imaginary[j]] = [imaginary[j], imaginary[i]];
    }
  }
  for (let size = 2; size <= n; size <<= 1) {
    const angle = -2 * Math.PI / size;
    for (let start = 0; start < n; start += size) {
      for (let k = 0; k < size / 2; k++) {
        const wr = Math.cos(angle * k);
        const wi = Math.sin(angle * k);
        const a = start + k;
        const b = a + size / 2;
        const tr = real[b] * wr - imaginary[b] * wi;
        const ti = real[b] * wi + imaginary[b] * wr;
        real[b] = real[a] - tr;
        imaginary[b] = imaginary[a] - ti;
        real[a] += tr;
        imaginary[a] += ti;
      }
    }
  }
}

export const SPECTROGRAM_RATE = 4000; // Hz
export const SPECTROGRAM_SECONDS = 4;

/**
 * Synthetic hydrophone record for the Kestrel Bay mooring.
 * harbour: a moored workboat's 150 Hz tonal and 300 Hz harmonic plus a broadband burst 2.0–2.6 s.
 * marine-life: two baleen-whale-like upsweeps (100→200 Hz over 1 s) at 0.8 s and 2.6 s plus a faint 150 Hz tonal.
 */
export function hydrophoneRecord({ scene = 'harbour', noiseRms = 0.5, seed = 7 }) {
  const fs = SPECTROGRAM_RATE;
  const count = fs * SPECTROGRAM_SECONDS;
  const noise = normalSource(seed);
  const samples = new Float64Array(count);
  for (let i = 0; i < count; i++) {
    const t = i / fs;
    let value = noiseRms * noise();
    if (scene === 'harbour') {
      value += 0.6 * Math.sin(2 * Math.PI * 150 * t) + 0.3 * Math.sin(2 * Math.PI * 300 * t + 0.4);
      if (t >= 2 && t < 2.6) value += 1.2 * noise();
    } else if (scene === 'marine-life') {
      value += 0.15 * Math.sin(2 * Math.PI * 150 * t);
      for (const start of [0.8, 2.6]) {
        const local = t - start;
        if (local >= 0 && local < 1) {
          const taper = Math.sin(Math.PI * local);
          value += 0.8 * taper * Math.sin(2 * Math.PI * (100 * local + 50 * local ** 2));
        }
      }
    }
    samples[i] = value;
  }
  return samples;
}

/** Synthetic real-valued record and frequency-coordinate conversion for the Doppler scenes. */
export function dopplerRecord({ mode = 'active', frequencyHz = 100000, speed = 3, noiseRms = 0.3, seed = 7 } = {}) {
  const active = mode === 'active';
  const sampleRate = active ? 16000 : SPECTROGRAM_RATE;
  // A pitch too high for the sample rate is stored as its distance above `mixer`.
  const mixer = active ? frequencyHz - 4000 : frequencyHz > SPECTROGRAM_RATE / 4 ? frequencyHz - 1000 : 0;
  const noise = normalSource(seed);
  const samples = new Float64Array(sampleRate * SPECTROGRAM_SECONDS);
  const observation = time => {
    const along = Math.abs(speed) * (time - SPECTROGRAM_SECONDS / 2);
    const range = Math.hypot(along, 6);
    const radial = active ? speed : -Math.abs(speed) * along / range;
    const received = active
      ? frequencyHz + monostaticDoppler(radial, frequencyHz)
      : oneWayReceivedFrequency(radial, frequencyHz);
    return { time, range: active ? null : range, radial, received, shift: received - frequencyHz };
  };
  let phase = 0;
  for (let i = 0; i < samples.length; i++) {
    phase += 2 * Math.PI * (observation(i / sampleRate).received - mixer) / sampleRate;
    samples[i] = 0.7 * Math.sin(phase) + noiseRms * noise();
  }
  return { samples, sampleRate, mixer, observation };
}

/** Short-time Fourier transform with a Hann window and 50% overlap. Returns power in dB per frame and bin. */
export function spectrogram(samples, { fftLength = 512, sampleRate = SPECTROGRAM_RATE } = {}) {
  const hop = fftLength / 2;
  const window = Array.from({ length: fftLength }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (fftLength - 1)));
  const windowPower = window.reduce((sum, w) => sum + w * w, 0);
  const frames = [];
  for (let start = 0; start + fftLength <= samples.length; start += hop) {
    const real = new Float64Array(fftLength);
    const imaginary = new Float64Array(fftLength);
    for (let i = 0; i < fftLength; i++) real[i] = samples[start + i] * window[i];
    fft(real, imaginary);
    const bins = new Float64Array(fftLength / 2);
    for (let k = 0; k < fftLength / 2; k++) {
      bins[k] = 10 * log10((real[k] ** 2 + imaginary[k] ** 2) / windowPower + 1e-12);
    }
    frames.push({ time: (start + fftLength / 2) / sampleRate, bins });
  }
  return { frames, binSpacing: sampleRate / fftLength, frameDuration: fftLength / sampleRate, hopDuration: hop / sampleRate };
}

/** One frame as [frequency, level] points from `bottom` to `top`. The level at each edge lies on the line between the bins on either side of it. */
export function spectrumBetween(bins, { binSpacing, mixer = 0, bottom, top }) {
  const levelAt = frequency => {
    const place = Math.max(0, Math.min(bins.length - 1, (frequency - mixer) / binSpacing));
    const below = Math.floor(place);
    return bins[below] + (place - below) * (bins[Math.min(bins.length - 1, below + 1)] - bins[below]);
  };
  const inside = Array.from(bins, (level, bin) => [mixer + bin * binSpacing, level]).filter(([frequency]) => frequency > bottom && frequency < top);
  return [[bottom, levelAt(bottom)], ...inside, [top, levelAt(top)]];
}

/** Peak-to-median ratio (dB) for a tonal near `frequency`, using bins within [low, high] Hz. */
export function tonalSnr({ frames, binSpacing }, frequency, low = 20, high = 1900) {
  const target = Math.round(frequency / binSpacing);
  if (!frames.length || low > high) return null;
  const first = Math.max(1, Math.ceil(low / binSpacing));
  const last = Math.min(frames[0].bins.length - 1, Math.floor(high / binSpacing));
  const nearBins = [target - 1, target, target + 1].filter(bin => bin >= first && bin <= last);
  if (!nearBins.length || frequency < low || frequency > high) return null;
  const peaks = [];
  const medians = [];
  for (const { bins } of frames) {
    const neighbourhood = nearBins.map(bin => bins[bin]);
    peaks.push(Math.max(...neighbourhood));
    const band = Array.from(bins.slice(first, last + 1)).sort((a, b) => a - b);
    medians.push(band[Math.floor(band.length / 2)]);
  }
  const mean = values => values.reduce((sum, value) => sum + value, 0) / values.length;
  return mean(peaks) - mean(medians);
}

// ---------- Unit 6: seafloor mapping geometry ----------

export function swathWidth(depth, halfAngleDeg) {
  return depth >= 0 && halfAngleDeg >= 0 && halfAngleDeg < 90 ? 2 * depth * Math.tan(radians(halfAngleDeg)) : null;
}

/** Across-track sounding positions for equiangular beams over a flat seabed. */
export function acrossTrackPositions(depth, halfAngleDeg, beams) {
  return Array.from({ length: beams }, (_, i) => {
    const angle = -halfAngleDeg + 2 * halfAngleDeg * i / Math.max(1, beams - 1);
    return depth * Math.tan(radians(angle));
  });
}

export function groundRange(slantRange, altitude) {
  return slantRange > altitude ? Math.sqrt(slantRange ** 2 - altitude ** 2) : 0;
}

/** Height of an object from its side-scan shadow (flat seabed, straight rays, ground ranges). */
export function shadowHeight({ altitude, shadowEndGroundRange, shadowLength }) {
  return shadowEndGroundRange > 0 ? altitude * shadowLength / shadowEndGroundRange : 0;
}

export const surveyOrders = {
  exclusive: { label: 'Exclusive Order', a: 0.15, b: 0.0075 },
  special: { label: 'Special Order', a: 0.25, b: 0.0075 },
  order1a: { label: 'Order 1a', a: 0.5, b: 0.013 },
  order1b: { label: 'Order 1b', a: 0.5, b: 0.013 },
  order2: { label: 'Order 2', a: 1.0, b: 0.023 },
};

/** IHO S-44 Ed. 6.2.0 maximum allowable TVU at 95% confidence: √(a² + (b·d)²). */
export function maximumTvu(order, depth) {
  const { a, b } = surveyOrders[order] ?? surveyOrders.order1a;
  return Math.sqrt(a ** 2 + (b * depth) ** 2);
}

export const swathErrors = {
  'uniform': 'Uniform speed: timing and steering biased',
  profile: 'Whole profile biased by Δc',
  probe: 'Surface probe at the array biased by Δc',
  'no-cast': 'No cast: surface speed used throughout',
};

/**
 * Multibeam reconstruction over a flat seabed. The true path is traced to the seabed and its one-way
 * time is then traced through the processing assumptions:
 * - uniform: constant true speed, with the same biased value used for beam steering and processing;
 * - profile: processing speeds are the true speeds plus a uniform bias Δc;
 * - probe: the array steers with a surface speed biased by Δc, so sin φ_true = sin φ_nominal · c_s / (c_s + Δc),
 *   while processing uses the true profile and the nominal angle;
 * - no-cast: processing uses the surface speed for the whole column.
 * Beam angles φ are measured from vertical, positive to starboard.
 */
export function swathReconstruction({ depth = 20, speedBias = 15, halfAngleDeg = 55, preset = 'summer', errorType = 'probe', order = 'order1a', beams = 13, surfaceTemperature = 16 }) {
  if (!Number.isFinite(depth) || depth <= 0 || !Number.isFinite(speedBias) ||
      !Number.isFinite(halfAngleDeg) || halfAngleDeg <= 0 || halfAngleDeg >= 90 ||
      !Number.isInteger(beams) || beams < 3 || beams > 181 || beams % 2 === 0) {
    throw new RangeError('Swath geometry needs positive depth, a finite speed bias, an angle below 90° and an odd beam count from 3 to 181.');
  }
  const profile = errorType === 'uniform' ? 'constant' : preset;
  const trueLayers = buildLayers(z => presetSoundSpeed(profile, z, { surfaceTemperature }), depth, 100);
  const transducerDepth = Math.min(1, depth / 10);
  const surfaceSpeed = trueLayers.find(layer => transducerDepth < layer.bottom).c;
  const processingLayers = errorType === 'profile' || errorType === 'uniform'
    ? trueLayers.map(layer => ({ ...layer, c: layer.c + speedBias }))
    : errorType === 'no-cast' ? trueLayers.map(layer => ({ ...layer, c: surfaceSpeed })) : trueLayers;
  const allowed = maximumTvu(order, depth);
  const biasedSteering = errorType === 'probe' || errorType === 'uniform';
  const maxProcessingSpeed = Math.max(...processingLayers.map(layer => layer.c));
  if (processingLayers.some(layer => layer.c <= 0 || !Number.isFinite(layer.c)) ||
      (biasedSteering && surfaceSpeed + speedBias <= 0)) {
    throw new RangeError('Sound speeds must remain positive and finite.');
  }
  const rows = Array.from({ length: beams }, (_, i) => {
    const beam = -halfAngleDeg + 2 * halfAngleDeg * i / (beams - 1);
    const nominal = Math.abs(beam);
    const steeredSine = biasedSteering ? Math.sin(radians(nominal)) * surfaceSpeed / (surfaceSpeed + speedBias) : Math.sin(radians(nominal));
    const missing = { beam, actualBeam: null, twoWayTime: null, trueAcross: null, estimatedAcross: null,
      estimatedDepth: null, error: null, hitBottom: false, pass: false };
    if (steeredSine >= 1) return { ...missing, reason: 'Beam cannot steer at this speed' };
    const actual = biasedSteering ? degrees(Math.asin(steeredSine)) : nominal;
    const sign = beam < 0 ? -1 : 1;
    const truth = traceRay({ layers: trueLayers, sourceDepth: transducerDepth, launchAngleDeg: 90 - actual,
      stopAtBottom: true, stopAtTurn: true });
    if (!truth.events.hitBottom) return { ...missing, actualBeam: sign * actual, reason: 'Ray turns before the bed' };
    const observed = { ...missing, actualBeam: sign * actual, twoWayTime: 2 * truth.time, trueAcross: sign * truth.x, hitBottom: true };
    // Extend the last assumed speed below the actual bed beyond any distance the ray
    // could travel during the measured time.
    const last = processingLayers.at(-1);
    const extension = { top: last.bottom, bottom: last.bottom + maxProcessingSpeed * truth.time + 1, c: last.c };
    const processed = traceRay({ layers: [...processingLayers, extension], sourceDepth: transducerDepth,
      launchAngleDeg: 90 - nominal, maxTime: truth.time, stopAtTurn: true });
    if (processed.time < truth.time - 1e-10) return { ...observed, reason: 'Assumed ray turns before the echo time' };
    const error = Math.abs(processed.z - depth) < 1e-9 ? 0 : processed.z - depth;
    return { ...observed, estimatedAcross: sign * processed.x, estimatedDepth: processed.z, error, pass: Math.abs(error) <= allowed };
  });
  const nadir = rows[Math.floor(rows.length / 2)];
  const worst = rows.reduce((largest, row) => row.error != null && Math.abs(row.error) > Math.abs(largest.error) ? row : largest, nadir);
  return { rows, allowed, outer: rows.at(-1), worst, nadir, surfaceSpeed, pass: rows.every(row => row.pass) };
}

// ---------- Unit 7: currents and positioning ----------

/**
 * Four-beam downward-looking ADCP over a 20 m water column, 1 m cells from 2 m below the head.
 * Current speed follows a one-seventh power law from `nearBedSpeed` at the seabed to `surfaceSpeed` at the
 * surface, in the compass direction `directionDeg` (towards). `shear` adds a horizontal gradient of
 * eastward current (s⁻¹) so opposite beams sample different water. Beams 1/2 lie in the east–west
 * plane and beams 3/4 in the north–south plane. Radial velocity is positive away from the transducer.
 */
export function adcpProfile({ surfaceSpeed = 0.8, nearBedSpeed = 0, directionDeg = 60, beamAngleDeg = 20, frequencyKHz = 600, shear = 0, waterDepth = 20, soundSpeed = NOMINAL_SOUND_SPEED } = {}) {
  if (!Number.isFinite(beamAngleDeg) || beamAngleDeg < 5 || beamAngleDeg > 60) {
    throw new RangeError('Beam tilt from vertical must be between 5° and 60°.');
  }
  const theta = radians(beamAngleDeg);
  const sine = Math.sin(theta);
  const cosine = Math.cos(theta);
  const heading = radians(directionDeg);
  const cells = [];
  for (let range = 2; range <= waterDepth - 2; range += 1) {
    const depth = range;
    const height = Math.max(0, waterDepth - depth);
    const speed = nearBedSpeed + (surfaceSpeed - nearBedSpeed) * (height / waterDepth) ** (1 / 7);
    const east = speed * Math.sin(heading);
    const north = speed * Math.cos(heading);
    const vertical = 0;
    const offset = range * Math.tan(theta);
    const eastAt = x => east + shear * x;
    const beams = [
      eastAt(offset) * sine + vertical * cosine,
      -eastAt(-offset) * sine + vertical * cosine,
      north * sine + vertical * cosine,
      -north * sine + vertical * cosine,
    ];
    const doppler = beams.map(velocity => -monostaticDoppler(velocity, frequencyKHz * 1000, soundSpeed));
    const uEstimate = (beams[0] - beams[1]) / (2 * sine);
    const vEstimate = (beams[2] - beams[3]) / (2 * sine);
    const w1 = (beams[0] + beams[1]) / (2 * cosine);
    const w2 = (beams[2] + beams[3]) / (2 * cosine);
    cells.push({
      depth, east, north, speed, beams, doppler,
      eastEstimate: uEstimate, northEstimate: vEstimate,
      speedEstimate: Math.hypot(uEstimate, vEstimate),
      directionEstimate: (degrees(Math.atan2(uEstimate, vEstimate)) + 360) % 360,
      verticalEstimate: (w1 + w2) / 2, errorVelocity: w1 - w2,
    });
  }
  return { cells, footprintSeparation: 2 * (waterDepth - 2) * Math.tan(theta) };
}

/**
 * USBL fix from slant range, bearing from north and depression below horizontal.
 * The lateral uncertainty combines an angular displacement proxy with the horizontal
 * projection of independent range uncertainty.
 */
export function usblFix({ slantRange, bearingDeg, depressionDeg, angleSigmaDeg = 0.2, rangeSigma = 0.1 }) {
  const depression = radians(depressionDeg);
  const horizontal = slantRange * Math.cos(depression);
  const bearing = radians(bearingDeg);
  return {
    east: horizontal * Math.sin(bearing),
    north: horizontal * Math.cos(bearing),
    depth: slantRange * Math.sin(depression),
    lateralSigma: Math.hypot(slantRange * radians(angleSigmaDeg), rangeSigma * Math.cos(depression)),
  };
}

/** Least-squares 2D fix from ranges to three or more seabed beacons (linearised about the first). */
export function lblFix(beacons, ranges) {
  const [x0, y0] = beacons[0];
  const r0 = ranges[0];
  let a11 = 0; let a12 = 0; let a22 = 0; let b1 = 0; let b2 = 0;
  for (let i = 1; i < beacons.length; i++) {
    const [xi, yi] = beacons[i];
    const ax = 2 * (xi - x0);
    const ay = 2 * (yi - y0);
    const rhs = r0 ** 2 - ranges[i] ** 2 + xi ** 2 - x0 ** 2 + yi ** 2 - y0 ** 2;
    a11 += ax * ax; a12 += ax * ay; a22 += ay * ay; b1 += ax * rhs; b2 += ay * rhs;
  }
  const det = a11 * a22 - a12 ** 2;
  return det === 0 ? null : [(a22 * b1 - a12 * b2) / det, (a11 * b2 - a12 * b1) / det];
}

// ---------- Unit 8: reduction and uncertainty ----------

/**
 * Depth below chart datum. Heave is positive upward (a raised transducer reads too deep).
 * Water level is the height of the sea surface above chart datum at the time of the sounding.
 */
export function reduceSounding({ measuredBelowTransducer, staticDraft, settlementSquat = 0, heaveUp = 0, waterLevelAboveDatum }) {
  return measuredBelowTransducer + staticDraft + settlementSquat - heaveUp - waterLevelAboveDatum;
}

/**
 * Vertical uncertainty budget. Inputs are 1σ components; sound speed enters as a relative depth term.
 * Returns the combined 1σ, the 95% value (×1.96) and the S-44 comparison for each order.
 */
export function tvuBudget({ depth, soundSpeedSigma = 1, soundSpeed = NOMINAL_SOUND_SPEED, heaveSigma = 0.05, waterLevelSigma = 0.05, draftSigma = 0.02, detectionSigmaPercent = 0.2 }) {
  const components = [
    ['Sound speed', depth * soundSpeedSigma / soundSpeed],
    ['Heave', heaveSigma],
    ['Water level', waterLevelSigma],
    ['Draft', draftSigma],
    ['Bottom detection', depth * detectionSigmaPercent / 100],
  ];
  const sigma = Math.sqrt(components.reduce((sum, [, value]) => sum + value ** 2, 0));
  const tvu95 = 1.96 * sigma;
  const orders = Object.entries(surveyOrders).map(([key, order]) => {
    const allowed = maximumTvu(key, depth);
    return { key, label: order.label, allowed, pass: tvu95 <= allowed };
  });
  return { components, sigma, tvu95, orders };
}
