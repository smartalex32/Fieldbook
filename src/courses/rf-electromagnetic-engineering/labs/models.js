export const VACUUM_SPEED = 299_792_458;
export const BOLTZMANN = 1.380649e-23;

// Lossless, non-magnetic and nondispersive medium. Frequency in Hz, position in m.
export function planeWave(frequencyHz, relativePermittivity) {
  const speed = VACUUM_SPEED / Math.sqrt(relativePermittivity);
  return { speed, wavelength: speed / frequencyHz };
}

export function normalisedField(positionM, wavelengthM, sourcePhaseDegrees) {
  return Math.cos(2 * Math.PI * (sourcePhaseDegrees / 360 - positionM / wavelengthM));
}

// Each pair represents real and imaginary parts. Use a real positive reference in ohms.
export function reflection(resistance, reactance, referenceOhms = 50) {
  const r = resistance / referenceOhms;
  const x = reactance / referenceOhms;
  const denominator = (r + 1) ** 2 + x ** 2;
  return [(r ** 2 + x ** 2 - 1) / denominator, 2 * x / denominator];
}

export function inputReflection([real, imaginary], distanceWavelengths) {
  const angle = -4 * Math.PI * distanceWavelengths;
  return [
    real * Math.cos(angle) - imaginary * Math.sin(angle),
    real * Math.sin(angle) + imaginary * Math.cos(angle),
  ];
}

export function impedance([real, imaginary], referenceOhms = 50) {
  const denominator = (1 - real) ** 2 + imaginary ** 2;
  if (denominator <= Number.EPSILON ** 2) return [Infinity, 0];
  return [
    referenceOhms * (1 - real ** 2 - imaginary ** 2) / denominator,
    referenceOhms * 2 * imaginary / denominator,
  ];
}

// Lossless line, fixed 1 V incident peak and passive loads. Distance increases toward the source.
export function standingVoltage(loadReflection, distanceWavelengths) {
  const [real, imaginary] = inputReflection(loadReflection, distanceWavelengths);
  return Math.hypot(1 + real, imaginary);
}

// Distances increase towards the source. Report the first extremum of each kind.
// For a match the envelope is flat and neither extremum has a unique location.
export function standingExtrema([real, imaginary]) {
  const magnitude = Math.hypot(real, imaginary);
  const maxAt = (Math.atan2(imaginary, real) / (4 * Math.PI) + 0.5) % 0.5;
  return {
    maximum: 1 + magnitude,
    minimum: 1 - magnitude,
    maxAt: magnitude === 0 ? null : maxAt,
    minAt: magnitude === 0 ? null : (maxAt + 0.25) % 0.5,
  };
}

export function reflectionMetrics(loadReflection) {
  const computedMagnitude = Math.hypot(...loadReflection);
  const magnitude = computedMagnitude >= 1 - Number.EPSILON ? 1 : computedMagnitude;
  return {
    powerFraction: magnitude ** 2,
    vswr: (1 + magnitude) / (1 - magnitude),
    returnLossDb: -20 * Math.log10(magnitude),
  };
}

// Positive frequency (Hz), distance (m), and bandwidth (Hz). Matched antennas,
// fixed directional gains, 290 K source temperature and no interference.
export function linkBudget({
  frequencyHz, distanceM, bandwidthHz, extraLossDb, transmitDbm = 20,
  transmitGainDbi = 6, receiveGainDbi = 6, noiseFigureDb = 5, requiredSnrDb = 13,
}) {
  const pathLossDb = 20 * Math.log10(4 * Math.PI * distanceM * frequencyHz / VACUUM_SPEED);
  const receiveDbm = transmitDbm + transmitGainDbi + receiveGainDbi - pathLossDb - extraLossDb;
  const noiseDbm = 10 * Math.log10(BOLTZMANN * 290 * bandwidthHz / 0.001) + noiseFigureDb;
  const sensitivityDbm = noiseDbm + requiredSnrDb;
  return { pathLossDb, receiveDbm, noiseDbm, sensitivityDbm, marginDb: receiveDbm - sensitivityDbm };
}

const radians = degrees => degrees * Math.PI / 180;
const degrees = angle => angle * 180 / Math.PI;

// Tip of the electric field at one place, as a share of its peak. The wave travels towards the viewer.
export function fieldTip(wave, phaseDegrees) {
  const angle = radians(phaseDegrees);
  return wave === 'circular' ? [Math.cos(angle), Math.sin(angle)] : [Math.cos(angle), 0];
}

// Power an ideal linear antenna takes in, as a share of the most a matching antenna could.
// The antenna is turned by `turnDegrees` from the x axis, along which the linear wave swings.
export function receivedShare(wave, turnDegrees) {
  return wave === 'circular' ? 0.5 : Math.cos(radians(turnDegrees)) ** 2;
}

// Transmitted angle from the normal in degrees, or null when the wave cannot enter medium 2.
export function refractedAngle(index1, index2, angleDegrees) {
  const sine = index1 * Math.sin(radians(angleDegrees)) / index2;
  return sine > 1 ? null : degrees(Math.asin(sine));
}

// Plane wave on a flat boundary between two lossless, non-magnetic materials.
// `te` and `tm` are the shares of incident power that return for the two polarisations.
export function boundaryPower(index1, index2, angleDegrees) {
  const inside = refractedAngle(index1, index2, angleDegrees);
  if (inside === null) return { inside, te: 1, tm: 1 };
  const [cos1, cos2] = [Math.cos(radians(angleDegrees)), Math.cos(radians(inside))];
  const te = (index1 * cos1 - index2 * cos2) / (index1 * cos1 + index2 * cos2);
  const tm = (index2 * cos1 - index1 * cos2) / (index2 * cos1 + index1 * cos2);
  return { inside, te: te ** 2, tm: tm ** 2 };
}

// First Fresnel-zone radius where the direct path is split into two lengths. All lengths in metres.
export const fresnelRadius = (wavelengthM, firstM, secondM) => Math.sqrt(wavelengthM * firstM * secondM / (firstM + secondM));

// Extra distance over the direct path for a point `offsetM` to one side of it.
export const detour = (offsetM, firstM, secondM) => Math.hypot(firstM, offsetM) + Math.hypot(secondM, offsetM) - firstM - secondM;

// Field straight through an opening `width` wavelengths wide, seen from far away at an angle, as a share of the centre.
export function openingField(width, angleDegrees) {
  const x = Math.PI * width * Math.sin(radians(angleDegrees));
  return Math.abs(x) < 1e-9 ? 1 : Math.sin(x) / x;
}

// Impedance [resistance, reactance] looking into a lossless section that ends in a resistance.
// `length` is in wavelengths on the section. The sine and cosine form stays finite at a quarter wavelength.
export function sectionInput(loadOhms, sectionOhms, length) {
  const [cos, sin] = [Math.cos(2 * Math.PI * length), Math.sin(2 * Math.PI * length)];
  const size = (sectionOhms * cos) ** 2 + (loadOhms * sin) ** 2;
  return [
    sectionOhms ** 2 * loadOhms / size,
    sectionOhms * sin * cos * (sectionOhms ** 2 - loadOhms ** 2) / size,
  ];
}

// Reflection magnitude on a 50 Ω feed when a section that is a quarter wavelength at `designMHz` is used at another frequency.
export function sectionReflection(loadOhms, sectionOhms, frequencyMHz, designMHz) {
  return Math.hypot(...reflection(...sectionInput(loadOhms, sectionOhms, 0.25 * frequencyMHz / designMHz)));
}

// Two copies of one steady tone. The direct one has amplitude 1. `flipped` adds half a cycle at the reflection.
export function twoPaths({ excessM, wavelengthM, amplitude, flipped = false }) {
  const phase = -360 * excessM / wavelengthM - (flipped ? 180 : 0);
  const [real, imaginary] = [1 + amplitude * Math.cos(radians(phase)), amplitude * Math.sin(radians(phase))];
  return { phase, amplitude: Math.hypot(real, imaginary), angle: degrees(Math.atan2(imaginary, real)), power: real ** 2 + imaginary ** 2 };
}

export const fromDb = db => 10 ** (db / 10);
export const toDb = ratio => 10 * Math.log10(ratio);

// Matched stages in order, each { gainDb, noiseDb }. `parts` are what each stage adds to the total noise factor.
export function cascade(stages) {
  let gain = 1;
  const parts = stages.map(({ gainDb, noiseDb }, index) => {
    const part = (fromDb(noiseDb) - (index ? 1 : 0)) / gain;
    gain *= fromDb(gainDb);
    return part;
  });
  const factor = parts.reduce((sum, part) => sum + part, 0);
  return { parts, factor, noiseDb: toDb(factor), gainDb: toDb(gain) };
}

export const thermalNoiseDbm = bandwidthHz => toDb(BOLTZMANN * 290 * bandwidthHz / 0.001);

const holdMs = 1;

// Flux through one turn, in microwebers. It rises steadily, holds for 1 ms and then falls steadily.
export function coilFlux(timeMs, { peak, riseMs, fallMs }) {
  if (timeMs <= riseMs) return peak * Math.max(0, timeMs) / riseMs;
  return peak * Math.min(1, Math.max(0, 1 - (timeMs - riseMs - holdMs) / fallMs));
}

// Induced voltage in millivolts around the positive loop direction, from Faraday's law.
export function coilVoltage(timeMs, { peak, riseMs, fallMs, turns }) {
  if (timeMs < riseMs) return -turns * peak / riseMs;
  const falling = timeMs >= riseMs + holdMs && timeMs < riseMs + holdMs + fallMs;
  return falling ? turns * peak / fallMs : 0;
}

// Positions of the two probes on the bench, in metres. They stay less than one wavelength apart at every lab setting.
export const probePositions = [0.5, 0.7];

// Distance in drawing units by which the arriving and returning rays are moved apart, so that they stay visible near the normal.
export const rayShift = (rayLength, angleDegrees) => Math.max(0, 14 - rayLength * Math.sin(radians(angleDegrees)));

const cableSpeed = 0.2;

// Smooth 1 V pulse, 4 ns wide at its foot, with its peak 2 ns after it starts.
const pulse = timeNs => (timeNs <= 0 || timeNs >= 4 ? 0 : 0.5 - 0.5 * Math.cos(Math.PI * timeNs / 2));

// Voltage on a lossless cable at `positionM` from a matched source, for a pulse sent at time zero. The speed is 0.2 m/ns.
export function cablePulse(positionM, timeNs, { lengthM, loadReflection }) {
  return {
    out: pulse(timeNs - positionM / cableSpeed),
    back: loadReflection * pulse(timeNs - (2 * lengthM - positionM) / cableSpeed),
  };
}

export const cableDelay = lengthM => lengthM / cableSpeed;

// What the 4 ns pulse is doing. Its peak leaves 2 ns after the start.
export function pulseStage(timeNs, delayNs, matched) {
  if (timeNs < 2) return 'is leaving the source';
  if (timeNs < delayNs + 2) return 'travels to the load';
  if (matched) return timeNs < delayNs + 4 ? 'is entering the load' : 'was absorbed by the load';
  if (timeNs < 2 * delayNs + 2) return 'comes back';
  return timeNs < 2 * delayNs + 4 ? 'is reaching the source' : 'has returned';
}

// Voltages on a line at one moment, `distance` wavelengths from the load, with a 1 V peak forward wave.
export function lineMoment([real, imaginary], distance, phaseDegrees) {
  const [time, place] = [radians(phaseDegrees), 2 * Math.PI * distance];
  const forward = Math.cos(time + place);
  const back = real * Math.cos(time - place) - imaginary * Math.sin(time - place);
  return { forward, back, total: forward + back };
}
